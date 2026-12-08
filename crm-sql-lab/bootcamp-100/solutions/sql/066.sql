WITH w AS
  (SELECT c.case_id,
          ROUND(COALESCE(SUM((JULIANDAY(MIN('2026-12-07 12:00:00', b.ends_at)) - JULIANDAY(MAX(c.opened_at, b.starts_at))) * 1440), 0), 1) AS minutes
   FROM cases c
   LEFT JOIN business_calendar b ON b.ends_at > c.opened_at
   AND b.starts_at < '2026-12-07 12:00:00'
   WHERE c.opened_at <= '2026-12-07 12:00:00'
   AND NOT EXISTS
       (SELECT 1
        FROM activities a
        WHERE a.case_id = c.case_id
          AND a.actor = 'agent'
          AND a.visibility = 'public'
          AND a.happened_at <= '2026-12-07 12:00:00')
   GROUP BY c.case_id)
SELECT case_id,
       minutes
FROM w
WHERE minutes > 90
ORDER BY minutes DESC,
         case_id;
