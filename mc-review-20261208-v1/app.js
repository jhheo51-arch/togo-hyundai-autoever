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
  rounds.push(structuredClone({number:rounds.length+1,time:clock(),metrics,records,verdict:metrics[4]?'발송 보류':'검증 통과'}));
  dirty=false;
}
function badge(label) {
  const tone = label === '발송 보류' ? 'hold' : label === '검증 통과' || label === '일치' ? 'pass' : '';
  return '<span class="badge ' + tone + '">' + label + '</span>';
}
function renderHistory() {
  el('roundSelect').innerHTML = rounds.slice().reverse().map(round =>
    '<option value="' + round.number + '">' + round.number + '회 / ' + round.time + ' / ' + round.verdict + '</option>'
  ).join('');
  renderSelectedRound();
}
function renderSelectedRound() {
  const round = rounds.find(item => item.number === Number(el('roundSelect').value));
  const a = round.records[0], b = round.records[1];
  el('history').innerHTML =
    '<div class="history-summary">' + badge(round.verdict) + '<span>보류 ' + round.metrics[4] + '명</span></div>' +
    '<div class="history-proof"><small>고객 A / 당시 CRM ' + a.q.v + '판</small><p>' + a.expectedBody + '</p></div>' +
    '<div class="history-proof"><small>당시 MC 입력 ' + a.target.v + '판 / 이메일 ' + a.email.v + '판</small><p>' + a.email.body + '</p></div>' +
    '<p class="history-reason">' + (a.errors.join(', ') || '최신 견적과 이메일 본문 일치') + '</p>' +
    '<div class="history-exclusion"><b>고객 B / 정상 제외</b><p>' + b.excluded.join(', ') + '</p></div>';
}
function renderDistribution(snapshot) {
  const total = snapshot.records.length;
  const held = snapshot.records.filter(record => record.errors.length).length;
  const excluded = snapshot.records.filter(record => record.label === '정상 제외').length;
  const passed = total - held - excluded;
  const heldEnd = held / total * 100;
  const passedEnd = (held + passed) / total * 100;
  el('donut').style.background = 'conic-gradient(#0176d3 0% ' + heldEnd +
    '%, #288468 ' + heldEnd + '% ' + passedEnd + '%, #dbe2e9 ' + passedEnd + '% 100%)';
  el('donut').setAttribute('aria-label', '후보 ' + total + '명 중 보류 ' + held +
    '명, 일치 ' + passed + '명, 정상 제외 ' + excluded + '명');
  el('held').textContent = held + '명';
  el('legend').innerHTML = [['보류',held,'hold'],['일치',passed,'pass'],['정상 제외',excluded,'excluded']]
    .map(([name,value,tone]) => '<div><i class="' + tone + '"></i><span>' + name +
      '</span><b>' + value + '명</b></div>').join('');
  el('chartBasis').textContent = snapshot.number + '회 결과 / 후보 ' + total + '명' + (dirty ? ' / 재검증 전' : ' 기준');
}
function selectTab(history) {
  el('comparison').hidden = history;
  el('historyView').hidden = !history;
  el('compareTab').setAttribute('aria-selected', String(!history));
  el('historyTab').setAttribute('aria-selected', String(history));
  el('compareTab').tabIndex = history ? -1 : 0;
  el('historyTab').tabIndex = history ? 0 : -1;
}
el('compareTab').onclick = () => selectTab(false);
el('historyTab').onclick = () => selectTab(true);
document.querySelector('.tabs').onkeydown = event => {
  if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
    const history = el('historyTab').getAttribute('aria-selected') !== 'true';
    selectTab(history);
    el(history ? 'historyTab' : 'compareTab').focus();
    event.preventDefault();
  }
};
function renderOperations(customer) {
  const snapshot = rounds.at(-1);
  const candidates = customers.map(evaluate);
  const active = candidates.find(record => record.expected && record.errors.length) ||
    candidates.find(record => record.expected);
  const inputStale = active.errors.includes('MC 개인화 입력 불일치');
  const next = inputStale ? 'sync' : active.mismatch ? 'generate' : dirty ? 'review' : null;
  const pending = dirty || snapshot.metrics[4] > 0;
  el('outcome').textContent = pending ? '발송 보류' : '검증 통과';
  el('verdict').className = 'verdict' + (pending ? '' : ' pass');
  el('reasonTitle').textContent = inputStale ? '보류 사유: 이전 견적 사용' :
    active.mismatch ? '보류 사유: 이메일 본문 미갱신' :
    dirty ? '보류 사유: 수정 후 미검증' : '대상자와 개인화 본문 검증 완료';
  el('explain').textContent = pending ? active.customer.name + ' / CRM ' + active.q.v +
    '판, 이메일 ' + active.email.v + '판' : '가상 검증 결과이며 실제 발송은 없습니다.';
  el('workStatus').textContent = dirty ? '수정 후 미검증' : '현재 작업본';
  el('workStatus').className = dirty ? 'unverified' : '';
  const onCustomer = customer?.id === active.customer.id;
  el('actions').hidden = !pending || !onCustomer;
  el('contextAction').hidden = pending && onCustomer;
  const labels = {sync:'1. MC 입력 갱신',generate:'2. 본문 재생성',review:'3. 재검증 실행'};
  el('nextAction').textContent = pending ? (onCustomer ? '다음 조치: ' + labels[next].slice(3) : active.customer.name + '의 보류 건을 먼저 해결하세요.') : '다음 조치: 검증 이력 확인';
  for (const id of ['sync','generate','review']) {
    el(id).classList.toggle('primary', id === next);
    if (id === next) el(id).setAttribute('aria-current','step');
    else el(id).removeAttribute('aria-current');
  }
  el('sync').disabled = !inputStale;
  el('generate').disabled = active.email.body === bodyFor(active.target) && active.email.v === active.target.v;
  el('review').disabled = !dirty;
  el('contextAction').textContent = pending ? active.customer.name + ' 보류 건 보기' : '검증 이력 확인';
  el('contextAction').onclick = () => {
    if (pending) {
      el('filter').value = '전체';
      selected = active.customer.id;
      selectTab(false);
      render();
      focusNextAction();
    } else {
      el('roundSelect').value = String(rounds.at(-1).number);
      renderSelectedRound();
      selectTab(true);
      el('roundSelect').focus({preventScroll:true});
    }
  };
}
function focusNextAction() {
  const button = el('actions').hidden ? el('contextAction') : el('actions').querySelector('.primary');
  button?.focus({preventScroll:true});
}
function render() {
  const snapshot = rounds.at(-1);
  el('stamp').textContent = '최근 검증 ' + snapshot.number + '회 / ' + snapshot.time + ' 도쿄' + (dirty ? ' / 작업본 재검증 필요' : '');
  renderDistribution(snapshot);
  el('metrics').innerHTML = [
    ['CRM 예상 대상', snapshot.metrics[0]], ['MC 발송 대상', snapshot.metrics[1]], ['대상자 불일치', snapshot.metrics[2]]
  ].map(([label,value]) => '<div class="metric"><strong>' + value +
    '<small>명</small></strong><span>' + label + '</span></div>').join('');
  const filter = el('filter').value;
  const visible = snapshot.records.filter(record => filter === '전체' ||
    (filter === '발송 보류' ? record.errors.length > 0 : filter === '문구 불일치' ? record.mismatch : record.label === '정상 제외'));
  if (!visible.some(record => record.customer.id === selected)) selected = visible[0]?.customer.id;
  el('roster').innerHTML = visible.map(record =>
    '<button class="entry" data-id="' + record.customer.id + '" aria-pressed="' + (selected === record.customer.id) + '">' +
    '<b>' + record.customer.name + ' <span class="customer-code">' + record.customer.id + '</span></b><small>CRM ' +
    (record.expected ? '포함' : '제외') + ' / MC ' + (record.included ? '포함' : '제외') +
    '</small>' + badge(record.label) + '</button>').join('') || '<p class="empty">해당 결과가 없습니다.</p>';
  const customer = customers.find(item => item.id === selected);
  renderOperations(customer);
  if (!customer) {
    el('detailTitle').textContent = '개인화 콘텐츠 검증';
    el('identity').textContent = '';
    el('eligibility').innerHTML = '<p class="empty">선택된 고객이 없습니다.</p>';
    el('draft').hidden = true;
    el('evidence').innerHTML = '<p class="empty">선택한 결과에 해당하는 고객이 없습니다.</p>';
    return;
  }
  const record = evaluate(customer);
  el('eligibility').innerHTML = [
    ['방문 상태', customer.visited ? '방문 완료' : '방문 미완료', customer.visited],
    ['이메일 수신', customer.consent ? '동의' : '미동의', customer.consent],
    ['CRM 선정 결과', record.expected ? '대상 포함' : '대상 제외', record.expected]
  ].map(([label,value,met]) => '<div class="rule"><span>' + label + '</span><strong class="' +
    (met ? 'met' : 'unmet') + '">' + value + '</strong></div>').join('');
  el('detailTitle').textContent = customer.name + ' / 개인화 콘텐츠 검증';
  el('identity').textContent = customer.id + ' / ' + customer.key + ' / ' + customer.quote;
  el('draft').hidden = !record.expected;
  if (!record.expected) {
    el('evidence').innerHTML = '<div class="proof"><b>정상 제외</b><p>' + record.excluded.join('<br>') + '</p></div>';
    return;
  }
  const matched = record.expectedBody === record.email.body;
  // All rendered content comes from the fixed fictional fixtures.
  const expectedText = record.expectedBody.replace(record.q.option, '<mark>' + record.q.option + '</mark>');
  const emailOption = record.email.v === 2 ? '열선 패키지' : record.q.option;
  const emailText = record.email.body.replace(emailOption, '<mark>' + emailOption + '</mark>');
  el('evidence').innerHTML =
    '<div class="compare"><div class="proof"><small>CRM 기준 콘텐츠</small><b>최신 견적 ' +
    record.q.v + '판</b><p>' + expectedText + '</p></div><div class="proof email ' + (matched ? (dirty ? 'unverified-body' : 'matched') : '') +
    '"><small>이메일 미리보기 / 템플릿 ' + record.email.template + '판</small><b>견적 ' +
    record.email.v + '판으로 생성</b><p>' + emailText + '</p></div></div>' +
    '<section class="source-section"><h3>견적 수신 이력</h3><table class="source-log"><thead><tr>' +
    '<th>견적 버전</th><th>변경 시각</th><th>CRM 수신</th><th>CRM 적용</th></tr></thead><tbody>' +
    events.filter(event => event.id === customer.id).map(event => '<tr><th>' + event.v +
      '판</th><td>' + event.changed + '</td><td>' + event.received + '</td><td class="' +
      (event.v === record.q.v ? 'current' : '') + '">' + (event.v === record.q.v ? '최신 유지' : '미적용') + '</td></tr>').join('') +
    '</tbody></table><p>늦게 도착한 2판은 최신 견적을 덮어쓰지 않습니다.</p></section>';
  el('draft').innerHTML = '<p>MC 개인화 입력 <strong>' + record.target.v + '판 / ' + record.target.option +
    '</strong></p><p>이메일 생성 ' + record.email.generated + ' / ' +
    (matched ? (dirty ? '본문 갱신 완료, 재검증 전' : '최신 본문 검증 완료') :
      record.errors.includes('MC 개인화 입력 불일치') ? 'MC 입력 갱신 후 본문 재생성 필요' :
        '입력 갱신 완료, 본문 재생성 필요') + '</p>';
}
el('roster').onclick = event => {
  const button = event.target.closest('button[data-id]');
  if (button) {
    selected = button.dataset.id;
    selectTab(false);
    render();
    el('detailTitle').tabIndex = -1;
    el('detailTitle').focus();
  }
};
el('filter').onchange = render;
el('roundSelect').onchange = renderSelectedRound;
el('sync').onclick=()=>{
  const r=evaluate(customers.find(c=>c.id===selected));
  Object.assign(r.target,{v:r.q.v,option:r.q.option,model:r.q.model,quote:r.q.quote});
  ticks++;dirty=true;selectTab(false);render();focusNextAction();
};
el('generate').onclick=()=>{
  const c=customers.find(c=>c.id===selected), target=targets.find(t=>t.key===c.key);
  ticks++;emails.set(c.key,{...emails.get(c.key),v:target.v,body:bodyFor(target),generated:clock()});
  dirty=true;selectTab(false);render();focusNextAction();
};
el('review').onclick=()=>{ticks++;inspect();renderHistory();selectTab(false);render();focusNextAction();};
el('download').onclick=()=>{
  const url=URL.createObjectURL(new Blob([JSON.stringify(rounds,null,2)],{type:'application/json'}));
  const a=document.createElement('a');a.href=url;a.download='MC-검증이력.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
};
inspect();renderHistory();render();
