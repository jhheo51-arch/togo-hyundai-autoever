WITH candidate AS
  (SELECT r.*
   FROM reservations r
   JOIN customers c ON c.customer_id = r.customer_id
   JOIN dealers d ON d.dealer_id = c.dealer_id
   WHERE r.status = 'booked'
     AND (d.market <> 'JP'
          OR EXISTS
            (SELECT 1
             FROM dealer_snapshot s
             WHERE s.reservation_id = r.reservation_id)))
SELECT c.reservation_id,
       c.scheduled_at AS candidate_time,
       s.scheduled_at AS source_time
FROM candidate c
JOIN dealer_snapshot s ON s.reservation_id = c.reservation_id
WHERE c.scheduled_at <> s.scheduled_at
ORDER BY c.reservation_id;
