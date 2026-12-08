'use strict';
let startStep=0,warmupCode='',warmupResult='',warmupComment='',warmupResultData=null;
function renderStart(){
 const pages=[
  `<h2>1. 표, 행, 열부터 읽습니다</h2><p>CRM은 고객과 상담, 예약 정보를 관리하는 시스템입니다. SQL은 그 자료에서 필요한 내용을 찾아 달라고 쓰는 문장입니다. 여기서는 실제 고객 대신 가상 자료를 사용합니다.</p>${table(['고객 번호','이름'],[['가상 A','연습 고객'],['가상 B','다른 고객']])}<p>세로 항목인 <b>고객 번호와 이름은 열</b>입니다. 가상 A의 한 줄 기록은 <b>행</b>입니다. 테이블은 이런 표이고, 데이터베이스는 여러 표를 모아 둔 보관함입니다.</p><p>지금 할 행동: 표의 열은 몇 개이고 고객 기록은 몇 행인지 소리 내어 말해 보세요.</p><details><summary>내 설명 확인하기</summary><p>열 2개, 제목을 제외한 고객 기록 2행입니다.</p></details>`,
  `<h2>2. 설치 없이 첫 문장을 실행합니다</h2><p>아래는 001번 정답이 아닌 실행 방법 연습입니다. 입력칸에 한 줄을 직접 쓰고 실행하세요.</p><pre>SELECT 1 AS practice;</pre><p><code>SELECT</code>는 값을 보여 달라는 말이고, <code>1</code>은 보여줄 값, <code>AS practice</code>는 결과 열의 이름을 practice로 붙인다는 뜻입니다. <code>;</code>는 문장 끝입니다. 키보드를 영어 입력으로 바꾸고 기호도 그대로 입력합니다.</p><label for="warmup-code">연습 문장</label><textarea id="warmup-code" spellcheck="false">${esc(warmupCode)}</textarea><button id="warmup-run">연습 실행</button><div id="warmup-result" role="status" aria-live="polite">${warmupResult}</div><label for="warmup-comment">연습 번호, 예상값과 실제 결과 메모</label><textarea id="warmup-comment">${esc(warmupComment)}</textarea><div class="actions"><button id="warmup-download-code">연습 코드 내려받기</button><button id="warmup-download-result">연습 결과 CSV 받기</button><button id="warmup-download-note">연습 기록 내려받기</button></div><p class="small">이 연습 입력은 새로고침 후 복원되지 않습니다. 마치기 전에 파일로 저장하세요.</p><div class="links">${link('STUDY-FLOW.md','공부와 GitHub 등록 전체 순서')}${link('learning-room/support/README.md','막힐 때 작은 보충 문제')}</div><p>위 SELECT 1 예제의 기대 결과: practice라는 열에 숫자 1이 한 행 나옵니다. 보충 문제를 풀 때는 해당 M 문제의 기대값과 비교합니다. 다음에는 숫자만 2로 바꾸어 결과가 바뀌는지 확인하세요. 이 실행은 100문제 진도에 포함하지 않습니다.</p>`,
  `<h2>3. 001번을 풀고 파일로 남깁니다</h2><ol><li>001번에서 <b>사용할 표와 열 보기</b>를 열어 customers가 고객 표라는 것을 확인합니다.</li><li><b>이 단원 설명</b>을 읽고 지금 할 행동을 하나씩 수행합니다. 모르면 작은 힌트부터 봅니다.</li><li>직접 작성한 SQL을 실행합니다. <b>기대 결과</b>는 문제에서 요구하는 결과이고, <b>실행 결과</b>는 내 코드가 실제로 읽은 결과입니다.</li><li>코드, 결과 CSV와 학습기록을 각각 내려받아 내 컴퓨터에 저장합니다.</li><li>GitHub 등록은 별도 단계입니다. 아래 저장 안내를 따라 직접 올립니다.</li></ol><p>지금 준비할 것은 웹브라우저뿐입니다. DB Browser 설치는 같은 문제를 내 컴퓨터의 데이터베이스에서도 실행할 때 진행합니다. Salesforce 계정과 Python은 나중 단계에서 준비합니다.</p>${saveChecklist({id:'001',kind:'SQL'})}<button class="primary" data-go="001">001번 직접 풀기</button>`
 ];
 $('#main').innerHTML=`<h1>SQL을 처음 보는 분의 첫 연습</h1><p>한 화면에서 한 행동씩 진행합니다. 언제든 앞 단계로 돌아가거나 문제로 이동할 수 있습니다.</p><section class="panel">${pages[startStep]}<div class="actions"><button id="start-back" ${startStep===0?'disabled':''}>이전 단계</button><span aria-live="polite">${startStep+1} / 3</span><button id="start-next" ${startStep===2?'disabled':''}>다음 단계</button><button data-go="001">연습 건너뛰고 001번</button></div></section>`;
 $('#start-back').onclick=()=>{startStep=Math.max(0,startStep-1);renderStart();};
 $('#start-next').onclick=()=>{startStep=Math.min(2,startStep+1);renderStart();};
 if($('#warmup-code'))$('#warmup-code').oninput=e=>{warmupCode=e.target.value;warmupResult='';warmupResultData=null;$('#warmup-result').textContent='문장을 바꿨습니다. 다시 실행하세요.';};
 if($('#warmup-comment'))$('#warmup-comment').oninput=e=>{warmupComment=e.target.value;};
 if($('#warmup-download-code'))$('#warmup-download-code').onclick=()=>{if(!warmupCode.trim()){notice('직접 쓴 코드가 없습니다.');return;}download('warmup.sql',warmupCode);};
 if($('#warmup-download-result'))$('#warmup-download-result').onclick=()=>{const r=warmupResultData;if(!r?.ok||r.code!==warmupCode){notice('현재 코드의 실행 결과가 없습니다. 먼저 연습 실행을 눌러 주세요.');return;}const rows=[r.columns,...r.values];download('warmup-result.csv','\uFEFF'+rows.map(row=>row.map(x=>'"'+String(x??'NULL').replaceAll('"','""')+'"').join(',')).join('\r\n'),'text/csv;charset=utf-8');};
 if($('#warmup-download-note'))$('#warmup-download-note').onclick=()=>{if(!warmupCode.trim()||!warmupComment.trim()){notice('본인 코드와 연습 메모를 먼저 적어 주세요.');return;}const r=warmupResultData?.code===warmupCode?warmupResultData:null;download('warmup-note.md',`# 첫 연습 또는 보충 문제 기록\n\n## 문제 정의\n\n${warmupComment}\n\n## 문제 해결\n\n\`\`\`sql\n${warmupCode}\n\`\`\`\n\n## 결과 검토\n\n실제 결과: ${r?JSON.stringify(r):'현재 코드 실행 미검증'}\n\n사용 제한: 가상 기초 DB의 실행입니다. 자동 문제 채점이 아닙니다.\n\n앞으로 추진: 본인 예상과 비교하고 원래 문제로 돌아갑니다.\n`);};
 if($('#warmup-run'))$('#warmup-run').onclick=()=>{
  if(!warmupCode.trim()){ $('#warmup-result').textContent='위의 연습 문장을 직접 입력해 주세요.';return;}
  const code=warmupCode;const button=$('#warmup-run');button.disabled=true;const w=new Worker('sql-worker.js');let finished=false;
  const done=v=>{if(finished)return;finished=true;clearTimeout(timer);w.terminate();button.disabled=false;warmupResultData={code,...v};warmupResult=code!==warmupCode?'<p class="info">실행 중 코드가 바뀌었습니다. 현재 코드를 다시 실행하세요.</p>':v.ok?`<p class="ok">실행했습니다. 아래 열 이름과 값을 읽어 보세요.</p>${table(v.columns,v.values)}`:`<p class="error">${esc(errorHelp(v.error))}</p><pre>${esc(v.error)}</pre>`;if(tab==='start'&&$('#warmup-result'))$('#warmup-result').innerHTML=warmupResult;};
  const timer=setTimeout(()=>done({ok:false,error:'조회 시간이 5초를 넘었습니다.'}),5000);
  w.onmessage=e=>done(e.data);w.onerror=()=>done({ok:false,error:'실행 파일을 불러오지 못했습니다. 새로고침한 뒤 다시 실행하세요.'});w.postMessage({code,setup});
 };
}
function schemaHTML(q){
 if(q.kind!=='SQL')return platformHelp(q);
 return `<details><summary>사용할 표와 열 보기</summary><p>표는 여러 기록의 목록, 열은 한 기록의 항목입니다. 아래는 원본 표의 일부이며 문제의 정답 결과가 아닙니다. NULL은 아직 모르는 값입니다. 자료형 TEXT는 글자, INTEGER는 정수라는 뜻입니다.</p>${q.tables.map(name=>{const t=course.tables[name];return `<h3>${esc(name)}: ${esc(t.meaning)}</h3><p>전체 ${t.count}행. 미리보기는 최대 3행입니다.</p>${table(['열 이름','쉬운 뜻','자료형'],t.columns.map(c=>[c.name,c.meaning,c.type]))}${table(t.columns.map(c=>c.name),t.preview)}`;}).join('')}</details><details><summary>이 단원 설명과 문법 읽기</summary><p>${esc(concepts[q.module-1][1])}</p><div class="lesson-text">${esc(course.lessons[q.module-1].explanation)}</div><p>구체적인 예제는 새 탭에서 읽습니다. 이 화면의 작성 내용은 그대로 남습니다.</p>${link('bootcamp-100/SYNTAX-BRIDGES.md','작은 문법 예제 열기')} ${link(q.source,'전체 단원 교재 열기')}</details>`;
}
function platformHelp(q){
 const where=q.number<=80?'Developer Console의 Query Editor':q.number<=90||q.number===96?'Developer Console의 Execute Anonymous':'Developer Console의 클래스 편집기와 테스트 실행 화면';
 return `<div class="info"><b>실행 장소가 바뀝니다.</b><p>이 문제는 웹 학습실의 SQL 실행기로 풀지 않습니다. Salesforce 교육용 조직의 ${where}에서 실행합니다. 기존 SQLite DB와 Salesforce 자료는 별개입니다.</p><ol><li>계정과 CRM100 가상 자료 준비를 끝냅니다.</li><li>아래 교재의 실행 위치를 확인하고 Salesforce에서 코드를 작성합니다.</li><li>실제 결과나 오류를 이 화면의 메모에 복사하고 저장합니다. 실제 고객 자료나 비밀값은 기록하지 않습니다.</li></ol>${link('bootcamp-100/SALESFORCE-START.md','Salesforce 계정과 자료 준비')} ${link(q.source,'이 문제의 실행 위치 확인')}</div>`;
}
function saveChecklist(q){
 return `<details><summary>내 결과를 어디에 저장하나요?</summary><ol><li><b>내 코드 내려받기</b>로 ${q.id}.${q.kind==='SQL'?'sql':q.kind==='SOQL'?'soql':'apex'} 파일을 받습니다.</li><li>${q.kind==='SQL'?'실행 결과 CSV 받기와 학습기록 내려받기도 누릅니다.':'Salesforce에서 실제 실행한 결과를 메모한 뒤 학습기록을 내려받습니다.'}</li><li>파일 탐색기의 다운로드 폴더에서 파일을 찾습니다. 저장 위치를 물으면 기억할 폴더를 선택합니다.</li><li>내 저장소의 <code>crm-sql-lab/bootcamp-100/submissions/</code>로 옮깁니다. submissions는 내 제출물을 보관하는 폴더라는 뜻입니다. 같은 파일이 있으면 이전 풀이를 보존할지 확인합니다.</li><li>아래 GitHub 등록 안내를 따라 업로드하고 온라인에서 파일을 다시 열어 확인합니다. 브라우저 저장과 GitHub 등록은 별개입니다.</li></ol>${link('bootcamp-100/SUBMIT.md','저장소 받기와 GitHub 등록 순서')}<p>저장소를 아직 받지 않았다면 ${link('bootcamp-100/START-HERE.md','첫날 준비')}부터 확인하세요. .sql, .soql, .apex와 .md는 글자 파일, CSV는 표 파일입니다. Apex 클래스는 교재에 따라 .cls 파일에도 반영합니다.</p></details>`;
}
function errorHelp(message){
 if(/no such table/i.test(message))return '표 이름을 찾지 못했습니다. 사용할 표와 열 보기에서 FROM 뒤 이름의 철자를 확인하세요.';
 if(/no such column/i.test(message))return '열 이름을 찾지 못했습니다. 표에 있는 열 이름인지 확인하세요. 글자 값을 조건으로 썼다면 작은따옴표도 확인하세요.';
 if(/syntax error|incomplete input|unrecognized token/i.test(message))return '문장 형식을 읽지 못했습니다. 영어 입력, 쉼표, 작은따옴표, 괄호와 명령 순서를 하나씩 확인하세요.';
 if(/5초/.test(message))return '조회가 끝나지 않아 중단했습니다. 반복과 연결 조건을 줄여 다시 실행하세요. 원본 가상 자료는 바뀌지 않았습니다.';
 return '아래 오류 원문을 확인하세요. 한 번에 한 문장만 실행하고, 막히면 내 코드와 오류를 함께 보여 주세요.';
}
function differenceMessage(q,v){
 const want=q.expected[0];
 if(JSON.stringify(want)!==JSON.stringify(v.columns))return `열 이름 또는 순서가 다릅니다. 기대: ${want.join(', ')} / 실제: ${v.columns.join(', ')}. 사용할 표와 열, AS 별칭을 확인하세요.`;
 if(v.values.length!==q.expectedValues.length)return `행 수가 다릅니다. 기대 ${q.expectedValues.length}행, 실제 ${v.values.length}행입니다. WHERE 조건과 JOIN에서 빠지거나 늘어난 기록을 확인하세요.`;
 for(let i=0;i<v.values.length;i++)for(let j=0;j<want.length;j++)if(JSON.stringify(v.values[i][j])!==JSON.stringify(q.expectedValues[i][j]))return `${i+1}번째 행의 ${want[j]} 값이 처음으로 다릅니다. 기대 ${JSON.stringify(q.expectedValues[i][j])}, 실제 ${JSON.stringify(v.values[i][j])}. 정렬, 공백, NULL과 계산 기준을 확인하세요.`;
 return '기대 결과와 차이가 있습니다. 열, 행과 값을 순서대로 확인하세요.';
}

const selfChecks=[
 ['행과 열은 무엇이 다른가요?','WHERE와 ORDER BY는 각각 결과의 무엇을 바꾸나요?','다른 고객 번호가 들어와도 내 코드가 동작하나요?'],
 ['NULL, 0과 빈 문자열을 왜 구별하나요?','동의가 미확인인 고객을 포함할 때 어떤 근거가 필요한가요?','조건 두 개를 AND와 OR로 연결하면 누가 달라지나요?'],
 ['한 행은 고객, 법인 또는 집계 중 무엇을 뜻하나요?','비율의 분모가 0이면 어떤 결과를 보여야 하나요?','COUNT(*)와 COUNT(열)의 차이를 예로 설명할 수 있나요?'],
 ['JOIN 뒤 행이 늘어날 수 있는 이유는 무엇인가요?','답변이 없는 문의도 남기려면 무엇을 확인하나요?','자동 알림과 공개 상담원 답변을 왜 구분하나요?'],
 ['조회 기준 시각 뒤의 이력을 포함하면 무엇이 틀리나요?','같은 시각의 이력이 두 개면 정렬 기준은 무엇인가요?','아직 끝나지 않은 담당 구간은 어디까지 계산하나요?'],
 ['명단 건수가 같아도 내용이 다를 수 있나요?','원본에 없다는 이유로 취소를 확정할 수 있나요?','예약 번호와 고객 번호를 섞으면 어떤 오류가 생기나요?'],
 ['달력 시간과 영업시간은 왜 다른가요?','시간 누락을 0분으로 표시해도 되나요?','작은 데이터에서 맞은 것과 운영 성능 검증은 어떻게 다른가요?'],
 ['SQL의 표와 SOQL의 객체는 어떻게 연결되나요?','내 조직의 Id가 교재와 달라도 되는 이유는 무엇인가요?','이 사이트의 직접 확인 버튼이 Salesforce 실행을 검증하나요?'],
 ['List, Set과 Map을 고르는 이유를 설명할 수 있나요?','코드의 입력과 출력은 각각 무엇인가요?','빈 입력이나 중복 입력에서는 어떤 결과를 기대하나요?'],
 ['본인 메서드의 역할을 정답 없이 설명할 수 있나요?','assert가 실제로 확인하는 값은 무엇인가요?','한 번 성공한 것과 반복 실행 및 권한 검증은 무엇이 다른가요?']
];
function moduleCheckpoint(q){
 if(q.number%10!==0)return '';
 return `<details class="self-check"><summary>다음 단원 전, 혼자 설명해 보기</summary><p>정답을 닫고 아래 질문에 본인 말로 답해 보세요. 아래 메모에 설명과 부족한 부분을 남깁니다. 결과 일치와 이해도는 별개입니다.</p><ol>${selfChecks[q.module-1].map(v=>`<li>${esc(v)}</li>`).join('')}</ol><button data-retry="R${String(q.module).padStart(2,'0')}">이 단원 새 데이터로 재도전</button><p>${link('learning-room/support/README.md','같은 개념이 어렵다면 작은 보충 문제')} ${link('STUDY-FLOW.md','풀이와 등록 전체 순서')}</p><p>설명하기 어렵다면 해당 단원 첫 문제로 돌아가 작은 입력으로 다시 실행합니다. 자동 통과나 점수 판정은 하지 않습니다.</p></details>`;
}
