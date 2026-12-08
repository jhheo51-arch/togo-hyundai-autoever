SELECT case_id,
       opened_at
FROM cases
WHERE opened_at >= '2026-12-07 00:00:00'
  AND opened_at < '2026-12-08 00:00:00'
ORDER BY case_id;
