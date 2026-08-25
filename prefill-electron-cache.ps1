# 预填 @electron/get 缓存：从 npmmirror 下载 Electron 并放进 electron-builder 的缓存目录
# 用法：powershell -ExecutionPolicy Bypass -File F:\my_project\dsh\prefill-electron-cache.ps1

$ErrorActionPreference = 'Stop'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12

$mirror = 'https://npmmirror.com/mirrors/electron/'
$version = '43.4.0'
$fileName = 'electron-v' + $version + '-win32-x64.zip'
$url = $mirror + 'v' + $version + '/' + $fileName
# 打包时若镜像变量生效会用 npmmirror URL 查缓存，没生效会用 GitHub URL 查——两个路径都预填
$githubUrl = 'https://github.com/electron/electron/releases/download/v' + $version + '/' + $fileName

# 1. 用 @electron/get 自己的代码算出缓存路径（保证与打包时的查找路径完全一致）
$js = 'const{Cache}=require(String.raw`F:\my_project\dsh\dsh-plugin-desktop\node_modules\@electron\get\dist\cjs\Cache.js`);const c=new Cache();console.log(c.getCachePath(process.argv[1],process.argv[2]));console.log(c.getCachePath(process.argv[3],process.argv[2]));'
$paths = node -e $js $url $fileName $githubUrl | ForEach-Object { $_.Trim() } | Where-Object { $_ -ne '' }

foreach ($p in $paths) { Write-Host ('cache target: ' + $p) }
if ($paths.Count -eq 0) { Write-Host 'ERROR: no cache path resolved'; exit 1 }

$allCached = $true
foreach ($p in $paths) { if (-not (Test-Path $p)) { $allCached = $false } }
if ($allCached) {
    Write-Host 'already cached, skip download'
    exit 0
}

# 2. 从 npmmirror 下载（137 MB）：BITS 优先（断点续传），失败回退 curl.exe（也支持断点）
$tmp = Join-Path $env:TEMP $fileName
$expected = 137.7
function Get-MB([string]$f) { if (Test-Path $f) { [Math]::Round((Get-Item $f).Length / 1MB, 1) } else { 0 } }
if ((Get-MB $tmp) -lt 130) {
    Write-Host ('downloading ' + $url + ' via BITS ...')
    try {
        Import-Module BitsTransfer -ErrorAction Stop
        Start-BitsTransfer -Source $url -Destination $tmp -Description 'electron zip'
    } catch {
        Write-Host ('BITS failed: ' + $_.Exception.Message + ' -> fallback to curl')
        & curl.exe -L -C - -o $tmp $url
        if ($LASTEXITCODE -ne 0) { Write-Host 'curl failed'; exit 1 }
    }
}
Write-Host ('downloaded: ' + (Get-MB $tmp) + ' MB')
if ((Get-MB $tmp) -lt 130) { Write-Host 'ERROR: file too small, download incomplete'; exit 1 }

# 3. 复制进所有缓存路径
foreach ($p in $paths) {
    if (-not (Test-Path $p)) {
        New-Item -ItemType Directory -Force -Path (Split-Path $p -Parent) | Out-Null
        Copy-Item $tmp $p -Force
        Write-Host ('filled: ' + $p)
    }
}
Write-Host 'DONE: electron cache prefilled'
