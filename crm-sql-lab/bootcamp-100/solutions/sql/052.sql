SELECT a.customer_id AS a_id,
       b.customer_id AS b_id
FROM customers a
JOIN customers b ON LOWER(TRIM(a.email)) = LOWER(TRIM(b.email))
AND a.customer_id < b.customer_id
ORDER BY a_id,
         b_id;
