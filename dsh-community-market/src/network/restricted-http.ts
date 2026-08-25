import dns from 'node:dns'
import { BlockList, isIP } from 'node:net'
import net from 'node:net'
import tls from 'node:tls'
import https from 'node:https'
import { execSync } from 'node:child_process'
import type { IncomingHttpHeaders, IncomingMessage } from 'node:http'
import type { RequestOptions } from 'node:https'
import type { CatalogHttpClient, CatalogHttpResponse } from '../contracts/types.js'

const MAX_REDIRECTS = 3
const MAX_BODY_BYTES = 2 * 1024 * 1024
const CONNECT_TIMEOUT_MS = 8_000
const FIRST_BYTE_TIMEOUT_MS = 12_000
const TOTAL_TIMEOUT_MS = 30_000

export class CatalogNetworkError extends Error {
  constructor(readonly code: 'invalid-url' | 'blocked-address' | 'redirect' | 'timeout' | 'http' | 'response') {
    super(`catalog request failed: ${code}`)
    this.name = 'CatalogNetworkError'
  }
}

const blockedAddresses = new BlockList()

/* --- system proxy support (env vars take precedence; Windows registry fallback) --- */

interface ProxyTarget {
  readonly host: string
  readonly port: number
}

function parseNoProxy(hostname: string): boolean {
  const raw = process.env.NO_PROXY ?? process.env.no_proxy ?? ''
  if (raw.trim() === '') return false
  const lower = hostname.toLowerCase()
  return raw.split(',').map(entry => entry.trim().toLowerCase().replace(/^\./u, '')).filter(entry => entry !== '').some(entry => entry === '*' || lower === entry || lower.endsWith(`.${entry}`))
}

function parseProxyTarget(value: string): ProxyTarget | null {
  // 支持 "host:port" 与 "http=host:port;https=host:port" 两种常见写法
  const entries = value.split(';').map(entry => entry.trim()).filter(entry => entry !== '')
  if (entries.length === 0) return null
  const byScheme = new Map<string, string>()
  let plain: string | undefined
  for (const entry of entries) {
    const eq = entry.indexOf('=')
    if (eq === -1) {
      if (plain === undefined) plain = entry
      continue
    }
    byScheme.set(entry.slice(0, eq).trim().toLowerCase(), entry.slice(eq + 1).trim())
  }
  const candidate = byScheme.get('https') ?? byScheme.get('http') ?? plain
  if (candidate === undefined) return null
  try {
    const url = new URL(candidate.includes('://') ? candidate : `http://${candidate}`)
    return { host: url.hostname, port: url.port === '' ? 80 : Number(url.port) }
  } catch {
    return null
  }
}

function resolveSystemProxy(): ProxyTarget | null {
  for (const key of ['HTTPS_PROXY', 'https_proxy', 'HTTP_PROXY', 'http_proxy'] as const) {
    const value = process.env[key]
    if (value === undefined || value.trim() === '') continue
    const target = parseProxyTarget(value)
    if (target !== null) return target
  }
  if (process.platform === 'win32') {
    try {
      const out = execSync('reg query "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Internet Settings" /v ProxyEnable & reg query "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Internet Settings" /v ProxyServer', { encoding: 'utf8', timeout: 3000 }).toString()
      const enable = /ProxyEnable\s+REG_DWORD\s+0x1/iu.exec(out)
      const server = /ProxyServer\s+REG_SZ\s+(\S+)/iu.exec(out)
      if (enable !== null && server !== null) {
        return parseProxyTarget(server[1] ?? '')
      }
    } catch {
      /* registry unreadable: stay direct */
    }
  }
  return null
}

function proxyFor(hostname: string): ProxyTarget | null {
  if (parseNoProxy(hostname)) return null
  return resolveSystemProxy()
}

function connectThroughProxy(proxy: ProxyTarget, targetHost: string, targetPort: number, signal: AbortSignal, timeoutMs: number): Promise<net.Socket> {
  return new Promise((resolve, reject) => {
    let settled = false
    let buffer = ''
    const socket = net.connect(proxy.port, proxy.host)
    const fail = (cause: Error) => {
      if (settled) return
      settled = true
      socket.destroy()
      reject(cause)
    }
    const timer = setTimeout(() => fail(new CatalogNetworkError('timeout')), timeoutMs)
    const onAbort = () => fail(new CatalogNetworkError('timeout'))
    signal.addEventListener('abort', onAbort, { once: true })
    socket.once('connect', () => {
      socket.write(`CONNECT ${targetHost}:${targetPort} HTTP/1.1\r\nHost: ${targetHost}:${targetPort}\r\n\r\n`)
    })
    const onData = (chunk: Buffer) => {
      buffer += chunk.toString('latin1')
      const headerEnd = buffer.indexOf('\r\n\r\n')
      if (headerEnd === -1) {
        if (buffer.length > 8192) fail(new CatalogNetworkError('response'))
        return
      }
      if (!/^HTTP\/1\.[01] 2\d\d/u.test(buffer)) {
        fail(new CatalogNetworkError('http'))
        return
      }
      if (settled) return
      settled = true
      clearTimeout(timer)
      signal.removeEventListener('abort', onAbort)
      socket.removeListener('data', onData)
      socket.removeListener('error', onError)
      resolve(socket)
    }
    const onError = (cause: Error) => fail(cause)
    socket.on('data', onData)
    socket.once('error', onError)
  })
}

for (const [network, prefix] of [
  ['0.0.0.0', 8],
  ['10.0.0.0', 8],
  ['100.64.0.0', 10],
  ['127.0.0.0', 8],
  ['169.254.0.0', 16],
  ['172.16.0.0', 12],
  ['192.0.0.0', 24],
  ['192.168.0.0', 16],
  ['198.18.0.0', 15],
  ['224.0.0.0', 3],
] as const) {
  blockedAddresses.addSubnet(network, prefix, 'ipv4')
}
for (const [network, prefix] of [
  ['::', 128],
  ['::1', 128],
  ['fc00::', 7],
  ['fe80::', 10],
  ['ff00::', 8],
] as const) {
  blockedAddresses.addSubnet(network, prefix, 'ipv6')
}

interface PinnedAddress {
  readonly address: string
  readonly family: 4 | 6
}

interface RestrictedHttpResponse {
  readonly statusCode: number
  readonly headers: IncomingHttpHeaders
  readonly body: Buffer
}

export interface RestrictedHttpClientOptions {
  readonly resolveAddress?: (hostname: string) => Promise<PinnedAddress>
  readonly request?: (
    url: URL,
    signal: AbortSignal,
    pinned: PinnedAddress,
  ) => Promise<RestrictedHttpResponse>
  readonly totalTimeoutMs?: number
}

function assertSafeAddress(address: string): 4 | 6 {
  const normalized = address.replace(/^\[|\]$/gu, '').split('%', 1)[0]!
  const family = isIP(normalized)
  if (family === 0 || blockedAddresses.check(normalized, family === 4 ? 'ipv4' : 'ipv6')) {
    throw new CatalogNetworkError('blocked-address')
  }
  return family as 4 | 6
}

export function pinnedLookupResult(options: { readonly all?: boolean | undefined }, pinned: PinnedAddress): PinnedAddress | PinnedAddress[] {
  return options.all ? [pinned] : pinned
}

function validateUrl(value: string): URL {
  let url: URL
  try {
    url = new URL(value)
  } catch {
    throw new CatalogNetworkError('invalid-url')
  }
  if (url.protocol !== 'https:' || url.username || url.password || url.hash || url.port && url.port !== '443') {
    throw new CatalogNetworkError('invalid-url')
  }
  return url
}

function readBody(response: IncomingMessage): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = []
    let size = 0
    response.on('data', (chunk: Buffer | string) => {
      const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)
      size += buffer.length
      if (size > MAX_BODY_BYTES) {
        response.destroy(new CatalogNetworkError('response'))
        return
      }
      chunks.push(buffer)
    })
    response.once('end', () => resolve(Buffer.concat(chunks)))
    response.once('error', reject)
  })
}

async function resolvePinnedAddress(hostname: string): Promise<PinnedAddress> {
  const literal = hostname.replace(/^\[|\]$/gu, '')
  if (isIP(literal)) return { address: literal, family: assertSafeAddress(literal) }
  const addresses = await dns.promises.lookup(hostname, { all: true, verbatim: true })
  if (addresses.length === 0) throw new CatalogNetworkError('blocked-address')
  for (const entry of addresses) assertSafeAddress(entry.address)
  const first = addresses[0]!
  return { address: first.address, family: assertSafeAddress(first.address) }
}

function requestOnce(url: URL, signal: AbortSignal, pinned: PinnedAddress): Promise<RestrictedHttpResponse> {
  return new Promise((resolve, reject) => {
    let settled = false
    let firstByteTimer: NodeJS.Timeout | undefined
    const finish = (callback: () => void) => {
      if (settled) return
      settled = true
      if (firstByteTimer !== undefined) clearTimeout(firstByteTimer)
      callback()
    }
    const proxy = proxyFor(url.hostname)
    const requestOptions: RequestOptions = {
      method: 'GET',
      headers: {
        accept: 'application/json',
        'accept-encoding': 'identity',
        'user-agent': 'dsh-community-market/0.1',
      },
      servername: url.hostname,
      signal,
      timeout: CONNECT_TIMEOUT_MS,
    }
    if (proxy === null) {
      requestOptions.lookup = (_hostname, options, callback) => {
        const result = pinnedLookupResult(options, pinned)
        if (Array.isArray(result)) callback(null, result)
        else callback(null, result.address, result.family)
      }
    } else {
      requestOptions.createConnection = ((_options: unknown, callback: (err: Error | null, socket?: net.Socket) => void) => {
        void connectThroughProxy(proxy, url.hostname, 443, signal, CONNECT_TIMEOUT_MS).then(
          tunnel => {
            // 隧道只是裸 TCP 管道，必须自行升级为 TLS（https 不会对 createConnection 的返回值再包一层）
            const tlsSocket = tls.connect({ socket: tunnel, servername: url.hostname })
            tlsSocket.once('secureConnect', () => callback(null, tlsSocket))
            tlsSocket.once('error', cause => {
              tlsSocket.destroy()
              callback(cause)
            })
          },
          cause => callback(cause),
        )
        return undefined
      }) as never
    }
    const request = https.request(url, requestOptions, response => {
      firstByteTimer = setTimeout(() => {
        request.destroy(new CatalogNetworkError('timeout'))
      }, FIRST_BYTE_TIMEOUT_MS)
      void readBody(response).then(
        body => finish(() => resolve({
          statusCode: response.statusCode ?? 0,
          headers: response.headers,
          body,
        })),
        cause => finish(() => reject(cause)),
      )
    })
    request.once('error', cause => finish(() => reject(cause)))
    request.once('timeout', () => request.destroy(new CatalogNetworkError('timeout')))
    request.end()
  })
}

async function fetchJson(
  start: string,
  signal: AbortSignal,
  resolveAddress: (hostname: string) => Promise<PinnedAddress>,
  request: (url: URL, signal: AbortSignal, pinned: PinnedAddress) => Promise<RestrictedHttpResponse>,
  redirectCount = 0,
): Promise<CatalogHttpResponse> {
  if (signal.aborted) throw new CatalogNetworkError('timeout')
  const url = validateUrl(start)
  if (redirectCount > MAX_REDIRECTS) throw new CatalogNetworkError('redirect')
  const pinned = await resolveAddress(url.hostname)
  const response = await request(url, signal, pinned)
  const status = response.statusCode
  if (status >= 300 && status < 400) {
    const location = response.headers.location
    if (location === undefined) throw new CatalogNetworkError('redirect')
    return await fetchJson(
      new URL(location, url).href,
      signal,
      resolveAddress,
      request,
      redirectCount + 1,
    )
  }
  if (status < 200 || status >= 300) throw new CatalogNetworkError('http')
  const contentType = response.headers['content-type'] ?? ''
  const encoding = response.headers['content-encoding']
  if (!/^(?:application\/json|application\/[^;]+\+json)(?:;|$)/iu.test(contentType)
    || encoding !== undefined && encoding !== 'identity') {
    throw new CatalogNetworkError('response')
  }
  let value: unknown
  try {
    value = JSON.parse(response.body.toString('utf8')) as unknown
  } catch {
    throw new CatalogNetworkError('response')
  }
  return { value, finalUrl: url.href }
}

export function createRestrictedHttpClient(
  options: RestrictedHttpClientOptions = {},
): CatalogHttpClient {
  const resolveAddress = options.resolveAddress ?? resolvePinnedAddress
  const request = options.request ?? requestOnce
  const totalTimeoutMs = options.totalTimeoutMs ?? TOTAL_TIMEOUT_MS

  return {
    async getJson(start, signal) {
      if (signal.aborted) throw new CatalogNetworkError('timeout')
      const totalController = new AbortController()
      let timedOut = false
      const onAbort = () => totalController.abort(signal.reason)
      signal.addEventListener('abort', onAbort, { once: true })
      const totalTimer = setTimeout(() => {
        timedOut = true
        totalController.abort()
      }, totalTimeoutMs)
      try {
        return await fetchJson(start, totalController.signal, resolveAddress, request)
      } catch (cause) {
        if (timedOut) throw new CatalogNetworkError('timeout')
        throw cause
      } finally {
        clearTimeout(totalTimer)
        signal.removeEventListener('abort', onAbort)
      }
    },
  }
}

export const restrictedHttpClient: CatalogHttpClient = createRestrictedHttpClient()
