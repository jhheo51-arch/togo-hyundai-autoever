SELECT r.reservation_id,
       r.scheduled_at AS crm_time,
       d.scheduled_at AS dealer_time
FROM reservations r
JOIN dealer_snapshot d ON d.reservation_id = r.reservation_id
WHERE r.status = 'booked'
  AND r.scheduled_at <> d.scheduled_at
ORDER BY r.reservation_id;
