"""Rebuild the browser fixtures from the five input CSV files (not expected.csv)."""
import csv
import json
from pathlib import Path

root = Path(__file__).resolve().parents[1]
data = {}
for name in ['scope', 'dealer_snapshot', 'crm_baseline', 'crm_candidate', 'received_events']:
    with (root / 'data' / '20261207_v1' / (name + '.csv')).open(encoding='utf-8-sig', newline='') as source:
        data[name] = list(csv.DictReader(source))
output = '/* Generated from data/20261207_v1 CSV. Fictional only. */\n(function(root){const data='
output += json.dumps(data, ensure_ascii=False, indent=2)
output += ';if(typeof module!=="undefined"&&module.exports)module.exports=data;else root.ReservationFixtures=data;})(globalThis);\n'
(root / 'shared' / 'fixtures.js').write_text(output, encoding='utf-8')
