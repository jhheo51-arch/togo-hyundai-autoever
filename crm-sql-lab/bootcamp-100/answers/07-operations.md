# 7단원 풀이

제공한 SQLite 데이터에서 실행해 저장한 결과입니다. 먼저 기대값을 적은 뒤 확인하세요.

## 문제 061

~~~sql
SELECT day,
       ROUND((JULIANDAY(ends_at) - JULIANDAY(starts_at)) * 1440, 1) AS open_minutes
FROM business_calendar
ORDER BY day;
~~~

| day | open_minutes |
| --- | --- |
| 2026-12-04 | 540.0 |
| 2026-12-07 | 540.0 |

**풀이** 하나의 달력 행은 열린 영업 구간입니다.

**직접 확인** 원본 행 하나를 골라 왜 이 결과에 포함되거나 제외됐는지 설명하세요.

## 문제 062

~~~sql
WITH r AS
  (SELECT case_id,
          MIN(happened_at) AS t
   FROM activities
   WHERE actor = 'agent'
     AND visibility = 'public'
   GROUP BY case_id)
SELECT b.day,
       MAX(c.opened_at, b.starts_at) AS overlap_start,
       MIN(r.t, b.ends_at) AS overlap_end
FROM cases c
JOIN r ON r.case_id = c.case_id
JOIN business_calendar b ON b.ends_at > c.opened_at
AND b.starts_at < r.t
WHERE c.case_id = 'C01'
ORDER BY b.day;
~~~

| day | overlap_start | overlap_end |
| --- | --- | --- |
| 2026-12-04 | 2026-12-04 17:50:00 | 2026-12-04 18:00:00 |
| 2026-12-07 | 2026-12-07 09:00:00 | 2026-12-07 09:10:00 |

**풀이** SQLite 두 인자 MAX는 늦은 시작, MIN은 이른 끝을 고릅니다.

**직접 확인** 원본 행 하나를 골라 왜 이 결과에 포함되거나 제외됐는지 설명하세요.

## 문제 063

~~~sql
WITH r AS
  (SELECT case_id,
          MIN(happened_at) AS t
   FROM activities
   WHERE actor = 'agent'
     AND visibility = 'public'
   GROUP BY case_id)
SELECT c.case_id,
       ROUND(SUM((JULIANDAY(MIN(r.t, b.ends_at)) - JULIANDAY(MAX(c.opened_at, b.starts_at))) * 1440), 1) AS business_minutes
FROM cases c
JOIN r ON r.case_id = c.case_id
JOIN business_calendar b ON b.ends_at > c.opened_at
AND b.starts_at < r.t
WHERE c.case_id = 'C01'
GROUP BY c.case_id;
~~~

| case_id | business_minutes |
| --- | --- |
| C01 | 20.0 |

**풀이** 금요일 10분과 월요일 10분을 먼저 손으로 더하세요.

**직접 확인** 원본 행 하나를 골라 왜 이 결과에 포함되거나 제외됐는지 설명하세요.

## 문제 064

~~~sql
WITH r AS
  (SELECT case_id,
          MIN(happened_at) AS t
   FROM activities
   WHERE actor = 'agent'
     AND visibility = 'public'
   GROUP BY case_id)
SELECT c.case_id,
       ROUND(COALESCE(SUM((JULIANDAY(MIN(r.t, b.ends_at)) - JULIANDAY(MAX(c.opened_at, b.starts_at))) * 1440), 0), 1) AS business_minutes
FROM cases c
JOIN r ON r.case_id = c.case_id
LEFT JOIN business_calendar b ON b.ends_at > c.opened_at
AND b.starts_at < r.t
GROUP BY c.case_id
ORDER BY c.case_id;
~~~

| case_id | business_minutes |
| --- | --- |
| C01 | 20.0 |
| C03 | 15.0 |
| C05 | 10.0 |

**풀이** 이 데이터의 달력이 전체 문의 구간을 포함한다는 전제입니다.

**직접 확인** 원본 행 하나를 골라 왜 이 결과에 포함되거나 제외됐는지 설명하세요.

## 문제 065

~~~sql
SELECT c.case_id,
       ROUND(COALESCE(SUM((JULIANDAY(MIN('2026-12-07 12:00:00', b.ends_at)) - JULIANDAY(MAX(c.opened_at, b.starts_at))) * 1440), 0), 1) AS waiting_minutes
FROM cases c
LEFT JOIN business_calendar b ON b.ends_at > c.opened_at
AND b.starts_at < '2026-12-07 12:00:00'
WHERE c.opened_at <= '2026-12-07 12:00:00'
AND NOT EXISTS
    (SELECT 1
     FROM activities a
     WHERE a.case_id = c.case_id
       AND a.actor = 'agent'
       AND a.visibility = 'public'
       AND a.happened_at <= '2026-12-07 12:00:00')
GROUP BY c.case_id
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

## 문제 066

~~~sql
WITH w AS
  (SELECT c.case_id,
          ROUND(COALESCE(SUM((JULIANDAY(MIN('2026-12-07 12:00:00', b.ends_at)) - JULIANDAY(MAX(c.opened_at, b.starts_at))) * 1440), 0), 1) AS minutes
   FROM cases c
   LEFT JOIN business_calendar b ON b.ends_at > c.opened_at
   AND b.starts_at < '2026-12-07 12:00:00'
   WHERE c.opened_at <= '2026-12-07 12:00:00'
   AND NOT EXISTS
       (SELECT 1
        FROM activities a
        WHERE a.case_id = c.case_id
          AND a.actor = 'agent'
          AND a.visibility = 'public'
          AND a.happened_at <= '2026-12-07 12:00:00')
   GROUP BY c.case_id)
SELECT case_id,
       minutes
FROM w
WHERE minutes > 90
ORDER BY minutes DESC,
         case_id;
~~~

| case_id | minutes |
| --- | --- |
| C02 | 180.0 |
| C04 | 120.0 |

**풀이** 문의 접수 시각과 답변 시각을 모두 정오 기준으로 제한합니다. 정오 이후 답변은 당시 미응답 판정을 바꾸지 않습니다.

**직접 확인** 원본 행 하나를 골라 왜 이 결과에 포함되거나 제외됐는지 설명하세요.

## 문제 067

~~~sql
WITH h AS
  (SELECT *,
          LEAD(started_at) OVER(PARTITION BY case_id
                                ORDER BY started_at, event_id) AS next_start
   FROM handoffs)
SELECT team,
       ROUND(SUM((JULIANDAY(MIN(COALESCE(next_start, '2026-12-07 12:00:00'), '2026-12-07 12:00:00')) - JULIANDAY(started_at)) * 1440), 1) AS total_minutes
FROM h
WHERE started_at < '2026-12-07 12:00:00'
GROUP BY team
ORDER BY total_minutes DESC,
         team;
~~~

| team | total_minutes |
| --- | --- |
| Support | 240.0 |
| Sales | 120.0 |

**풀이** MIN으로 다음 담당 시작과 정오 중 이른 시각을 고릅니다. 정오 이후에 시작한 구간은 포함하지 않습니다.

**직접 확인** 원본 행 하나를 골라 왜 이 결과에 포함되거나 제외됐는지 설명하세요.

## 문제 068

~~~sql
WITH duplicated AS
  (SELECT *
   FROM activities
   UNION ALL SELECT *
   FROM activities
   WHERE activity_id = 'M02')
SELECT case_id,
       MIN(happened_at) AS first_reply
FROM duplicated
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

**풀이** UNION ALL은 중복을 유지합니다. MIN이 받는 영향을 설명하세요.

**직접 확인** 원본 행 하나를 골라 왜 이 결과에 포함되거나 제외됐는지 설명하세요.

## 문제 069

~~~sql
SELECT r.reservation_id,
       r.customer_id,
       r.scheduled_at
FROM reservations r
JOIN customers c ON c.customer_id = r.customer_id
JOIN dealers d ON d.dealer_id = c.dealer_id
WHERE r.status = 'booked'
  AND (d.market <> 'JP'
       OR EXISTS
         (SELECT 1
          FROM dealer_snapshot s
          WHERE s.reservation_id = r.reservation_id))
ORDER BY r.reservation_id;
~~~

| reservation_id | customer_id | scheduled_at |
| --- | --- | --- |
| R2 | A | 2026-12-08 14:00:00 |
| R3 | C | 2026-12-08 10:00:00 |
| R5 | F | 2026-12-09 09:00:00 |

**풀이** 법인 조건과 원본 존재 조건을 괄호로 묶습니다.

**직접 확인** 원본 행 하나를 골라 왜 이 결과에 포함되거나 제외됐는지 설명하세요.

## 문제 070

~~~sql
WITH candidate AS
  (SELECT r.*
   FROM reservations r
   JOIN customers c ON c.customer_id = r.customer_id
   JOIN dealers d ON d.dealer_id = c.dealer_id
   WHERE r.status = 'booked'
     AND (d.market <> 'JP'
          OR EXISTS
            (SELECT 1
             FROM dealer_snapshot s
             WHERE s.reservation_id = r.reservation_id)))
SELECT c.reservation_id,
       c.scheduled_at AS candidate_time,
       s.scheduled_at AS source_time
FROM candidate c
JOIN dealer_snapshot s ON s.reservation_id = c.reservation_id
WHERE c.scheduled_at <> s.scheduled_at
ORDER BY c.reservation_id;
~~~

| reservation_id | candidate_time | source_time |
| --- | --- | --- |
| R3 | 2026-12-08 10:00:00 | 2026-12-08 11:00:00 |

**풀이** 일본 R1 정정과 인도네시아 시간 일치는 각각 확인합니다.

**직접 확인** 원본 행 하나를 골라 왜 이 결과에 포함되거나 제외됐는지 설명하세요.
