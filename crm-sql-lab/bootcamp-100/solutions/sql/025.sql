SELECT customer_id,
       COUNT(*) AS case_count
FROM cases
GROUP BY customer_id
HAVING COUNT(*) >= 2
ORDER BY customer_id;
