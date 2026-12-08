"""기본 정답과 기준 시각 반례를 확인합니다. 실제 실습 DB를 수정하지 않습니다."""
import csv
import json
from pathlib import Path
import re
import sqlite3
import unittest

ROOT = Path(__file__).resolve().parents[1]
CUTOFF = '2026-12-07 12:00:00'


class SQLBoundaryTests(unittest.TestCase):
    def setUp(self):
        self.db = sqlite3.connect(':memory:')
        self.addCleanup(self.db.close)
        self.db.executescript((ROOT / 'data/setup.sql').read_text(encoding='utf-8'))

    def query(self, number):
        return self.db.execute(
            (ROOT / f'solutions/sql/{number:03}.sql').read_text(encoding='utf-8')
        ).fetchall()

    def add_reply(self, at, actor='agent', visibility='public'):
        self.db.execute('INSERT INTO activities VALUES (?,?,?,?,?)',
                        ('M10', 'C02', at, actor, visibility))

    def test_original_results_and_all_answer_copies(self):
        """70문제의 코드, 문제 자료, 해설 코드 모두 같은 기대 결과여야 합니다."""
        metadata = json.loads((ROOT / 'data/questions-sql.json').read_text(encoding='utf-8'))
        answers = '\n'.join(p.read_text(encoding='utf-8') for p in sorted((ROOT / 'answers').glob('*.md')))
        for item in metadata:
            n = item['id']
            with (ROOT / f'data/expected-{n:03}.csv').open(encoding='utf-8', newline='') as f:
                expected = list(csv.reader(f))
            section = re.search(rf'^## 문제 {n:03}\n(.*?)(?=^## 문제 |\Z)', answers, re.M | re.S)[1]
            answer_query = re.search(r'~~~sql\n(.*?)\n~~~', section, re.S)[1]
            queries = [item['query'], answer_query,
                       (ROOT / f'solutions/sql/{n:03}.sql').read_text(encoding='utf-8')]
            for label, query in zip(['문제 자료', '해설', '코드 파일'], queries):
                with self.subTest(number=n, source=label):
                    cursor = self.db.execute(query)
                    actual = [[column[0] for column in cursor.description]]
                    actual.extend([str(v) if v is not None else 'NULL' for v in row] for row in cursor)
                    self.assertEqual(expected, actual)

    def test_future_handoff_does_not_add_future_or_negative_minutes(self):
        self.db.execute('INSERT INTO handoffs VALUES (?,?,?,?)',
                        ('H5', 'C01', 'AfterNoon', '2026-12-07 13:00:00'))
        self.assertEqual([
            ('C01', 'H1', 'Sales', 60.0), ('C01', 'H2', 'Support', 60.0),
            ('C01', 'H3', 'Sales', 60.0), ('C02', 'H4', 'Support', 180.0)
        ], self.query(47))
        self.assertEqual([('Support', 240.0), ('Sales', 120.0)], self.query(67))

    def test_handoff_at_cutoff_has_no_elapsed_segment(self):
        self.db.execute('INSERT INTO handoffs VALUES (?,?,?,?)',
                        ('H5', 'C01', 'AtNoon', CUTOFF))
        self.assertEqual(4, len(self.query(47)))
        self.assertEqual([('Support', 240.0), ('Sales', 120.0)], self.query(67))

    def test_future_reply_cannot_change_past_unanswered_status(self):
        self.add_reply('2026-12-07 13:00:00')
        for n in [42, 65]:
            with self.subTest(number=n):
                self.assertEqual([('C02', 180.0), ('C04', 120.0), ('C06', 60.0)], self.query(n))
        self.assertEqual([('C02', 180.0), ('C04', 120.0)], self.query(66))

    def test_reply_at_cutoff_counts_as_answered(self):
        self.add_reply(CUTOFF)
        for n in [42, 65]:
            with self.subTest(number=n):
                self.assertEqual([('C04', 120.0), ('C06', 60.0)], self.query(n))
        self.assertEqual([('C04', 120.0)], self.query(66))

    def test_future_case_is_not_yet_in_waiting_list(self):
        self.db.execute('INSERT INTO cases VALUES (?,?,?,?,?)',
                        ('C07', 'A', '2026-12-07 13:00:00', 'High', 'Open'))
        for n in [42, 65, 66]:
            with self.subTest(number=n):
                self.assertNotIn('C07', dict(self.query(n)))

    def test_case_at_cutoff_is_waiting_for_zero_minutes(self):
        self.db.execute('INSERT INTO cases VALUES (?,?,?,?,?)',
                        ('C07', 'A', CUTOFF, 'High', 'Open'))
        for n in [42, 65]:
            with self.subTest(number=n):
                self.assertEqual(0.0, dict(self.query(n))['C07'])
        self.assertNotIn('C07', dict(self.query(66)))

    def test_exact_ninety_minutes_does_not_exceed_target(self):
        self.db.execute("UPDATE cases SET opened_at='2026-12-07 10:30:00' WHERE case_id='C04'")
        self.assertEqual(90.0, dict(self.query(65))['C04'])
        self.assertEqual([('C02', 180.0)], self.query(66))

    def test_internal_note_does_not_count_as_public_reply(self):
        self.add_reply('2026-12-07 10:00:00', visibility='internal')
        for n in [42, 65, 66]:
            with self.subTest(number=n):
                self.assertEqual(180.0, dict(self.query(n))['C02'])


if __name__ == '__main__':
    unittest.main()
