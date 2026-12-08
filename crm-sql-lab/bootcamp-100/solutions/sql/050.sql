WITH w AS
  (SELECT d.market,
          c.case_id,
          c.opened_at
   FROM cases c
   JOIN customers u ON u.customer_id = c.customer_id
   JOIN dealers d ON d.dealer_id = u.dealer_id
   WHERE NOT EXISTS
       (SELECT 1
        FROM activities a
        WHERE a.case_id = c.case_id
          AND a.actor = 'agent'
          AND a.visibility = 'public')),
     r AS
  (SELECT *,
          ROW_NUMBER() OVER(PARTITION BY market
                            ORDER BY opened_at, case_id) AS rn
   FROM w)
SELECT market,
       case_id,
       opened_at
FROM r
WHERE rn = 1
ORDER BY market;
