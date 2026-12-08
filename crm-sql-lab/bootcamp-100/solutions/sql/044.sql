WITH r AS
  (SELECT *,
          ROW_NUMBER() OVER(PARTITION BY case_id
                            ORDER BY happened_at DESC, activity_id DESC) AS rn
   FROM activities)
SELECT case_id,
       activity_id,
       happened_at
FROM r
WHERE rn = 1
ORDER BY case_id;
