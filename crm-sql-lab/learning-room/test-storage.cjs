const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync(path.join(__dirname,'app.js'),'utf8');
const prefix=source.slice(0,source.indexOf('let loadFailed=false'));
const context=vm.createContext({});vm.runInContext(prefix,context);
const validate=data=>vm.runInContext(`validBackup(${JSON.stringify(data)})`,context);
const record=()=>({code:'SELECT 1;',note:'본인 기록',attempts:[],help:false,solution:false,result:null,checkedCode:null});
const old={version:1,records:{'001':record()},advanced:{},last:'001'};
assert.equal(validate(old),true);
const current=structuredClone(old);current.retries={R01:record()};current.advanced.A01={note:'요구사항 작성',checked:true};
assert.equal(validate(current),true);
for(const last of ['999','bad',1,null])assert.equal(validate({...old,last}),false);
for(const bad of [null,[],{...record(),attempts:[{at:'today',code:'SQL',pass:'yes'}]},{...record(),manual:'yes'},{...record(),step:99},{...record(),checkedCode:1},{...record(),result:{pass:true,message:'bad'}},{...record(),result:{pass:false,message:'bad',columns:['x'],values:[[]]}}]){
 assert.equal(validate({...old,records:{'001':bad}}),false);
 assert.equal(validate({...old,retries:{R01:bad}}),false);
}
assert.equal(validate({...old,retries:{R99:record()}}),false);
let raw=JSON.stringify(old);const storage={getItem:()=>raw,setItem:(key,value)=>{raw=value;}};
context.storage=storage;context.initialRaw=raw;context.value=current;
let result=vm.runInContext("persistStudyState(storage,'test',value,initialRaw)",context);
assert.equal(result.ok,true);assert.deepEqual(JSON.parse(raw),current);
const newer={...current,last:'002'};raw=JSON.stringify(newer);
const preserved=raw;
result=vm.runInContext("persistStudyState(storage,'test',value,initialRaw)",context);
assert.equal(result.conflict,true);assert.equal(raw,preserved);
context.initialRaw=raw;
storage.setItem=()=>{throw new Error('QuotaExceededError');};
assert.throws(()=>vm.runInContext("persistStudyState(storage,'test',value,initialRaw)",context),/QuotaExceeded/);
assert.equal(raw,preserved);
console.log('Storage: old/new backups accepted, malformed records rejected, stale tab and quota failure preserve existing storage');
