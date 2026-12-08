/* Shared by the static dashboard and Node regression tests. All fixtures are fictional. */
(function (root) {
  const subject = '전시장 방문 후 견적 안내';
  const bodyFor = q => q.model + '의 ' + q.option + ' 옵션으로 견적을 준비했습니다.';
  const scenarios = {
    stale: '이전 견적 / 기존 흐름', unknown: 'MC에만 있는 고객', duplicate: '구독자 키 중복',
    subject: '잘못된 이메일 제목', extraction: 'MC 명단 추출 실패', missing: '이메일 본문 누락', healthy: '정상 데이터'
  };
  function fixture(scenario = 'stale') {
    const state = {
      scenario, campaign: {id:'JP-VISIT-20261207', subject},
      extraction: {status:'complete', batch:'MC-001', error:null},
      customers: [
        {id:'C-101',key:'S-101',name:'고객 A',quote:'Q-4101',visited:true,consent:true},
        {id:'C-102',key:'S-102',name:'고객 B',quote:'Q-4102',visited:false,consent:false}
      ],
      events: [
        {id:'C-101',quote:'Q-4101',v:3,model:'전기 SUV',option:'파노라마 루프',changed:'09:20',received:'09:21'},
        {id:'C-101',quote:'Q-4101',v:2,model:'전기 SUV',option:'열선 패키지',changed:'09:10',received:'09:25'},
        {id:'C-102',quote:'Q-4102',v:1,model:'전기 세단',option:'기본 사양',changed:'09:00',received:'09:01'}
      ],
      targets:[{row:'MC-001-1',key:'S-101',quote:'Q-4101',v:3,model:'전기 SUV',option:'파노라마 루프',address:true,unsubscribed:false}],
      emails:{'S-101':{subject,template:1,v:3,body:'전기 SUV의 파노라마 루프 옵션으로 견적을 준비했습니다.',generated:'11:55'}}
    };
    if (scenario === 'stale') {
      Object.assign(state.targets[0],{v:2,option:'열선 패키지'});
      Object.assign(state.emails['S-101'],{v:2,body:'전기 SUV의 열선 패키지 옵션으로 견적을 준비했습니다.'});
    }
    if (scenario === 'unknown') state.targets.push({row:'MC-001-2',key:'S-999',quote:'Q-4999',v:1,model:'전기 SUV',option:'기본 사양',address:true,unsubscribed:false});
    if (scenario === 'duplicate') state.targets.push({...state.targets[0],row:'MC-001-2',v:2,option:'열선 패키지'});
    if (scenario === 'subject') state.emails['S-101'].subject = '이전 프로모션 안내';
    if (scenario === 'missing') state.emails['S-101'].body = null;
    if (scenario === 'extraction') {
      state.extraction = {status:'failed',batch:'MC-001',error:'추출 응답 시간 초과'};
      state.targets = null;
    }
    return state;
  }
  const hasText = value => typeof value === 'string' && value.trim().length > 0;
  function validate(state) {
    const extractionFailed = state.extraction?.status !== 'complete' || !Array.isArray(state.targets);
    const rows = extractionFailed ? [] : state.targets;
    // Inspect the union, not just known CRM customers. Never choose a duplicate's first row.
    const keys = [...new Set([...state.customers.map(c=>c.key), ...rows.map(r=>r.key)])];
    const records = keys.map(key => {
      const owners = state.customers.filter(c=>c.key===key);
      const known = owners.length === 1;
      const customer = owners[0] || {id:'CRM 미등록',key,name:'미등록 고객',quote:null};
      const q = known ? state.events.filter(e=>e.id===customer.id && e.quote===customer.quote)
        .reduce((best,e)=>!best || e.v>best.v ? e : best,null) : null;
      const excluded = [];
      if (!known) excluded.push('CRM 고객 대응 없음');
      else {
        if (!customer.visited) excluded.push('방문 미완료');
        if (!customer.consent) excluded.push('이메일 수신 미동의');
        if (!q) excluded.push('견적 미확인');
      }
      const expected = known && excluded.length===0;
      const targets = extractionFailed ? null : rows.filter(r=>r.key===key);
      const target = targets?.length===1 ? targets[0] : null;
      const included = extractionFailed ? null : targets.length>0;
      const different = extractionFailed ? null : expected!==included;
      const email = state.emails[key] || null;
      const errors = [];
      let unavailable = extractionFailed, inputMismatch=false, subjectMismatch=false, bodyMismatch=false;
      if (extractionFailed) errors.push('MC 명단 추출 실패');
      else {
        if (!hasText(key)) errors.push('구독자 키 누락');
        if (owners.length>1) errors.push('CRM 구독자 키 중복');
        if (targets.length>1) errors.push('MC 구독자 키 중복');
        if (different) errors.push(expected ? 'CRM에만 있음' : 'MC에만 있음');
        if (expected && target) {
          if (!target.address || target.unsubscribed) errors.push('이메일 발송 불가');
          inputMismatch = ['quote','v','model','option'].some(field=>target[field]!==q[field]);
          if (inputMismatch) errors.push('MC 개인화 입력 불일치');
          if (!email) { errors.push('이메일 결과 누락'); unavailable=true; }
          else {
            if (!hasText(email.subject)) { errors.push('이메일 제목 누락'); unavailable=true; }
            else if (email.subject!==state.campaign.subject) { errors.push('이메일 제목 불일치'); subjectMismatch=true; }
            if (!hasText(email.body)) { errors.push('이메일 본문 누락'); unavailable=true; }
            else if (email.body!==bodyFor(q)) { errors.push('이메일 본문 불일치'); bodyMismatch=true; }
            if (email.v!==q.v) errors.push('이메일 견적 버전 불일치');
          }
        }
      }
      return {key,customer,known,q,expected,included,different,targets,target,email,excluded,errors,unavailable,
        inputMismatch,subjectMismatch,bodyMismatch,mismatch:subjectMismatch||bodyMismatch,
        expectedSubject:expected ? state.campaign.subject : null, expectedBody:expected ? bodyFor(q) : null,
        label:errors.length ? (unavailable?'검증 불가':'발송 보류') : expected?'일치':'정상 제외'};
    });
    const count = predicate => records.filter(predicate).length;
    const metrics = [count(r=>r.expected), extractionFailed?null:new Set(rows.map(r=>r.key)).size,
      extractionFailed?null:count(r=>r.different), extractionFailed?null:count(r=>r.mismatch),
      extractionFailed?null:count(r=>r.errors.length)];
    const unavailable = extractionFailed || records.some(r=>r.unavailable);
    const verdict = unavailable ? '검증 불가' : metrics[4]>0 ? '발송 보류' : metrics[1]===0 ? '대상 없음' : '검증 통과';
    return {records,metrics,rawRows:extractionFailed?null:rows.length,extractionFailed,unavailable,verdict};
  }
  // Bind approval to effective inputs, not arrival order of obsolete events.
  function signature(state) {
    const effective = validate(state).records.map(r=>({customer:r.customer,q:r.q &&
      Object.fromEntries(['id','quote','v','model','option'].map(k=>[k,r.q[k]]))}));
    return JSON.stringify({campaign:state.campaign,extraction:state.extraction, effective,
      targets:state.targets,emails:state.emails});
  }
  function approvalCurrent(approval,state) {
    return approval?.verdict==='검증 통과' && approval.signature===signature(state);
  }
  const api = {subject,bodyFor,scenarios,fixture,validate,signature,approvalCurrent};
  if (typeof module !== 'undefined' && module.exports) module.exports=api;
  else root.MCReview=api;
})(globalThis);
