# 2단원 | 조건과 NULL

[교재 목차](../README.md) / [저장과 등록](../SUBMIT.md) / [직무 연결](../WHY-CRM.md) / [작은 문법 예제](../SYNTAX-BRIDGES.md)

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

## 조건을 한국어로 읽기

고객을 찾을 때 “동의한 사람만”이라는 말은 consent = 1로 바꿉니다. =는 값이 같다는 뜻, <>는 다르다는 뜻입니다. >는 초과, >=는 이상입니다.

~~~sql
SELECT customer_id, consent
FROM customers
WHERE consent = 1;
~~~

A, C, E, F가 남습니다. C는 동의는 했지만 이메일을 모르므로 이 조회만으로 발송 가능하다고 판단할 수 없습니다. 조건은 업무의 뜻과 맞아야 합니다.

NULL은 답을 모르는 상태입니다. 거부한 0과 구별합니다. NULL을 찾을 때는 IS NULL을 씁니다. 'Open'의 작은따옴표는 문자 값을 표시합니다. 마우스로 복사한 굽은 따옴표가 오류를 만들면 키보드의 곧은 작은따옴표로 다시 입력하세요.

TRIM은 앞뒤 공백 제거, LOWER는 소문자 변환, COALESCE는 모르는 값 대신 표시할 값을 고르는 함수입니다. 함수는 괄호 안에 재료를 넣어 결과를 받습니다. CASE는 조건별로 다른 이름표를 붙입니다.

**출발 확인** consent 0인 B와 NULL인 D를 같은 이유로 제외해도 되는지 설명해 보세요. CRM에서는 수신 거부와 확인되지 않은 정보를 구별해 운영자가 다음 행동을 정합니다.

## 문제 011 | AND 조건

**실행 준비** DB Browser에서 data/crm-training.sqlite3를 연 뒤 Execute SQL 탭에서 풉니다. 읽을 표는 cases입니다.

**작게 나눠 풀기**

1. Open 조건을 따로 실행합니다.
2. 거기에 High 조건을 AND로 더합니다.
3. 기대값과 실제값을 비교하고, 왜 그 결과가 나왔는지 학습기록에 한 문장을 씁니다.

**업무 요청** Open이면서 High인 문의 ID를 찾으세요.

**결과표 모양** 열 순서는 `case_id`입니다. 첫 데이터 행은 `C01`입니다. [전체 기대 결과 CSV](../data/expected-011.csv)에서 코드를 보지 않고 모든 값을 확인할 수 있습니다.

**작성 위치** submissions/011.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 1행인지 확인합니다. 결과 한 행이 어떤 원본 기록에서 나왔는지 설명합니다. 집계값은 해당 원본 여러 행을 직접 세어 봅니다.

<details><summary>힌트 열기</summary>

두 조건을 모두 만족해야 합니다.

</details>

[정답과 실행 결과](../answers/02-filter.md#문제-011)

## 문제 012 | IN 조건

**실행 준비** DB Browser에서 data/crm-training.sqlite3를 연 뒤 Execute SQL 탭에서 풉니다. 읽을 표는 cases입니다.

**작게 나눠 풀기**

1. High와 Normal을 허용 목록에 적습니다.
2. IN으로 그 값 중 하나인지 검사합니다.
3. 기대값과 실제값을 비교하고, 왜 그 결과가 나왔는지 학습기록에 한 문장을 씁니다.

**업무 요청** High 또는 Normal 문의의 ID와 우선순위를 보여주세요.

**결과표 모양** 열 순서는 `case_id`, `priority`입니다. 첫 데이터 행은 `C01`, `High`입니다. [전체 기대 결과 CSV](../data/expected-012.csv)에서 코드를 보지 않고 모든 값을 확인할 수 있습니다.

**작성 위치** submissions/012.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 4행인지 확인합니다. 결과 한 행이 어떤 원본 기록에서 나왔는지 설명합니다. 집계값은 해당 원본 여러 행을 직접 세어 봅니다.

<details><summary>힌트 열기</summary>

IN 안에 가능한 값을 나열합니다.

</details>

[정답과 실행 결과](../answers/02-filter.md#문제-012)

## 문제 013 | 하루 구간

**실행 준비** DB Browser에서 data/crm-training.sqlite3를 연 뒤 Execute SQL 탭에서 풉니다. 읽을 표는 cases입니다.

**작게 나눠 풀기**

1. 시작 시각과 다음 날 시작 시각을 적습니다.
2. 시작 이상과 끝 미만을 함께 적용합니다.
3. 기대값과 실제값을 비교하고, 왜 그 결과가 나왔는지 학습기록에 한 문장을 씁니다.

**업무 요청** 12월 7일 접수된 문의의 ID와 시각을 고르세요. 다음 날 0시는 제외하세요.

**결과표 모양** 열 순서는 `case_id`, `opened_at`입니다. 첫 데이터 행은 `C02`, `2026-12-07 09:00:00`입니다. [전체 기대 결과 CSV](../data/expected-013.csv)에서 코드를 보지 않고 모든 값을 확인할 수 있습니다.

**작성 위치** submissions/013.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 5행인지 확인합니다. 결과 한 행이 어떤 원본 기록에서 나왔는지 설명합니다. 집계값은 해당 원본 여러 행을 직접 세어 봅니다.

<details><summary>힌트 열기</summary>

시작 포함, 끝 제외의 조건을 사용합니다.

</details>

[정답과 실행 결과](../answers/02-filter.md#문제-013)

## 문제 014 | NULL 찾기

**실행 준비** DB Browser에서 data/crm-training.sqlite3를 연 뒤 Execute SQL 탭에서 풉니다. 읽을 표는 customers입니다.

**작게 나눠 풀기**

1. C의 이메일이 NULL인지 원본에서 봅니다.
2. IS NULL 조건으로 찾습니다.
3. 기대값과 실제값을 비교하고, 왜 그 결과가 나왔는지 학습기록에 한 문장을 씁니다.

**업무 요청** 이메일이 NULL인 고객 ID를 찾으세요.

**결과표 모양** 열 순서는 `customer_id`입니다. 첫 데이터 행은 `C`입니다. [전체 기대 결과 CSV](../data/expected-014.csv)에서 코드를 보지 않고 모든 값을 확인할 수 있습니다.

**작성 위치** submissions/014.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 1행인지 확인합니다. 결과 한 행이 어떤 원본 기록에서 나왔는지 설명합니다. 집계값은 해당 원본 여러 행을 직접 세어 봅니다.

<details><summary>힌트 열기</summary>

NULL은 모르는 값입니다. IS NULL로 찾습니다.

</details>

[정답과 실행 결과](../answers/02-filter.md#문제-014)

## 문제 015 | 거부와 미확인

**실행 준비** DB Browser에서 data/crm-training.sqlite3를 연 뒤 Execute SQL 탭에서 풉니다. 읽을 표는 customers입니다.

**작게 나눠 풀기**

1. 거부와 미확인 고객을 각각 찾습니다.
2. OR로 합하되 결과에는 동의 값도 남깁니다.
3. 기대값과 실제값을 비교하고, 왜 그 결과가 나왔는지 학습기록에 한 문장을 씁니다.

**업무 요청** 동의 0 또는 NULL인 고객 ID와 동의 값을 조회하세요.

**결과표 모양** 열 순서는 `customer_id`, `consent`입니다. 첫 데이터 행은 `B`, `0`입니다. [전체 기대 결과 CSV](../data/expected-015.csv)에서 코드를 보지 않고 모든 값을 확인할 수 있습니다.

**작성 위치** submissions/015.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 2행인지 확인합니다. 결과 한 행이 어떤 원본 기록에서 나왔는지 설명합니다. 집계값은 해당 원본 여러 행을 직접 세어 봅니다.

<details><summary>힌트 열기</summary>

0과 NULL은 서로 다른 상태입니다.

</details>

[정답과 실행 결과](../answers/02-filter.md#문제-015)

## 문제 016 | 문자열 검색

**실행 준비** DB Browser에서 data/crm-training.sqlite3를 연 뒤 Execute SQL 탭에서 풉니다. 읽을 표는 customers입니다.

**작게 나눠 풀기**

1. 검색할 글자를 작은따옴표로 적습니다.
2. 앞뒤 %를 붙여 포함 여부를 찾습니다.
3. 기대값과 실제값을 비교하고, 왜 그 결과가 나왔는지 학습기록에 한 문장을 씁니다.

**업무 요청** 이름에 Demo A가 포함된 고객 ID와 이름을 찾으세요.

**결과표 모양** 열 순서는 `customer_id`, `name`입니다. 첫 데이터 행은 `A`, `Demo A`입니다. [전체 기대 결과 CSV](../data/expected-016.csv)에서 코드를 보지 않고 모든 값을 확인할 수 있습니다.

**작성 위치** submissions/016.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 1행인지 확인합니다. 결과 한 행이 어떤 원본 기록에서 나왔는지 설명합니다. 집계값은 해당 원본 여러 행을 직접 세어 봅니다.

<details><summary>힌트 열기</summary>

%는 다른 글자가 앞뒤에 있어도 됨을 뜻합니다.

</details>

[정답과 실행 결과](../answers/02-filter.md#문제-016)

## 문제 017 | 이메일 정규화

**실행 준비** DB Browser에서 data/crm-training.sqlite3를 연 뒤 Execute SQL 탭에서 풉니다. 읽을 표는 customers입니다.

**작게 나눠 풀기**

1. A와 E의 원본 이메일을 읽습니다.
2. TRIM 결과에 LOWER를 적용합니다.
3. 기대값과 실제값을 비교하고, 왜 그 결과가 나왔는지 학습기록에 한 문장을 씁니다.

**업무 요청** 고객별 이메일 공백 제거와 소문자 변환 결과 normalized_email을 구하세요.

**결과표 모양** 열 순서는 `customer_id`, `normalized_email`입니다. 첫 데이터 행은 `A`, `a@example.invalid`입니다. [전체 기대 결과 CSV](../data/expected-017.csv)에서 코드를 보지 않고 모든 값을 확인할 수 있습니다.

**작성 위치** submissions/017.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 6행인지 확인합니다. 결과 한 행이 어떤 원본 기록에서 나왔는지 설명합니다. 집계값은 해당 원본 여러 행을 직접 세어 봅니다.

<details><summary>힌트 열기</summary>

TRIM을 적용한 결과에 LOWER를 적용합니다.

</details>

[정답과 실행 결과](../answers/02-filter.md#문제-017)

## 문제 018 | 빈값 표시

**실행 준비** DB Browser에서 data/crm-training.sqlite3를 연 뒤 Execute SQL 탭에서 풉니다. 읽을 표는 customers입니다.

**작게 나눠 풀기**

1. 정규화 결과에서 NULL인 행을 찾습니다.
2. COALESCE로 조회용 문구를 정합니다.
3. 기대값과 실제값을 비교하고, 왜 그 결과가 나왔는지 학습기록에 한 문장을 씁니다.

**업무 요청** 정규화 이메일의 NULL을 unknown으로 표시하고 email_display라고 이름 붙이세요.

**결과표 모양** 열 순서는 `customer_id`, `email_display`입니다. 첫 데이터 행은 `A`, `a@example.invalid`입니다. [전체 기대 결과 CSV](../data/expected-018.csv)에서 코드를 보지 않고 모든 값을 확인할 수 있습니다.

**작성 위치** submissions/018.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 6행인지 확인합니다. 결과 한 행이 어떤 원본 기록에서 나왔는지 설명합니다. 집계값은 해당 원본 여러 행을 직접 세어 봅니다.

<details><summary>힌트 열기</summary>

COALESCE는 앞에서부터 알려진 값을 선택합니다.

</details>

[정답과 실행 결과](../answers/02-filter.md#문제-018)

## 문제 019 | 조건별 이름

**실행 준비** DB Browser에서 data/crm-training.sqlite3를 연 뒤 Execute SQL 탭에서 풉니다. 읽을 표는 customers입니다.

**작게 나눠 풀기**

1. 동의의 세 가지 상태를 적습니다.
2. CASE에서 1과 0을 먼저 처리합니다.
3. 기대값과 실제값을 비교하고, 왜 그 결과가 나왔는지 학습기록에 한 문장을 씁니다.

**업무 요청** 동의 1은 allowed, 0은 denied, 나머지는 unknown인 consent_label을 만드세요.

**결과표 모양** 열 순서는 `customer_id`, `consent_label`입니다. 첫 데이터 행은 `A`, `allowed`입니다. [전체 기대 결과 CSV](../data/expected-019.csv)에서 코드를 보지 않고 모든 값을 확인할 수 있습니다.

**작성 위치** submissions/019.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 6행인지 확인합니다. 결과 한 행이 어떤 원본 기록에서 나왔는지 설명합니다. 집계값은 해당 원본 여러 행을 직접 세어 봅니다.

<details><summary>힌트 열기</summary>

CASE WHEN 조건 THEN 결과를 순서대로 적용합니다.

</details>

[정답과 실행 결과](../answers/02-filter.md#문제-019)

## 문제 020 | 안내 후보

**실행 준비** DB Browser에서 data/crm-training.sqlite3를 연 뒤 Execute SQL 탭에서 풉니다. 읽을 표는 customers입니다.

**작게 나눠 풀기**

1. 동의한 고객부터 고릅니다.
2. 이메일 존재와 공백 조건을 더합니다.
3. 기대값과 실제값을 비교하고, 왜 그 결과가 나왔는지 학습기록에 한 문장을 씁니다.

**업무 요청** 동의 1이고 이메일이 NULL이나 공백만 있는 값이 아닌 고객 ID와 정규화 이메일을 구하세요.

**결과표 모양** 열 순서는 `customer_id`, `email`입니다. 첫 데이터 행은 `A`, `a@example.invalid`입니다. [전체 기대 결과 CSV](../data/expected-020.csv)에서 코드를 보지 않고 모든 값을 확인할 수 있습니다.

**작성 위치** submissions/020.sql에 직접 저장합니다.

**확인 기준** 출력 열과 순서를 맞추고 3행인지 확인합니다. 결과 한 행이 어떤 원본 기록에서 나왔는지 설명합니다. 집계값은 해당 원본 여러 행을 직접 세어 봅니다.

<details><summary>힌트 열기</summary>

동의와 연락처 존재를 함께 확인합니다.

</details>

[정답과 실행 결과](../answers/02-filter.md#문제-020)
