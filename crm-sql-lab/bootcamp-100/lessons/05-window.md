# 5단원 | 순서와 이력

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

## 문제 041 | 달력 경과 분

**업무 요청** 각 문의의 첫 공개 답변까지 달력상 경과 분 elapsed_minutes를 소수 한 자리로 구하세요. 미응답은 NULL입니다.

**작성 위치** submissions/041.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 6행인지 확인합니다. 한 행을 원본과 연결해 설명합니다.

<details><summary>힌트 열기</summary>

JULIANDAY 차이는 일 단위입니다. 1440을 곱해 분으로 바꿉니다.

</details>

[정답과 실행 결과](../answers/05-window.md#문제-041)

## 문제 042 | 미응답 대기 분

**업무 요청** 미응답 문의를 12월 7일 정오까지 달력상 대기 분 waiting_minutes로 계산해 큰 순으로 조회하세요.

**작성 위치** submissions/042.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 3행인지 확인합니다. 한 행을 원본과 연결해 설명합니다.

<details><summary>힌트 열기</summary>

현재 시각 대신 고정 기준 시각을 사용합니다.

</details>

[정답과 실행 결과](../answers/05-window.md#문제-042)

## 문제 043 | 활동 순번

**업무 요청** 문의별로 활동 시각, ID 순으로 순번 rn을 붙여 case_id,activity_id,rn을 출력하세요.

**작성 위치** submissions/043.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 9행인지 확인합니다. 한 행을 원본과 연결해 설명합니다.

<details><summary>힌트 열기</summary>

PARTITION BY마다 순번을 새로 시작합니다.

</details>

[정답과 실행 결과](../answers/05-window.md#문제-043)

## 문제 044 | 최근 활동

**업무 요청** 문의별 가장 최근 활동 ID와 시각을 구하세요. 동률은 큰 activity_id를 택합니다.

**작성 위치** submissions/044.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 6행인지 확인합니다. 한 행을 원본과 연결해 설명합니다.

<details><summary>힌트 열기</summary>

WITH로 순번 계산과 순번 필터를 나눕니다.

</details>

[정답과 실행 결과](../answers/05-window.md#문제-044)

## 문제 045 | 직전 팀

**업무 요청** 담당 이력의 case_id,event_id,team과 previous_team을 보여주세요.

**작성 위치** submissions/045.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 4행인지 확인합니다. 한 행을 원본과 연결해 설명합니다.

<details><summary>힌트 열기</summary>

LAG는 같은 문의의 이전 행 값입니다.

</details>

[정답과 실행 결과](../answers/05-window.md#문제-045)

## 문제 046 | 다음 시각

**업무 요청** 담당 이력의 case_id,event_id,team,started_at과 next_start를 구하세요.

**작성 위치** submissions/046.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 4행인지 확인합니다. 한 행을 원본과 연결해 설명합니다.

<details><summary>힌트 열기</summary>

LEAD는 다음 행입니다. 마지막은 NULL입니다.

</details>

[정답과 실행 결과](../answers/05-window.md#문제-046)

## 문제 047 | 구간 체류 분

**업무 요청** 정오까지 담당 이력별 체류 분 minutes를 구하세요. case_id,event_id,team도 보여주세요.

**작성 위치** submissions/047.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 4행인지 확인합니다. 한 행을 원본과 연결해 설명합니다.

<details><summary>힌트 열기</summary>

마지막 미종료 구간의 끝은 고정 기준 시각입니다.

</details>

[정답과 실행 결과](../answers/05-window.md#문제-047)

## 문제 048 | 왕복 이관

**업무 요청** 현재 팀이 두 구간 전과 같고 직전과 다른 이력의 문의 ID와 이벤트 ID를 찾으세요.

**작성 위치** submissions/048.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 1행인지 확인합니다. 한 행을 원본과 연결해 설명합니다.

<details><summary>힌트 열기</summary>

A-B-A 순서를 두 이전 값으로 비교합니다.

</details>

[정답과 실행 결과](../answers/05-window.md#문제-048)

## 문제 049 | 누적 접수

**업무 요청** 날짜 day별 건수 n과 누적 건수 cumulative를 구하세요.

**작성 위치** submissions/049.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 2행인지 확인합니다. 한 행을 원본과 연결해 설명합니다.

<details><summary>힌트 열기</summary>

집계한 날짜 표에 윈도 SUM을 적용합니다.

</details>

[정답과 실행 결과](../answers/05-window.md#문제-049)

## 문제 050 | 법인별 최장 미응답

**업무 요청** 법인별 가장 먼저 접수된 미응답 한 건의 market,case_id,opened_at을 구하세요.

**작성 위치** submissions/050.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 3행인지 확인합니다. 한 행을 원본과 연결해 설명합니다.

<details><summary>힌트 열기</summary>

미응답 목록에 법인별 순번을 붙입니다.

</details>

[정답과 실행 결과](../answers/05-window.md#문제-050)
