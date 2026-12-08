SELECT c.customer_id,
       COUNT(q.case_id) AS case_count
FROM customers c
LEFT JOIN cases q ON q.customer_id = c.customer_id
GROUP BY c.customer_id
ORDER BY c.customer_id;
