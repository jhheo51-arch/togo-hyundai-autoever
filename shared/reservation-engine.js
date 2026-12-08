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
  function fixture(data,scenario){
    const rows=name=>structuredClone(data[name].filter(r=>r.scenario===scenario));
    return {scenario,scope:rows('scope'),dealer:rows('dealer_snapshot'),baseline:rows('crm_baseline'),
      candidate:rows('crm_candidate'),events:rows('received_events'),cursor:0,seen:[],versions:{},eventLog:[]};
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
    return {verdict:errors.length?'범위 보류':issues.length?'고객 보류':'통과',errors,issues,
      matching:s.dealer.filter(a=>rows.some(b=>key(a)===key(b)&&equal(a,b))).length,
      total:new Set([...s.dealer,...rows].map(key)).size,signature:signature(s)};
  }
  function release(s){
    const source=reconcile(s,s.candidate);
    const baselineErrors=prerequisites(s,s.baseline);
    const changes=Array.isArray(s.baseline)&&Array.isArray(s.candidate)?differences(s.baseline,s.candidate):[];
    const disallowed=changes.filter(c=>c.market!=='JP');
    const errors=[...new Set([...source.errors,...baselineErrors])];
    return {...source,changes,disallowed,errors,verdict:errors.length||source.issues.length||disallowed.length?'배포 보류':'배포 가능'};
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
  const api={key,scopeKey,fixture,prerequisites,differences,reconcile,release,applyEvent,nextEvent,signature,canSave};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.ReservationEngine=api;
})(globalThis);
