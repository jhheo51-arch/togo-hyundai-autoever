# 3단원 | 묶어서 계산

선수 범위는 2단원까지입니다. 하루 3~5문제를 기준으로 스스로 설명할 수 있는 만큼 진행합니다.

## 새 개념

COUNT는 세고 SUM은 더합니다. GROUP BY로 묶습니다. WHERE는 집계 전, HAVING은 집계 후 조건입니다. 30번은 다음 단원 연결 문제로 힌트를 열어도 됩니다.

## 먼저 따라 입력하기

~~~sql
SELECT priority,
       COUNT(*)
FROM cases
GROUP BY priority;
~~~

data/crm-training.sqlite3에서 실행하세요. 열과 행을 읽은 뒤 문제를 풉니다. 각 문제는 독립적인 조회이며 원본을 바꾸지 않습니다.

## 문제 021 | 전체 건수

**업무 요청** 고객 행 수를 total로 구하세요.

**작성 위치** submissions/021.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 1행인지 확인합니다. 한 행을 원본과 연결해 설명합니다.

<details><summary>힌트 열기</summary>

COUNT(*)는 행 수를 셉니다.

</details>

[정답과 실행 결과](../answers/03-aggregate.md#문제-021)

## 문제 022 | 값 있는 건수

**업무 요청** 전체 고객 수 total과 이메일이 NULL 아닌 고객 수 with_email을 구하세요.

**작성 위치** submissions/022.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 1행인지 확인합니다. 한 행을 원본과 연결해 설명합니다.

<details><summary>힌트 열기</summary>

COUNT(열)은 NULL을 제외합니다.

</details>

[정답과 실행 결과](../answers/03-aggregate.md#문제-022)

## 문제 023 | 상태별 집계

**업무 요청** 상태별 문의 수 case_count를 구하세요.

**작성 위치** submissions/023.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 2행인지 확인합니다. 한 행을 원본과 연결해 설명합니다.

<details><summary>힌트 열기</summary>

GROUP BY는 집계할 묶음을 정합니다.

</details>

[정답과 실행 결과](../answers/03-aggregate.md#문제-023)

## 문제 024 | 고객별 집계

**업무 요청** 문의가 있는 고객별 문의 수 case_count를 구하세요.

**작성 위치** submissions/024.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 5행인지 확인합니다. 한 행을 원본과 연결해 설명합니다.

<details><summary>힌트 열기</summary>

한 행은 고객 한 명입니다.

</details>

[정답과 실행 결과](../answers/03-aggregate.md#문제-024)

## 문제 025 | 반복 문의

**업무 요청** 두 건 이상 문의한 고객과 건수를 찾으세요.

**작성 위치** submissions/025.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 1행인지 확인합니다. 한 행을 원본과 연결해 설명합니다.

<details><summary>힌트 열기</summary>

묶음의 조건은 HAVING에 씁니다.

</details>

[정답과 실행 결과](../answers/03-aggregate.md#문제-025)

## 문제 026 | 조건부 합계

**업무 요청** 전체 문의 수 total과 High 건수 high_count를 구하세요.

**작성 위치** submissions/026.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 1행인지 확인합니다. 한 행을 원본과 연결해 설명합니다.

<details><summary>힌트 열기</summary>

맞으면 1, 아니면 0을 합합니다.

</details>

[정답과 실행 결과](../answers/03-aggregate.md#문제-026)

## 문제 027 | 동의율

**업무 요청** 전체 고객 대비 동의 1인 비율 allowed_pct를 퍼센트 소수 한 자리로 구하세요.

**작성 위치** submissions/027.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 1행인지 확인합니다. 한 행을 원본과 연결해 설명합니다.

<details><summary>힌트 열기</summary>

NULLIF로 빈 분모를 처리하고 100.0으로 실수 계산을 합니다.

</details>

[정답과 실행 결과](../answers/03-aggregate.md#문제-027)

## 문제 028 | 처음과 마지막

**업무 요청** 최초 접수 first_opened와 최종 접수 last_opened를 구하세요.

**작성 위치** submissions/028.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 1행인지 확인합니다. 한 행을 원본과 연결해 설명합니다.

<details><summary>힌트 열기</summary>

이 데이터의 날짜 문자열은 정렬 가능한 동일 형식입니다.

</details>

[정답과 실행 결과](../answers/03-aggregate.md#문제-028)

## 문제 029 | 날짜별 집계

**업무 요청** 접수일 opened_day별 문의 수 case_count를 구하세요.

**작성 위치** submissions/029.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 2행인지 확인합니다. 한 행을 원본과 연결해 설명합니다.

<details><summary>힌트 열기</summary>

DATE로 날짜 부분을 얻습니다.

</details>

[정답과 실행 결과](../answers/03-aggregate.md#문제-029)

## 문제 030 | 0건도 포함

**업무 요청** Open, Closed, Pending의 문의 수를 구하고 Pending은 0으로 남기세요.

**작성 위치** submissions/030.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 3행인지 확인합니다. 한 행을 원본과 연결해 설명합니다.

<details><summary>힌트 열기</summary>

WITH는 중간 표에 이름을 붙입니다. 상태 표를 먼저 만들고 LEFT JOIN합니다.

</details>

[정답과 실행 결과](../answers/03-aggregate.md#문제-030)
