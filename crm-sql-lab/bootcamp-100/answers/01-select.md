# 1단원 풀이

제공한 SQLite 데이터에서 실행해 저장한 결과입니다. 먼저 기대값을 적은 뒤 확인하세요.

## 문제 001

~~~sql
SELECT *
FROM customers
ORDER BY customer_id;
~~~

| customer_id | dealer_id | name | email | consent |
| --- | --- | --- | --- | --- |
| A | J01 | Demo A |  a@example.invalid  | 1 |
| B | J01 | Demo B | b@example.invalid | 0 |
| C | I01 | Demo C | NULL | 1 |
| D | I01 | Demo D | d@example.invalid | NULL |
| E | K01 | Demo E | A@example.invalid | 1 |
| F | K01 | Demo F | f@example.invalid | 1 |

**풀이** SELECT *는 모든 열, FROM은 표, ORDER BY는 순서입니다.

**직접 확인** 원본 행 하나를 골라 왜 이 결과에 포함되거나 제외됐는지 설명하세요.

## 문제 002

~~~sql
SELECT customer_id,
       name
FROM customers
ORDER BY customer_id;
~~~

| customer_id | name |
| --- | --- |
| A | Demo A |
| B | Demo B |
| C | Demo C |
| D | Demo D |
| E | Demo E |
| F | Demo F |

**풀이** 열 이름 사이는 쉼표로 구분합니다.

**직접 확인** 원본 행 하나를 골라 왜 이 결과에 포함되거나 제외됐는지 설명하세요.

## 문제 003

~~~sql
SELECT customer_id AS customer,
       name AS display_name
FROM customers
ORDER BY customer_id;
~~~

| customer | display_name |
| --- | --- |
| A | Demo A |
| B | Demo B |
| C | Demo C |
| D | Demo D |
| E | Demo E |
| F | Demo F |

**풀이** AS 뒤에 출력용 별명을 씁니다.

**직접 확인** 원본 행 하나를 골라 왜 이 결과에 포함되거나 제외됐는지 설명하세요.

## 문제 004

~~~sql
SELECT dealer_id,
       name
FROM dealers
WHERE market = 'JP'
ORDER BY dealer_id;
~~~

| dealer_id | name |
| --- | --- |
| J01 | Tokyo Demo |

**풀이** 문자 값은 작은따옴표로 감쌉니다.

**직접 확인** 원본 행 하나를 골라 왜 이 결과에 포함되거나 제외됐는지 설명하세요.

## 문제 005

~~~sql
SELECT *
FROM cases
WHERE status = 'Open'
ORDER BY case_id;
~~~

| case_id | customer_id | opened_at | priority | status |
| --- | --- | --- | --- | --- |
| C01 | A | 2026-12-04 17:50:00 | High | Open |
| C02 | B | 2026-12-07 09:00:00 | Normal | Open |
| C04 | D | 2026-12-07 10:00:00 | Low | Open |
| C05 | A | 2026-12-07 10:30:00 | Normal | Open |
| C06 | F | 2026-12-07 11:00:00 | Low | Open |

**풀이** WHERE로 조건에 맞는 행을 선택합니다.

**직접 확인** 원본 행 하나를 골라 왜 이 결과에 포함되거나 제외됐는지 설명하세요.

## 문제 006

~~~sql
SELECT case_id,
       opened_at
FROM cases
WHERE priority = 'High'
ORDER BY case_id;
~~~

| case_id | opened_at |
| --- | --- |
| C01 | 2026-12-04 17:50:00 |
| C03 | 2026-12-07 09:30:00 |

**풀이** 데이터의 실제 표기와 조건을 맞춥니다.

**직접 확인** 원본 행 하나를 골라 왜 이 결과에 포함되거나 제외됐는지 설명하세요.

## 문제 007

~~~sql
SELECT case_id,
       opened_at
FROM cases
ORDER BY opened_at DESC,
         case_id;
~~~

| case_id | opened_at |
| --- | --- |
| C06 | 2026-12-07 11:00:00 |
| C05 | 2026-12-07 10:30:00 |
| C04 | 2026-12-07 10:00:00 |
| C03 | 2026-12-07 09:30:00 |
| C02 | 2026-12-07 09:00:00 |
| C01 | 2026-12-04 17:50:00 |

**풀이** DESC는 내림차순입니다.

**직접 확인** 원본 행 하나를 골라 왜 이 결과에 포함되거나 제외됐는지 설명하세요.

## 문제 008

~~~sql
SELECT case_id,
       opened_at
FROM cases
ORDER BY opened_at DESC,
         case_id
LIMIT 2;
~~~

| case_id | opened_at |
| --- | --- |
| C06 | 2026-12-07 11:00:00 |
| C05 | 2026-12-07 10:30:00 |

**풀이** 정렬한 다음 LIMIT으로 개수를 제한합니다.

**직접 확인** 원본 행 하나를 골라 왜 이 결과에 포함되거나 제외됐는지 설명하세요.

## 문제 009

~~~sql
SELECT DISTINCT status
FROM cases
ORDER BY status;
~~~

| status |
| --- |
| Closed |
| Open |

**풀이** DISTINCT는 같은 결과값의 반복을 줄입니다.

**직접 확인** 원본 행 하나를 골라 왜 이 결과에 포함되거나 제외됐는지 설명하세요.

## 문제 010

~~~sql
SELECT case_id,
       customer_id,
       priority
FROM cases
WHERE status = 'Open'
ORDER BY opened_at,
         case_id;
~~~

| case_id | customer_id | priority |
| --- | --- | --- |
| C01 | A | High |
| C02 | B | Normal |
| C04 | D | Low |
| C05 | A | Normal |
| C06 | F | Low |

**풀이** 선택할 열과 정렬에 쓸 열은 다를 수 있습니다.

**직접 확인** 원본 행 하나를 골라 왜 이 결과에 포함되거나 제외됐는지 설명하세요.
