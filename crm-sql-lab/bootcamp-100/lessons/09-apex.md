# 9단원 | Apex 첫 코드

실행 위치는 Developer Console의 Execute Anonymous입니다. 한 문제씩 실행하고 DEBUG 값을 기록합니다. 89~90번은 8단원 준비 데이터가 필요합니다.

## 새 개념

Apex는 변수, 조건문, 반복문, 메서드로 Salesforce 업무 처리를 작성합니다. 괄호와 중괄호, 세미콜론을 직접 입력하며 오류 메시지의 줄 번호를 읽어봅니다. 정답은 실행 기대값을 포함하며 조직 실행은 미검증입니다.

## 문제 081 | 변수와 출력

문의의 대기 분수를 Integer 변수 20에 저장하고 DEBUG에 출력하세요.

**저장** submissions/081.apex

**확인 기준** DEBUG에 20이 나옵니다.

<details><summary>힌트</summary>

Integer는 정수, 변수는 값을 붙잡아 둘 이름입니다. 문장은 세미콜론으로 끝납니다.

</details>

[풀이](../answers/09-apex.md#문제-081)

## 문제 082 | 빈 문자열 처리

String.isBlank로 null인 연락처가 비어 있는지 판정하세요.

**저장** submissions/082.apex

**확인 기준** true입니다.

<details><summary>힌트</summary>

true와 false는 참과 거짓입니다. 빈값을 먼저 확인하면 오류를 줄입니다.

</details>

[풀이](../answers/09-apex.md#문제-082)

## 문제 083 | 조건문

대기 분수 120이 가상 기준 90을 초과하면 follow-up, 아니면 wait를 출력하세요.

**저장** submissions/083.apex

**확인 기준** follow-up입니다. minutes를 90으로 바꾸면 wait여야 합니다.

<details><summary>힌트</summary>

if 괄호는 조건, 중괄호는 실행할 부분입니다.

</details>

[풀이](../answers/09-apex.md#문제-083)

## 문제 084 | 리스트

A,B,C를 List<String>에 담고 길이와 첫 값을 출력하세요.

**저장** submissions/084.apex

**확인 기준** 3과 A입니다.

<details><summary>힌트</summary>

List는 순서가 있는 목록입니다. 첫 위치는 0입니다.

</details>

[풀이](../answers/09-apex.md#문제-084)

## 문제 085 | 반복문

대기 분수 20,120,60 중 90을 초과하는 개수를 반복문으로 세세요.

**저장** submissions/085.apex

**확인 기준** 1입니다.

<details><summary>힌트</summary>

for는 목록의 각 값을 차례로 처리합니다.

</details>

[풀이](../answers/09-apex.md#문제-085)

## 문제 086 | 중복 없는 집합

A,A,B를 Set<String>에 담고 크기를 출력하세요.

**저장** submissions/086.apex

**확인 기준** 2입니다.

<details><summary>힌트</summary>

Set은 같은 값을 중복 보관하지 않습니다.

</details>

[풀이](../answers/09-apex.md#문제-086)

## 문제 087 | 키로 찾는 Map

A의 대기는 20, B는 120인 Map을 만들고 B의 값을 출력하세요.

**저장** submissions/087.apex

**확인 기준** 120입니다.

<details><summary>힌트</summary>

Map은 키와 값을 연결합니다. SQL 조인 후 빠르게 찾는 상황을 떠올리세요.

</details>

[풀이](../answers/09-apex.md#문제-087)

## 문제 088 | 날짜 차이

12월 7일 9시부터 9시 20분까지 UTC 경과 분을 구하세요.

**저장** submissions/088.apex

**확인 기준** 20입니다. 영업시간 계산은 포함하지 않습니다.

<details><summary>힌트</summary>

getTime은 밀리초 단위입니다. 60000으로 나눕니다.

</details>

[풀이](../answers/09-apex.md#문제-088)

## 문제 089 | SOQL 바인딩

Name 변수를 CRM100-JP로 만들고 해당 Account를 Apex에서 조회하세요.

**저장** submissions/089.apex

**확인 기준** 준비 데이터 기준 1입니다.

<details><summary>힌트</summary>

콜론 뒤 변수값을 조회에 사용합니다. SQL 문자열을 직접 이어붙일 필요가 없습니다.

</details>

[풀이](../answers/09-apex.md#문제-089)

## 문제 090 | 한 번에 조회

JP와 ID 거래처 이름을 Set에 넣어 한 쿼리로 두 Account를 조회하고 이름을 출력하세요.

**저장** submissions/090.apex

**확인 기준** CRM100-ID와 CRM100-JP입니다.

<details><summary>힌트</summary>

반복문 바깥에서 한 번 조회하고 결과 목록을 처리합니다.

</details>

[풀이](../answers/09-apex.md#문제-090)
