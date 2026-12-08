SELECT customer_id,
       COALESCE(LOWER(TRIM(email)), 'unknown') AS email_display
FROM customers
ORDER BY customer_id;
