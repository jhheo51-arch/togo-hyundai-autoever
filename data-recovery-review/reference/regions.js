// Fixed dates, source receipts and closing rules are fictional fixtures.
const japan = {name:'일본', city:'도쿄', zone:'Asia/Tokyo', day:'2026-12-07',
  deadline:'2026-12-07T09:05:00+09:00', complete:true};
const jakarta = {name:'인도네시아', city:'자카르타', zone:'Asia/Jakarta',
  complete:false, sourceIds:null, receivedIds:[]};
const days = [
  japan,
  {...jakarta, day:'2026-12-07', deadline:'2026-12-07T09:05:00+07:00'},
  {...jakarta, day:'2026-12-04', deadline:'2026-12-04T09:05:00+07:00'}
];
let later = false;
function headquartersNow() {
  return new Date(Date.UTC(2026,11,7,later ? 2 : 0,minute));
}
function localClock(date, zone) {
  return new Intl.DateTimeFormat('ko-KR',{timeZone:zone,hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(date);
}
function assessDay(day, now) {
  const received = new Set(day === japan ? cases.keys() : day.receivedIds);
  if (!day.complete) {
    const overdue = now >= new Date(day.deadline);
    return {label:overdue?'현지 확인 필요':'마감 대기',style:overdue?'attention':'wait',
      reason:overdue?'마감 이후에도 완료 통보가 없습니다. 현지 담당자에게 전송 여부를 확인하세요.':'아직 현지 마감 전입니다. 완료 통보를 기다리세요.',
      source:null, received:received.size, missing:[]};
  }
  const source = new Set(day === japan ? rows.map(row=>row.id) : day.sourceIds);
  const missing = [...source].filter(id=>!received.has(id));
  const extra = [...received].filter(id=>!source.has(id));
  if (extra.length) return {label:'대조 확인 필요',style:'attention',reason:'원천에 없는 CRM 접수번호 '+extra.join(', '),source:source.size,received:received.size,missing};
  return {label:missing.length?'누락':'도착 완료',style:missing.length?'missing':'done',
    reason:missing.length?'완료 대장에서 모의 CRM에 없는 접수번호를 확인했습니다.':'원천과 모의 CRM의 모든 접수번호가 일치합니다.',
    source:source.size,received:received.size,missing};
}
function renderOverview() {
  const now = headquartersNow();
  byId('hqTime').textContent='본사 기준 2026-12-07 '+localClock(now,'Asia/Seoul')+' 서울';
  byId('later').textContent=later?'이전 본사 시각 보기':'본사 시각 2시간 진행';
  const states=days.map(day=>assessDay(day,now));
  byId('counts').innerHTML=['누락','현지 확인 필요','마감 대기'].map(label=>
    '<div class="metric">'+label+'<strong>'+states.filter(state=>state.label===label).length+'</strong><small>법인 영업일</small></div>').join('');
  byId('ledger').innerHTML=days.map((day,index)=>{
    const state=states[index];
    const links=state.missing.map(id=>'<a class="receipt" href="#detail/'+id+'">'+id+' 상세 보기</a>').join(' ');
    const review=day===japan&&!state.missing.length?'<a class="receipt" href="#detail">복구 이력 보기</a>':'';
    const source=state.source===null?'미확정':state.source+'건';
    return '<article class="day"><div class="bar"><h3>'+day.name+' <small>'+day.day+'</small></h3><b class="badge '+state.style+'">'+state.label+'</b></div>'
      +'<p>'+day.city+' 현재 '+localClock(now,day.zone)+' / 해당 영업일 현지 마감 '+localClock(new Date(day.deadline),day.zone)+'</p>'
      +'<dl><div><dt>원천 완료 통보</dt><dd>'+(day.complete?'수신':'미수신')+'</dd></div><div><dt>원천 최종 접수</dt><dd>'+source+'</dd></div>'
      +'<div><dt>모의 CRM 수신</dt><dd>'+state.received+'건</dd></div><div><dt>누락 접수</dt><dd>'+(state.source===null?'판정 보류':state.missing.length+'건')+'</dd></div></dl>'
      +'<p>'+state.reason+'</p>'+links+review+'</article>';
  }).join('');
}
function navigate() {
  const match=/^#detail(?:\/(VOC-\d+))?$/.exec(location.hash);
  const active=Boolean(match);
  byId('overview').hidden=active;
  byId('detail').hidden=!active;
  if (active) {
    const id=match[1];
    byId('channel').value=id?'채팅':'전체';
    byId('status').value=id&&!cases.has(id)?'전달 대기':'전체';
    recordView();
    for (const row of document.querySelectorAll('.record')) {
      if (id && row.querySelector('summary').textContent.startsWith(id)) row.open=true;
    }
    byId('back').focus();
  } else {
    renderOverview();
    if (location.hash) byId('later').focus();
  }
  window.scrollTo(0,0);
}
byId('later').onclick=()=>{later=!later;renderOverview();};
// Begin with an interrupted batch whose connection has already recovered.
advance();
advance();
window.addEventListener('hashchange',navigate);
navigate();
