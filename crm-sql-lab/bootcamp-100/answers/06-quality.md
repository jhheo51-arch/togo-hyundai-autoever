# 6단원 풀이

제공한 SQLite 데이터에서 실행해 저장한 결과입니다. 먼저 기대값을 적은 뒤 확인하세요.

## 문제 051

~~~sql
SELECT LOWER(TRIM(email)) AS normalized_email,
       COUNT(*) AS customer_count
FROM customers
WHERE email IS NOT NULL
GROUP BY LOWER(TRIM(email))
HAVING COUNT(*) > 1
ORDER BY normalized_email;
~~~

| normalized_email | customer_count |
| --- | --- |
| a@example.invalid | 2 |

**풀이** 동일 이메일만으로 같은 사람이라고 확정하지 않습니다.

**직접 확인** 원본 행 하나를 골라 왜 이 결과에 포함되거나 제외됐는지 설명하세요.

## 문제 052

~~~sql
SELECT a.customer_id AS a_id,
       b.customer_id AS b_id
FROM customers a
JOIN customers b ON LOWER(TRIM(a.email)) = LOWER(TRIM(b.email))
AND a.customer_id < b.customer_id
ORDER BY a_id,
         b_id;
~~~

| a_id | b_id |
| --- | --- |
| A | E |

**풀이** 자기 조인에 a ID가 b ID보다 작다는 조건을 둡니다.

**직접 확인** 원본 행 하나를 골라 왜 이 결과에 포함되거나 제외됐는지 설명하세요.

## 문제 053

~~~sql
SELECT r.reservation_id
FROM reservations r
WHERE r.status = 'booked'
  AND NOT EXISTS
    (SELECT 1
     FROM dealer_snapshot d
     WHERE d.reservation_id = r.reservation_id)
ORDER BY r.reservation_id;
~~~

| reservation_id |
| --- |
| R1 |

**풀이** cancelled R4를 먼저 제외합니다.

**직접 확인** 원본 행 하나를 골라 왜 이 결과에 포함되거나 제외됐는지 설명하세요.

## 문제 054

~~~sql
SELECT d.reservation_id
FROM dealer_snapshot d
WHERE NOT EXISTS
    (SELECT 1
     FROM reservations r
     WHERE r.reservation_id = d.reservation_id
       AND r.status = 'booked')
ORDER BY d.reservation_id;
~~~

| reservation_id |
| --- |
| R6 |

**풀이** 대조 방향을 바꾸어야 누락을 찾을 수 있습니다.

**직접 확인** 원본 행 하나를 골라 왜 이 결과에 포함되거나 제외됐는지 설명하세요.

## 문제 055

~~~sql
SELECT r.reservation_id,
       r.scheduled_at AS crm_time,
       d.scheduled_at AS dealer_time
FROM reservations r
JOIN dealer_snapshot d ON d.reservation_id = r.reservation_id
WHERE r.status = 'booked'
  AND r.scheduled_at <> d.scheduled_at
ORDER BY r.reservation_id;
~~~

| reservation_id | crm_time | dealer_time |
| --- | --- | --- |
| R3 | 2026-12-08 10:00:00 | 2026-12-08 11:00:00 |

**풀이** 연결할 키와 비교할 값을 구별합니다.

**직접 확인** 원본 행 하나를 골라 왜 이 결과에 포함되거나 제외됐는지 설명하세요.

## 문제 056

~~~sql
SELECT
  (SELECT COUNT(*)
   FROM reservations
   WHERE status = 'booked') AS crm_count,

  (SELECT COUNT(*)
   FROM dealer_snapshot) AS dealer_count;
~~~

| crm_count | dealer_count |
| --- | --- |
| 4 | 4 |

**풀이** 초과와 누락이 하나씩 있으면 총건수는 같습니다.

**직접 확인** 원본 행 하나를 골라 왜 이 결과에 포함되거나 제외됐는지 설명하세요.

## 문제 057

~~~sql
SELECT customer_id,
       COUNT(*) AS booked_count
FROM reservations
WHERE status = 'booked'
GROUP BY customer_id
HAVING COUNT(*) > 1
ORDER BY customer_id;
~~~

| customer_id | booked_count |
| --- | --- |
| A | 2 |

**풀이** 예약 여러 건은 검토 후보입니다. 원본으로 사실을 확인합니다.

**직접 확인** 원본 행 하나를 골라 왜 이 결과에 포함되거나 제외됐는지 설명하세요.

## 문제 058

~~~sql
SELECT d.reservation_id,
       c.customer_id,
       d.scheduled_at
FROM dealer_snapshot d
JOIN customers c ON c.customer_id = d.customer_id
WHERE c.consent = 1
  AND c.email IS NOT NULL
  AND TRIM(c.email) <> ''
ORDER BY d.reservation_id;
~~~

| reservation_id | customer_id | scheduled_at |
| --- | --- | --- |
| R2 | A | 2026-12-08 14:00:00 |
| R5 | F | 2026-12-09 09:00:00 |

**풀이** 안내 기준은 가상 정책입니다.

**직접 확인** 원본 행 하나를 골라 왜 이 결과에 포함되거나 제외됐는지 설명하세요.

## 문제 059

~~~sql
SELECT customer_id,
       CASE
           WHEN consent IS NULL THEN 'unknown_consent'
           WHEN consent = 0 THEN 'denied'
           WHEN email IS NULL
                OR TRIM(email) = '' THEN 'missing_email'
           ELSE 'eligible'
       END AS reason
FROM customers
ORDER BY customer_id;
~~~

| customer_id | reason |
| --- | --- |
| A | eligible |
| B | denied |
| C | missing_email |
| D | unknown_consent |
| E | eligible |
| F | eligible |

**풀이** CASE는 앞에서 만족한 조건의 결과를 적용합니다.

**직접 확인** 원본 행 하나를 골라 왜 이 결과에 포함되거나 제외됐는지 설명하세요.

## 문제 060

~~~sql
WITH crm AS
  (SELECT *
   FROM reservations
   WHERE status = 'booked'),
     keys AS
  (SELECT reservation_id
   FROM crm
   UNION SELECT reservation_id
   FROM dealer_snapshot)
SELECT k.reservation_id,
       CASE
           WHEN d.reservation_id IS NULL THEN 'crm_only'
           WHEN r.reservation_id IS NULL THEN 'dealer_only'
           WHEN r.scheduled_at <> d.scheduled_at THEN 'time_mismatch'
           ELSE 'match'
       END AS result
FROM keys k
LEFT JOIN crm r ON r.reservation_id = k.reservation_id
LEFT JOIN dealer_snapshot d ON d.reservation_id = k.reservation_id
ORDER BY k.reservation_id;
~~~

| reservation_id | result |
| --- | --- |
| R1 | crm_only |
| R2 | match |
| R3 | time_mismatch |
| R5 | match |
| R6 | dealer_only |

**풀이** 양쪽 키 합집합을 기준으로 LEFT JOIN합니다.

**직접 확인** 원본 행 하나를 골라 왜 이 결과에 포함되거나 제외됐는지 설명하세요.
