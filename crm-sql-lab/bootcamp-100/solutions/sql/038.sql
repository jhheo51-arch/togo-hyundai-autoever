SELECT c.case_id
FROM cases c
WHERE NOT EXISTS
    (SELECT 1
     FROM activities a
     WHERE a.case_id = c.case_id
       AND a.actor = 'agent'
       AND a.visibility = 'public')
ORDER BY c.case_id;
