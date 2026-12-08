# 5단원 | 순서와 이력

[교재 목차](../README.md) / [저장과 등록](../SUBMIT.md) / [직무 연결](../WHY-CRM.md) / [작은 문법 예제](../SYNTAX-BRIDGES.md)

선수 범위는 4단원까지입니다. 하루 3~5문제를 기준으로 스스로 설명할 수 있는 만큼 진행합니다.

## 새 개념

윈도 함수는 행을 유지하며 순번이나 앞뒤 값을 구합니다. PARTITION BY는 묶음이고 ORDER BY는 그 안의 순서입니다. LAG는 앞, LEAD는 뒤를 봅니다.

## 먼저 따라 입력하기

~~~sql
SELECT case_id,
       activity_id,
       ROW_NUMBER() OVER(PARTITION BY case_id
                         ORDER BY happened_at, activity_id) AS n
FROM activities;
~~~

data/crm-training.sqlite3에서 실행하세요. 열과 행을 읽은 뒤 문제를 풉니다. 각 문제는 독립적인 조회이며 원본을 바꾸지 않습니다.

## 여러 기록의 순서 읽기

C01의 담당 이력은 Sales 09시, Support 10시, Sales 11시입니다. 각 행을 유지하면서 앞뒤 값을 붙여야 “다시 돌아왔다”는 사실이 보입니다.

ROW_NUMBER() OVER(PARTITION BY case_id ORDER BY happened_at, activity_id)는 “문의별로 시간을 정렬하고 1부터 번호를 붙여라”라는 뜻입니다. 시간이 같으면 ID로 순서를 확정합니다. PARTITION BY가 없으면 전체 기록에 하나의 순번이 붙습니다.

LAG(team)은 이전 행의 팀, LEAD(started_at)은 다음 행의 시작 시각입니다. 문의가 끝나지 않은 마지막 행에는 다음 값이 없어 NULL이 됩니다. 마지막 구간의 끝을 정오로 고정하면 같은 입력에 같은 결과를 얻습니다.

**041번 준비** JULIANDAY는 시각을 일수로 바꾸는 SQLite 함수입니다. 두 시각을 빼면 며칠 차이인지 나오고, 24시간 × 60분인 1440을 곱하면 분 단위가 됩니다. 달력상 시간에는 밤과 주말도 포함됩니다. 영업시간은 7단원에서 계산합니다.

**049번 준비** ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW는 “정렬한 첫 행부터 지금 행까지”라는 뜻입니다. 날짜별 건수 1과 5에 이 구간의 SUM을 적용하면 누적 1과 6입니다.

**직무 연결** CRM 이력을 읽어 처리 지연이나 반복 이관을 설명하는 연습입니다.

## 문제 041 | 달력 경과 분

**실행 준비** DB Browser에서 data/crm-training.sqlite3를 연 뒤 Execute SQL 탭에서 풉니다. 읽을 표는 cases, activities입니다.

**작게 나눠 풀기**

1. 문의와 첫 답변을 연결합니다.
2. 두 날짜의 차이를 분으로 바꾸고 반올림합니다.
3. 기대값과 실제값을 비교하고, 왜 그 결과가 나왔는지 학습기록에 한 문장을 씁니다.

**업무 요청** 각 문의의 첫 공개 답변까지 달력상 경과 분 elapsed_minutes를 소수 한 자리로 구하세요. 미응답은 NULL입니다.

**결과표 모양** 열 순서는 `case_id`, `elapsed_minutes`입니다. 첫 데이터 행은 `C01`, `3800.0`입니다. [전체 기대 결과 CSV](../data/expected-041.csv)에서 코드를 보지 않고 모든 값을 확인할 수 있습니다.

**작성 위치** submissions/041.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 6행인지 확인합니다. 결과 한 행이 어떤 원본 기록에서 나왔는지 설명합니다. 집계값은 해당 원본 여러 행을 직접 세어 봅니다.

<details><summary>힌트 열기</summary>

JULIANDAY 차이는 일 단위입니다. 1440을 곱해 분으로 바꿉니다.

</details>

[정답과 실행 결과](../answers/05-window.md#문제-041)

## 문제 042 | 미응답 대기 분

**실행 준비** DB Browser에서 data/crm-training.sqlite3를 연 뒤 Execute SQL 탭에서 풉니다. 읽을 표는 cases, activities입니다.

**작게 나눠 풀기**

1. 미응답만 고릅니다.
2. 접수부터 정오까지 분을 계산합니다.
3. 기대값과 실제값을 비교하고, 왜 그 결과가 나왔는지 학습기록에 한 문장을 씁니다.

**업무 요청** 미응답 문의를 12월 7일 정오까지 달력상 대기 분 waiting_minutes로 계산해 큰 순으로 조회하세요.

**결과표 모양** 열 순서는 `case_id`, `waiting_minutes`입니다. 첫 데이터 행은 `C02`, `180.0`입니다. [전체 기대 결과 CSV](../data/expected-042.csv)에서 코드를 보지 않고 모든 값을 확인할 수 있습니다.

**작성 위치** submissions/042.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 3행인지 확인합니다. 결과 한 행이 어떤 원본 기록에서 나왔는지 설명합니다. 집계값은 해당 원본 여러 행을 직접 세어 봅니다.

<details><summary>힌트 열기</summary>

현재 시각 대신 고정 기준 시각을 사용합니다.

</details>

[정답과 실행 결과](../answers/05-window.md#문제-042)

## 문제 043 | 활동 순번

**실행 준비** DB Browser에서 data/crm-training.sqlite3를 연 뒤 Execute SQL 탭에서 풉니다. 읽을 표는 activities입니다.

**작게 나눠 풀기**

1. 문의별 활동을 정렬합니다.
2. 그 묶음 안에서 1부터 번호를 붙입니다.
3. 기대값과 실제값을 비교하고, 왜 그 결과가 나왔는지 학습기록에 한 문장을 씁니다.

**업무 요청** 문의별로 활동 시각, ID 순으로 순번 rn을 붙여 case_id,activity_id,rn을 출력하세요.

**결과표 모양** 열 순서는 `case_id`, `activity_id`, `rn`입니다. 첫 데이터 행은 `C01`, `M01`, `1`입니다. [전체 기대 결과 CSV](../data/expected-043.csv)에서 코드를 보지 않고 모든 값을 확인할 수 있습니다.

**작성 위치** submissions/043.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 9행인지 확인합니다. 결과 한 행이 어떤 원본 기록에서 나왔는지 설명합니다. 집계값은 해당 원본 여러 행을 직접 세어 봅니다.

<details><summary>힌트 열기</summary>

PARTITION BY마다 순번을 새로 시작합니다.

</details>

[정답과 실행 결과](../answers/05-window.md#문제-043)

## 문제 044 | 최근 활동

**실행 준비** DB Browser에서 data/crm-training.sqlite3를 연 뒤 Execute SQL 탭에서 풉니다. 읽을 표는 activities입니다.

**작게 나눠 풀기**

1. 최근 시각이 앞서도록 순번을 매깁니다.
2. 바깥 조회에서 rn이 1인 행을 선택합니다.
3. 기대값과 실제값을 비교하고, 왜 그 결과가 나왔는지 학습기록에 한 문장을 씁니다.

**업무 요청** 문의별 가장 최근 활동 ID와 시각을 구하세요. 동률은 큰 activity_id를 택합니다.

**결과표 모양** 열 순서는 `case_id`, `activity_id`, `happened_at`입니다. 첫 데이터 행은 `C01`, `M03`, `2026-12-07 10:00:00`입니다. [전체 기대 결과 CSV](../data/expected-044.csv)에서 코드를 보지 않고 모든 값을 확인할 수 있습니다.

**작성 위치** submissions/044.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 6행인지 확인합니다. 결과 한 행이 어떤 원본 기록에서 나왔는지 설명합니다. 집계값은 해당 원본 여러 행을 직접 세어 봅니다.

<details><summary>힌트 열기</summary>

WITH로 순번 계산과 순번 필터를 나눕니다.

</details>

[정답과 실행 결과](../answers/05-window.md#문제-044)

## 문제 045 | 직전 팀

**실행 준비** DB Browser에서 data/crm-training.sqlite3를 연 뒤 Execute SQL 탭에서 풉니다. 읽을 표는 handoffs입니다.

**작게 나눠 풀기**

1. C01의 담당팀을 시간순으로 읽습니다.
2. LAG로 이전 팀을 붙입니다.
3. 기대값과 실제값을 비교하고, 왜 그 결과가 나왔는지 학습기록에 한 문장을 씁니다.

**업무 요청** 담당 이력의 case_id,event_id,team과 previous_team을 보여주세요.

**결과표 모양** 열 순서는 `case_id`, `event_id`, `team`, `previous_team`입니다. 첫 데이터 행은 `C01`, `H1`, `Sales`, `NULL`입니다. [전체 기대 결과 CSV](../data/expected-045.csv)에서 코드를 보지 않고 모든 값을 확인할 수 있습니다.

**작성 위치** submissions/045.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 4행인지 확인합니다. 결과 한 행이 어떤 원본 기록에서 나왔는지 설명합니다. 집계값은 해당 원본 여러 행을 직접 세어 봅니다.

<details><summary>힌트 열기</summary>

LAG는 같은 문의의 이전 행 값입니다.

</details>

[정답과 실행 결과](../answers/05-window.md#문제-045)

## 문제 046 | 다음 시각

**실행 준비** DB Browser에서 data/crm-training.sqlite3를 연 뒤 Execute SQL 탭에서 풉니다. 읽을 표는 handoffs입니다.

**작게 나눠 풀기**

1. 각 담당 시작 시각을 시간순으로 읽습니다.
2. LEAD로 다음 시작을 붙입니다.
3. 기대값과 실제값을 비교하고, 왜 그 결과가 나왔는지 학습기록에 한 문장을 씁니다.

**업무 요청** 담당 이력의 case_id,event_id,team,started_at과 next_start를 구하세요.

**결과표 모양** 열 순서는 `case_id`, `event_id`, `team`, `started_at`, `next_start`입니다. 첫 데이터 행은 `C01`, `H1`, `Sales`, `2026-12-07 09:00:00`, `2026-12-07 10:00:00`입니다. [전체 기대 결과 CSV](../data/expected-046.csv)에서 코드를 보지 않고 모든 값을 확인할 수 있습니다.

**작성 위치** submissions/046.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 4행인지 확인합니다. 결과 한 행이 어떤 원본 기록에서 나왔는지 설명합니다. 집계값은 해당 원본 여러 행을 직접 세어 봅니다.

<details><summary>힌트 열기</summary>

LEAD는 다음 행입니다. 마지막은 NULL입니다.

</details>

[정답과 실행 결과](../answers/05-window.md#문제-046)

## 문제 047 | 구간 체류 분

**실행 준비** DB Browser에서 data/crm-training.sqlite3를 연 뒤 Execute SQL 탭에서 풉니다. 읽을 표는 handoffs입니다.

**작게 나눠 풀기**

1. 046의 마지막 NULL을 정오로 바꿉니다.
2. 종료와 시작 차이를 분으로 구합니다.
3. 기대값과 실제값을 비교하고, 왜 그 결과가 나왔는지 학습기록에 한 문장을 씁니다.

**업무 요청** 정오까지 담당 이력별 체류 분 minutes를 구하세요. case_id,event_id,team도 보여주세요.

**결과표 모양** 열 순서는 `case_id`, `event_id`, `team`, `minutes`입니다. 첫 데이터 행은 `C01`, `H1`, `Sales`, `60.0`입니다. [전체 기대 결과 CSV](../data/expected-047.csv)에서 코드를 보지 않고 모든 값을 확인할 수 있습니다.

**작성 위치** submissions/047.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 4행인지 확인합니다. 결과 한 행이 어떤 원본 기록에서 나왔는지 설명합니다. 집계값은 해당 원본 여러 행을 직접 세어 봅니다.

<details><summary>힌트 열기</summary>

마지막 미종료 구간의 끝은 고정 기준 시각입니다.

</details>

[정답과 실행 결과](../answers/05-window.md#문제-047)

## 문제 048 | 왕복 이관

**실행 준비** DB Browser에서 data/crm-training.sqlite3를 연 뒤 Execute SQL 탭에서 풉니다. 읽을 표는 handoffs입니다.

**작게 나눠 풀기**

1. 이전 팀과 두 번 전 팀을 나란히 만듭니다.
2. 현재가 두 번 전과 같고 직전과 다른 행을 고릅니다.
3. 기대값과 실제값을 비교하고, 왜 그 결과가 나왔는지 학습기록에 한 문장을 씁니다.

**업무 요청** 현재 팀이 두 구간 전과 같고 직전과 다른 이력의 문의 ID와 이벤트 ID를 찾으세요.

**결과표 모양** 열 순서는 `case_id`, `event_id`입니다. 첫 데이터 행은 `C01`, `H3`입니다. [전체 기대 결과 CSV](../data/expected-048.csv)에서 코드를 보지 않고 모든 값을 확인할 수 있습니다.

**작성 위치** submissions/048.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 1행인지 확인합니다. 결과 한 행이 어떤 원본 기록에서 나왔는지 설명합니다. 집계값은 해당 원본 여러 행을 직접 세어 봅니다.

<details><summary>힌트 열기</summary>

A-B-A 순서를 두 이전 값으로 비교합니다.

</details>

[정답과 실행 결과](../answers/05-window.md#문제-048)

## 문제 049 | 누적 접수

**실행 준비** DB Browser에서 data/crm-training.sqlite3를 연 뒤 Execute SQL 탭에서 풉니다. 읽을 표는 cases입니다.

**작게 나눠 풀기**

1. 날짜별 문의 건수부터 구합니다.
2. 처음 날짜부터 현재 날짜까지 SUM합니다.
3. 기대값과 실제값을 비교하고, 왜 그 결과가 나왔는지 학습기록에 한 문장을 씁니다.

**업무 요청** 날짜 day별 건수 n과 누적 건수 cumulative를 구하세요.

**결과표 모양** 열 순서는 `day`, `n`, `cumulative`입니다. 첫 데이터 행은 `2026-12-04`, `1`, `1`입니다. [전체 기대 결과 CSV](../data/expected-049.csv)에서 코드를 보지 않고 모든 값을 확인할 수 있습니다.

**작성 위치** submissions/049.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 2행인지 확인합니다. 결과 한 행이 어떤 원본 기록에서 나왔는지 설명합니다. 집계값은 해당 원본 여러 행을 직접 세어 봅니다.

<details><summary>힌트 열기</summary>

집계한 날짜 표에 윈도 SUM을 적용합니다.

</details>

[정답과 실행 결과](../answers/05-window.md#문제-049)

## 문제 050 | 법인별 최장 미응답

**실행 준비** DB Browser에서 data/crm-training.sqlite3를 연 뒤 Execute SQL 탭에서 풉니다. 읽을 표는 dealers, customers, cases, activities입니다.

**작게 나눠 풀기**

1. 미응답 목록에 법인을 붙입니다.
2. 법인별 오래된 순번 1을 고릅니다.
3. 기대값과 실제값을 비교하고, 왜 그 결과가 나왔는지 학습기록에 한 문장을 씁니다.

**업무 요청** 법인별 가장 먼저 접수된 미응답 한 건의 market,case_id,opened_at을 구하세요.

**결과표 모양** 열 순서는 `market`, `case_id`, `opened_at`입니다. 첫 데이터 행은 `ID`, `C04`, `2026-12-07 10:00:00`입니다. [전체 기대 결과 CSV](../data/expected-050.csv)에서 코드를 보지 않고 모든 값을 확인할 수 있습니다.

**작성 위치** submissions/050.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 3행인지 확인합니다. 결과 한 행이 어떤 원본 기록에서 나왔는지 설명합니다. 집계값은 해당 원본 여러 행을 직접 세어 봅니다.

<details><summary>힌트 열기</summary>

미응답 목록에 법인별 순번을 붙입니다.

</details>

[정답과 실행 결과](../answers/05-window.md#문제-050)
