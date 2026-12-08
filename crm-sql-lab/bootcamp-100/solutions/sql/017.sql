SELECT customer_id,
       LOWER(TRIM(email)) AS normalized_email
FROM customers
ORDER BY customer_id;
