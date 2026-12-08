# 2단원 풀이

제공한 SQLite 데이터에서 실행해 저장한 결과입니다. 먼저 기대값을 적은 뒤 확인하세요.

## 문제 011

~~~sql
SELECT case_id
FROM cases
WHERE status = 'Open'
  AND priority = 'High'
ORDER BY case_id;
~~~

| case_id |
| --- |
| C01 |

**풀이** 두 조건을 모두 만족해야 합니다.

**직접 확인** 원본 행 하나를 골라 왜 이 결과에 포함되거나 제외됐는지 설명하세요.

## 문제 012

~~~sql
SELECT case_id,
       priority
FROM cases
WHERE priority IN ('High',
                   'Normal')
ORDER BY case_id;
~~~

| case_id | priority |
| --- | --- |
| C01 | High |
| C02 | Normal |
| C03 | High |
| C05 | Normal |

**풀이** IN 안에 가능한 값을 나열합니다.

**직접 확인** 원본 행 하나를 골라 왜 이 결과에 포함되거나 제외됐는지 설명하세요.

## 문제 013

~~~sql
SELECT case_id,
       opened_at
FROM cases
WHERE opened_at >= '2026-12-07 00:00:00'
  AND opened_at < '2026-12-08 00:00:00'
ORDER BY case_id;
~~~

| case_id | opened_at |
| --- | --- |
| C02 | 2026-12-07 09:00:00 |
| C03 | 2026-12-07 09:30:00 |
| C04 | 2026-12-07 10:00:00 |
| C05 | 2026-12-07 10:30:00 |
| C06 | 2026-12-07 11:00:00 |

**풀이** 시작 포함, 끝 제외의 조건을 사용합니다.

**직접 확인** 원본 행 하나를 골라 왜 이 결과에 포함되거나 제외됐는지 설명하세요.

## 문제 014

~~~sql
SELECT customer_id
FROM customers
WHERE email IS NULL
ORDER BY customer_id;
~~~

| customer_id |
| --- |
| C |

**풀이** NULL은 모르는 값입니다. IS NULL로 찾습니다.

**직접 확인** 원본 행 하나를 골라 왜 이 결과에 포함되거나 제외됐는지 설명하세요.

## 문제 015

~~~sql
SELECT customer_id,
       consent
FROM customers
WHERE consent = 0
  OR consent IS NULL
ORDER BY customer_id;
~~~

| customer_id | consent |
| --- | --- |
| B | 0 |
| D | NULL |

**풀이** 0과 NULL은 서로 다른 상태입니다.

**직접 확인** 원본 행 하나를 골라 왜 이 결과에 포함되거나 제외됐는지 설명하세요.

## 문제 016

~~~sql
SELECT customer_id,
       name
FROM customers
WHERE name LIKE '%Demo A%'
ORDER BY customer_id;
~~~

| customer_id | name |
| --- | --- |
| A | Demo A |

**풀이** %는 다른 글자가 앞뒤에 있어도 됨을 뜻합니다.

**직접 확인** 원본 행 하나를 골라 왜 이 결과에 포함되거나 제외됐는지 설명하세요.

## 문제 017

~~~sql
SELECT customer_id,
       LOWER(TRIM(email)) AS normalized_email
FROM customers
ORDER BY customer_id;
~~~

| customer_id | normalized_email |
| --- | --- |
| A | a@example.invalid |
| B | b@example.invalid |
| C | NULL |
| D | d@example.invalid |
| E | a@example.invalid |
| F | f@example.invalid |

**풀이** TRIM을 적용한 결과에 LOWER를 적용합니다.

**직접 확인** 원본 행 하나를 골라 왜 이 결과에 포함되거나 제외됐는지 설명하세요.

## 문제 018

~~~sql
SELECT customer_id,
       COALESCE(LOWER(TRIM(email)), 'unknown') AS email_display
FROM customers
ORDER BY customer_id;
~~~

| customer_id | email_display |
| --- | --- |
| A | a@example.invalid |
| B | b@example.invalid |
| C | unknown |
| D | d@example.invalid |
| E | a@example.invalid |
| F | f@example.invalid |

**풀이** COALESCE는 앞에서부터 알려진 값을 선택합니다.

**직접 확인** 원본 행 하나를 골라 왜 이 결과에 포함되거나 제외됐는지 설명하세요.

## 문제 019

~~~sql
SELECT customer_id,
       CASE
           WHEN consent = 1 THEN 'allowed'
           WHEN consent = 0 THEN 'denied'
           ELSE 'unknown'
       END AS consent_label
FROM customers
ORDER BY customer_id;
~~~

| customer_id | consent_label |
| --- | --- |
| A | allowed |
| B | denied |
| C | allowed |
| D | unknown |
| E | allowed |
| F | allowed |

**풀이** CASE WHEN 조건 THEN 결과를 순서대로 적용합니다.

**직접 확인** 원본 행 하나를 골라 왜 이 결과에 포함되거나 제외됐는지 설명하세요.

## 문제 020

~~~sql
SELECT customer_id,
       LOWER(TRIM(email)) AS email
FROM customers
WHERE consent = 1
  AND email IS NOT NULL
  AND TRIM(email) <> ''
ORDER BY customer_id;
~~~

| customer_id | email |
| --- | --- |
| A | a@example.invalid |
| E | a@example.invalid |
| F | f@example.invalid |

**풀이** 동의와 연락처 존재를 함께 확인합니다.

**직접 확인** 원본 행 하나를 골라 왜 이 결과에 포함되거나 제외됐는지 설명하세요.
