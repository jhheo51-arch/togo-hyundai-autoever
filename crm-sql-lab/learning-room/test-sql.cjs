const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const root=__dirname;
const init=require('./dist/vendor/sql-wasm.js');
const setup=fs.readFileSync(path.join(root,'dist/setup.sql'),'utf8');
const course=JSON.parse(fs.readFileSync(path.join(root,'dist/course.json'),'utf8'));
async function execute(code,inputSetup=setup){let result;const context={importScripts:()=>{},initSqlJs:()=>init({locateFile:f=>path.join(root,'dist/vendor',f)}),postMessage:v=>{result=JSON.parse(JSON.stringify(v));}};vm.createContext(context);vm.runInContext(fs.readFileSync(path.join(root,'sql-worker.js'),'utf8'),context);await context.onmessage({data:{code,setup:inputSetup}});return result;}
(async()=>{for(const q of course.questions.filter(x=>x.kind==='SQL')){const r=await execute(q.answer);assert.equal(r.ok,true,`${q.id}: ${r.error}`);assert.deepEqual(r.columns,q.expected[0],q.id);assert.deepEqual(r.values,q.expectedValues,q.id);}console.log('SQL engine: 70 expected results passed');
const drills=JSON.parse(fs.readFileSync(path.join(root,'support/drills.json'),'utf8'));
for(const d of drills.filter(x=>x.kind==='SQL')){const r=await execute(d.answer);assert.equal(r.ok,true,d.id);assert.deepEqual(r.columns,d.columns,d.id);assert.deepEqual(r.values,d.expected,d.id);}
assert.equal(drills.length,6);console.log('Support exercises: 4 SQL expected results and 6 problem definitions passed');
for(const q of course.retries.filter(x=>x.kind==='SQL')){const r=await execute(q.answer,q.setup);assert.equal(r.ok,true,q.id);assert.deepEqual(r.columns,q.expectedColumns,q.id);assert.deepEqual(r.values,q.expectedValues,q.id);}
console.log('Retry SQL engine: 7 independent fixtures and expected results passed');
const variants=[
 ["INSERT INTO new_customers VALUES ('N15','추가 고객','KR');",[['N11','새 고객 가'],['N12','새 고객 나'],['N15','추가 고객']]],
 ["INSERT INTO retry_contacts VALUES ('P27',' plus@example.invalid ',1);",[['P21','learn@example.invalid'],['P26','next@example.invalid'],['P27','plus@example.invalid']]],
 ["INSERT INTO retry_cases VALUES ('Q36','Pending',NULL);",[['Closed',1],['Open',3],['Pending',2]]],
 ["INSERT INTO retry_tickets VALUES ('T44');",[['T41','2026-12-10 09:12:00'],['T42',null],['T43',null],['T44',null]]],
 ["INSERT INTO retry_handoffs VALUES ('H56','T51','2026-12-10 14:00:00');",[['H51',90],['H52',90],['H54',45]]],
 ["INSERT INTO crm_new VALUES ('B65','2026-12-10 16:00:00'); INSERT INTO dealer_new VALUES ('B65','2026-12-10 16:00:00');",[['B61','crm_only'],['B62','match'],['B63','time_mismatch'],['B64','dealer_only'],['B65','match']]],
 ["UPDATE retry_business SET ends_at='2026-12-11 17:50:00' WHERE starts_at='2026-12-11 09:00:00';",[['W71',35]]]
];
for(let i=0;i<7;i++){const q=course.retries[i];const r=await execute(q.answer,q.setup+variants[i][0]);assert.equal(r.ok,true,q.id);assert.deepEqual(r.values,variants[i][1],q.id+' changed input');}
console.log('Retry SQL engine: 7 changed-input cases passed');

for(const code of ['WITH RECURSIVE n(x) AS (SELECT 1 UNION ALL SELECT x+1 FROM n WHERE x<2001) SELECT x FROM n;','DELETE FROM customers;','SELECT 1; SELECT 2;','WITH c AS (SELECT 1) DELETE FROM customers;','SELECT bad_column FROM customers;','PRAGMA query_only=OFF;','SELECT 1; ATTACH DATABASE ":memory:" AS other;']){const r=await execute(code);assert.equal(r.ok,false,code);}console.log('Rejected: writes, multiple statements, invalid column and settings changes');
assert.equal(course.retries.length,10);assert.deepEqual(course.retries.map(q=>q.module),[1,2,3,4,5,6,7,8,9,10]);assert.equal(course.retries[7].kind,'SOQL');assert.equal(course.retries[8].kind,'Apex');assert.equal(course.retries[9].kind,'Apex');
assert.equal(course.questions.length,100);assert.equal(course.advanced.length,24);assert.equal(course.questions[70].task.startsWith('CRM100'),true);console.log('Course package: 100 problems, 24 advanced tasks passed');
})().catch(e=>{console.error(e);process.exitCode=1;});
