SELECT customer_id,
       LOWER(TRIM(email)) AS email
FROM customers
WHERE consent = 1
  AND email IS NOT NULL
  AND TRIM(email) <> ''
ORDER BY customer_id;
