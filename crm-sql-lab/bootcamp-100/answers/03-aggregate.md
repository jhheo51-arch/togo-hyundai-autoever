# 3단원 풀이

제공한 SQLite 데이터에서 실행해 저장한 결과입니다. 먼저 기대값을 적은 뒤 확인하세요.

## 문제 021

~~~sql
SELECT COUNT(*) AS total
FROM customers;
~~~

| total |
| --- |
| 6 |

**풀이** COUNT(*)는 행 수를 셉니다.

**직접 확인** 원본 행 하나를 골라 왜 이 결과에 포함되거나 제외됐는지 설명하세요.

## 문제 022

~~~sql
SELECT COUNT(*) AS total,
       COUNT(email) AS with_email
FROM customers;
~~~

| total | with_email |
| --- | --- |
| 6 | 5 |

**풀이** COUNT(열)은 NULL을 제외합니다.

**직접 확인** 원본 행 하나를 골라 왜 이 결과에 포함되거나 제외됐는지 설명하세요.

## 문제 023

~~~sql
SELECT status,
       COUNT(*) AS case_count
FROM cases
GROUP BY status
ORDER BY status;
~~~

| status | case_count |
| --- | --- |
| Closed | 1 |
| Open | 5 |

**풀이** GROUP BY는 집계할 묶음을 정합니다.

**직접 확인** 원본 행 하나를 골라 왜 이 결과에 포함되거나 제외됐는지 설명하세요.

## 문제 024

~~~sql
SELECT customer_id,
       COUNT(*) AS case_count
FROM cases
GROUP BY customer_id
ORDER BY customer_id;
~~~

| customer_id | case_count |
| --- | --- |
| A | 2 |
| B | 1 |
| C | 1 |
| D | 1 |
| F | 1 |

**풀이** 한 행은 고객 한 명입니다.

**직접 확인** 원본 행 하나를 골라 왜 이 결과에 포함되거나 제외됐는지 설명하세요.

## 문제 025

~~~sql
SELECT customer_id,
       COUNT(*) AS case_count
FROM cases
GROUP BY customer_id
HAVING COUNT(*) >= 2
ORDER BY customer_id;
~~~

| customer_id | case_count |
| --- | --- |
| A | 2 |

**풀이** 묶음의 조건은 HAVING에 씁니다.

**직접 확인** 원본 행 하나를 골라 왜 이 결과에 포함되거나 제외됐는지 설명하세요.

## 문제 026

~~~sql
SELECT COUNT(*) AS total,
       SUM(CASE
               WHEN priority = 'High' THEN 1
               ELSE 0
           END) AS high_count
FROM cases;
~~~

| total | high_count |
| --- | --- |
| 6 | 2 |

**풀이** 맞으면 1, 아니면 0을 합합니다.

**직접 확인** 원본 행 하나를 골라 왜 이 결과에 포함되거나 제외됐는지 설명하세요.

## 문제 027

~~~sql
SELECT ROUND(100.0 * SUM(CASE
                             WHEN consent = 1 THEN 1
                             ELSE 0
                         END) / NULLIF(COUNT(*), 0), 1) AS allowed_pct
FROM customers;
~~~

| allowed_pct |
| --- |
| 66.7 |

**풀이** NULLIF로 빈 분모를 처리하고 100.0으로 실수 계산을 합니다.

**직접 확인** 원본 행 하나를 골라 왜 이 결과에 포함되거나 제외됐는지 설명하세요.

## 문제 028

~~~sql
SELECT MIN(opened_at) AS first_opened,
       MAX(opened_at) AS last_opened
FROM cases;
~~~

| first_opened | last_opened |
| --- | --- |
| 2026-12-04 17:50:00 | 2026-12-07 11:00:00 |

**풀이** 이 데이터의 날짜 문자열은 정렬 가능한 동일 형식입니다.

**직접 확인** 원본 행 하나를 골라 왜 이 결과에 포함되거나 제외됐는지 설명하세요.

## 문제 029

~~~sql
SELECT DATE(opened_at) AS opened_day,
       COUNT(*) AS case_count
FROM cases
GROUP BY DATE(opened_at)
ORDER BY opened_day;
~~~

| opened_day | case_count |
| --- | --- |
| 2026-12-04 | 1 |
| 2026-12-07 | 5 |

**풀이** DATE로 날짜 부분을 얻습니다.

**직접 확인** 원본 행 하나를 골라 왜 이 결과에 포함되거나 제외됐는지 설명하세요.

## 문제 030

~~~sql
WITH states(status) AS (
                        VALUES ('Open'),('Closed'),('Pending'))
SELECT s.status,
       COUNT(c.case_id) AS case_count
FROM states s
LEFT JOIN cases c ON c.status = s.status
GROUP BY s.status
ORDER BY s.status;
~~~

| status | case_count |
| --- | --- |
| Closed | 1 |
| Open | 5 |
| Pending | 0 |

**풀이** WITH는 중간 표에 이름을 붙입니다. 상태 표를 먼저 만들고 LEFT JOIN합니다.

**직접 확인** 원본 행 하나를 골라 왜 이 결과에 포함되거나 제외됐는지 설명하세요.
