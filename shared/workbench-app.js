const E=ReservationEngine,$=id=>document.getElementById(id),isRelease=document.body.dataset.mode==='release';
const names=isRelease?{release_regression:'인도네시아 일정 변경',jp_unexpected:'일본의 미승인 일정 변경',input_mismatch:'현행과 변경안 입력 불일치',both_wrong:'두 버전 모두 잘못된 명단',release_ok:'예정된 변경만 반영'}:
 {mixed_queue:'보류 고객과 정상 고객',missing_cancel:'이전 예약이 CRM에 잔존',same_count:'인원은 같지만 예약이 다름',partial:'딜러 원본 부분 추출',late_duplicate:'늦은 취소와 중복 수신'};
const marketName={JP:'일본',ID:'인도네시아'},zones={JP:'Asia/Tokyo',ID:'Asia/Jakarta'};
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const time=r=>r&&Number.isFinite(Date.parse(r.scheduled_local))?new Intl.DateTimeFormat('en-GB',{timeZone:zones[r.market],hour:'2-digit',minute:'2-digit'}).format(new Date(r.scheduled_local)):'없음';
const badge=(label,hold=false)=>'<span class="badge '+(hold?'hold':'pass')+'">'+esc(label)+'</span>';
const issueLabel=issue=>({'CRM 초과':'원본에 없는 CRM 예약','CRM 누락':'CRM에 없는 원본 예약'}[issue.type]||issue.type);
const stateRows=s=>isRelease?s.candidate:s.baseline;
const rounds=[],rejections=[];
let rejected=false;
let state,selectedKey,market='JP',dirty=false,tab='compareTab',plan=null,notice='',saved=null;
const inspectNow=()=>isRelease?E.release(state):E.reconcile(state);
function load(id){rejected=false;state=E.fixture(ReservationFixtures,id);if(id==='late_duplicate')state.baseline=[];market=isRelease?(E.release(state).disallowed[0]?.market||E.release(state).issues[0]?.market||'JP'):'JP';selectedKey=null;plan=null;notice='';saved=null;$('filter').value='all';inspect();showTab('compareTab');}
function inspect(){rejected=false;if(dirty)notice='재검사 완료. 조치 내역은 검사 이력에 남습니다.';rounds.push(structuredClone({...inspectNow(),number:rounds.length+1,scenario:state.scenario,source:state,time:new Date().toISOString()}));dirty=false;plan=null;render();}
function showTab(id){tab=id;document.body.classList.toggle('history-mode',id==='historyTab');for(const [b,p] of [['compareTab','comparison'],['sourceTab','sourceView'],['historyTab','historyView']]){const on=b===id;$(b).setAttribute('aria-selected',String(on));$(b).tabIndex=on?0:-1;$(p).hidden=!on;}}
function table(headers,rows){return '<table class="data-table"><thead><tr>'+headers.map(h=>'<th scope="col">'+esc(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.join('')+'</tbody></table>';}
function tr(values,selected=false){return '<tr'+(selected?' class="selected"':'')+'>'+values.map(v=>'<td>'+v+'</td>').join('')+'</tr>';}
function rowButton(key,label){return '<button class="row-select" data-key="'+esc(key)+'" aria-pressed="'+(key===selectedKey)+'">'+esc(label)+'</button>';}
function metrics(items){$('metrics').innerHTML=items.map(([label,n,unit])=>'<div class="metric"><strong>'+n+'<small>'+(n==='—'?'':unit)+'</small></strong><span>'+label+'</span></div>').join('');}
function customers(r){return r.customers||[...new Set([...(state.dealer||[]),...state.baseline].map(x=>x.market+'/'+x.customer_id))].map(id=>({id,customer:id.split('/')[1],held:true,issues:[]}));}
function customerFor(row,r){return customers(r).find(c=>c.id===row.market+'/'+row.customer_id);}
function allKeys(a,b){return [...new Set([...(a||[]),...(b||[])].map(E.key))];}
function firstIssueKey(r){return (isRelease?r.disallowed[0]?.key:null)||r.issues[0]?.key||allKeys(state.dealer,stateRows(state))[0];}
function pair(a,b,left='딜러 유효 예약',right='CRM 안내 후보'){
 return '<div class="evidence-pair">'+[[a,left,''],[b,right,'actual']].map(([row,label,cls])=>'<div class="evidence-card '+cls+'"><small>'+label+'</small><strong>'+esc(row?row.reservation_id+' / '+time(row):'예약 없음')+'</strong><p>'+esc(row?'고객 '+row.customer_id+' / '+row.dealer+' / UTC+'+(row.market==='JP'?'9':'7'):'해당 예약 키의 원본 행 없음')+'</p></div>').join('')+'</div>';
}
function sourceTable(a,b,selectedMarket){
 return table(['예약 / 고객','원본 시각','후보 시각','원본 대조'],allKeys(a,b).filter(k=>k.startsWith(selectedMarket+'/')).map(k=>{
  const x=a.find(r=>E.key(r)===k),y=b.find(r=>E.key(r)===k),bad=!x||!y||x.customer_id!==y.customer_id||Date.parse(x.scheduled_local)!==Date.parse(y.scheduled_local);
  return tr([esc((x||y).reservation_id)+'<small>고객 '+esc((x||y).customer_id)+'</small>',esc(time(x)),esc(time(y)),badge(bad?'불일치':'일치',bad)]);
 }));
}
function renderDrive(r){
 const groups=customers(r),held=groups.filter(c=>c.held).length,safe=groups.filter(c=>!c.held).length;
 metrics([['보류 고객',r.total===null?'—':held,'명'],['안내 가능 후보',r.total===null?'—':safe,'명'],['예약 불일치',r.total===null?'—':r.issues.length,'건']]);
 $('dataset').textContent='JP / J01 / 시승 2026.12.08 / 도쿄 UTC+9';
 const keys=allKeys(state.dealer,state.baseline),filter=$('filter').value;
 const visible=keys.filter(k=>{const row=(state.dealer||[]).find(x=>E.key(x)===k)||state.baseline.find(x=>E.key(x)===k);const c=customerFor(row,r);return filter==='all'||(filter==='held'?c?.held:!c?.held);});
 visible.sort((a,b)=>{const rank=k=>r.issues.some(i=>i.key===k)?0:customers(r).some(c=>c.held&&c.reservationKeys?.includes(k))?1:2;return rank(a)-rank(b);});
 if(!visible.includes(selectedKey))selectedKey=visible.includes(firstIssueKey(r))?firstIssueKey(r):visible[0];
 if(r.total===null){$('tableArea').innerHTML='<div class="inline-error"><h3>명단 대조를 확정할 수 없습니다</h3><p>'+esc(r.errors.join(', '))+'</p><p>원본의 빈 목록을 취소 또는 정상 0건으로 해석하지 않습니다.</p></div>';}
 else $('tableArea').innerHTML=visible.length?table(['예약 / 고객','딜러 원본','CRM 후보','대조 결과','안내 판정'],visible.map(k=>{
  const a=state.dealer.find(x=>E.key(x)===k),b=state.baseline.find(x=>E.key(x)===k),row=a||b,c=customerFor(row,r),issue=r.issues.find(i=>i.key===k);
  return tr([rowButton(k,row.reservation_id)+'<small>고객 '+esc(row.customer_id)+'</small>',esc(time(a)),esc(time(b)),esc(issue?issueLabel(issue):'예약 일치'),badge(c?.held?'고객 보류':'안내 후보',c?.held)],k===selectedKey);
 })):'<p class="empty">이 조건에 해당하는 예약이 없습니다.</p>';
 const a=(state.dealer||[]).find(x=>E.key(x)===selectedKey),b=state.baseline.find(x=>E.key(x)===selectedKey),row=a||b,c=row&&customerFor(row,r);
 $('rowDetail').innerHTML=row?'<h3>'+esc(row.reservation_id)+' 예약 근거</h3>'+pair(a,b)+'<p class="table-note">'+(r.total===null?'불완전한 원본 / 대조 결과 미확정':c?.held?'선택 예약이 일치해도 같은 법인 고객의 다른 예약에 오류가 있으면 안내를 보류합니다.':'예약 ID, 고객 ID와 현지 시각이 일치합니다. 최종 명단은 전체 재검사 후 확정합니다.')+'</p>':'<p class="empty">예약을 선택해 근거를 확인하세요.</p>';
 $('inspectorTitle').textContent=row?'고객 '+row.customer_id+' / 조치 검토':'원본 확인';
 const own=c?.issues.map(i=>(i.before||i.after).reservation_id+' / '+issueLabel(i)).join(', ');
 $('inspectorEvidence').innerHTML='<div class="customer-line"><span>고객 안내 판정</span>'+badge(r.total===null?'확인 필요':!row?'선택 없음':c?.held?'보류':'안내 후보',r.total===null||c?.held)+'</div>'+
  '<div class="customer-line"><span>고객의 예약 키</span><strong>'+esc(c?.reservationKeys?.map(k=>k.split('/')[2]).join(', ')||'미확인')+'</strong></div>'+
  '<p class="hold-note">'+esc(r.errors[0]||own||(c?.held?'다른 예약의 오류 확인 필요':'일치한 예약을 안내 후보로 유지합니다.'))+'</p>'+
  '<div class="source-meta">딜러 / CRM 기준: '+esc(state.scope[0].dealer_as_of_utc.slice(11,16))+' UTC<br>원본 상태: '+(state.scope[0].dealer_extract==='complete'?'추출 완료':'부분 추출')+' / J01</div>';
 const pending=state.scenario==='late_duplicate'&&state.cursor<state.events.length;
 $('fix').textContent=pending?'다음 이벤트 처리 ('+(state.cursor+1)+'/4)':r.total===null?'완전한 원본 다시 받기':'선택 고객 수정안 검토';
 const returnToHeld=!pending&&r.total!==null&&!c?.issues.length&&held>0;
 if(returnToHeld)$('fix').textContent='보류 고객으로 이동';
 $('fix').disabled=!pending&&!returnToHeld&&r.total!==null&&!c?.issues.length;
 $('correction').innerHTML=plan?'<h3>반영할 변경 '+plan.changes.length+'건</h3>'+plan.changes.map(x=>'<p>'+esc(x.key.split('/')[2])+' '+esc(time(x.before))+' → '+esc(time(x.after))+' / '+esc(x.type)+'</p>').join('')+'<small>다른 고객의 예약은 변경하지 않습니다.</small>':notice?'<p>'+esc(notice)+'</p>':'<p>수정 전에 예약별 변경 내용을 검토합니다. 반영 후 재검사가 필요합니다.</p>';
 $('changeSource').hidden=!E.canSave(rounds.at(-1),state)||dirty;
 const meta='<div class="source-meta">딜러 독립 원본 / '+esc(state.scope[0].dealer_as_of_utc)+'<br>CRM 추출 / '+esc(state.scope[0].crm_as_of_utc)+'<br>출처: 가상 딜러 스냅샷, 가상 CRM. 차이만으로 취소 유실을 단정하지 않습니다.</div>';
 $('sourceData').innerHTML=meta+(state.events.length?table(['이벤트','예약','처리 결과'],state.eventLog.slice(-5).map(e=>tr([esc(e.id),esc(e.reservation),esc(e.status)])))+'<p class="table-note">최근 5건 / 전체 수신 기록은 이력 JSON에 보존됩니다.</p>':sourceTable(state.dealer,state.baseline,'JP'));
 $('replay').hidden=!state.events.length||pending;
 $('review').disabled=!dirty||pending;
 $('save').textContent='안내 명단 확정 저장';$('save').disabled=!E.canSave(rounds.at(-1),state)||dirty;
}
function renderRelease(r){
 metrics([['예정 변경',r.planned.length,'건'],['예상 밖 변경',r.inputComparable?r.disallowed.length:'—','건'],['미충족 기준',r.checks.filter(c=>!c.pass).length,'개']]);
 $('dataset').textContent='CHG-JP-001 / 현행 v1과 변경안 v2 / 시승 12.08';
 $('matrix').innerHTML=table(['법인','예정 변경','실제 변경','독립 원본','법인 판정'],state.scope.map(s=>{
  const planned=r.planned.filter(c=>c.market===s.market).length,actual=r.changes.filter(c=>c.market===s.market).length,issues=r.issues.filter(i=>i.market===s.market).length;
  const bad=!r.inputComparable||r.errors.length||issues||r.disallowed.some(c=>c.market===s.market)||r.missingExpected.some(c=>c.market===s.market);
  return tr(['<button class="row-select" data-market="'+s.market+'" aria-pressed="'+(market===s.market)+'">'+marketName[s.market]+'</button>',planned+'건',r.inputComparable?actual+'건':'비교 불가',r.errors.length?'확인 필요':issues?issues+'건 불일치':'일치',badge(bad?'보류':'충족',bad)],market===s.market);
 }));
 const keys=[...new Set([...r.planned,...r.changes].filter(c=>c.market===market).map(c=>c.key))];
 if(!keys.includes(selectedKey))selectedKey=keys.find(k=>r.disallowed.some(c=>c.key===k))||keys[0];
 if(!r.inputComparable)$('tableArea').innerHTML='<div class="inline-error"><h3>서로 다른 입력은 변경 효과로 비교할 수 없습니다</h3><p>현행: '+esc(state.runs.baseline.inputId)+'<br>변경안: '+esc(state.runs.candidate.inputId)+'</p></div>';
 else $('tableArea').innerHTML=keys.length?table(['예약','사전 변경 명세','실제 변경','판정'],keys.map(k=>{
  const p=r.planned.find(x=>x.key===k),a=r.changes.find(x=>x.key===k),bad=r.disallowed.some(x=>x.key===k)||r.missingExpected.some(x=>x.key===k);
  return tr([rowButton(k,k.split('/')[2]),esc(p?time(p.before)+' → '+time(p.after):'변경 없음'),esc(a?time(a.before)+' → '+time(a.after):'변경 없음'),badge(bad?'명세 불일치':'예정대로',bad)],selectedKey===k);
 })):'<div class="inline-error"><h3>'+marketName[market]+' 변경 없음</h3><p>변경 금지 조건을 유지했습니다. 독립 원본 대조도 함께 확인합니다.</p></div>';
 const a=state.baseline.find(x=>E.key(x)===selectedKey),b=state.candidate.find(x=>E.key(x)===selectedKey);
 const origin=state.dealer.find(x=>E.key(x)===selectedKey);
 $('rowDetail').innerHTML=r.inputComparable&&selectedKey?'<div class="reference-strip"><div><small>선택 예약 / 현지 시각</small><strong>'+esc(selectedKey)+'</strong></div><div><small>독립 딜러 원본 / UTC+'+(market==='JP'?'9':'7')+'</small><strong>'+esc(origin?time(origin)+' / 고객 '+origin.customer_id:'유효 예약 없음')+'</strong></div>'+badge(r.issues.some(i=>i.key===selectedKey)?'원본 불일치':'원본 일치',r.issues.some(i=>i.key===selectedKey))+'</div>':'<p class="table-note">동일한 입력과 독립 원본을 확인한 검사만 유효합니다.</p>';
 $('inspectorTitle').textContent='배포 전 검사 기준';
 $('inspectorEvidence').innerHTML=r.checks.map(c=>'<div class="check-row"><span>'+esc(c.title)+'</span><b class="check-state '+(c.pass?'':'fail')+'">'+(c.pass?'충족':'보류')+'</b></div>').join('');
 $('fix').textContent=r.inputComparable?'변경안 수정 내용 검토':'동일 입력 출력 다시 불러오기';
 $('fix').disabled=r.verdict==='배포 가능';
 $('correction').innerHTML=plan?'<h3>변경안에 반영할 수정</h3>'+plan.changes.map(c=>'<p>'+esc(c.key)+' '+esc(time(c.before))+' → '+esc(time(c.after))+'</p>').join('')+'<small>변경 명세는 그대로 유지합니다.</small>':notice?'<p>'+esc(notice)+'</p>':'<p>'+esc(r.checks.find(c=>!c.pass)?.detail||'기술 검증 충족 / 실제 배포 승인 아님')+'</p>';
 if(plan)$('inspectorEvidence').innerHTML='<div class="source-meta">변경 명세 '+esc(state.contract.id)+' / '+state.contract.changes.length+'건<br>입력 '+esc(state.contract.inputId)+'</div>';
 $('changeSource').hidden=!E.canSave(rounds.at(-1),state)||dirty||Boolean(plan);$('changeSource').textContent='통과 후 변경안 변경 실습';$('replay').hidden=true;
 $('sourceData').innerHTML='<p class="table-note">'+marketName[market]+' / 변경안과 별도로 준비한 딜러 원본 / 08:00 UTC</p>'+sourceTable(state.dealer,state.candidate,market);
 $('review').disabled=!dirty;
 $('save').textContent='판정 기록 저장';$('save').disabled=dirty||rounds.at(-1).signature!==E.signature(state);
}
function history(){const h=rounds.find(r=>r.number===Number($('roundSelect').value));if(!h)return;
 const list=isRelease?[...h.checks.filter(c=>!c.pass).map(c=>c.title+' / '+c.detail)]:[...h.errors,...h.issues.map(i=>i.key+' '+i.type)];
 const records=stateRows(h.source);
 $('history').innerHTML='<div class="history-summary">'+badge(h.verdict,!['통과','배포 가능'].includes(h.verdict))+'<span>'+h.number+'회 / 당시 입력 보존</span></div><div class="history-proof"><p>'+esc(list.join(', ')||'전체 기준 충족')+'</p></div>'+table(['법인','딜러 원본','검사 후보'],h.source.scope.map(s=>tr([marketName[s.market],esc(h.source.dealer.filter(x=>x.market===s.market).map(x=>x.reservation_id+' '+time(x)).join(', ')||'없음'),esc(records.filter(x=>x.market===s.market).map(x=>x.reservation_id+' '+time(x)).join(', ')||'없음')])))+'<p class="table-note">'+(h.source.audit.length?'당시 조치 '+h.source.audit.length+'건 / ':'')+'과거 판정은 현재 변경된 입력을 승인하지 않습니다.</p>';
}
function render(){const r=inspectNow();
 $('stamp').textContent=rounds.at(-1).number+'회 검사 / '+(dirty?'입력 변경, 재검사 필요':'현재 입력 검증 완료');
 $('workStatus').textContent=dirty?'미검사':'현재 작업본';$('workStatus').className=dirty?'unverified':'';
 if(isRelease)renderRelease(r);else renderDrive(r);
 $('planActions').hidden=!plan;$('fix').hidden=Boolean(plan);$('apply').hidden=!plan;$('cancelPlan').hidden=!plan;
 const ready=!dirty&&E.canSave(rounds.at(-1),state);$('fix').hidden=Boolean(plan)||ready;
 $('outcome').textContent=dirty?'재검사 필요':isRelease?r.verdict==='배포 가능'?'기술 검증 통과':'배포 보류':r.verdict==='통과'?'명단 확정 가능':r.verdict;
 $('decision').className='decision'+(ready?' pass':'');
 $('reasonTitle').textContent=dirty?'이전 판정은 현재 작업본에 사용할 수 없습니다. 전체 범위를 다시 검사하세요.':
  isRelease?r.checks.find(c=>!c.pass)?.title+' / '+(r.checks.find(c=>!c.pass)?.detail||''):
  r.errors[0]|| (r.issues.length?'오류 고객의 모든 예약 안내를 보류합니다. 정상 고객과 구분해 검토하세요.':'예약 ID, 고객과 시각 확인 완료. 확정 명단을 저장할 수 있습니다.');
 if(isRelease&&ready)$('reasonTitle').textContent='동일 입력, 예정 변경과 원본 일치 확인. 실제 배포는 별도 승인 대상입니다.';
 if(!dirty&&!ready&&!r.errors.length){
  if(isRelease&&r.inputComparable&&r.disallowed.length){const issue=r.disallowed[0];$('reasonTitle').textContent=marketName[issue.market]+' '+issue.key.split('/')[2]+': 현행 '+time(issue.before)+', 변경안 '+time(issue.after)+'. 명세 밖 변경이므로 수정안을 검토하세요.';}
  else if(!isRelease&&r.issues.length){const issue=r.issues[0],row=issue.before||issue.after;$('reasonTitle').textContent='고객 '+row.customer_id+'의 '+row.reservation_id+': '+issueLabel(issue)+'. 해당 고객의 수정안을 검토하세요.';}
 }
 const stale=dirty&&['통과','배포 가능'].includes(rounds.at(-1).verdict);if(stale){$('save').disabled=false;$('save').textContent='이전 판정으로 저장 시도';}
 if(rejected)$('reasonTitle').textContent='저장 거절: 검사 뒤 입력이 바뀌었습니다. 수정 후 전체 재검사가 필요합니다. (브라우저 모의 검사)';
 if(saved)$('reasonTitle').textContent='현재 회차를 JSON으로 저장했습니다. 실제 안내 또는 배포는 실행하지 않습니다.';
 const old=$('roundSelect').value;$('roundSelect').innerHTML=rounds.slice().reverse().map(h=>'<option value="'+h.number+'">'+h.number+'회 / '+names[h.scenario]+' / '+h.verdict+'</option>').join('');if(tab==='historyTab'&&old)$('roundSelect').value=old;history();
}
function changed(message){rejected=false;dirty=true;plan=null;saved=null;notice=message||'변경 반영 완료. 전체 재검사가 필요합니다.';render();}
function download(value,name){const url=URL.createObjectURL(new Blob([JSON.stringify(value,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
$('scenario').innerHTML=Object.entries(names).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('');$('scenario').onchange=()=>load($('scenario').value);
$('filter').onchange=()=>{plan=null;render();};
$('tableArea').onclick=e=>{const b=e.target.closest('[data-key]');if(b){selectedKey=b.dataset.key;plan=null;render();}};
if(isRelease)$('matrix').onclick=e=>{const b=e.target.closest('[data-market]');if(b){market=b.dataset.market;selectedKey=null;plan=null;render();}};
$('fix').onclick=()=>{
 const r=inspectNow();showTab('compareTab');
 if(!isRelease&&$('fix').textContent==='보류 고객으로 이동'){$('filter').value='held';selectedKey=firstIssueKey(r);plan=null;render();return;}
 if(isRelease){
  if(!r.inputComparable){const rerun=E.fixture(ReservationFixtures,'release_ok');state.baseline=rerun.baseline;state.candidate=rerun.candidate;state.runs=rerun.runs;state.audit.push({action:'동일 고정 입력의 가상 출력 재수신',inputId:state.contract.inputId});changed();return;}
  const rows=E.plannedCandidate(state);plan={signature:E.signature(state),changes:E.differences(state.candidate,rows),rows};
 }else if(state.scenario==='late_duplicate'&&state.cursor<state.events.length){E.nextEvent(state);showTab('sourceTab');changed();return;}
 else if(r.total===null){state.dealer=E.fixture(ReservationFixtures,'missing_cancel').dealer;state.scope[0].dealer_extract='complete';state.audit.push({action:'가상 완전 원본 재수신',basis:structuredClone(state.scope)});changed();return;}
 else {const row=[...(state.dealer||[]),...state.baseline].find(x=>E.key(x)===selectedKey);if(!row)return;plan=E.correctionPlan(state,row.market+'/'+row.customer_id);}
 if(!plan?.changes.length)plan=null;render();$('apply').focus({preventScroll:true});
};
$('apply').onclick=()=>{showTab('compareTab');if(!plan||plan.signature!==E.signature(state)){plan=null;notice='입력이 변경되어 수정안을 폐기했습니다. 다시 검토하세요.';render();return;}
 if(isRelease){state.audit.push({action:'변경 명세 기준 가상 출력 수정',changes:structuredClone(plan.changes),contract:structuredClone(state.contract)});state.candidate=structuredClone(plan.rows);}else if(!E.applyCorrection(state,plan))return;
 changed();$('review').focus({preventScroll:true});
};
$('cancelPlan').onclick=()=>{plan=null;render();$('fix').focus({preventScroll:true});};
$('review').onclick=()=>{if($('review').disabled)return;inspect();};
$('replay').onclick=()=>{E.applyEvent(state,state.events.at(-1));changed('동일 이벤트는 중복 반영하지 않았습니다. 최신 수신 이력을 재검사하세요.');};
$('changeSource').onclick=()=>{if(!E.canSave(rounds.at(-1),state))return;if(isRelease){const row=state.candidate.find(x=>x.market==='ID'&&x.reservation_id==='R3');if(!row)return;row.scheduled_local='2026-12-08T11:00:00+07:00';market='ID';selectedKey=E.key(row);state.audit.push({action:'검증 후 인도네시아 변경 결과 수정',reservation:'R3',value:row.scheduled_local});showTab('compareTab');changed('변경 결과가 달라져 이전 통과가 만료됐습니다.');return;}const row=state.dealer.find(x=>x.reservation_id==='R2');if(!row)return;row.scheduled_local=row.scheduled_local.includes('15:00')?'2026-12-08T14:00:00+09:00':'2026-12-08T15:00:00+09:00';state.audit.push({action:'검증 후 딜러 원본 일정 변경',reservation:'R2',value:row.scheduled_local});selectedKey=E.key(row);$('filter').value='all';showTab('compareTab');changed('딜러의 새 일정 수신으로 이전 통과가 만료됐습니다.');};
$('save').onclick=()=>{const h=rounds.at(-1);if(dirty||h.signature!==E.signature(state)||!isRelease&&!E.canSave(h,state)){if(!rejected)rejections.push({round:h.number,reason:'검사 후 입력 변경',current:structuredClone(state),time:new Date().toISOString()});rejected=true;render();return;}saved=saved||{id:(isRelease?'RELEASE':'ROSTER')+'-'+h.number,simulation:true,ruleVersion:'20261208-v2',assessment:structuredClone(h),reservations:structuredClone(stateRows(state))};download(saved,isRelease?'가상-변경영향판정.json':'가상-확정시승명단.json');render();};
$('exportHistory').onclick=()=>download({simulation:true,rounds,rejections},'가상-검사이력.json');$('roundSelect').onchange=history;
for(const id of ['compareTab','sourceTab','historyTab'])$(id).onclick=()=>showTab(id);
document.querySelector('.tabs').onkeydown=e=>{if(!['ArrowLeft','ArrowRight'].includes(e.key))return;const ids=['compareTab','sourceTab','historyTab'];showTab(ids[(ids.indexOf(tab)+(e.key==='ArrowRight'?1:2))%3]);$(tab).focus();e.preventDefault();};
const initialCase=new URLSearchParams(location.search).get('case');$('scenario').value=Object.hasOwn(names,initialCase)?initialCase:Object.keys(names)[0];load($('scenario').value);
