# 4단원 | 연결과 첫 응답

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

## 문제 031 | 고객과 딜러

**업무 요청** 모든 고객 ID, 딜러 이름 dealer_name, 법인 market을 조회하세요.

**작성 위치** submissions/031.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 6행인지 확인합니다. 한 행을 원본과 연결해 설명합니다.

<details><summary>힌트 열기</summary>

ON에 두 표를 연결할 키를 씁니다.

</details>

[정답과 실행 결과](../answers/04-join.md#문제-031)

## 문제 032 | 문의와 이름

**업무 요청** 문의 ID, 고객 이름 customer_name, 문의 상태를 조회하세요.

**작성 위치** submissions/032.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 6행인지 확인합니다. 한 행을 원본과 연결해 설명합니다.

<details><summary>힌트 열기</summary>

q와 c는 표의 별명입니다.

</details>

[정답과 실행 결과](../answers/04-join.md#문제-032)

## 문제 033 | 문의 없는 고객

**업무 요청** 문의가 없는 고객 ID를 찾으세요.

**작성 위치** submissions/033.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 1행인지 확인합니다. 한 행을 원본과 연결해 설명합니다.

<details><summary>힌트 열기</summary>

LEFT JOIN은 왼쪽 고객을 모두 남깁니다.

</details>

[정답과 실행 결과](../answers/04-join.md#문제-033)

## 문제 034 | 고객별 0건 포함

**업무 요청** 모든 고객 ID와 문의 수 case_count를 구하세요.

**작성 위치** submissions/034.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 6행인지 확인합니다. 한 행을 원본과 연결해 설명합니다.

<details><summary>힌트 열기</summary>

오른쪽 문의 ID를 세야 0건이 가능합니다.

</details>

[정답과 실행 결과](../answers/04-join.md#문제-034)

## 문제 035 | 행 수 증가

**업무 요청** 문의와 활동을 내부 조인한 행 수 joined_rows와 서로 다른 문의 수 distinct_cases를 구하세요.

**작성 위치** submissions/035.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 1행인지 확인합니다. 한 행을 원본과 연결해 설명합니다.

<details><summary>힌트 열기</summary>

한 문의에 여러 활동이 있으면 연결 후 행이 늘어납니다.

</details>

[정답과 실행 결과](../answers/04-join.md#문제-035)

## 문제 036 | 첫 공개 답변

**업무 요청** 문의별 첫 공개 상담원 답변 first_reply를 구하세요. 답변 있는 문의만 표시합니다.

**작성 위치** submissions/036.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 3행인지 확인합니다. 한 행을 원본과 연결해 설명합니다.

<details><summary>힌트 열기</summary>

담당자 종류와 공개 여부를 먼저 제한합니다.

</details>

[정답과 실행 결과](../answers/04-join.md#문제-036)

## 문제 037 | 미응답 보존

**업무 요청** 모든 문의 ID, 접수 시각, 첫 공개 답변 시각을 보여주세요. 미응답도 남깁니다.

**작성 위치** submissions/037.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 6행인지 확인합니다. 한 행을 원본과 연결해 설명합니다.

<details><summary>힌트 열기</summary>

답변 집계를 만든 뒤 문의에서 LEFT JOIN합니다.

</details>

[정답과 실행 결과](../answers/04-join.md#문제-037)

## 문제 038 | 미응답 목록

**업무 요청** 공개 상담원 답변이 없는 문의 ID를 찾으세요.

**작성 위치** submissions/038.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 3행인지 확인합니다. 한 행을 원본과 연결해 설명합니다.

<details><summary>힌트 열기</summary>

NOT EXISTS는 해당 조건의 기록이 없는지를 검사합니다.

</details>

[정답과 실행 결과](../answers/04-join.md#문제-038)

## 문제 039 | 법인별 미응답

**업무 요청** 법인별 미응답 건수 unanswered를 구하세요.

**작성 위치** submissions/039.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 3행인지 확인합니다. 한 행을 원본과 연결해 설명합니다.

<details><summary>힌트 열기</summary>

문의에서 고객, 딜러를 거쳐 법인을 찾습니다.

</details>

[정답과 실행 결과](../answers/04-join.md#문제-039)

## 문제 040 | 첫 활동의 함정

**업무 요청** 첫 활동 any_first와 첫 공개 답변 public_first가 다른 문의를 찾으세요. NULL도 다름으로 처리합니다.

**작성 위치** submissions/040.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 4행인지 확인합니다. 한 행을 원본과 연결해 설명합니다.

<details><summary>힌트 열기</summary>

SQLite IS NOT 비교는 NULL도 다룰 수 있습니다.

</details>

[정답과 실행 결과](../answers/04-join.md#문제-040)
