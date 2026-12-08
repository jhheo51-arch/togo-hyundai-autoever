# 6단원 | 운영 데이터 검수

[교재 목차](../README.md) / [저장과 등록](../SUBMIT.md) / [직무 연결](../WHY-CRM.md) / [작은 문법 예제](../SYNTAX-BRIDGES.md)

선수 범위는 5단원까지입니다. 하루 3~5문제를 기준으로 스스로 설명할 수 있는 만큼 진행합니다.

## 새 개념

양쪽 키로 기록을 찾고 나머지 값을 비교합니다. 한쪽에만 있는 행도 보여야 합니다. UNION은 키를 합쳐 중복을 줄이고 UNION ALL은 반복을 남깁니다.

## 먼저 따라 입력하기

~~~sql
SELECT reservation_id
FROM reservations
WHERE status = 'booked'
UNION
SELECT reservation_id
FROM dealer_snapshot;
~~~

data/crm-training.sqlite3에서 실행하세요. 열과 행을 읽은 뒤 문제를 풉니다. 각 문제는 독립적인 조회이며 원본을 바꾸지 않습니다.

## 같은 건수와 같은 기록을 구별하기

가상 CRM에는 유효 예약 R1,R2,R3,R5가 있습니다. 딜러 원본에는 R2,R3,R5,R6가 있습니다. 두 목록 모두 네 건이지만 R1은 CRM에만 있고 R6은 원본에만 있습니다. R3는 양쪽에 있어도 시간이 다릅니다.

예약 ID로 연결한 뒤 예정 시각을 비교해야 합니다. 두 표에서 동일 시간까지 연결 조건으로 요구하면 시간 차이를 단순 누락으로 해석할 수 있습니다.

UNION은 두 목록을 합쳐 반복 키를 한 번만 남깁니다. 060번에서는 이렇게 만든 키 목록에 CRM과 원본을 각각 LEFT JOIN합니다. 원본 쪽 예약 번호가 NULL이면 CRM에만 있는 기록입니다.

**051~052번 준비** 고객 A의 이메일은 공백이 있고 E의 이메일은 대문자입니다. LOWER(TRIM(email))을 적용하면 같아집니다. a.customer_id < b.customer_id는 A-E와 E-A를 둘 다 출력하지 않게 합니다. 중복 후보는 사람이 확인할 목록이며 동일 인물 확정과는 별도 판단입니다.

**직무 연결** 실제 발송 후보나 고객 데이터의 누락과 중복을 근거와 함께 검토하는 개발 연습입니다.

## 문제 051 | 이메일 중복 후보

**실행 준비** DB Browser에서 data/crm-training.sqlite3를 연 뒤 Execute SQL 탭에서 풉니다. 읽을 표는 customers입니다.

**작게 나눠 풀기**

1. 이메일을 정규화해 봅니다.
2. NULL을 제외하고 같은 값 두 건 이상을 찾습니다.
3. 기대값과 실제값을 비교하고, 왜 그 결과가 나왔는지 학습기록에 한 문장을 씁니다.

**업무 요청** 정규화 이메일을 두 고객 이상이 사용하는 경우 이메일과 customer_count를 구하세요.

**결과표 모양** 열 순서는 `normalized_email`, `customer_count`입니다. 첫 데이터 행은 `a@example.invalid`, `2`입니다. [전체 기대 결과 CSV](../data/expected-051.csv)에서 코드를 보지 않고 모든 값을 확인할 수 있습니다.

**작성 위치** submissions/051.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 1행인지 확인합니다. 결과 한 행이 어떤 원본 기록에서 나왔는지 설명합니다. 집계값은 해당 원본 여러 행을 직접 세어 봅니다.

<details><summary>힌트 열기</summary>

동일 이메일만으로 같은 사람이라고 확정하지 않습니다.

</details>

[정답과 실행 결과](../answers/06-quality.md#문제-051)

## 문제 052 | 고객 쌍 만들기

**실행 준비** DB Browser에서 data/crm-training.sqlite3를 연 뒤 Execute SQL 탭에서 풉니다. 읽을 표는 customers입니다.

**작게 나눠 풀기**

1. 고객 표를 두 별명으로 연결합니다.
2. 이메일이 같되 작은 ID에서 큰 ID로 한 쌍만 남깁니다.
3. 기대값과 실제값을 비교하고, 왜 그 결과가 나왔는지 학습기록에 한 문장을 씁니다.

**업무 요청** 정규화 이메일이 같은 고객 쌍 a_id,b_id를 역순이나 자기 자신 없이 구하세요.

**결과표 모양** 열 순서는 `a_id`, `b_id`입니다. 첫 데이터 행은 `A`, `E`입니다. [전체 기대 결과 CSV](../data/expected-052.csv)에서 코드를 보지 않고 모든 값을 확인할 수 있습니다.

**작성 위치** submissions/052.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 1행인지 확인합니다. 결과 한 행이 어떤 원본 기록에서 나왔는지 설명합니다. 집계값은 해당 원본 여러 행을 직접 세어 봅니다.

<details><summary>힌트 열기</summary>

자기 조인에 a ID가 b ID보다 작다는 조건을 둡니다.

</details>

[정답과 실행 결과](../answers/06-quality.md#문제-052)

## 문제 053 | CRM 초과 예약

**실행 준비** DB Browser에서 data/crm-training.sqlite3를 연 뒤 Execute SQL 탭에서 풉니다. 읽을 표는 reservations, dealer_snapshot입니다.

**작게 나눠 풀기**

1. CRM의 booked만 먼저 고릅니다.
2. 그 예약 ID가 원본에 없는지 검사합니다.
3. 기대값과 실제값을 비교하고, 왜 그 결과가 나왔는지 학습기록에 한 문장을 씁니다.

**업무 요청** booked CRM 예약 중 원본에 없는 예약 ID를 찾으세요.

**결과표 모양** 열 순서는 `reservation_id`입니다. 첫 데이터 행은 `R1`입니다. [전체 기대 결과 CSV](../data/expected-053.csv)에서 코드를 보지 않고 모든 값을 확인할 수 있습니다.

**작성 위치** submissions/053.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 1행인지 확인합니다. 결과 한 행이 어떤 원본 기록에서 나왔는지 설명합니다. 집계값은 해당 원본 여러 행을 직접 세어 봅니다.

<details><summary>힌트 열기</summary>

cancelled R4를 먼저 제외합니다.

</details>

[정답과 실행 결과](../answers/06-quality.md#문제-053)

## 문제 054 | CRM 누락 예약

**실행 준비** DB Browser에서 data/crm-training.sqlite3를 연 뒤 Execute SQL 탭에서 풉니다. 읽을 표는 reservations, dealer_snapshot입니다.

**작게 나눠 풀기**

1. 딜러 원본에서 출발합니다.
2. 그 예약 ID가 유효 CRM에 없는지 검사합니다.
3. 기대값과 실제값을 비교하고, 왜 그 결과가 나왔는지 학습기록에 한 문장을 씁니다.

**업무 요청** 원본에 있지만 booked CRM에 없는 예약 ID를 찾으세요.

**결과표 모양** 열 순서는 `reservation_id`입니다. 첫 데이터 행은 `R6`입니다. [전체 기대 결과 CSV](../data/expected-054.csv)에서 코드를 보지 않고 모든 값을 확인할 수 있습니다.

**작성 위치** submissions/054.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 1행인지 확인합니다. 결과 한 행이 어떤 원본 기록에서 나왔는지 설명합니다. 집계값은 해당 원본 여러 행을 직접 세어 봅니다.

<details><summary>힌트 열기</summary>

대조 방향을 바꾸어야 누락을 찾을 수 있습니다.

</details>

[정답과 실행 결과](../answers/06-quality.md#문제-054)

## 문제 055 | 시간 불일치

**실행 준비** DB Browser에서 data/crm-training.sqlite3를 연 뒤 Execute SQL 탭에서 풉니다. 읽을 표는 reservations, dealer_snapshot입니다.

**작게 나눠 풀기**

1. 같은 예약 ID끼리 연결합니다.
2. 시각이 다른 행과 양쪽 시각을 남깁니다.
3. 기대값과 실제값을 비교하고, 왜 그 결과가 나왔는지 학습기록에 한 문장을 씁니다.

**업무 요청** 동일 예약 ID의 booked CRM 시각 crm_time과 원본 시각 dealer_time이 다른 행을 찾으세요.

**결과표 모양** 열 순서는 `reservation_id`, `crm_time`, `dealer_time`입니다. 첫 데이터 행은 `R3`, `2026-12-08 10:00:00`, `2026-12-08 11:00:00`입니다. [전체 기대 결과 CSV](../data/expected-055.csv)에서 코드를 보지 않고 모든 값을 확인할 수 있습니다.

**작성 위치** submissions/055.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 1행인지 확인합니다. 결과 한 행이 어떤 원본 기록에서 나왔는지 설명합니다. 집계값은 해당 원본 여러 행을 직접 세어 봅니다.

<details><summary>힌트 열기</summary>

연결할 키와 비교할 값을 구별합니다.

</details>

[정답과 실행 결과](../answers/06-quality.md#문제-055)

## 문제 056 | 총건수의 함정

**실행 준비** DB Browser에서 data/crm-training.sqlite3를 연 뒤 Execute SQL 탭에서 풉니다. 읽을 표는 reservations, dealer_snapshot입니다.

**작게 나눠 풀기**

1. 양쪽 유효 예약 수를 각각 구합니다.
2. 53~55번 오류와 동시에 설명합니다.
3. 기대값과 실제값을 비교하고, 왜 그 결과가 나왔는지 학습기록에 한 문장을 씁니다.

**업무 요청** booked CRM 수 crm_count와 원본 수 dealer_count를 한 줄로 보여주고 앞 문제의 오류와 함께 설명하세요.

**결과표 모양** 열 순서는 `crm_count`, `dealer_count`입니다. 첫 데이터 행은 `4`, `4`입니다. [전체 기대 결과 CSV](../data/expected-056.csv)에서 코드를 보지 않고 모든 값을 확인할 수 있습니다.

**작성 위치** submissions/056.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 1행인지 확인합니다. 결과 한 행이 어떤 원본 기록에서 나왔는지 설명합니다. 집계값은 해당 원본 여러 행을 직접 세어 봅니다.

<details><summary>힌트 열기</summary>

초과와 누락이 하나씩 있으면 총건수는 같습니다.

</details>

[정답과 실행 결과](../answers/06-quality.md#문제-056)

## 문제 057 | 여러 예약 고객

**실행 준비** DB Browser에서 data/crm-training.sqlite3를 연 뒤 Execute SQL 탭에서 풉니다. 읽을 표는 reservations입니다.

**작게 나눠 풀기**

1. 고객별 booked 개수를 구합니다.
2. 두 건 이상인 고객을 후보로 남깁니다.
3. 기대값과 실제값을 비교하고, 왜 그 결과가 나왔는지 학습기록에 한 문장을 씁니다.

**업무 요청** booked가 두 건 이상인 고객 ID와 booked_count를 구하세요.

**결과표 모양** 열 순서는 `customer_id`, `booked_count`입니다. 첫 데이터 행은 `A`, `2`입니다. [전체 기대 결과 CSV](../data/expected-057.csv)에서 코드를 보지 않고 모든 값을 확인할 수 있습니다.

**작성 위치** submissions/057.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 1행인지 확인합니다. 결과 한 행이 어떤 원본 기록에서 나왔는지 설명합니다. 집계값은 해당 원본 여러 행을 직접 세어 봅니다.

<details><summary>힌트 열기</summary>

예약 여러 건은 검토 후보입니다. 원본으로 사실을 확인합니다.

</details>

[정답과 실행 결과](../answers/06-quality.md#문제-057)

## 문제 058 | 연락 가능 예약

**실행 준비** DB Browser에서 data/crm-training.sqlite3를 연 뒤 Execute SQL 탭에서 풉니다. 읽을 표는 customers, dealer_snapshot입니다.

**작게 나눠 풀기**

1. 원본 예약에 고객 연락처를 붙입니다.
2. 가상 동의와 이메일 조건을 적용합니다.
3. 기대값과 실제값을 비교하고, 왜 그 결과가 나왔는지 학습기록에 한 문장을 씁니다.

**업무 요청** 원본 예약 중 이메일과 동의 1을 가진 고객의 예약 ID, 고객 ID, 예정 시각을 구하세요.

**결과표 모양** 열 순서는 `reservation_id`, `customer_id`, `scheduled_at`입니다. 첫 데이터 행은 `R2`, `A`, `2026-12-08 14:00:00`입니다. [전체 기대 결과 CSV](../data/expected-058.csv)에서 코드를 보지 않고 모든 값을 확인할 수 있습니다.

**작성 위치** submissions/058.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 2행인지 확인합니다. 결과 한 행이 어떤 원본 기록에서 나왔는지 설명합니다. 집계값은 해당 원본 여러 행을 직접 세어 봅니다.

<details><summary>힌트 열기</summary>

안내 기준은 가상 정책입니다.

</details>

[정답과 실행 결과](../answers/06-quality.md#문제-058)

## 문제 059 | 제외 사유

**실행 준비** DB Browser에서 data/crm-training.sqlite3를 연 뒤 Execute SQL 탭에서 풉니다. 읽을 표는 customers입니다.

**작게 나눠 풀기**

1. 미확인, 거부, 이메일 누락의 우선순위를 적습니다.
2. CASE로 첫 만족 사유를 반환합니다.
3. 기대값과 실제값을 비교하고, 왜 그 결과가 나왔는지 학습기록에 한 문장을 씁니다.

**업무 요청** 고객별 reason을 unknown_consent,denied,missing_email,eligible 우선순위로 만드세요.

**결과표 모양** 열 순서는 `customer_id`, `reason`입니다. 첫 데이터 행은 `A`, `eligible`입니다. [전체 기대 결과 CSV](../data/expected-059.csv)에서 코드를 보지 않고 모든 값을 확인할 수 있습니다.

**작성 위치** submissions/059.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 6행인지 확인합니다. 결과 한 행이 어떤 원본 기록에서 나왔는지 설명합니다. 집계값은 해당 원본 여러 행을 직접 세어 봅니다.

<details><summary>힌트 열기</summary>

CASE는 앞에서 만족한 조건의 결과를 적용합니다.

</details>

[정답과 실행 결과](../answers/06-quality.md#문제-059)

## 문제 060 | 검수 보고서

**실행 준비** DB Browser에서 data/crm-training.sqlite3를 연 뒤 Execute SQL 탭에서 풉니다. 읽을 표는 reservations, dealer_snapshot입니다.

**작게 나눠 풀기**

1. 양쪽 예약 ID의 합집합을 만듭니다.
2. 각 키에 두 표를 붙여 존재 여부와 시각 차이를 분류합니다.
3. 기대값과 실제값을 비교하고, 왜 그 결과가 나왔는지 학습기록에 한 문장을 씁니다.

**업무 요청** 모든 유효 예약 ID를 모아 result를 crm_only,dealer_only,time_mismatch,match로 분류하세요.

**결과표 모양** 열 순서는 `reservation_id`, `result`입니다. 첫 데이터 행은 `R1`, `crm_only`입니다. [전체 기대 결과 CSV](../data/expected-060.csv)에서 코드를 보지 않고 모든 값을 확인할 수 있습니다.

**작성 위치** submissions/060.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 5행인지 확인합니다. 결과 한 행이 어떤 원본 기록에서 나왔는지 설명합니다. 집계값은 해당 원본 여러 행을 직접 세어 봅니다.

<details><summary>힌트 열기</summary>

양쪽 키 합집합을 기준으로 LEFT JOIN합니다.

</details>

[정답과 실행 결과](../answers/06-quality.md#문제-060)
