'use strict';
// The UI renders server results. No browser verdict authorizes a write.
(() => {
 const $=id=>document.getElementById(id), esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 let inboundId;
 const contactLink=r=>r?.Contact__c&&r.Contact__r?.TD_Demo__c?'<a href="'+esc(data.contactBaseUrl+'/lightning/r/Contact/'+r.Contact__c+'/view')+'" target="_blank" rel="noopener">'+esc(r.Contact__r.Name)+' / Contact</a>':'Contact 미연결';
 let data, selected='R1', plan, busy=false, tab='compareTab', message='Salesforce 예약을 조회하고 있습니다.';
 const at=r=>!r?'없음':!r.Scheduled__c?'시각 누락':!Number.isFinite(Date.parse(r.Scheduled__c))?'시각 오류':new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Tokyo',hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date(r.Scheduled__c));
 const badge=(text,bad)=>'<span class="badge '+(bad?'hold':'pass')+'">'+esc(text)+'</span>';
 const table=(heads,rows)=>'<table class="data-table"><thead><tr>'+heads.map(x=>'<th scope="col">'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(x=>'<tr>'+x.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
 async function run(action,payload={}) {
  if(busy)return;busy=true;renderBusy();
  try {
   const next=await window.sfInvoke(action,{batchId:data?.batch?.Id,...payload});
   data=next;plan=next.plan;message=next.message||'';
   if(data.batch){const url=new URL(location.href);url.searchParams.set('batch',data.batch.Id);history.replaceState(null,'',url);}
   render();
  }catch(e){message=e.message||'Salesforce 요청을 완료하지 못했습니다.'; $('reasonTitle').textContent=message;$('outcome').textContent='요청 실패';}
  finally{busy=false;renderBusy();}
 }
 function renderBusy(){
  document.querySelector('.app-shell').inert=busy;
  document.body.setAttribute('aria-busy',String(busy));
 }
 function showTab(id){tab=id;for(const [b,p] of [['compareTab','comparison'],['sourceTab','sourceView'],['inboundTab','inboundView'],['historyTab','historyView']]){$(b).setAttribute('aria-selected',String(b===id));$(b).tabIndex=b===id?0:-1;$(p).hidden=b!==id;}}
 function render(){
  if(!data||data.empty){
   $('outcome').textContent='실습 예약 없음';$('reasonTitle').textContent='새 실습 작업을 누르면 Salesforce에 가상 예약을 저장합니다.';
   ['fix','save','review','changeSource','apply','cancelPlan','exportHistory'].forEach(id=>$(id).disabled=true);
   $('newDemo').disabled=!data?.canOperate;
   return;
  }
  const b=data.batch,e=data.evaluation,rows=e.rows,live=rows.filter(r=>r.Included__c), dealer=live.filter(r=>r.Source__c==='Dealer'),crm=live.filter(r=>r.Source__c==='CRM');
  const pendingReceipt=(data.inbound||[]).find(x=>x.Status__c==='Failed'),missingContact=rows.some(x=>!x.Contact__c);
  const held=new Set(e.heldCustomers),customers=new Set(live.map(r=>r.Customer_Key__c));
  let keys=[...new Set(live.map(r=>r.Reservation_Key__c))];
  keys=keys.filter(k=>{const row=live.find(r=>r.Reservation_Key__c===k);return $('filter').value==='all'||($('filter').value==='held'?held.has(row.Customer_Key__c):!held.has(row.Customer_Key__c));});
  if(!keys.includes(selected))selected=keys[0];
  $('metrics').innerHTML=[['보류 고객',held.size,'명'],['안내 가능 후보',e.sourceValid?customers.size-held.size:'—','명'],['서버 입력 버전',b.Revision__c,'판']].map(([label,n,u])=>'<div class="metric"><strong>'+esc(n)+'<small>'+u+'</small></strong><span>'+label+'</span></div>').join('');
  $('dataset').textContent=b.Name+' / '+b.Scope__c+' / '+b.Target_Date__c+' / 도쿄 UTC+9';
  $('stamp').textContent='실제 Salesforce / '+(data.reviewCurrent?'현재 입력 검사 완료':'이전 검사 만료, 재검사 필요');
  $('tableArea').innerHTML=keys.length?table(['예약 / 고객','딜러 원본','CRM 후보','대조 결과','안내 판정'],keys.map(k=>{
   const d=dealer.find(r=>r.Reservation_Key__c===k),c=crm.find(r=>r.Reservation_Key__c===k),r=d||c;
   const same=d&&c&&d.Customer_Key__c===c.Customer_Key__c&&d.Scheduled__c===c.Scheduled__c;
   return ['<button class="row-select" data-key="'+esc(k)+'" aria-pressed="'+(selected===k)+'">'+esc(k)+'</button><small>고객 '+esc(r.Customer_Key__c)+'</small>',at(d),at(c),same?'일치':!d?'CRM 초과':!c?'CRM 누락':'일정 불일치',badge(held.has(r.Customer_Key__c)?'고객 보류':'안내 후보',held.has(r.Customer_Key__c))];
  })):'<p class="empty">이 조건에 해당하는 예약이 없습니다.</p>';
  const d=dealer.find(r=>r.Reservation_Key__c===selected),c=crm.find(r=>r.Reservation_Key__c===selected),r=d||c;
  $('rowDetail').innerHTML='<h3>'+esc(selected||'선택 없음')+' 예약 근거</h3><div class="evidence-pair">'+[[d,'딜러 원본'],[c,'Salesforce 안내 후보']].map(([v,label])=>'<div class="evidence-card"><small>'+label+'</small><strong>'+esc(v?v.Reservation_Key__c+' / '+at(v):'예약 없음')+'</strong><p>'+(v?contactLink(v):'해당 예약 키 없음')+'</p></div>').join('')+'</div><p class="table-note">선택 고객의 모든 예약을 함께 검사합니다. 후보에서 제외해도 원본 레코드는 보존합니다.</p>';
  $('inspectorTitle').textContent=r?'고객 '+r.Customer_Key__c+' / 조치 검토':'조치 검토';
  $('workStatus').textContent=data.reviewCurrent?'서버 검사 완료':'이전 검사 만료';
  $('inspectorEvidence').innerHTML='<div class="customer-line"><span>현재 고객 판정</span>'+badge(r&&held.has(r.Customer_Key__c)?'보류':'안내 후보',r&&held.has(r.Customer_Key__c))+'</div><p class="hold-note">'+esc(e.reasons.join(', ')||'예약 ID, 고객과 시각이 일치합니다.')+'</p><div class="source-meta">원본: '+(b.Complete__c?'완전 추출':'부분 추출')+' / 서버 판정<br>수정과 확정은 운영자 권한으로 수행</div>';
  $('planActions').hidden=!plan;$('apply').hidden=!plan;$('cancelPlan').hidden=!plan;$('fix').hidden=!!plan||(!held.size&&!pendingReceipt&&!missingContact);
  $('fix').textContent=pendingReceipt?'실패한 외부 수신 확인':missingContact?'Contact 연결 확인':r&&held.has(r.Customer_Key__c)?'선택 고객 수정안 검토':'보류 고객으로 이동';
  $('fix').disabled=!data.canOperate||(!pendingReceipt&&!missingContact&&(!held.size||!e.sourceValid));
  $('apply').disabled=!data.canOperate;
  $('cancelPlan').disabled=!data.canOperate;$('exportHistory').disabled=false;
  $('correction').innerHTML=plan?'<h3>고객 '+esc(plan.customer)+' 수정안</h3><p>현재 후보: '+esc(plan.crm.map(x=>x.Reservation_Key__c+' '+at(x)).join(', ')||'없음')+'</p><p>반영 후: '+esc(plan.dealer.map(x=>x.Reservation_Key__c+' '+at(x)).join(', ')||'없음')+'</p><small>제외 사유와 수정 전 근거를 서버에 저장합니다.</small>':'<p>'+esc(message||(data.currentConfirmationId?'확정 명단을 저장했습니다. 검사 이력에서 당시 예약과 근거를 확인하세요.':data.canConfirm?'최신 예약의 서버 검사를 통과했습니다. 안내 명단을 확정하세요.':'수정안을 검토하고 반영한 뒤 전체 재검사하세요.'))+'</p>';
  if(b.Campaign__c)$('correction').insertAdjacentHTML('beforeend','<p class="source-meta">검토 명단: <a href="'+esc(data.contactBaseUrl+'/lightning/r/Campaign/'+b.Campaign__c+'/view')+'" target="_blank" rel="noopener">표준 Campaign 열기</a> / 실제 안내 발송 없음</p>');
  $('review').disabled=!data.canOperate;$('save').disabled=!data.canOperate||data.latestReview?.Decision__c!=='통과';
  $('save').textContent=data.currentConfirmationId?'확정 기록 다시 확인':data.canConfirm?'안내 명단 확정 저장':data.latestReview?.Decision__c==='통과'?'이전 통과로 확정 시도':'안내 명단 확정 저장';
  $('changeSource').hidden=!data.canConfirm||!data.canOperate;$('changeSource').disabled=false;
  $('newDemo').disabled=!data.canOperate;$('reload').disabled=false;
  $('outcome').textContent=data.currentConfirmationId?'명단 확정 완료':data.canConfirm?'명단 확정 가능':!data.reviewCurrent?(data.latestReview?.Decision__c==='통과'?'이전 통과 무효':'재검사 필요'):'고객 보류';
  $('reasonTitle').textContent=message||(data.currentConfirmationId?'확정 기록이 Salesforce에 보존되어 있습니다. 실제 안내는 발송하지 않았습니다.':data.canConfirm?'서버가 최신 예약을 다시 확인한 뒤 확정합니다.':'수정 후 전체 범위를 재검사하세요.');
  $('decision').className='decision'+(data.canConfirm?' pass':'');
  $('sourceData').innerHTML='<p class="table-note">실제 Salesforce 레코드 / 고객은 가상 / 후보 제외 예약 포함</p>'+table(['출처 / 예약','고객 / 도쿄 시각','후보와 제외 사유'],rows.map(x=>[esc(x.Source__c+' / '+x.Reservation_Key__c),esc(x.Customer_Key__c+' / '+at(x)),esc(x.Included__c?'후보':x.Exclusion_Reason__c)]));
  const prev=$('roundSelect').value;$('roundSelect').innerHTML=data.history.map(h=>'<option value="'+esc(h.Id)+'">'+esc(h.Name+' / '+h.Decision__c+' / 입력 '+h.Revision__c+'판')+'</option>').join('');
  if(tab==='historyTab'&&data.history.some(h=>h.Id===prev))$('roundSelect').value=prev;
  renderInbound();renderHistory();
 }
 function renderInbound(){
  const events=data.inbound||[];
  if(!events.some(x=>x.Id===inboundId))inboundId=events[0]?.Id;
  const selectedEvent=events.find(x=>x.Id===inboundId);
  const labels={Applied:'반영 완료',Failed:'수신 실패',Ignored:'이전 입력 무시',Rejected:'입력 거절'};
  $('linkContacts').disabled=!data.canOperate||data.evaluation.rows.every(r=>r.Contact__c);
  $('failNext').disabled=!data.canOperate;$('failNext').textContent=data.batch.Fail_Next_Receive__c?'실패 실습 취소':'다음 수신 실패 실습';
  const select='<label class="sr-only" for="inboundSelect">수신 이벤트</label><select id="inboundSelect">'+events.map(x=>'<option value="'+esc(x.Id)+'" '+(x.Id===inboundId?'selected':'')+'>'+esc(x.External_Event_Id__c+' / '+labels[x.Status__c]+' / '+x.Attempts__c+'회')+'</option>').join('')+'</select>';
  $('inboundData').innerHTML=selectedEvent?'<div class="history-tools">'+select+'<button id="retryInbound" '+(selectedEvent.Status__c!=='Failed'||!data.canReceive?'disabled':'')+'>실패 입력 서버 재처리</button></div>'+table(['예약 / 외부 버전','수신 상태','요청 횟수'],[[esc(selectedEvent.Reservation_Key__c+' / '+selectedEvent.Version__c+'판'),esc(labels[selectedEvent.Status__c]),esc(selectedEvent.Attempts__c+'회')]])+'<div class="inbound-proof"><p><b>최근 처리</b> '+esc(selectedEvent.Message__c)+'</p><p><b>최초 실패</b> '+esc(selectedEvent.First_Error__c||'없음')+'</p></div><p class="table-note">같은 이벤트 ID와 내용의 재수신은 예약을 늘리지 않습니다. 최근 50개 이벤트를 표시하며 처리 결과는 검사 이력에도 남습니다.</p>':'<p class="empty">외부 수신 기록이 없습니다. 별도 발신기에서 이 작업으로 예약을 보내세요.</p><p class="source-meta">새 실습은 표준 Contact와 연결됩니다. 기존 작업은 Contact 연결 후 재검사하세요.</p>';
  $('inboundData').insertAdjacentHTML('beforeend','<p class="table-note"><a href="https://github.com/jhheo51-arch/togo-hyundai-autoever/blob/master/salesforce/TD_INBOUND.md" target="_blank" rel="noopener">외부 발신기 실행 안내</a> / 외부 재전송과 저장된 실패 입력의 서버 재처리를 구분합니다.</p>');
  if($('inboundSelect'))$('inboundSelect').onchange=()=>{inboundId=$('inboundSelect').value;renderInbound();};
  if($('retryInbound'))$('retryInbound').onclick=()=>run('retryInbound',{receiptId:inboundId});
 }
 function renderHistory(){
  const h=data?.history?.find(x=>x.Id===$('roundSelect').value);if(!h)return;
  const proof=JSON.parse(h.Payload__c),e=proof.evaluation;
  $('history').innerHTML='<div class="history-summary">'+badge(h.Decision__c,h.Decision__c!=='통과'&&h.Decision__c!=='확정')+'<span> '+esc(new Date(h.CreatedDate).toLocaleString('ko-KR'))+'</span></div><div class="history-proof"><p>'+esc(e.reasons.join(', ')||proof.detail||'전체 기준 충족')+'</p></div>'+table(['당시 출처','예약 / 고객','도쿄 시각 / 후보'],e.rows.map(r=>[esc(r.Source__c),esc(r.Reservation_Key__c+' / '+r.Customer_Key__c),esc(at(r)+' / '+(r.Included__c?'포함':'제외'))]))+'<p class="table-note">당시 입력과 판정을 보존합니다. 최근 100개 이력 표시 / 전체 원본은 Salesforce 보관.</p>';
 }
 $('linkContacts').onclick=()=>run('linkContacts');$('failNext').onclick=()=>run('failNext');
 $('newDemo').onclick=()=>{inboundId=null;run('createDemo');};$('reload').onclick=()=>run('read');
 $('filter').onchange=()=>{plan=null;render();};
 $('tableArea').onclick=event=>{const el=event.target.closest('[data-key]');if(el){selected=el.dataset.key;plan=null;render();}};
 $('fix').onclick=()=>{const failed=(data.inbound||[]).find(x=>x.Status__c==='Failed');if(failed||data.evaluation.rows.some(x=>!x.Contact__c)){inboundId=failed?.Id;renderInbound();showTab('inboundTab');return;}const r=data.evaluation.rows.find(x=>x.Reservation_Key__c===selected);if(!r)return;if(!data.evaluation.heldCustomers.includes(r.Customer_Key__c)){$('filter').value='held';render();return;}run('plan',{customer:r.Customer_Key__c});};
 $('apply').onclick=()=>{if(plan)run('fix',{customer:plan.customer,fingerprint:plan.fingerprint});};
 $('cancelPlan').onclick=()=>{plan=null;render();};$('review').onclick=()=>run('review');
 $('save').onclick=()=>run('confirm',{reviewId:data.latestReview?.Id});$('changeSource').onclick=()=>run('change');
 $('roundSelect').onchange=renderHistory;
 $('exportHistory').onclick=()=>{const u=URL.createObjectURL(new Blob([JSON.stringify({batch:data.batch,history:data.history},null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=u;a.download='Salesforce-시승-검사이력.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);};
 for(const id of ['compareTab','sourceTab','inboundTab','historyTab'])$(id).onclick=()=>showTab(id);
 document.querySelector('.tabs').onkeydown=event=>{if(!['ArrowLeft','ArrowRight'].includes(event.key))return;const ids=['compareTab','sourceTab','inboundTab','historyTab'];showTab(ids[(ids.indexOf(tab)+(event.key==='ArrowRight'?1:3))%4]);$(tab).focus();event.preventDefault();};
 run('read',{batchId:new URLSearchParams(location.search).get('batch')||undefined});
})();
