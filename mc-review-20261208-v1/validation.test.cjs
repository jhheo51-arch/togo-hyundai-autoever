const {test}=require('node:test');
const assert=require('node:assert/strict');
const {fixture,validate,bodyFor}=require('./validation.js');

test('기존 시나리오: 입력 갱신만으로 통과하지 않고 제목과 본문까지 맞아야 한다',()=>{
  const input=fixture('stale');
  assert.equal(validate(input).verdict,'발송 보류');
  Object.assign(input.targets[0],{v:3,option:'파노라마 루프'});
  assert.equal(validate(input).verdict,'발송 보류');
  input.emails['S-101'].v=3;
  assert.equal(validate(input).verdict,'발송 보류');
  input.emails['S-101'].body='전기 SUV의 파노라마 루프 옵션으로 견적을 준비했습니다.';
  assert.equal(validate(input).verdict,'검증 통과');
});
test('MC에만 추가된 고객을 합집합에 포함하고 명단 차이와 보류로 센다',()=>{
  const r=validate(fixture('unknown'));
  assert.equal(r.verdict,'발송 보류');
  assert.deepEqual(r.metrics,[1,2,1,0,1]);
  assert.equal(r.records.length,3);
  assert.deepEqual(r.records.find(x=>x.key==='S-999').errors,['MC에만 있음']);
});
test('명단 인원이 같아도 다른 고객으로 바뀌면 양쪽 차이를 잡는다',()=>{
  const input=fixture('healthy');
  input.targets[0].key='S-102';
  const r=validate(input);
  assert.deepEqual(r.metrics,[1,1,2,0,2]);
  assert.equal(r.verdict,'발송 보류');
});
test('중복 키는 첫 행이나 마지막 행의 정상 여부와 무관하게 보류한다',()=>{
  const input=fixture('duplicate');
  for(const rows of [input.targets,[...input.targets].reverse(),[input.targets[0],{...input.targets[0]}]]){
    input.targets=rows;
    const r=validate(input),a=r.records.find(x=>x.key==='S-101');
    assert.equal(r.verdict,'발송 보류');
    assert.equal(r.metrics[1],1);assert.equal(r.rawRows,2);assert.equal(r.metrics[4],1);
    assert.equal(a.target,null);assert(a.errors.includes('MC 구독자 키 중복'));
  }
});
test('본문이 정확해도 잘못된 제목은 통과시키지 않는다',()=>{
  const input=fixture('subject'),r=validate(input),a=r.records[0];
  assert.equal(a.email.body,a.expectedBody);
  assert.equal(r.verdict,'발송 보류');assert(a.subjectMismatch);
  assert.deepEqual(a.errors,['이메일 제목 불일치']);
});
test('실패한 추출과 성공한 빈 명단을 구분한다',()=>{
  const input=fixture('extraction'),r=validate(input);
  assert.equal(r.verdict,'검증 불가');
  assert.deepEqual(r.metrics,[1,null,null,null,null]);assert.equal(r.rawRows,null);
  input.extraction.status='complete';input.targets=[];
  const empty=validate(input);
  assert.equal(empty.verdict,'발송 보류');assert.equal(empty.metrics[1],0);assert.equal(empty.metrics[2],1);
  input.customers[0].consent=false;
  assert.equal(validate(input).verdict,'대상 없음');
});
test('추출 실패에 잔여 행이 있어도 신뢰하지 않는다',()=>{
  const input=fixture('healthy');input.extraction.status='failed';
  assert.equal(validate(input).metrics[1],null);
  assert.equal(validate(input).verdict,'검증 불가');
});
test('본문 누락, 빈 본문, 이메일 결과 누락 모두 검증 불가이며 예외를 던지지 않는다',()=>{
  for(const value of [null,'','  ',undefined]){
    const input=fixture('healthy');input.emails['S-101'].body=value;
    assert.equal(validate(input).verdict,'검증 불가');
    assert(validate(input).records[0].errors.includes('이메일 본문 누락'));
  }
  const input=fixture('healthy');delete input.emails['S-101'];
  assert.equal(validate(input).verdict,'검증 불가');
  assert(validate(input).records[0].errors.includes('이메일 결과 누락'));
});
test('제목 누락과 본문만 정상인 잘못된 버전도 통과시키지 않는다',()=>{
  const input=fixture('healthy');input.emails['S-101'].subject='';
  assert.equal(validate(input).verdict,'검증 불가');
  input.emails['S-101'].subject=input.campaign.subject;input.emails['S-101'].v=2;
  assert.equal(validate(input).verdict,'발송 보류');
});
test('오류를 실제로 수정하면 통과하고 입력과 앞선 스냅샷은 보존된다',()=>{
  for(const scenario of ['unknown','duplicate','subject','extraction','missing']){
    const input=fixture(scenario),before=structuredClone(validate(input)),copy=structuredClone(input);
    validate(input);assert.deepEqual(input,copy);
    const healthy=fixture('healthy');input.targets=healthy.targets;input.extraction=healthy.extraction;
    input.emails['S-101']={subject:input.campaign.subject,template:1,v:3,body:bodyFor(input.targets[0]),generated:'12:01'};
    assert.equal(validate(input).verdict,'검증 통과');
    assert.notEqual(before.verdict,'검증 통과');
  }
});
