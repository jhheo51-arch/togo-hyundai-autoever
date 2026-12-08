const byId = id => document.getElementById(id);
const steps = [
  ['정상 수신', '채팅 신규 접수는 현재 분에 0건입니다. 연결 신호는 정상입니다.', '채팅 수신 중단'],
  ['채팅 수신 중단', '전화는 계속 전달됩니다. 채팅 원천에 쌓인 상담을 아래에서 확인하세요.', '채팅 연결 복구'],
  ['연결 복구, 상담 전달 대기', '연결 신호가 돌아왔습니다. 대기 중인 상담을 재전송하세요.', '대기 상담 재전송'],
  ['복구 완료', '대기 상담을 전달했습니다. 같은 묶음을 다시 보내 중복 생성을 검사하세요.', '중복 재전송 검사'],
  ['중복 검사 완료', '같은 원천 접수번호는 기존 Case를 유지했습니다. 각 상담을 열어 처리 이력을 확인하세요.', '처음부터 다시 보기']
];
const channels = ['전화','채팅'];
const time = minute => '09:' + String(minute).padStart(2,'0');
let stage, minute, rows, cases, signals, batch;
function receive(row) {
  row.attempts.push(minute);
  if (!cases.has(row.id)) cases.set(row.id,{id:'CASE-' + (1001 + cases.size),minute});
}
function add(channel, subject, connected) {
  const row = {id:'VOC-' + (101 + rows.length), channel, subject, minute, attempts:[]};
  rows.push(row);
  if (connected) receive(row);
}
function tick(chatConnected) {
  minute++;
  signals['전화'].push(true);
  signals['채팅'].push(chatConnected);
}
function reset() {
  stage=0; minute=-1; rows=[]; cases=new Map(); batch=[];
  signals={'전화':[], '채팅':[]};
  tick(true); add('채팅','충전 내역 문의',true);
  tick(true); add('전화','정비 이력 확인',true);
  tick(true);
}
function advance() {
  if (stage===4) {
    reset();
    advance();
    advance();
    location.hash='overview';
    return;
  }
  else {
    stage++;
    if (stage===1) {
      tick(false); add('채팅','정비 완료 알림 문의',false);
      tick(false); add('전화','서비스센터 위치 문의',true);
      tick(false); add('채팅','차량 앱 연결 문의',false);
      batch=rows.filter(row=>!cases.has(row.id));
    } else {
      tick(true);
      if (stage>=3) batch.forEach(receive);
    }
  }
  render();
}
function recordView() {
  const selected=rows.filter(row=>(byId('channel').value==='전체'||byId('channel').value===row.channel)
    &&(byId('status').value==='전체'||byId('status').value===(cases.has(row.id)?'기록 생성':'전달 대기')));
  byId('records').innerHTML=selected.slice().sort((a,b)=>Number(cases.has(a.id))-Number(cases.has(b.id)) || a.minute-b.minute).map(row=>{
    const c=cases.get(row.id);
    return '<details class="record"><summary>'+row.id+'　'+row.channel+'　'+row.subject+'　<span class="'+(c?'':'pending')+'">'+(c?'기록 생성':'전달 대기')+'</span></summary><p>원천 접수 '+time(row.minute)+'<br>'+(c?'CRM 수신 및 생성 '+time(c.minute)+' / '+c.id:'CRM 수신 전 / 대기 '+(minute-row.minute)+'분')+'<br>전송 이력 '+(row.attempts.map(time).join(', ')||'없음')+'</p></details>';
  }).join('')||'<p>선택한 조건에 해당하는 상담이 없습니다.</p>';
}
function render() {
  const [title,story,action]=steps[stage];
  byId('clock').textContent=time(minute); byId('stage').textContent=title; byId('story').textContent=story; byId('advance').textContent=action;
  const pending=rows.filter(row=>!cases.has(row.id));
  byId('metrics').innerHTML=[['원천 접수',rows.length+'건','09:00 이후 누적'],['모의 CRM 기록',cases.size+'건','고유 Case 기준'],['전달 대기',pending.length+'건',pending.length?'최장 '+(minute-pending[0].minute)+'분 대기':'대기 상담 없음']].map(([label,value,note])=>'<div class="metric">'+label+'<strong>'+value+'</strong><small>'+note+'</small></div>').join('');
  byId('channels').innerHTML=channels.map(ch=>{
    const data=signals[ch], last=data.lastIndexOf(true);
    const cells=Array.from({length:9},(_,i)=>{const mark=i>=data.length?['','□','예정']:data[i]?['ok','■','수신']:['lost','×','미수신'];return '<i class="'+mark[0]+'" title="'+time(i)+' '+mark[2]+'">'+mark[1]+'</i>';}).join('');
    return '<div class="channel"><div><b>'+ch+' / '+(data[minute]?'연결 정상':'신호 중단')+'</b><small>마지막 신호 '+time(last)+'　현재 분 신규 접수 '+rows.filter(r=>r.channel===ch&&r.minute===minute).length+'건</small></div><div class="signals" aria-label="'+ch+' 연결 신호 이력">'+cells+'</div></div>';
  }).join('');
  recordView();
}
function download() {
  const lines=[['접수번호','채널','문의','접수시각','모의 Case','생성시각','전송시각 이력'],...rows.map(r=>{const c=cases.get(r.id);return [r.id,r.channel,r.subject,time(r.minute),c?.id||'전달 대기',c?time(c.minute):'',r.attempts.map(time).join(' / ')];})];
  const url=URL.createObjectURL(new Blob(['\uFEFF'+lines.map(line=>line.join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
  const link=document.createElement('a');link.href=url;link.download='가상상담이력-'+time(minute).replace(':','')+'.csv';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
byId('advance').onclick=()=>{
  if (stage===2) byId('status').value='전체';
  advance();
  renderOverview();
};
byId('channel').onchange=recordView;
byId('status').onchange=recordView;
byId('export').onclick=download;
reset();render();
