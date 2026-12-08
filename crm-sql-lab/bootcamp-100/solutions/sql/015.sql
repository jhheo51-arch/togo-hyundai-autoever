SELECT customer_id,
       consent
FROM customers
WHERE consent = 0
  OR consent IS NULL
ORDER BY customer_id;
