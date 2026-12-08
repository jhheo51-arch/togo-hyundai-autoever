SELECT ROUND(100.0 * SUM(CASE
                             WHEN consent = 1 THEN 1
                             ELSE 0
                         END) / NULLIF(COUNT(*), 0), 1) AS allowed_pct
FROM customers;
