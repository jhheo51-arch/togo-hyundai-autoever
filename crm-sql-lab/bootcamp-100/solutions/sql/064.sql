WITH r AS
  (SELECT case_id,
          MIN(happened_at) AS t
   FROM activities
   WHERE actor = 'agent'
     AND visibility = 'public'
   GROUP BY case_id)
SELECT c.case_id,
       ROUND(COALESCE(SUM((JULIANDAY(MIN(r.t, b.ends_at)) - JULIANDAY(MAX(c.opened_at, b.starts_at))) * 1440), 0), 1) AS business_minutes
FROM cases c
JOIN r ON r.case_id = c.case_id
LEFT JOIN business_calendar b ON b.ends_at > c.opened_at
AND b.starts_at < r.t
GROUP BY c.case_id
ORDER BY c.case_id;
