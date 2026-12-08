WITH r AS
  (SELECT case_id,
          MIN(happened_at) AS t
   FROM activities
   WHERE actor = 'agent'
     AND visibility = 'public'
   GROUP BY case_id)
SELECT c.case_id,
       ROUND((JULIANDAY(r.t) - JULIANDAY(c.opened_at)) * 1440, 1) AS elapsed_minutes
FROM cases c
LEFT JOIN r ON r.case_id = c.case_id
ORDER BY c.case_id;
