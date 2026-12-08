"""교재 입력과 수작업 기대값의 일관성 검사. 학습자의 P1 구현 검사가 아닙니다."""
from pathlib import Path
from datetime import datetime
import json, sqlite3

ROOT = Path(__file__).resolve().parent
data = json.loads((ROOT / 'fixtures.json').read_text(encoding='utf-8'))
cases = {c['id']: c for c in data['cases']}
assert len(cases) == len(data['cases']) == 10
dt = lambda s: datetime.fromisoformat(s.replace('Z', '+00:00'))
row = lambda records, key: next(r for r in records if r['reservationId'] == key)
base = cases['baseline']
assert {r['reservationId'] for r in base['crm']} == {'R1','R2','R3','R5'}
assert {r['reservationId'] for r in base['dealer']['records']} == {'R2','R3','R5','R6'}
assert base['expected']['results'] == {'R1':['crm_only'],'R2':['match'],'R3':['time_mismatch'],'R5':['match'],'R6':['dealer_only']}
for c in cases.values():
    assert isinstance(c['dealer']['records'], list)
    assert all(set(['reservationId','customerId','scheduledAt','market','status']) <= r.keys() for r in c['crm']+c['dealer']['records'])
    assert all(r['status']=='booked' for r in c['crm']+c['dealer']['records'])
    if c['expected']['gate']=='ready':
        assert set(c['expected']['results']) == {r['reservationId'] for r in c['crm']+c['dealer']['records']}
    else:
        assert 'results' not in c['expected']
        assert c['expected']['reason']
for key in ['R2','R5']:
    assert dt(row(base['crm'],key)['scheduledAt']) == dt(row(base['dealer']['records'],key)['scheduledAt'])
assert dt(row(base['crm'],'R3')['scheduledAt']) != dt(row(base['dealer']['records'],'R3')['scheduledAt'])
dup=cases['duplicate_key']['dealer']['records']
assert len({r['reservationId'] for r in dup}) < len(dup)
assert cases['incomplete_source']['dealer']['complete'] is False
assert cases['transport_error']['dealer']['transportStatus'] != 'ok'
assert (dt(cases['stale_source']['asOf'])-dt(cases['stale_source']['dealer']['capturedAt'])).total_seconds() > data['maxAgeHours']*3600
assert dt(cases['future_source']['dealer']['capturedAt']) > dt(cases['future_source']['asOf'])
c=cases['same_instant']
assert dt(row(c['crm'],'R2')['scheduledAt']) == dt(row(c['dealer']['records'],'R2')['scheduledAt'])
assert c['expected']['results']['R2']==['match']
c=cases['missing_time']
assert row(c['dealer']['records'],'R2')['scheduledAt'] is None
assert c['expected']['results']['R2']==['unknown_time']
c=cases['customer_mismatch']
assert row(c['crm'],'R2')['customerId'] != row(c['dealer']['records'],'R2')['customerId']
assert c['expected']['results']['R2']==['customer_mismatch']
assert dt(row(cases['unknown_timezone']['dealer']['records'],'R2')['scheduledAt']).tzinfo is None
assert cases['unknown_timezone']['expected']['reason']=='invalid_time'
tasks=json.loads((ROOT/'curriculum.json').read_text(encoding='utf-8'))
assert [t['id'] for t in tasks]==[f'A{i:02}' for i in range(1,25)]
for t in tasks:
    assert len(t['steps'])==3 and t['done'] and t['output']
    assert (ROOT/t['source']).exists()
with sqlite3.connect(ROOT/'practice/baseline.sqlite3') as prepared:
    for name,records in [('lab_crm',base['crm']),('lab_dealer',base['dealer']['records'])]:
        actual=prepared.execute(f'SELECT * FROM {name} ORDER BY reservation_id').fetchall()
        expected=sorted(tuple(r[k] for k in ['reservationId','customerId','scheduledAt','market','status']) for r in records)
        assert actual==expected
    assert prepared.execute('SELECT * FROM lab_batch').fetchone()==('B001',base['dealer']['capturedAt'],base['asOf'],1,'ok')
    rebuilt=sqlite3.connect(':memory:')
    rebuilt.executescript((ROOT/'practice/setup-baseline.sql').read_text(encoding='utf-8'))
    for name in ['lab_crm','lab_dealer','lab_batch']:
        assert rebuilt.execute(f'SELECT * FROM {name}').fetchall()==prepared.execute(f'SELECT * FROM {name}').fetchall()
    rebuilt.close()
print('가상 사례 10개와 심화 과제 24개의 교재 일관성 확인 완료')
