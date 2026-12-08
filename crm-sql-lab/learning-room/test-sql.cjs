const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const root=__dirname;
const init=require('./dist/vendor/sql-wasm.js');
const setup=fs.readFileSync(path.join(root,'dist/setup.sql'),'utf8');
const course=JSON.parse(fs.readFileSync(path.join(root,'dist/course.json'),'utf8'));
async function execute(code){let result;const context={importScripts:()=>{},initSqlJs:()=>init({locateFile:f=>path.join(root,'dist/vendor',f)}),postMessage:v=>{result=JSON.parse(JSON.stringify(v));}};vm.createContext(context);vm.runInContext(fs.readFileSync(path.join(root,'sql-worker.js'),'utf8'),context);await context.onmessage({data:{code,setup}});return result;}
(async()=>{for(const q of course.questions.filter(x=>x.kind==='SQL')){const r=await execute(q.answer);assert.equal(r.ok,true,`${q.id}: ${r.error}`);assert.deepEqual(r.columns,q.expected[0],q.id);assert.deepEqual(r.values,q.expectedValues,q.id);}console.log('SQL engine: 70 expected results passed');
for(const code of ['DELETE FROM customers;','SELECT 1; SELECT 2;','WITH c AS (SELECT 1) DELETE FROM customers;','SELECT bad_column FROM customers;','PRAGMA query_only=OFF;','SELECT 1; ATTACH DATABASE ":memory:" AS other;']){const r=await execute(code);assert.equal(r.ok,false,code);}console.log('Rejected: writes, multiple statements, invalid column and settings changes');
assert.equal(course.questions.length,100);assert.equal(course.advanced.length,24);assert.equal(course.questions[70].task.startsWith('CRM100'),true);console.log('Course package: 100 problems, 24 advanced tasks passed');
})().catch(e=>{console.error(e);process.exitCode=1;});
