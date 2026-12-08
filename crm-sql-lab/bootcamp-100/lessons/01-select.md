# 1단원 | SQL 첫 조회

선수 범위는 시작 안내입니다. 하루 3~5문제를 기준으로 스스로 설명할 수 있는 만큼 진행합니다.

## 새 개념

표의 세로 항목이 열, 고객 한 명 같은 가로 기록이 행입니다. SELECT는 열, FROM은 표, WHERE는 조건, ORDER BY는 순서를 지정합니다.

## 먼저 따라 입력하기

~~~sql
SELECT dealer_id
FROM dealers
ORDER BY dealer_id;
~~~

data/crm-training.sqlite3에서 실행하세요. 열과 행을 읽은 뒤 문제를 풉니다. 각 문제는 독립적인 조회이며 원본을 바꾸지 않습니다.

## 문제 001 | 고객 표 열기

**업무 요청** customers의 모든 열을 고객 ID 순으로 조회하세요.

**작성 위치** submissions/001.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 6행인지 확인합니다. 한 행을 원본과 연결해 설명합니다.

<details><summary>힌트 열기</summary>

SELECT *는 모든 열, FROM은 표, ORDER BY는 순서입니다.

</details>

[정답과 실행 결과](../answers/01-select.md#문제-001)

## 문제 002 | 두 열 고르기

**업무 요청** 고객 ID와 이름만 고객 ID 순으로 조회하세요.

**작성 위치** submissions/002.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 6행인지 확인합니다. 한 행을 원본과 연결해 설명합니다.

<details><summary>힌트 열기</summary>

열 이름 사이는 쉼표로 구분합니다.

</details>

[정답과 실행 결과](../answers/01-select.md#문제-002)

## 문제 003 | 출력 열 이름

**업무 요청** 고객 ID는 customer, 이름은 display_name으로 표시하세요.

**작성 위치** submissions/003.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 6행인지 확인합니다. 한 행을 원본과 연결해 설명합니다.

<details><summary>힌트 열기</summary>

AS 뒤에 출력용 별명을 씁니다.

</details>

[정답과 실행 결과](../answers/01-select.md#문제-003)

## 문제 004 | 일본 딜러

**업무 요청** JP 법인 딜러의 ID와 이름을 조회하세요.

**작성 위치** submissions/004.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 1행인지 확인합니다. 한 행을 원본과 연결해 설명합니다.

<details><summary>힌트 열기</summary>

문자 값은 작은따옴표로 감쌉니다.

</details>

[정답과 실행 결과](../answers/01-select.md#문제-004)

## 문제 005 | 열린 문의

**업무 요청** Open 문의의 모든 열을 ID 순으로 조회하세요.

**작성 위치** submissions/005.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 5행인지 확인합니다. 한 행을 원본과 연결해 설명합니다.

<details><summary>힌트 열기</summary>

WHERE로 조건에 맞는 행을 선택합니다.

</details>

[정답과 실행 결과](../answers/01-select.md#문제-005)

## 문제 006 | 긴급 문의

**업무 요청** High 문의의 ID와 접수 시각을 조회하세요.

**작성 위치** submissions/006.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 2행인지 확인합니다. 한 행을 원본과 연결해 설명합니다.

<details><summary>힌트 열기</summary>

데이터의 실제 표기와 조건을 맞춥니다.

</details>

[정답과 실행 결과](../answers/01-select.md#문제-006)

## 문제 007 | 최근 순서

**업무 요청** 전체 문의의 ID와 접수 시각을 최근순, 동률은 ID 순으로 보여주세요.

**작성 위치** submissions/007.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 6행인지 확인합니다. 한 행을 원본과 연결해 설명합니다.

<details><summary>힌트 열기</summary>

DESC는 내림차순입니다.

</details>

[정답과 실행 결과](../answers/01-select.md#문제-007)

## 문제 008 | 최근 두 건

**업무 요청** 최근 문의 두 건의 ID와 접수 시각을 보여주세요.

**작성 위치** submissions/008.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 2행인지 확인합니다. 한 행을 원본과 연결해 설명합니다.

<details><summary>힌트 열기</summary>

정렬한 다음 LIMIT으로 개수를 제한합니다.

</details>

[정답과 실행 결과](../answers/01-select.md#문제-008)

## 문제 009 | 상태 종류

**업무 요청** 중복을 제거한 문의 상태를 알파벳 순서로 보여주세요.

**작성 위치** submissions/009.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 2행인지 확인합니다. 한 행을 원본과 연결해 설명합니다.

<details><summary>힌트 열기</summary>

DISTINCT는 같은 결과값의 반복을 줄입니다.

</details>

[정답과 실행 결과](../answers/01-select.md#문제-009)

## 문제 010 | 첫 운영 목록

**업무 요청** 열린 문의의 ID, 고객 ID, 우선순위를 오래된 접수 순으로 보여주세요.

**작성 위치** submissions/010.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 5행인지 확인합니다. 한 행을 원본과 연결해 설명합니다.

<details><summary>힌트 열기</summary>

선택할 열과 정렬에 쓸 열은 다를 수 있습니다.

</details>

[정답과 실행 결과](../answers/01-select.md#문제-010)
