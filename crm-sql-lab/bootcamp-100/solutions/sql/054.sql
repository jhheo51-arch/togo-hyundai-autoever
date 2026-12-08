SELECT d.reservation_id
FROM dealer_snapshot d
WHERE NOT EXISTS
    (SELECT 1
     FROM reservations r
     WHERE r.reservation_id = d.reservation_id
       AND r.status = 'booked')
ORDER BY d.reservation_id;
