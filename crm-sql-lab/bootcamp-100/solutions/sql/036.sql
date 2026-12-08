SELECT case_id,
       MIN(happened_at) AS first_reply
FROM activities
WHERE actor = 'agent'
  AND visibility = 'public'
GROUP BY case_id
ORDER BY case_id;
