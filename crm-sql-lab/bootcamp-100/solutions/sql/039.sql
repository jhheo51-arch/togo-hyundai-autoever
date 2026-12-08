SELECT d.market,
       COUNT(*) AS unanswered
FROM cases c
JOIN customers u ON u.customer_id = c.customer_id
JOIN dealers d ON d.dealer_id = u.dealer_id
WHERE NOT EXISTS
    (SELECT 1
     FROM activities a
     WHERE a.case_id = c.case_id
       AND a.actor = 'agent'
       AND a.visibility = 'public')
GROUP BY d.market
ORDER BY d.market;
