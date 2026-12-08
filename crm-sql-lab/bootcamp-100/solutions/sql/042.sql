SELECT c.case_id,
       ROUND((JULIANDAY('2026-12-07 12:00:00') - JULIANDAY(c.opened_at)) * 1440, 1) AS waiting_minutes
FROM cases c
WHERE c.opened_at <= '2026-12-07 12:00:00'
AND NOT EXISTS
    (SELECT 1
     FROM activities a
     WHERE a.case_id = c.case_id
       AND a.actor = 'agent'
       AND a.visibility = 'public'
       AND a.happened_at <= '2026-12-07 12:00:00')
ORDER BY waiting_minutes DESC,
         c.case_id;
