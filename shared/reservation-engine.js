/* Pure simulation engine. No Salesforce writes or deployment actions. */
(function(root){
  const key=r=>[r.market,r.dealer,r.reservation_id].join('/');
  const scopeKey=r=>[r.market,r.dealer].join('/');
  const instant=r=>Date.parse(r.scheduled_local);
  const zones={JP:'Asia/Tokyo',ID:'Asia/Jakarta'};
  function localDay(r){
    if(!zones[r.market]||!Number.isFinite(instant(r)))return null;
    const parts=new Intl.DateTimeFormat('en-CA',{timeZone:zones[r.market],year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date(instant(r)));
    const part=type=>parts.find(p=>p.type===type).value;
    return [part('year'),part('month'),part('day')].join('-');
  }
  const equal=(a,b)=>a.customer_id===b.customer_id&&instant(a)===instant(b);
  const signature=s=>JSON.stringify(s);
  const inputSignature=s=>JSON.stringify({scope:s.scope,dealer:s.dealer,events:s.events});
  function fixture(data,scenario){
    const base={mixed_queue:'missing_cancel',input_mismatch:'release_ok',jp_unexpected:'release_ok'}[scenario]||scenario;
    const rows=name=>structuredClone(data[name].filter(r=>r.scenario===base));
    const s={scenario,scope:rows('scope'),dealer:rows('dealer_snapshot'),baseline:rows('crm_baseline'),
      candidate:rows('crm_candidate'),events:rows('received_events'),cursor:0,seen:[],versions:{},eventLog:[],audit:[]};
    if(scenario==='mixed_queue'){
      const clean={scenario,market:'JP',dealer:'J01',customer_id:'C',reservation_id:'R4',scheduled_local:'2026-12-08T16:00:00+09:00'};
      s.dealer.push({...clean});s.baseline.push({...clean});
    }
    if(s.candidate.length){
      s.contract={id:'CHG-JP-001',version:1,inputId:'INPUT-'+base,changes:structuredClone(differences(s.baseline,s.dealer).filter(c=>c.market==='JP'))};
      const input=inputSignature(s);
      s.runs={baseline:{version:'v1',inputId:s.contract.inputId,input},candidate:{version:'v2',inputId:s.contract.inputId,input}};
      if(scenario==='input_mismatch')s.runs.candidate.inputId='INPUT-OTHER';
      if(scenario==='jp_unexpected')s.candidate.find(r=>r.reservation_id==='R2').scheduled_local='2026-12-08T15:00:00+09:00';
    }
    return s;
  }
  function prerequisites(s,rows){
    const errors=[];
    if(!s.scope?.length)errors.push('검사 범위 없음');
    const scopes=new Set();
    for(const r of s.scope||[]){
      const k=scopeKey(r);
      if(scopes.has(k))errors.push(k+' 범위 중복');scopes.add(k);
      if(r.dealer_extract!=='complete')errors.push(k+' 딜러 원본 부분 추출');
      if(!r.market||!r.dealer||!/^\d{4}-\d{2}-\d{2}$/.test(r.target_date))errors.push('범위 필수 값 누락');
      if(!Number.isFinite(Date.parse(r.dealer_as_of_utc))||!Number.isFinite(Date.parse(r.crm_as_of_utc))||Date.parse(r.dealer_as_of_utc)!==Date.parse(r.crm_as_of_utc))errors.push(k+' 추출 기준 시각 불일치');
    }
    for(const [label,items] of [['딜러',s.dealer],['CRM',rows]]){
      if(!Array.isArray(items)){errors.push(label+' 원본 미수신');continue;}
      const keys=new Set();
      for(const r of items){
        const range=(s.scope||[]).find(x=>scopeKey(x)===scopeKey(r));
        if(!range)errors.push(label+' 검사 범위 밖 예약');
        if(!r.reservation_id||!r.customer_id||!Number.isFinite(instant(r)))errors.push(label+' 예약 필수 값 오류');
        if(range&&localDay(r)!==range.target_date)errors.push(label+' 대상 일자 불일치');
        if(keys.has(key(r)))errors.push(label+' 예약 키 중복 '+key(r));keys.add(key(r));
      }
    }
    return [...new Set(errors)];
  }
  function differences(before,after){
    const keys=[...new Set([...before.map(key),...after.map(key)])];
    return keys.flatMap(k=>{
      const a=before.find(r=>key(r)===k),b=after.find(r=>key(r)===k);
      if(a&&b&&equal(a,b))return [];
      return [{key:k,market:(b||a).market,before:a||null,after:b||null,type:!a?'추가':!b?'제거':'일정/고객 변경'}];
    });
  }
  function reconcile(s,rows=s.baseline){
    const errors=prerequisites(s,rows);
    if(errors.length)return {verdict:'범위 보류',errors,issues:[],matching:null,total:null,signature:signature(s)};
    const issues=differences(s.dealer,rows).map(d=>({...d,type:!d.before?'CRM 초과':!d.after?'CRM 누락':'예약 내용 불일치'}));
    const pending=s.scenario==='late_duplicate'&&s.cursor<s.events.length;
    if(pending)errors.push('수신 이벤트 '+(s.events.length-s.cursor)+'건 처리 대기');
    if(s.eventLog.some(e=>e.status==='충돌 보류'))errors.push('동일 이벤트 ID의 내용 충돌');
    const customerKeys=[...new Set([...s.dealer,...rows].map(r=>[r.market,r.customer_id].join('/')))];
    const customers=customerKeys.map(id=>{
      const reservations=[...s.dealer,...rows].filter(r=>[r.market,r.customer_id].join('/')===id);
      const ownIssues=issues.filter(i=>[i.before,i.after].some(r=>r&&[r.market,r.customer_id].join('/')===id));
      return {id,market:reservations[0].market,customer:reservations[0].customer_id,held:errors.length>0||ownIssues.length>0,issues:ownIssues,
        reservationKeys:[...new Set(reservations.map(key))]};
    });
    return {verdict:errors.length?'범위 보류':issues.length?'고객 보류':'통과',errors,issues,customers,
      matching:s.dealer.filter(a=>rows.some(b=>key(a)===key(b)&&equal(a,b))).length,
      total:new Set([...s.dealer,...rows].map(key)).size,signature:signature(s)};
  }
  function release(s){
    const source=reconcile(s,s.candidate);
    const baselineErrors=prerequisites(s,s.baseline);
    const changes=Array.isArray(s.baseline)&&Array.isArray(s.candidate)?differences(s.baseline,s.candidate):[];
    const planned=s.contract?.changes||[];
    const sameRow=(a,b)=>a===null&&b===null||Boolean(a&&b&&key(a)===key(b)&&equal(a,b));
    const sameChange=(a,b)=>a.key===b.key&&sameRow(a.before,b.before)&&sameRow(a.after,b.after);
    const disallowed=changes.filter(c=>!planned.some(p=>sameChange(c,p)));
    const missingExpected=planned.filter(p=>!changes.some(c=>sameChange(c,p)));
    const inputComparable=Boolean(s.runs&&s.contract&&s.runs.baseline.inputId===s.contract.inputId&&s.runs.candidate.inputId===s.contract.inputId&&
      s.runs.baseline.input===inputSignature(s)&&s.runs.candidate.input===inputSignature(s));
    const errors=[...new Set([...source.errors,...baselineErrors])];
    if(!inputComparable)errors.push('현행과 변경안의 고정 입력 불일치');
    if(!s.contract)errors.push('변경 명세 없음');
    const checks=[
      {id:'input',title:'동일 입력 실행',pass:inputComparable,detail:inputComparable?s.contract.inputId:'입력 ID 또는 원본이 다름'},
      {id:'scope',title:'추출 범위와 기준 시각',pass:!baselineErrors.length&&!source.errors.length,detail:baselineErrors[0]||source.errors[0]||'모든 법인 추출 완료'},
      {id:'allowed',title:'예정된 변경만 발생',pass:!disallowed.length,detail:'예상 밖 '+disallowed.length+'건'},
      {id:'expected',title:'예정된 변경 모두 반영',pass:!missingExpected.length,detail:'미반영 '+missingExpected.length+'건'},
      {id:'source',title:'독립 원본과 일치',pass:!source.errors.length&&!source.issues.length,detail:source.errors.length?'대조 불가':'불일치 '+source.issues.length+'건'}
    ];
    return {...source,changes,disallowed,planned,missingExpected,inputComparable,checks,errors,
      verdict:checks.every(c=>c.pass)?'배포 가능':'배포 보류'};
  }
  function correctionPlan(s,customerId){
    if(prerequisites(s,s.baseline).length)return null;
    const changes=differences(s.baseline,s.dealer).filter(c=>[c.before,c.after].some(r=>r&&[r.market,r.customer_id].join('/')===customerId));
    return structuredClone({signature:signature(s),customerId,changes});
  }
  function applyCorrection(s,plan){
    if(!plan||plan.signature!==signature(s)||!plan.changes.length)return false;
    const trusted=correctionPlan(s,plan.customerId);
    if(JSON.stringify(trusted)!==JSON.stringify(plan))return false;
    for(const c of plan.changes){s.baseline=s.baseline.filter(r=>key(r)!==c.key);if(c.after)s.baseline.push(structuredClone(c.after));}
    s.audit.push({action:'고객별 원본 재반영',customer:plan.customerId,changes:structuredClone(plan.changes),basis:structuredClone(s.scope)});return true;
  }
  function plannedCandidate(s){
    if(!s.contract)return null;
    let rows=structuredClone(s.baseline);
    for(const c of s.contract.changes){rows=rows.filter(r=>key(r)!==c.key);if(c.after)rows.push(structuredClone(c.after));}
    return rows;
  }
  function applyEvent(s,e){
    const id=[e.market,e.dealer,e.event_id].join('/');
    const payload=JSON.stringify(Object.fromEntries(Object.entries(e).filter(([k])=>k!=='arrival_order')));
    const prior=s.seen.find(x=>x.id===id);
    let status;
    if(prior)status=prior.payload===payload?'중복 무시':'충돌 보류';
    else {
      s.seen.push({id,payload});
      const k=key(e),sequence=Number(e.source_sequence);
      if(sequence<=(s.versions[k]??-1))status='이전 순번 무시';
      else {
        s.versions[k]=sequence;s.baseline=s.baseline.filter(r=>key(r)!==k);
        if(e.status==='booked')s.baseline.push(Object.fromEntries(['scenario','market','dealer','customer_id','reservation_id','scheduled_local'].map(k=>[k,e[k]])));
        status=e.status==='cancelled'?'취소 반영':'예약 반영';
      }
    }
    s.eventLog.push({id:e.event_id,reservation:e.reservation_id,status});return status;
  }
  function nextEvent(s){if(s.cursor>=s.events.length)return false;applyEvent(s,s.events[s.cursor++]);return true;}
  function canSave(result,s){return ['통과','배포 가능'].includes(result?.verdict)&&result.signature===signature(s);}
  const api={key,scopeKey,fixture,prerequisites,differences,reconcile,release,applyEvent,nextEvent,signature,canSave,inputSignature,correctionPlan,applyCorrection,plannedCandidate};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.ReservationEngine=api;
})(globalThis);
