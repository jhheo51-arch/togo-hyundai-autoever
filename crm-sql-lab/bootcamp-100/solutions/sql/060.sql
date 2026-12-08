WITH crm AS
  (SELECT *
   FROM reservations
   WHERE status = 'booked'),
     keys AS
  (SELECT reservation_id
   FROM crm
   UNION SELECT reservation_id
   FROM dealer_snapshot)
SELECT k.reservation_id,
       CASE
           WHEN d.reservation_id IS NULL THEN 'crm_only'
           WHEN r.reservation_id IS NULL THEN 'dealer_only'
           WHEN r.scheduled_at <> d.scheduled_at THEN 'time_mismatch'
           ELSE 'match'
       END AS result
FROM keys k
LEFT JOIN crm r ON r.reservation_id = k.reservation_id
LEFT JOIN dealer_snapshot d ON d.reservation_id = k.reservation_id
ORDER BY k.reservation_id;
