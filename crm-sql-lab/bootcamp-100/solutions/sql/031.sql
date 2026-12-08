SELECT c.customer_id,
       d.name AS dealer_name,
       d.market
FROM customers c
JOIN dealers d ON d.dealer_id = c.dealer_id
ORDER BY c.customer_id;
