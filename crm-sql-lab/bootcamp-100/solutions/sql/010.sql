SELECT case_id,
       customer_id,
       priority
FROM cases
WHERE status = 'Open'
ORDER BY opened_at,
         case_id;
