const test=require('node:test'),assert=require('node:assert/strict');
const E=require('./reservation-engine.js'),data=require('./fixtures.js');
const make=id=>E.fixture(data,id);
test('prepared independent cases: key-level differences, incomplete scope and allowed change',()=>{
 for(const [id,verdict,count] of [['missing_cancel','고객 보류',1],['same_count','고객 보류',2],['partial','범위 보류',0]]){const r=E.reconcile(make(id));assert.equal(r.verdict,verdict);assert.equal(r.issues.length,count);}
 for(const [id,verdict] of [['release_ok','배포 가능'],['release_regression','배포 보류'],['both_wrong','배포 보류']])assert.equal(E.release(make(id)).verdict,verdict);
 const r=E.release(make('both_wrong'));assert.equal(r.changes.length,0);assert.equal(r.issues.length,2);
});
test('late cancellation is scoped to R1; replay never duplicates R2',()=>{
 const s=make('late_duplicate');s.baseline=[];assert.equal(E.reconcile(s).verdict,'범위 보류');
 E.nextEvent(s);E.nextEvent(s);assert.equal(s.baseline.length,2);E.nextEvent(s);assert.deepEqual(s.baseline.map(r=>r.reservation_id),['R2']);E.nextEvent(s);
 assert.equal(E.reconcile(s).verdict,'통과');assert.equal(s.eventLog.at(-1).status,'중복 무시');
 E.applyEvent(s,s.events.at(-1));assert.equal(s.baseline.length,1);
 E.applyEvent(s,{...s.events[0],event_id:'E-OLD'});assert.equal(s.eventLog.at(-1).status,'이전 순번 무시');assert.equal(s.baseline.length,1);
 E.applyEvent(s,{...s.events.at(-1),scheduled_local:'2026-12-08T11:00:00+09:00'});assert.equal(E.reconcile(s).verdict,'범위 보류');
});
test('fix then review, historical inputs preserved and approvals bound to exact input',()=>{
 for(const id of ['missing_cancel','same_count','release_regression','both_wrong']){
 const s=make(id),release=id.startsWith('release')||id==='both_wrong',check=release?E.release:E.reconcile;
 const before=structuredClone(check(s)),bytes=JSON.stringify(before);if(release)s.candidate=structuredClone(s.dealer);else s.baseline=structuredClone(s.dealer);
 assert.equal(E.canSave(before,s),false);const after=check(s);assert.ok(E.canSave(after,s));assert.equal(JSON.stringify(before),bytes);
 s.scope[0].crm_as_of_utc='2026-12-07T09:00:00Z';assert.equal(E.canSave(after,s),false);assert.notEqual(check(s).verdict,release?'배포 가능':'통과');
 }
});
test('missing vs complete empty source, duplicate keys, mismatched customer/date and equal UTC instants',()=>{
 const s=make('missing_cancel');s.baseline=structuredClone(s.dealer);s.dealer=[];s.baseline=[];assert.equal(E.reconcile(s).verdict,'통과');s.dealer=null;assert.equal(E.reconcile(s).verdict,'범위 보류');
 const d=make('release_ok');d.candidate.push({...d.candidate[0]});assert.equal(E.release(d).verdict,'배포 보류');
 for(const change of [{customer_id:'X'},{scheduled_local:'2026-12-09T14:00:00+09:00'},{reservation_id:''}]){const c=make('release_ok');Object.assign(c.candidate[0],change);assert.equal(E.release(c).verdict,'배포 보류');}
 const c=make('release_ok');c.candidate[0].scheduled_local='2026-12-08T05:00:00Z';assert.equal(E.release(c).verdict,'배포 가능');
});
test('country changes are checked globally even when independent candidate matches',()=>{
 const s=make('release_ok');s.dealer.find(r=>r.market==='ID').scheduled_local='2026-12-08T11:00:00+07:00';s.candidate=structuredClone(s.dealer);const r=E.release(s);assert.equal(r.issues.length,0);assert.equal(r.disallowed.length,1);assert.equal(r.verdict,'배포 보류');
});
test('target date uses the local market day across UTC midnight',()=>{
 const s=make('release_ok');const source=s.dealer.find(r=>r.market==='JP'),candidate=s.candidate.find(r=>r.market==='JP');
 source.scheduled_local='2026-12-08T00:30:00+09:00';candidate.scheduled_local='2026-12-07T15:30:00Z';
 s.baseline.find(r=>r.reservation_id==='R2').scheduled_local=source.scheduled_local;
 s.runs.baseline.input=s.runs.candidate.input=E.inputSignature(s);
 assert.equal(E.release(s).verdict,'배포 가능');
});
test('고객 단위 보류는 일치 예약에도 적용하고 정상 고객은 분리한다',()=>{
 const s=make('mixed_queue'),r=E.reconcile(s);const a=r.customers.find(c=>c.customer==='A'),c=r.customers.find(c=>c.customer==='C');
 assert.ok(a.held);assert.deepEqual(a.reservationKeys.sort(),['JP/J01/R1','JP/J01/R2']);assert.equal(c.held,false);
 const untouched=JSON.stringify(s.baseline.find(x=>x.customer_id==='C'));const plan=E.correctionPlan(s,'JP/A');assert.equal(plan.changes.length,1);assert.ok(E.applyCorrection(s,plan));assert.equal(JSON.stringify(s.baseline.find(x=>x.customer_id==='C')),untouched);assert.equal(E.reconcile(s).verdict,'통과');assert.equal(s.audit.length,1);
});
test('수정안 이후 원본 변경과 임의 수정안은 반영을 거부한다',()=>{
 const s=make('same_count'),p=E.correctionPlan(s,'JP/A');assert.equal(p.changes.length,2);s.dealer[0].scheduled_local='2026-12-08T15:00:00+09:00';const before=JSON.stringify(s.baseline);assert.equal(E.applyCorrection(s,p),false);assert.equal(JSON.stringify(s.baseline),before);
 const forged=E.correctionPlan(s,'JP/A');forged.changes.pop();assert.equal(E.applyCorrection(s,forged),false);
 const partial=make('partial');assert.equal(E.correctionPlan(partial,'JP/A'),null);
});
test('통과 후 독립 원본 변경은 이전 명단 확정을 무효화한다',()=>{
 const s=make('mixed_queue');E.applyCorrection(s,E.correctionPlan(s,'JP/A'));const h=structuredClone(E.reconcile(s));assert.ok(E.canSave(h,s));
 s.dealer.find(r=>r.reservation_id==='R2').scheduled_local='2026-12-08T15:00:00+09:00';assert.equal(E.canSave(h,s),false);assert.equal(E.reconcile(s).verdict,'고객 보류');assert.equal(h.verdict,'통과');
});
test('일본 안의 변경도 예약과 전후값이 명세와 다르면 보류한다',()=>{
 const s=make('jp_unexpected'),r=E.release(s);assert.equal(r.verdict,'배포 보류');assert.equal(r.disallowed[0].key,'JP/J01/R2');assert.equal(r.planned.length,1);const contract=JSON.stringify(s.contract);s.candidate=E.plannedCandidate(s);assert.equal(E.release(s).verdict,'배포 가능');assert.equal(JSON.stringify(s.contract),contract);
});
test('원본과 같아도 사전에 정하지 않은 일본 변경은 통과할 수 없다',()=>{
 const s=make('release_ok');const row={...s.dealer[0],reservation_id:'R5',customer_id:'D'};s.dealer.push(row);s.candidate.push({...row});s.runs.baseline.input=s.runs.candidate.input=E.inputSignature(s);
 const r=E.release(s);assert.equal(r.issues.length,0);assert.equal(r.disallowed[0].key,'JP/J01/R5');assert.equal(r.verdict,'배포 보류');
});
test('입력 ID와 원본 서명이 다른 실행 결과는 비교 승인을 막는다',()=>{
 const s=make('input_mismatch');assert.equal(E.release(s).inputComparable,false);assert.equal(E.release(s).verdict,'배포 보류');s.runs.candidate.inputId=s.contract.inputId;assert.equal(E.release(s).verdict,'배포 가능');s.scope[0].dealer_as_of_utc=s.scope[0].crm_as_of_utc='2026-12-07T09:00:00Z';assert.equal(E.release(s).inputComparable,false);
});
test('두 버전 모두 틀린 경우 독립 원본 차이와 예정 변경 미반영을 따로 남긴다',()=>{
 const s=make('both_wrong'),r=E.release(s);assert.equal(r.changes.length,0);assert.equal(r.missingExpected.length,2);assert.equal(r.issues.length,2);s.candidate=E.plannedCandidate(s);assert.equal(E.release(s).verdict,'배포 가능');
});
test('사전 명세와 수정안은 원본 객체 변경을 따라 바뀌지 않는다',()=>{
 const s=make('both_wrong'),contract=JSON.stringify(s.contract);s.dealer[0].scheduled_local='2026-12-08T15:00:00+09:00';assert.equal(JSON.stringify(s.contract),contract);
 const d=make('same_count'),before=JSON.stringify(d.dealer),p=E.correctionPlan(d,'JP/A');p.changes.find(c=>c.after).after.scheduled_local='2026-12-08T18:00:00+09:00';assert.equal(JSON.stringify(d.dealer),before);assert.equal(E.applyCorrection(d,p),false);
});
