# 4단원 | 연결과 첫 응답

[교재 목차](../README.md) / [저장과 등록](../SUBMIT.md) / [직무 연결](../WHY-CRM.md) / [작은 문법 예제](../SYNTAX-BRIDGES.md)

선수 범위는 3단원까지입니다. 하루 3~5문제를 기준으로 스스로 설명할 수 있는 만큼 진행합니다.

## 새 개념

JOIN은 관련 키를 연결합니다. LEFT JOIN은 왼쪽 행을 남깁니다. WITH는 중간 결과에 이름을 붙이는 CTE입니다. 한 문의에 여러 활동이 있으면 조인 행이 늘어납니다.

## 먼저 따라 입력하기

~~~sql
SELECT c.case_id,
       a.activity_id
FROM cases c
LEFT JOIN activities a ON a.case_id = c.case_id;
~~~

data/crm-training.sqlite3에서 실행하세요. 열과 행을 읽은 뒤 문제를 풉니다. 각 문제는 독립적인 조회이며 원본을 바꾸지 않습니다.

## 표를 붙인다는 뜻

문의 C01에는 고객 이름 대신 customer_id A가 들어 있습니다. customers에서 A를 찾아 붙이면 Demo A라는 이름을 알 수 있습니다. 이것이 키로 표를 연결하는 조인입니다.

~~~sql
SELECT q.case_id, c.name
FROM cases AS q
JOIN customers AS c
    ON q.customer_id = c.customer_id
WHERE q.case_id = 'C01';
~~~

q는 cases의 짧은 별명입니다. q.customer_id는 “문의 표 쪽 고객 ID”라는 뜻입니다. ON은 두 표에서 어떤 값이 같아야 연결할지를 정합니다. 이 예제의 결과는 C01, Demo A입니다.

LEFT JOIN에서 왼쪽은 FROM 뒤의 표입니다. 고객 E에게 문의가 없어도 고객 명단에는 E를 남길 수 있습니다. COUNT(q.case_id)는 실제로 붙은 문의만 셉니다.

**036~038번 준비** 첫 공개 답변을 먼저 별도로 구해 보고 그 결과를 r이라는 이름으로 붙여 봅니다. WITH 안의 조회만 실행해도 됩니다. NOT EXISTS는 “이 문의에 해당하는 공개 상담원 답변이 한 건도 없는가?”라는 질문입니다. SELECT 1의 1은 실제 답변 내용 대신 존재 여부만 확인하려고 쓴 상수입니다.

**직무 연결** 고객, 딜러, 문의처럼 나뉜 기록을 연결해 한 고객의 상황을 보여주는 CRM 화면을 준비합니다.

## 문제 031 | 고객과 딜러

**실행 준비** DB Browser에서 data/crm-training.sqlite3를 연 뒤 Execute SQL 탭에서 풉니다. 읽을 표는 dealers, customers입니다.

**작게 나눠 풀기**

1. 고객 표의 dealer_id를 읽습니다.
2. 동일 ID의 딜러 이름과 법인을 붙입니다.
3. 기대값과 실제값을 비교하고, 왜 그 결과가 나왔는지 학습기록에 한 문장을 씁니다.

**업무 요청** 모든 고객 ID, 딜러 이름 dealer_name, 법인 market을 조회하세요.

**결과표 모양** 열 순서는 `customer_id`, `dealer_name`, `market`입니다. 첫 데이터 행은 `A`, `Tokyo Demo`, `JP`입니다. [전체 기대 결과 CSV](../data/expected-031.csv)에서 코드를 보지 않고 모든 값을 확인할 수 있습니다.

**작성 위치** submissions/031.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 6행인지 확인합니다. 결과 한 행이 어떤 원본 기록에서 나왔는지 설명합니다. 집계값은 해당 원본 여러 행을 직접 세어 봅니다.

<details><summary>힌트 열기</summary>

ON에 두 표를 연결할 키를 씁니다.

</details>

[정답과 실행 결과](../answers/04-join.md#문제-031)

## 문제 032 | 문의와 이름

**실행 준비** DB Browser에서 data/crm-training.sqlite3를 연 뒤 Execute SQL 탭에서 풉니다. 읽을 표는 customers, cases입니다.

**작게 나눠 풀기**

1. 문의의 customer_id를 찾습니다.
2. 동일 고객의 이름을 붙입니다.
3. 기대값과 실제값을 비교하고, 왜 그 결과가 나왔는지 학습기록에 한 문장을 씁니다.

**업무 요청** 문의 ID, 고객 이름 customer_name, 문의 상태를 조회하세요.

**결과표 모양** 열 순서는 `case_id`, `customer_name`, `status`입니다. 첫 데이터 행은 `C01`, `Demo A`, `Open`입니다. [전체 기대 결과 CSV](../data/expected-032.csv)에서 코드를 보지 않고 모든 값을 확인할 수 있습니다.

**작성 위치** submissions/032.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 6행인지 확인합니다. 결과 한 행이 어떤 원본 기록에서 나왔는지 설명합니다. 집계값은 해당 원본 여러 행을 직접 세어 봅니다.

<details><summary>힌트 열기</summary>

q와 c는 표의 별명입니다.

</details>

[정답과 실행 결과](../answers/04-join.md#문제-032)

## 문제 033 | 문의 없는 고객

**실행 준비** DB Browser에서 data/crm-training.sqlite3를 연 뒤 Execute SQL 탭에서 풉니다. 읽을 표는 customers, cases입니다.

**작게 나눠 풀기**

1. 고객 목록에서 LEFT JOIN을 시작합니다.
2. 오른쪽 문의 ID가 NULL인 고객을 찾습니다.
3. 기대값과 실제값을 비교하고, 왜 그 결과가 나왔는지 학습기록에 한 문장을 씁니다.

**업무 요청** 문의가 없는 고객 ID를 찾으세요.

**결과표 모양** 열 순서는 `customer_id`입니다. 첫 데이터 행은 `E`입니다. [전체 기대 결과 CSV](../data/expected-033.csv)에서 코드를 보지 않고 모든 값을 확인할 수 있습니다.

**작성 위치** submissions/033.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 1행인지 확인합니다. 결과 한 행이 어떤 원본 기록에서 나왔는지 설명합니다. 집계값은 해당 원본 여러 행을 직접 세어 봅니다.

<details><summary>힌트 열기</summary>

LEFT JOIN은 왼쪽 고객을 모두 남깁니다.

</details>

[정답과 실행 결과](../answers/04-join.md#문제-033)

## 문제 034 | 고객별 0건 포함

**실행 준비** DB Browser에서 data/crm-training.sqlite3를 연 뒤 Execute SQL 탭에서 풉니다. 읽을 표는 customers, cases입니다.

**작게 나눠 풀기**

1. 모든 고객이 남는 연결을 만듭니다.
2. 고객별로 실제 문의 ID를 셉니다.
3. 기대값과 실제값을 비교하고, 왜 그 결과가 나왔는지 학습기록에 한 문장을 씁니다.

**업무 요청** 모든 고객 ID와 문의 수 case_count를 구하세요.

**결과표 모양** 열 순서는 `customer_id`, `case_count`입니다. 첫 데이터 행은 `A`, `2`입니다. [전체 기대 결과 CSV](../data/expected-034.csv)에서 코드를 보지 않고 모든 값을 확인할 수 있습니다.

**작성 위치** submissions/034.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 6행인지 확인합니다. 결과 한 행이 어떤 원본 기록에서 나왔는지 설명합니다. 집계값은 해당 원본 여러 행을 직접 세어 봅니다.

<details><summary>힌트 열기</summary>

오른쪽 문의 ID를 세야 0건이 가능합니다.

</details>

[정답과 실행 결과](../answers/04-join.md#문제-034)

## 문제 035 | 행 수 증가

**실행 준비** DB Browser에서 data/crm-training.sqlite3를 연 뒤 Execute SQL 탭에서 풉니다. 읽을 표는 cases, activities입니다.

**작게 나눠 풀기**

1. 조인 결과의 C01 반복을 확인합니다.
2. 전체 행 수와 DISTINCT 문의 수를 비교합니다.
3. 기대값과 실제값을 비교하고, 왜 그 결과가 나왔는지 학습기록에 한 문장을 씁니다.

**업무 요청** 문의와 활동을 내부 조인한 행 수 joined_rows와 서로 다른 문의 수 distinct_cases를 구하세요.

**결과표 모양** 열 순서는 `joined_rows`, `distinct_cases`입니다. 첫 데이터 행은 `9`, `6`입니다. [전체 기대 결과 CSV](../data/expected-035.csv)에서 코드를 보지 않고 모든 값을 확인할 수 있습니다.

**작성 위치** submissions/035.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 1행인지 확인합니다. 결과 한 행이 어떤 원본 기록에서 나왔는지 설명합니다. 집계값은 해당 원본 여러 행을 직접 세어 봅니다.

<details><summary>힌트 열기</summary>

한 문의에 여러 활동이 있으면 연결 후 행이 늘어납니다.

</details>

[정답과 실행 결과](../answers/04-join.md#문제-035)

## 문제 036 | 첫 공개 답변

**실행 준비** DB Browser에서 data/crm-training.sqlite3를 연 뒤 Execute SQL 탭에서 풉니다. 읽을 표는 activities입니다.

**작게 나눠 풀기**

1. 공개 상담원 활동만 먼저 조회합니다.
2. 문의별 가장 이른 시각을 구합니다.
3. 기대값과 실제값을 비교하고, 왜 그 결과가 나왔는지 학습기록에 한 문장을 씁니다.

**업무 요청** 문의별 첫 공개 상담원 답변 first_reply를 구하세요. 답변 있는 문의만 표시합니다.

**결과표 모양** 열 순서는 `case_id`, `first_reply`입니다. 첫 데이터 행은 `C01`, `2026-12-07 09:10:00`입니다. [전체 기대 결과 CSV](../data/expected-036.csv)에서 코드를 보지 않고 모든 값을 확인할 수 있습니다.

**작성 위치** submissions/036.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 3행인지 확인합니다. 결과 한 행이 어떤 원본 기록에서 나왔는지 설명합니다. 집계값은 해당 원본 여러 행을 직접 세어 봅니다.

<details><summary>힌트 열기</summary>

담당자 종류와 공개 여부를 먼저 제한합니다.

</details>

[정답과 실행 결과](../answers/04-join.md#문제-036)

## 문제 037 | 미응답 보존

**실행 준비** DB Browser에서 data/crm-training.sqlite3를 연 뒤 Execute SQL 탭에서 풉니다. 읽을 표는 cases, activities입니다.

**작게 나눠 풀기**

1. 036의 결과를 중간 표로 만듭니다.
2. 모든 문의에 그 결과를 LEFT JOIN합니다.
3. 기대값과 실제값을 비교하고, 왜 그 결과가 나왔는지 학습기록에 한 문장을 씁니다.

**업무 요청** 모든 문의 ID, 접수 시각, 첫 공개 답변 시각을 보여주세요. 미응답도 남깁니다.

**결과표 모양** 열 순서는 `case_id`, `opened_at`, `first_reply`입니다. 첫 데이터 행은 `C01`, `2026-12-04 17:50:00`, `2026-12-07 09:10:00`입니다. [전체 기대 결과 CSV](../data/expected-037.csv)에서 코드를 보지 않고 모든 값을 확인할 수 있습니다.

**작성 위치** submissions/037.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 6행인지 확인합니다. 결과 한 행이 어떤 원본 기록에서 나왔는지 설명합니다. 집계값은 해당 원본 여러 행을 직접 세어 봅니다.

<details><summary>힌트 열기</summary>

답변 집계를 만든 뒤 문의에서 LEFT JOIN합니다.

</details>

[정답과 실행 결과](../answers/04-join.md#문제-037)

## 문제 038 | 미응답 목록

**실행 준비** DB Browser에서 data/crm-training.sqlite3를 연 뒤 Execute SQL 탭에서 풉니다. 읽을 표는 cases, activities입니다.

**작게 나눠 풀기**

1. 문의 하나를 기준으로 답변 존재 여부를 묻습니다.
2. 조건에 맞는 답변이 없는 문의만 남깁니다.
3. 기대값과 실제값을 비교하고, 왜 그 결과가 나왔는지 학습기록에 한 문장을 씁니다.

**업무 요청** 공개 상담원 답변이 없는 문의 ID를 찾으세요.

**결과표 모양** 열 순서는 `case_id`입니다. 첫 데이터 행은 `C02`입니다. [전체 기대 결과 CSV](../data/expected-038.csv)에서 코드를 보지 않고 모든 값을 확인할 수 있습니다.

**작성 위치** submissions/038.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 3행인지 확인합니다. 결과 한 행이 어떤 원본 기록에서 나왔는지 설명합니다. 집계값은 해당 원본 여러 행을 직접 세어 봅니다.

<details><summary>힌트 열기</summary>

NOT EXISTS는 해당 조건의 기록이 없는지를 검사합니다.

</details>

[정답과 실행 결과](../answers/04-join.md#문제-038)

## 문제 039 | 법인별 미응답

**실행 준비** DB Browser에서 data/crm-training.sqlite3를 연 뒤 Execute SQL 탭에서 풉니다. 읽을 표는 dealers, customers, cases, activities입니다.

**작게 나눠 풀기**

1. 미응답 문의 목록을 먼저 만듭니다.
2. 고객과 딜러를 연결해 법인별로 셉니다.
3. 기대값과 실제값을 비교하고, 왜 그 결과가 나왔는지 학습기록에 한 문장을 씁니다.

**업무 요청** 법인별 미응답 건수 unanswered를 구하세요.

**결과표 모양** 열 순서는 `market`, `unanswered`입니다. 첫 데이터 행은 `ID`, `1`입니다. [전체 기대 결과 CSV](../data/expected-039.csv)에서 코드를 보지 않고 모든 값을 확인할 수 있습니다.

**작성 위치** submissions/039.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 3행인지 확인합니다. 결과 한 행이 어떤 원본 기록에서 나왔는지 설명합니다. 집계값은 해당 원본 여러 행을 직접 세어 봅니다.

<details><summary>힌트 열기</summary>

문의에서 고객, 딜러를 거쳐 법인을 찾습니다.

</details>

[정답과 실행 결과](../answers/04-join.md#문제-039)

## 문제 040 | 첫 활동의 함정

**실행 준비** DB Browser에서 data/crm-training.sqlite3를 연 뒤 Execute SQL 탭에서 풉니다. 읽을 표는 cases, activities입니다.

**작게 나눠 풀기**

1. 모든 활동의 최초 시각과 공개 답변 최초 시각을 나란히 구합니다.
2. NULL까지 포함해 서로 다른 행을 고릅니다.
3. 기대값과 실제값을 비교하고, 왜 그 결과가 나왔는지 학습기록에 한 문장을 씁니다.

**업무 요청** 첫 활동 any_first와 첫 공개 답변 public_first가 다른 문의를 찾으세요. NULL도 다름으로 처리합니다.

**결과표 모양** 열 순서는 `case_id`, `any_first`, `public_first`입니다. 첫 데이터 행은 `C01`, `2026-12-04 17:55:00`, `2026-12-07 09:10:00`입니다. [전체 기대 결과 CSV](../data/expected-040.csv)에서 코드를 보지 않고 모든 값을 확인할 수 있습니다.

**작성 위치** submissions/040.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 4행인지 확인합니다. 결과 한 행이 어떤 원본 기록에서 나왔는지 설명합니다. 집계값은 해당 원본 여러 행을 직접 세어 봅니다.

<details><summary>힌트 열기</summary>

SQLite IS NOT 비교는 NULL도 다룰 수 있습니다.

</details>

[정답과 실행 결과](../answers/04-join.md#문제-040)
