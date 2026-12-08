"""가상 시승 기록에 현행 규칙과 변경안을 적용해 예상 명단과 대조합니다."""
import sqlite3

connection = sqlite3.connect(":memory:")
connection.executescript("""
CREATE TABLE drive(customer TEXT PRIMARY KEY, market TEXT, status TEXT, consent INTEGER);
INSERT INTO drive VALUES
  ('JP-A','JP','completed',1), ('JP-B','JP','reserved',1),
  ('JP-C','JP','reserved',0), ('JP-D','JP','cancelled',1),
  ('ID-A','ID','completed',1), ('ID-B','ID','reserved',1),
  ('ID-C','ID','completed',NULL);
CREATE TABLE rule(version TEXT, market TEXT, status TEXT, PRIMARY KEY(version,market,status));
INSERT INTO rule VALUES ('현행','JP','completed'), ('현행','ID','completed');
INSERT INTO rule SELECT '변경안',market,status FROM rule WHERE version='현행';
INSERT INTO rule VALUES ('변경안','JP','reserved');
""")


def inspect(version):
    return connection.execute("""
        SELECT d.customer, CASE
          WHEN d.consent IS NULL THEN '동의 확인 필요'
          WHEN d.consent = 0 THEN '수신 거부'
          WHEN r.status IS NULL THEN '시승 상태 제외'
          ELSE '대상' END
        FROM drive d LEFT JOIN rule r
          ON r.market=d.market AND r.status=d.status AND r.version=?
        ORDER BY d.customer
    """, (version,)).fetchall()


def check(version, expected):
    rows = inspect(version)
    actual = {customer for customer, reason in rows if reason == '대상'}
    print(version, rows)
    print('예상 밖 포함', sorted(actual - expected), '예상 밖 제외', sorted(expected - actual))
    return actual == expected


baseline = {'JP-A', 'ID-A'}
approved = baseline | {'JP-B'}
if not check('현행', baseline) or not check('변경안', approved):
    raise SystemExit('정상 규칙 검사 실패')

# 일본에만 승인된 변경을 다른 법인에 잘못 적용한 상황을 재현합니다.
connection.execute("INSERT INTO rule VALUES ('변경안','ID','reserved')")
if check('변경안', approved):
    raise SystemExit('법인 간 영향 검사 실패')
print('검사 통과. 잘못 추가된 ID-B를 찾아 변경 승인을 보류했습니다.')
