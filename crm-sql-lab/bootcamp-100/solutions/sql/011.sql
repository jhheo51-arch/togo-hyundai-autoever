SELECT case_id
FROM cases
WHERE status = 'Open'
  AND priority = 'High'
ORDER BY case_id;
