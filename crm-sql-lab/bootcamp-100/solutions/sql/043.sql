SELECT case_id,
       activity_id,
       ROW_NUMBER() OVER(PARTITION BY case_id
                         ORDER BY happened_at, activity_id) AS rn
FROM activities
ORDER BY case_id,
         rn;
