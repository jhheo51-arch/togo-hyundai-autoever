'use strict';
const BASE='https://github.com/jhheo51-arch/togo-hyundai-autoever/blob/master/crm-sql-lab/';
const KEY='crm-learning-room-v1';
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const link=(p,t)=>`<a href="${BASE+encodeURI(p)}" target="_blank" rel="noopener">${esc(t)}</a>`;
let course,setup,tab='concept',selected='001',moduleFilter=1,solo=false,worker=null;
let state={version:1,records:{},advanced:{},last:'001'};
function validBackup(data){
 const object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
 if(!object(data)||data.version!==1||!object(data.records)||!object(data.advanced))return false;
 if(data.last!==undefined&&!(typeof data.last==='string'&&/^\d{3}$/.test(data.last)&&Number(data.last)>=1&&Number(data.last)<=100))return false;
 if(data.retries!==undefined){if(!object(data.retries))return false;for(const [id,r] of Object.entries(data.retries)){if(!/^R(0[1-9]|10)$/.test(id)||!validBackup({version:1,records:{'001':r},advanced:{}}))return false;}}
 for(const [id,r] of Object.entries(data.records)){
  if(!/^\d{3}$/.test(id)||Number(id)<1||Number(id)>100||!object(r)||typeof r.code!=='string'||typeof r.note!=='string'||!Array.isArray(r.attempts))return false;
  if(['help','solution','manual'].some(k=>r[k]!==undefined&&typeof r[k]!=='boolean'))return false;
  if(r.checkedCode!==undefined&&r.checkedCode!==null&&typeof r.checkedCode!=='string')return false;
  if(r.step!==undefined&&(!Number.isInteger(r.step)||r.step<0||r.step>2))return false;
  if(r.attempts.some(x=>!object(x)||typeof x.at!=='string'||typeof x.code!=='string'||typeof x.pass!=='boolean'))return false;
  if(r.result!=null){const v=r.result;if(!object(v)||typeof v.pass!=='boolean'||typeof v.message!=='string')return false;
   if(v.pass&&v.columns===undefined)return false;
   if(v.columns===undefined&&v.values!==undefined)return false;
   if(v.columns!==undefined&&(!Array.isArray(v.columns)||!v.columns.every(x=>typeof x==='string')||!Array.isArray(v.values)||!v.values.every(row=>Array.isArray(row)&&row.length===v.columns.length&&row.every(x=>x===null||typeof x==='string'||typeof x==='number'))))return false;
  }
 }
 return Object.entries(data.advanced).every(([id,r])=>/^A(0[1-9]|1\d|2[0-4])$/.test(id)&&object(r)&&typeof r.note==='string'&&typeof r.checked==='boolean');
}
function persistStudyState(storage,key,value,expectedRaw){
 if(storage.getItem(key)!==expectedRaw)return {ok:false,conflict:true};
 const raw=JSON.stringify(value);storage.setItem(key,raw);return {ok:true,raw};
}
let loadFailed=false,writeBlocked=false,observedRaw=null;
try{const raw=localStorage.getItem(KEY);observedRaw=raw;if(raw){const parsed=JSON.parse(raw);if(!validBackup(parsed))throw Error('기록 형식이 맞지 않습니다.');state=parsed;}}catch(e){loadFailed=true;$('#storage-warning').textContent='기존 기록을 읽지 못해 원본을 덮어쓰지 않습니다. 아래 버튼으로 읽지 못한 원본을 보관하고 복구 도움을 요청하세요. 이번 입력은 메모리에만 남으며 전체 기록 백업은 이번 입력만 담습니다. ';if(observedRaw!==null){const rescue=document.createElement('button');rescue.id='export-damaged';rescue.textContent='읽지 못한 원본 내려받기';rescue.onclick=()=>download('study-unreadable-record.txt',observedRaw);$('#storage-warning').append(rescue);}else{$('#storage-warning').textContent='브라우저 저장 공간에 접근하지 못했습니다. 이번 입력은 메모리에만 보관합니다. 전체 기록 백업으로 내려받고 브라우저의 저장 설정을 확인하세요.';}}
function notice(t){$('#notice').textContent=t;}
function save(){
 if(loadFailed||writeBlocked)return;
 try{const result=persistStudyState(localStorage,KEY,state,observedRaw);
  if(!result.ok){writeBlocked=true;$('#storage-warning').textContent='다른 탭에서 학습 기록이 바뀌었습니다. 기존 기록을 덮어쓰지 않도록 이 탭의 자동 저장을 멈췄습니다. 현재 코드는 내려받거나 전체 기록 백업으로 보관한 뒤 새로고침하세요. 두 백업의 같은 문제는 직접 비교해 합쳐 주세요.';return;}
  observedRaw=result.raw;
 }catch{$('#storage-warning').textContent='브라우저에 저장하지 못했습니다. 현재 내용을 잃지 않도록 전체 기록 백업을 내려받으세요.';}
}
function record(id){return state.records[id]??={code:'',note:'',attempts:[],help:false,solution:false,result:null,checkedCode:null};}
function passed(q){const r=state.records[q.id];return !!(r&&r.result?.pass&&r.checkedCode===r.code);}
function review(q){const r=state.records[q.id];return !!(r&&(r.help||r.solution||r.result?.pass===false));}
function stats(){return `${course.questions.filter(passed).length}/70 SQL 결과 일치`;}
function status(q){const r=state.records[q.id];if(!r)return '미시작';if(passed(q))return r.help||r.solution?'도움 참고 후 일치':'결과 일치';if(r.result?.pass===false)return '다시 확인';if(r.manual)return '직접 확인 기록';return r.code?'작성중':'미시작';}
function table(columns,values){return `<div class="table-wrap"><table><thead><tr>${columns.map(v=>`<th scope="col">${esc(v)}</th>`).join('')}</tr></thead><tbody>${values.map(row=>`<tr>${row.map(v=>`<td>${v===null?'NULL':esc(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;}
function download(name,content,type='text/plain'){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([content],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);}
const concepts=[
 ['표에서 필요한 정보 찾기','고객 한 명이 한 행입니다. SELECT로 열을 고르고 WHERE로 행을 거릅니다. 결과의 한 행이 무엇인지부터 읽습니다.'],
 ['없는 값도 의미가 있습니다','NULL은 아직 모르는 값입니다. 거부한 0과 구분하고, 연락처가 없을 때 정상 발송 후보로 넣지 않습니다.'],
 ['숫자의 분모를 먼저 정하기','전체 고객 수와 동의한 고객 수를 따로 센 뒤 비율을 구합니다. 0건인 상태도 표시해야 하는지 먼저 정합니다.'],
 ['연결해도 빠지면 안 되는 기록','고객과 문의를 키로 연결합니다. LEFT JOIN으로 답변이 없는 문의도 남기고, 활동과 공개 답변을 구별합니다.'],
 ['순서와 기준 시각 읽기','이전 담당자와 다음 시작 시각을 읽습니다. 정오 기준 보고서에 오후의 답변과 담당 시간이 섞이지 않게 합니다.'],
 ['건수가 같아도 내용은 다릅니다','CRM과 딜러의 예약 번호를 양방향으로 대조합니다. 누락과 시간 차이를 구분하고 동일 이메일은 중복 후보로만 봅니다.'],
 ['운영 기준을 계산에 넣기','금요일 10분과 월요일 10분을 합하는 영업시간 계산을 연습합니다. 수정 뒤 남은 오류도 별도로 확인합니다.'],
 ['Salesforce에서 데이터 읽기','SOQL은 Account, Contact, Case의 관계를 조회합니다. 이 사이트에서는 실행하지 않고 Developer Console의 실제 결과를 기록합니다.'],
 ['값을 받아 판단하는 코드','Apex의 변수, 조건문, List, Set, Map을 배우고 조회 결과를 처리합니다. 실행 장소는 Salesforce입니다.'],
 ['기능을 만들고 다시 시험하기','메서드를 저장한 뒤 호출하고 기대값을 비교합니다. 빈값, 경계, 200건, 재실행을 시험합니다. 테스트 통과와 실무 준비도는 다릅니다.']
];
const menuNames=['SQL 첫 조회','조건과 NULL','묶어서 계산','연결과 첫 응답','순서와 이력','데이터 검수','영업시간과 종합','SOQL 조회','Apex 첫 코드','함수와 테스트'];
function render(){
 document.body.dataset.view=tab;
 $('#tabs').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tab===tab)));
 $('#modules').innerHTML=concepts.map((v,i)=>`<button data-module="${i+1}" aria-label="${i+1}단원 ${esc(course.questions[i*10].moduleTitle)}" title="${esc(course.questions[i*10].moduleTitle)}" class="${moduleFilter===i+1?'active':''}">${String(i+1).padStart(2,'0')} ${esc(menuNames[i])}</button>`).join('');
 if(tab==='retry')renderRetry();else if(tab==='start')renderStart();else if(tab==='concept')renderConcept();else if(tab==='advanced')renderAdvanced();else renderPractice();
 $('#main').scrollTop=0;
}
let homeFilter='all',homePage=0;
function renderConcept(){
 const filtered=concepts.map((v,i)=>({v,i})).filter(({i})=>homeFilter==='all'||(homeFilter==='sql'?i<7:i>=7));
 const pageSize=window.innerWidth<=760?3:window.innerHeight>=1000?2:1;
 const totalPages=Math.ceil(filtered.length/pageSize);homePage=Math.max(0,Math.min(homePage,totalPages-1));
 const list=filtered.slice(homePage*pageSize,(homePage+1)*pageSize);
 const done=course.questions.filter(passed).length;
 const reviewCount=course.questions.filter(review).length;
 $('#main').innerHTML=`<section class="launch-grid" aria-label="학습 시작"><article class="launch-card launch-blue"><div><span class="launch-label">처음이라면 여기부터</span><h2>SQL 첫 연습</h2><p>첫 문장을 직접 실행합니다.</p><button data-tab="start">첫 연습 시작</button></div><div class="shape shape-disks" aria-hidden="true"><i></i><i></i><i></i></div></article><article class="launch-card launch-cyan"><div><span class="launch-label">내 손으로 배우는 문법</span><h2>100문제 풀기</h2><p>입력하고 실행하며 배웁니다.</p><button data-go="${state.last||'001'}">이어서 풀기</button></div><div class="shape shape-layers" aria-hidden="true"><i></i><i></i><i></i></div></article><article class="launch-card launch-green"><div><span class="launch-label">기초 다음의 개발 경험</span><h2>심화와 프로젝트</h2><p>작은 업무 흐름을 만듭니다.</p><button data-tab="advanced">과정 살펴보기</button></div><div class="shape shape-orbit" aria-hidden="true"><i></i><i></i><i></i></div></article></section><section class="learning-section"><div class="section-heading"><div><h2>나의 학습 과정</h2></div><span class="local-badge">이 브라우저의 기록</span></div><div class="course-tabs" aria-label="학습 과정 필터"><button data-home-filter="all" aria-pressed="${homeFilter==='all'}">전체 과정</button><button data-home-filter="sql" aria-pressed="${homeFilter==='sql'}">SQL 기초</button><button data-home-filter="salesforce" aria-pressed="${homeFilter==='salesforce'}">Salesforce 개발</button></div><div class="course-list"><div class="course-summary"><span>SQL 결과 일치 <b>${done} / 70</b></span><span>다시 볼 문제 <b>${reviewCount}개</b></span><button data-tab="review">내 복습 열기</button></div>${list.map(({v,i})=>`<article class="course-row"><div class="course-tile tile-${i<7?'sql':'sf'}" aria-hidden="true"><span>${i<7?'SQL':i===7?'SOQL':'APEX'}</span><b>${String(i+1).padStart(2,'0')}</b></div><div class="course-description"><span class="eyebrow">${i+1}단원 / ${String(i*10+1).padStart(3,'0')}~${String(i*10+10).padStart(3,'0')}</span><h3>${v[0]}</h3><details class="course-overview"><summary>단원 설명</summary><p>${v[1]}</p></details></div><div class="course-actions">${link(course.questions[i*10].source,'개념 읽기')}<button data-go="${course.questions[i*10].id}">직접 풀기</button><button data-retry="R${String(i+1).padStart(2,'0')}">새 데이터</button></div></article>`).join('')}<div class="course-pagination"><span>${filtered.length}개 단원 중 ${homePage*pageSize+1}~${Math.min((homePage+1)*pageSize,filtered.length)} / ${homePage+1}쪽</span><button id="home-previous" ${homePage===0?'disabled':''}>이전 단원 목록</button><button id="home-next" ${homePage===totalPages-1?'disabled':''}>다음 단원 목록</button></div></div></section><details class="getting-ready"><summary>설치와 결과 저장 안내</summary><div><h2>설치 없이 먼저 시작할 수 있어요</h2><p>웹에서 첫 연습을 시작하세요. 로컬 DB 실습과 결과 저장도 안내합니다.</p></div><div class="links">${link('bootcamp-100/START-HERE.md','설치 안내')}${link('STUDY-FLOW.md','공부와 등록 순서')}${link('learning-room/support/README.md','작은 보충 문제')}<a href="crm-training.sqlite3" download>가상 실습 DB 받기</a></div></details>`;
 $('#home-previous').onclick=()=>{homePage--;renderConcept();};$('#home-next').onclick=()=>{homePage++;renderConcept();};
 document.querySelectorAll('[data-home-filter]').forEach(b=>b.onclick=()=>{homeFilter=b.dataset.homeFilter;homePage=0;renderConcept();});
}
window.addEventListener('resize',()=>{if(course&&tab==='concept')renderConcept();});
function renderPractice(){
 const list=course.questions.filter(q=>(!moduleFilter||q.module===moduleFilter)&&(tab!=='review'||review(q)));
 if(!list.some(q=>q.id===selected)&&list.length)selected=list[0].id;
 const q=list.find(q=>q.id===selected);
 $('#main').innerHTML=`<h1>${tab==='review'?'다시 풀어 볼 문제':'100문제 직접 풀기'}</h1><p class="small">${stats()} / 결과 일치는 이해도 평가와 별도입니다. ${tab==='review'?'결과가 다르거나 힌트와 풀이를 참고한 문제가 표시됩니다.':''}</p><div class="toolbar"><label>단원 <select id="module-filter"><option value="0">전체 단원</option>${concepts.map((v,i)=>`<option value="${i+1}" ${moduleFilter===i+1?'selected':''}>${i+1}. ${esc(course.questions[i*10].moduleTitle)}</option>`).join('')}</select></label><label class="solo"><input id="solo" type="checkbox" ${solo?'checked':''}> 혼자 풀기 (힌트와 풀이 숨김)</label></div><div class="number-grid" aria-label="문제 번호">${list.map(x=>`<button data-go="${x.id}" class="${x.id===selected?'selected ':''}${passed(x)?'passed':review(x)?'needs-review':''}" aria-label="${x.id}번 ${esc(status(x))}">${x.id}</button>`).join('')}</div>${!q?'<div class="empty">이 범위에 복습할 문제가 없습니다. 전체 단원을 선택하거나 문제 풀이를 시작하세요.</div>':'<div id="problem"></div>'}`;
 if(q)renderProblem(q);
}
function renderProblem(q){
 const r=record(q.id);state.last=q.id;save();
 $('#problem').innerHTML=`<section class="panel"><span class="badge">${q.kind}</span><span class="badge">${status(q)}</span><h2>${q.id}. ${esc(q.title)}</h2><p>${esc(q.task)}</p>${schemaHTML(q)}<div class="editor-layout"><div><label for="code">내가 작성한 ${q.kind}</label><textarea id="code" spellcheck="false" placeholder="정답을 보기 전에 직접 작성해 보세요.">${esc(r.code)}</textarea><div class="actions">${q.kind==='SQL'?'<button class="primary" id="run">실행하고 결과 확인</button>':'<span class="info">Salesforce에서 직접 실행한 뒤 아래에 결과를 기록하세요.</span>'}<button id="download-code">내 코드 내려받기</button>${q.kind==='SQL'?'<button id="download-result">실행 결과 CSV 받기</button>':''}</div><div id="run-result" role="status" aria-live="polite">${resultHTML(r,q)}</div></div><div><h3>지금 할 행동</h3><p id="step">${esc(q.steps[r.step||0]||'업무 요청을 자기 말로 설명해 보세요.')}</p><div class="actions"><button id="previous-step">이전 단계 보기</button><span id="step-count">${(r.step||0)+1} / ${q.steps.length}</span><button id="next-step">다음 단계 보기</button></div><details><summary>확인 기준과 기대 결과</summary><p>${esc(q.criteria)}</p>${q.expected.length?table(q.expected[0],q.expected.slice(1)):''}</details>${!solo?'<button id="hint">작은 힌트 보기</button><div id="hint-box" hidden></div><div class="actions"><button id="answer">시도한 뒤 풀이 보기</button></div><div id="answer-box" hidden></div>':'<p class="small">혼자 풀기에서는 도움을 표시하지 않습니다.</p>'}<div class="links">${link(q.source,'교재 원문')}${link('bootcamp-100/DATA-GUIDE.md','표와 용어 사전')}</div></div></div></section><section class="panel"><h2>내 설명과 실행 기록</h2><label for="reflection">왜 이 결과인가요? 실제 결과, 오류와 도움받은 내용을 적어 주세요.</label><textarea id="reflection" placeholder="실제로 확인한 것과 아직 확인하지 못한 것을 구분합니다.">${esc(r.note)}</textarea><div class="actions"><button id="download-note">학습기록 내려받기</button>${q.kind!=='SQL'?'<button id="manual">실행 결과 직접 확인 기록</button>':''}${tab==='review'?'<button id="review-done">복습 설명 확인</button>':''}</div>${moduleCheckpoint(q)}${saveChecklist(q)}${tab==='practice'?`<div class="actions">${q.number>1?`<button data-go="${String(q.number-1).padStart(3,'0')}">이전 문제</button>`:''}${q.number<100?`<button data-go="${String(q.number+1).padStart(3,'0')}">다음 문제</button>`:''}</div>`:''}<p class="small">코드와 메모는 입력할 때 이 브라우저에 저장됩니다. 내려받은 파일을 submissions에 옮긴 뒤 GitHub에 직접 등록합니다.</p><details><summary>이전 시도 ${r.attempts.length}개</summary><ul>${r.attempts.map(t=>`<li>${esc(t.at)}: ${t.pass?'결과 일치':'확인 필요'} ${t.help?'(도움 참고)':''}</li>`).join('')||'<li>아직 실행하지 않았습니다.</li>'}</ul></details></section>`;
 let step=Math.min(Math.max(Number(r.step)||0,0),q.steps.length-1);
 $('#code').oninput=e=>{r.code=e.target.value;r.result=null;r.manual=false;save();$('#run-result').innerHTML='<p class="small">코드가 바뀌었습니다. 다시 실행해 확인하세요.</p>';};
 $('#reflection').oninput=e=>{r.note=e.target.value;save();};
 function changeStep(delta){step=Math.min(Math.max(step+delta,0),q.steps.length-1);r.step=step;save();$('#step').textContent=q.steps[step];$('#step-count').textContent=`${step+1} / ${q.steps.length}`;$('#previous-step').disabled=step===0;$('#next-step').disabled=step===q.steps.length-1;}$('#previous-step').onclick=()=>changeStep(-1);$('#next-step').onclick=()=>changeStep(1);changeStep(0);
 if($('#run'))$('#run').onclick=()=>run(q,r);
 if($('#hint'))$('#hint').onclick=()=>{r.help=true;save();$('#hint-box').hidden=false;$('#hint-box').innerHTML=`<p class="info">${esc(q.hint)}</p>`;};
 if($('#answer'))$('#answer').onclick=()=>{if(!r.code.trim()||(q.kind==='SQL'?!r.attempts.length:!r.manual)){notice('먼저 코드를 작성하고 실행을 시도해 주세요. Salesforce 문제는 실제 결과 메모와 직접 확인 기록이 필요합니다.');return;}r.solution=true;save();$('#answer-box').hidden=false;$('#answer-box').innerHTML=`<p class="small">풀이 참고로 기록했습니다. 다음에는 닫고 다시 작성해 보세요.</p><pre>${esc(q.answer)}</pre>`;};
 $('#download-code').onclick=()=>{if(!r.code.trim()){notice('작성한 코드가 없습니다.');return;}download(`${q.id}.${q.kind==='SQL'?'sql':q.kind==='SOQL'?'soql':'apex'}`,r.code);};
 if($('#download-result'))$('#download-result').onclick=()=>{if(!r.result?.columns||r.checkedCode!==r.code){notice('현재 코드의 실행 결과가 없습니다. 먼저 실행하세요.');return;}const csv=[r.result.columns,...r.result.values].map(row=>row.map(v=>'"'+String(v??'NULL').replaceAll('"','""')+'"').join(',')).join('\r\n');download(`${q.id}-result.csv`,'\uFEFF'+csv,'text/csv;charset=utf-8');};
 $('#download-note').onclick=()=>download(`${q.id}-학습기록.md`,noteText(q,r));
 if($('#manual'))$('#manual').onclick=()=>{if(!r.code.trim()||!r.note.trim()){notice('작성한 코드와 실제 실행 결과를 먼저 적어 주세요.');return;}r.manual=true;save();notice('직접 확인 기록을 저장했습니다. 이 사이트가 Salesforce 실행을 검증한 것은 아닙니다.');};
 if($('#review-done'))$('#review-done').onclick=()=>{if(!r.note.trim()||(q.kind==='SQL'?!passed(q):!r.manual)){notice('현재 코드의 결과와 본인 설명을 먼저 확인해 주세요.');return;}r.help=false;r.solution=false;r.reviewedAt=new Date().toISOString();save();renderPractice();notice('본인의 복습 확인을 기록했습니다. 이전 시도 기록은 유지합니다.');};
}
function noteText(q,r){return `# ${q.id} ${q.title}\n\n## 문제 정의\n\n${q.task}\n\n## 문제 해결\n\n\`\`\`${q.kind.toLowerCase()}\n${r.code}\n\`\`\`\n\n${r.note}\n\n## 결과 검토\n\n상태: ${status(q)}\n\n사용 제한: 가상 학습 데이터 기준입니다. Salesforce 결과는 학습자 직접 확인입니다.\n\n앞으로 추진: 다음 재작성에서 도움 없이 같은 결과를 설명합니다.\n\n시도 기록\n${r.attempts.map(x=>`- ${x.at}: ${x.pass?'일치':'확인 필요'}, 도움 ${x.help?'참고':'없음'}`).join('\n')}\n`;}
function resultHTML(r,q){if(!r.result||r.checkedCode!==r.code)return '<p class="small">아직 현재 코드를 검사하지 않았습니다.</p>';const v=r.result;return `<p class="${v.pass?'ok':'error'}">${esc(v.message)}</p>${v.columns?table(v.columns,v.values):''}`;}
function run(q,r){
 if(!r.code.trim()){$('#run-result').innerHTML='<p class="error">SQL을 먼저 작성해 주세요. 처음이라면 개념노트의 첫 연습에서 실행 방법을 배울 수 있습니다.</p>';$('#code').focus();return;}
 if(worker){notice('현재 조회가 끝난 뒤 다시 실행해 주세요.');return;}
 let finished=false;const code=r.code;const button=$('#run');button.disabled=true;$('#run-result').innerHTML='<p class="info">가상 데이터에서 조회하고 있습니다.</p>';
 worker=new Worker('sql-worker.js');
 const timer=setTimeout(()=>finish({ok:false,error:'조회 시간이 5초를 넘었습니다. 조건이나 반복을 줄여 주세요.'}),5000);
 function finish(v){if(finished)return;finished=true;clearTimeout(timer);worker?.terminate();worker=null;button.disabled=false;
  const pass=v.ok&&JSON.stringify(v.columns)===JSON.stringify(q.expected[0])&&JSON.stringify(v.values)===JSON.stringify(q.expectedValues);
  const message=pass?'기대 결과와 일치합니다. 왜 맞는지 아래에 설명해 보세요.':v.ok?differenceMessage(q,v):errorHelp(v.error)+' 오류 원문: '+v.error;
  r.attempts.push({at:new Date().toISOString(),code,pass:!!pass,help:r.help||r.solution,message});
  if(r.code===code){r.result={pass:!!pass,message,columns:v.columns,values:v.values};r.checkedCode=code;}
  save();if(selected===q.id&&(tab==='practice'||tab==='review')&&$('#run-result'))renderPractice();
 }
 worker.onmessage=e=>finish(e.data);worker.onerror=()=>finish({ok:false,error:'실행 도구를 불러오지 못했습니다. 네트워크 또는 파일을 확인한 뒤 다시 시도하세요.'});worker.postMessage({code,setup});
}
function renderAdvanced(){
 $('#main').innerHTML=`<section class="hero"><div class="eyebrow">100문제 다음 단계</div><h1>작은 업무 요청을<br>끝까지 구현하는 연습</h1><p>심화 과제 24개와 프로젝트 2개. 요구사항부터 권한, 연동, 배포와 장애 대응까지 직접 증거를 남깁니다.</p></section><div class="panel"><h2>실무 준비는 결과로 확인합니다</h2><p>이 과정은 즉시 실무 투입을 보장하지 않습니다. 학습자가 구현한 코드와 실제 검증, 다른 사람의 재현으로 준비도를 확인합니다.</p><div class="links">${link('advanced/README.md','전체 학습 순서')}${link('advanced/SETUP.md','환경 준비')}${link('advanced/BRIDGES.md','기술이 바뀔 때 작은 연습')}${link('advanced/READINESS.md','여덟 가지 완료 관문')}${link('advanced/FAILURE-LAB.md','실패와 예외 연습')}</div></div><div class="cards"><section class="card"><div class="eyebrow">프로젝트 1</div><h2>딜러 원본과 CRM 예약 검수</h2><p>가상 입력을 읽고 누락, 중복, 시간 차이를 분류해 결과 파일을 저장합니다.</p>${link('advanced/projects/P1.md','단계별 구현 안내')}</section><section class="card"><div class="eyebrow">프로젝트 2</div><h2>Salesforce 검수와 후속 작업</h2><p>권한, 최신 원본 확인, 재실행과 실패 처리를 갖춘 운영자 흐름을 만듭니다.</p>${link('advanced/projects/P2.md','단계별 구현 안내')}</section></div><div class="cards">${Array.from({length:8},(_,i)=>{const tasks=course.advanced.filter(x=>x.module===i+1);return `<section class="card"><div class="eyebrow">${i+1}단계</div><h2>${esc(tasks[0].moduleTitle)}</h2><div class="task-list">${tasks.map(t=>`<button data-task="${t.id}">${t.id} ${esc(t.title)}${state.advanced[t.id]?.checked?' / 자기확인':''}</button>`).join('')}</div></section>`;}).join('')}</div><section id="advanced-task" class="panel" hidden></section>`;
}
function showTask(id){const t=course.advanced.find(t=>t.id===id);if(!t)return;const r=state.advanced[id]??={note:'',checked:false};const box=$('#advanced-task');box.hidden=false;box.innerHTML=`<span class="badge">${esc(t.job)}</span><h2>${t.id}. ${esc(t.title)}</h2><p class="info">${esc(t.stageNote||'이 과제의 준비 조건을 상세 안내에서 확인하세요.')}</p><p><b>준비할 입력:</b> ${esc(t.input)}</p><ol>${t.steps.map(v=>`<li>${esc(v)}</li>`).join('')}</ol><p><b>완료 기준:</b> ${esc(t.done)}</p><p class="small">저장할 곳: ${esc(t.output)}</p>${link('advanced/'+t.source,'상세 안내')}<label for="evidence">실제 결과와 증거 파일 경로</label><textarea id="evidence">${esc(r.note)}</textarea><div class="actions"><button id="task-check">자기확인 기록</button><button id="task-download">과제 기록 내려받기</button></div><p class="small">구현과 검증은 직접 수행합니다. 이 버튼은 자동 통과 판정이 아닙니다.</p>`;$('#evidence').oninput=e=>{r.note=e.target.value;r.checked=false;save();};$('#task-check').onclick=()=>{if(!r.note.trim()){notice('실제 결과와 증거를 먼저 적어 주세요.');return;}r.checked=true;save();notice('자기확인 기록을 저장했습니다. 독립 검토 완료와는 구분합니다.');};$('#task-download').onclick=()=>download(`${id}-증거.md`,`# ${id} ${t.title}\n\n완료 기준: ${t.done}\n\n${r.note}\n\n상태: ${r.checked?'자기확인':'작성중'}\n`);box.scrollIntoView({behavior:'auto',block:'start'});}
document.addEventListener('click',e=>{const b=e.target.closest('button,a.brand');if(!b)return;if(b.dataset.retry){retrySelected=b.dataset.retry;tab='retry';render();}else if(b.dataset.tab){tab=b.dataset.tab;render();}else if(b.dataset.module){moduleFilter=Number(b.dataset.module);tab='practice';selected=course.questions[(moduleFilter-1)*10].id;render();}else if(b.dataset.go){selected=b.dataset.go;if(tab==='concept'||tab==='advanced'||tab==='start')tab='practice';const q=course.questions.find(q=>q.id===selected);if(moduleFilter&&q.module!==moduleFilter)moduleFilter=q.module;render();}else if(b.dataset.task)showTask(b.dataset.task);else if(b.classList.contains('brand')){e.preventDefault();tab='concept';render();}});
document.addEventListener('change',e=>{if(e.target.id==='module-filter'){moduleFilter=Number(e.target.value);renderPractice();}else if(e.target.id==='solo'){solo=e.target.checked;renderPractice();}});
$('#export-all').onclick=()=>download(`crm-학습백업-${new Date().toISOString().slice(0,10)}.json`,JSON.stringify(state,null,2),'application/json');
$('#restore').onchange=async e=>{const file=e.target.files[0];if(!file)return;try{if(file.size>5000000)throw Error('5MB 이하의 학습 백업 파일을 선택해 주세요.');const data=JSON.parse(await file.text());if(!validBackup(data))throw Error('지원하는 학습 백업 형식이 아닙니다.');let added=0,kept=0;const pending=[];for(const [id,r] of Object.entries(data.records)){if(!course.questions.some(q=>q.id===id)||typeof r.code!=='string'||typeof r.note!=='string'||!Array.isArray(r.attempts)||r.attempts.some(x=>typeof x.at!=='string'||typeof x.code!=='string'))throw Error('문제 기록 형식을 확인해 주세요.');pending.push([id,r]);}for(const [id,r] of Object.entries(data.advanced)){if(!course.advanced.some(t=>t.id===id)||typeof r.note!=='string'||typeof r.checked!=='boolean')throw Error('심화 기록 형식을 확인해 주세요.');}for(const [id,r] of pending){if(state.records[id]&&(state.records[id].code||state.records[id].note||state.records[id].attempts.length)){kept++;continue;}state.records[id]=r;added++;}for(const [id,r] of Object.entries(data.advanced)){if(state.advanced[id]?.note){kept++;continue;}state.advanced[id]=r;added++;}state.retries??={};for(const [id,r] of Object.entries(data.retries||{})){if(state.retries[id]&&(state.retries[id].code||state.retries[id].note||state.retries[id].attempts.length)){kept++;continue;}state.retries[id]=r;added++;}save();render();notice(`${added}개 기록을 가져왔습니다. 기존 내용이 있는 ${kept}개 기록은 덮어쓰지 않았습니다. 가져온 결과는 본인 백업의 기록이며 필요하면 다시 실행해 확인하세요.`);}catch(err){notice('가져오지 못했습니다: '+err.message);}finally{e.target.value='';}};
Promise.all([fetch('course.json',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('교재 파일 응답 오류');return r.json();}),fetch('setup.sql').then(r=>{if(!r.ok)throw Error('가상 데이터 응답 오류');return r.text();})]).then(([c,s])=>{course=c;setup=s;const savedQuestion=course.questions.find(q=>q.id===state.last);if(savedQuestion){selected=savedQuestion.id;moduleFilter=savedQuestion.module;}render();}).catch(e=>{$('#main').innerHTML=`<div class="error">학습 자료를 불러오지 못했습니다. ${esc(e.message)} 페이지를 새로 열거나 GitHub 교재를 이용해 주세요.</div>`;});
