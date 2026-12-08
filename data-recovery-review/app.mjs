import {KEY,read,commit,compare,status,lastCheck,lastDecision,fresh,completionBlocks} from './core.mjs';
const $=s=>document.querySelector(s), esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const time=(at,zone='Asia/Seoul')=>new Intl.DateTimeFormat('ko-KR',{timeZone:zone,month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date(at));
let state,selected='JP-20261207',busy=false;const drafts=new Map();
const draft=()=>{if(!drafts.has(selected))drafts.set(selected,{kind:'',reason:''});return drafts.get(selected);};
function capture(){if($('#kind')){draft().kind=$('#kind').value;draft().reason=$('#reason').value;}}
function say(message,error=false){$('#message').textContent=message;$('#message').className=error?'error':'';}
function load(){try{state=read(localStorage);render();return true;}catch(e){state=null;$('#days').replaceChildren();$('#content').innerHTML='<p class="empty">저장 원본을 보존했습니다. 상단의 전체 기록 백업으로 내려받을 수 있습니다.</p>';$('#decision-content').replaceChildren();say(e.message,true);return false;}}
async function act(action,message){if(busy||!state)return;capture();busy=true;try{if(!navigator.locks)throw new Error('안전한 동시 저장을 위해 localhost의 최신 Chrome 또는 Edge에서 열어 주세요.');const revision=state.revision;state=await navigator.locks.request(KEY,()=>commit(localStorage,action,revision));if(action.type==='decide')drafts.delete(action.dayId);render();say(message);}catch(e){say(e.message,true);}finally{busy=false;}}
function table(d){
  const ids=[...new Set([...(d.source??[]).map(r=>r.id),...d.received.map(r=>r.id)])];
  if(!ids.length)return '<p class="empty">수신된 접수가 없습니다. 완료 통보가 없는 경우 원천 최종 건수를 0건으로 판단하지 않습니다.</p>';
  return `<table class="receipt-table"><thead><tr><th>접수번호</th><th>원천 자료</th><th>모의 CRM</th><th>대조</th></tr></thead><tbody>${ids.map(id=>{
    const a=d.source?.filter(r=>r.id===id)??[],b=d.received.filter(r=>r.id===id);
    const text=rows=>rows.length?rows.map(r=>`${esc(r.subject)}<small>${r.channel}</small>`).join('<hr>'):'없음';
    const result=!d.complete?'판정 보류':a.length>1||b.length>1?'중복':!a.length?'CRM 초과':!b.length?'누락':a[0].subject!==b[0].subject||a[0].channel!==b[0].channel?'내용 불일치':'일치';
    return `<tr><td>${esc(id)}</td><td>${d.complete?text(a):'완료 통보 미수신'}</td><td>${text(b)}</td><td class="${result==='일치'?'':'missing'}">${result}</td></tr>`;
  }).join('')}</tbody></table>`;
}
function render(){
  $('#clock').textContent=`본사 ${time(state.now)} 서울`;
  $('#counts').textContent=`법인 영업일 ${state.days.length}건 / 마감 완료 ${state.days.filter(d=>status(state,d)==='마감 완료').length}건 / 재검토 필요 ${state.days.filter(d=>status(state,d)==='재검토 필요').length}건`;
  $('#days').innerHTML=`<table class="days"><thead><tr><th>법인 / 현지 영업일</th><th>현지 현재 / 마감</th><th>원천 최종 / CRM</th><th>현재 상태</th></tr></thead><tbody>${state.days.map(d=>{const r=compare(d),label=status(state,d);return `<tr class="${d.id===selected?'active':''}"><td><button data-day="${d.id}" aria-pressed="${d.id===selected}">${d.country} / ${d.date}<small>${d.city}</small></button></td><td data-label="현지 현재 / 해당일 마감">${time(state.now,d.zone)}<small>마감 ${time(d.deadline,d.zone)}</small></td><td data-label="원천 최종 / CRM">${r.sourceCount===null?'미확정':r.sourceCount+'건'} / ${r.receivedCount}건</td><td data-label="현재 상태"><span class="badge ${label==='마감 완료'?'good':label.includes('필요')?'warn':''}">${label}</span></td></tr>`;}).join('')}</tbody></table>`;
  const d=state.days.find(d=>d.id===selected),r=compare(d),check=lastCheck(d),decision=lastDecision(d),v=draft();
  $('#detail-title').textContent=`${d.country} / ${d.date}`;
  if($('#view').value==='history'){
    $('#content').innerHTML=`<p class="muted">저장 당시의 자료와 판단입니다. 현재 상태와 구분해 보세요. 검사 ${d.checks.length}회, 판단 ${d.decisions.length}건.</p>`+(d.decisions.length?d.decisions.toReversed().map(x=>`<article class="history"><b>${x.kind==='complete'?'완료':'현지 확인 필요'} / ${time(x.at,d.zone)}</b><p>${esc(x.reason)}</p><span class="badge ${x.version===d.version?'':'warn'}">${x.version===d.version?'현재 자료와 동일':'이후 자료 변경, 과거 판단'}</span><details><summary>당시 검사 근거 보기 (자료 ${x.version+1}판)</summary>${table(x.snapshot)}</details></article>`).join(''):'<p class="empty">아직 저장한 마감 판단이 없습니다.</p>');
  }else if($('#view').value==='events'){
    $('#content').innerHTML=d.events.length?`<ol class="events">${d.events.toReversed().map(e=>`<li><small>${time(e.at,d.zone)} ${d.city}</small>${esc(e.text)}</li>`).join('')}</ol>`:'<p class="empty">아직 복구 작업 이력이 없습니다.</p>';
  }else{
    $('#content').innerHTML=`<div class="notice ${status(state,d)==='재검토 필요'?'warn':''}"><b>${status(state,d)}</b><p>${decision&&decision.version!==d.version?'이전 판단 뒤 자료가 바뀌었습니다. 과거 완료 기록은 보존되며 새 검사와 판단이 필요합니다.':!d.complete?'원천 완료 통보 전이므로 최종 건수와 누락은 미확정입니다.':'접수번호, 채널과 문의 내용을 함께 대조합니다. 건수만 같아도 통과하지 않습니다.'}</p></div><div class="evidence"><div><span>원천 최종</span><strong>${r.sourceCount===null?'미확정':r.sourceCount+'건'}</strong></div><div><span>모의 CRM 고유 접수</span><strong>${r.receivedCount}건</strong></div><div><span>누락 접수</span><strong>${d.complete?r.missing.length+'건':'미확정'}</strong></div></div>${table(d)}`;
  }
  const blocks=completionBlocks(state,d);
  $('#decision-content').innerHTML=`<p class="step">01 / 복구와 대조</p><h3>자료 ${d.version+1}판 확인</h3><p class="muted">${check?`마지막 검사 ${time(check.at,d.zone)} / 자료 ${check.version+1}판`:'아직 검사하지 않았습니다.'}</p>
    <div class="actions"><button data-action="resend" ${!d.complete||!r.missing.length?'disabled':''}>누락 재전송</button><button data-action="check" class="primary">재검사</button></div>
    <div class="actions"><button data-action="replay" ${!d.lastBatch.length?'disabled':''}>같은 묶음 재전송</button><button data-action="manifest" ${d.complete?'disabled':''}>가상 완료 통보 수신</button></div>
    <button data-action="late" ${!d.complete||d.lateAdded||state.now<d.deadline?'disabled':''}>마감 후 추가 자료 도착</button>
    <p class="muted">추가 자료는 원천과 CRM에 함께 도착합니다. 모두 일치해도 새 판단이 필요합니다.</p>
    <form id="decision-form" class="decision-form"><p class="step">02 / 검수 후 마감</p><h3>판단과 이유 남기기</h3><div class="field"><label for="kind">마감 판단</label><select id="kind" required><option value="">판단을 선택하세요</option><option value="complete" ${v.kind==='complete'?'selected':''}>완료</option><option value="local" ${v.kind==='local'?'selected':''}>현지 확인 필요</option></select></div><div class="field"><label for="reason">판단 이유 (필수)</label><textarea id="reason" required maxlength="1000" placeholder="복구 결과와 남은 확인 사항을 적어 주세요.">${esc(v.reason)}</textarea></div><button class="primary save" type="submit">판단 저장</button></form>
    ${blocks.length?`<div class="notice warn" style="margin-top:12px"><b>완료 처리 전 확인</b><ul>${blocks.map(x=>`<li>${x}</li>`).join('')}</ul></div>`:'<p class="notice good" style="margin-top:12px">재검사 결과가 일치합니다. 이유를 남겨 마감을 완료할 수 있습니다.</p>'}
    ${decision?`<div class="notice"><b>마지막 저장 판단: ${decision.kind==='complete'?'완료':'현지 확인 필요'}</b><p>${esc(decision.reason)}</p><p class="muted">${time(decision.at,d.zone)} / 자료 ${decision.version+1}판${decision.version!==d.version?' / 현재 자료에는 유효하지 않음':''}</p></div>`:''}`;
}
$('#days').addEventListener('click',e=>{const b=e.target.closest('[data-day]');if(!b||!state)return;capture();selected=b.dataset.day;render();$('#detail').focus();});
$('#view').addEventListener('change',()=>{if(state){capture();render();}});
$('#decision-content').addEventListener('input',capture);
$('#decision-content').addEventListener('click',e=>{const b=e.target.closest('[data-action]');if(!b)return;const messages={check:'현재 자료로 재검사하고 결과를 저장했습니다.',resend:'누락 자료를 모의 재전송했습니다. 재검사 후 판단을 저장하세요.',replay:'동일 묶음 재전송 결과를 작업 이력에 저장했습니다.',manifest:'가상 완료 통보를 저장했습니다. 새 자료를 검사해 주세요.',late:'마감 뒤 추가 자료가 도착했습니다. 이전 판단과 별도로 재검토해 주세요.'};act({type:b.dataset.action,dayId:selected},messages[b.dataset.action]);});
$('#decision-content').addEventListener('submit',e=>{e.preventDefault();capture();act({type:'decide',dayId:selected,...draft()},'판단과 이유, 당시 자료를 저장했습니다. 다음 접속에도 확인할 수 있습니다.');});
$('#advance').onclick=()=>act({type:'advance'},'본사 시각을 2시간 진행했습니다. 법인별 마감과 최신 검사 여부를 확인하세요.');
$('#refresh').onclick=()=>{capture();if(load())say('최신 기록을 불러왔습니다. 작성 중인 이유는 보존했습니다.');};
window.addEventListener('storage',e=>{if(e.key===KEY||e.key===null)say('다른 탭의 기록이 변경됐습니다. 최신 기록을 불러온 뒤 판단해 주세요.',true);});
$('#export').onclick=()=>{try{const raw=localStorage.getItem(KEY)??JSON.stringify(read(localStorage));const url=URL.createObjectURL(new Blob([raw],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download=`crm-recovery-${state?.now.slice(0,10)??'recovery'}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);say('저장된 전체 기록의 JSON 백업을 내려받았습니다. 미저장 입력은 포함되지 않습니다.');}catch{say('백업을 읽지 못했습니다. 저장소 권한을 확인해 주세요.',true);}};
load();
