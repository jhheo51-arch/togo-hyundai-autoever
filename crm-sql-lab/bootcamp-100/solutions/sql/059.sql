SELECT customer_id,
       CASE
           WHEN consent IS NULL THEN 'unknown_consent'
           WHEN consent = 0 THEN 'denied'
           WHEN email IS NULL
                OR TRIM(email) = '' THEN 'missing_email'
           ELSE 'eligible'
       END AS reason
FROM customers
ORDER BY customer_id;
