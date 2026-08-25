window.__ModuleLoader__.load({
	id: "workbuddy",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });

		//#region constants
		/** Stable data attribute identifying the injected sidebar entry row. */
		const ENTRY_SELECTOR = "[data-dsh-workbuddy-entry]";
		/** Style element id (injected once). */
		const STYLE_ID = "workbuddy-style";
		/** Inline briefcase icon (matches the shell's 16px nav-icon look). */
		const ICON = '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="5" width="12" height="8.5" rx="1.5"/><path d="M5.5 5V3.8A1.3 1.3 0 0 1 6.8 2.5h2.4a1.3 1.3 0 0 1 1.3 1.3V5M2 8.2h12"/></svg>';
		//#endregion

		//#region styles
		const CSS = `
${ENTRY_SELECTOR} {
	display: flex; align-items: center; gap: 8px;
	width: 100%; height: 32px; box-sizing: border-box;
	padding: 0 12px; margin: 0; flex: none;
	border: none; border-radius: 8px; background: transparent;
	color: var(--dsw-alias-label-secondary, inherit); font: inherit;
	font-size: 13px; text-align: left; cursor: pointer;
	white-space: nowrap;
}
${ENTRY_SELECTOR}:hover { background: var(--dsw-specific-sidebar-nav-item-hover, rgba(255,255,255,.07)); color: var(--dsw-alias-label-primary, inherit); }
${ENTRY_SELECTOR}[data-active] { background: var(--dsw-specific-sidebar-nav-item-active, rgba(255,255,255,.1)); color: var(--dsw-alias-label-primary, inherit); font-weight: 600; }
${ENTRY_SELECTOR} .wb-entry-icon { flex: none; display: inline-flex; justify-content: center; align-items: center; }
${ENTRY_SELECTOR} .wb-entry-label { overflow: hidden; text-overflow: ellipsis; }
.wb-backdrop {
	--wb-rgb: 76,195,255;
	position: fixed; inset: 0; z-index: 9000;
	background:
		radial-gradient(900px 420px at 50% -8%, rgba(var(--wb-rgb),.16), transparent 70%),
		linear-gradient(rgba(var(--wb-rgb),.045) 1px, transparent 1px),
		linear-gradient(90deg, rgba(var(--wb-rgb),.045) 1px, transparent 1px),
		rgba(4,7,13,.62);
	background-size: auto, 36px 36px, 36px 36px, auto;
	display: flex; align-items: flex-start; justify-content: center;
	padding: 48px 24px;
}
.wb-panel {
	width: min(860px, 100%); max-height: calc(100vh - 96px); overflow: auto;
	background: linear-gradient(180deg, #0e1420, #0a0e17);
	color: #e6e8eb;
	border: 1px solid rgba(var(--wb-rgb),.32); border-radius: 12px;
	box-shadow: 0 0 0 1px rgba(8,12,20,.8), 0 18px 56px rgba(0,0,0,.6), 0 0 42px rgba(var(--wb-rgb),.14);
	font-family: inherit;
	/* HUD cockpit theme tokens */
	--wb-glow: rgb(var(--wb-rgb));
	--wb-line: rgba(var(--wb-rgb),.22);
	--wb-field: #0a0f1a;
	--wb-mut: #7e8b9e;
}
.wb-header {
	position: relative; overflow: hidden;
	display: flex; align-items: center;
	padding: 16px 20px; border-bottom: 1px solid rgba(var(--wb-rgb),.22);
}
/* HUD sweep line crossing the header */
.wb-header::after {
	content: ""; position: absolute; left: 0; bottom: 0; height: 1px; width: 38%;
	background: linear-gradient(90deg, transparent, rgba(var(--wb-rgb),.85), transparent);
	animation: wb-sweep 3.6s linear infinite;
}
@keyframes wb-sweep { from { transform: translateX(-110%); } to { transform: translateX(300%); } }
@media (prefers-reduced-motion: reduce) { .wb-header::after { animation: none; } }
.wb-title { font-size: 15px; font-weight: 600; letter-spacing: 3px; text-shadow: 0 0 14px rgba(var(--wb-rgb),.55); }
.wb-sub { color: #9aa1ab; font-size: 12px; margin-left: 10px; font-weight: 400; }
.wb-close {
	margin-left: auto; background: transparent; border: none;
	color: #9aa1ab; font-size: 18px; line-height: 1;
	padding: 4px 10px; border-radius: 6px; cursor: pointer;
}
.wb-close:hover { background: rgba(255,255,255,.08); color: #fff; }
.wb-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 14px; padding: 18px 20px; }
.wb-card {
	position: relative;
	background: linear-gradient(180deg, rgba(var(--wb-rgb),.06), rgba(var(--wb-rgb),.015));
	border: 1px solid rgba(var(--wb-rgb),.16);
	border-radius: 10px; padding: 14px 16px;
	transition: border-color .2s, box-shadow .2s, transform .2s;
}
/* HUD corner brackets on the cockpit card */
.wb-cockpit::before, .wb-cockpit::after {
	content: ""; position: absolute; width: 14px; height: 14px; pointer-events: none;
	border: 0 solid rgba(var(--wb-rgb),.75);
}
.wb-cockpit::before { top: -1px; left: -1px; border-top-width: 2px; border-left-width: 2px; border-top-left-radius: 10px; }
.wb-cockpit::after { bottom: -1px; right: -1px; border-bottom-width: 2px; border-right-width: 2px; border-bottom-right-radius: 10px; }
.wb-card h3 { margin: 0 0 8px; font-size: 14px; display: flex; align-items: center; width: 100%; }
.wb-cockpit { grid-column: 1 / -1; }
.wb-ws { font-size: 12px; color: #9aa1ab; margin-bottom: 8px; }
.wb-ws b { color: #e6e8eb; font-weight: 600; }
.wb-input {
	width: 100%; min-height: 96px; resize: vertical; box-sizing: border-box;
	background: #12141a; color: #e6e8eb;
	border: 1px solid rgba(255,255,255,.12); border-radius: 8px;
	padding: 10px 12px; font: inherit; font-size: 13px; line-height: 1.6;
}
.wb-input:focus { outline: none; border-color: #4c8dff; }
.wb-actions { display: flex; align-items: center; gap: 12px; margin-top: 10px; }
.wb-launch {
	background: linear-gradient(135deg, rgba(var(--wb-rgb),1), rgba(var(--wb-rgb),.55)); color: #04101e;
	border: none; border-radius: 8px;
	padding: 8px 20px; font-size: 13px; font-weight: 700; letter-spacing: 1px; cursor: pointer;
	box-shadow: 0 0 18px rgba(var(--wb-rgb),.35);
	animation: wb-launch-glow 2.6s ease-in-out infinite;
}
.wb-launch:hover { filter: brightness(1.15); }
.wb-launch:disabled { opacity: .55; cursor: default; animation: none; }
@keyframes wb-launch-glow {
	0%, 100% { box-shadow: 0 0 10px rgba(var(--wb-rgb),.25); }
	50% { box-shadow: 0 0 26px rgba(var(--wb-rgb),.55); }
}
@media (prefers-reduced-motion: reduce) { .wb-launch { animation: none; } }
.wb-status { font-size: 12px; color: #9aa1ab; min-height: 16px; }
.wb-status.wb-err { color: #ff7a7a; }
.wb-status.wb-ok { color: #6fdd8b; }
.wb-soon { opacity: .72; }
.wb-soon p { margin: 0; font-size: 12px; color: #8a919c; line-height: 1.6; }
.wb-badge {
	font-size: 11px; color: #8a919c; background: rgba(255,255,255,.06);
	padding: 2px 8px; border-radius: 999px; margin-left: auto; flex: none;
}
.wb-card.wb-openable { cursor: pointer; }
.wb-card.wb-openable:hover { border-color: rgba(255,255,255,.25); }
.wb-view[hidden] { display: none; }
.wb-back {
	background: transparent; border: none; color: #9aa1ab;
	font-size: 13px; padding: 4px 10px; margin-right: 6px;
	border-radius: 6px; cursor: pointer;
}
.wb-back:hover { background: rgba(255,255,255,.08); color: #fff; }
.wb-view-plan { padding: 16px 20px 20px; }
.wb-plan-tools { display: flex; gap: 8px; margin-bottom: 12px; }
.wb-plan-date {
	background: #12141a; color: #e6e8eb; border: 1px solid rgba(255,255,255,.12);
	border-radius: 8px; padding: 0 10px; height: 36px; font: inherit; font-size: 13px;
}
.wb-plan-input {
	flex: 1; background: #12141a; color: #e6e8eb;
	border: 1px solid rgba(255,255,255,.12); border-radius: 8px;
	padding: 0 12px; height: 36px; font: inherit; font-size: 13px;
}
.wb-plan-input:focus, .wb-plan-date:focus { outline: none; border-color: #4c8dff; }
.wb-plan-add {
	background: #3d7eff; color: #fff; border: none; border-radius: 8px;
	padding: 0 16px; height: 36px; font-size: 13px; font-weight: 600; cursor: pointer;
}
.wb-plan-add:hover { background: #5a91ff; }
.wb-plan-tabs { display: flex; gap: 6px; margin-bottom: 10px; }
.wb-tab {
	background: rgba(255,255,255,.05); color: #9aa1ab; border: none; border-radius: 999px;
	padding: 4px 14px; font-size: 12px; cursor: pointer;
}
.wb-tab-active { background: rgba(61,126,255,.22); color: #8fb5ff; }
.wb-plan-list { display: flex; flex-direction: column; gap: 4px; min-height: 120px; max-height: 42vh; overflow: auto; }
.wb-task {
	display: flex; align-items: center; gap: 10px;
	background: rgba(255,255,255,.03); border: 1px solid rgba(255,255,255,.06);
	border-radius: 8px; padding: 8px 12px; cursor: pointer; font-size: 13px;
}
.wb-task:hover { border-color: rgba(255,255,255,.16); }
.wb-task input { flex: none; }
.wb-task-title { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.wb-task-done .wb-task-title { text-decoration: line-through; color: #8a919c; }
.wb-task-date { flex: none; font-size: 12px; color: #8a919c; }
.wb-task-del {
	flex: none; background: transparent; border: none; color: #6b7280;
	font-size: 15px; cursor: pointer; padding: 0 4px; border-radius: 4px;
}
.wb-task-del:hover { color: #ff7a7a; }
.wb-plan-empty { color: #6b7280; font-size: 13px; padding: 24px 0; text-align: center; }
.wb-plan-footer { display: flex; align-items: center; gap: 10px; margin-top: 14px; }
.wb-plan-stats { flex: 1; font-size: 12px; color: #8a919c; }
.wb-plan-copy, .wb-plan-download {
	background: rgba(255,255,255,.06); color: #e6e8eb; border: 1px solid rgba(255,255,255,.12);
	border-radius: 8px; padding: 7px 14px; font-size: 12px; cursor: pointer; white-space: nowrap;
}
.wb-plan-copy:hover, .wb-plan-download:hover { border-color: rgba(255,255,255,.3); }
/* experience library */
.wb-exp-tools { display: flex; gap: 8px; margin-bottom: 10px; }
.wb-exp-search {
	flex: 1; background: #12141a; color: #e6e8eb;
	border: 1px solid rgba(255,255,255,.12); border-radius: 8px;
	padding: 0 12px; height: 34px; font: inherit; font-size: 13px;
}
.wb-exp-search:focus { outline: none; border-color: #4c8dff; }
.wb-exp-new {
	background: #3d7eff; color: #fff; border: none; border-radius: 8px;
	padding: 0 14px; height: 34px; font-size: 13px; font-weight: 600; cursor: pointer; white-space: nowrap;
}
.wb-exp-new:hover { background: #5a91ff; }
.wb-exp-form {
	display: flex; flex-direction: column; gap: 8px;
	background: rgba(255,255,255,.03); border: 1px solid rgba(255,255,255,.1);
	border-radius: 10px; padding: 12px; margin-bottom: 10px;
}
.wb-exp-form input, .wb-exp-form textarea {
	background: #12141a; color: #e6e8eb; border: 1px solid rgba(255,255,255,.12);
	border-radius: 8px; padding: 8px 10px; font: inherit; font-size: 13px;
}
.wb-exp-form textarea { min-height: 72px; resize: vertical; line-height: 1.6; }
.wb-exp-form input:focus, .wb-exp-form textarea:focus { outline: none; border-color: #4c8dff; }
.wb-exp-form-actions { display: flex; gap: 8px; justify-content: flex-end; }
.wb-exp-form-actions button { border: none; border-radius: 6px; padding: 6px 14px; font-size: 12px; cursor: pointer; }
.wb-exp-save { background: #3d7eff; color: #fff; }
.wb-exp-cancel { background: rgba(255,255,255,.08); color: #9aa1ab; }
.wb-exp-list { display: flex; flex-direction: column; gap: 8px; min-height: 120px; max-height: 42vh; overflow: auto; }
.wb-exp-card { background: rgba(255,255,255,.03); border: 1px solid rgba(255,255,255,.07); border-radius: 8px; padding: 10px 12px; cursor: pointer; }
.wb-exp-card:hover { border-color: rgba(255,255,255,.16); }
.wb-exp-head { display: flex; align-items: center; gap: 8px; }
.wb-exp-title { flex: 1; min-width: 0; font-size: 13px; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.wb-exp-date { font-size: 11px; color: #8a919c; flex: none; }
.wb-exp-del { background: transparent; border: none; color: #6b7280; font-size: 14px; cursor: pointer; padding: 0 4px; flex: none; }
.wb-exp-del:hover { color: #ff7a7a; }
.wb-exp-tags { margin-top: 4px; display: flex; gap: 4px; flex-wrap: wrap; }
.wb-exp-tag { font-size: 11px; color: #8fb5ff; background: rgba(61,126,255,.14); padding: 1px 8px; border-radius: 999px; }
.wb-exp-content { margin-top: 6px; font-size: 12px; color: #b8bec7; line-height: 1.6; white-space: pre-wrap; word-break: break-all; }
.wb-exp-collapsed .wb-exp-content { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
/* achievement report */
.wb-view-exp, .wb-view-report { padding: 16px 20px 20px; }
.wb-report-tools { display: flex; gap: 8px; align-items: center; margin-bottom: 10px; }
.wb-report-range {
	background: #12141a; color: #e6e8eb; border: 1px solid rgba(255,255,255,.12);
	border-radius: 8px; padding: 0 10px; height: 34px; font: inherit; font-size: 13px;
}
.wb-report-section-title { font-size: 12px; color: #9aa1ab; margin: 10px 0 6px; }
.wb-report-input-row { display: flex; gap: 8px; }
.wb-report-input {
	flex: 1; background: #12141a; color: #e6e8eb;
	border: 1px solid rgba(255,255,255,.12); border-radius: 8px;
	padding: 0 12px; height: 34px; font: inherit; font-size: 13px;
}
.wb-report-input:focus { outline: none; border-color: #4c8dff; }
.wb-report-add {
	background: #3d7eff; color: #fff; border: none; border-radius: 8px;
	padding: 0 14px; height: 34px; font-size: 13px; cursor: pointer;
}
.wb-report-list { display: flex; flex-direction: column; gap: 4px; min-height: 40px; max-height: 20vh; overflow: auto; }
.wb-report-item {
	display: flex; align-items: center; gap: 8px;
	background: rgba(255,255,255,.03); border: 1px solid rgba(255,255,255,.06);
	border-radius: 8px; padding: 7px 12px; font-size: 13px;
}
.wb-report-item span { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.wb-report-summary {
	background: rgba(61,126,255,.08); border: 1px solid rgba(61,126,255,.2);
	border-radius: 8px; padding: 10px 12px;
	font-size: 12px; color: #b8bec7; line-height: 1.8; margin-top: 12px;
}
.wb-report-summary b { color: #8fb5ff; }
.wb-grid-footer { grid-column: 1 / -1; display: flex; align-items: center; gap: 8px; justify-content: flex-end; }
.wb-data-btn {
	background: rgba(255,255,255,.06); color: #9aa1ab; border: 1px solid rgba(255,255,255,.12);
	border-radius: 8px; padding: 6px 12px; font-size: 12px; cursor: pointer;
}
.wb-data-btn:hover { border-color: rgba(255,255,255,.3); color: #e6e8eb; }
.wb-card-stats { margin-top: 8px; font-size: 12px; color: #8fb5ff; }
.wb-exp-edit { background: transparent; border: none; color: #6b7280; font-size: 12px; cursor: pointer; padding: 0 4px; flex: none; }
.wb-exp-edit:hover { color: #8fb5ff; }
.wb-capture-mute { display: flex; align-items: center; gap: 5px; font-size: 12px; color: #8a919c; margin-right: auto; cursor: pointer; }
/* requirement pipeline */
.wb-pipe-list { display: flex; flex-direction: column; gap: 4px; min-height: 34px; max-height: 24vh; overflow: auto; }
.wb-pipe-row {
	display: flex; align-items: center; gap: 8px;
	background: rgba(255,255,255,.03); border: 1px solid rgba(255,255,255,.06);
	border-radius: 8px; padding: 6px 10px; font-size: 12px;
}
.wb-pipe-status {
	flex: none; border: none; border-radius: 999px; padding: 2px 10px;
	font-size: 11px; cursor: pointer; font-family: inherit;
}
.wb-pipe-status-doing { background: rgba(61,126,255,.18); color: #8fb5ff; }
.wb-pipe-status-done { background: rgba(111,221,139,.14); color: #6fdd8b; }
.wb-pipe-status-dropped { background: rgba(255,255,255,.07); color: #8a919c; }
.wb-pipe-text { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: #c6ccd4; }
.wb-pipe-meta { flex: none; color: #6b7280; font-size: 11px; }
.wb-pipe-del {
	flex: none; background: transparent; border: none; color: #6b7280;
	font-size: 14px; cursor: pointer; padding: 0 4px; border-radius: 4px;
}
.wb-pipe-del:hover { color: #ff7a7a; }
.wb-pipe-empty { color: #5f6672; font-size: 11px; padding: 2px 0; }
.wb-pipe-divider { border-top: 1px solid rgba(255,255,255,.07); margin: 14px -16px; }
.wb-pipe-link { display: flex; align-items: center; cursor: pointer; }
.wb-pipe-title { font-size: 12px; color: #9aa1ab; font-weight: 600; }
.wb-pipe-link:hover .wb-pipe-title { color: #c6ccd4; }
.wb-pipe-link .wb-badge { margin-left: auto; }
.wb-pipe-goto { margin-left: 8px; font-size: 12px; color: #8fb5ff; }
.wb-pipe-link:hover .wb-pipe-goto { color: #b0cdff; }
.wb-view-pipe { padding: 16px 20px 20px; }
.wb-view-pipe .wb-pipe-list { max-height: 56vh; }
/* HUD theme overrides */
.wb-ws { color: var(--wb-mut); }
.wb-input, .wb-plan-date, .wb-plan-input, .wb-exp-search, .wb-report-range, .wb-report-input,
.wb-exp-form input, .wb-exp-form textarea {
	background: var(--wb-field); border-color: var(--wb-line);
}
.wb-input:focus, .wb-plan-input:focus, .wb-plan-date:focus, .wb-exp-search:focus,
.wb-report-input:focus, .wb-exp-form input:focus, .wb-exp-form textarea:focus {
	outline: none; border-color: var(--wb-glow); box-shadow: 0 0 0 2px rgba(var(--wb-rgb),.15);
}
.wb-actions .wb-status { color: var(--wb-mut); }
.wb-badge { color: #a7dcff; background: rgba(var(--wb-rgb),.1); border: 1px solid rgba(var(--wb-rgb),.28); }
.wb-card.wb-openable:hover {
	border-color: rgba(var(--wb-rgb),.5);
	box-shadow: 0 0 20px rgba(var(--wb-rgb),.14), inset 0 0 22px rgba(var(--wb-rgb),.04);
	transform: translateY(-1px);
}
.wb-tab { background: rgba(var(--wb-rgb),.06); color: var(--wb-mut); border: 1px solid transparent; }
.wb-tab-active { background: rgba(var(--wb-rgb),.16); border-color: rgba(var(--wb-rgb),.35); color: #a7dcff; }
.wb-task, .wb-exp-card, .wb-report-item, .wb-pipe-row {
	background: rgba(var(--wb-rgb),.03); border-color: rgba(var(--wb-rgb),.12);
}
.wb-task:hover, .wb-exp-card:hover { border-color: rgba(var(--wb-rgb),.35); }
.wb-card-stats { color: #6fd0ff; text-shadow: 0 0 10px rgba(var(--wb-rgb),.3); }
.wb-plan-copy, .wb-plan-download, .wb-data-btn {
	background: rgba(var(--wb-rgb),.06); border-color: rgba(var(--wb-rgb),.2); color: #aeb9c8;
}
.wb-plan-copy:hover, .wb-plan-download:hover, .wb-data-btn:hover {
	border-color: rgba(var(--wb-rgb),.5); color: #e6f3ff; box-shadow: 0 0 12px rgba(var(--wb-rgb),.16);
}
.wb-back { color: #a7dcff; }
.wb-back:hover { background: rgba(var(--wb-rgb),.12); color: #fff; }
/* launch mode & requirement templates */
.wb-mode { display: flex; gap: 6px; margin-bottom: 8px; }
.wb-mode-btn {
	background: rgba(var(--wb-rgb),.06); color: var(--wb-mut); border: 1px solid transparent; border-radius: 999px;
	padding: 3px 14px; font-size: 12px; cursor: pointer; font-family: inherit;
}
.wb-mode-btn:hover { color: #a7dcff; }
.wb-mode-active { background: rgba(var(--wb-rgb),.16); border-color: rgba(var(--wb-rgb),.35); color: #a7dcff; }
.wb-templates { display: flex; align-items: center; gap: 6px; margin-bottom: 8px; flex-wrap: wrap; }
.wb-tpl-label { font-size: 11px; color: var(--wb-mut); }
.wb-tpl {
	background: transparent; color: #9fb6cc; border: 1px dashed rgba(var(--wb-rgb),.3); border-radius: 999px;
	padding: 2px 10px; font-size: 11px; cursor: pointer; font-family: inherit;
}
.wb-tpl:hover { border-color: rgba(var(--wb-rgb),.6); color: #cfe8ff; background: rgba(var(--wb-rgb),.08); }
.wb-pipe-re {
	flex: none; background: transparent; border: none; color: #6b7280;
	font-size: 11px; cursor: pointer; padding: 0 4px; border-radius: 4px;
}
.wb-pipe-re:hover { color: #8fb5ff; }
/* standup report & pomodoro */
.wb-pomo-dock {
	position: sticky; bottom: 12px;
	display: flex; justify-content: flex-end;
	padding: 10px 18px 2px; pointer-events: none;
}
.wb-pomo-chip {
	pointer-events: auto;
	background: rgba(10,14,23,.92); color: #a7dcff;
	border: 1px solid rgba(var(--wb-rgb),.35); border-radius: 999px;
	padding: 5px 16px; font-size: 12px; cursor: pointer; font-family: inherit; white-space: nowrap;
	box-shadow: 0 4px 18px rgba(0,0,0,.45), 0 0 12px rgba(var(--wb-rgb),.12);
}
.wb-pomo-chip:hover { border-color: rgba(var(--wb-rgb),.55); color: #cfe8ff; }
.wb-pomo-chip-running { color: #6fd0ff; border-color: rgba(var(--wb-rgb),.55); text-shadow: 0 0 8px rgba(var(--wb-rgb),.45); }
.wb-kbd-hint {
	margin-left: auto; font-size: 11px; color: var(--wb-mut);
	border: 1px solid rgba(255,255,255,.14); border-radius: 4px; padding: 1px 6px; white-space: nowrap;
}
.wb-view-standup { padding: 16px 20px 20px; }
.wb-standup-text {
	width: 100%; box-sizing: border-box; min-height: 44vh; resize: vertical;
	background: var(--wb-field); color: #dfe7f2; border: 1px solid var(--wb-line);
	border-radius: 10px; padding: 12px 14px; font: inherit; font-size: 13px; line-height: 1.9;
}
.wb-standup-text:focus { outline: none; border-color: var(--wb-glow); box-shadow: 0 0 0 2px rgba(var(--wb-rgb),.15); }
.wb-view-pomo { padding: 22px 20px; display: flex; flex-direction: column; align-items: center; gap: 12px; }
.wb-pomo-ring {
	width: 190px; height: 190px; border-radius: 50%; flex: none;
	background: conic-gradient(rgba(var(--wb-rgb),.85) 0deg, rgba(var(--wb-rgb),.07) 0);
	display: flex; align-items: center; justify-content: center;
	filter: drop-shadow(0 0 14px rgba(var(--wb-rgb),.22));
}
.wb-pomo-ring-in {
	width: 160px; height: 160px; border-radius: 50%; background: #0a0e17;
	display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px;
}
.wb-pomo-time { font-size: 34px; font-weight: 700; color: #cfe8ff; text-shadow: 0 0 16px rgba(var(--wb-rgb),.5); font-variant-numeric: tabular-nums; }
.wb-pomo-phase { font-size: 11px; color: var(--wb-mut); letter-spacing: 3px; }
.wb-pomo-label {
	width: min(420px, 100%); box-sizing: border-box;
	background: var(--wb-field); color: #e6e8eb; border: 1px solid var(--wb-line);
	border-radius: 8px; padding: 0 12px; height: 34px; font: inherit; font-size: 13px;
}
.wb-pomo-label:focus { outline: none; border-color: var(--wb-glow); box-shadow: 0 0 0 2px rgba(var(--wb-rgb),.15); }
.wb-pomo-durs { display: flex; gap: 6px; }
.wb-pomo-ctrl { display: flex; align-items: center; gap: 10px; }
.wb-pomo-done { display: flex; flex-direction: column; align-items: center; gap: 8px; }
.wb-pomo-done-text { font-size: 13px; color: #7ee0a3; }
.wb-pomo-done-actions { display: flex; gap: 8px; flex-wrap: wrap; justify-content: center; }
.wb-pomo-stats { font-size: 12px; color: var(--wb-mut); }
.wb-mode-hint { font-size: 11px; color: var(--wb-mut); margin: -2px 0 8px; min-height: 14px; }
.wb-mode-hint-warn { color: #d9a441; }
/* experience flip strip */
.wb-flip {
	display: flex; align-items: center; gap: 10px;
	margin: 14px 20px 0; padding: 8px 12px;
	border: 1px dashed rgba(var(--wb-rgb),.28); border-radius: 10px;
	background: rgba(var(--wb-rgb),.04); font-size: 12px;
}
.wb-flip-label { flex: none; color: #6fd0ff; font-size: 11px; letter-spacing: 1px; }
.wb-flip-text { flex: 1; min-width: 0; color: #b8bec7; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; cursor: pointer; }
.wb-flip-text:hover { color: #fff; }
.wb-flip-more { flex: none; background: none; border: none; padding: 0; color: var(--wb-mut); font-size: 12px; cursor: pointer; font-family: inherit; }
.wb-flip-more:hover { color: #8fb5ff; }
/* backup hint & theme dots */
.wb-backup-hint { margin-right: auto; font-size: 11px; color: #d9a441; }
.wb-backup-hint:empty { display: none; }
.wb-theme-dots { display: inline-flex; gap: 6px; align-items: center; margin-right: 6px; }
.wb-dot { width: 14px; height: 14px; border-radius: 50%; padding: 0; background: var(--dot); border: 1px solid rgba(255,255,255,.3); cursor: pointer; }
.wb-dot:hover { filter: brightness(1.2); }
.wb-dot-active { box-shadow: 0 0 0 2px rgba(255,255,255,.35); }
/* pipe filter tabs & duration stats */
.wb-pipe-tabs { margin-bottom: 10px; }
.wb-pipe-stats { font-size: 12px; color: var(--wb-mut); margin-bottom: 8px; min-height: 14px; }
/* meeting minutes */
.wb-view-minutes { padding: 16px 20px 20px; }
.wb-minutes-src, .wb-minutes-result {
	width: 100%; box-sizing: border-box; resize: vertical;
	background: var(--wb-field); color: #dfe7f2; border: 1px solid var(--wb-line);
	border-radius: 10px; padding: 10px 12px; font: inherit; font-size: 13px; line-height: 1.7;
}
.wb-minutes-src { min-height: 18vh; }
.wb-minutes-result { min-height: 14vh; }
.wb-minutes-src:focus, .wb-minutes-result:focus { outline: none; border-color: var(--wb-glow); box-shadow: 0 0 0 2px rgba(var(--wb-rgb),.15); }
.wb-minutes-status { min-height: 16px; }
`;
		function ensureStyle() {
			if (document.getElementById(STYLE_ID) !== null) return;
			const style = document.createElement("style");
			style.id = STYLE_ID;
			style.textContent = CSS;
			document.head.appendChild(style);
		}
		//#endregion

		//#region pipeline prompt
		/**
		 * Build the captain prompt: AgentTeams assembles a dev team and drives
		 * the requirement through the full pipeline, with human gates at
		 * requirement confirmation and before any release action.
		 */
		function buildPrompt(requirement) {
			return [
				"请使用 AgentTeams 组建一支开发团队，按以下完整流水线处理我的需求：",
				"1. 需求澄清：理解需求并输出明确的验收标准，完成后【暂停等我确认】再继续；",
				"2. 架构设计：给出模块划分、技术选型与关键设计决策；",
				"3. 编码实现：按架构完成编码；",
				"4. 代码审查：安排独立成员审查代码并修复发现的问题；",
				"5. 测试：编写并运行测试，直到通过；",
				"6. 安全扫描：检查依赖漏洞与代码安全问题，给出修复建议；",
				"7. 上线准备：整理上线步骤与检查清单，【暂停等我确认】，未经我确认不得执行任何上线动作。",
				"",
				"组队要求：按需求性质配齐专业角色，不得用单一'开发工程师'包揽编码——涉及界面必须包含 UI 设计师（先输出布局与视觉规范）和前端工程师；涉及服务端或数据逻辑必须包含后端工程师；前后端都涉及时两者分设。",
				"",
				"要求：每完成一个阶段向我简要汇报进展；关键决策点必须暂停等我确认；团队与任务状态保持可追溯；所有汇报保持精简，避免重复输出以控制成本。",
				"",
				"我的需求如下：",
				requirement
			].join("\n");
		}

		/** Lightweight solo prompt: no team, one agent drives a small requirement end to end. */
		function buildSoloPrompt(requirement) {
			return [
				"请你单独直接完成以下需求（无需组建团队）：",
				"1. 需求清晰就直接动手实现；存在歧义时先用最简短的话向我确认，得到答复再动工；",
				"2. 完成后自查一遍改动，并简要说明改了什么、如何验证；",
				"3. 不要执行任何上线/部署动作。",
				"",
				"我的需求如下：",
				requirement
			].join("\n");
		}

		/** Lean-team prompt: minimal crew and three stages, tuned for low token cost. */
		function buildLitePrompt(requirement) {
			return [
				"请使用 AgentTeams 组建一支精简团队（1 名协调 + 1~2 名工程师，不设独立 UI/测试/安全角色），按三个阶段处理我的需求：",
				"1. 用一句话确认需求理解；有歧义就停下向我提问；",
				"2. 完成编码实现，并自查修复明显问题；",
				"3. 简要汇报改了什么、如何验证。",
				"成本控制：所有回复保持精简，不重复已知信息、不复述大段代码；不要执行任何上线/部署动作。",
				"",
				"我的需求如下：",
				requirement
			].join("\n");
		}
		//#endregion

		//#region plan store
		/** localStorage key of the work-plan task list. */
		const PLAN_KEY = "workbuddy.plan.tasks";
		const WEEKDAYS = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];

		function todayStr() {
			const now = new Date();
			return now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0") + "-" + String(now.getDate()).padStart(2, "0");
		}

		/** Monday-first week bounds as yyyy-mm-dd. */
		function weekRange() {
			const now = new Date();
			const monday = new Date(now);
			monday.setDate(now.getDate() - ((now.getDay() + 6) % 7));
			const sunday = new Date(monday);
			sunday.setDate(monday.getDate() + 6);
			const format = (value) => value.getFullYear() + "-" + String(value.getMonth() + 1).padStart(2, "0") + "-" + String(value.getDate()).padStart(2, "0");
			return [format(monday), format(sunday)];
		}

		function loadTasks() {
			try {
				const raw = localStorage.getItem(PLAN_KEY);
				if (raw === null) return [];
				const parsed = JSON.parse(raw);
				if (!Array.isArray(parsed)) return [];
				return parsed.filter((task) => task !== null && typeof task.id === "string" && typeof task.title === "string");
			} catch (error) {
				console.warn("[workbuddy] plan load failed:", error);
				return [];
			}
		}

		function saveTasks(tasks) {
			try { localStorage.setItem(PLAN_KEY, JSON.stringify(tasks)); }
			catch (error) { console.warn("[workbuddy] plan save failed:", error); }
		}

		/** Group tasks by date into a copy-paste-ready plan document. */
		function buildPlanMarkdown(tasks) {
			const lines = ["# 工作计划汇总", "", "> 生成时间：" + new Date().toLocaleString("zh-CN") + " ｜ 共 " + tasks.length + " 项"];
			const groups = new Map();
			for (const task of tasks) {
				const key = task.date === undefined || task.date === "" ? "未排期" : task.date;
				if (!groups.has(key)) groups.set(key, []);
				groups.get(key).push(task);
			}
			const keys = Array.from(groups.keys()).sort((a, b) => (a === "未排期" ? 1 : 0) - (b === "未排期" ? 1 : 0) || a.localeCompare(b));
			for (const key of keys) {
				const suffix = key === "未排期" ? "" : "（" + WEEKDAYS[new Date(key + "T00:00:00").getDay()] + "）";
				lines.push("", "## " + key + suffix);
				for (const task of groups.get(key)) lines.push("- [" + (task.done ? "x" : " ") + "] " + task.title);
			}
			return lines.join("\n") + "\n";
		}

		/** localStorage key of the experience library entries. */
		const EXP_KEY = "workbuddy.exp.entries";
		/** localStorage key of the manually curated report highlights. */
		const REPORT_KEY = "workbuddy.report.highlights";

		function formatDate(value) {
			return value.getFullYear() + "-" + String(value.getMonth() + 1).padStart(2, "0") + "-" + String(value.getDate()).padStart(2, "0");
		}

		function loadExpEntries() {
			try {
				const raw = localStorage.getItem(EXP_KEY);
				if (raw === null) return [];
				const parsed = JSON.parse(raw);
				if (!Array.isArray(parsed)) return [];
				return parsed.filter((entry) => entry !== null && typeof entry.id === "string" && typeof entry.title === "string")
					.map((entry) => ({ ...entry, tags: Array.isArray(entry.tags) ? entry.tags : [], content: typeof entry.content === "string" ? entry.content : "" }));
			} catch (error) {
				console.warn("[workbuddy] exp load failed:", error);
				return [];
			}
		}

		function saveExpEntries(entries) {
			try { localStorage.setItem(EXP_KEY, JSON.stringify(entries)); }
			catch (error) { console.warn("[workbuddy] exp save failed:", error); }
		}

		function loadHighlights() {
			try {
				const raw = localStorage.getItem(REPORT_KEY);
				if (raw === null) return [];
				const parsed = JSON.parse(raw);
				if (!Array.isArray(parsed)) return [];
				return parsed.filter((item) => item !== null && typeof item.id === "string" && typeof item.text === "string");
			} catch (error) {
				console.warn("[workbuddy] highlights load failed:", error);
				return [];
			}
		}

		function saveHighlights(items) {
			try { localStorage.setItem(REPORT_KEY, JSON.stringify(items)); }
			catch (error) { console.warn("[workbuddy] highlights save failed:", error); }
		}

		/** localStorage key recording the date the completion-capture popup was muted. */
		const MUTE_KEY = "workbuddy.capture.mute";

		/** localStorage key of the requirement pipeline: one record per cockpit launch. */
		const PIPE_KEY = "workbuddy.launch.log";
		const PIPE_STATUSES = ["doing", "done", "dropped"];
		const PIPE_LABELS = { doing: "进行中", done: "已完成", dropped: "废弃" };

		function loadPipe() {
			try {
				const raw = localStorage.getItem(PIPE_KEY);
				if (raw === null) return [];
				const parsed = JSON.parse(raw);
				if (!Array.isArray(parsed)) return [];
				return parsed.filter((item) => item !== null && typeof item.id === "string" && typeof item.requirement === "string")
					.map((item) => ({ ...item, status: PIPE_STATUSES.includes(item.status) ? item.status : "doing", workspace: typeof item.workspace === "string" ? item.workspace : "", mode: item.mode === "solo" || item.mode === "lite" ? item.mode : "team", statusChangedAt: typeof item.statusChangedAt === "number" ? item.statusChangedAt : (typeof item.createdAt === "number" ? item.createdAt : Date.now()) }));
			} catch (error) {
				console.warn("[workbuddy] pipe load failed:", error);
				return [];
			}
		}

		function savePipe(items) {
			try { localStorage.setItem(PIPE_KEY, JSON.stringify(items)); }
			catch (error) { console.warn("[workbuddy] pipe save failed:", error); }
		}

		/** localStorage key of the pomodoro focus log: one entry per finished session. */
		const POMO_KEY = "workbuddy.pomo.log";

		function loadPomoLog() {
			try {
				const raw = localStorage.getItem(POMO_KEY);
				if (raw === null) return [];
				const parsed = JSON.parse(raw);
				if (!Array.isArray(parsed)) return [];
				return parsed.filter((item) => item !== null && typeof item.id === "string" && typeof item.endedAt === "number")
					.map((item) => ({ ...item, label: typeof item.label === "string" ? item.label : "", minutes: typeof item.minutes === "number" ? item.minutes : 25 }));
			} catch (error) {
				console.warn("[workbuddy] pomo log load failed:", error);
				return [];
			}
		}

		function savePomoLog(items) {
			try { localStorage.setItem(POMO_KEY, JSON.stringify(items)); }
			catch (error) { console.warn("[workbuddy] pomo log save failed:", error); }
		}

		/** localStorage key of the date (yyyy-mm-dd) the backup was last exported. */
		const BACKUP_LAST_KEY = "workbuddy.backup.last";

		/** Serialize every Cockpit store into one restorable backup object. */
		function buildBackup() {
			return { app: "workbuddy", version: 1, exportedAt: new Date().toISOString(), plan: loadTasks(), exp: loadExpEntries(), highlights: loadHighlights(), pipe: loadPipe(), pomoLog: loadPomoLog() };
		}

		/** Restore from a parsed backup object; returns an error string or null on success. */
		function restoreBackup(data) {
			if (data === null || typeof data !== "object" || data.app !== "workbuddy") return "不是驾驶舱备份文件";
			if (Array.isArray(data.plan)) saveTasks(data.plan);
			if (Array.isArray(data.exp)) saveExpEntries(data.exp);
			if (Array.isArray(data.highlights)) saveHighlights(data.highlights);
			if (Array.isArray(data.pipe)) savePipe(data.pipe);
			if (Array.isArray(data.pomoLog)) savePomoLog(data.pomoLog);
			return null;
		}

		/** Render the experience library as a shareable document. */
		function buildExpMarkdown(entries) {
			const lines = ["# 项目经验库", "", "> 生成时间：" + new Date().toLocaleString("zh-CN") + " ｜ 共 " + entries.length + " 条"];
			const sorted = [...entries].sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt);
			for (const entry of sorted) {
				const meta = "- 日期：" + entry.date + (entry.tags.length > 0 ? " ｜ 标签：" + entry.tags.map((tag) => "#" + tag).join(" ") : "");
				lines.push("", "## " + entry.title, "", meta);
				if (entry.content !== "") lines.push("", entry.content);
			}
			return lines.join("\n") + "\n";
		}

		/** Aggregate finished plan items, fresh experiences and manual highlights into an upward report. */
		function buildReportMarkdown(rangeLabel, doneTasks, pendingTasks, entries, highlights) {
			const lines = ["# 成果汇报", "", "> 范围：" + rangeLabel + " ｜ 生成时间：" + new Date().toLocaleString("zh-CN")];
			lines.push("", "## 一、完成事项");
			if (doneTasks.length === 0) lines.push("", "（本期暂无已完成计划项，可先在「工作计划」里勾选完成）");
			else for (const task of doneTasks) lines.push("- " + task.title + (task.date !== "" ? "（" + task.date + "）" : ""));
			lines.push("", "## 二、沉淀经验");
			if (entries.length === 0) lines.push("", "（本期暂无新增经验）");
			else for (const entry of entries) lines.push("- **" + entry.title + "**（" + entry.date + "）");
			if (highlights.length > 0) {
				lines.push("", "## 三、亮点成果");
				for (const item of highlights) lines.push("- " + item.text);
			}
			lines.push("", "## 四、下一步计划");
			if (pendingTasks.length === 0) lines.push("", "- （待补充）");
			else for (const task of pendingTasks) lines.push("- " + task.title + (task.date !== "" ? "（计划 " + task.date + "）" : ""));
			return lines.join("\n") + "\n";
		}

		/** Meeting-minutes split prompt: ask the AI to output plain task lines the plugin can parse back. */
		function buildMinutesPrompt(minutes) {
			return [
				"请从以下会议纪要中提取所有待办/行动项，输出为任务清单。",
				"严格使用下面的纯文本格式，每行一条，不要标题、编号、解释或其他内容：",
				"- 任务内容 | YYYY-MM-DD（没有明确截止时间则省略竖线及日期）",
				"",
				"会议纪要：",
				minutes
			].join("\n");
		}
		//#endregion
		/**
		 * The row container: the parent of the logo row inside the sidebar
		 * column (NOT the column itself — inserting into the column breaks its
		 * layout and hides the bottom items).
		 */
		function sidebarRoot() {
			const column = document.querySelector('[data-pane="sidebar"], [class*="sidebarCol"]');
			if (column === null) return null;
			return column.querySelector('[class*="logoRow"]')?.parentElement ?? null;
		}

		/** The New Session button: nested in the logo row on current shells, a direct child on legacy shells. */
		function newSessionButton(root) {
			const nested = root.querySelector('button[class*="newSession"]');
			if (nested !== null) return nested;
			for (const child of root.children) if (child.tagName === "BUTTON") return child;
		}

		/** Build the detached entry button. */
		function createEntry(onToggle) {
			const entry = document.createElement("button");
			entry.type = "button";
			entry.setAttribute("data-dsh-workbuddy-entry", "");
			entry.setAttribute("data-dsh-plugin", "workbuddy");
			entry.setAttribute("data-dsh-part", "sidebar-entry");
			entry.className = "wb-entry";
			entry.setAttribute("aria-label", "驾驶舱");
			entry.setAttribute("title", "驾驶舱：个人效率中枢");
			entry.innerHTML = '<span class="wb-entry-icon">' + ICON + '</span><span class="wb-entry-label">驾驶舱</span>';
			entry.addEventListener("click", onToggle);
			return entry;
		}

		/**
		 * Re-insert the entry right after the New Session row. Never falls back
		 * to prepend: without the anchor the entry simply stays unmounted until
		 * the next self-heal pass.
		 * @returns true once placed.
		 */
		function placeEntry(root, entry) {
			if (entry.parentElement === root) return true;
			const button = newSessionButton(root);
			if (button === undefined) return false;
			const row = button.closest('[class*="logoRow"]');
			const anchor = row !== null && row.parentElement === root ? row.nextSibling : button.nextSibling;
			root.insertBefore(entry, anchor);
			return true;
		}

		/**
		 * Mount the sidebar entry, waiting for the shell to render and
		 * self-healing on later React re-renders (same policy as the
		 * task-board / skill-explorer entries).
		 * @returns disposer removing the entry and its observer.
		 */
		function mountSidebarEntry(onToggle) {
			const entry = createEntry(onToggle);
			let disposed = false;
			let scheduled = false;

			const ensure = () => {
				if (disposed) return;
				const root = sidebarRoot();
				if (root === null) return;
				if (!root.contains(entry)) placeEntry(root, entry);
			};
			const schedule = () => {
				if (disposed || scheduled) return;
				scheduled = true;
				requestAnimationFrame(() => { scheduled = false; ensure(); });
			};

			const observer = new MutationObserver(schedule);
			observer.observe(document.body, { childList: true, subtree: true });
			schedule();

			return () => {
				disposed = true;
				observer.disconnect();
				entry.remove();
			};
		}
		//#endregion

		//#region overlay panel
		/**
		 * Mount the Cockpit hub overlay (hidden). Pure DOM; mounts straight
		 * on document.body because no slot exists for external plugins.
		 * @param api - { resolveWorkspace, launch } supplied by the plugin apply.
		 * @returns { toggle, dispose }.
		 */
		function mountPanel(api) {
			ensureStyle();

			const backdrop = document.createElement("div");
			backdrop.className = "wb-backdrop";
			backdrop.style.display = "none";

			backdrop.innerHTML = `
<div class="wb-panel" role="dialog" aria-label="驾驶舱">
	<div class="wb-header">
		<button type="button" class="wb-back" hidden>‹ 返回</button>
		<span class="wb-title">驾驶舱</span>
		<span class="wb-sub">个人效率中枢</span>
		<button type="button" class="wb-close" aria-label="关闭">&times;</button>
	</div>
	<div class="wb-view wb-view-home">
	<div class="wb-flip" hidden>
		<span class="wb-flip-label">今日经验</span>
		<span class="wb-flip-text"></span>
		<button type="button" class="wb-data-btn wb-flip-next">换一条</button>
		<button type="button" class="wb-flip-more">查看 ›</button>
	</div>
	<div class="wb-grid">
		<section class="wb-card wb-cockpit">
			<h3>编码驾驶舱</h3>
			<div class="wb-ws">目标工作区：<b class="wb-ws-name">-</b></div>
			<div class="wb-mode">
				<button type="button" class="wb-mode-btn" data-mode="team" title="完整团队：多角色七阶段流水线，token 消耗高，仅适合大需求">完整团队</button>
				<button type="button" class="wb-mode-btn" data-mode="lite" title="精简团队：小队伍三阶段，消耗适中，适合中等需求">精简团队</button>
				<button type="button" class="wb-mode-btn" data-mode="solo" title="单兵执行：消耗最低，适合小需求/快速修改">单兵模式</button>
			</div>
			<div class="wb-mode-hint"></div>
			<div class="wb-templates">
				<span class="wb-tpl-label">模板</span>
				<button type="button" class="wb-tpl" data-tpl="feat">加功能</button>
				<button type="button" class="wb-tpl" data-tpl="bug">修 bug</button>
				<button type="button" class="wb-tpl" data-tpl="refactor">重构</button>
				<button type="button" class="wb-tpl" data-tpl="data">数据处理</button>
			</div>
			<textarea class="wb-input" placeholder="描述你的开发需求，例如：给我的博客加一个评论功能，要支持 markdown……"></textarea>
			<div class="wb-actions">
				<button type="button" class="wb-launch" title="Ctrl+Enter 快速发起">发起全流程开发团队</button>
				<div class="wb-status"></div>
				<span class="wb-kbd-hint">Ctrl+Enter</span>
			</div>
			<div class="wb-pipe-divider"></div>
			<div class="wb-pipe-link">
				<span class="wb-pipe-title">需求流水线</span>
				<span class="wb-badge wb-pipe-badge"></span>
				<span class="wb-pipe-goto">查看 ›</span>
			</div>
		</section>
		<section class="wb-card wb-openable wb-card-plan">
			<h3>工作计划</h3>
			<p>管理每天/每周要干的事，一键汇总成 Markdown 计划文档。</p>
			<div class="wb-card-stats wb-stats-plan"></div>
		</section>
		<section class="wb-card wb-openable wb-card-exp">
			<h3>经验库</h3>
			<p>每做完一件事自动沉淀一条项目经验，越用越厚。</p>
			<div class="wb-card-stats wb-stats-exp"></div>
		</section>
		<section class="wb-card wb-openable wb-card-report">
			<h3>成果汇报</h3>
			<p>定期把做过的事汇总成可向上汇报的成果报告。</p>
			<div class="wb-card-stats wb-stats-report"></div>
		</section>
		<section class="wb-card wb-openable wb-card-standup">
			<h3>站会汇报</h3>
			<p>一键把昨日完成、今日待办、进行中的需求拼成站会/日报文字。</p>
			<div class="wb-card-stats wb-stats-standup"></div>
		</section>
		<div class="wb-grid-footer">
			<span class="wb-backup-hint"></span>
			<span class="wb-theme-dots">
				<button type="button" class="wb-dot" data-theme="cyan" style="--dot: #4cc3ff" title="青蓝主题"></button>
				<button type="button" class="wb-dot" data-theme="violet" style="--dot: #a78bfa" title="紫金主题"></button>
				<button type="button" class="wb-dot" data-theme="amber" style="--dot: #ffb254" title="琥珀主题"></button>
			</span>
			<button type="button" class="wb-data-btn wb-export">导出数据备份</button>
			<button type="button" class="wb-data-btn wb-import">导入恢复</button>
			<input type="file" class="wb-import-file" accept="application/json,.json" hidden>
		</div>
	</div>
	</div>
	<div class="wb-view wb-view-plan" hidden>
		<div class="wb-plan-tools">
			<input type="date" class="wb-plan-date">
			<input type="text" class="wb-plan-input" placeholder="写一条计划，回车添加……">
			<button type="button" class="wb-plan-add">添加</button>
			<button type="button" class="wb-data-btn wb-minutes-open" title="粘贴会议纪要，拆成任务导入计划">纪要导入</button>
		</div>
		<div class="wb-plan-tabs">
			<button type="button" class="wb-tab" data-filter="today">今日</button>
			<button type="button" class="wb-tab" data-filter="week">本周</button>
			<button type="button" class="wb-tab" data-filter="all">全部</button>
		</div>
		<div class="wb-plan-list"></div>
		<div class="wb-exp-form wb-plan-capture" hidden>
			<input type="text" class="wb-capture-title" placeholder="经验标题">
			<textarea class="wb-capture-content" placeholder="一句话说说这件事的心得，可留空直接保存……"></textarea>
			<div class="wb-exp-form-actions">
				<label class="wb-capture-mute"><input type="checkbox" class="wb-capture-mute-box">今天不再提醒</label>
				<button type="button" class="wb-capture-skip">跳过</button>
				<button type="button" class="wb-exp-save wb-capture-save">沉淀到经验库</button>
			</div>
		</div>
		<div class="wb-plan-footer">
			<div class="wb-plan-stats"></div>
			<button type="button" class="wb-plan-copy">汇总并复制 Markdown</button>
			<button type="button" class="wb-plan-download">下载 .md</button>
		</div>
	</div>
	<div class="wb-view wb-view-exp" hidden>
		<div class="wb-exp-tools">
			<input type="text" class="wb-exp-search" placeholder="按标题、标签或内容搜索……">
			<button type="button" class="wb-exp-new">沉淀经验</button>
		</div>
		<div class="wb-exp-form" hidden>
			<input type="text" class="wb-exp-title" placeholder="经验标题，一句话说清学到了什么">
			<input type="text" class="wb-exp-tags" placeholder="标签，逗号分隔，例如：dsh, 插件, 踩坑">
			<textarea class="wb-exp-content" placeholder="具体经过、结论、下次怎么做得更好……"></textarea>
			<div class="wb-exp-form-actions">
				<button type="button" class="wb-exp-cancel">取消</button>
				<button type="button" class="wb-exp-save">保存</button>
			</div>
		</div>
		<div class="wb-exp-list"></div>
		<div class="wb-plan-footer">
			<div class="wb-plan-stats wb-exp-stats"></div>
			<button type="button" class="wb-plan-copy wb-exp-copy">复制 Markdown</button>
			<button type="button" class="wb-plan-download wb-exp-download">下载 .md</button>
		</div>
	</div>
	<div class="wb-view wb-view-report" hidden>
		<div class="wb-report-tools">
			<select class="wb-report-range">
				<option value="week">本周</option>
				<option value="month">本月</option>
				<option value="all">全部</option>
			</select>
		</div>
		<div class="wb-report-section-title">自动汇总（已完成计划 + 期间经验）</div>
		<div class="wb-report-summary"></div>
		<div class="wb-report-section-title">手工亮点（额外要写进报告的成果）</div>
		<div class="wb-report-input-row">
			<input type="text" class="wb-report-input" placeholder="补一条报告亮点，回车添加……">
			<button type="button" class="wb-report-add">添加</button>
		</div>
		<div class="wb-report-list" style="margin-top: 8px"></div>
		<div class="wb-plan-footer">
			<div class="wb-plan-stats wb-report-stats"></div>
			<button type="button" class="wb-plan-copy wb-report-copy">生成并复制报告</button>
			<button type="button" class="wb-plan-download wb-report-download">下载 .md</button>
		</div>
	</div>
	<div class="wb-view wb-view-standup" hidden>
		<textarea class="wb-standup-text"></textarea>
		<div class="wb-plan-footer">
			<div class="wb-plan-stats wb-standup-stats"></div>
			<button type="button" class="wb-data-btn wb-standup-regen">重新生成</button>
			<button type="button" class="wb-plan-copy wb-standup-copy">复制</button>
			<button type="button" class="wb-plan-download wb-standup-download">下载 .md</button>
		</div>
	</div>
	<div class="wb-view wb-view-pomo" hidden>
		<div class="wb-pomo-ring"><div class="wb-pomo-ring-in"><div class="wb-pomo-time">25:00</div><div class="wb-pomo-phase">就绪</div></div></div>
		<input type="text" class="wb-pomo-label" placeholder="这次专注干什么？（可选，用于留痕）" maxlength="60">
		<div class="wb-pomo-durs">
			<button type="button" class="wb-tab wb-pomo-dur" data-dur="15">15 分钟</button>
			<button type="button" class="wb-tab wb-pomo-dur wb-tab-active" data-dur="25">25 分钟</button>
			<button type="button" class="wb-tab wb-pomo-dur" data-dur="45">45 分钟</button>
		</div>
		<div class="wb-pomo-ctrl">
			<button type="button" class="wb-launch wb-pomo-start">开始专注</button>
			<button type="button" class="wb-data-btn wb-pomo-reset" hidden>重置</button>
		</div>
		<div class="wb-pomo-done" hidden>
			<div class="wb-pomo-done-text">专注完成，要把这一节记下来吗？</div>
			<div class="wb-pomo-done-actions">
				<button type="button" class="wb-data-btn wb-pomo-to-plan">记为已完成计划 +1</button>
				<button type="button" class="wb-data-btn wb-pomo-to-exp">沉淀为经验</button>
				<button type="button" class="wb-data-btn wb-pomo-skip">跳过</button>
			</div>
		</div>
		<div class="wb-pomo-stats"></div>
	</div>
	<div class="wb-view wb-view-pipe" hidden>
		<div class="wb-plan-tabs wb-pipe-tabs">
			<button type="button" class="wb-tab wb-tab-active" data-pfilter="all">全部</button>
			<button type="button" class="wb-tab" data-pfilter="doing">进行中</button>
			<button type="button" class="wb-tab" data-pfilter="done">已完成</button>
			<button type="button" class="wb-tab" data-pfilter="dropped">废弃</button>
		</div>
		<div class="wb-pipe-stats"></div>
		<div class="wb-pipe-list"></div>
	</div>
	<div class="wb-view wb-view-minutes" hidden>
		<div class="wb-report-section-title">1. 粘贴会议纪要，发给 AI 拆任务</div>
		<textarea class="wb-minutes-src" placeholder="把会议纪要原文粘贴到这里……"></textarea>
		<div class="wb-actions"><button type="button" class="wb-data-btn wb-minutes-send">发给 AI 拆任务</button><div class="wb-status wb-minutes-status"></div></div>
		<div class="wb-report-section-title">2. 在会话里拿到 AI 的拆分结果后，粘贴回来（每行一条：- 任务 | 日期）</div>
		<textarea class="wb-minutes-result" placeholder="- 修复评论刷屏过滤 | 2026-08-25&#10;- 补一份测试用例"></textarea>
		<div class="wb-plan-footer">
			<div class="wb-plan-stats wb-minutes-stats"></div>
			<button type="button" class="wb-plan-copy wb-minutes-import">导入工作计划</button>
		</div>
	</div>
	<div class="wb-pomo-dock">
		<button type="button" class="wb-pomo-chip" title="番茄专注计时">番茄</button>
	</div>
</div>`;
			document.body.appendChild(backdrop);

			const panel = backdrop.querySelector(".wb-panel");
			const closeBtn = backdrop.querySelector(".wb-close");
			const wsName = backdrop.querySelector(".wb-ws-name");
			const input = backdrop.querySelector(".wb-input");
			const launchBtn = backdrop.querySelector(".wb-launch");
			const status = backdrop.querySelector(".wb-status");

			//#region launch mode & templates
			/** localStorage key remembering which launch mode was picked last. */
			const MODE_KEY = "workbuddy.launch.mode";
			const modeBtns = Array.from(backdrop.querySelectorAll(".wb-mode-btn"));
			const tplBtns = Array.from(backdrop.querySelectorAll(".wb-tpl"));
			const TEMPLATES = {
				feat: "功能目标：\n\n验收标准：\n1. \n\n其他约束（技术栈/风格）：",
				bug: "问题现象：\n\n复现步骤：\n1. \n\n期望行为：\n\n相关模块/文件：",
				refactor: "重构对象（模块/文件）：\n\n当前问题：\n\n重构后期望（行为保持不变）：",
				data: "数据源与格式：\n\n处理目标：\n\n产出要求："
			};
			const MODE_LABELS = { team: "完整团队", lite: "精简团队", solo: "单兵模式" };
			let mode = "team";
			try { const savedMode = localStorage.getItem(MODE_KEY); if (savedMode !== null && MODE_LABELS[savedMode] !== undefined) mode = savedMode; } catch (ignored) {}
			const modeHint = backdrop.querySelector(".wb-mode-hint");
			const MODE_HINTS = {
				team: "⚠ 完整团队多角色七阶段，token 消耗高，仅大需求使用",
				lite: "精简团队三阶段流水线，消耗适中，适合中等需求",
				solo: "单兵执行，消耗最低，适合小需求/快速修改"
			};
			const applyMode = () => {
				modeBtns.forEach((btn) => btn.classList.toggle("wb-mode-active", btn.dataset.mode === mode));
				launchBtn.textContent = mode === "team" ? "发起全流程开发团队" : mode === "lite" ? "发起精简团队开发" : "发起轻量开发";
				modeHint.textContent = MODE_HINTS[mode];
				modeHint.classList.toggle("wb-mode-hint-warn", mode === "team");
			};
			modeBtns.forEach((btn) => btn.addEventListener("click", () => {
				mode = btn.dataset.mode;
				try { localStorage.setItem(MODE_KEY, mode); } catch (ignored) {}
				applyMode();
			}));
			applyMode();
			tplBtns.forEach((btn) => btn.addEventListener("click", () => {
				if (input.value.trim() !== "") { setStatus("输入框已有内容，清空后再套用模板。", "err"); return; }
				input.value = TEMPLATES[btn.dataset.tpl] ?? "";
				setStatus("");
				input.focus();
			}));
			//#endregion

			//#region views
			const homeView = backdrop.querySelector(".wb-view-home");
			const planView = backdrop.querySelector(".wb-view-plan");
			const expView = backdrop.querySelector(".wb-view-exp");
			const reportView = backdrop.querySelector(".wb-view-report");
			const standupView = backdrop.querySelector(".wb-view-standup");
			const pomoView = backdrop.querySelector(".wb-view-pomo");
			const pipeView = backdrop.querySelector(".wb-view-pipe");
			const minutesView = backdrop.querySelector(".wb-view-minutes");
			const backBtn = backdrop.querySelector(".wb-back");
			const titleEl = backdrop.querySelector(".wb-title");
			const subEl = backdrop.querySelector(".wb-sub");
			let view = "home";
			//#endregion

			//#region home stats & backup
			const statsPlan = backdrop.querySelector(".wb-stats-plan");
			const statsExp = backdrop.querySelector(".wb-stats-exp");
			const statsReport = backdrop.querySelector(".wb-stats-report");
			const statsStandup = backdrop.querySelector(".wb-stats-standup");

			/** Refresh the live numbers shown on the home cards. */
			const renderHomeStats = () => {
				const tasks = loadTasks();
				const today = todayStr();
				const range = weekRange();
				const pendingToday = tasks.filter((task) => task.date === today && !task.done).length;
				const doneWeek = tasks.filter((task) => task.done && task.date !== "" && task.date >= range[0] && task.date <= range[1]).length;
				statsPlan.textContent = "今日待办 " + pendingToday + " · 本周已完成 " + doneWeek;
				const entries = loadExpEntries();
				statsExp.textContent = "共 " + entries.length + " 条";
				statsReport.textContent = "可聚合 " + tasks.filter((task) => task.done).length + " 项完成 · " + entries.length + " 条经验";
				const yest = new Date();
				yest.setDate(yest.getDate() - 1);
				statsStandup.textContent = "昨日 " + tasks.filter((task) => task.done && task.date === formatDate(yest)).length + " · 今日待办 " + pendingToday;
				renderFlip();
				renderBackupHint();
				renderPipe();
			};

			const exportBtn = backdrop.querySelector(".wb-export");
			const importBtn = backdrop.querySelector(".wb-import");
			const importFile = backdrop.querySelector(".wb-import-file");
			exportBtn.addEventListener("click", () => {
				const blob = new Blob([JSON.stringify(buildBackup(), null, 2)], { type: "application/json;charset=utf-8" });
				const url = URL.createObjectURL(blob);
				const anchor = document.createElement("a");
				anchor.href = url;
				anchor.download = "workbuddy-backup-" + todayStr() + ".json";
				document.body.appendChild(anchor);
				anchor.click();
				anchor.remove();
				setTimeout(() => URL.revokeObjectURL(url), 5000);
				try { localStorage.setItem(BACKUP_LAST_KEY, todayStr()); } catch (ignored) {}
				renderBackupHint();
			});
			importBtn.addEventListener("click", () => importFile.click());
			importFile.addEventListener("change", async () => {
				const file = importFile.files[0];
				importFile.value = "";
				if (file === undefined) return;
				try {
					const data = JSON.parse(await file.text());
					if (!window.confirm("导入备份将覆盖当前数据，确定继续？")) return;
					const error = restoreBackup(data);
					if (error !== null) { window.alert(error); return; }
					renderHomeStats();
					flashButton(importBtn, "恢复成功 ✓");
				} catch (error) {
					window.alert("备份文件解析失败：" + (error instanceof Error ? error.message : String(error)));
				}
			});
			//#endregion

			//#region theme, flip & backup reminder
			/** Panel accent themes: cyan by default, violet / amber as alternates. */
			const THEME_KEY = "workbuddy.theme";
			const THEMES = { cyan: "76,195,255", violet: "167,139,250", amber: "255,178,84" };
			let theme = "cyan";
			try { const savedTheme = localStorage.getItem(THEME_KEY); if (savedTheme !== null && THEMES[savedTheme] !== undefined) theme = savedTheme; } catch (ignored) {}
			const themeDots = Array.from(backdrop.querySelectorAll(".wb-dot"));
			const applyTheme = () => {
				backdrop.style.setProperty("--wb-rgb", THEMES[theme]);
				themeDots.forEach((dot) => dot.classList.toggle("wb-dot-active", dot.dataset.theme === theme));
			};
			themeDots.forEach((dot) => dot.addEventListener("click", () => {
				theme = dot.dataset.theme;
				try { localStorage.setItem(THEME_KEY, theme); } catch (ignored) {}
				applyTheme();
			}));
			applyTheme();

			/** Flip strip: show one random experience on home so past lessons get revisited. */
			const flipStrip = backdrop.querySelector(".wb-flip");
			const flipText = backdrop.querySelector(".wb-flip-text");
			let flipIdx = Math.floor(Math.random() * 1e9);
			const renderFlip = () => {
				const entries = loadExpEntries();
				if (entries.length === 0) { flipStrip.hidden = true; return; }
				flipStrip.hidden = false;
				const entry = entries[flipIdx % entries.length];
				const preview = entry.content !== "" ? entry.title + "：" + entry.content.replace(/\s+/g, " ") : entry.title;
				flipText.textContent = preview;
				flipText.title = preview;
			};
			backdrop.querySelector(".wb-flip-next").addEventListener("click", () => { flipIdx += 1; renderFlip(); });
			flipText.addEventListener("click", () => setView("exp"));
			backdrop.querySelector(".wb-flip-more").addEventListener("click", () => setView("exp"));

			/** Quietly remind when the backup has not been exported for over a week. */
			const backupHint = backdrop.querySelector(".wb-backup-hint");
			const renderBackupHint = () => {
				let last = null;
				try { last = localStorage.getItem(BACKUP_LAST_KEY); } catch (ignored) {}
				if (last === null) { backupHint.textContent = "还未备份过数据"; return; }
				const days = Math.floor((Date.now() - new Date(last + "T00:00:00").getTime()) / 86400000);
				backupHint.textContent = days >= 7 ? "已 " + days + " 天未备份" : "";
			};
			//#endregion

			//#region requirement pipeline
			const pipeList = backdrop.querySelector(".wb-pipe-list");
			const pipeBadge = backdrop.querySelector(".wb-pipe-badge");
			const pipeLink = backdrop.querySelector(".wb-pipe-link");
			pipeLink.addEventListener("click", () => setView("pipe"));

			const pipeFilterBtns = Array.from(pipeView.querySelectorAll("[data-pfilter]"));
			const pipeStatsEl = pipeView.querySelector(".wb-pipe-stats");
			let pipeFilter = "all";
			pipeFilterBtns.forEach((btn) => btn.addEventListener("click", () => { pipeFilter = btn.dataset.pfilter; renderPipe(); }));

			const appendPipeEmpty = (text) => {
				const empty = document.createElement("div");
				empty.className = "wb-pipe-empty";
				empty.textContent = text;
				pipeList.appendChild(empty);
			};

			/** Render the launch log newest-first with filter tabs and duration stats; each row cycles its status and can be removed. */
			const renderPipe = () => {
				const items = loadPipe();
				pipeBadge.textContent = items.length === 0 ? "暂无记录" : "共 " + items.length + " 条";
				pipeFilterBtns.forEach((btn) => btn.classList.toggle("wb-tab-active", btn.dataset.pfilter === pipeFilter));
				const done = items.filter((item) => item.status === "done");
				const avgDays = done.length === 0 ? null : done.reduce((sum, item) => sum + Math.max(0, item.statusChangedAt - item.createdAt), 0) / done.length / 86400000;
				pipeStatsEl.textContent = items.length === 0 ? "" : "共 " + items.length + " 条 · 已完成 " + done.length + (avgDays !== null ? " · 平均发起至完成 " + avgDays.toFixed(1) + " 天" : "");
				pipeList.innerHTML = "";
				if (items.length === 0) {
					appendPipeEmpty("还没有记录，回到首页填写需求并点「发起全流程开发团队」后会自动记一条。");
					return;
				}
				const visible = (pipeFilter === "all" ? items : items.filter((item) => item.status === pipeFilter)).sort((a, b) => b.createdAt - a.createdAt);
				if (visible.length === 0) {
					appendPipeEmpty("该状态下暂无记录。");
					return;
				}
				for (const item of visible) {
					const row = document.createElement("div");
					row.className = "wb-pipe-row";
					const statusBtn = document.createElement("button");
					statusBtn.type = "button";
					statusBtn.className = "wb-pipe-status wb-pipe-status-" + item.status;
					statusBtn.textContent = PIPE_LABELS[item.status];
					statusBtn.title = "点击切换状态";
					statusBtn.addEventListener("click", () => {
						const all = loadPipe();
						const target = all.find((candidate) => candidate.id === item.id);
						if (target !== undefined) {
							target.status = PIPE_STATUSES[(PIPE_STATUSES.indexOf(target.status) + 1) % PIPE_STATUSES.length];
							target.statusChangedAt = Date.now();
							savePipe(all);
							renderPipe();
						}
					});
					const text = document.createElement("span");
					text.className = "wb-pipe-text";
					text.textContent = item.requirement;
					text.title = item.requirement;
					const meta = document.createElement("span");
					meta.className = "wb-pipe-meta";
					const when = new Date(item.createdAt);
					meta.textContent = (when.getMonth() + 1) + "/" + when.getDate() + " " + String(when.getHours()).padStart(2, "0") + ":" + String(when.getMinutes()).padStart(2, "0") + (item.workspace !== "" ? " · " + item.workspace : "") + " · " + (item.mode === "solo" ? "单兵" : item.mode === "lite" ? "精简团队" : "完整团队");
					const re = document.createElement("button");
					re.type = "button";
					re.className = "wb-pipe-re";
					re.textContent = "重发";
					re.title = "把这条需求填回输入框，改一改再发起";
					re.addEventListener("click", () => {
						input.value = item.requirement;
						setView("home");
						setStatus("");
						input.focus();
					});
					const del = document.createElement("button");
					del.type = "button";
					del.className = "wb-pipe-del";
					del.textContent = "×";
					del.setAttribute("aria-label", "删除记录");
					del.addEventListener("click", () => {
						savePipe(loadPipe().filter((candidate) => candidate.id !== item.id));
						renderPipe();
					});
					row.append(statusBtn, text, meta, re, del);
					pipeList.appendChild(row);
				}
			};
			//#endregion

			//#region plan view
			const dateInput = planView.querySelector(".wb-plan-date");
			const titleInput = planView.querySelector(".wb-plan-input");
			const addBtn = planView.querySelector(".wb-plan-add");
			const listEl = planView.querySelector(".wb-plan-list");
			const statsEl = planView.querySelector(".wb-plan-stats");
			const copyBtn = planView.querySelector(".wb-plan-copy");
			const downloadBtn = planView.querySelector(".wb-plan-download");
			const tabs = Array.from(planView.querySelectorAll(".wb-tab"));
			let filter = "today";
			dateInput.value = todayStr();

			//#region capture on complete
			/** Pop a prefilled experience form when a task is checked done, so entries accrue as a by-product of planning. */
			const captureForm = planView.querySelector(".wb-plan-capture");
			const captureTitle = captureForm.querySelector(".wb-capture-title");
			const captureContent = captureForm.querySelector(".wb-capture-content");
			const captureSaveBtn = captureForm.querySelector(".wb-capture-save");
			const captureSkipBtn = captureForm.querySelector(".wb-capture-skip");
			const captureMuteBox = captureForm.querySelector(".wb-capture-mute-box");

			const applyMute = () => {
				if (captureMuteBox.checked) { try { localStorage.setItem(MUTE_KEY, todayStr()); } catch (ignored) {} }
				captureMuteBox.checked = false;
			};
			const openCapture = (title) => {
				let muted = null;
				try { muted = localStorage.getItem(MUTE_KEY); } catch (ignored) {}
				if (muted === todayStr()) return;
				captureTitle.value = title;
				captureContent.value = "";
				captureForm.hidden = false;
				captureContent.focus();
			};
			const closeCapture = () => {
				captureForm.hidden = true;
				captureTitle.value = "";
				captureContent.value = "";
				captureMuteBox.checked = false;
			};
			captureSkipBtn.addEventListener("click", () => { applyMute(); closeCapture(); });
			captureSaveBtn.addEventListener("click", () => {
				const title = captureTitle.value.trim();
				if (title === "") { captureTitle.focus(); return; }
				const entries = loadExpEntries();
				entries.push({
					id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
					title,
					tags: [],
					content: captureContent.value.trim(),
					date: todayStr(),
					createdAt: Date.now()
				});
				saveExpEntries(entries);
				applyMute();
				closeCapture();
			});
			//#endregion

			const flashButton = (button, text) => {
				const original = button.textContent;
				button.textContent = text;
				setTimeout(() => { button.textContent = original; }, 1800);
			};

			const inFilter = (task) => {
				if (filter === "all") return true;
				if (filter === "today") return task.date === todayStr();
				const range = weekRange();
				return task.date !== "" && task.date >= range[0] && task.date <= range[1];
			};

			const renderPlanList = () => {
				const tasks = loadTasks();
				const visible = tasks.filter(inFilter).sort((a, b) => ((a.date === "" ? "9999" : a.date)).localeCompare(b.date === "" ? "9999" : b.date) || a.createdAt - b.createdAt);
				tabs.forEach((tab) => tab.classList.toggle("wb-tab-active", tab.dataset.filter === filter));
				listEl.innerHTML = "";
				if (visible.length === 0) {
					const empty = document.createElement("div");
					empty.className = "wb-plan-empty";
					empty.textContent = "暂无计划，先在上方添加一条吧。";
					listEl.appendChild(empty);
				}
				for (const task of visible) {
					const row = document.createElement("label");
					row.className = "wb-task" + (task.done ? " wb-task-done" : "");
					const checkbox = document.createElement("input");
					checkbox.type = "checkbox";
					checkbox.checked = task.done;
					checkbox.addEventListener("change", () => {
						const all = loadTasks();
						const target = all.find((candidate) => candidate.id === task.id);
						if (target !== undefined) {
							target.done = checkbox.checked;
							saveTasks(all);
							renderPlanList();
							if (checkbox.checked) openCapture(task.title);
						}
					});
					const title = document.createElement("span");
					title.className = "wb-task-title";
					title.textContent = task.title;
					const date = document.createElement("span");
					date.className = "wb-task-date";
					date.textContent = task.date === "" ? "未排期" : task.date;
					const del = document.createElement("button");
					del.type = "button";
					del.className = "wb-task-del";
					del.textContent = "×";
					del.setAttribute("aria-label", "删除");
					del.addEventListener("click", (event) => {
						event.preventDefault();
						saveTasks(loadTasks().filter((candidate) => candidate.id !== task.id));
						renderPlanList();
					});
					row.append(checkbox, title, date, del);
					listEl.appendChild(row);
				}
				const done = tasks.filter((t) => t.done).length;
				const pendingToday = tasks.filter((t) => t.date === todayStr() && !t.done).length;
				statsEl.textContent = "共 " + tasks.length + " 项 · 已完成 " + done + " · 今日待办 " + pendingToday;
			};

			const addTask = () => {
				const title = titleInput.value.trim();
				if (title === "") return;
				const tasks = loadTasks();
				tasks.push({
					id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
					title,
					date: dateInput.value || "",
					done: false,
					createdAt: Date.now()
				});
				saveTasks(tasks);
				titleInput.value = "";
				renderPlanList();
			};
			addBtn.addEventListener("click", addTask);
			titleInput.addEventListener("keydown", (event) => { if (event.key === "Enter") addTask(); });
			tabs.forEach((tab) => tab.addEventListener("click", () => { filter = tab.dataset.filter; renderPlanList(); }));

			copyBtn.addEventListener("click", async () => {
				const markdown = buildPlanMarkdown(loadTasks());
				try {
					await navigator.clipboard.writeText(markdown);
					flashButton(copyBtn, "已复制到剪贴板 ✓");
				} catch (error) {
					console.warn("[workbuddy] clipboard failed:", error);
					flashButton(copyBtn, "复制失败，请用下载");
				}
			});
			downloadBtn.addEventListener("click", () => {
				const markdown = buildPlanMarkdown(loadTasks());
				const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
				const url = URL.createObjectURL(blob);
				const anchor = document.createElement("a");
				anchor.href = url;
				anchor.download = "工作计划-" + todayStr() + ".md";
				document.body.appendChild(anchor);
				anchor.click();
				anchor.remove();
				setTimeout(() => URL.revokeObjectURL(url), 5000);
			});
			//#endregion

			//#region exp view
			const expSearch = expView.querySelector(".wb-exp-search");
			const expNewBtn = expView.querySelector(".wb-exp-new");
			const expForm = expView.querySelector(".wb-exp-form");
			const expTitleInput = expView.querySelector(".wb-exp-title");
			const expTagsInput = expView.querySelector(".wb-exp-tags");
			const expContentInput = expView.querySelector(".wb-exp-content");
			const expSaveBtn = expView.querySelector(".wb-exp-save");
			const expCancelBtn = expView.querySelector(".wb-exp-cancel");
			const expListEl = expView.querySelector(".wb-exp-list");
			const expStatsEl = expView.querySelector(".wb-exp-stats");
			const expCopyBtn = expView.querySelector(".wb-exp-copy");
			const expDownloadBtn = expView.querySelector(".wb-exp-download");
			/** Id of the entry being edited in the form, or null when adding a new one. */
			let editingExpId = null;

			const renderExpList = () => {
				const query = expSearch.value.trim().toLowerCase();
				const all = loadExpEntries();
				const visible = all
					.filter((entry) => query === "" || (entry.title + " " + entry.tags.join(" ") + " " + entry.content).toLowerCase().includes(query))
					.sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt);
				expListEl.innerHTML = "";
				if (visible.length === 0) {
					const empty = document.createElement("div");
					empty.className = "wb-plan-empty";
					empty.textContent = query === "" ? "还没有经验，点右上「沉淀经验」记第一条吧。" : "没有匹配的经验。";
					expListEl.appendChild(empty);
				}
				for (const entry of visible) {
					const card = document.createElement("div");
					card.className = "wb-exp-card wb-exp-collapsed";
					const head = document.createElement("div");
					head.className = "wb-exp-head";
					const title = document.createElement("span");
					title.className = "wb-exp-title";
					title.textContent = entry.title;
					const date = document.createElement("span");
					date.className = "wb-exp-date";
					date.textContent = entry.date;
					const edit = document.createElement("button");
					edit.type = "button";
					edit.className = "wb-exp-edit";
					edit.textContent = "编辑";
					edit.addEventListener("click", (event) => {
						event.stopPropagation();
						editingExpId = entry.id;
						expTitleInput.value = entry.title;
						expTagsInput.value = entry.tags.join(", ");
						expContentInput.value = entry.content;
						expSaveBtn.textContent = "保存修改";
						expForm.hidden = false;
						expContentInput.focus();
					});
					const del = document.createElement("button");
					del.type = "button";
					del.className = "wb-exp-del";
					del.textContent = "×";
					del.setAttribute("aria-label", "删除");
					del.addEventListener("click", (event) => {
						event.stopPropagation();
						saveExpEntries(loadExpEntries().filter((candidate) => candidate.id !== entry.id));
						renderExpList();
					});
					head.append(title, date, del);
					card.appendChild(head);
					if (entry.tags.length > 0) {
						const tags = document.createElement("div");
						tags.className = "wb-exp-tags";
						for (const tag of entry.tags) {
							const chip = document.createElement("span");
							chip.className = "wb-exp-tag";
							chip.textContent = tag;
							tags.appendChild(chip);
						}
						card.appendChild(tags);
					}
					if (entry.content !== "") {
						const content = document.createElement("div");
						content.className = "wb-exp-content";
						content.textContent = entry.content;
						card.appendChild(content);
					}
					card.addEventListener("click", () => card.classList.toggle("wb-exp-collapsed"));
					expListEl.appendChild(card);
				}
				expStatsEl.textContent = "共 " + all.length + " 条经验" + (query !== "" && visible.length !== all.length ? " · 匹配 " + visible.length + " 条" : "");
			};

			const resetExpForm = () => {
				expForm.hidden = true;
				expTitleInput.value = "";
				expTagsInput.value = "";
				expContentInput.value = "";
				editingExpId = null;
				expSaveBtn.textContent = "保存";
			};
			expNewBtn.addEventListener("click", () => { expForm.hidden = false; expTitleInput.focus(); });
			expCancelBtn.addEventListener("click", resetExpForm);
			const saveExp = () => {
				const title = expTitleInput.value.trim();
				if (title === "") { expTitleInput.focus(); return; }
				const tags = expTagsInput.value.split(/[,，]/).map((tag) => tag.trim()).filter((tag) => tag !== "");
				const content = expContentInput.value.trim();
				const entries = loadExpEntries();
				if (editingExpId !== null) {
					const target = entries.find((candidate) => candidate.id === editingExpId);
					if (target !== undefined) { target.title = title; target.tags = tags; target.content = content; }
				} else {
					entries.push({
						id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
						title,
						tags,
						content,
						date: todayStr(),
						createdAt: Date.now()
					});
				}
				saveExpEntries(entries);
				resetExpForm();
				renderExpList();
			};
			expSaveBtn.addEventListener("click", saveExp);
			expSearch.addEventListener("input", renderExpList);
			expCopyBtn.addEventListener("click", async () => {
				try {
					await navigator.clipboard.writeText(buildExpMarkdown(loadExpEntries()));
					flashButton(expCopyBtn, "已复制到剪贴板 ✓");
				} catch (error) {
					console.warn("[workbuddy] clipboard failed:", error);
					flashButton(expCopyBtn, "复制失败，请用下载");
				}
			});
			expDownloadBtn.addEventListener("click", () => {
				const blob = new Blob([buildExpMarkdown(loadExpEntries())], { type: "text/markdown;charset=utf-8" });
				const url = URL.createObjectURL(blob);
				const anchor = document.createElement("a");
				anchor.href = url;
				anchor.download = "项目经验库-" + todayStr() + ".md";
				document.body.appendChild(anchor);
				anchor.click();
				anchor.remove();
				setTimeout(() => URL.revokeObjectURL(url), 5000);
			});
			//#endregion

			//#region report view
			const rangeSelect = reportView.querySelector(".wb-report-range");
			const summaryEl = reportView.querySelector(".wb-report-summary");
			const highlightInput = reportView.querySelector(".wb-report-input");
			const highlightAddBtn = reportView.querySelector(".wb-report-add");
			const highlightListEl = reportView.querySelector(".wb-report-list");
			const reportStatsEl = reportView.querySelector(".wb-report-stats");
			const reportCopyBtn = reportView.querySelector(".wb-report-copy");
			const reportDownloadBtn = reportView.querySelector(".wb-report-download");

			/** [start, end] yyyy-mm-dd bounds of the selected report range. */
			const reportBounds = () => {
				const now = new Date();
				if (rangeSelect.value === "month") return [formatDate(new Date(now.getFullYear(), now.getMonth(), 1)), formatDate(now)];
				if (rangeSelect.value === "week") return weekRange();
				return ["0000-01-01", "9999-12-31"];
			};

			const collectReportData = () => {
				const bounds = reportBounds();
				const inBounds = (date) => date !== "" && date >= bounds[0] && date <= bounds[1];
				const tasks = loadTasks();
				const doneTasks = tasks
					.filter((task) => task.done && inBounds(task.date))
					.sort((a, b) => a.date.localeCompare(b.date) || a.createdAt - b.createdAt);
				const pendingTasks = tasks
					.filter((task) => !task.done)
					.sort((a, b) => (a.date === "" ? "9999" : a.date).localeCompare(b.date === "" ? "9999" : b.date) || a.createdAt - b.createdAt);
				const entries = loadExpEntries()
					.filter((entry) => inBounds(entry.date))
					.sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt);
				return { doneTasks, pendingTasks, entries, highlights: loadHighlights() };
			};

			const renderReport = () => {
				const { doneTasks, entries, highlights } = collectReportData();
				summaryEl.innerHTML = "本期自动汇总：已完成计划 <b>" + doneTasks.length + "</b> 项 ｜ 新增经验 <b>" + entries.length + "</b> 条 ｜ 手工亮点 <b>" + highlights.length + "</b> 条<br>生成报告时自动聚合，可在下方补充额外亮点。";
				highlightListEl.innerHTML = "";
				for (const item of highlights) {
					const row = document.createElement("div");
					row.className = "wb-report-item";
					const text = document.createElement("span");
					text.textContent = item.text;
					const del = document.createElement("button");
					del.type = "button";
					del.className = "wb-task-del";
					del.textContent = "×";
					del.setAttribute("aria-label", "删除");
					del.addEventListener("click", () => {
						saveHighlights(loadHighlights().filter((candidate) => candidate.id !== item.id));
						renderReport();
					});
					row.append(text, del);
					highlightListEl.appendChild(row);
				}
				reportStatsEl.textContent = rangeSelect.selectedOptions[0].textContent + "报告：完成 " + doneTasks.length + " 项 · 经验 " + entries.length + " 条 · 亮点 " + highlights.length + " 条";
			};

			const addHighlight = () => {
				const text = highlightInput.value.trim();
				if (text === "") return;
				const items = loadHighlights();
				items.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), text });
				saveHighlights(items);
				highlightInput.value = "";
				renderReport();
			};
			highlightAddBtn.addEventListener("click", addHighlight);
			highlightInput.addEventListener("keydown", (event) => { if (event.key === "Enter") addHighlight(); });
			rangeSelect.addEventListener("change", renderReport);

			const buildReport = () => {
				const { doneTasks, pendingTasks, entries, highlights } = collectReportData();
				return buildReportMarkdown(rangeSelect.selectedOptions[0].textContent, doneTasks, pendingTasks, entries, highlights);
			};
			reportCopyBtn.addEventListener("click", async () => {
				try {
					await navigator.clipboard.writeText(buildReport());
					flashButton(reportCopyBtn, "已复制到剪贴板 ✓");
				} catch (error) {
					console.warn("[workbuddy] clipboard failed:", error);
					flashButton(reportCopyBtn, "复制失败，请用下载");
				}
			});
			reportDownloadBtn.addEventListener("click", () => {
				const blob = new Blob([buildReport()], { type: "text/markdown;charset=utf-8" });
				const url = URL.createObjectURL(blob);
				const anchor = document.createElement("a");
				anchor.href = url;
				anchor.download = "成果汇报-" + todayStr() + ".md";
				document.body.appendChild(anchor);
				anchor.click();
				anchor.remove();
				setTimeout(() => URL.revokeObjectURL(url), 5000);
			});
			//#endregion

			//#region standup view
			const standupText = standupView.querySelector(".wb-standup-text");
			const standupStats = standupView.querySelector(".wb-standup-stats");
			const standupRegenBtn = standupView.querySelector(".wb-standup-regen");
			const standupCopyBtn = standupView.querySelector(".wb-standup-copy");
			const standupDownloadBtn = standupView.querySelector(".wb-standup-download");

			/** Assemble a ready-to-send stand-up / daily report from the existing local data. */
			const buildStandup = () => {
				const tasks = loadTasks();
				const today = todayStr();
				const yest = new Date();
				yest.setDate(yest.getDate() - 1);
				const yesterday = formatDate(yest);
				const doneYesterday = tasks.filter((task) => task.done && task.date === yesterday);
				const todoToday = tasks.filter((task) => !task.done && task.date === today);
				const doing = loadPipe().filter((item) => item.status === "doing").sort((a, b) => b.createdAt - a.createdAt);
				const lines = ["【站会汇报】" + today + " " + WEEKDAYS[new Date().getDay()], ""];
				lines.push("■ 昨日完成（" + doneYesterday.length + " 项）");
				if (doneYesterday.length === 0) lines.push("  （无）");
				for (const task of doneYesterday) lines.push("  - " + task.title);
				lines.push("");
				lines.push("■ 今日计划（" + todoToday.length + " 项）");
				if (todoToday.length === 0) lines.push("  （无）");
				for (const task of todoToday) lines.push("  - " + task.title);
				lines.push("");
				const focusToday = loadPomoLog().filter((item) => formatDate(new Date(item.endedAt)) === today);
				lines.push("■ 专注产出（" + focusToday.length + " 节 · 共 " + focusToday.reduce((sum, item) => sum + item.minutes, 0) + " 分钟）");
				if (focusToday.length === 0) lines.push("  （无）");
				for (const item of focusToday.slice(0, 5)) lines.push("  - " + (item.label !== "" ? item.label : "未指定内容") + " " + item.minutes + " 分钟");
				if (focusToday.length > 5) lines.push("  （另 " + (focusToday.length - 5) + " 节）");
				lines.push("");
				lines.push("■ 进行中的需求（" + doing.length + " 项）");
				if (doing.length === 0) lines.push("  （无）");
				for (const item of doing.slice(0, 5)) {
					const when = new Date(item.createdAt);
					lines.push("  - " + (item.requirement.length > 40 ? item.requirement.slice(0, 40) + "…" : item.requirement) + "（" + (when.getMonth() + 1) + "/" + when.getDate() + " 发起）");
				}
				lines.push("");
				lines.push("■ 阻塞 / 需要支持");
				lines.push("  （无，可自行补充）");
				return lines.join("\n");
			};

			const renderStandup = () => {
				standupText.value = buildStandup();
				const tasks = loadTasks();
				const today = todayStr();
				const yest = new Date();
				yest.setDate(yest.getDate() - 1);
				const doneYesterday = tasks.filter((task) => task.done && task.date === formatDate(yest)).length;
				const todoToday = tasks.filter((task) => !task.done && task.date === today).length;
				const doing = loadPipe().filter((item) => item.status === "doing").length;
				standupStats.textContent = "昨日完成 " + doneYesterday + " · 今日待办 " + todoToday + " · 进行中需求 " + doing;
			};
			standupRegenBtn.addEventListener("click", () => renderStandup());
			standupCopyBtn.addEventListener("click", async () => {
				try {
					await navigator.clipboard.writeText(standupText.value);
					flashButton(standupCopyBtn, "已复制到剪贴板 ✓");
				} catch (error) {
					console.warn("[workbuddy] clipboard failed:", error);
					flashButton(standupCopyBtn, "复制失败，请用下载");
				}
			});
			standupDownloadBtn.addEventListener("click", () => {
				const blob = new Blob([standupText.value], { type: "text/markdown;charset=utf-8" });
				const url = URL.createObjectURL(blob);
				const anchor = document.createElement("a");
				anchor.href = url;
				anchor.download = "站会汇报-" + todayStr() + ".md";
				document.body.appendChild(anchor);
				anchor.click();
				anchor.remove();
				setTimeout(() => URL.revokeObjectURL(url), 5000);
			});
			//#endregion

			//#region pomodoro
			const pomoChip = backdrop.querySelector(".wb-pomo-chip");
			const pomoRing = pomoView.querySelector(".wb-pomo-ring");
			const pomoTime = pomoView.querySelector(".wb-pomo-time");
			const pomoPhase = pomoView.querySelector(".wb-pomo-phase");
			const pomoLabelInput = pomoView.querySelector(".wb-pomo-label");
			const pomoDurBtns = Array.from(pomoView.querySelectorAll(".wb-pomo-dur"));
			const pomoStartBtn = pomoView.querySelector(".wb-pomo-start");
			const pomoResetBtn = pomoView.querySelector(".wb-pomo-reset");
			const pomoDoneBox = pomoView.querySelector(".wb-pomo-done");
			const pomoStatsEl = pomoView.querySelector(".wb-pomo-stats");
			/** Timestamp-based countdown so throttled timers stay accurate. */
			const pomo = { state: "idle", duration: 25 * 60, remaining: 25 * 60, endsAt: 0, label: "", timer: null };

			const fmtPomo = (sec) => String(Math.floor(sec / 60)).padStart(2, "0") + ":" + String(sec % 60).padStart(2, "0");

			const paintPomo = () => {
				pomoTime.textContent = fmtPomo(pomo.remaining);
				const deg = pomo.duration > 0 ? Math.round((1 - pomo.remaining / pomo.duration) * 360) : 0;
				pomoRing.style.background = "conic-gradient(rgba(var(--wb-rgb),.85) " + deg + "deg, rgba(var(--wb-rgb),.07) 0)";
				pomoChip.classList.toggle("wb-pomo-chip-running", pomo.state === "running");
				if (pomo.state === "running") { pomoChip.textContent = fmtPomo(pomo.remaining); pomoPhase.textContent = "专注中"; }
				else if (pomo.state === "paused") { pomoChip.textContent = "暂停 " + fmtPomo(pomo.remaining); pomoPhase.textContent = "已暂停"; }
				else if (pomo.state === "done") { pomoChip.textContent = "专注完成"; pomoPhase.textContent = "完成"; }
				else {
					const count = loadPomoLog().filter((item) => formatDate(new Date(item.endedAt)) === todayStr()).length;
					pomoChip.textContent = count > 0 ? "番茄 · 今日 " + count + " 节" : "番茄";
					pomoPhase.textContent = "就绪";
				}
				pomoStartBtn.textContent = pomo.state === "running" ? "暂停" : pomo.state === "paused" ? "继续" : pomo.state === "done" ? "再来一节" : "开始专注";
				pomoResetBtn.hidden = pomo.state === "idle";
				pomoDoneBox.hidden = pomo.state !== "done";
				const doneToday = loadPomoLog().filter((item) => formatDate(new Date(item.endedAt)) === todayStr());
				pomoStatsEl.textContent = doneToday.length === 0 ? "今日还没有完成的专注" : "今日专注 " + doneToday.length + " 节 · 共 " + doneToday.reduce((sum, item) => sum + item.minutes, 0) + " 分钟";
			};

			const stopPomoTick = () => { if (pomo.timer !== null) { clearInterval(pomo.timer); pomo.timer = null; } };

			const finishPomo = () => {
				stopPomoTick();
				pomo.state = "done";
				pomo.remaining = 0;
				const log = loadPomoLog();
				log.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), label: pomo.label, minutes: Math.round(pomo.duration / 60), endedAt: Date.now() });
				savePomoLog(log);
				paintPomo();
				if (!open) show();
				setView("pomo");
			};

			const startPomoTick = () => {
				stopPomoTick();
				pomo.endsAt = Date.now() + pomo.remaining * 1000;
				pomo.timer = setInterval(() => {
					const remain = Math.max(0, Math.round((pomo.endsAt - Date.now()) / 1000));
					pomo.remaining = remain;
					if (remain <= 0) finishPomo();
					else paintPomo();
				}, 500);
			};

			const resetPomoToIdle = () => {
				stopPomoTick();
				pomo.state = "idle";
				pomo.remaining = pomo.duration;
				paintPomo();
			};

			pomoStartBtn.addEventListener("click", () => {
				if (pomo.state === "running") {
					stopPomoTick();
					pomo.remaining = Math.max(0, Math.round((pomo.endsAt - Date.now()) / 1000));
					pomo.state = "paused";
					paintPomo();
					return;
				}
				if (pomo.state === "paused") { pomo.state = "running"; startPomoTick(); paintPomo(); return; }
				pomo.label = pomoLabelInput.value.trim();
				pomo.remaining = pomo.duration;
				pomo.state = "running";
				startPomoTick();
				paintPomo();
			});
			pomoResetBtn.addEventListener("click", resetPomoToIdle);
			pomoDurBtns.forEach((btn) => btn.addEventListener("click", () => {
				if (pomo.state !== "idle") return;
				pomo.duration = Number(btn.dataset.dur) * 60;
				pomo.remaining = pomo.duration;
				pomoDurBtns.forEach((candidate) => candidate.classList.toggle("wb-tab-active", candidate === btn));
				paintPomo();
			}));
			pomoChip.addEventListener("click", () => setView("pomo"));
			pomoView.querySelector(".wb-pomo-to-plan").addEventListener("click", (event) => {
				const title = "专注：" + (pomo.label !== "" ? pomo.label : pomo.duration / 60 + " 分钟一节");
				const tasks = loadTasks();
				tasks.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), title, date: todayStr(), done: true, createdAt: Date.now() });
				saveTasks(tasks);
				flashButton(event.currentTarget, "已记入计划 ✓");
				setTimeout(resetPomoToIdle, 900);
			});
			pomoView.querySelector(".wb-pomo-to-exp").addEventListener("click", () => {
				const title = "专注记录：" + (pomo.label !== "" ? pomo.label : pomo.duration / 60 + " 分钟一节");
				resetPomoToIdle();
				setView("exp");
				expForm.hidden = false;
				expTitleInput.value = title;
				expContentInput.value = "";
				expTitleInput.focus();
			});
			pomoView.querySelector(".wb-pomo-skip").addEventListener("click", resetPomoToIdle);
			paintPomo();
			//#endregion

			//#region meeting minutes
			const minutesSrc = minutesView.querySelector(".wb-minutes-src");
			const minutesResult = minutesView.querySelector(".wb-minutes-result");
			const minutesSendBtn = minutesView.querySelector(".wb-minutes-send");
			const minutesImportBtn = minutesView.querySelector(".wb-minutes-import");
			const minutesStatus = minutesView.querySelector(".wb-minutes-status");
			const minutesStats = minutesView.querySelector(".wb-minutes-stats");
			backdrop.querySelector(".wb-minutes-open").addEventListener("click", () => setView("minutes"));
			minutesSendBtn.addEventListener("click", async () => {
				const src = minutesSrc.value.trim();
				if (src === "") { minutesStatus.textContent = "先粘贴会议纪要。"; minutesStatus.className = "wb-status wb-err"; return; }
				minutesSendBtn.disabled = true;
				minutesStatus.textContent = "正在发送……";
				minutesStatus.className = "wb-status";
				try {
					await api.launch(buildMinutesPrompt(src));
					minutesStatus.textContent = "已发起，去会话里拿 AI 的拆分结果，粘贴到下方。";
					minutesStatus.className = "wb-status wb-ok";
				} catch (error) {
					minutesStatus.textContent = "发起失败：" + (error instanceof Error ? error.message : String(error));
					minutesStatus.className = "wb-status wb-err";
				} finally {
					minutesSendBtn.disabled = false;
				}
			});
			minutesImportBtn.addEventListener("click", () => {
				const lines = minutesResult.value.split(/\n+/)
					.map((line) => line.trim().replace(/^[-*•]+\s*/, "").replace(/^\d+[.、)]\s*/, ""))
					.filter((line) => line !== "");
				if (lines.length === 0) { minutesStats.textContent = "先粘贴 AI 的拆分结果。"; return; }
				const tasks = loadTasks();
				let imported = 0;
				for (const line of lines) {
					const parts = line.split("|").map((part) => part.trim());
					if (parts[0] === "") continue;
					const date = parts.length > 1 && /^\d{4}-\d{2}-\d{2}$/.test(parts[1]) ? parts[1] : "";
					tasks.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6) + imported, title: parts[0], date, done: false, createdAt: Date.now() + imported });
					imported += 1;
				}
				if (imported === 0) { minutesStats.textContent = "没有解析出有效任务。"; return; }
				saveTasks(tasks);
				minutesResult.value = "";
				minutesStats.textContent = "已导入 " + imported + " 条 ✓";
				setTimeout(() => setView("plan"), 700);
			});
			//#endregion

			const setView = (next) => {
				view = next;
				homeView.hidden = next !== "home";
				planView.hidden = next !== "plan";
				expView.hidden = next !== "exp";
				reportView.hidden = next !== "report";
				standupView.hidden = next !== "standup";
				pomoView.hidden = next !== "pomo";
				pipeView.hidden = next !== "pipe";
				minutesView.hidden = next !== "minutes";
				backBtn.hidden = next === "home";
				if (next === "plan") {
					titleEl.textContent = "工作计划";
					subEl.textContent = "今日事，今日毕";
					renderPlanList();
				} else if (next === "exp") {
					titleEl.textContent = "经验库";
					subEl.textContent = "做完一件事，沉淀一条心得";
					renderExpList();
				} else if (next === "report") {
					titleEl.textContent = "成果汇报";
					subEl.textContent = "把做过的事讲成成果";
					renderReport();
				} else if (next === "standup") {
					titleEl.textContent = "站会汇报";
					subEl.textContent = "一键说清昨天干了啥、今天要干啥";
					renderStandup();
				} else if (next === "pomo") {
					titleEl.textContent = "番茄专注";
					subEl.textContent = "一次 25 分钟，只干一件事";
					paintPomo();
				} else if (next === "pipe") {
					titleEl.textContent = "需求流水线";
					subEl.textContent = "从驾驶舱发起的每一次需求";
					renderPipe();
				} else if (next === "minutes") {
					titleEl.textContent = "会议纪要导入";
					subEl.textContent = "纪要交给 AI 拆，结果贴回来一键进计划";
					minutesSrc.focus();
				} else {
					titleEl.textContent = "驾驶舱";
					subEl.textContent = "个人效率中枢";
					renderHomeStats();
				}
			};
			backBtn.addEventListener("click", () => setView("home"));
			backdrop.querySelector(".wb-card-plan").addEventListener("click", () => setView("plan"));
			backdrop.querySelector(".wb-card-exp").addEventListener("click", () => setView("exp"));
			backdrop.querySelector(".wb-card-report").addEventListener("click", () => setView("report"));
			backdrop.querySelector(".wb-card-standup").addEventListener("click", () => setView("standup"));

			let open = false;

			const setStatus = (text, kind) => {
				status.textContent = text;
				status.className = "wb-status" + (kind !== undefined ? " wb-" + kind : "");
			};

			const show = () => {
				open = true;
				backdrop.style.display = "";
				const workspace = api.resolveWorkspace();
				wsName.textContent = workspace !== null ? workspace.title : "（未找到工作区，请先在侧边栏创建一个）";
				setStatus("");
				renderHomeStats();
				if (view === "plan") { renderPlanList(); titleInput.focus(); }
				else if (view === "exp") { renderExpList(); expSearch.focus(); }
				else if (view === "report") renderReport();
				else if (view === "standup") renderStandup();
				else if (view === "pomo") paintPomo();
				else if (view === "pipe") renderPipe();
				else if (view === "minutes") minutesSrc.focus();
				else input.focus();
			};
			const hide = () => {
				open = false;
				backdrop.style.display = "none";
			};
			const toggle = () => { if (open) hide(); else show(); };

			closeBtn.addEventListener("click", hide);
			backdrop.addEventListener("mousedown", (event) => {
				if (!panel.contains(event.target)) hide();
			});
			const onKey = (event) => {
				if (event.key !== "Escape" || !open) return;
				if (view !== "home") setView("home");
				else hide();
			};
			document.addEventListener("keydown", onKey);

			launchBtn.addEventListener("click", async () => {
				const requirement = input.value.trim();
				if (requirement === "") { setStatus("先填写需求描述再发起。", "err"); return; }
				launchBtn.disabled = true;
				setStatus(mode === "team" ? "正在创建会话并发起开发团队……" : mode === "lite" ? "正在创建会话并发起精简团队……" : "正在创建会话并发起开发……");
				try {
					await api.launch(mode === "team" ? buildPrompt(requirement) : mode === "lite" ? buildLitePrompt(requirement) : buildSoloPrompt(requirement));
					setStatus(mode === "team" ? "已发起，正在跳转到团队会话……" : "已发起，正在跳转到会话……", "ok");
					const pipeItems = loadPipe();
					pipeItems.push({
						id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
						requirement,
						workspace: wsName.textContent,
						status: "doing",
						mode,
						createdAt: Date.now()
					});
					savePipe(pipeItems);
					renderPipe();
					input.value = "";
					setTimeout(hide, 600);
				} catch (error) {
					setStatus("发起失败：" + (error instanceof Error ? error.message : String(error)), "err");
				} finally {
					launchBtn.disabled = false;
				}
			});

			// Ctrl+Enter inside the requirement box launches right away.
			input.addEventListener("keydown", (event) => {
				if ((event.ctrlKey || event.metaKey) && event.key === "Enter") { event.preventDefault(); launchBtn.click(); }
			});

			return {
				toggle,
				dispose: () => {
					document.removeEventListener("keydown", onKey);
					backdrop.remove();
				}
			};
		}
		//#endregion

		//#region plugin
		const inject = ["slots", "sessions", "workspaces"];

		/**
		 * Mount the Cockpit surfaces. DOM problems are logged, never thrown —
		 * the web shell fails the whole boot when a plugin apply throws, and an
		 * external plugin must not take the GUI down.
		 * @param ctx - client root context (sessions / workspaces services).
		 */
		function apply(ctx) {
			const disposers = [];
			try {
				/** Resolve the launch target workspace: current session's workspace wins, then the recent one. */
				const resolveWorkspace = () => {
					const wsSnapshot = ctx.workspaces.list.getSnapshot();
					const current = ctx.sessions.list.getSnapshot().current;
					let item;
					if (current !== undefined) {
						item = wsSnapshot.items.find((candidate) => candidate.sessionIds.includes(current));
					}
					if (item === undefined && wsSnapshot.recentWorkspaceId !== undefined) {
						item = wsSnapshot.items.find((candidate) => candidate.workspaceId === wsSnapshot.recentWorkspaceId);
					}
					if (item === undefined) return null;
					return {
						workspaceId: item.workspaceId,
						title: item.title ?? item.name ?? item.workspaceId
					};
				};

				/** Human-readable rendering of a Host result error (string / Error / {code,message} / anything else). */
				const describeError = (error) => {
					if (error === undefined || error === null) return "unknown";
					if (typeof error === "string") return error;
					if (error instanceof Error) return error.message;
					const parts = [];
					if (error.code !== undefined) parts.push(String(error.code));
					if (error.message !== undefined) parts.push(String(error.message));
					if (parts.length > 0) return parts.join(": ");
					try { return JSON.stringify(error); } catch (ignored) { return String(error); }
				};

				/** Create a session in the workspace, navigate to it, send the prompt. */
				const launch = async (promptText) => {
					const workspace = resolveWorkspace();
					if (workspace === null) throw new Error("没有可用的工作区");
					// Go through the shell's own New Session flow (reuse the
					// workspace's blank session, else create one) instead of a
					// raw sessions.create.
					let sessionId;
					try {
						sessionId = await ctx.workspaces.connectWorkspace(workspace.workspaceId);
					} catch (error) {
						throw new Error("创建会话失败（" + describeError(error) + "）");
					}
					ctx.sessions.open(sessionId);
					// The binding mints lazily once the session is listed/staged;
					// wait a few frames for it before giving up.
					let binding;
					for (let attempt = 0; attempt < 10 && binding === undefined; attempt += 1) {
						binding = ctx.sessions.binding(sessionId);
						if (binding === undefined) await new Promise((resolve) => setTimeout(resolve, 120));
					}
					if (binding === undefined) throw new Error("会话未就绪，请直接在该会话里手动发送需求");
					const sent = await binding.session.prompt([{ type: "text", text: promptText }], "queue");
					if (!sent.ok) {
						throw new Error("消息发送失败（" + describeError(sent.error) + "），需求已备好，请在会话里手动发送");
					}
				};

				const panel = mountPanel({ resolveWorkspace, launch });
				disposers.push(mountSidebarEntry(() => panel.toggle()));
				disposers.push(() => panel.dispose());
			} catch (error) {
				console.warn("[workbuddy] mount failed:", error);
			}
			ctx.effect(() => () => {
				for (const dispose of disposers.splice(0)) dispose();
			}, "workbuddy: ui mounts");
		}
		//#endregion

		exports.apply = apply;
		exports.inject = inject;
		return module.exports;
	}
});
