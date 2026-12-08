# 5단원 풀이

제공한 SQLite 데이터에서 실행해 저장한 결과입니다. 먼저 기대값을 적은 뒤 확인하세요.

## 문제 041

~~~sql
WITH r AS
  (SELECT case_id,
          MIN(happened_at) AS t
   FROM activities
   WHERE actor = 'agent'
     AND visibility = 'public'
   GROUP BY case_id)
SELECT c.case_id,
       ROUND((JULIANDAY(r.t) - JULIANDAY(c.opened_at)) * 1440, 1) AS elapsed_minutes
FROM cases c
LEFT JOIN r ON r.case_id = c.case_id
ORDER BY c.case_id;
~~~

| case_id | elapsed_minutes |
| --- | --- |
| C01 | 3800.0 |
| C02 | NULL |
| C03 | 15.0 |
| C04 | NULL |
| C05 | 10.0 |
| C06 | NULL |

**풀이** JULIANDAY 차이는 일 단위입니다. 1440을 곱해 분으로 바꿉니다.

**직접 확인** 원본 행 하나를 골라 왜 이 결과에 포함되거나 제외됐는지 설명하세요.

## 문제 042

~~~sql
SELECT c.case_id,
       ROUND((JULIANDAY('2026-12-07 12:00:00') - JULIANDAY(c.opened_at)) * 1440, 1) AS waiting_minutes
FROM cases c
WHERE c.opened_at <= '2026-12-07 12:00:00'
AND NOT EXISTS
    (SELECT 1
     FROM activities a
     WHERE a.case_id = c.case_id
       AND a.actor = 'agent'
       AND a.visibility = 'public'
       AND a.happened_at <= '2026-12-07 12:00:00')
ORDER BY waiting_minutes DESC,
         c.case_id;
~~~

| case_id | waiting_minutes |
| --- | --- |
| C02 | 180.0 |
| C04 | 120.0 |
| C06 | 60.0 |

**풀이** 문의 접수 시각과 답변 시각을 모두 정오 기준으로 제한합니다. 정오 이후 답변은 당시 미응답 판정을 바꾸지 않습니다.

**직접 확인** 원본 행 하나를 골라 왜 이 결과에 포함되거나 제외됐는지 설명하세요.

## 문제 043

~~~sql
SELECT case_id,
       activity_id,
       ROW_NUMBER() OVER(PARTITION BY case_id
                         ORDER BY happened_at, activity_id) AS rn
FROM activities
ORDER BY case_id,
         rn;
~~~

| case_id | activity_id | rn |
| --- | --- | --- |
| C01 | M01 | 1 |
| C01 | M02 | 2 |
| C01 | M03 | 3 |
| C02 | M04 | 1 |
| C03 | M05 | 1 |
| C04 | M06 | 1 |
| C04 | M07 | 2 |
| C05 | M08 | 1 |
| C06 | M09 | 1 |

**풀이** PARTITION BY마다 순번을 새로 시작합니다.

**직접 확인** 원본 행 하나를 골라 왜 이 결과에 포함되거나 제외됐는지 설명하세요.

## 문제 044

~~~sql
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
~~~

| case_id | activity_id | happened_at |
| --- | --- | --- |
| C01 | M03 | 2026-12-07 10:00:00 |
| C02 | M04 | 2026-12-07 09:01:00 |
| C03 | M05 | 2026-12-07 09:45:00 |
| C04 | M07 | 2026-12-07 10:10:00 |
| C05 | M08 | 2026-12-07 10:40:00 |
| C06 | M09 | 2026-12-07 11:05:00 |

**풀이** WITH로 순번 계산과 순번 필터를 나눕니다.

**직접 확인** 원본 행 하나를 골라 왜 이 결과에 포함되거나 제외됐는지 설명하세요.

## 문제 045

~~~sql
SELECT case_id,
       event_id,
       team,
       LAG(team) OVER(PARTITION BY case_id
                      ORDER BY started_at, event_id) AS previous_team
FROM handoffs
ORDER BY case_id,
         started_at,
         event_id;
~~~

| case_id | event_id | team | previous_team |
| --- | --- | --- | --- |
| C01 | H1 | Sales | NULL |
| C01 | H2 | Support | Sales |
| C01 | H3 | Sales | Support |
| C02 | H4 | Support | NULL |

**풀이** LAG는 같은 문의의 이전 행 값입니다.

**직접 확인** 원본 행 하나를 골라 왜 이 결과에 포함되거나 제외됐는지 설명하세요.

## 문제 046

~~~sql
SELECT case_id,
       event_id,
       team,
       started_at,
       LEAD(started_at) OVER(PARTITION BY case_id
                             ORDER BY started_at, event_id) AS next_start
FROM handoffs
ORDER BY case_id,
         started_at,
         event_id;
~~~

| case_id | event_id | team | started_at | next_start |
| --- | --- | --- | --- | --- |
| C01 | H1 | Sales | 2026-12-07 09:00:00 | 2026-12-07 10:00:00 |
| C01 | H2 | Support | 2026-12-07 10:00:00 | 2026-12-07 11:00:00 |
| C01 | H3 | Sales | 2026-12-07 11:00:00 | NULL |
| C02 | H4 | Support | 2026-12-07 09:00:00 | NULL |

**풀이** LEAD는 다음 행입니다. 마지막은 NULL입니다.

**직접 확인** 원본 행 하나를 골라 왜 이 결과에 포함되거나 제외됐는지 설명하세요.

## 문제 047

~~~sql
WITH h AS
  (SELECT *,
          LEAD(started_at) OVER(PARTITION BY case_id
                                ORDER BY started_at, event_id) AS next_start
   FROM handoffs)
SELECT case_id,
       event_id,
       team,
       ROUND((JULIANDAY(MIN(COALESCE(next_start, '2026-12-07 12:00:00'), '2026-12-07 12:00:00')) - JULIANDAY(started_at)) * 1440, 1) AS minutes
FROM h
WHERE started_at < '2026-12-07 12:00:00'
ORDER BY case_id,
         event_id;
~~~

| case_id | event_id | team | minutes |
| --- | --- | --- | --- |
| C01 | H1 | Sales | 60.0 |
| C01 | H2 | Support | 60.0 |
| C01 | H3 | Sales | 60.0 |
| C02 | H4 | Support | 180.0 |

**풀이** MIN으로 다음 담당 시작과 정오 중 이른 시각을 고릅니다. 정오 이후에 시작한 구간은 포함하지 않습니다.

**직접 확인** 원본 행 하나를 골라 왜 이 결과에 포함되거나 제외됐는지 설명하세요.

## 문제 048

~~~sql
WITH h AS
  (SELECT *,
          LAG(team) OVER(PARTITION BY case_id
                         ORDER BY started_at, event_id) AS prev,
          LAG(team, 2) OVER(PARTITION BY case_id
                            ORDER BY started_at, event_id) AS prev2
   FROM handoffs)
SELECT case_id,
       event_id
FROM h
WHERE team = prev2
  AND team <> prev
ORDER BY case_id,
         event_id;
~~~

| case_id | event_id |
| --- | --- |
| C01 | H3 |

**풀이** A-B-A 순서를 두 이전 값으로 비교합니다.

**직접 확인** 원본 행 하나를 골라 왜 이 결과에 포함되거나 제외됐는지 설명하세요.

## 문제 049

~~~sql
WITH d AS
  (SELECT DATE(opened_at) AS day,
          COUNT(*) AS n
   FROM cases
   GROUP BY DATE(opened_at))
SELECT day,
       n,
       SUM(n) OVER(
                   ORDER BY day ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS cumulative
FROM d
ORDER BY day;
~~~

| day | n | cumulative |
| --- | --- | --- |
| 2026-12-04 | 1 | 1 |
| 2026-12-07 | 5 | 6 |

**풀이** 집계한 날짜 표에 윈도 SUM을 적용합니다.

**직접 확인** 원본 행 하나를 골라 왜 이 결과에 포함되거나 제외됐는지 설명하세요.

## 문제 050

~~~sql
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
~~~

| market | case_id | opened_at |
| --- | --- | --- |
| ID | C04 | 2026-12-07 10:00:00 |
| JP | C02 | 2026-12-07 09:00:00 |
| KR | C06 | 2026-12-07 11:00:00 |

**풀이** 미응답 목록에 법인별 순번을 붙입니다.

**직접 확인** 원본 행 하나를 골라 왜 이 결과에 포함되거나 제외됐는지 설명하세요.
