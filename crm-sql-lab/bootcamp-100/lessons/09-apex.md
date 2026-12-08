# 9단원 | Apex 첫 코드

[교재 목차](../README.md) / [저장과 등록](../SUBMIT.md) / [직무 연결](../WHY-CRM.md) / [작은 문법 예제](../SYNTAX-BRIDGES.md)

실행 위치는 Developer Console의 Execute Anonymous입니다. 한 문제씩 실행하고 DEBUG 값을 기록합니다. 89~90번은 8단원 준비 데이터가 필요합니다.

## 새 개념

Apex는 변수, 조건문, 반복문, 메서드로 Salesforce 업무 처리를 작성합니다. 괄호와 중괄호, 세미콜론을 직접 입력하며 오류 메시지의 줄 번호를 읽어봅니다. 정답은 실행 기대값을 포함하며 조직 실행은 미검증입니다.

## 한 줄씩 실행하는 작은 프로그램

Apex 코드는 Salesforce 안에서 실행합니다. 변수는 이름이 붙은 값입니다. Integer waitingMinutes = 20;은 “정수 waitingMinutes에 20을 넣는다”는 뜻입니다. 대입 기호 =와 두 값이 같은지 비교하는 ==를 구별합니다.

String은 글자, Integer는 정수, Long은 더 큰 정수, Boolean은 true/false입니다. new는 목록이나 레코드를 새로 준비할 때 씁니다. 목록의 첫 번째 위치는 0입니다.

if 뒤 괄호 안에는 참인지 거짓인지 판단할 조건을 넣습니다. 중괄호 안은 조건이 맞을 때 실행할 부분입니다. for (Integer n : numbers)는 numbers의 값을 하나씩 n에 담아 처리합니다. count++는 count를 1 늘립니다.

System.debug(값)는 실행 기록에 값을 남깁니다. 코드가 실행돼도 일반 Salesforce 화면에 곧바로 글자가 나타나는 것은 아닙니다. Logs의 USER_DEBUG를 확인합니다.

**089번 준비** Apex 안에서 SOQL은 대괄호로 감쌉니다. :dealerName은 변수에 담긴 이름을 검색 조건에 넣으라는 뜻입니다. 조회 결과는 List<Account>에 담습니다.

**직무 연결** 조건에 맞는 고객을 조회하고 다음 작업을 처리하는 Salesforce 기능의 기본 문장을 연습합니다.

## 문제 081 | 변수와 출력

**실행 준비** Salesforce Developer Console의 Execute Anonymous에서 작성합니다. 이번 개념은 정수 변수입니다.

**작게 나눠 풀기**

1. 20을 담을 변수 이름을 정합니다.
2. System.debug에서 그 변수를 출력합니다.
3. 기대값과 실제값을 비교하고, 왜 그 결과가 나왔는지 학습기록에 한 문장을 씁니다.

문의의 대기 분수를 Integer 변수 20에 저장하고 DEBUG에 출력하세요.

**저장** submissions/081.apex

**확인 기준** DEBUG에 20이 나옵니다.

<details><summary>힌트</summary>

Integer는 정수, 변수는 값을 붙잡아 둘 이름입니다. 문장은 세미콜론으로 끝납니다.

</details>

[풀이](../answers/09-apex.md#문제-081)

## 문제 082 | 빈 문자열 처리

**실행 준비** Salesforce Developer Console의 Execute Anonymous에서 작성합니다. 이번 개념은 문자열과 null입니다.

**작게 나눠 풀기**

1. 이메일 변수에 null을 넣습니다.
2. String.isBlank 결과가 true인지 봅니다.
3. 기대값과 실제값을 비교하고, 왜 그 결과가 나왔는지 학습기록에 한 문장을 씁니다.

String.isBlank로 null인 연락처가 비어 있는지 판정하세요.

**저장** submissions/082.apex

**확인 기준** true입니다.

<details><summary>힌트</summary>

true와 false는 참과 거짓입니다. 빈값을 먼저 확인하면 오류를 줄입니다.

</details>

[풀이](../answers/09-apex.md#문제-082)

## 문제 083 | 조건문

**실행 준비** Salesforce Developer Console의 Execute Anonymous에서 작성합니다. 이번 개념은 if입니다.

**작게 나눠 풀기**

1. 120과 90을 비교하는 조건을 씁니다.
2. 120과 90을 각각 넣어 두 경로를 실행합니다.
3. 기대값과 실제값을 비교하고, 왜 그 결과가 나왔는지 학습기록에 한 문장을 씁니다.

대기 분수 120이 가상 기준 90을 초과하면 follow-up, 아니면 wait를 출력하세요.

**저장** submissions/083.apex

**확인 기준** follow-up입니다. minutes를 90으로 바꾸면 wait여야 합니다.

<details><summary>힌트</summary>

if 괄호는 조건, 중괄호는 실행할 부분입니다.

</details>

[풀이](../answers/09-apex.md#문제-083)

## 문제 084 | 리스트

**실행 준비** Salesforce Developer Console의 Execute Anonymous에서 작성합니다. 이번 개념은 List입니다.

**작게 나눠 풀기**

1. 순서 있는 문자열 목록을 만듭니다.
2. size()와 0번 위치를 출력합니다.
3. 기대값과 실제값을 비교하고, 왜 그 결과가 나왔는지 학습기록에 한 문장을 씁니다.

A,B,C를 List<String>에 담고 길이와 첫 값을 출력하세요.

**저장** submissions/084.apex

**확인 기준** 3과 A입니다.

<details><summary>힌트</summary>

List는 순서가 있는 목록입니다. 첫 위치는 0입니다.

</details>

[풀이](../answers/09-apex.md#문제-084)

## 문제 085 | 반복문

**실행 준비** Salesforce Developer Console의 Execute Anonymous에서 작성합니다. 이번 개념은 for입니다.

**작게 나눠 풀기**

1. 개수를 셀 변수를 0으로 만듭니다.
2. 각 분수가 90보다 클 때 1씩 늘립니다.
3. 기대값과 실제값을 비교하고, 왜 그 결과가 나왔는지 학습기록에 한 문장을 씁니다.

대기 분수 20,120,60 중 90을 초과하는 개수를 반복문으로 세세요.

**저장** submissions/085.apex

**확인 기준** 1입니다.

<details><summary>힌트</summary>

for는 목록의 각 값을 차례로 처리합니다.

</details>

[풀이](../answers/09-apex.md#문제-085)

## 문제 086 | 중복 없는 집합

**실행 준비** Salesforce Developer Console의 Execute Anonymous에서 작성합니다. 이번 개념은 Set입니다.

**작게 나눠 풀기**

1. A,A,B를 집합에 넣습니다.
2. 크기가 2인 이유를 말합니다.
3. 기대값과 실제값을 비교하고, 왜 그 결과가 나왔는지 학습기록에 한 문장을 씁니다.

A,A,B를 Set<String>에 담고 크기를 출력하세요.

**저장** submissions/086.apex

**확인 기준** 2입니다.

<details><summary>힌트</summary>

Set은 같은 값을 중복 보관하지 않습니다.

</details>

[풀이](../answers/09-apex.md#문제-086)

## 문제 087 | 키로 찾는 Map

**실행 준비** Salesforce Developer Console의 Execute Anonymous에서 작성합니다. 이번 개념은 Map입니다.

**작게 나눠 풀기**

1. 고객 ID와 분수를 한 쌍으로 넣습니다.
2. B라는 키로 120을 꺼냅니다.
3. 기대값과 실제값을 비교하고, 왜 그 결과가 나왔는지 학습기록에 한 문장을 씁니다.

A의 대기는 20, B는 120인 Map을 만들고 B의 값을 출력하세요.

**저장** submissions/087.apex

**확인 기준** 120입니다.

<details><summary>힌트</summary>

Map은 키와 값을 연결합니다. SQL 조인 후 빠르게 찾는 상황을 떠올리세요.

</details>

[풀이](../answers/09-apex.md#문제-087)

## 문제 088 | 날짜 차이

**실행 준비** Salesforce Developer Console의 Execute Anonymous에서 작성합니다. 이번 개념은 Datetime입니다.

**작게 나눠 풀기**

1. UTC 시작과 끝을 만듭니다.
2. 밀리초 차이를 60000으로 나눕니다.
3. 기대값과 실제값을 비교하고, 왜 그 결과가 나왔는지 학습기록에 한 문장을 씁니다.

12월 7일 9시부터 9시 20분까지 UTC 경과 분을 구하세요.

**저장** submissions/088.apex

**확인 기준** 20입니다. 영업시간 계산은 포함하지 않습니다.

<details><summary>힌트</summary>

getTime은 밀리초 단위입니다. 60000으로 나눕니다.

</details>

[풀이](../answers/09-apex.md#문제-088)

## 문제 089 | SOQL 바인딩

**실행 준비** Salesforce Developer Console의 Execute Anonymous에서 작성합니다. 이번 개념은 SOQL 변수입니다.

**작게 나눠 풀기**

1. 찾을 이름을 String에 담습니다.
2. 대괄호 조회에 콜론 변수를 넣습니다.
3. 기대값과 실제값을 비교하고, 왜 그 결과가 나왔는지 학습기록에 한 문장을 씁니다.

Name 변수를 CRM100-JP로 만들고 해당 Account를 Apex에서 조회하세요.

**저장** submissions/089.apex

**확인 기준** 준비 데이터 기준 1입니다.

<details><summary>힌트</summary>

콜론 뒤 변수값을 조회에 사용합니다. SQL 문자열을 직접 이어붙일 필요가 없습니다.

</details>

[풀이](../answers/09-apex.md#문제-089)

## 문제 090 | 한 번에 조회

**실행 준비** Salesforce Developer Console의 Execute Anonymous에서 작성합니다. 이번 개념은 일괄 조회입니다.

**작게 나눠 풀기**

1. 찾을 두 이름을 Set에 담습니다.
2. 한 번 조회한 목록을 반복 출력합니다.
3. 기대값과 실제값을 비교하고, 왜 그 결과가 나왔는지 학습기록에 한 문장을 씁니다.

JP와 ID 거래처 이름을 Set에 넣어 한 쿼리로 두 Account를 조회하고 이름을 출력하세요.

**저장** submissions/090.apex

**확인 기준** CRM100-ID와 CRM100-JP입니다.

<details><summary>힌트</summary>

반복문 바깥에서 한 번 조회하고 결과 목록을 처리합니다.

</details>

[풀이](../answers/09-apex.md#문제-090)
