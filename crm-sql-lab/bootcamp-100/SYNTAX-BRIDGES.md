# 막히는 문법을 작은 예제로 연습하기

한꺼번에 외우는 문서가 아닙니다. 문제를 풀다가 모르는 문법을 만났을 때 해당 구간만 펼칩니다. SQL 예제는 data/crm-training.sqlite3를 연 DB Browser의 Execute SQL에서 하나씩 실행합니다. Apex 예제는 Salesforce 준비를 마친 뒤 Execute Anonymous에서 실행합니다.

## 001~010: 문장의 부품을 하나씩 바꾸기

~~~sql
SELECT customer_id AS customer, name AS display_name
FROM customers
ORDER BY customer_id;
~~~

AS는 결과표의 제목에 별명을 붙입니다. 실제 customers 표의 열 이름은 바뀌지 않습니다. 결과는 6행이며 첫 행의 customer는 A, display_name은 Demo A입니다.

~~~sql
SELECT case_id, opened_at
FROM cases
WHERE status = 'Open'
ORDER BY opened_at DESC, case_id
LIMIT 2;
~~~

WHERE는 행을 거르는 조건입니다. 작은따옴표는 Open이라는 글자 값의 시작과 끝입니다. DESC는 큰 값부터, ASC는 작은 값부터입니다. ASC를 생략하면 작은 값부터 정렬합니다. 접수 시각이 같으면 다음 기준인 case_id로 정렬합니다. LIMIT 2는 두 행만 보여 줍니다. 이 결과는 C06, C05 순서입니다. LIMIT을 빼면 열린 문의 5행이 보입니다.

~~~sql
SELECT DISTINCT status
FROM cases
ORDER BY status;
~~~

DISTINCT는 같은 결과의 반복을 없앱니다. Closed와 Open 두 행이 나옵니다. “문의가 두 건”이라는 뜻이 아니라 “상태의 종류가 두 개”라는 뜻입니다.

## 011~020: 조건, 빈값, 문자열

| 문법 | 말로 읽기 | 짧은 예 |
|---|---|---|
| AND | 두 조건 모두 맞음 | status = 'Open' AND priority = 'High' |
| OR | 둘 중 하나 이상 맞음 | priority = 'High' OR priority = 'Low' |
| IN | 목록 안에 있음 | priority IN ('High', 'Low') |
| IS NULL | 값이 알려져 있지 않음 | email IS NULL |
| IS NOT NULL | 값이 있음 | email IS NOT NULL |
| LIKE | 글자 모양이 맞음 | name LIKE 'Demo %' |
| BETWEEN | 양 끝을 포함한 범위 | 숫자 BETWEEN 1 AND 3 |

LIKE의 %는 글자가 없거나 여러 개 있어도 맞는다는 뜻입니다. AND와 OR를 섞을 때는 의도한 묶음을 괄호로 표시하세요. NULL을 검사할 때 `= NULL` 대신 `IS NULL`을 씁니다.

~~~sql
SELECT customer_id,
       email,
       LOWER(TRIM(email)) AS clean_email,
       COALESCE(email, '미입력') AS email_label
FROM customers
WHERE customer_id IN ('A', 'C')
ORDER BY customer_id;
~~~

TRIM은 양끝 공백을 지웁니다. LOWER는 소문자로 바꿉니다. 괄호 안쪽 TRIM을 먼저 처리하고 바깥 LOWER를 처리합니다. A의 clean_email은 a@example.invalid입니다. C의 clean_email은 NULL이고 email_label은 미입력입니다. COALESCE는 왼쪽부터 처음 만나는 NULL 아닌 값을 고릅니다. 표시용 글자로 바꿔도 원본 email은 그대로입니다.

~~~sql
SELECT customer_id,
       CASE
           WHEN consent = 1 THEN '동의'
           WHEN consent = 0 THEN '거부'
           ELSE '미확인'
       END AS consent_label
FROM customers
ORDER BY customer_id;
~~~

CASE는 조건에 따라 결과를 고릅니다. WHEN은 조건, THEN은 맞았을 때 값, ELSE는 앞 조건에 맞지 않을 때 값, END는 선택의 끝입니다. B는 거부, D는 미확인입니다. 동의하지 않았다는 확정과 확인하지 못했다는 상태를 구분합니다.

## 021~030: 묶고 센 뒤 0건도 보여 주기

~~~sql
SELECT status, COUNT(*) AS total
FROM cases
GROUP BY status
HAVING COUNT(*) >= 2
ORDER BY status;
~~~

GROUP BY는 같은 status끼리 모읍니다. COUNT(*)는 각 묶음의 행 수입니다. HAVING은 묶은 뒤 두 건 이상인 묶음만 남깁니다. 결과는 Open, 5 한 행입니다. WHERE는 묶기 전 원본 행을 거르는 데 쓰므로 HAVING과 적용 시점이 다릅니다.

~~~sql
SELECT SUM(CASE WHEN consent = 1 THEN 1 ELSE 0 END) AS agreed,
       COUNT(*) AS total
FROM customers;
~~~

CASE가 동의한 행에는 1, 나머지에는 0을 붙입니다. SUM으로 더하면 4입니다. 전체 6명 중 4명입니다. 비율 계산 때 100.0처럼 소수점을 쓰면 정수 나눗셈으로 소수 부분을 잃는 것을 피할 수 있습니다.

030번의 연결을 작은 단계로 연습합니다. 아래는 중간 표를 보려는 연습이므로 최종 집계와는 다릅니다.

~~~sql
WITH states(status) AS (
    VALUES ('Open'), ('Closed'), ('Pending')
)
SELECT s.status, c.case_id
FROM states AS s
LEFT JOIN cases AS c ON c.status = s.status
ORDER BY s.status, c.case_id;
~~~

states는 이 문장 안에서만 쓰는 상태 목록입니다. s는 states의 별명, c는 cases의 별명입니다. s.status는 “s 표에 있는 status”라는 뜻입니다. ON은 두 표를 붙일 기준입니다. LEFT JOIN은 왼쪽 상태를 모두 남깁니다. 결과 7행 중 Pending에는 연결할 문의가 없어서 case_id가 NULL입니다.

030번에서는 s.status별로 묶고 COUNT(c.case_id)를 셉니다. NULL을 제외하므로 Pending은 0입니다. COUNT(*)를 쓰면 문의가 없는 표시 행까지 세어 1이 됩니다. 이 차이가 낯설다면 031~034번을 먼저 풀고 돌아옵니다.

## 031~040: 연결과 중간 결과를 눈으로 확인하기

~~~sql
SELECT c.customer_id, q.case_id
FROM customers AS c
LEFT JOIN cases AS q ON q.customer_id = c.customer_id
ORDER BY c.customer_id, q.case_id;
~~~

A에게는 문의가 두 건이므로 A가 두 행 나옵니다. E에게는 문의가 없지만 E는 남고 문의 번호가 NULL입니다. LEFT JOIN을 JOIN으로 바꾸면 E가 사라집니다. 총 행 수는 각각 7행과 6행입니다.

WITH로 중간 결과에 이름을 붙이면 긴 문제를 나눌 수 있습니다.

~~~sql
WITH public_replies AS (
    SELECT case_id, happened_at
    FROM activities
    WHERE actor = 'agent' AND visibility = 'public'
)
SELECT case_id, MIN(happened_at) AS first_reply
FROM public_replies
GROUP BY case_id
ORDER BY case_id;
~~~

괄호 안은 상담원의 공개 답변만 고릅니다. 바깥 조회는 문의별 가장 이른 시각을 찾습니다. C01, C03, C05만 나옵니다. 답이 없는 문의도 보려면 이 중간 결과를 전체 cases에 LEFT JOIN해야 합니다. 답변 표만 조회해서는 미응답 문의를 찾을 수 없습니다.

NOT EXISTS는 “조건에 맞는 연결 행이 하나도 없을 때”입니다. 안쪽 SELECT 1의 1은 건수가 아니라 존재 여부를 확인하기 위한 값입니다.

~~~sql
SELECT c.customer_id
FROM customers AS c
WHERE NOT EXISTS (
    SELECT 1 FROM cases AS q
    WHERE q.customer_id = c.customer_id
)
ORDER BY c.customer_id;
~~~

결과는 E입니다. 바깥 고객 번호마다 안쪽에 해당 문의가 있는지 보는 생각으로 읽습니다.

## 041~050: 긴 OVER 괄호를 읽는 순서

~~~sql
SELECT case_id, team, started_at,
       ROW_NUMBER() OVER (
           PARTITION BY case_id ORDER BY started_at, event_id
       ) AS seq,
       LAG(team) OVER (
           PARTITION BY case_id ORDER BY started_at, event_id
       ) AS previous_team
FROM handoffs
ORDER BY case_id, started_at, event_id;
~~~

OVER 괄호는 각 행이 어느 묶음과 순서를 볼지 정합니다. PARTITION BY case_id는 문의별로 새 묶음을 시작합니다. C01의 seq는 1, 2, 3이고 previous_team은 NULL, Sales, Support입니다. C02는 새 묶음이므로 다시 1입니다.

순번 1만 고르고 싶다면 위 결과를 WITH numbered AS (...) 같은 중간 결과로 만든 다음 바깥 SELECT에서 WHERE seq = 1을 씁니다. 같은 SELECT의 WHERE에서 방금 만든 윈도 함수 별명을 바로 쓰면 오류가 납니다.

GROUP BY는 여러 원본 행을 묶어 행 수를 줄이고, 윈도 함수는 원본 행을 유지하며 계산 값을 붙입니다. 둘의 차이를 결과표로 확인하세요.

## 051~060: 같은 표 두 번 읽기와 양쪽 번호 모으기

동일 이메일 후보를 찾을 때 customers를 a와 b로 두 번 읽습니다. 자기 자신과 짝지어지는 것을 막고 A-E와 E-A의 반복을 없애려면 `a.customer_id < b.customer_id` 조건을 사용합니다. 이름이나 이메일이 같다는 이유만으로 실제 같은 사람이라고 확정하지 않습니다.

~~~sql
WITH keys AS (
    SELECT reservation_id FROM reservations WHERE status = 'booked'
    UNION
    SELECT reservation_id FROM dealer_snapshot
)
SELECT reservation_id FROM keys ORDER BY reservation_id;
~~~

UNION은 두 조회의 행을 합하고 중복을 없앱니다. 결과는 R1, R2, R3, R5, R6입니다. UNION ALL은 중복도 남깁니다. 두 SELECT의 열 개수와 의미를 맞춰야 합니다. 전체 번호 목록에 CRM과 딜러를 각각 LEFT JOIN하면 한쪽에만 있는 예약도 놓치지 않습니다.

## 061~070: 시간을 한 조각씩 계산하기

~~~sql
SELECT ROUND(
    (JULIANDAY('2026-12-04 18:00:00')
     - JULIANDAY('2026-12-04 17:50:00')) * 1440,
    1
) AS minutes;
~~~

결과는 10.0분입니다. JULIANDAY는 일 단위 수로 바꿉니다. 1일은 24 × 60 = 1440분이므로 1440을 곱합니다. ROUND의 1은 소수 한 자리입니다.

영업 구간과 문의 구간이 겹치는지 먼저 확인합니다. 겹칠 때만 늦은 시작과 이른 끝 사이를 계산합니다. 겹치지 않는 날까지 빼면 음수가 될 수 있습니다. 062번에서 중간 시작과 끝을 출력하고 063번에서 합하는 순서를 지킵니다. 달력에 기록이 없다는 사실과 휴무라는 업무 판단도 구분해야 합니다.

## 071~080: 새로운 표 이름을 배우는 단계

Account는 거래처, Contact는 연락처, Case는 문의, Task는 후속 작업을 보관하는 Salesforce 표준 객체입니다. 이 교재에서는 가상 딜러를 Account로 표현합니다. 실제 조직에서는 구조가 달라질 수 있습니다.

SOQL의 `Contact.Account.Name`이라는 말은 Contact에서 연결된 거래처 이름을 읽는 관계를 설명한 표현입니다. 실제 Contact 조회의 SELECT에는 `Account.Name`을 씁니다. SQL의 customers 이름을 그대로 넣지 않습니다. 조회 예제와 기대 결과는 [8단원](lessons/08-soql.md)에 있습니다.

## 081~090: 기호부터 읽는 Apex

| 기호 | 역할 |
|---|---|
| ; | 문장 끝 |
| ( ) | 함수에 전달할 값이나 if 조건 |
| { } | 함께 실행할 코드 묶음 또는 목록의 초기값 |
| [ ] | 목록의 위치를 읽거나 Apex 안의 SOQL을 감싸는 문맥 |
| = | 오른쪽 값을 왼쪽 변수에 넣기 |
| == | 두 값이 같은지 비교 |
| ! | 참과 거짓 뒤집기 |
| && / 두 개의 세로선 | Apex의 AND / OR |
| // | 이 줄의 뒤쪽은 설명 주석 |

List는 순서가 있는 목록, Set은 중복을 없앤 집합, Map은 키로 값을 찾는 보관함입니다. 다음 코드는 한 번에 실행할 수 있습니다.

~~~java
List<String> names = new List<String>{'A', 'B', 'A'};
System.debug(names.size());
System.debug(names[0]);
Set<String> uniqueNames = new Set<String>(names);
System.debug(uniqueNames.size());
Map<String, Integer> counts = new Map<String, Integer>{'A' => 2};
System.debug(counts.get('A'));
~~~

로그의 기대값은 차례로 3, A, 2, 2입니다. `<String>`은 이 목록에 글자를 넣는다는 뜻입니다. `names[0]`은 첫 번째 값입니다. Map의 `=>`는 키 A에 값 2를 연결하는 코드 기호입니다.

~~~java
Integer total = 0;
List<Integer> values = new List<Integer>{10, 20};
for (Integer value : values) {
    total = total + value;
}
System.debug(total);
~~~

첫 반복에서 value는 10, total은 10입니다. 둘째 반복에서 value는 20, total은 30입니다. 로그에는 30이 기대됩니다. 반복문 안에서 같은 조회를 계속 실행하면 플랫폼 제한에 빨리 닿을 수 있습니다. 먼저 필요한 기록을 한 번에 조회하고 목록을 처리하는 방식을 090번에서 연습합니다.

## 091~100: 기능 선언과 실행을 나누기

메서드를 클래스에 저장하는 것은 기능을 준비하는 일입니다. 메서드를 호출해야 실제로 실행됩니다. `public static String normalizeEmail(String email)`은 “email이라는 글자를 입력받고 글자를 결과로 돌려주는 normalizeEmail 기능”이라는 뜻입니다.

091~095번은 기능이 늘어나는 문제입니다. 다음 준비 목록을 읽고 한 단계씩 진행하세요.

| 구간 | 먼저 할 수 있어야 하는 것 | 막히면 돌아갈 곳 |
|---|---|---|
| 091~093 | if와 return으로 결과를 정하기 | 082~083, 088, 10단원 HelloPractice |
| 094 | SOQL 결과를 List에 담고 Set으로 대상 전달하기 | 086, 089~090 |
| 095 | 기존 기록 확인, 새 Task 목록 만들기, 한 번 저장 | 084~087, 094 |
| 096 | 실패 메시지 읽고 바뀐 데이터 되돌리기 | Salesforce 시작 안내와 10단원 try 설명 |
| 097~098 | 실제값과 기대값을 assertEquals로 비교 | 091~093의 호출 코드 |
| 099~100 | 테스트용 자료 만들고 같은 기능 두 번 호출 | 094~095와 097~098 |

`return`은 결과를 돌려주고 해당 메서드를 끝냅니다. `void`는 돌려줄 값이 없다는 뜻입니다. `insert`는 목록의 새 레코드를 데이터베이스에 저장합니다. Test.startTest와 Test.stopTest 사이에는 시험할 기능 호출을 두고 그 뒤에 결과를 비교합니다. 테스트는 전용 시험 실행이며 운영 자료로 증명한 것과 다릅니다.

테스트 결과는 실제 Salesforce에서 실행한 뒤 기록합니다. 이 문서의 Apex 예제는 설명과 기대값이며 조직 실행 결과가 아닙니다.
