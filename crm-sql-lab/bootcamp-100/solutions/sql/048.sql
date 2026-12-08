WITH h AS
  (SELECT *,
          LAG(team) OVER(PARTITION BY case_id
                         ORDER BY started_at, event_id) AS prev,
          LAG(team, 2) OVER(PARTITION BY case_id
                            ORDER BY started_at, event_id) AS prev2
   FROM handoffs)
SELECT case_id,
       event_id
FROM h
WHERE team = prev2
  AND team <> prev
ORDER BY case_id,
         event_id;
