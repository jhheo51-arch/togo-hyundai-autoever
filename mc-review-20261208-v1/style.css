/* Salesforce SLDS Blue 50 with a neutral, rounded workspace. */
:root {
  --blue: #0176d3;
  --navy: #032d60;
  --ink: #182838;
  --muted: #526273;
  --line: #e2e7ec;
}
* { box-sizing: border-box; }
[hidden] { display: none !important; }
body {
  margin: 0; padding: 14px;
  background: #d5dde6; color: var(--ink);
  font: 400 16px/1.45 "Pretendard Variable", Pretendard, sans-serif;
  letter-spacing: -.015em; word-break: keep-all;
  -webkit-font-smoothing: antialiased;
}
.app-shell {
  background: #f4f6f8; border: 5px solid #eef3f8; border-radius: 28px;
  min-height: calc(100svh - 28px);
  box-shadow: 0 14px 40px #263e5a15;
}
.topbar {
  display: flex; align-items: center; gap: 30px; height: 46px; padding: 0 20px;
  background: white; border-radius: 22px; font-size: 14px;
}
.topbar b { font-size: 18px; color: var(--navy); }
.topbar > span:last-child { margin-left: auto; color: var(--muted); }
.nav-current { background: var(--navy); color: white; border-radius: 30px; padding: 7px 18px; }
.scenario-control { margin-left: auto; display: flex; align-items: center; gap: 10px; }
.scenario-control label { white-space: nowrap; color: var(--muted); }
.scenario-control select { width: 240px; min-height: 36px; font-size: 15px; padding: 3px 10px; }
main { padding: 16px 12px 6px; }
h1,h2,h3,p { margin: 0; }
.heading,.context,.panel-heading,footer { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
h1 { font-size: 34px; font-weight: 650; letter-spacing: -.035em; line-height: 1.2; }
.heading p { color: var(--muted); margin-top: 5px; }
.metrics { display: flex; gap: 28px; padding-right: 6px; }
.metric { display: flex; flex-direction: column; }
.metric strong { font-size: 30px; font-weight: 600; line-height: 1.1; font-variant-numeric: tabular-nums; }
.metric small { font-size: 16px; margin-left: 4px; font-weight: 400; }
.metric span { font-size: 14px; color: var(--muted); margin-top: 4px; }
.context { margin: 12px 0; font-size: 13px; color: var(--muted); }
.context > span:first-child { padding: 4px 10px; background: #e7edf3; border-radius: 20px; }
.workspace { display: grid; grid-template-columns: minmax(0,26fr) minmax(0,26fr) minmax(0,48fr); gap: 14px; align-items: stretch; }
.panel { background: white; border-radius: 20px; padding: 18px; min-width: 0; }
.panel-heading { margin-bottom: 12px; min-height: 28px; }
h2 { font-size: 20px; font-weight: 650; }
h3 { font-size: 17px; font-weight: 600; }
.panel-heading > span { font-size: 13px; color: var(--muted); }
button,select { font: inherit; min-height: 44px; border: 1px solid #c7d4e1; border-radius: 12px; color: var(--ink); background: white; }
button { padding: 8px 12px; cursor: pointer; font-weight: 550; }
select { padding: 6px 10px; width: 100%; }
:focus-visible { outline: 3px solid #0176d3; outline-offset: 3px; }
button:disabled { color: #667889; background: #ecf0f4; border-color: transparent; cursor: default; }
.audience { display: flex; flex-direction: column; }
.entry { display: grid; grid-template-columns: 1fr auto; gap: 8px; align-items: center; width: 100%; margin-top: 12px; text-align: left; padding: 20px 14px; border-color: var(--line); }
.entry .badge { grid-column: 2; grid-row: 1; }
.entry .customer-code { display: block; font-size: 14px; color: var(--muted); font-weight: 400; }
.entry:not([aria-pressed=true]):hover { background: #f4f7fa; border-color: #a9bace; }
.entry[aria-pressed=true] { background: #eaf5ff; border-color: #0176d3; box-shadow: inset 3px 0 var(--blue); }
.entry b { display: block; font-size: 18px; font-weight: 600; }
.entry small { display: block; grid-column: 1 / -1; font-size: 15px; color: var(--muted); }
.many-records .entry { padding: 12px; gap: 4px; margin-top: 10px; }
.many-records .entry .customer-code { display: inline; margin-left: 4px; }
.many-records .rule { padding: 8px 0; }
.badge { display: inline-block; border-radius: 20px; padding: 3px 10px; font-size: 14px; background: #eaf0f5; color: #41596c; }
.badge.hold { background: #e0efff; color: #005fb2; }
.badge.pass { background: #def1e9; color: #206448; }
.audience-help { margin-top: auto; padding-top: 24px; }
.audience-help small { display: block; font-size: 14px; color: var(--muted); margin-top: 12px; }
#eligibility { margin-top: 12px; }
.rule { display: flex; justify-content: space-between; align-items: center; gap: 8px; padding: 12px 0; border-bottom: 1px solid var(--line); font-size: 16px; }
.rule span { color: var(--muted); }
.rule strong { font-weight: 550; }
.rule .met { color: var(--navy); }
.rule .unmet { color: #9b491b; }
.middle { display: grid; grid-template-rows: 1fr auto; gap: 12px; min-width: 0; }
.distribution { display: flex; flex-direction: column; align-items: center; justify-content: space-between; gap: 10px; }
.distribution .panel-heading { width: 100%; }
.chart-summary { display: flex; align-items: center; justify-content: center; gap: 12px; width: 100%; }
.donut { width: clamp(160px, calc(100svh - 720px), 200px); aspect-ratio: 1; border-radius: 50%; display: grid; place-items: center; flex-shrink: 0; }
.donut > div { background: white; border-radius: 50%; width: 76%; height: 76%; display: flex; flex-direction: column; justify-content: center; align-items: center; }
.donut strong { font-size: 40px; font-weight: 600; line-height: 1.2; }
.donut span { font-size: 14px; color: var(--muted); }
.legend { display: grid; gap: 14px; margin: 0; }
.legend div { display: grid; grid-template-columns: 7px auto; align-items: center; gap: 3px; font-size: 14px; }
.legend i { width: 7px; height: 7px; border-radius: 50%; }
.legend b { grid-column: 2; font-size: 16px; }
.legend .hold { background: var(--blue); }
.legend .pass { background: #288468; }
.legend .excluded { background: #dbe2e9; }
#chartBasis { font-size: 13px; color: var(--muted); }
.verdict { border-radius: 20px; padding: 16px 18px; background: var(--navy); color: white; }
.verdict h2 { font-size: 28px; margin: 3px 0; }
.verdict-heading { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
.verdict-heading small { white-space: nowrap; }
.verdict small { color: #c7dff9; font-size: 13px; }
.verdict p { font-size: 15px; color: #e1eeff; }
.verdict #reasonTitle { font-weight: 600; font-size: 16px; margin-top: 6px; }
.verdict #nextAction { color: white; font-weight: 550; margin-top: 10px; }
.unverified { color: #9b491b !important; font-weight: 600; }
.verdict.pass { background: #164e42; }
#actions { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 6px; }
#review { grid-column: 1 / -1; }
#repair { grid-column: 1 / -1; }
#actions button:not(:disabled):hover { box-shadow: inset 0 0 0 2px #74b8ef; }
#actions button { font-size: 17px; min-height: 44px; padding: 6px; }
#actions .primary { background: #0176d3; color: white; border-color: #0176d3; }
#actions .primary:disabled { background: #50677f; border-color: transparent; color: #e0e7ef; }
#contextAction { width: 100%; margin-top: 8px; font-size: 16px; background: white; color: var(--navy); }
.detail { display: flex; flex-direction: column; }
.tabs { display: flex; gap: 8px; border-radius: 26px; background: #f0f3f6; padding: 4px; align-self: flex-start; margin-bottom: 14px; }
.tabs button { background: transparent; border: 0; border-radius: 24px; min-height: 38px; padding: 5px 18px; }
.tabs [aria-selected=true] { background: var(--navy); color: white; }
#comparison,#historyView { flex: 1; display: flex; flex-direction: column; }
#identity { font-size: 14px; color: var(--muted); margin: -6px 0 12px; }
#evidence { flex: 1; display: flex; flex-direction: column; }
.compare { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; flex: 1; }
.proof { border-radius: 16px; padding: 16px; background: #f0f7ff; border: 1px solid #dbeaff; }
.proof.email { background: #faf4ed; border-color: #efdfcb; }
.proof.email.matched { background: #edf7f2; border-color: #d0e8dd; }
.proof.email.unverified-body { background: #f4f6f8; border-color: #dce3eb; }
.email.unverified-body mark { color: #005fb2; }
.proof small { display: block; font-size: 14px; color: var(--muted); }
.proof b { display: block; font-size: 21px; font-weight: 600; margin: 10px 0 16px; }
.proof .email-subject { font-size: 17px; margin: 8px 0 12px; }
.subject-error { color: #9b491b; text-decoration: underline; text-underline-offset: 4px; }
.proof p { font-size: 20px; line-height: 1.65; }
mark { background: transparent; color: #005fb2; font-weight: 650; }
.email mark { color: #9b491b; }
.matched mark { color: #206448; }
.source-section { padding: 18px 0 14px; }
.source-log { width: 100%; border-collapse: collapse; font-size: 16px; text-align: left; margin-top: 8px; }
.source-log th,.source-log td { padding: 9px 4px; border-bottom: 1px solid var(--line); font-weight: 400; }
.source-log thead { color: var(--muted); font-size: 14px; }
.source-log tbody th { font-weight: 600; }
.source-log .current { color: #005fb2; font-weight: 550; }
.source-section p { margin-top: 8px; font-size: 14px; color: var(--muted); }
#draft { border-top: 1px solid var(--line); padding-top: 12px; }
#draft p { font-size: 14px; color: var(--muted); }
#draft strong { color: #005fb2; font-weight: 600; }
.text-button { border: 0; color: #005fb2; }
.history-summary { display: flex; justify-content: space-between; align-items: center; margin: 14px 0; }
.history-proof { border-top: 1px solid var(--line); padding: 12px 0; font-size: 18px; }
.history-proof small { color: var(--muted); font-size: 14px; }
.history-proof p { margin-top: 5px; }
.history-reason { font-size: 15px; color: #9b491b; }
.history-selectors { display: grid; grid-template-columns: 3fr 2fr; gap: 8px; }
.history-selectors select { min-width: 0; font-size: 15px; }
.history-proof p { font-size: 17px; }
.issue-proof { background: #f5f7fa; border: 1px solid var(--line); border-radius: 16px; padding: 18px; }
.issue-proof h3 { font-size: 20px; }
.issue-proof p { margin-top: 14px; font-size: 17px; line-height: 1.6; }
.issue-proof dl { display: grid; grid-template-columns: 1fr 2fr; font-size: 17px; gap: 12px; margin: 24px 0; }
.issue-proof dd { margin: 0; font-weight: 550; }
.issue-proof .source-log { font-size: 15px; margin: 16px 0; }
.issue-proof .source-log td { overflow-wrap: anywhere; }
.source-section .issue-reasons { color: #9b491b; font-size: 17px; }
.history-exclusion { border-top: 1px solid var(--line); margin-top: 12px; padding-top: 12px; font-size: 15px; color: var(--muted); }
footer { padding-top: 8px; font-size: 12px; color: var(--muted); }
.empty { padding: 20px 0; color: var(--muted); }
.sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; clip-path: inset(50%); overflow: hidden; white-space: nowrap; }
@media(min-width:1100px) and (min-height:700px) {
  .app-shell { height: calc(100svh - 28px); display: flex; flex-direction: column; }
  main { flex: 1; min-height: 0; display: grid; grid-template-rows: auto auto 1fr auto; }
  .workspace { min-height: 0; }
}
@media(min-width:1100px) and (max-height:800px) {
  body { padding: 10px; }
  .app-shell { height: calc(100svh - 20px); min-height: calc(100svh - 20px); }
  main { padding-top: 10px; }
  h1 { font-size: 30px; }
  .heading p { margin-top: 2px; }
  .context { margin: 6px 0; }
  .panel { padding: 14px; }
  .entry { padding: 12px; gap: 4px; margin-top: 10px; }
  .entry .customer-code { display: inline; margin-left: 4px; }
  .many-records .entry { padding: 8px 10px; margin-top: 8px; }
  .many-records .entry b { font-size: 17px; }
  .many-records .audience-help { padding-top: 10px; }
  .many-records .rule { padding: 4px 0; }
  .many-records .audience-help small { font-size: 13px; margin-top: 6px; }
  .audience-help { padding-top: 16px; }
  .audience-help small { margin-top: 8px; }
  #eligibility { margin-top: 6px; }
  .rule { padding: 7px 0; font-size: 15px; }
  .panel-heading { margin-bottom: 6px; }
  .distribution .panel-heading { min-height: 22px; margin: 0; }
  .distribution h2 { font-size: 18px; }
  .donut { width: 160px; }
  .donut strong { font-size: 36px; }
  .distribution { gap: 4px; }
  .legend { margin: 0; gap: 10px; }
  .legend b { font-size: 15px; }
  .verdict { padding: 12px 14px; }
  .verdict h2 { font-size: 24px; }
  .verdict > small { display: none; }
  #actions { margin-top: 6px; gap: 8px; }
  .verdict #reasonTitle { margin-top: 2px; }
  .verdict #nextAction { margin-top: 6px; }
  #actions button { min-height: 44px; font-size: 16px; }
  .proof { padding: 12px; }
  .proof p { font-size: 18px; line-height: 1.55; }
  .proof b { font-size: 20px; margin: 6px 0 8px; }
  .proof .email-subject { font-size: 16px; margin: 6px 0 8px; }
  .source-section { padding: 8px 0; }
  #draft { padding-top: 6px; }
  .source-log { margin-top: 4px; font-size: 15px; }
  .source-log th,.source-log td { padding: 3px 4px; }
  .source-section p { margin-top: 6px; }
  .tabs { margin-bottom: 8px; }
  .history-proof { padding: 8px 0; font-size: 17px; }
  .history-summary { margin: 10px 0; }
}
@media(max-width:1099px) {
  .workspace { grid-template-columns: 1fr 1fr; }
  .detail { grid-column: 1 / -1; }
  .compare { min-height: 200px; }
  .distribution { gap: 10px; }
}
@media(max-width:650px) {
  body { padding: 6px; }
  .app-shell { border-width: 3px; border-radius: 20px; }
  main { padding: 14px 8px 8px; }
  .topbar { padding: 0 10px; gap: 10px; height: auto; min-height: 48px; flex-wrap: wrap; }
  .topbar b { font-size: 16px; }
  .topbar > span:last-child { font-size: 12px; }
  .nav-current { display: none; }
  .scenario-control { width: 100%; margin: 0 0 8px; }
  .scenario-control select { flex: 1; width: auto; min-width: 0; min-height: 44px; }
  .history-selectors { grid-template-columns: 1fr; }
  .issue-proof { padding: 12px; }
  .issue-proof .source-log { font-size: 14px; }
  .heading { align-items: start; flex-direction: column; }
  .metrics { gap: 32px; margin-top: 12px; }
  .context { flex-wrap: wrap; }
  h1 { font-size: 28px; }
  .workspace { grid-template-columns: 1fr; }
  .detail { grid-column: auto; }
  .panel { padding: 16px; }
  .compare { grid-template-columns: 1fr; }
  .proof p { font-size: 18px; }
  .audience-help { padding-top: 14px; }
  .chart-summary { flex-wrap: wrap; }
}

#sourceChanges {display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}
#sourceChanges button {font-size:15px;padding:6px}
#restoreConsent {width:100%;margin-top:8px;font-size:15px}
#expiryNote:empty {display:none}
#expiryNote {font-size:14px;color:#9b491b;margin:0 0 6px}
.suite-nav {display:flex;gap:4px;align-items:center}
.suite-nav a {padding:6px 10px;text-decoration:none;color:#526273;border-radius:20px;white-space:nowrap;font-size:14px}
.suite-nav a[aria-current=page] {background:#032d60;color:#fff}
.topbar {gap:12px}
@media(max-width:650px){.suite-nav{width:100%;justify-content:space-between}.suite-nav a{font-size:13px;padding:6px}.topbar{padding-top:8px}}

/* Keep the full review controls visible between compact and tall desktop layouts. */
@media(min-width:1100px) and (min-height:801px) and (max-height:899px){
 body:not([data-mode]){padding:10px}
 body:not([data-mode]) .app-shell{height:calc(100dvh - 20px);min-height:0}
 body:not([data-mode]) main{padding-top:10px}
 body:not([data-mode]) .context{margin:6px 0}
 body:not([data-mode]) h1{font-size:30px}
 body:not([data-mode]) .workspace{grid-template-rows:minmax(0,1fr)}
 body:not([data-mode]) .middle{min-height:0;grid-template-rows:minmax(0,1fr) auto}
 body:not([data-mode]) .panel{padding:14px}
 body:not([data-mode]) .proof{padding:12px}
 body:not([data-mode]) .proof p{font-size:18px;line-height:1.55}
 body:not([data-mode]) .proof b{font-size:20px;margin:6px 0 8px}
 body:not([data-mode]) .proof .email-subject{font-size:16px;margin:6px 0 8px}
 body:not([data-mode]) .source-section{padding:8px 0}
 body:not([data-mode]) .source-log{margin-top:4px;font-size:15px}
 body:not([data-mode]) .source-log th,body:not([data-mode]) .source-log td{padding:3px 4px}
 body:not([data-mode]) .source-section p{margin-top:6px}
 body:not([data-mode]) #draft{padding-top:6px}
 body:not([data-mode]) .tabs{margin-bottom:8px}
}
