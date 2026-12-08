const E=ReservationEngine, $=id=>document.getElementById(id), releaseMode=document.body.dataset.mode==='release';
const names=releaseMode?{release_regression:'인도네시아 일정 변경',release_ok:'허용된 일본 변경',both_wrong:'두 버전 모두 잘못된 명단'}:
  {missing_cancel:'이전 예약이 CRM에 잔존',same_count:'인원은 같지만 예약이 다름',partial:'딜러 원본 부분 추출',late_duplicate:'늦은 취소와 중복 수신'};
const country={JP:'일본',ID:'인도네시아'};
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clock=r=>r?.scheduled_local?.slice(11,16)||'없음';
let state,selected='JP',dirty=false,tab='compareTab',saved=null;
const rounds=[];
const check=()=>releaseMode?E.release(state):E.reconcile(state);
function load(scenario){state=E.fixture(ReservationFixtures,scenario);if(scenario==='late_duplicate')state.baseline=[];selected='JP';saved=null;inspect();showTab('compareTab');}
function inspect(){rounds.push(structuredClone({...check(),number:rounds.length+1,scenario:state.scenario,source:state,time:new Date().toISOString()}));dirty=false;render();}
function showTab(id){tab=id;for(const [button,panel] of [['compareTab','comparison'],['sourceTab','sourceView'],['historyTab','historyView']]){const on=button===id;$(button).setAttribute('aria-selected',String(on));$(button).tabIndex=on?0:-1;$(panel).hidden=!on;}}
function table(headers,rows){return '<table class="lab-table"><thead><tr>'+headers.map(h=>'<th>'+esc(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(cell=>'<td>'+esc(cell)+'</td>').join('')+'</tr>').join('')+'</tbody></table>';}
function reconcileTable(source,actual,market){
  if(!Array.isArray(actual))return '<p class="empty">원본 미수신</p>';
  const rows=[...new Set([...source,...actual].filter(r=>r.market===market).map(E.key))].map(k=>{
    const a=source.find(r=>E.key(r)===k),b=actual.find(r=>E.key(r)===k);
    return [(a||b).reservation_id,'고객 '+(a||b).customer_id,clock(a),clock(b),!a?'CRM 초과':!b?'CRM 누락':a.customer_id!==b.customer_id||Date.parse(a.scheduled_local)!==Date.parse(b.scheduled_local)?'불일치':'일치'];
  });
  return rows.length?table(['예약','고객','딜러 원본','CRM 후보','결과'],rows):'<p class="empty">표시할 예약 없음. 추출 상태를 먼저 확인하세요.</p>';
}
function reason(r){return r.errors[0]|| (releaseMode&&r.disallowed.length?country[r.disallowed[0].market]+' 허용 범위 밖 변경':r.issues[0]?r.issues[0].key+' / '+r.issues[0].type:'독립 원본과 명단 일치');}
function currentReady(){return !dirty&&E.canSave(rounds.at(-1),state);}
function render(){
  const r=check(),snapshot=rounds.at(-1),ready=currentReady();
  const pendingEvents=state.scenario==='late_duplicate'&&state.cursor<state.events.length;
  $('metrics').innerHTML=(releaseMode?[['검사 법인',state.scope.length,'곳'],['변경 예약',r.changes.length,'건'],['범위 밖 변경',r.disallowed.length,'건']]:[['딜러 원본',r.total===null?'—':state.dealer.length,'건'],['CRM 후보',state.baseline.length,'건'],['불일치 예약',r.total===null?'—':r.issues.length,'건']]).map(([label,n,unit])=>'<div class="metric"><strong>'+n+'<small>'+(n==='—'?'':unit)+'</small></strong><span>'+label+'</span></div>').join('');
  $('stamp').textContent='기준 12.07 08:00 UTC / '+snapshot.number+'회 검사'+(dirty?' / 수정 후 미검사':'');
  $('scopeCount').textContent=state.scope.length+'개 법인';
  $('countries').innerHTML=state.scope.map(s=>'<button class="entry" data-market="'+esc(s.market)+'" aria-pressed="'+(selected===s.market)+'"><b>'+country[s.market]+' <span class="customer-code">'+s.dealer+' / UTC+'+(s.market==='JP'?'9':'7')+'</span></b><span class="badge '+(s.dealer_extract==='complete'?'pass':'hold')+'">'+(s.dealer_extract==='complete'?'추출 완료':'부분 추출')+'</span><small>시승 12.08 / '+(releaseMode?s.market==='JP'?'변경 허용 법인':'변경 금지 법인':'예약별 안내 명단')+'</small></button>').join('');
  $('criteriaTitle').textContent=releaseMode?'변경 허용 기준':'명단 확정 기준';
  $('criteria').innerHTML=(releaseMode?[['일본','원본에 맞는 수정'],['인도네시아','변경 없음'],['독립 원본 대조','두 법인 모두 검사']]:[['대조 키','법인 / 딜러 / 예약'],['동일 고객','예약 시간까지 대조'],['불완전한 원본','확정 보류']]).map(([a,b])=>'<div class="rule"><span>'+a+'</span><strong>'+b+'</strong></div>').join('');
  $('sourceNote').textContent=releaseMode?'선택한 법인만 보더라도 판정은 모든 법인을 포함합니다. 현행과 변경안은 동일 입력의 가상 출력입니다.':'딜러 원본은 CRM 수신 이벤트와 별도로 준비한 유효 예약 명단입니다.';
  $('chartTitle').textContent=releaseMode?'법인별 변경 예약':'예약 대조 결과';
  if(releaseMode){$('chart').innerHTML=state.scope.map(s=>{const n=r.changes.filter(c=>c.market===s.market).length;return '<div class="bar-group"><div><span>'+country[s.market]+'</span><b>'+n+'건</b></div><div class="bar-track"><i style="width:'+n/Math.max(1,r.changes.length)*100+'%;background:'+(s.market==='JP'?'#0176d3':'#9b491b')+'"></i></div><small>'+(s.market==='JP'?'허용 범위':'변경 시 보류')+'</small></div>';}).join('');}
  else {const percent=r.total?100*r.matching/r.total:0;$('chart').innerHTML='<div class="donut" role="img" aria-label="예약 '+(r.total??'미확인')+'건 중 일치 '+(r.matching??'미확인')+'건" style="background:conic-gradient('+(dirty?'#7d91a4':'#288468')+' 0% '+percent+'%,#0176d3 '+percent+'% 100%)"><div><strong>'+(r.matching??'—')+'</strong><span>일치 예약 / 건</span></div></div><p class="chart-caption">'+(r.total===null?'부분 추출 / 집계 보류':'전체 '+r.total+'건 중 불일치 '+r.issues.length+'건')+'</p>';}
  $('basis').textContent='가상 입력 / 예약 키 기준'+(dirty?' / 재검사 전':' / 현재 회차');
  $('outcome').textContent=dirty?'재검사 대기':r.verdict;$('verdict').className='verdict'+(ready?' pass':'');
  $('reasonTitle').textContent=dirty?'입력 변경 / 이전 판정 사용 불가':reason(r);
  $('explain').textContent=saved&&ready?'확정 결과를 JSON으로 저장했습니다.':ready?(releaseMode?'검사 통과 / 실제 배포 없음':'안내 명단 확정 가능 / 실제 안내 없음'):r.errors.length?r.errors.join(', '):'오류 수정 후 전체 범위를 다시 검사하세요.';
  $('fix').textContent=pendingEvents?'다음 이벤트 처리 ('+(state.cursor+1)+'/4)':state.scenario==='partial'&&r.errors.length?'완전한 원본 다시 받기':releaseMode?'변경안 원본 기준 수정':'CRM 명단 원본 기준 수정';
  $('fix').disabled=!pendingEvents&&!r.errors.length&&!r.issues.length&&(!releaseMode||!r.disallowed.length);
  $('review').disabled=!dirty||pendingEvents;
  $('save').disabled=!ready;$('save').textContent=releaseMode?'검사 결과 저장':'확정 명단 저장';
  const next=!$('fix').disabled?'fix':!$('review').disabled?'review':'save';
  ['fix','review','save'].forEach(id=>$(id).classList.toggle('primary',id===next));
  $('nextAction').textContent='다음 조치: '+$(next).textContent;
  $('detailTitle').textContent=country[selected]+' / '+(releaseMode?'현행과 변경안':'유효 예약 대조');
  $('workStatus').textContent=dirty?'수정 후 미검사':'검사 완료';$('workStatus').className=dirty?'unverified':'';
  if(releaseMode){const keys=[...new Set([...state.baseline,...state.candidate].filter(x=>x.market===selected).map(E.key))];$('tableArea').innerHTML=table(['예약','현행 v1','변경안 v2','차이'],keys.map(k=>{const a=state.baseline.find(r=>E.key(r)===k),b=state.candidate.find(r=>E.key(r)===k),d=r.changes.find(c=>c.key===k);return [(a||b).reservation_id,clock(a),clock(b),d?.type||'변경 없음'];}));}
  else $('tableArea').innerHTML=r.total===null?'<div class="issue-proof"><h3>완전한 명단을 확인할 수 없습니다</h3><p>빈 원본을 취소된 예약 0건으로 해석하지 않습니다. 기준 시각과 추출 완료 여부를 확인한 뒤 다시 대조하세요.</p></div>':reconcileTable(state.dealer,state.baseline,selected);
  const relevant=r.issues.filter(i=>i.market===selected);
  $('finding').innerHTML='<small>판단 근거 / '+country[selected]+'</small><h3>'+(r.errors.length?'입력 확인 필요':releaseMode&&r.disallowed.some(c=>c.market===selected)?'허용하지 않은 법인에 변경 발생':relevant.length?relevant.map(i=>esc((i.before||i.after).reservation_id+' '+i.type)).join(', '):'원본과 일치')+'</h3><p>'+(r.errors.length?esc(r.errors.join(', ')):releaseMode?'현행과 변경안이 같아도 독립 딜러 원본과 다르면 배포를 보류합니다.':'고객 수가 같아도 예약 ID와 시간이 다르면 안내를 보류합니다.')+'</p>';
  $('sourceTitle').textContent=releaseMode?'독립 딜러 원본 대조':'수신 이벤트 처리';
  $('sourceData').innerHTML=releaseMode?'<p class="small-note">'+country[selected]+' / 변경안과 별도로 준비한 유효 예약</p>'+reconcileTable(state.dealer,state.candidate,selected):state.events.length?'<p class="small-note">예약별 순번 적용 / 최근 5건, 전체 기록은 이력 저장</p>'+table(['이벤트','예약','처리 결과'],state.eventLog.slice(-5).map(e=>[e.id,e.reservation,e.status])):'<div class="issue-proof"><h3>독립 스냅샷 대조 사례</h3><p>이 사례에는 수신 이벤트가 없습니다. 명단 차이만으로 취소 이벤트가 유실됐다고 단정하지 않습니다.</p></div>';
  $('replay').hidden=state.scenario!=='late_duplicate'||pendingEvents;
  const old=$('roundSelect').value;
  $('roundSelect').innerHTML=rounds.slice().reverse().map(h=>'<option value="'+h.number+'">'+h.number+'회 / '+names[h.scenario]+' / '+h.verdict+'</option>').join('');
  if(tab==='historyTab'&&old)$('roundSelect').value=old;
  history();
}
function history(){const h=rounds.find(r=>r.number===Number($('roundSelect').value));if(!h)return;
  const issues=h.issues.map(i=>i.key+' '+i.type);
  if(releaseMode)issues.push(...h.disallowed.map(i=>i.key+' 허용 범위 밖 변경'));
  $('history').innerHTML='<div class="history-summary"><span class="badge '+(['통과','배포 가능'].includes(h.verdict)?'pass':'hold')+'">'+h.verdict+'</span><span>'+h.number+'회 / 당시 입력 보존</span></div><div class="history-proof"><small>'+esc(names[h.scenario])+'</small><p>'+esc([...h.errors,...issues].join(', ')||'모든 기준 충족')+'</p></div>'+table(['범위','원본','검사 후보'],h.source.scope.map(s=>[country[s.market],h.source.dealer.filter(r=>r.market===s.market).map(r=>r.reservation_id+' '+clock(r)).join(', ')||'없음',(releaseMode?h.source.candidate:h.source.baseline).filter(r=>r.market===s.market).map(r=>r.reservation_id+' '+clock(r)).join(', ')||'없음']))+'<p class="small-note">과거 회차는 현재 입력을 승인하지 않습니다. 전체 이력 저장에 각 회차 원본과 판정이 포함됩니다.</p>';
}
function changed(){dirty=true;saved=null;render();}
function download(value,name){const url=URL.createObjectURL(new Blob([JSON.stringify(value,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
$('scenario').innerHTML=Object.entries(names).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('');
$('scenario').onchange=()=>load($('scenario').value);
$('countries').onclick=e=>{const b=e.target.closest('[data-market]');if(b){selected=b.dataset.market;render();}};
$('fix').onclick=()=>{
  if(state.scenario==='late_duplicate'&&state.cursor<state.events.length){E.nextEvent(state);showTab('sourceTab');}
  else if(state.scenario==='partial'&&state.scope[0].dealer_extract!=='complete'){
    state.dealer=structuredClone(ReservationFixtures.dealer_snapshot.filter(r=>r.scenario==='missing_cancel')).map(r=>({...r,scenario:'partial'}));state.scope[0].dealer_extract='complete';
  } else if(releaseMode)state.candidate=structuredClone(state.dealer);
  else state.baseline=structuredClone(state.dealer);
  changed();
};
$('review').onclick=()=>{if(state.scenario==='late_duplicate'&&state.cursor<state.events.length)return;inspect();};
$('replay').onclick=()=>{E.applyEvent(state,state.events.at(-1));changed();};
$('save').onclick=()=>{if(!currentReady())return;saved=saved||{id:(releaseMode?'RELEASE':'ROSTER')+'-'+rounds.at(-1).number,simulation:true,ruleVersion:'20261208-v1',assessment:structuredClone(rounds.at(-1)),reservations:structuredClone(releaseMode?state.candidate:state.baseline)};download(saved,releaseMode?'가상-배포검사결과.json':'가상-확정시승명단.json');render();};
$('exportHistory').onclick=()=>download({simulation:true,rounds},'가상-검사이력.json');
$('roundSelect').onchange=history;
for(const id of ['compareTab','sourceTab','historyTab'])$(id).onclick=()=>showTab(id);
document.querySelector('.tabs').onkeydown=e=>{if(!['ArrowLeft','ArrowRight'].includes(e.key))return;const ids=['compareTab','sourceTab','historyTab'];showTab(ids[(ids.indexOf(tab)+(e.key==='ArrowRight'?1:2))%3]);$(tab).focus();e.preventDefault();};
if(releaseMode){$('compareTab').textContent='변경 내역';$('sourceTab').textContent='원본 대조';}
load(Object.keys(names)[0]);
