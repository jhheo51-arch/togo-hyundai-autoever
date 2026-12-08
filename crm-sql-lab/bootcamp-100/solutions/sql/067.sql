WITH h AS
  (SELECT *,
          LEAD(started_at) OVER(PARTITION BY case_id
                                ORDER BY started_at, event_id) AS next_start
   FROM handoffs)
SELECT team,
       ROUND(SUM((JULIANDAY(MIN(COALESCE(next_start, '2026-12-07 12:00:00'), '2026-12-07 12:00:00')) - JULIANDAY(started_at)) * 1440), 1) AS total_minutes
FROM h
WHERE started_at < '2026-12-07 12:00:00'
GROUP BY team
ORDER BY total_minutes DESC,
         team;
