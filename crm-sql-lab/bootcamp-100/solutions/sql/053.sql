SELECT r.reservation_id
FROM reservations r
WHERE r.status = 'booked'
  AND NOT EXISTS
    (SELECT 1
     FROM dealer_snapshot d
     WHERE d.reservation_id = r.reservation_id)
ORDER BY r.reservation_id;
