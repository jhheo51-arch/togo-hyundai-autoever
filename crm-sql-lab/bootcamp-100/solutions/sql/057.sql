SELECT customer_id,
       COUNT(*) AS booked_count
FROM reservations
WHERE status = 'booked'
GROUP BY customer_id
HAVING COUNT(*) > 1
ORDER BY customer_id;
