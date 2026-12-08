SELECT MIN(opened_at) AS first_opened,
       MAX(opened_at) AS last_opened
FROM cases;
