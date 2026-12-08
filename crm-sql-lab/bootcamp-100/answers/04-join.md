# 4단원 풀이

제공한 SQLite 데이터에서 실행해 저장한 결과입니다. 먼저 기대값을 적은 뒤 확인하세요.

## 문제 031

~~~sql
SELECT c.customer_id,
       d.name AS dealer_name,
       d.market
FROM customers c
JOIN dealers d ON d.dealer_id = c.dealer_id
ORDER BY c.customer_id;
~~~

| customer_id | dealer_name | market |
| --- | --- | --- |
| A | Tokyo Demo | JP |
| B | Tokyo Demo | JP |
| C | Jakarta Demo | ID |
| D | Jakarta Demo | ID |
| E | Seoul Demo | KR |
| F | Seoul Demo | KR |

**풀이** ON에 두 표를 연결할 키를 씁니다.

**직접 확인** 원본 행 하나를 골라 왜 이 결과에 포함되거나 제외됐는지 설명하세요.

## 문제 032

~~~sql
SELECT q.case_id,
       c.name AS customer_name,
       q.status
FROM cases q
JOIN customers c ON c.customer_id = q.customer_id
ORDER BY q.case_id;
~~~

| case_id | customer_name | status |
| --- | --- | --- |
| C01 | Demo A | Open |
| C02 | Demo B | Open |
| C03 | Demo C | Closed |
| C04 | Demo D | Open |
| C05 | Demo A | Open |
| C06 | Demo F | Open |

**풀이** q와 c는 표의 별명입니다.

**직접 확인** 원본 행 하나를 골라 왜 이 결과에 포함되거나 제외됐는지 설명하세요.

## 문제 033

~~~sql
SELECT c.customer_id
FROM customers c
LEFT JOIN cases q ON q.customer_id = c.customer_id
WHERE q.case_id IS NULL
ORDER BY c.customer_id;
~~~

| customer_id |
| --- |
| E |

**풀이** LEFT JOIN은 왼쪽 고객을 모두 남깁니다.

**직접 확인** 원본 행 하나를 골라 왜 이 결과에 포함되거나 제외됐는지 설명하세요.

## 문제 034

~~~sql
SELECT c.customer_id,
       COUNT(q.case_id) AS case_count
FROM customers c
LEFT JOIN cases q ON q.customer_id = c.customer_id
GROUP BY c.customer_id
ORDER BY c.customer_id;
~~~

| customer_id | case_count |
| --- | --- |
| A | 2 |
| B | 1 |
| C | 1 |
| D | 1 |
| E | 0 |
| F | 1 |

**풀이** 오른쪽 문의 ID를 세야 0건이 가능합니다.

**직접 확인** 원본 행 하나를 골라 왜 이 결과에 포함되거나 제외됐는지 설명하세요.

## 문제 035

~~~sql
SELECT COUNT(*) AS joined_rows,
       COUNT(DISTINCT q.case_id) AS distinct_cases
FROM cases q
JOIN activities a ON a.case_id = q.case_id;
~~~

| joined_rows | distinct_cases |
| --- | --- |
| 9 | 6 |

**풀이** 한 문의에 여러 활동이 있으면 연결 후 행이 늘어납니다.

**직접 확인** 원본 행 하나를 골라 왜 이 결과에 포함되거나 제외됐는지 설명하세요.

## 문제 036

~~~sql
SELECT case_id,
       MIN(happened_at) AS first_reply
FROM activities
WHERE actor = 'agent'
  AND visibility = 'public'
GROUP BY case_id
ORDER BY case_id;
~~~

| case_id | first_reply |
| --- | --- |
| C01 | 2026-12-07 09:10:00 |
| C03 | 2026-12-07 09:45:00 |
| C05 | 2026-12-07 10:40:00 |

**풀이** 담당자 종류와 공개 여부를 먼저 제한합니다.

**직접 확인** 원본 행 하나를 골라 왜 이 결과에 포함되거나 제외됐는지 설명하세요.

## 문제 037

~~~sql
WITH r AS
  (SELECT case_id,
          MIN(happened_at) AS first_reply
   FROM activities
   WHERE actor = 'agent'
     AND visibility = 'public'
   GROUP BY case_id)
SELECT c.case_id,
       c.opened_at,
       r.first_reply
FROM cases c
LEFT JOIN r ON r.case_id = c.case_id
ORDER BY c.case_id;
~~~

| case_id | opened_at | first_reply |
| --- | --- | --- |
| C01 | 2026-12-04 17:50:00 | 2026-12-07 09:10:00 |
| C02 | 2026-12-07 09:00:00 | NULL |
| C03 | 2026-12-07 09:30:00 | 2026-12-07 09:45:00 |
| C04 | 2026-12-07 10:00:00 | NULL |
| C05 | 2026-12-07 10:30:00 | 2026-12-07 10:40:00 |
| C06 | 2026-12-07 11:00:00 | NULL |

**풀이** 답변 집계를 만든 뒤 문의에서 LEFT JOIN합니다.

**직접 확인** 원본 행 하나를 골라 왜 이 결과에 포함되거나 제외됐는지 설명하세요.

## 문제 038

~~~sql
SELECT c.case_id
FROM cases c
WHERE NOT EXISTS
    (SELECT 1
     FROM activities a
     WHERE a.case_id = c.case_id
       AND a.actor = 'agent'
       AND a.visibility = 'public')
ORDER BY c.case_id;
~~~

| case_id |
| --- |
| C02 |
| C04 |
| C06 |

**풀이** NOT EXISTS는 해당 조건의 기록이 없는지를 검사합니다.

**직접 확인** 원본 행 하나를 골라 왜 이 결과에 포함되거나 제외됐는지 설명하세요.

## 문제 039

~~~sql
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
~~~

| market | unanswered |
| --- | --- |
| ID | 1 |
| JP | 1 |
| KR | 1 |

**풀이** 문의에서 고객, 딜러를 거쳐 법인을 찾습니다.

**직접 확인** 원본 행 하나를 골라 왜 이 결과에 포함되거나 제외됐는지 설명하세요.

## 문제 040

~~~sql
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
~~~

| case_id | any_first | public_first |
| --- | --- | --- |
| C01 | 2026-12-04 17:55:00 | 2026-12-07 09:10:00 |
| C02 | 2026-12-07 09:01:00 | NULL |
| C04 | 2026-12-07 10:05:00 | NULL |
| C06 | 2026-12-07 11:05:00 | NULL |

**풀이** SQLite IS NOT 비교는 NULL도 다룰 수 있습니다.

**직접 확인** 원본 행 하나를 골라 왜 이 결과에 포함되거나 제외됐는지 설명하세요.
