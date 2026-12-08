export const KEY = 'togo-data-recovery-v1';
export const START = '2026-12-07T00:06:00.000Z';
const clone = x => JSON.parse(JSON.stringify(x));
const iso = x => typeof x === 'string' && Number.isFinite(Date.parse(x)) && new Date(x).toISOString() === x;
const row = (id, subject, channel = '채팅') => ({ id, subject, channel });
export function seed() {
  const source = [row('VOC-101','충전 내역 문의'),row('VOC-102','정비 이력 확인','전화'),row('VOC-103','정비 완료 알림 문의'),row('VOC-104','서비스센터 위치 문의','전화'),row('VOC-105','차량 앱 연결 문의')];
  const day = (id, country, city, zone, date, deadline, complete, source, received) => ({ id,country,city,zone,date,deadline,complete,source,received,version:0,checks:[],decisions:[],events:[],lastBatch:[],lateAdded:false });
  return { schema:1, revision:0, now:START, days:[
    day('JP-20261207','일본','도쿄','Asia/Tokyo','2026-12-07','2026-12-07T00:05:00.000Z',true,source,[source[0],source[1],source[3]]),
    day('ID-20261207','인도네시아','자카르타','Asia/Jakarta','2026-12-07','2026-12-07T02:05:00.000Z',false,null,[row('VOC-101','앱 이용 문의')]),
    day('ID-20261204','인도네시아','자카르타','Asia/Jakarta','2026-12-04','2026-12-04T02:05:00.000Z',false,null,[])
  ] };
}
function validRows(rows) { return Array.isArray(rows) && rows.every(r=>r && typeof r.id==='string' && r.id.length>0 && typeof r.subject==='string' && ['전화','채팅'].includes(r.channel)); }
function snapshot(d) { return clone({ complete:d.complete,source:d.source,received:d.received,version:d.version }); }
function validSnapshot(x) { return x && typeof x.complete==='boolean' && (x.complete?validRows(x.source):x.source===null) && validRows(x.received) && Number.isInteger(x.version) && x.version>=0; }
export function validate(s) {
  const fail=()=>{throw new Error('저장 기록의 형식이 올바르지 않습니다. 원본 백업 후 확인해 주세요.');};
  if(!s || s.schema!==1 || !Number.isInteger(s.revision) || s.revision<0 || !iso(s.now) || s.now<START || !Array.isArray(s.days) || s.days.length!==3) fail();
  for(const b of seed().days) {
    const d=s.days.find(x=>x?.id===b.id);
    if(!d || ['country','city','zone','date','deadline'].some(k=>d[k]!==b[k]) || !validSnapshot(d) || typeof d.lateAdded!=='boolean' || !validRows(d.lastBatch) || !Array.isArray(d.checks) || !Array.isArray(d.decisions) || !Array.isArray(d.events)) fail();
    for(const c of d.checks) if(!c || !iso(c.at) || c.at>s.now || !validSnapshot(c.snapshot) || c.version!==c.snapshot.version || c.version>d.version || !c.result || typeof c.result.match!=='boolean' || !['missing','extra','different','duplicates'].every(k=>Array.isArray(c.result[k]))) fail();
    for(const x of d.decisions) if(!x || !['complete','local'].includes(x.kind) || typeof x.reason!=='string' || !x.reason.trim() || !iso(x.at) || x.at>s.now || !validSnapshot(x.snapshot) || x.version!==x.snapshot.version || x.version>d.version || !d.checks.some(c=>c.id===x.checkId && c.version===x.version)) fail();
    for(const e of d.events) if(!e || !iso(e.at) || e.at>s.now || typeof e.text!=='string') fail();
  }
  return s;
}
export function read(storage) {
  let raw;try{raw=storage.getItem(KEY);}catch{throw new Error('브라우저 저장소 접근이 차단되어 있습니다.');}
  if(raw===null)return seed();
  try{return validate(JSON.parse(raw));}catch{throw new Error('저장 기록을 읽을 수 없어 변경을 잠갔습니다. 자동 초기화하지 않습니다. 원본 백업을 내려받아 확인해 주세요.');}
}
const same = (a,b) => a.id===b.id && a.channel===b.channel && a.subject===b.subject;
export function compare(d) {
  const received=new Map(d.received.map(r=>[r.id,r]));
  const duplicateIds = rows => rows.filter((r,i)=>rows.findIndex(x=>x.id===r.id)!==i).map(r=>r.id);
  const duplicates=[...new Set([...duplicateIds(d.received),...duplicateIds(d.source??[])])];
  if(!d.complete)return {match:false,sourceCount:null,receivedCount:received.size,missing:[],extra:[],different:[],duplicates};
  const source=new Map(d.source.map(r=>[r.id,r]));
  const missing=[...source.keys()].filter(id=>!received.has(id));
  const extra=[...received.keys()].filter(id=>!source.has(id));
  const different=[...source.keys()].filter(id=>received.has(id)&&!same(source.get(id),received.get(id)));
  return {match:!missing.length&&!extra.length&&!different.length&&!duplicates.length,sourceCount:source.size,receivedCount:received.size,missing,extra,different,duplicates};
}
export const lastCheck=d=>d.checks.at(-1);
export const lastDecision=d=>d.decisions.at(-1);
export const fresh=(s,d)=>Boolean(lastCheck(d)&&lastCheck(d).version===d.version&&lastCheck(d).at===s.now);
export function status(s,d) {
  const decision=lastDecision(d);
  if(decision&&decision.version!==d.version)return '재검토 필요';
  if(decision?.kind==='complete')return '마감 완료';
  if(decision?.kind==='local')return '현지 확인 필요';
  if(d.lateAdded)return '재검토 필요';
  if(!d.complete)return s.now>=d.deadline?'현지 확인 필요':'마감 대기';
  if(!fresh(s,d))return '재검사 필요';
  return compare(d).match?'판단 대기':'불일치 확인';
}
export function completionBlocks(s,d) {
  const reasons=[];
  if(s.now<d.deadline)reasons.push('아직 현지 마감 전입니다.');
  if(!d.complete)reasons.push('원천 완료 통보가 없어 최종 건수는 미확정입니다.');
  if(!fresh(s,d))reasons.push('현재 자료와 기준 시각으로 재검사해 주세요.');
  if(d.complete&&!compare(d).match)reasons.push('접수번호 또는 상담 내용이 일치하지 않습니다.');
  return reasons;
}
export function reduce(state, action) {
  validate(state);const s=clone(state);const d=s.days.find(d=>d.id===action.dayId);
  if(action.type!=='advance'&&!d)throw new Error('법인 영업일을 선택해 주세요.');
  const event=text=>d.events.push({at:s.now,text});
  if(action.type==='advance')s.now=new Date(Date.parse(s.now)+2*3600000).toISOString();
  else if(action.type==='check') {
    d.checks.push({id:`${d.id}-check-${d.checks.length+1}`,at:s.now,version:d.version,result:compare(d),snapshot:snapshot(d)});
    event('원천과 모의 CRM 재검사');
  } else if(action.type==='resend'||action.type==='replay') {
    if(!d.complete)throw new Error('원천 완료 통보를 먼저 확인해야 재전송할 누락을 확정할 수 있습니다.');
    const result=compare(d);
    if(result.duplicates.length||result.extra.length||result.different.length)throw new Error('중복 또는 내용 불일치는 현지 원본 확인이 필요합니다. 누락 재전송만으로 처리하지 않습니다.');
    const batch=action.type==='replay'?d.lastBatch:d.source.filter(r=>result.missing.includes(r.id));
    if(!batch.length)throw new Error(action.type==='replay'?'다시 보낼 묶음이 없습니다.':'재전송할 누락 접수가 없습니다.');
    let added=0;
    for(const r of batch)if(!d.received.some(x=>x.id===r.id)){d.received.push(clone(r));added++;}
    if(action.type==='resend')d.lastBatch=clone(batch);
    if(added)d.version++;
    event(`${action.type==='replay'?'동일 묶음 재전송':'누락 재전송'} ${batch.length}건 요청, 신규 ${added}건, 중복 ${batch.length-added}건 제외`);
  } else if(action.type==='manifest') {
    if(d.complete)throw new Error('이미 원천 완료 통보가 있습니다.');
    d.source=d.id==='ID-20261207'?[row('VOC-101','앱 이용 문의'),row('VOC-102','예약 확인','전화')]:[row('VOC-101','보증 기간 문의')];
    d.complete=true;d.version++;event('가상 원천 완료 통보 수신');
  } else if(action.type==='late') {
    if(s.now<d.deadline)throw new Error('현지 마감이 지난 뒤 늦은 자료를 수신할 수 있습니다.');
    if(!d.complete)throw new Error('가상 원천 완료 통보를 먼저 수신해 주세요.');
    if(d.lateAdded)throw new Error('이 실습의 늦은 자료는 이미 수신했습니다.');
    const r=row('VOC-LATE-1','마감 뒤 추가된 상담 자료');
    d.source.push(clone(r));d.received.push(clone(r));d.version++;d.lateAdded=true;
    event('마감 후 추가 원천 자료와 모의 CRM 자료 수신. 건수가 맞아도 새 검수와 판단 필요');
  } else if(action.type==='decide') {
    if(!['complete','local'].includes(action.kind)||typeof action.reason!=='string'||!action.reason.trim()||action.reason.length>1000)throw new Error('판단과 이유를 1,000자 이내로 입력해 주세요.');
    if(!fresh(s,d))throw new Error('최신 자료로 재검사한 뒤 판단을 저장해 주세요.');
    if(action.kind==='complete'&&completionBlocks(s,d).length)throw new Error(completionBlocks(s,d).join(' '));
    const check=lastCheck(d);
    if(lastDecision(d)?.checkId===check.id&&lastDecision(d)?.kind===action.kind&&lastDecision(d)?.reason===action.reason.trim())throw new Error('동일한 검사와 판단은 이미 저장했습니다.');
    d.decisions.push({id:`${d.id}-decision-${d.decisions.length+1}`,kind:action.kind,reason:action.reason.trim(),at:s.now,version:d.version,checkId:check.id,snapshot:snapshot(d)});
    event(`${action.kind==='complete'?'완료':'현지 확인 필요'} 판단 저장`);
  } else throw new Error('지원하지 않는 작업입니다.');
  s.revision++;return validate(s);
}
export function commit(storage,action,revision) {
  const current=read(storage);
  if(current.revision!==revision)throw new Error('다른 탭에서 기록이 바뀌었습니다. 입력은 보존했습니다. 최신 기록을 불러온 뒤 다시 확인하세요.');
  const next=reduce(current,action);
  try{storage.setItem(KEY,JSON.stringify(next));}catch{throw new Error('저장에 실패했습니다. 입력을 보존했습니다. 브라우저 권한과 저장 공간을 확인해 주세요.');}
  return next;
}
