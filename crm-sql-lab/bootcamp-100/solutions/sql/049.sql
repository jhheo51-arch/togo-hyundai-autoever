WITH d AS
  (SELECT DATE(opened_at) AS day,
          COUNT(*) AS n
   FROM cases
   GROUP BY DATE(opened_at))
SELECT day,
       n,
       SUM(n) OVER(
                   ORDER BY day ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS cumulative
FROM d
ORDER BY day;
