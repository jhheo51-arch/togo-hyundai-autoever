# 2단원 | 조건과 NULL

선수 범위는 1단원까지입니다. 하루 3~5문제를 기준으로 스스로 설명할 수 있는 만큼 진행합니다.

## 새 개념

문자는 작은따옴표로 감쌉니다. NULL은 모르는 값입니다. AND는 모두 만족, OR는 하나 이상 만족입니다.

## 먼저 따라 입력하기

~~~sql
SELECT customer_id
FROM customers
WHERE consent = 1;
~~~

data/crm-training.sqlite3에서 실행하세요. 열과 행을 읽은 뒤 문제를 풉니다. 각 문제는 독립적인 조회이며 원본을 바꾸지 않습니다.

## 문제 011 | AND 조건

**업무 요청** Open이면서 High인 문의 ID를 찾으세요.

**작성 위치** submissions/011.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 1행인지 확인합니다. 한 행을 원본과 연결해 설명합니다.

<details><summary>힌트 열기</summary>

두 조건을 모두 만족해야 합니다.

</details>

[정답과 실행 결과](../answers/02-filter.md#문제-011)

## 문제 012 | IN 조건

**업무 요청** High 또는 Normal 문의의 ID와 우선순위를 보여주세요.

**작성 위치** submissions/012.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 4행인지 확인합니다. 한 행을 원본과 연결해 설명합니다.

<details><summary>힌트 열기</summary>

IN 안에 가능한 값을 나열합니다.

</details>

[정답과 실행 결과](../answers/02-filter.md#문제-012)

## 문제 013 | 하루 구간

**업무 요청** 12월 7일 접수된 문의의 ID와 시각을 고르세요. 다음 날 0시는 제외하세요.

**작성 위치** submissions/013.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 5행인지 확인합니다. 한 행을 원본과 연결해 설명합니다.

<details><summary>힌트 열기</summary>

시작 포함, 끝 제외의 조건을 사용합니다.

</details>

[정답과 실행 결과](../answers/02-filter.md#문제-013)

## 문제 014 | NULL 찾기

**업무 요청** 이메일이 NULL인 고객 ID를 찾으세요.

**작성 위치** submissions/014.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 1행인지 확인합니다. 한 행을 원본과 연결해 설명합니다.

<details><summary>힌트 열기</summary>

NULL은 모르는 값입니다. IS NULL로 찾습니다.

</details>

[정답과 실행 결과](../answers/02-filter.md#문제-014)

## 문제 015 | 거부와 미확인

**업무 요청** 동의 0 또는 NULL인 고객 ID와 동의 값을 조회하세요.

**작성 위치** submissions/015.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 2행인지 확인합니다. 한 행을 원본과 연결해 설명합니다.

<details><summary>힌트 열기</summary>

0과 NULL은 서로 다른 상태입니다.

</details>

[정답과 실행 결과](../answers/02-filter.md#문제-015)

## 문제 016 | 문자열 검색

**업무 요청** 이름에 Demo A가 포함된 고객 ID와 이름을 찾으세요.

**작성 위치** submissions/016.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 1행인지 확인합니다. 한 행을 원본과 연결해 설명합니다.

<details><summary>힌트 열기</summary>

%는 다른 글자가 앞뒤에 있어도 됨을 뜻합니다.

</details>

[정답과 실행 결과](../answers/02-filter.md#문제-016)

## 문제 017 | 이메일 정규화

**업무 요청** 고객별 이메일 공백 제거와 소문자 변환 결과 normalized_email을 구하세요.

**작성 위치** submissions/017.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 6행인지 확인합니다. 한 행을 원본과 연결해 설명합니다.

<details><summary>힌트 열기</summary>

TRIM을 적용한 결과에 LOWER를 적용합니다.

</details>

[정답과 실행 결과](../answers/02-filter.md#문제-017)

## 문제 018 | 빈값 표시

**업무 요청** 정규화 이메일의 NULL을 unknown으로 표시하고 email_display라고 이름 붙이세요.

**작성 위치** submissions/018.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 6행인지 확인합니다. 한 행을 원본과 연결해 설명합니다.

<details><summary>힌트 열기</summary>

COALESCE는 앞에서부터 알려진 값을 선택합니다.

</details>

[정답과 실행 결과](../answers/02-filter.md#문제-018)

## 문제 019 | 조건별 이름

**업무 요청** 동의 1은 allowed, 0은 denied, 나머지는 unknown인 consent_label을 만드세요.

**작성 위치** submissions/019.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 6행인지 확인합니다. 한 행을 원본과 연결해 설명합니다.

<details><summary>힌트 열기</summary>

CASE WHEN 조건 THEN 결과를 순서대로 적용합니다.

</details>

[정답과 실행 결과](../answers/02-filter.md#문제-019)

## 문제 020 | 안내 후보

**업무 요청** 동의 1이고 이메일이 NULL이나 공백만 있는 값이 아닌 고객 ID와 정규화 이메일을 구하세요.

**작성 위치** submissions/020.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 3행인지 확인합니다. 한 행을 원본과 연결해 설명합니다.

<details><summary>힌트 열기</summary>

동의와 연락처 존재를 함께 확인합니다.

</details>

[정답과 실행 결과](../answers/02-filter.md#문제-020)
