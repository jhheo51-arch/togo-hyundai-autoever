'use strict';
(() => {
 const $=id=>document.getElementById(id), esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const names={stale:'이전 견적',healthy:'정상 데이터',unknown:'MC에만 있는 고객',duplicate:'구독자 키 중복',subject:'잘못된 이메일 제목',extraction:'MC 추출 실패',missing:'이메일 본문 누락'};
 let data,selected='S-101',busy=false,message='',historyOpen=false;
 const badge=(v)=>'<span class="badge '+(['발송 보류','검증 불가','승인 거절'].includes(v)?'hold':['검증 통과','일치','승인'].includes(v)?'pass':'')+'">'+esc(v)+'</span>';
 const count=v=>v==null?'—':v;
 const highlight=(text,option)=>option?esc(text).replace(esc(option),'<mark>'+esc(option)+'</mark>'):esc(text);
 async function run(action,extra={}){
  if(busy)return;busy=true;document.querySelector('.app-shell').inert=true;document.body.setAttribute('aria-busy','true');
  try{
   data=await window.sfInvoke(action,{runId:data?.runId,key:selected,fingerprint:data?.evaluation?.fingerprint,...extra});message=data.message||'';
   if(action==='createDemo')selected=(data.evaluation?.records.find(r=>r.errors.length)||data.evaluation?.records[0])?.key;
   if(data.runId){const url=new URL(location.href);url.searchParams.set('run',data.runId);history.replaceState(null,'',url);}
   render();
  }catch(error){$('outcome').textContent='요청 실패';$('reasonTitle').textContent=error.message;}
  finally{busy=false;document.querySelector('.app-shell').inert=false;document.body.setAttribute('aria-busy','false');}
 }
 function tab(on){historyOpen=on;$('comparison').hidden=on;$('historyView').hidden=!on;for(const [id,v] of [['compareTab',!on],['historyTab',on]]){$(id).setAttribute('aria-selected',String(v));$(id).tabIndex=v?0:-1;}}
 function detail(r){
  $('draft').hidden=true;$('metadata').hidden=true;
  if(!r){$('detailTitle').textContent='선택 결과 없음';$('identity').textContent='';$('evidence').innerHTML='<p class="empty">해당 대상자가 없습니다.</p>';$('eligibility').innerHTML='';return;}
  $('detailTitle').textContent=r.customer.name+' / 검증 근거';$('identity').textContent=r.key+' / 실제 CRM '+(r.q?.quote||'견적 없음');
  $('eligibility').innerHTML=[['방문 상태',r.known?(r.customer.visited?'방문 완료':'방문 미완료'):'미확인'],['이메일 수신',r.known?(r.customer.consent?'동의':'미동의'):'미확인'],['CRM 선정 결과',r.expected?'대상 포함':'대상 제외']].map(([a,b])=>'<div class="rule"><span>'+a+'</span><strong>'+b+'</strong></div>').join('');
  if(data.evaluation.extractionFailed||!r.known||r.targets.length>1){
   $('evidence').innerHTML='<div class="issue-proof"><h3>'+esc(r.errors[0]||'원본 확인 필요')+'</h3><p>'+esc(r.errors.join(', '))+'</p><p>MC 입력은 가상 자료입니다. 확인되지 않은 행을 정상 0건으로 취급하지 않습니다.</p>'+r.targets.map(t=>'<p>'+esc(t.row+' / '+t.key+' / '+t.v+'판 / '+t.option)+'</p>').join('')+'</div>';return;
  }
  if(!r.expected){$('evidence').innerHTML='<div class="proof"><b>'+esc(r.label)+'</b><p>'+esc(r.excluded.join(', '))+'</p><p>'+esc(r.errors.join(', '))+'</p></div>';return;}
  $('evidence').innerHTML='<div class="compare"><div class="proof"><small>실제 CRM / 견적 '+esc(r.q?.v)+'판</small><b class="email-subject">'+esc(r.expectedSubject)+'</b><p>'+highlight(r.expectedBody,r.q?.option)+'</p></div><div class="proof email '+(r.errors.length?'':'matched')+'"><small>가상 이메일 / 견적 '+esc(r.email?.v??'—')+'판</small><b class="email-subject">'+esc(r.email?.subject||'제목 없음')+'</b><p>'+highlight(r.email?.body||'본문 없음',r.email?.body?.includes('열선 패키지')?'열선 패키지':r.q?.option)+'</p></div></div><section class="source-section"><h3>서버 판단 근거</h3><p class="issue-reasons">'+esc(r.errors.join(', ')||'대상, 제목과 본문 일치')+'</p><p>CRM 최신 견적은 '+esc(r.q?.v)+'판입니다. 이전 견적 레코드는 보존합니다.</p></section>';
  $('draft').hidden=false;$('draft').innerHTML='<p>가상 MC 입력 <strong>'+esc(r.target?r.target.v+'판 / '+r.target.option:'없음')+'</strong></p><p>CRM 견적과 수신 동의는 Salesforce에서 직접 조회합니다.</p>';
  $('metadata').hidden=!r.target||!r.q||!r.expected;$('metadata').disabled=!data.canOperate;
 }
 function render(){
  if(!data||data.empty){$('outcome').textContent='실습 데이터 없음';$('reasonTitle').textContent='새 실습을 눌러 실제 CRM 가상 레코드를 만드세요.';['actions','sourceChanges'].forEach(id=>$(id).hidden=true);$('metadata').hidden=true;$('newDemo').disabled=!data?.canOperate;return;}
  const e=data.evaluation,rows=e.records,held=e.metrics[4],excluded=rows.filter(r=>r.label==='정상 제외').length,passed=rows.filter(r=>r.label==='일치').length,total=rows.length;
  $('scenario').value=data.state.scenario;
  $('stamp').textContent=data.name+' / 입력 '+data.state.revision+'판 / '+(data.reviewCurrent?'서버 검사 완료':'이전 검사 만료');
  $('metrics').innerHTML=[['CRM 예상 대상',e.metrics[0]],['가상 MC 대상',e.metrics[1]],['대상자 불일치',e.metrics[2]]].map(([a,b])=>'<div class="metric"><strong>'+count(b)+'<small>'+(b==null?'':'명')+'</small></strong><span>'+a+'</span></div>').join('');
  const visible=rows.filter(r=>$('filter').value==='전체'||($('filter').value==='발송 보류'?r.errors.length:$('filter').value==='검증 불가'?r.unavailable:$('filter').value==='문구 불일치'?r.mismatch:r.label==='정상 제외'));
  if(!visible.some(r=>r.key===selected))selected=(visible.find(r=>r.errors.length)||visible[0])?.key;
  $('audienceCount').textContent='대조 '+total+'명';document.querySelector('.audience').classList.toggle('many-records',total>2);
  $('roster').innerHTML=visible.map(r=>'<button class="entry" data-key="'+esc(r.key)+'" aria-pressed="'+(r.key===selected)+'"><b>'+esc(r.customer.name)+' <span class="customer-code">'+esc(r.key)+'</span></b><small>CRM '+(r.expected?'포함':'제외')+' / MC '+(r.included===null?'미확인':r.included?'포함':'제외')+'</small>'+badge(r.label)+'</button>').join('')||'<p class="empty">해당 결과가 없습니다.</p>';
  const heldPct=total?held/total*100:0,passedPct=total?(held+passed)/total*100:0;
  $('donut').style.background=e.extractionFailed?'#dbe2e9':`conic-gradient(#0176d3 0% ${heldPct}%,#288468 ${heldPct}% ${passedPct}%,#dbe2e9 ${passedPct}% 100%)`;
  $('donut').setAttribute('aria-label',e.extractionFailed?'추출 실패, 집계 불가':`현재 대조 ${total}명, 보류 ${held}명, 일치 ${passed}명, 제외 ${excluded}명`);
  $('held').textContent=count(held)+(held==null?'':'명');$('donutLabel').textContent=e.extractionFailed?'집계 불가':'보류 고객';
  $('legend').innerHTML=[['보류',held,'hold'],['일치',e.extractionFailed?null:passed,'pass'],['정상 제외',e.extractionFailed?null:excluded,'excluded']].map(([label,n,c])=>'<div><i class="'+c+'"></i><span>'+label+'</span><b>'+count(n)+'</b></div>').join('');
  $('chartBasis').textContent=e.extractionFailed?'MC 원본 미수신 / 0명 아님':'현재 서버 입력 / '+total+'명 기준';
  const selectedRow=rows.find(r=>r.key===selected),active=selectedRow||rows.find(r=>r.errors.length);
  const repair=e.extractionFailed||active?.targets.length>1||active?.included&&!active?.expected||active?.expected&&!active?.included;
  const oldPass=data.latestReview?.Decision__c==='검증 통과';
  $('outcome').textContent=data.approvalId?'검수 승인 완료':!data.reviewCurrent&&oldPass?'이전 통과 무효':data.canApprove?'검증 통과':e.verdict==='검증 통과'?'재검증 필요':e.verdict;
  $('verdict').className='verdict'+(data.canApprove?' pass':'');
  $('reasonTitle').textContent=message||active?.errors[0]||(data.approvalId?'현재 입력의 검수 승인이 저장되었습니다.':'최신 CRM과 MC 입력을 확인했습니다.');
  $('explain').textContent='실제 발송 없음 / 승인도 서버에서 재검사';$('nextAction').textContent='';
  $('actions').hidden=false;
  $('contextAction').hidden=!(data.canApprove||oldPass&&!data.reviewCurrent);
  $('contextAction').textContent=data.approvalId?'승인 기록 다시 확인':data.canApprove?'검수 승인 저장':'이전 통과로 승인';$('contextAction').disabled=!data.canOperate;
  $('actions').classList.toggle('has-stale',oldPass&&!data.reviewCurrent);
  $('sync').hidden=repair||data.canApprove||!active?.expected||e.verdict==='검증 통과';$('generate').hidden=$('sync').hidden;
  $('sync').disabled=!data.canOperate||!active?.inputMismatch;$('generate').disabled=!data.canOperate||!active?.target;
  $('repair').hidden=!repair;$('repair').disabled=!data.canOperate;
  $('repair').textContent=e.extractionFailed?'가상 MC 원본 재추출':active?.targets.length>1?'중복 MC 원본 정리':active?.expected?'가상 MC 대상 복원':'제외 대상 MC에서 제거';
  $('review').hidden=data.canApprove;$('review').disabled=!data.canOperate;
  $('sourceChanges').hidden=!data.canApprove||!data.canOperate;
  $('restoreConsent').hidden=e.verdict!=='대상 없음'||data.state.customers.find(c=>c.key==='S-101')?.consent!==false||!data.canOperate;
  $('workStatus').textContent=data.reviewCurrent?'서버 검사 완료':'재검증 필요';$('expiryNote').textContent='';
  $('newDemo').disabled=!data.canOperate;
  for(const id of ['sync','generate','review','repair'])$(id).classList.toggle('primary',repair?id==='repair':active?.inputMismatch?id==='sync':active?.errors.some(x=>x.includes('이메일'))?id==='generate':id==='review');
  detail(selectedRow);
  const old=$('roundSelect').value;$('roundSelect').innerHTML=data.history.map(h=>'<option value="'+h.Id+'">'+esc(h.Name+' / '+h.Decision__c+' / '+h.Revision__c+'판')+'</option>').join('');
  if(historyOpen&&data.history.some(h=>h.Id===old))$('roundSelect').value=old;historyRound();
 }
 function historyRound(){
  const h=data?.history?.find(h=>h.Id===$('roundSelect').value);if(!h)return;
  const proof=JSON.parse(h.Payload__c),previous=$('historyRecord').value;
  $('historyRecord').innerHTML=proof.evaluation.records.map(r=>'<option value="'+esc(r.key)+'">'+esc(r.customer.name+' / '+r.key)+'</option>').join('');
  if(proof.evaluation.records.some(r=>r.key===previous))$('historyRecord').value=previous;historyRecord();
 }
 function historyRecord(){
  const h=data.history.find(h=>h.Id===$('roundSelect').value);if(!h)return;const proof=JSON.parse(h.Payload__c),r=proof.evaluation.records.find(r=>r.key===$('historyRecord').value);
  const expired=h.Kind__c==='Validation'&&h.Decision__c==='검증 통과'&&h.Fingerprint__c!==data.evaluation.fingerprint;
  $('history').innerHTML='<div class="history-summary">'+badge(h.Decision__c)+'<span>'+esc(new Date(h.CreatedDate).toLocaleTimeString('ko-KR'))+'</span></div>'+(r?'<div class="history-proof"><small>당시 실제 CRM '+esc(r.q?.v??'—')+'판 / 동의 '+(r.customer.consent?'있음':'없음')+'</small><p>'+esc(r.expectedSubject||r.excluded.join(', '))+'</p><p>'+esc(r.expectedBody||'발송 대상 아님')+'</p></div><div class="history-proof"><small>당시 가상 이메일 '+esc(r.email?.v??'—')+'판</small><p>'+esc(r.email?.subject||'제목 없음')+'</p><p>'+esc(r.email?.body||'본문 없음')+'</p></div><p class="history-reason">'+esc(r.errors.join(', ')||proof.detail||'검증 기준 충족')+'</p>':'')+(expired?'<p class="history-reason">현재 승인에 사용할 수 없는 과거 통과입니다.</p>':'')+'<p class="history-exclusion">최근 100개 조회 / 최초 원본과 판정은 서버에 보존</p>';
 }
 $('scenario').innerHTML=Object.entries(names).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('');
 $('newDemo').onclick=()=>{selected='S-101';$('filter').value='전체';tab(false);run('createDemo',{scenario:$('scenario').value});};
 $('reload').onclick=()=>run('read');$('filter').onchange=render;
 $('roster').onclick=event=>{const b=event.target.closest('[data-key]');if(b){selected=b.dataset.key;tab(false);render();}};
 for(const [id,action] of Object.entries({sync:'sync',generate:'generate',metadata:'metadata',repair:'repair',review:'review',withdrawConsent:'withdraw',newQuote:'newQuote',restoreConsent:'restore'}))$(id).onclick=()=>{if(id==='repair'){const r=data.evaluation.records.find(r=>r.key===selected&&r.errors.length)||data.evaluation.records.find(r=>r.errors.length);if(r)selected=r.key;}run(action);};
 $('contextAction').onclick=()=>run('approve',{reviewId:data.latestReview?.Id});
 $('compareTab').onclick=()=>tab(false);$('historyTab').onclick=()=>tab(true);
 document.querySelector('.tabs').onkeydown=event=>{if(['ArrowLeft','ArrowRight'].includes(event.key)){tab(!historyOpen);$(historyOpen?'historyTab':'compareTab').focus();event.preventDefault();}};
 $('roundSelect').onchange=historyRound;$('historyRecord').onchange=historyRecord;
 $('download').onclick=()=>{if(!data?.history)return;const u=URL.createObjectURL(new Blob([JSON.stringify({runId:data.runId,history:data.history},null,2)],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download='Salesforce-MC-검수이력.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);};
 run('read',{runId:new URLSearchParams(location.search).get('run')||undefined});
})();
