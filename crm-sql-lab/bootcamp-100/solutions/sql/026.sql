SELECT COUNT(*) AS total,
       SUM(CASE
               WHEN priority = 'High' THEN 1
               ELSE 0
           END) AS high_count
FROM cases;
