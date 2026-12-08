# 8단원 풀이

아래 결과는 준비 코드 기준 기대값입니다. 실제 Salesforce 조직에서 실행 검증하기 전까지 미검증 상태입니다.

## 문제 071

~~~sql
SELECT Id, Name FROM Account WHERE Name LIKE 'CRM100-%' ORDER BY Name
~~~

**설명** SQL의 표는 Salesforce의 객체에 대응합니다. * 대신 필드를 직접 나열합니다.

**기대 결과** CRM100-ID, CRM100-JP, CRM100-KR의 3행. Id는 조직별로 다릅니다.

## 문제 072

~~~sql
SELECT Id, LastName, Email FROM Contact WHERE LastName LIKE 'CRM100-%' ORDER BY LastName
~~~

**설명** Contact는 사람 연락처를 담는 표준 객체입니다.

**기대 결과** 4행이며 B의 Email은 비어 있습니다.

## 문제 073

~~~sql
SELECT Id, LastName FROM Contact WHERE LastName LIKE 'CRM100-%' AND Email = null ORDER BY LastName
~~~

**설명** SOQL의 null 비교 문법을 SQLite의 IS NULL과 비교하세요.

**기대 결과** CRM100-B 한 행입니다.

## 문제 074

~~~sql
SELECT LastName, Account.Name FROM Contact WHERE LastName LIKE 'CRM100-%' ORDER BY LastName
~~~

**설명** 부모 객체의 필드는 점으로 접근합니다.

**기대 결과** A,B는 CRM100-JP, C는 CRM100-ID, D는 CRM100-KR입니다.

## 문제 075

~~~sql
SELECT AccountId, COUNT(Id) FROM Contact WHERE LastName LIKE 'CRM100-%' GROUP BY AccountId
~~~

**설명** COUNT() 전체 건수와 GROUP BY COUNT(Id)를 구별합니다.

**기대 결과** JP 2명, ID 1명, KR 1명입니다. 그룹 순서는 정하지 않았습니다.

## 문제 076

~~~sql
SELECT COUNT() FROM Case WHERE Subject LIKE 'CRM100-%'
~~~

**설명** 조직의 다른 문의가 섞이지 않게 접두어로 제한합니다.

**기대 결과** 3입니다.

## 문제 077

~~~sql
SELECT Subject, Contact.LastName, Account.Name FROM Case WHERE Subject LIKE 'CRM100-%' ORDER BY Subject
~~~

**설명** 관계 필드를 두 개 사용해 상담의 맥락을 확인합니다.

**기대 결과** 001은 A/JP, 002는 B/JP, 003은 C/ID입니다.

## 문제 078

~~~sql
SELECT Name, (SELECT LastName FROM Contacts ORDER BY LastName) FROM Account WHERE Name LIKE 'CRM100-%' ORDER BY Name
~~~

**설명** 자식 관계 이름은 Contacts입니다. 단수 객체명과 구별합니다.

**기대 결과** 거래처 3개와 각 연락처 하위 목록입니다.

## 문제 079

~~~sql
SELECT Id, Name FROM Account WHERE Name LIKE 'CRM100-%' AND Id NOT IN (SELECT AccountId FROM Case WHERE AccountId != null) ORDER BY Name
~~~

**설명** NOT IN 서브쿼리에 참조 ID를 사용합니다.

**기대 결과** CRM100-KR 한 행입니다.

## 문제 080

~~~sql
SELECT Subject, Contact.LastName FROM Case WHERE Subject LIKE 'CRM100-%' AND ContactId != null AND Contact.Email = null ORDER BY Subject
~~~

**설명** 연락처 자체 부재와 이메일 부재를 구별할 조건을 넣습니다.

**기대 결과** CRM100-002와 CRM100-B 한 행입니다.
