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
 assert.equal(E.release(s).verdict,'배포 가능');
});
