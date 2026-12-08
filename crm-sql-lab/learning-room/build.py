"""기존 교재를 읽어 정적 학습실 자료를 만듭니다. 학습자 풀이를 읽지 않습니다."""
from pathlib import Path
import csv,json,re,shutil,sqlite3
from decimal import Decimal

HERE=Path(__file__).resolve().parent
LAB=HERE.parent
BOOT=LAB/'bootcamp-100'
DIST=HERE/'dist'
DIST.mkdir(exist_ok=True)
questions=[]
lessons=[]
db=sqlite3.connect(':memory:')
db.executescript((BOOT/'data/setup.sql').read_text(encoding='utf-8'))
metadata=json.loads((BOOT/'data/questions-sql.json').read_text(encoding='utf-8'))
for lesson in sorted((BOOT/'lessons').glob('*.md')):
    text=lesson.read_text(encoding='utf-8')
    module=int(lesson.name[:2])
    module_title=text.splitlines()[0].split('|',1)[1].strip()
    intro=text.split('## 문제 ',1)[0].split('## 새 개념',1)[-1]
    intro=re.sub(r'<details>.*?</details>','',intro,flags=re.S)
    intro=re.sub(r'~~~.*?~~~','',intro,flags=re.S)
    intro=re.sub(r'^## 먼저 따라 입력하기\s*','',intro,flags=re.M)
    intro=re.sub(r'^data/crm-training.sqlite3.*$','',intro,flags=re.M)
    intro=re.sub(r'\[([^\]]+)\]\([^)]+\)',r'\1',intro)
    intro=re.sub(r'^#{1,6} *','',intro,flags=re.M).replace('**','').replace('`','')
    lessons.append(dict(module=module,explanation=intro.strip()))
    for match in re.finditer(r'^## 문제 (\d{3}) \| ([^\n]+)\n(.*?)(?=^## 문제 |\Z)',text,re.M|re.S):
        num=int(match[1]);body=match[3]
        if num<=70:
            task=metadata[num-1]['task'];hint=metadata[num-1]['hint']
            answer=(BOOT/f'solutions/sql/{num:03}.sql').read_text(encoding='utf-8')
            with (BOOT/f'data/expected-{num:03}.csv').open(encoding='utf-8',newline='') as f:
                expected=list(csv.reader(f))
        else:
            lines=body.splitlines()
            task=next(line for line in lines if line.strip() and not line.startswith(('**','1.','2.','3.')))
            hint=re.search(r'<details><summary>힌트</summary>\s*(.*?)\s*</details>',body,re.S)[1]
            ans_text=(BOOT/'answers'/lesson.name).read_text(encoding='utf-8')
            section=re.search(rf'^## 문제 {num:03}\n(.*?)(?=^## 문제 |\Z)',ans_text,re.M|re.S)[1]
            answer='\n\n'.join(re.findall(r'~~~\w*\n(.*?)\n~~~',section,re.S))
            expected=[]
        criteria=re.search(r'\*\*(?:확인 기준|완료 기준)\*\* ([^\n]+)',body)[1]
        steps=re.findall(r'^\d\. (.+)$',body,re.M)[:3]
        expected_values=db.execute(answer).fetchall() if num<=70 else []
        if num<=70:
            assert len(expected_values)==len(expected)-1, f'{num}: CSV 행 수 불일치'
            for actual,known in zip(expected_values,expected[1:]):
                assert len(actual)==len(known)
                for value,cell in zip(actual,known):
                    if isinstance(value,(int,float)):
                        assert Decimal(str(value))==Decimal(cell), f'{num}: CSV 숫자 불일치'
                    else:
                        assert ('NULL' if value is None else str(value))==cell, f'{num}: CSV 값 불일치'
        questions.append(dict(id=f'{num:03}',number=num,title=match[2],module=module,moduleTitle=module_title,kind='SQL' if num<=70 else 'SOQL' if num<=80 else 'Apex',task=task,hint=hint,steps=steps,criteria=criteria,expected=expected,expectedValues=expected_values,answer=answer,source=f'bootcamp-100/lessons/{lesson.name}'))
assert len(questions)==100
meanings={'dealers':'딜러 한 곳','customers':'고객 한 명','cases':'문의 한 건','activities':'상담 활동 한 건','reservations':'CRM 예약 한 건','dealer_snapshot':'딜러 원본의 유효 예약 한 건','handoffs':'문의 담당 시작 이력 한 건','business_calendar':'영업 구간 한 개'}
fields={'dealer_id':'소속 딜러 번호','market':'법인 구분 JP/ID/KR','name':'이름','customer_id':'고객 번호','email':'이메일','consent':'동의 1, 거부 0, 모름 NULL','case_id':'문의 번호','opened_at':'접수 시각','priority':'우선순위','status':'처리 또는 예약 상태','activity_id':'활동 번호','happened_at':'활동 시각','actor':'작성자 agent/bot/customer','visibility':'공개 public, 내부 internal','reservation_id':'예약 번호','scheduled_at':'예약 시각','event_id':'이력 번호','team':'담당팀','started_at':'담당 시작 시각','day':'날짜','starts_at':'영업 시작','ends_at':'영업 종료'}
tables={}
for name,meaning in meanings.items():
    columns=[dict(name=r[1],type=r[2],meaning=fields.get(r[1],r[1])) for r in db.execute(f'PRAGMA table_info({name})')]
    tables[name]=dict(meaning=meaning,columns=columns,count=db.execute(f'SELECT COUNT(*) FROM {name}').fetchone()[0],preview=db.execute(f'SELECT * FROM {name} LIMIT 3').fetchall())
for q in questions:
    q['tables']=list(dict.fromkeys(t for t in re.findall(r'\b(?:FROM|JOIN)\s+(\w+)',q['answer'],re.I) if t in tables)) if q['kind']=='SQL' else []
retries=json.loads((HERE/'retry/problems.json').read_text(encoding='utf-8'))
assert len(retries)==10
(DIST/'retry').mkdir(exist_ok=True)
for q in retries:
    q['tables']={}
    if q['kind']=='SQL':
        temp=sqlite3.connect(':memory:');temp.executescript(q['setup'])
        cur=temp.execute(q['answer'])
        assert [d[0] for d in cur.description]==q['expectedColumns'],q['id']
        assert [list(r) for r in cur.fetchall()]==q['expectedValues'],q['id']
        for name in q['meanings']:
            q['tables'][name]=dict(columns=[r[1] for r in temp.execute(f'PRAGMA table_info({name})')],values=temp.execute(f'SELECT * FROM {name}').fetchall())
        (DIST/'retry'/f"{q['id']}-setup.sql").write_text(q['setup'],encoding='utf-8')
        # 별도 입력 DB를 메모리 원본에서 갱신합니다.
        target=DIST/'retry'/f"{q['id']}.sqlite3"
        with sqlite3.connect(target) as out:
            if list(out.iterdump()) != list(temp.iterdump()):
                temp.backup(out)
        temp.close()
    if q['prep']:
        (DIST/'retry'/f"{q['id']}-setup.apex").write_text(q['prep'],encoding='utf-8')
payload=dict(version=1,questions=questions,lessons=lessons,tables=tables,retries=retries,advanced=json.loads((LAB/'advanced/curriculum.json').read_text(encoding='utf-8')))
(DIST/'course.json').write_text(json.dumps(payload,ensure_ascii=False),encoding='utf-8')
shutil.copy2(BOOT/'data/setup.sql',DIST/'setup.sql')
shutil.copy2(BOOT/'data/crm-training.sqlite3',DIST/'crm-training.sqlite3')
for name in ['index.html','app.js','beginner.js','retry.js','style.css','sql-worker.js']:
    shutil.copy2(HERE/name,DIST/name)
print('100 problems, 24 advanced tasks and SQLite data packaged.')
