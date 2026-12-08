SELECT COUNT(*) AS joined_rows,
       COUNT(DISTINCT q.case_id) AS distinct_cases
FROM cases q
JOIN activities a ON a.case_id = q.case_id;
