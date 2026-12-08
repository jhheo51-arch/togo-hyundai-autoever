SELECT c.customer_id
FROM customers c
LEFT JOIN cases q ON q.customer_id = c.customer_id
WHERE q.case_id IS NULL
ORDER BY c.customer_id;
