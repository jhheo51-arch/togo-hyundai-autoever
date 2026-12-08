WITH r AS
  (SELECT case_id,
          MIN(happened_at) AS first_reply
   FROM activities
   WHERE actor = 'agent'
     AND visibility = 'public'
   GROUP BY case_id)
SELECT c.case_id,
       c.opened_at,
       r.first_reply
FROM cases c
LEFT JOIN r ON r.case_id = c.case_id
ORDER BY c.case_id;
