SELECT case_id,
       opened_at
FROM cases
ORDER BY opened_at DESC,
         case_id
LIMIT 2;
