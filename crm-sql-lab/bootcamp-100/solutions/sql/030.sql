WITH states(status) AS (
                        VALUES ('Open'),('Closed'),('Pending'))
SELECT s.status,
       COUNT(c.case_id) AS case_count
FROM states s
LEFT JOIN cases c ON c.status = s.status
GROUP BY s.status
ORDER BY s.status;
