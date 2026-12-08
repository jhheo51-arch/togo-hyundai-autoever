const el = id => document.getElementById(id);
const customers = [
  {id:'C-101', key:'S-101', name:'고객 A', quote:'Q-4101', visited:true, consent:true},
  {id:'C-102', key:'S-102', name:'고객 B', quote:'Q-4102', visited:false, consent:false}
];
const events = [
  {id:'C-101',quote:'Q-4101',v:3,model:'전기 SUV',option:'파노라마 루프',changed:'09:20',received:'09:21'},
  {id:'C-101',quote:'Q-4101',v:2,model:'전기 SUV',option:'열선 패키지',changed:'09:10',received:'09:25'},
  {id:'C-102',quote:'Q-4102',v:1,model:'전기 세단',option:'기본 사양',changed:'09:00',received:'09:01'}
];
const targets = [{key:'S-101',quote:'Q-4101',v:2,model:'전기 SUV',option:'열선 패키지',address:true,unsubscribed:false}];
const emails = new Map([['S-101',{subject:'전시장 방문 후 견적 안내',template:1,v:2,body:'전기 SUV의 열선 패키지 옵션으로 견적을 준비했습니다.',generated:'11:55'}]]);
const rounds = [];
let selected='C-101', dirty=false, ticks=0;
const clock=()=>String(12+Math.floor(ticks/60)).padStart(2,'0')+':'+String(ticks%60).padStart(2,'0');
const bodyFor=q=>q.model+'의 '+q.option+' 옵션으로 견적을 준비했습니다.';
function latest(c) {
  return events.filter(e=>e.id===c.id && e.quote===c.quote).reduce((best,e)=>!best||e.v>best.v?e:best,null);
}
function evaluate(c) {
  const q=latest(c), target=targets.find(t=>t.key===c.key), email=emails.get(c.key);
  const excluded=[], errors=[];
  if(!c.visited) excluded.push('방문 미완료');
  if(!c.consent) excluded.push('이메일 수신 미동의');
  if(!q) excluded.push('견적 미확인');
  const expected=excluded.length===0, included=Boolean(target), different=expected!==included;
  if(different) errors.push(expected?'CRM에만 있음':'MC에만 있음');
  let mismatch=false;
  if(expected && target) {
    if(!target.address || target.unsubscribed) errors.push('이메일 발송 불가');
    if(target.quote!==q.quote || target.v!==q.v || target.option!==q.option || target.model!==q.model) errors.push('MC 개인화 입력 불일치');
    mismatch=!email || email.body!==bodyFor(q);
    if(mismatch) errors.push('이메일 본문 불일치');
  }
  return {customer:c,q,target,email,expected,included,different,mismatch,excluded,errors,
    label:errors.length?'발송 보류':expected?'일치':'정상 제외',expectedBody:expected?bodyFor(q):''};
}
function inspect() {
  const records=customers.map(evaluate);
  const count=predicate=>records.filter(predicate).length;
  const metrics=[count(r=>r.expected),targets.length,count(r=>r.different),count(r=>r.mismatch),count(r=>r.errors.length)];
  rounds.push(structuredClone({number:rounds.length+1,time:clock(),metrics,records,verdict:metrics[4]?'발송 보류':'검수 통과'}));
  dirty=false;
}
function renderHistory() {
  el('history').innerHTML=rounds.slice().reverse().map(s=>'<details><summary>'+s.number+'회　'+s.verdict+'　'+s.time+' 도쿄</summary><p>CRM 예상 '+s.metrics[0]+'명 / MC 대상 '+s.metrics[1]+'명 / 명단 차이 '+s.metrics[2]+'명 / 문구 불일치 '+s.metrics[3]+'명 / 보류 '+s.metrics[4]+'명</p>'+s.records.map(r=>'<p><b>'+r.customer.name+' / '+r.label+'</b><br>'+(r.expected?'CRM '+r.q.v+'판　'+r.expectedBody+'<br>MC 입력 '+r.target.v+'판 / 이메일 생성 '+r.email.v+'판　'+r.email.body+'<br>':'')+[...r.excluded,...r.errors].join(', ')+'</p>').join('')+'</details>').join('');
}
function render() {
  const s=rounds.at(-1),state=dirty?'재검수 필요':s.verdict;
  el('outcome').textContent=state;
  el('verdict').className='verdict '+(dirty?'pending':s.metrics[4]?'':'pass');
  el('explain').textContent=dirty?'작업본이 변경됐습니다. 다시 검수해 캠페인 판정을 갱신하세요.':s.metrics[4]?'대상 명단은 일치합니다. 고객 A의 이메일에 이전 견적 옵션이 남아 있습니다.':'대상 명단과 최신 견적 안내 문구가 일치합니다.';
  el('stamp').textContent='최근 검수 '+s.number+'회 / '+s.time+' 도쿄';
  el('metrics').innerHTML=['CRM 예상','MC 대상','명단 차이','문구 불일치','고유 보류'].map((name,i)=>'<div class="metric"><small>'+name+'</small><strong>'+s.metrics[i]+'명</strong></div>').join('');
  const filter=el('filter').value;
  const visible=s.records.filter(r=>filter==='전체'||(filter==='문구 불일치'?r.mismatch:r.label==='정상 제외'));
  if(!visible.some(r=>r.customer.id===selected)) selected=visible[0]?.customer.id;
  el('roster').innerHTML=visible.map(r=>'<div class="entry"><b>'+r.customer.name+'　'+r.customer.id+'</b><span>CRM '+(r.expected?'포함':'제외')+' / MC '+(r.included?'포함':'제외')+'</span><span>'+r.label+'</span><button data-id="'+r.customer.id+'">상세 보기</button></div>').join('')||'<p>해당 결과가 없습니다.</p>';
  const c=customers.find(c=>c.id===selected);
  el('actions').parentElement.hidden=!c;
  if(!c)return;
  const r=evaluate(c);
  el('detailTitle').textContent=c.name+' 검수 상세';
  el('identity').textContent=c.id+' / 구독자 '+c.key+' / 견적 '+c.quote;
  el('actions').hidden=!r.expected;
  if(!r.expected){el('evidence').textContent='정상 제외 사유　'+r.excluded.join(', ');return;}
  el('evidence').innerHTML='<div class="compare"><div class="proof"><small>CRM 기대 본문</small><b>최신 견적 '+r.q.v+'판</b><p>'+r.expectedBody+'</p></div><div class="proof"><small>가상 이메일 본문 / 템플릿 '+r.email.template+'판</small><b>생성에 쓴 견적 '+r.email.v+'판</b><p>'+r.email.body+'</p></div></div><p>원천 변경 / CRM 수신　'+events.filter(e=>e.id===c.id).map(e=>e.v+'판 '+e.changed+' / '+e.received).join('　|　')+'</p>';
  el('draft').textContent='현재 MC 입력　'+r.target.v+'판 / '+r.target.option+'　　이메일 생성 시각 '+r.email.generated;
  el('sync').disabled=r.target.v===r.q.v;
  el('generate').disabled=r.email.v===r.target.v;
  el('review').disabled=!dirty;
}
el('roster').onclick=e=>{if(e.target.dataset.id){selected=e.target.dataset.id;render();el('detailTitle').tabIndex=-1;el('detailTitle').focus();}};
el('filter').onchange=render;
el('sync').onclick=()=>{
  const r=evaluate(customers.find(c=>c.id===selected));
  Object.assign(r.target,{v:r.q.v,option:r.q.option,model:r.q.model,quote:r.q.quote});
  ticks++;dirty=true;render();
};
el('generate').onclick=()=>{
  const c=customers.find(c=>c.id===selected), target=targets.find(t=>t.key===c.key);
  ticks++;emails.set(c.key,{...emails.get(c.key),v:target.v,body:bodyFor(target),generated:clock()});
  dirty=true;render();
};
el('review').onclick=()=>{ticks++;inspect();renderHistory();render();};
el('download').onclick=()=>{
  const url=URL.createObjectURL(new Blob([JSON.stringify(rounds,null,2)],{type:'application/json'}));
  const a=document.createElement('a');a.href=url;a.download='MC-검수이력.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
};
inspect();renderHistory();render();
