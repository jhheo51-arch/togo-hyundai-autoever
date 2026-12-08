importScripts('vendor/sql-wasm.js');
let engine;
onmessage=async ({data})=>{
 let db,stmt;
 try{
  engine=engine||await initSqlJs({locateFile:f=>'vendor/'+f});
  db=new engine.Database();db.run(data.setup);db.run('PRAGMA query_only=ON');
  const stripped=data.code.replace(/--[^\n]*/g,'').replace(/\/\*[\s\S]*?\*\//g,'').trim();
  if(!/^(SELECT|WITH)\b/i.test(stripped)||/\b(ATTACH|DETACH|PRAGMA)\b/i.test(stripped))throw Error('이 학습실에서는 SELECT 또는 WITH로 시작하는 조회만 실행합니다.');
  const iter=db.iterateStatements(data.code);const next=iter.next();
  if(next.done)throw Error('실행할 조회가 없습니다.');
  stmt=next.value;const columns=stmt.getColumnNames();const values=[];
  while(stmt.step()){if(values.length>=2000)throw Error('결과가 2,000행을 넘었습니다. 조건을 좁혀 주세요.');values.push(stmt.get());}
  if(!iter.next().done)throw Error('한 번에 SQL 한 문장만 실행해 주세요.');
  if(!columns.length)throw Error('조회 결과의 열이 없습니다.');
  postMessage({ok:true,columns,values});
 }catch(e){postMessage({ok:false,error:String(e.message||e)});}finally{try{db?.close();}catch{}}
};
