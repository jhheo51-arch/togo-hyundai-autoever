# 6단원 | 운영 데이터 검수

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

## 문제 051 | 이메일 중복 후보

**업무 요청** 정규화 이메일을 두 고객 이상이 사용하는 경우 이메일과 customer_count를 구하세요.

**작성 위치** submissions/051.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 1행인지 확인합니다. 한 행을 원본과 연결해 설명합니다.

<details><summary>힌트 열기</summary>

동일 이메일만으로 같은 사람이라고 확정하지 않습니다.

</details>

[정답과 실행 결과](../answers/06-quality.md#문제-051)

## 문제 052 | 고객 쌍 만들기

**업무 요청** 정규화 이메일이 같은 고객 쌍 a_id,b_id를 역순이나 자기 자신 없이 구하세요.

**작성 위치** submissions/052.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 1행인지 확인합니다. 한 행을 원본과 연결해 설명합니다.

<details><summary>힌트 열기</summary>

자기 조인에 a ID가 b ID보다 작다는 조건을 둡니다.

</details>

[정답과 실행 결과](../answers/06-quality.md#문제-052)

## 문제 053 | CRM 초과 예약

**업무 요청** booked CRM 예약 중 원본에 없는 예약 ID를 찾으세요.

**작성 위치** submissions/053.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 1행인지 확인합니다. 한 행을 원본과 연결해 설명합니다.

<details><summary>힌트 열기</summary>

cancelled R4를 먼저 제외합니다.

</details>

[정답과 실행 결과](../answers/06-quality.md#문제-053)

## 문제 054 | CRM 누락 예약

**업무 요청** 원본에 있지만 booked CRM에 없는 예약 ID를 찾으세요.

**작성 위치** submissions/054.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 1행인지 확인합니다. 한 행을 원본과 연결해 설명합니다.

<details><summary>힌트 열기</summary>

대조 방향을 바꾸어야 누락을 찾을 수 있습니다.

</details>

[정답과 실행 결과](../answers/06-quality.md#문제-054)

## 문제 055 | 시간 불일치

**업무 요청** 동일 예약 ID의 booked CRM 시각 crm_time과 원본 시각 dealer_time이 다른 행을 찾으세요.

**작성 위치** submissions/055.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 1행인지 확인합니다. 한 행을 원본과 연결해 설명합니다.

<details><summary>힌트 열기</summary>

연결할 키와 비교할 값을 구별합니다.

</details>

[정답과 실행 결과](../answers/06-quality.md#문제-055)

## 문제 056 | 총건수의 함정

**업무 요청** booked CRM 수 crm_count와 원본 수 dealer_count를 한 줄로 보여주고 앞 문제의 오류와 함께 설명하세요.

**작성 위치** submissions/056.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 1행인지 확인합니다. 한 행을 원본과 연결해 설명합니다.

<details><summary>힌트 열기</summary>

초과와 누락이 하나씩 있으면 총건수는 같습니다.

</details>

[정답과 실행 결과](../answers/06-quality.md#문제-056)

## 문제 057 | 여러 예약 고객

**업무 요청** booked가 두 건 이상인 고객 ID와 booked_count를 구하세요.

**작성 위치** submissions/057.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 1행인지 확인합니다. 한 행을 원본과 연결해 설명합니다.

<details><summary>힌트 열기</summary>

예약 여러 건은 검토 후보입니다. 원본으로 사실을 확인합니다.

</details>

[정답과 실행 결과](../answers/06-quality.md#문제-057)

## 문제 058 | 연락 가능 예약

**업무 요청** 원본 예약 중 이메일과 동의 1을 가진 고객의 예약 ID, 고객 ID, 예정 시각을 구하세요.

**작성 위치** submissions/058.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 2행인지 확인합니다. 한 행을 원본과 연결해 설명합니다.

<details><summary>힌트 열기</summary>

안내 기준은 가상 정책입니다.

</details>

[정답과 실행 결과](../answers/06-quality.md#문제-058)

## 문제 059 | 제외 사유

**업무 요청** 고객별 reason을 unknown_consent,denied,missing_email,eligible 우선순위로 만드세요.

**작성 위치** submissions/059.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 6행인지 확인합니다. 한 행을 원본과 연결해 설명합니다.

<details><summary>힌트 열기</summary>

CASE는 앞에서 만족한 조건의 결과를 적용합니다.

</details>

[정답과 실행 결과](../answers/06-quality.md#문제-059)

## 문제 060 | 검수 보고서

**업무 요청** 모든 유효 예약 ID를 모아 result를 crm_only,dealer_only,time_mismatch,match로 분류하세요.

**작성 위치** submissions/060.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 5행인지 확인합니다. 한 행을 원본과 연결해 설명합니다.

<details><summary>힌트 열기</summary>

양쪽 키 합집합을 기준으로 LEFT JOIN합니다.

</details>

[정답과 실행 결과](../answers/06-quality.md#문제-060)
