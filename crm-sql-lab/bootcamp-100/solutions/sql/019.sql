SELECT customer_id,
       CASE
           WHEN consent = 1 THEN 'allowed'
           WHEN consent = 0 THEN 'denied'
           ELSE 'unknown'
       END AS consent_label
FROM customers
ORDER BY customer_id;
