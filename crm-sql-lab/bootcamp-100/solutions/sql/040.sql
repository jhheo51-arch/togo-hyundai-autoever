SELECT c.case_id,
       MIN(a.happened_at) AS any_first,
       MIN(CASE
               WHEN a.actor = 'agent'
                    AND a.visibility = 'public' THEN a.happened_at
           END) AS public_first
FROM cases c
JOIN activities a ON a.case_id = c.case_id
GROUP BY c.case_id
HAVING any_first IS NOT public_first
ORDER BY c.case_id;
