WITH duplicated AS
  (SELECT *
   FROM activities
   UNION ALL SELECT *
   FROM activities
   WHERE activity_id = 'M02')
SELECT case_id,
       MIN(happened_at) AS first_reply
FROM duplicated
WHERE actor = 'agent'
  AND visibility = 'public'
GROUP BY case_id
ORDER BY case_id;
