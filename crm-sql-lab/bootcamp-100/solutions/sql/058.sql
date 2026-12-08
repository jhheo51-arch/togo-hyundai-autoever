SELECT d.reservation_id,
       c.customer_id,
       d.scheduled_at
FROM dealer_snapshot d
JOIN customers c ON c.customer_id = d.customer_id
WHERE c.consent = 1
  AND c.email IS NOT NULL
  AND TRIM(c.email) <> ''
ORDER BY d.reservation_id;
