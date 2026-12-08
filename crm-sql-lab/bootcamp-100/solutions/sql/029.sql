SELECT DATE(opened_at) AS opened_day,
       COUNT(*) AS case_count
FROM cases
GROUP BY DATE(opened_at)
ORDER BY opened_day;
