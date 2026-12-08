SELECT case_id,
       opened_at
FROM cases
WHERE priority = 'High'
ORDER BY case_id;
