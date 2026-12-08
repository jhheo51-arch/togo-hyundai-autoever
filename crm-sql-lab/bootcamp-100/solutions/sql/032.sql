SELECT q.case_id,
       c.name AS customer_name,
       q.status
FROM cases q
JOIN customers c ON c.customer_id = q.customer_id
ORDER BY q.case_id;
