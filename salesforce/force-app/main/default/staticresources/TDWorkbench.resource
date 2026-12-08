/* Task-specific layouts: reservation workbench and release impact matrix. */
.heading p{font-size:16px}.heading h1{font-size:30px}
main{display:grid;gap:12px;grid-template-rows:auto auto minmax(0,1fr) auto auto}
.dataset-bar{display:flex;justify-content:space-between;gap:12px;font-size:13px;color:var(--muted);padding:0 2px}
.workbench{display:grid;grid-template-columns:minmax(0,1fr) 330px;gap:14px;min-height:0}
.work-panel,.inspector{display:flex;flex-direction:column;min-height:0}
.work-toolbar{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:8px}
.tabs{margin:0;padding:3px}.tabs button{padding:5px 13px;font-size:16px}
#filterLabel{display:flex;align-items:center;gap:8px;font-size:14px;white-space:nowrap}
#filter{width:155px;font-size:14px;min-height:38px}
.work-panel [role=tabpanel]{flex:1;display:flex;flex-direction:column;min-height:0}
.data-table{border-collapse:collapse;width:100%;text-align:left;font-size:17px;table-layout:fixed}
.data-table th{font-size:14px;font-weight:500;color:var(--muted);background:#f3f6fa}
.data-table th,.data-table td{padding:12px 10px;border-bottom:1px solid var(--line);overflow-wrap:anywhere}
.data-table td small{font-size:13px;display:block;color:var(--muted);margin-top:3px}
.data-table td .row-select{padding:0 8px;min-height:38px;color:var(--blue);border:0;background:transparent;text-align:left;font-weight:650}
.data-table tr.selected td{background:#edf6ff}.data-table tr.selected td:first-child{box-shadow:inset 3px 0 var(--blue)}
.data-table .reason-cell{font-size:15px}
.table-note{font-size:13px;color:var(--muted);margin:8px 0}
.row-detail{margin-top:auto;border-top:1px solid var(--line);padding-top:14px}
.row-detail h3{font-size:19px;margin-bottom:8px}
.evidence-pair{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.evidence-card{border-radius:14px;background:#f0f7ff;padding:14px 16px;border:1px solid #dbeaff}
.evidence-card.actual{background:#faf6f0;border-color:#eddfcd}
.evidence-card small{font-size:13px;color:var(--muted);display:block}
.evidence-card strong{display:block;font-size:23px;line-height:1.3;margin:5px 0}
.evidence-card p{font-size:15px;color:var(--muted)}
.inspector{gap:8px}.inspector .panel-heading{margin:0}
.inspector h2{font-size:19px}.inspector p{font-size:15px;line-height:1.55}
.customer-line{display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid var(--line);padding:9px 0;font-size:16px}
.hold-note{margin-top:10px;color:#80511c;background:#fff6e8;border-radius:12px;padding:12px;font-size:15px}
.source-meta{font-size:14px;color:var(--muted);margin-top:10px;line-height:1.6}
.correction{margin-top:auto;background:#f4f7fa;border-radius:12px;padding:12px;font-size:15px}
.correction:empty{display:none}.correction h3{font-size:16px;margin-bottom:6px}
.correction p{margin:4px 0}.correction small{font-size:13px;color:var(--muted)}
.inspector>button{width:100%;font-size:16px;padding:6px 8px}
button.primary{background:var(--blue);border-color:var(--blue);color:white}
button.primary:disabled{background:#e9eff5;color:#637789;border-color:transparent}
.decision{display:flex;gap:18px;align-items:center;justify-content:space-between;background:var(--navy);color:white;border-radius:18px;padding:14px 20px}
.decision.pass{background:#164e42}.decision-copy{display:flex;align-items:center;gap:18px;min-width:0}
.decision strong{font-size:24px;white-space:nowrap}.decision p{font-size:15px;color:#e2efff;max-width:580px}
.decision-actions{display:flex;gap:10px;flex-shrink:0}.decision-actions button{min-width:145px;font-size:16px}
.decision-actions button:disabled{background:#3c526b;color:#b8c7d7}
.history-tools{display:flex;gap:10px;margin-bottom:12px}.history-tools select{flex:1;min-width:0;font-size:15px}.history-tools button{font-size:15px}
.history-summary{margin:6px 0}.history-proof{font-size:16px;padding:8px 0}.history-proof p{font-size:16px}
#sourceData .source-meta{margin:0 0 10px}#replay{margin-top:auto;align-self:flex-start}
.empty{font-size:16px}.inline-error{background:#fff5e8;border:1px solid #efdfcb;border-radius:14px;padding:16px;font-size:17px;margin:10px 0}
body[data-mode=release] main{grid-template-rows:auto auto auto minmax(0,1fr) auto auto}
body[data-mode=release] .workbench{grid-template-columns:minmax(0,1fr) 330px}
body[data-mode=release] .impact-matrix{padding:12px 18px}
.impact-matrix .panel-heading{margin:0 0 6px}.impact-matrix .data-table td,.impact-matrix .data-table th{padding:7px 10px}
.impact-matrix .data-table button{min-height:32px}
body[data-mode=release] .row-detail{padding-top:8px}
body[data-mode=release] .evidence-card{padding:10px 14px}
body[data-mode=release] .evidence-card strong{font-size:21px;margin:3px 0}
body[data-mode=release] .row-detail h3{font-size:16px;margin-bottom:6px}
body[data-mode=release] #filterLabel{display:none}
.check-row{display:grid;grid-template-columns:1fr auto;gap:2px 8px;border-bottom:1px solid var(--line);padding:7px 0;font-size:15px}
.check-row small{grid-column:1/-1;color:var(--muted);font-size:12px}
.check-state{font-size:13px;font-weight:650;color:#206448}.check-state.fail{color:#9b491b}
body[data-mode=release] .inspector{gap:6px}
body[data-mode=release] .correction{padding:9px 12px}
@media(min-width:1100px) and (min-height:700px){main{flex:1;min-height:0}.workbench>.panel{min-height:0}.work-panel{padding:16px}}
@media(min-width:1100px) and (max-height:800px){
 main{gap:8px;padding-top:10px}.workbench{gap:12px}.panel{padding:14px}
 .data-table th,.data-table td{padding:9px 8px}.evidence-card{padding:12px 14px}
 .decision{padding:10px 16px}.decision strong{font-size:22px}.decision p{max-width:510px;font-size:14px}
 .inspector .hold-note{margin-top:8px;padding:10px}.source-meta{margin-top:8px}
 body[data-mode=release] .impact-matrix{padding:8px 14px}
 body[data-mode=release] .impact-matrix .data-table th,body[data-mode=release] .impact-matrix .data-table td{padding:4px 8px}
 body[data-mode=release] .work-panel{padding:12px 14px}
 body[data-mode=release] .data-table th,body[data-mode=release] .data-table td{padding:5px 8px}
 body[data-mode=release] .row-detail{padding-top:6px}
 body[data-mode=release] .evidence-card{padding:7px 12px}
 body[data-mode=release] .evidence-card p{font-size:14px}
 body[data-mode=release] .check-row{padding:4px 0;font-size:14px}
 body[data-mode=release] .inspector .panel-heading{min-height:22px}
}
@media(max-width:1099px){
 main,body[data-mode=release] main{display:flex;flex-direction:column;gap:12px}
 .workbench,body[data-mode=release] .workbench{grid-template-columns:minmax(0,1fr) 310px}
 .row-detail{margin-top:24px}.decision-copy{display:block}.decision-copy p{margin-top:6px}
}
@media(max-width:750px){
 .heading h1{font-size:27px}.metrics{gap:24px}.workbench,body[data-mode=release] .workbench{grid-template-columns:1fr}
 .dataset-bar{flex-direction:column;gap:4px}.work-toolbar{align-items:stretch;flex-direction:column}
 .tabs{align-self:stretch;justify-content:space-between}.tabs button{font-size:14px;padding:5px 10px}
 #filterLabel{justify-content:space-between}#filter{min-height:44px;width:170px}
 .data-table{font-size:15px}.data-table th{font-size:12px}.data-table th,.data-table td{padding:10px 4px}
 .data-table td .row-select{padding:0 3px;min-height:44px}.data-table .reason-cell{font-size:13px}
 .data-table td small{font-size:12px}.evidence-pair{gap:8px}.evidence-card{padding:12px}.evidence-card strong{font-size:20px}
 .evidence-card p{font-size:13px}.decision{flex-direction:column;align-items:stretch;padding:16px}
 .decision-actions{display:grid;grid-template-columns:1fr 1fr}.decision-actions button{min-width:0;font-size:15px}
 .impact-matrix .panel-heading{display:block}.impact-matrix .panel-heading span{display:block;font-size:12px;margin-top:4px}
 .impact-matrix .data-table td,.impact-matrix .data-table th{padding:8px 3px;font-size:12px}
 .impact-matrix .data-table td .row-select{font-size:13px}.history-tools{flex-direction:column}
 .panel{padding:14px}.inspector{gap:10px}.correction{margin-top:14px}
 footer{align-items:start;flex-direction:column;gap:4px}.scenario-control select{width:100px}
}

@media(min-width:1100px){
 body[data-mode=drive] .data-table td:first-child small{display:inline;margin-left:5px}
 body[data-mode=release] .impact-matrix .panel-heading{min-height:22px;margin-bottom:4px}
 body[data-mode=release] .impact-matrix h2{font-size:18px}
 body[data-mode=release] .impact-matrix .data-table td,body[data-mode=release] .impact-matrix .data-table th{padding:2px 8px}
 body[data-mode=release] .impact-matrix .data-table button{min-height:28px}
 body[data-mode=release] .correction{padding:0;background:none;margin-top:auto}
}
@media(min-width:1100px) and (max-height:800px){
 body[data-mode=drive] .data-table th,body[data-mode=drive] .data-table td{padding:6px 8px}
 body[data-mode=drive] .evidence-card{padding:10px 14px}
 body[data-mode=drive] .evidence-card strong{margin:3px 0;font-size:22px}
 body[data-mode=drive] .row-detail{padding-top:10px}
}

.plan-actions{display:grid;grid-template-columns:1fr 1fr;gap:8px}.plan-actions button{font-size:15px;padding:6px;min-height:44px}

@media(min-width:1100px) and (max-height:800px){body[data-mode=drive] #sourceData .data-table td,body[data-mode=drive] #sourceData .data-table th{padding:3px 8px}}

body[data-mode=release].history-mode .impact-matrix{display:none}
body[data-mode=release].history-mode main{grid-template-rows:auto auto minmax(0,1fr) auto auto}

.reference-strip{display:flex;align-items:center;justify-content:space-between;gap:12px;background:#f0f7ff;border:1px solid #dbeaff;border-radius:14px;padding:10px 14px}.reference-strip small{display:block;font-size:13px;color:var(--muted)}.reference-strip strong{font-size:18px;font-weight:600}.reference-strip .badge{white-space:nowrap}@media(max-width:750px){.reference-strip{flex-wrap:wrap}.reference-strip strong{font-size:16px}}
