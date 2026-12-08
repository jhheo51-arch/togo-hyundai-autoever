/* Native Salesforce workbench. All authoritative checks and writes run in Apex. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const scenarios = {release_regression:'일본 변경이 인도네시아에 영향',release_ok:'명세대로 변경',jp_unexpected:'일본 안에서도 명세 밖 변경',both_wrong:'전후 동일하지만 둘 다 오류',input_mismatch:'실행 입력이 서로 다름'};
  const names = {JP:'일본',ID:'인도네시아'};
  const sourceNames = {Input:'CRM 고정 입력',CandidateInput:'변경 규칙 입력',Baseline:'현행 규칙 결과',Candidate:'변경 규칙 결과',Dealer:'독립 딜러 원본'};
  let data, market='ID', tab='comparison', preview=null, historyId=null, busy=false;
  let runId=new URLSearchParams(location.search).get('run');
  const time = row => row ? new Intl.DateTimeFormat('ko-KR',{hour:'2-digit',minute:'2-digit',hour12:false,timeZone:row.market==='JP'?'Asia/Tokyo':'Asia/Jakarta'}).format(new Date(row.scheduled)) : '제외';
  const value = row => row ? `${esc(row.reservation)} / ${esc(row.customer)} / ${time(row)}` : '대상에서 제외';
  const table = (heads,rows) => `<table class="data-table"><thead><tr>${heads.map(h=>`<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table>`;
  const changeRows = changes => changes.map(c=>`<tr><td>${esc(c.key)}</td><td>${value(c.beforeRow)}</td><td>${value(c.afterRow)}</td></tr>`);
  function setTab(next) {
    tab=next;document.body.classList.toggle('history-mode',tab==='historyView');
    for(const [button,panel] of [['compareTab','comparison'],['sourceTab','sourceView'],['historyTab','historyView']]){
      $(panel).hidden=panel!==tab;$(button).setAttribute('aria-selected',String(panel===tab));$(button).tabIndex=panel===tab?0:-1;
    }
    if(data)render();
  }
  function renderHistory(){
    if(!data.audits.some(a=>a.Id===historyId))historyId=data.audits[0]?.Id;
    $('roundSelect').innerHTML=data.audits.map(a=>`<option value="${esc(a.Id)}" ${a.Id===historyId?'selected':''}>${esc(new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false}).format(new Date(a.CreatedDate)))} KST / ${esc(a.Decision__c)}</option>`).join('');
    const a=data.audits.find(a=>a.Id===historyId);if(!a){$('history').textContent='검사 이력이 없습니다.';return;}
    const saved=JSON.parse(a.Payload__c),e=saved.evaluation;
    $('history').innerHTML=`<div class="history-summary"><strong>${esc(a.Decision__c)}</strong><p class="table-note">서버 보관 이력 / 입력 개정 ${esc(a.Revision__c)} / ${esc(saved.reason||'검사 시점의 원본과 판정')}</p></div>${table(['검사 기준','당시 결과'],e.checks.map(c=>`<tr><td>${esc(c.title)}</td><td>${c.pass?'충족':'보류'}<small>${esc(c.detail)}</small></td></tr>`))}<p class="table-note">현재 화면과 분리한 과거 원본입니다. 최근 100건 조회, 전체 이력은 Salesforce에 보관합니다.</p>`;
  }
  function render(){
    const s=data.state,e=data.evaluation;runId=s.run.Id;
    const url=new URL(location.href);url.searchParams.set('run',runId);history.replaceState(null,'',url);
    $('scenario').value=s.run.Scenario__c;
    $('dataset').textContent=`실제 레코드 / 가상 예약 / 기준일 ${s.run.Target_Date__c} / JP J01, ID I01`;
    $('stamp').textContent=`${s.run.Name} / 입력 개정 ${s.run.Revision__c}`;
    $('metrics').innerHTML=[['검사 법인','2'],['명세 밖 변경',e.comparable?e.unexpected.length:'—'],['원본 불일치',e.comparable?e.independent.length:'—']].map(([label,n])=>`<div class="metric"><strong>${n}</strong><span>${label}</span></div>`).join('');
    $('matrix').innerHTML=table(['법인','예정 변경','실제 변경','딜러 원본','법인 판정'],Object.keys(names).map(m=>{
      const planned=e.planned.filter(c=>c.market===m).length,actual=e.changes.filter(c=>c.market===m).length;
      const bad=e.unexpected.some(c=>c.market===m)||e.missing.some(c=>c.market===m)||e.independent.some(c=>c.market===m)||!e.comparable||!e.checks[1].pass;
      return `<tr class="${market===m?'selected':''}"><td><button class="row-select" data-market="${m}" aria-pressed="${market===m}">${names[m]}</button></td><td>${planned}건</td><td>${e.comparable?actual+'건':'비교 불가'}</td><td>${e.independent.some(c=>c.market===m)?'불일치':'일치'}</td><td>${bad?'보류':'기준 충족'}</td></tr>`;
    }));
    $('matrix').querySelectorAll('[data-market]').forEach(b=>b.onclick=()=>{market=b.dataset.market;render();});
    const changes=e.changes.filter(c=>c.market===market),planned=e.planned.filter(c=>c.market===market);
    $('tableArea').innerHTML=changes.length?table(['예약 키','현행 결과','변경 결과'],changeRows(changes)):'<p class="empty">이 법인의 전후 변경은 없습니다. 명세 충족과 독립 원본도 확인하세요.</p>';
    $('rowDetail').innerHTML=`<h3>${names[market]} 사전 변경 명세 / 현지 시각 ${market==='JP'?'UTC+9':'UTC+7'}</h3><div class="reference-strip">${planned.length?planned.map(c=>`<span title="${esc(c.key)}"><b>${esc((c.beforeRow||c.afterRow).reservation)} / ${esc((c.beforeRow||c.afterRow).customer)}</b> 현행 ${c.beforeRow?time(c.beforeRow):'없음'}, 변경 후 ${c.afterRow?time(c.afterRow):'제외'}</span>`).join(''):'<span>변경 예정 없음. 인도네시아 예약은 그대로 유지해야 합니다.</span>'}</div>`;
    const keys=[...new Set([...s.sources.Candidate,...s.sources.Dealer].filter(r=>r.market===market).map(r=>r.key))].sort();
    $('sourceData').innerHTML=table(['예약 키','변경 규칙 결과','독립 딜러 원본'],keys.map(k=>`<tr><td>${esc(k)}</td><td>${value(s.sources.Candidate.find(r=>r.key===k))}</td><td>${value(s.sources.Dealer.find(r=>r.key===k))}</td></tr>`))+`<p class="source-meta">딜러 원본은 별도 실제 레코드입니다. 수정 실행은 동결된 명세를 적용하며, 딜러 값을 복사해 통과시키지 않습니다.</p>`;
    $('inspectorTitle').textContent=tab==='historyView'?'현재 작업 상태':'전체 법인 검사 기준';
    $('workStatus').textContent=data.current?'검사 완료':'재검사 필요';
    $('inspectorEvidence').innerHTML=e.checks.map(c=>`<div class="check-row" title="${esc(c.detail||'필수 값과 추출 범위 확인')}"><span>${esc(c.title)}</span><b class="check-state ${c.pass?'':'fail'}">${c.pass?'충족':'보류'}</b></div>`).join('');
    if(preview){$('tableArea').innerHTML=table(['예약 / 법인','실행 전','수정 규칙 실행 후'],changeRows(preview.rows));$('rowDetail').innerHTML='<h3>수정 규칙 실행 미리보기</h3><p class="table-note">같은 입력에 동결된 명세를 적용합니다. 사전 명세와 독립 원본은 바꾸지 않습니다.</p>';}
    else if(!e.comparable||!e.checks[1].pass)$('rowDetail').innerHTML=`<h3>비교 전 확인할 문제</h3><div class="reference-strip">${e.checks.slice(0,2).filter(c=>!c.pass).map(c=>`<span>${esc(c.detail)}</span>`).join('')}</div>`;
    $('correction').innerHTML=preview?'<p>왼쪽 수정 결과를 확인한 뒤 재실행하세요.</p>':e.verdict==='배포 보류'?'<p>같은 입력으로 수정 규칙을 다시 실행합니다.</p>':'<p>운영 배포와 별개인 기술 판정입니다.</p>';
    $('fix').textContent='수정 규칙 미리보기';$('fix').hidden=!!preview||(data.current&&e.verdict==='기술 검증 통과');
    $('planActions').hidden=!preview;$('apply').hidden=!preview;$('cancelPlan').hidden=!preview;$('changeSource').hidden=e.verdict!=='기술 검증 통과'||!data.current||!!preview;
    for(const id of ['fix','apply','review','newDemo','changeSource'])$(id).disabled=!data.canOperate;
    $('save').textContent=data.current?'판정 기록 확정':'이전 판정 확정 시도';$('save').disabled=!data.canOperate||!data.review;
    $('decision').classList.toggle('pass',data.current&&e.verdict==='기술 검증 통과');
    $('outcome').textContent=data.current?e.verdict:'재검사 필요';
    $('reasonTitle').textContent=data.message||(e.verdict==='배포 보류'?'선택한 법인과 관계없이 전체 법인을 보류합니다.':'서버가 기록 확정 직전에 최신 원본을 다시 검사합니다.');
    renderHistory();
  }
  async function request(action,extra={}){
    if(busy)return;busy=true;document.body.setAttribute('aria-busy','true');document.querySelector('.app-shell').inert=true;
    try{
      const next=await window.sfInvoke(action,{runId,scenario:$('scenario').value,fingerprint:preview?.fingerprint||data?.evaluation.fingerprint,reviewId:data?.review?.Id,...extra});
      if(next.empty){$('outcome').textContent='검사 작업 없음';$('reasonTitle').textContent='새 실습으로 실제 Salesforce 가상 예약 레코드를 만드세요.';return;}
      data=next;if(action==='plan')preview={rows:next.preview,fingerprint:next.planFingerprint};else preview=null;
      if(action==='read'||action==='createDemo')market=data.evaluation.unexpected[0]?.market||data.evaluation.missing[0]?.market||data.evaluation.independent[0]?.market||'JP';
      if(action==='createDemo'){historyId=null;setTab('comparison');}render();
    }catch(error){$('outcome').textContent='요청 실패';$('reasonTitle').textContent=error.message;$('decision').classList.remove('pass');}
    finally{busy=false;document.querySelector('.app-shell').inert=false;document.body.setAttribute('aria-busy','false');}
  }
  $('scenario').innerHTML=Object.entries(scenarios).map(([k,v])=>`<option value="${k}">${v}</option>`).join('');
  $('newDemo').onclick=()=>request('createDemo');$('reload').onclick=()=>request('read');$('review').onclick=()=>request('review');$('fix').onclick=()=>request('plan');$('apply').onclick=()=>request('apply');$('cancelPlan').onclick=()=>{preview=null;render();};$('save').onclick=()=>request('save');$('changeSource').onclick=()=>request('tamper');
  const tabs=['compareTab','sourceTab','historyTab'],panels=['comparison','sourceView','historyView'];
  tabs.forEach((id,i)=>{$(id).onclick=()=>setTab(panels[i]);$(id).onkeydown=event=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;event.preventDefault();const n=event.key==='Home'?0:event.key==='End'?2:(i+(event.key==='ArrowRight'?1:2))%3;setTab(panels[n]);$(tabs[n]).focus();};});
  $('roundSelect').onchange=()=>{historyId=$('roundSelect').value;renderHistory();};
  $('exportHistory').onclick=()=>{if(!data)return;const blob=new Blob([JSON.stringify({scope:'조회된 최근 100건, 가상 예약의 실제 Salesforce 이력',runId,audits:data.audits},null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='ci-salesforce-history.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
  request('read');
})();
