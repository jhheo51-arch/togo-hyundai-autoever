SELECT case_id,
       event_id,
       team,
       LAG(team) OVER(PARTITION BY case_id
                      ORDER BY started_at, event_id) AS previous_team
FROM handoffs
ORDER BY case_id,
         started_at,
         event_id;
