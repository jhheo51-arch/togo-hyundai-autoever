WITH r AS
  (SELECT case_id,
          MIN(happened_at) AS t
   FROM activities
   WHERE actor = 'agent'
     AND visibility = 'public'
   GROUP BY case_id)
SELECT b.day,
       MAX(c.opened_at, b.starts_at) AS overlap_start,
       MIN(r.t, b.ends_at) AS overlap_end
FROM cases c
JOIN r ON r.case_id = c.case_id
JOIN business_calendar b ON b.ends_at > c.opened_at
AND b.starts_at < r.t
WHERE c.case_id = 'C01'
ORDER BY b.day;
