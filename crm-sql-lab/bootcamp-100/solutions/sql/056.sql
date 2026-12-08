SELECT
  (SELECT COUNT(*)
   FROM reservations
   WHERE status = 'booked') AS crm_count,

  (SELECT COUNT(*)
   FROM dealer_snapshot) AS dealer_count;
