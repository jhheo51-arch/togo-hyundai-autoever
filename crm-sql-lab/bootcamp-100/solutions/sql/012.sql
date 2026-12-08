SELECT case_id,
       priority
FROM cases
WHERE priority IN ('High',
                   'Normal')
ORDER BY case_id;
