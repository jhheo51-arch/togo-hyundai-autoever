const el = id => document.getElementById(id);
const {fixture,validate,bodyFor,scenarios} = MCReview;
const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const text = value => escapeHtml(value);
const rounds = [];
const expirations = [];
let currentExpiry='';
const initialCase=new URLSearchParams(location.search).get('case');
let state=fixture(Object.hasOwn(scenarios,initialCase)?initialCase:'stale'), selected='S-101', dirty=false, ticks=0;
const clock=()=>String(12+Math.floor(ticks/60)).padStart(2,'0')+':'+String(ticks%60).padStart(2,'0');
const countText = value => value === null ? '—' : value;
function inspect() {
  rounds.push(structuredClone({...validate(state),number:rounds.length+1,time:clock(),
    scenario:state.scenario,scenarioName:scenarios[state.scenario],source:state,signature:MCReview.signature(state)}));
  dirty=false;
}
function badge(label) {
  return '<span class="badge '+(['발송 보류','검증 불가'].includes(label)?'hold':['검증 통과','일치'].includes(label)?'pass':'')+'">'+text(label)+'</span>';
}
function rowsTable(rows) {
  return '<table class="source-log"><thead><tr><th>원본 행</th><th>구독자 키</th><th>견적</th><th>옵션</th></tr></thead><tbody>'+rows.map(r=>
    '<tr><td>'+text(r.row)+'</td><td>'+text(r.key)+'</td><td>'+text(r.v)+'판</td><td>'+text(r.option)+'</td></tr>').join('')+'</tbody></table>';
}
function issueEvidence(record,result) {
  if(result.extractionFailed) return '<div class="issue-proof"><h3>MC 명단을 확인할 수 없습니다</h3><p>추출 응답 시간 초과. 대상 인원과 명단 차이를 계산하지 않습니다.</p><dl><dt>추출 상태</dt><dd>실패</dd><dt>대상 데이터</dt><dd>미수신 (0명이 아님)</dd></dl><p>MC 명단을 다시 추출한 뒤 재검증하세요.</p></div>';
  if(record.targets?.length>1) return '<div class="issue-proof"><h3>같은 구독자 키에 '+record.targets.length+'개 행</h3><p>한 고객의 개인화 입력이 여러 개입니다. 원본의 중복을 정리해야 합니다.</p>'+rowsTable(record.targets)+'<p>두 행 중 어느 것도 확정 입력으로 선택하지 않았습니다.</p></div>';
  if(!record.known) return '<div class="issue-proof"><h3>CRM에 대응 고객이 없습니다</h3><p>MC에만 있는 '+text(record.key)+'가 발송 대상으로 포함됐습니다.</p>'+rowsTable(record.targets||[])+'<p>CRM 동의와 견적을 확인할 수 없어 발송을 보류합니다.</p></div>';
  return null;
}
function renderHistory() {
  el('roundSelect').innerHTML=rounds.slice().reverse().map(r=>'<option value="'+r.number+'">'+r.number+'회 / '+text(r.scenarioName)+' / '+r.verdict+(expirations.some(e=>e.round===r.number)?' (만료)':'')+'</option>').join('');
  selectHistoryRound();
}
function selectHistoryRound() {
  const round=rounds.find(r=>r.number===Number(el('roundSelect').value));
  el('historyRecord').innerHTML=round.records.map(r=>'<option value="'+text(r.key)+'">'+text(r.customer.name)+' / '+text(r.key)+'</option>').join('');
  el('historyRecord').value=(round.records.find(r=>r.errors.length)||round.records[0])?.key || '';
  renderSelectedRound();
}
function renderSelectedRound() {
  const round=rounds.find(r=>r.number===Number(el('roundSelect').value));
  const r=round.records.find(r=>r.key===el('historyRecord').value);
  if(!r) {el('history').innerHTML='<p class="empty">저장된 대상자가 없습니다.</p>';return;}
  const issue=issueEvidence(r,round);
  el('history').innerHTML='<div class="history-summary">'+badge(round.verdict)+'<span>'+round.time+' / '+(round.metrics[4]===null?'보류 인원 미확인':'보류 '+round.metrics[4]+'명')+'</span></div>'+
    (issue || '<div class="history-proof"><small>당시 CRM '+(r.q? r.q.v+'판':'견적 없음')+'</small><p>'+text(r.expectedSubject||'발송 대상 아님')+'</p><p>'+text(r.expectedBody||r.excluded.join(', '))+'</p></div>'+
    '<div class="history-proof"><small>당시 MC 입력 '+(r.target?r.target.v+'판':'없음')+' / 이메일 '+(r.email?r.email.v+'판':'없음')+'</small><p>'+text(r.email?.subject||'제목 없음')+'</p><p>'+text(r.email?.body||'본문 없음')+'</p></div>')+
    (expirations.some(e=>e.round===round.number)?'<p class="history-reason">현재 승인 무효: '+text(expirations.find(e=>e.round===round.number).reason)+'</p>':'')+'<p class="history-reason">'+text(r.errors.join(', ')||r.excluded.join(', ')||'제목과 본문 및 대상 일치')+'</p>';
}
function renderDistribution(snapshot) {
  const total=snapshot.records.length, held=snapshot.metrics[4];
  const excluded=snapshot.extractionFailed?null:snapshot.records.filter(r=>r.label==='정상 제외').length;
  const passed=snapshot.extractionFailed?null:total-held-excluded;
  const start=total?held/total*100:0,end=total?(held+passed)/total*100:0;
  el('donut').style.background=snapshot.extractionFailed?'#dbe2e9':`conic-gradient(#0176d3 0% ${start}%, #288468 ${start}% ${end}%, #dbe2e9 ${end}% 100%)`;
  el('donut').setAttribute('aria-label',snapshot.extractionFailed?'MC 명단 추출 실패, 인원 집계 불가':`대조 ${total}명 중 보류 ${held}명, 일치 ${passed}명, 정상 제외 ${excluded}명`);
  el('held').textContent=held===null?'—':held+'명';
  el('donutLabel').textContent=snapshot.extractionFailed?'집계 불가':'보류 고객';
  el('legend').innerHTML=[['보류',held,'hold'],['일치',passed,'pass'],['정상 제외',excluded,'excluded']].map(([label,value,tone])=>'<div><i class="'+tone+'"></i><span>'+label+'</span><b>'+countText(value)+(value===null?'':'명')+'</b></div>').join('');
  el('chartBasis').textContent=snapshot.extractionFailed?'MC 추출 실패 / 고객별 집계 불가':snapshot.number+'회 / '+total+'명 기준'+(dirty?' / 재검증 전':snapshot.unavailable?' / 검증 불가 포함':'');
}
function selectTab(history) {
  el('comparison').hidden=history;el('historyView').hidden=!history;
  for(const [id,on] of [['compareTab',!history],['historyTab',history]]) {el(id).setAttribute('aria-selected',String(on));el(id).tabIndex=on?0:-1;}
}
function guidance(result) {
  const active=result.records.find(r=>r.errors.length)||result.records.find(r=>r.key===selected&&r.expected)||result.records.find(r=>r.expected)||result.records[0];
  const errors=active?.errors||[];
  if(result.extractionFailed) return {active,next:'repair',reason:'MC 명단 추출 실패',note:'원본 미확인 / 발송 보류',repairLabel:'MC 명단 다시 추출'};
  if(active?.targets?.length>1) return {active,next:'repair',reason:'구독자 키 중복',note:active.key+' / '+active.targets.length+'행, 1명',repairLabel:'중복 원본 재추출'};
  if(active&&!active.known&&active.included) return {active,next:'repair',reason:'MC에만 있는 고객',note:active.key+' / CRM 대응 없음',repairLabel:'미등록 대상 제외'};
  if(active?.known&&!active.expected&&active.included) return {active,next:'repair',reason:'수신 동의 철회 / 이전 통과 만료',note:'CRM 미동의 / MC에 대상 잔존',repairLabel:'철회 고객 대상 제외'};
  const note=active ? active.customer.name+' / CRM '+(active.q?.v??'—')+'판, 이메일 '+(active.email?.v??'—')+'판' : '대상 없음';
  if(active?.inputMismatch) return {active,next:'sync',reason:'이전 견적 사용',note};
  if(errors.some(e=>e.includes('이메일')&& !e.includes('발송 불가'))) return {active,next:'generate',reason:errors.find(e=>e.includes('이메일')),note};
  return {active,next:dirty?'review':null,reason:dirty?'수정 후 미검증':errors[0]||'대상자와 콘텐츠 검증 완료',note};
}
let currentGuide;
function renderOperations(result) {
  const guide=guidance(result);currentGuide=guide;
  const pending=dirty||!MCReview.approvalCurrent(rounds.at(-1),state);
  const canChange=!pending;
  el('sourceChanges').hidden=!canChange;
  el('restoreConsent').hidden=result.verdict!=='대상 없음'||dirty;
  el('expiryNote').textContent='';
  el('outcome').textContent=result.unavailable?'검증 불가':dirty?'발송 보류':result.verdict;
  el('verdict').className='verdict'+(!pending?' pass':'');
  el('reasonTitle').textContent=(pending?'보류 사유: ':'')+guide.reason;
  el('explain').textContent=pending?guide.note:'가상 검증 완료 / 실제 발송 없음';
  el('workStatus').textContent=dirty?'수정 후 미검증':'현재 작업본';el('workStatus').className=dirty?'unverified':'';
  const onCustomer=selected===guide.active?.key;
  const actionable=pending && Boolean(guide.next);
  el('actions').hidden=!actionable||!onCustomer;
  el('contextAction').hidden=actionable&&onCustomer;
  const repairMode=guide.next==='repair'||!state.customers[0].consent;
  el('repair').hidden=!repairMode;el('sync').hidden=repairMode;el('generate').hidden=repairMode;
  el('repair').textContent=guide.repairLabel||({unknown:'미등록 대상 제외',duplicate:'중복 원본 재추출',extraction:'MC 명단 다시 추출'}[state.scenario]||'원본 복구');
  const labels={sync:'MC 입력 갱신',generate:'이메일 재생성',review:'재검증 실행',repair:el('repair').textContent};
  el('nextAction').textContent=actionable?(onCustomer?'다음 조치: '+labels[guide.next]:'오류가 있는 대상을 확인하세요.'):'다음 조치: 검증 이력 확인';
  for(const id of ['sync','generate','repair','review']) {
    el(id).classList.toggle('primary',id===guide.next);
    if(id===guide.next)el(id).setAttribute('aria-current','step');else el(id).removeAttribute('aria-current');
  }
  el('sync').disabled=!guide.active?.inputMismatch;
  const r=guide.active;
  el('generate').disabled=!r?.target||result.extractionFailed||(!r.errors.some(e=>e.includes('이메일'))&&!r.inputMismatch)||
    (r.email?.body===bodyFor(r.target)&&r.email?.subject===state.campaign.subject&&r.email?.v===r.target.v);
  el('repair').disabled=guide.next!=='repair';el('review').disabled=!dirty;
  el('contextAction').textContent=actionable?'오류 대상 보기':'검증 이력 확인';
  el('contextAction').onclick=()=>{
    if(actionable){el('filter').value='전체';selected=guide.active.key;selectTab(false);render();focusNextAction();}
    else {el('roundSelect').value=String(rounds.at(-1).number);selectHistoryRound();selectTab(true);el('roundSelect').focus({preventScroll:true});}
  };
}
function focusNextAction() { (el('actions').hidden?el('contextAction'):el('actions').querySelector('.primary:not([hidden])'))?.focus({preventScroll:true}); }
function highlight(body,option) {return option?text(body).replace(text(option),'<mark>'+text(option)+'</mark>'):text(body);}
function renderDetail(record,result) {
  el('draft').hidden=true;
  if(!record){el('detailTitle').textContent='선택 결과 없음';el('identity').textContent='';el('eligibility').innerHTML='<p class="empty">선택된 고객이 없습니다.</p>';el('evidence').innerHTML='<p class="empty">이 필터에 해당하는 대상자가 없습니다.</p>';return;}
  const c=record.customer;
  el('detailTitle').textContent=c.name+' / 검증 근거';
  el('identity').textContent=currentExpiry ? currentExpiry+' / '+c.id : c.id+' / '+record.key+(record.q?' / '+record.q.quote:'');
  el('eligibility').innerHTML=[['방문 상태',record.known?(c.visited?'방문 완료':'방문 미완료'):'미확인'],['이메일 수신',record.known?(c.consent?'동의':'미동의'):'미확인'],['CRM 선정 결과',record.expected?'대상 포함':'대상 제외']].map(([label,value])=>'<div class="rule"><span>'+label+'</span><strong>'+value+'</strong></div>').join('');
  const issue=issueEvidence(record,result);
  if(issue){el('evidence').innerHTML=issue;return;}
  if(!record.expected){el('evidence').innerHTML='<div class="proof"><b>'+text(record.label)+'</b><p>'+text(record.excluded.join(', '))+'</p></div>';return;}
  const email=record.email, matched=!record.errors.length;
  const tone=matched?(dirty?'unverified-body':'matched'):'';
  el('evidence').innerHTML='<div class="compare"><div class="proof"><small>CRM 기준 / 견적 '+record.q.v+'판</small><b class="email-subject">'+text(record.expectedSubject)+'</b><p>'+highlight(record.expectedBody,record.q.option)+'</p></div>'+
    '<div class="proof email '+tone+'"><small>이메일 / 견적 '+(email?.v??'—')+'판</small><b class="email-subject '+(record.subjectMismatch?'subject-error':'')+'">'+text(email?.subject||'제목 없음')+'</b><p>'+highlight(email?.body||'본문 없음',email?.v===2?'열선 패키지':record.q.option)+'</p></div></div>'+
    (state.scenario==='stale'?'<section class="source-section"><h3>견적 수신 이력</h3><table class="source-log"><thead><tr><th>견적</th><th>변경 시각</th><th>CRM 수신</th><th>CRM 적용</th></tr></thead><tbody>'+[record.q,...state.events.filter(e=>e.id===c.id&&e.v<record.q.v).slice(-1)].map(e=>'<tr><th>'+e.v+'판</th><td>'+e.changed+'</td><td>'+e.received+'</td><td>'+(e.v===record.q.v?'최신 유지':'미적용')+'</td></tr>').join('')+'</tbody></table><p>늦게 도착한 2판은 최신 견적을 덮어쓰지 않습니다.</p></section>':
    '<section class="source-section"><h3>검증 사유</h3><p class="issue-reasons">'+text(record.errors.join(', ')||(dirty?'수정 완료, 재검증 필요':'제목과 본문 및 대상 일치'))+'</p><p>제목과 본문을 각각 CRM 기준 콘텐츠와 대조합니다.</p></section>');
  el('draft').hidden=false;
  el('draft').innerHTML='<p>MC 개인화 입력 <strong>'+text(record.target?record.target.v+'판 / '+record.target.option:'대상 없음')+'</strong></p><p>이메일 생성 '+text(email?.generated||'미확인')+' / '+(dirty?'수정 후 재검증 필요':record.errors.length?'오류 수정 필요':'최신 콘텐츠 검증 완료')+'</p>';
}
function render() {
  const snapshot=rounds.at(-1),result=validate(state);
  el('stamp').textContent='최근 검증 '+snapshot.number+'회 / '+snapshot.time+' 도쿄'+(dirty?' / 작업본 재검증 필요':'');
  renderDistribution(snapshot);
  el('metrics').innerHTML=[['CRM 예상 대상',snapshot.metrics[0]],['MC 대상 / '+(snapshot.rawRows===null?'추출 실패':snapshot.rawRows+'행'),snapshot.metrics[1]],['대상자 불일치',snapshot.metrics[2]]].map(([label,value])=>'<div class="metric"><strong>'+countText(value)+'<small>'+(value===null?'':'명')+'</small></strong><span>'+label+'</span></div>').join('');
  const filter=el('filter').value;
  const visible=snapshot.records.filter(r=>filter==='전체'||(filter==='발송 보류'?r.errors.length:filter==='검증 불가'?r.unavailable:filter==='문구 불일치'?r.mismatch:r.label==='정상 제외'));
  if(!visible.some(r=>r.key===selected))selected=(visible.find(r=>r.errors.length)||visible[0])?.key;
  el('audienceCount').textContent='대조 '+snapshot.records.length+'명';
  document.querySelector('.audience').classList.toggle('many-records',snapshot.records.length>2);
  el('roster').innerHTML=visible.map(r=>'<button class="entry" data-key="'+text(r.key)+'" data-id="'+text(r.customer.id)+'" aria-pressed="'+(selected===r.key)+'"><b>'+text(r.customer.name)+' <span class="customer-code">'+text(r.known?r.customer.id:r.key)+'</span></b><small>CRM '+(r.expected?'포함':'제외')+' / MC '+(r.included===null?'미확인':r.included?'포함':'제외')+'</small>'+badge(r.label)+'</button>').join('')||'<p class="empty">해당 결과가 없습니다.</p>';
  renderOperations(result);
  renderDetail(result.records.find(r=>r.key===selected),result);
  const record=result.records.find(r=>r.key===selected);el('metadataDemo').hidden=!record?.expected||record.targets?.length!==1||!state.emails[selected];el('metadataDemo').disabled=!record?.q||record.target?.v===record.q.v&&state.emails[selected]?.v===record.q.v;
}
function changed() {ticks++;dirty=true;selectTab(false);render();focusNextAction();}
el('scenario').innerHTML=Object.entries(scenarios).map(([value,label])=>'<option value="'+value+'">'+label+'</option>').join('');
el('scenario').value=state.scenario;
el('scenario').onchange=()=>{state=fixture(el('scenario').value);currentExpiry='';ticks++;el('filter').value='전체';selected=(validate(state).records.find(r=>r.errors.length)||validate(state).records[0]).key;inspect();renderHistory();selectTab(false);render();};
el('roster').onclick=event=>{const button=event.target.closest('button[data-key]');if(button){selected=button.dataset.key;selectTab(false);render();el('detailTitle').tabIndex=-1;el('detailTitle').focus({preventScroll:true});}};
el('filter').onchange=render;
el('compareTab').onclick=()=>selectTab(false);el('historyTab').onclick=()=>selectTab(true);
document.querySelector('.tabs').onkeydown=event=>{if(['ArrowLeft','ArrowRight'].includes(event.key)){const history=el('historyTab').getAttribute('aria-selected')!=='true';selectTab(history);el(history?'historyTab':'compareTab').focus();event.preventDefault();}};
el('roundSelect').onchange=selectHistoryRound;el('historyRecord').onchange=renderSelectedRound;
el('sync').onclick=()=>{const r=validate(state).records.find(r=>r.key===selected);if(!r?.target||!r.q)return;Object.assign(state.targets.find(t=>t.key===selected),{quote:r.q.quote,v:r.q.v,model:r.q.model,option:r.q.option});changed();};
el('generate').onclick=()=>{const r=validate(state).records.find(r=>r.key===selected);if(!r?.target)return;state.emails[selected]={subject:state.campaign.subject,template:1,v:r.target.v,body:bodyFor(r.target),generated:clock()};changed();};
el('repair').onclick=()=>{
  const result=validate(state),r=currentGuide.active;
  if(result.extractionFailed){state.targets=fixture('healthy').targets;state.extraction={status:'complete',batch:'MC-RETRY-'+(ticks+1),error:null};}
  else if(r.targets?.length>1){state.targets=state.targets.filter(t=>t.key!==r.key).concat(fixture('healthy').targets.filter(t=>t.key===r.key));}
  else if(!r.known||!r.expected){state.targets=state.targets.filter(t=>t.key!==r.key);delete state.emails[r.key];}
  else return;
  selected=validate(state).records.find(r=>r.expected)?.key;changed();
};
el('review').onclick=()=>{ticks++;inspect();renderHistory();selectTab(false);render();focusNextAction();};
el('download').onclick=()=>{const url=URL.createObjectURL(new Blob([JSON.stringify({rounds,expirations},null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='MC-검증이력.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
function sourceChanged(reason,mutate) {
  const previous=rounds.at(-1);
  const wasValid=MCReview.approvalCurrent(previous,state);
  mutate();ticks++;currentExpiry=reason;
  if(wasValid&&!MCReview.approvalCurrent(previous,state))expirations.push({round:previous.number,reason,time:clock()});
  inspect();renderHistory();selectTab(false);render();focusNextAction();
}
el('withdrawConsent').onclick=()=>sourceChanged('수신 동의 철회로 이전 통과 무효',()=>{state.customers[0].consent=false;});
el('newQuote').onclick=()=>sourceChanged('CRM 견적 변경으로 이전 통과 무효',()=>{
  const q=validate(state).records.find(r=>r.key==='S-101').q;
  state.events.push({...q,v:q.v+1,option:q.option==='프리미엄 오디오'?'파노라마 루프':'프리미엄 오디오',changed:clock(),received:clock()});
});
el('restoreConsent').onclick=()=>{
  state.customers[0].consent=true;
  if(!state.targets.some(t=>t.key==='S-101'))state.targets.push(fixture('healthy').targets[0]);
  selected='S-101';changed();
};
const metadataDemo=document.createElement('button');metadataDemo.id='metadataDemo';metadataDemo.textContent='견적 버전만 맞추기 (반례)';el('comparison').append(metadataDemo);
metadataDemo.onclick=()=>{const record=validate(state).records.find(r=>r.key===selected);if(!record?.q||record.targets?.length!==1||!state.emails[selected])return;record.target.v=record.q.v;state.emails[selected].v=record.q.v;changed();};
inspect();renderHistory();render();
