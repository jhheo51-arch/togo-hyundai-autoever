# 8단원 | Salesforce 조회 SOQL

[교재 목차](../README.md) / [저장과 등록](../SUBMIT.md) / [직무 연결](../WHY-CRM.md) / [작은 문법 예제](../SYNTAX-BRIDGES.md)

[Salesforce 시작 안내](../SALESFORCE-START.md)를 먼저 진행하고 setup.apex 자료 생성 성공을 확인하세요. 이 단원은 Developer Console의 Query Editor에서 실행합니다. 조직별 ID는 서로 다릅니다.

## 새 개념

Account는 거래처, Contact는 연락처, Case는 문의입니다. 이 교육에서는 법인별 가상 딜러를 Account로 표현합니다. SOQL은 객체와 관계 필드를 조회합니다. 로컬 SQL 문제와 서로 다른 가상 데이터입니다.

## Salesforce로 옮겨가는 이유

지금까지는 내 컴퓨터에 있는 SQLite 파일을 읽었습니다. Salesforce는 브라우저로 접속하는 CRM 서비스이며 그 안에 별도의 데이터가 있습니다. 여기서는 교육용 계정을 사용합니다.

Account는 거래처, Contact는 연락처, Case는 문의입니다. SQL의 표에 해당하는 것을 Salesforce에서는 객체라고 부릅니다. Id는 Salesforce가 만든 레코드 번호이므로 정답의 ID 글자와 본인의 ID 글자가 달라도 됩니다.

SOQL은 SELECT Name FROM Account처럼 객체의 필드를 읽습니다. SELECT * 대신 필요한 필드를 직접 적습니다. Contact에서 Account.Name은 연락처가 연결된 거래처의 이름을 읽는 표현입니다. Account 쪽에서 (SELECT LastName FROM Contacts)는 소속된 연락처 목록을 읽습니다.

**075번 준비** 집계 결과의 자동 열 이름은 expr0처럼 보일 수 있습니다. AccountId는 길고 조직마다 다른 값입니다. 먼저 071번에서 조회한 Id와 Name의 대응을 기록해 두고, 075번의 AccountId와 연결해 JP 2명, ID 1명, KR 1명인지 확인합니다. 숫자 세 개만 보고 법인이 맞다고 판단하지 않습니다. Query Editor에서 Tooling API 옵션을 해제한 일반 조회를 사용합니다.

**직무 연결** Salesforce 화면에 보이는 거래처와 문의의 관계를 조회하고 잘못 연결되거나 빠진 정보를 찾는 연습입니다.

## 문제 071 | 거래처 목록

**실행 준비** Salesforce Developer Console의 Query Editor에서 풉니다. 읽을 객체는 Account입니다. [계정과 가상 자료 준비](../SALESFORCE-START.md)를 먼저 확인합니다.

**작게 나눠 풀기**

1. Account 목록에서 CRM100 거래처 이름을 확인합니다.
2. Name 접두어를 조건으로 두고 Id와 Name을 조회합니다.
3. 기대값과 실제값을 비교하고, 왜 그 결과가 나왔는지 학습기록에 한 문장을 씁니다.

CRM100-으로 시작하는 Account의 Id와 Name을 이름순으로 조회하세요.

**저장** submissions/071.soql

**확인 기준** CRM100-ID, CRM100-JP, CRM100-KR의 3행. Id는 조직별로 다릅니다.

<details><summary>힌트</summary>

SQL의 표는 Salesforce의 객체에 대응합니다. * 대신 필드를 직접 나열합니다.

</details>

[풀이](../answers/08-soql.md#문제-071)

## 문제 072 | 연락처 목록

**실행 준비** Salesforce Developer Console의 Query Editor에서 풉니다. 읽을 객체는 Contact입니다. [계정과 가상 자료 준비](../SALESFORCE-START.md)를 먼저 확인합니다.

**작게 나눠 풀기**

1. 연락처의 LastName과 Email을 살펴봅니다.
2. CRM100 접두어로 범위를 제한해 조회합니다.
3. 기대값과 실제값을 비교하고, 왜 그 결과가 나왔는지 학습기록에 한 문장을 씁니다.

CRM100 연락처의 Id, LastName, Email을 이름순으로 조회하세요.

**저장** submissions/072.soql

**확인 기준** 4행이며 B의 Email은 비어 있습니다.

<details><summary>힌트</summary>

Contact는 사람 연락처를 담는 표준 객체입니다.

</details>

[풀이](../answers/08-soql.md#문제-072)

## 문제 073 | 연락처 누락

**실행 준비** Salesforce Developer Console의 Query Editor에서 풉니다. 읽을 객체는 Contact입니다. [계정과 가상 자료 준비](../SALESFORCE-START.md)를 먼저 확인합니다.

**작게 나눠 풀기**

1. B의 이메일이 비어 있는 것을 확인합니다.
2. SOQL에서 Email = null 조건을 넣습니다.
3. 기대값과 실제값을 비교하고, 왜 그 결과가 나왔는지 학습기록에 한 문장을 씁니다.

CRM100 연락처 중 Email이 없는 사람의 Id와 LastName을 조회하세요.

**저장** submissions/073.soql

**확인 기준** CRM100-B 한 행입니다.

<details><summary>힌트</summary>

SOQL의 null 비교 문법을 SQLite의 IS NULL과 비교하세요.

</details>

[풀이](../answers/08-soql.md#문제-073)

## 문제 074 | 부모 정보 조회

**실행 준비** Salesforce Developer Console의 Query Editor에서 풉니다. 읽을 객체는 Contact, Account입니다. [계정과 가상 자료 준비](../SALESFORCE-START.md)를 먼저 확인합니다.

**작게 나눠 풀기**

1. A가 JP에 연결된 관계를 먼저 읽습니다.
2. Contact에서 Account.Name을 선택합니다.
3. 기대값과 실제값을 비교하고, 왜 그 결과가 나왔는지 학습기록에 한 문장을 씁니다.

CRM100 연락처의 LastName과 소속 Account.Name을 보여주세요.

**저장** submissions/074.soql

**확인 기준** A,B는 CRM100-JP, C는 CRM100-ID, D는 CRM100-KR입니다.

<details><summary>힌트</summary>

부모 객체의 필드는 점으로 접근합니다.

</details>

[풀이](../answers/08-soql.md#문제-074)

## 문제 075 | 거래처별 인원

**실행 준비** Salesforce Developer Console의 Query Editor에서 풉니다. 읽을 객체는 Contact입니다. [계정과 가상 자료 준비](../SALESFORCE-START.md)를 먼저 확인합니다.

**작게 나눠 풀기**

1. 거래처별로 A와 B, C, D를 묶어 봅니다.
2. AccountId별 COUNT(Id)를 구합니다.
3. 기대값과 실제값을 비교하고, 왜 그 결과가 나왔는지 학습기록에 한 문장을 씁니다.

CRM100 연락처를 AccountId로 묶어 COUNT(Id)를 구하세요.

**저장** submissions/075.soql

**확인 기준** JP 2명, ID 1명, KR 1명입니다. 그룹 순서는 정하지 않았습니다.

<details><summary>힌트</summary>

COUNT() 전체 건수와 GROUP BY COUNT(Id)를 구별합니다.

</details>

[풀이](../answers/08-soql.md#문제-075)

## 문제 076 | 전체 문의 수

**실행 준비** Salesforce Developer Console의 Query Editor에서 풉니다. 읽을 객체는 Case입니다. [계정과 가상 자료 준비](../SALESFORCE-START.md)를 먼저 확인합니다.

**작게 나눠 풀기**

1. 실습 문의만 고를 Subject 조건을 정합니다.
2. COUNT()로 문의 수를 구합니다.
3. 기대값과 실제값을 비교하고, 왜 그 결과가 나왔는지 학습기록에 한 문장을 씁니다.

CRM100- 문의의 건수를 조회하세요.

**저장** submissions/076.soql

**확인 기준** 3입니다.

<details><summary>힌트</summary>

조직의 다른 문의가 섞이지 않게 접두어로 제한합니다.

</details>

[풀이](../answers/08-soql.md#문제-076)

## 문제 077 | 문의와 고객 연결

**실행 준비** Salesforce Developer Console의 Query Editor에서 풉니다. 읽을 객체는 Case, Contact, Account입니다. [계정과 가상 자료 준비](../SALESFORCE-START.md)를 먼저 확인합니다.

**작게 나눠 풀기**

1. 문의 한 건의 고객과 딜러를 화면에서 확인합니다.
2. 두 부모 관계의 이름을 조회합니다.
3. 기대값과 실제값을 비교하고, 왜 그 결과가 나왔는지 학습기록에 한 문장을 씁니다.

CRM100 문의의 Subject, Contact.LastName, Account.Name을 Subject 순으로 조회하세요.

**저장** submissions/077.soql

**확인 기준** 001은 A/JP, 002는 B/JP, 003은 C/ID입니다.

<details><summary>힌트</summary>

관계 필드를 두 개 사용해 상담의 맥락을 확인합니다.

</details>

[풀이](../answers/08-soql.md#문제-077)

## 문제 078 | 거래처와 자식 연락처

**실행 준비** Salesforce Developer Console의 Query Editor에서 풉니다. 읽을 객체는 Account, Contact입니다. [계정과 가상 자료 준비](../SALESFORCE-START.md)를 먼저 확인합니다.

**작게 나눠 풀기**

1. 거래처를 바깥 조회의 기준으로 정합니다.
2. Contacts 자식 조회로 소속 연락처를 나열합니다.
3. 기대값과 실제값을 비교하고, 왜 그 결과가 나왔는지 학습기록에 한 문장을 씁니다.

CRM100 Account의 Name과 각 Account에 연결된 Contacts의 LastName을 함께 조회하세요.

**저장** submissions/078.soql

**확인 기준** 거래처 3개와 각 연락처 하위 목록입니다.

<details><summary>힌트</summary>

자식 관계 이름은 Contacts입니다. 단수 객체명과 구별합니다.

</details>

[풀이](../answers/08-soql.md#문제-078)

## 문제 079 | 문의 없는 거래처

**실행 준비** Salesforce Developer Console의 Query Editor에서 풉니다. 읽을 객체는 Account, Case입니다. [계정과 가상 자료 준비](../SALESFORCE-START.md)를 먼저 확인합니다.

**작게 나눠 풀기**

1. 문의가 있는 거래처 ID를 먼저 생각합니다.
2. 그 목록에 없는 CRM100 거래처를 찾습니다.
3. 기대값과 실제값을 비교하고, 왜 그 결과가 나왔는지 학습기록에 한 문장을 씁니다.

CRM100 거래처 중 Case에서 참조하지 않는 거래처의 Id,Name을 찾으세요.

**저장** submissions/079.soql

**확인 기준** CRM100-KR 한 행입니다.

<details><summary>힌트</summary>

NOT IN 서브쿼리에 참조 ID를 사용합니다.

</details>

[풀이](../answers/08-soql.md#문제-079)

## 문제 080 | 검토 명단 완성

**실행 준비** Salesforce Developer Console의 Query Editor에서 풉니다. 읽을 객체는 Case, Contact입니다. [계정과 가상 자료 준비](../SALESFORCE-START.md)를 먼저 확인합니다.

**작게 나눠 풀기**

1. 연락처가 연결됐는지 먼저 확인합니다.
2. 그 연락처의 이메일이 빈 문의만 조회합니다.
3. 기대값과 실제값을 비교하고, 왜 그 결과가 나왔는지 학습기록에 한 문장을 씁니다.

CRM100 문의 중 연결 연락처에 이메일이 없는 문의의 Subject와 Contact.LastName을 찾으세요.

**저장** submissions/080.soql

**확인 기준** CRM100-002와 CRM100-B 한 행입니다.

<details><summary>힌트</summary>

연락처 자체 부재와 이메일 부재를 구별할 조건을 넣습니다.

</details>

[풀이](../answers/08-soql.md#문제-080)
