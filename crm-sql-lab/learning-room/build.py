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
db=sqlite3.connect(':memory:')
db.executescript((BOOT/'data/setup.sql').read_text(encoding='utf-8'))
metadata=json.loads((BOOT/'data/questions-sql.json').read_text(encoding='utf-8'))
for lesson in sorted((BOOT/'lessons').glob('*.md')):
    text=lesson.read_text(encoding='utf-8')
    module=int(lesson.name[:2])
    module_title=text.splitlines()[0].split('|',1)[1].strip()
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
payload=dict(version=1,questions=questions,advanced=json.loads((LAB/'advanced/curriculum.json').read_text(encoding='utf-8')))
(DIST/'course.json').write_text(json.dumps(payload,ensure_ascii=False),encoding='utf-8')
shutil.copy2(BOOT/'data/setup.sql',DIST/'setup.sql')
shutil.copy2(BOOT/'data/crm-training.sqlite3',DIST/'crm-training.sqlite3')
for name in ['index.html','app.js','style.css','sql-worker.js']:
    shutil.copy2(HERE/name,DIST/name)
print('100 problems, 24 advanced tasks and SQLite data packaged.')
