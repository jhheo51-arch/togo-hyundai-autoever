# 8단원 | Salesforce 조회 SOQL

[Salesforce 시작 안내](../SALESFORCE-START.md)를 먼저 진행하고 setup.apex 자료 생성 성공을 확인하세요. 이 단원은 Developer Console의 Query Editor에서 실행합니다. 조직별 ID는 서로 다릅니다.

## 새 개념

Account는 거래처, Contact는 연락처, Case는 문의입니다. 이 교육에서는 법인별 가상 딜러를 Account로 표현합니다. SOQL은 객체와 관계 필드를 조회합니다. 로컬 SQL 문제와 서로 다른 가상 데이터입니다.

## 문제 071 | 거래처 목록

CRM100-으로 시작하는 Account의 Id와 Name을 이름순으로 조회하세요.

**저장** submissions/071.soql

**확인 기준** CRM100-ID, CRM100-JP, CRM100-KR의 3행. Id는 조직별로 다릅니다.

<details><summary>힌트</summary>

SQL의 표는 Salesforce의 객체에 대응합니다. * 대신 필드를 직접 나열합니다.

</details>

[풀이](../answers/08-soql.md#문제-071)

## 문제 072 | 연락처 목록

CRM100 연락처의 Id, LastName, Email을 이름순으로 조회하세요.

**저장** submissions/072.soql

**확인 기준** 4행이며 B의 Email은 비어 있습니다.

<details><summary>힌트</summary>

Contact는 사람 연락처를 담는 표준 객체입니다.

</details>

[풀이](../answers/08-soql.md#문제-072)

## 문제 073 | 연락처 누락

CRM100 연락처 중 Email이 없는 사람의 Id와 LastName을 조회하세요.

**저장** submissions/073.soql

**확인 기준** CRM100-B 한 행입니다.

<details><summary>힌트</summary>

SOQL의 null 비교 문법을 SQLite의 IS NULL과 비교하세요.

</details>

[풀이](../answers/08-soql.md#문제-073)

## 문제 074 | 부모 정보 조회

CRM100 연락처의 LastName과 소속 Account.Name을 보여주세요.

**저장** submissions/074.soql

**확인 기준** A,B는 CRM100-JP, C는 CRM100-ID, D는 CRM100-KR입니다.

<details><summary>힌트</summary>

부모 객체의 필드는 점으로 접근합니다.

</details>

[풀이](../answers/08-soql.md#문제-074)

## 문제 075 | 거래처별 인원

CRM100 연락처를 AccountId로 묶어 COUNT(Id)를 구하세요.

**저장** submissions/075.soql

**확인 기준** JP 2명, ID 1명, KR 1명입니다. 그룹 순서는 정하지 않았습니다.

<details><summary>힌트</summary>

COUNT() 전체 건수와 GROUP BY COUNT(Id)를 구별합니다.

</details>

[풀이](../answers/08-soql.md#문제-075)

## 문제 076 | 전체 문의 수

CRM100- 문의의 건수를 조회하세요.

**저장** submissions/076.soql

**확인 기준** 3입니다.

<details><summary>힌트</summary>

조직의 다른 문의가 섞이지 않게 접두어로 제한합니다.

</details>

[풀이](../answers/08-soql.md#문제-076)

## 문제 077 | 문의와 고객 연결

CRM100 문의의 Subject, Contact.LastName, Account.Name을 Subject 순으로 조회하세요.

**저장** submissions/077.soql

**확인 기준** 001은 A/JP, 002는 B/JP, 003은 C/ID입니다.

<details><summary>힌트</summary>

관계 필드를 두 개 사용해 상담의 맥락을 확인합니다.

</details>

[풀이](../answers/08-soql.md#문제-077)

## 문제 078 | 거래처와 자식 연락처

CRM100 Account의 Name과 각 Account에 연결된 Contacts의 LastName을 함께 조회하세요.

**저장** submissions/078.soql

**확인 기준** 거래처 3개와 각 연락처 하위 목록입니다.

<details><summary>힌트</summary>

자식 관계 이름은 Contacts입니다. 단수 객체명과 구별합니다.

</details>

[풀이](../answers/08-soql.md#문제-078)

## 문제 079 | 문의 없는 거래처

CRM100 거래처 중 Case에서 참조하지 않는 거래처의 Id,Name을 찾으세요.

**저장** submissions/079.soql

**확인 기준** CRM100-KR 한 행입니다.

<details><summary>힌트</summary>

NOT IN 서브쿼리에 참조 ID를 사용합니다.

</details>

[풀이](../answers/08-soql.md#문제-079)

## 문제 080 | 검토 명단 완성

CRM100 문의 중 연결 연락처에 이메일이 없는 문의의 Subject와 Contact.LastName을 찾으세요.

**저장** submissions/080.soql

**확인 기준** CRM100-002와 CRM100-B 한 행입니다.

<details><summary>힌트</summary>

연락처 자체 부재와 이메일 부재를 구별할 조건을 넣습니다.

</details>

[풀이](../answers/08-soql.md#문제-080)
