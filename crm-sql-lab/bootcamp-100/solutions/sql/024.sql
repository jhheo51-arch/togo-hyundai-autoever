SELECT customer_id,
       COUNT(*) AS case_count
FROM cases
GROUP BY customer_id
ORDER BY customer_id;
