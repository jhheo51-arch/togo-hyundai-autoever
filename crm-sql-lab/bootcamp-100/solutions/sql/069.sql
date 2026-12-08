SELECT r.reservation_id,
       r.customer_id,
       r.scheduled_at
FROM reservations r
JOIN customers c ON c.customer_id = r.customer_id
JOIN dealers d ON d.dealer_id = c.dealer_id
WHERE r.status = 'booked'
  AND (d.market <> 'JP'
       OR EXISTS
         (SELECT 1
          FROM dealer_snapshot s
          WHERE s.reservation_id = r.reservation_id))
ORDER BY r.reservation_id;
