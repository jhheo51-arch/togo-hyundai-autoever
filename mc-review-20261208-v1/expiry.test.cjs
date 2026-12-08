const test=require('node:test'),assert=require('node:assert/strict');
const M=require('./validation.js');
test('consent withdrawal invalidates approval; exclusion yields no-audience, never sendable',()=>{
 const s=M.fixture('healthy'),a=structuredClone({...M.validate(s),signature:M.signature(s)}),original=JSON.stringify(a);
 assert.ok(M.approvalCurrent(a,s));s.customers[0].consent=false;assert.equal(M.approvalCurrent(a,s),false);assert.equal(M.validate(s).verdict,'발송 보류');
 s.targets=[];assert.equal(M.validate(s).verdict,'대상 없음');assert.equal(M.approvalCurrent({...M.validate(s),signature:M.signature(s)},s),false);assert.equal(JSON.stringify(a),original);
 s.customers[0].consent=true;s.targets=M.fixture('healthy').targets;assert.equal(M.validate(s).verdict,'검증 통과');
});
test('new quote invalidates approval; metadata-only fix still held, generation passes; stale receipt preserves pass',()=>{
 const s=M.fixture('healthy'),a={...M.validate(s),signature:M.signature(s)};
 s.events.push({...s.events[1],received:'12:20'});assert.ok(M.approvalCurrent(a,s));
 s.events.push({...s.events[0],v:4,option:'프리미엄 오디오'});assert.equal(M.approvalCurrent(a,s),false);assert.equal(M.validate(s).verdict,'발송 보류');
 Object.assign(s.targets[0],{v:4,option:'프리미엄 오디오'});s.emails['S-101'].v=4;assert.equal(M.validate(s).verdict,'발송 보류');
 s.emails['S-101'].body=M.bodyFor(s.targets[0]);assert.equal(M.validate(s).verdict,'검증 통과');assert.equal(M.approvalCurrent(a,s),false);
});
