SELECT case_id,
       event_id,
       team,
       started_at,
       LEAD(started_at) OVER(PARTITION BY case_id
                             ORDER BY started_at, event_id) AS next_start
FROM handoffs
ORDER BY case_id,
         started_at,
         event_id;
