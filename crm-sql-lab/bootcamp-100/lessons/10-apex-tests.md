# 10단원 | 재사용 기능과 자동 테스트

[교재 목차](../README.md) / [저장과 등록](../SUBMIT.md) / [직무 연결](../WHY-CRM.md) / [작은 문법 예제](../SYNTAX-BRIDGES.md)

91~95번은 File > New > Apex Class에서 CRMPractice를 만든 뒤 메서드를 하나씩 추가합니다. 최종 클래스는 [정답 파일](../salesforce/CRMPractice.cls)에 있습니다. 96번은 Execute Anonymous입니다. 97~100번은 CRMPracticeTest 클래스를 작성하고 Test > New Run에서 실행합니다.

## 새 개념

static 메서드는 클래스 이름으로 호출합니다. List는 여러 레코드, Set은 중복 없는 ID, Map은 ID로 찾는 값입니다. DML은 레코드를 저장하는 작업입니다. 가상 개발 조직에서만 실습합니다. 본 단원의 정답은 조직 실행 미검증입니다.

## 긴 코드를 작은 기능으로 나누기

10단원은 여러 날에 나눠 풀어도 됩니다. 091~093은 계산 기능, 094는 조회, 095~096은 저장과 실패 처리, 097~100은 검증입니다.

클래스는 이름이 붙은 기능 묶음이고 메서드는 그 안의 기능 하나입니다. 아래 예제는 반환형, 이름, 입력을 익히는 보조 연습입니다. 091번을 시작하기 전에 읽습니다.

~~~java
public with sharing class HelloPractice {
    public static String greet(String name) {
        return 'Hello ' + name;
    }
}
~~~

File > New > Apex Class에서 HelloPractice를 만든 뒤 저장합니다. Execute Anonymous에 System.debug(HelloPractice.greet('Demo'));를 쓰면 Hello Demo가 기대됩니다. public은 외부 호출 가능, static은 클래스 이름으로 호출, String은 반환값의 종류, return은 결과 반환입니다. with sharing은 레코드 공유 규칙을 적용하도록 클래스에 표시합니다.

091번에서는 별도 CRMPractice 클래스를 만듭니다. 092~095의 메서드는 그 클래스의 마지막 닫는 중괄호 앞에 넣습니다. 097번에서는 CRMPracticeTest라는 또 다른 클래스를 만들고 098~100의 메서드를 그 안에 추가합니다.

**095번 징검다리** 먼저 대상 Case ID만 출력합니다. 다음으로 기존 Task의 WhatId를 출력합니다. WhatId는 이 작업이 어떤 문의에 관한 것인지 연결하는 필드입니다. 그다음 아직 Task가 없는 문의만 pending 목록에 담고, 마지막에 한 번 저장합니다. 저장 전에는 pending.size()로 개수를 확인할 수 있습니다.

**096번 징검다리** try는 실행할 부분, catch는 실패했을 때 읽을 메시지, finally는 성공이나 실패 뒤에도 실행할 부분입니다. savepoint는 되돌릴 지점을 정하고 rollback은 그 뒤 변경을 되돌립니다.

**097번 징검다리** assertEquals(기대값, 실제값)는 두 값이 같은지 확인합니다. @IsTest는 시험용 코드라는 표시입니다. 099번은 먼저 테스트의 반복 횟수를 2로 두고 예상값도 2로 바꿔 이해한 뒤 200으로 넓혀도 됩니다. Test.startTest와 stopTest 사이에서 대상 기능을 실행합니다.

**직무 연결** CRM 업무 요청을 작은 기능으로 나누고, 여러 건과 재실행에서도 결과가 맞는지 설명하는 개발 실습입니다. 조직에서 실제로 실행한 범위만 완료로 기록하세요.

## 문제 091 | 이메일 메서드

**실행 준비** Salesforce Developer Console의 CRMPractice 클래스 편집 창에서 작성합니다. 이번 개념은 normalizeEmail입니다.

**작게 나눠 풀기**

1. CRMPractice 클래스 안에 반환형 String과 입력 String을 정합니다.
2. null과 공백을 처리한 뒤 정규화 결과를 반환합니다.
3. 기대값과 실제값을 비교하고, 왜 그 결과가 나왔는지 학습기록에 한 문장을 씁니다.

CRMPractice 클래스를 만들고 normalizeEmail을 작성하세요. null/공백은 null, 나머지는 공백 제거와 소문자 변환입니다.

**저장** submissions/091.md에 본인의 코드, 실행 로그와 풀이를 남깁니다.

**완료 기준** a@example.invalid

<details><summary>힌트</summary>

클래스는 기능 묶음, 메서드는 입력을 받아 결과를 돌려주는 기능입니다.

</details>

**저장 후 시험할 입력** 아래 호출 코드는 Execute Anonymous에서 실행합니다. 결과와 문제의 완료 기준을 비교하세요.

~~~java
System.debug(CRMPractice.normalizeEmail(' A@example.invalid '));
~~~

[풀이](../answers/10-apex-tests.md#문제-091)

## 문제 092 | 시간 검증 메서드

**실행 준비** Salesforce Developer Console의 CRMPractice 클래스 편집 창에서 작성합니다. 이번 개념은 elapsedMinutes입니다.

**작게 나눠 풀기**

1. null이나 종료가 빠른 경우의 결과를 먼저 정합니다.
2. 정상 구간에 대해서만 분수를 계산합니다.
3. 기대값과 실제값을 비교하고, 왜 그 결과가 나왔는지 학습기록에 한 문장을 씁니다.

같은 클래스에 elapsedMinutes를 추가하세요. 입력이 없거나 종료가 시작보다 앞서면 null을 반환합니다.

**저장** submissions/092.md에 본인의 코드, 실행 로그와 풀이를 남깁니다.

**완료 기준** 20. 역전과 null 입력은 null입니다.

<details><summary>힌트</summary>

return은 결과를 돌려줍니다. 밀리초를 정수 분으로 내림합니다.

</details>

**저장 후 시험할 입력** 아래 호출 코드는 Execute Anonymous에서 실행합니다. 결과와 문제의 완료 기준을 비교하세요.

~~~java
Datetime t = Datetime.newInstanceGmt(2026,12,7,9,0,0);
System.debug(CRMPractice.elapsedMinutes(t,t.addMinutes(20)));
~~~

[풀이](../answers/10-apex-tests.md#문제-092)

## 문제 093 | 업무 기준 분리

**실행 준비** Salesforce Developer Console의 CRMPractice 클래스 편집 창에서 작성합니다. 이번 개념은 needsFollowup입니다.

**작게 나눠 풀기**

1. null과 음수 입력을 먼저 검사합니다.
2. 90분과 91분 경계값을 호출합니다.
3. 기대값과 실제값을 비교하고, 왜 그 결과가 나왔는지 학습기록에 한 문장을 씁니다.

needsFollowup을 추가하세요. 음수와 null은 false, 대기 시간이 기준보다 클 때 true입니다.

**저장** submissions/093.md에 본인의 코드, 실행 로그와 풀이를 남깁니다.

**완료 기준** false와 true입니다.

<details><summary>힌트</summary>

가상 업무 기준을 입력으로 받아 경계값을 시험합니다.

</details>

**저장 후 시험할 입력** 아래 호출 코드는 Execute Anonymous에서 실행합니다. 결과와 문제의 완료 기준을 비교하세요.

~~~java
System.debug(CRMPractice.needsFollowup(90,90));
System.debug(CRMPractice.needsFollowup(91,90));
~~~

[풀이](../answers/10-apex-tests.md#문제-093)

## 문제 094 | 거래처별 조회

**실행 준비** Salesforce Developer Console의 CRMPractice 클래스 편집 창에서 작성합니다. 이번 개념은 findLabCases입니다.

**작게 나눠 풀기**

1. 거래처 ID 목록이 비었는지 검사합니다.
2. 조건에 맞는 Case 목록을 한 번 조회합니다.
3. 기대값과 실제값을 비교하고, 왜 그 결과가 나왔는지 학습기록에 한 문장을 씁니다.

findLabCases를 추가하세요. 전달한 Account ID에 속하는 CRM100 문의만 조회하고 빈 입력이면 빈 목록입니다.

**저장** submissions/094.md에 본인의 코드, 실행 로그와 풀이를 남깁니다.

**완료 기준** 준비 데이터 기준 2입니다.

<details><summary>힌트</summary>

with sharing과 명시적 WITH USER_MODE를 사용하고 조직 권한 오류를 숨기지 않습니다.

</details>

**저장 후 시험할 입력** 아래 호출 코드는 Execute Anonymous에서 실행합니다. 결과와 문제의 완료 기준을 비교하세요.

~~~java
Account a = [SELECT Id FROM Account WHERE Name='CRM100-JP' LIMIT 1];
System.debug(CRMPractice.findLabCases(new Set<Id>{a.Id}).size());
~~~

[풀이](../answers/10-apex-tests.md#문제-094)

## 문제 095 | 후속 작업 생성

**실행 준비** Salesforce Developer Console의 CRMPractice 클래스 편집 창에서 작성합니다. 이번 개념은 createFollowups입니다.

**작게 나눠 풀기**

1. 문의와 기존 Task ID를 각각 조회합니다.
2. 누락된 작업만 목록으로 만들어 한 번 저장합니다.
3. 기대값과 실제값을 비교하고, 왜 그 결과가 나왔는지 학습기록에 한 문장을 씁니다.

createFollowups를 추가하세요. 전달받은 실습 문의에만 작업을 만들고 기존 같은 제목 작업이 있으면 건너뜁니다.

**저장** submissions/095.md에 본인의 코드, 실행 로그와 풀이를 남깁니다.

**완료 기준** 새 준비 데이터에서 3과 0입니다. 이전 실행으로 작업이 있으면 첫 값도 0입니다.

<details><summary>힌트</summary>

한 번 조회해 Set을 만들고 반복문 밖에서 목록을 저장합니다. 이 예제는 순차 재실행 중복만 방지하며 동시 실행은 별도 설계 과제입니다.

</details>

**저장 후 시험할 입력** 아래 호출 코드는 Execute Anonymous에서 실행합니다. 결과와 문제의 완료 기준을 비교하세요.

~~~java
Set<Id> ids = new Map<Id,Case>([SELECT Id FROM Case WHERE Subject LIKE 'CRM100-%']).keySet();
System.debug(CRMPractice.createFollowups(ids));
System.debug(CRMPractice.createFollowups(ids));
~~~

[풀이](../answers/10-apex-tests.md#문제-095)

## 문제 096 | 실패 메시지 읽기

**실행 준비** Salesforce Developer Console의 Execute Anonymous에서 작성합니다. 이번 개념은 try와 catch입니다.

**작게 나눠 풀기**

1. 저장 전 savepoint를 만듭니다.
2. 오류 메시지를 출력한 뒤 finally에서 되돌립니다.
3. 기대값과 실제값을 비교하고, 왜 그 결과가 나왔는지 학습기록에 한 문장을 씁니다.

이름이 없는 Account 저장을 try/catch로 실행해 실패를 확인하세요. 실습은 savepoint로 항상 되돌립니다.

**저장** submissions/096.apex에 코드를, submissions/096.md에 실행 로그와 풀이를 남깁니다.

**완료 기준** 이름 필수에 관한 DML 오류 메시지. 정확한 문장은 조직 언어에 따라 다릅니다.

<details><summary>힌트</summary>

Execute Anonymous에서 실행합니다. 오류를 정상 성공으로 바꾸지 않고 원인을 기록합니다.

</details>

[풀이](../answers/10-apex-tests.md#문제-096)

## 문제 097 | 첫 자동 테스트

**실행 준비** Salesforce Developer Console의 CRMPracticeTest 클래스 편집 창에서 작성합니다. 이번 개념은 첫 테스트입니다.

**작게 나눠 풀기**

1. CRMPracticeTest를 별도 클래스로 만듭니다.
2. 정상 이메일과 null 및 공백의 반환값을 단언합니다.
3. 기대값과 실제값을 비교하고, 왜 그 결과가 나왔는지 학습기록에 한 문장을 씁니다.

CRMPracticeTest 클래스를 새로 만들고 정규화의 정상값과 null/공백을 단언하세요.

**저장** submissions/097.md에 본인의 코드, 실행 로그와 풀이를 남깁니다.

**완료 기준** 테스트 메서드 normalizesEmail 통과가 기대됩니다.

<details><summary>힌트</summary>

@IsTest 메서드는 실제값과 기대값을 비교합니다. 테스트 기록은 끝나면 롤백됩니다.

</details>

[풀이](../answers/10-apex-tests.md#문제-097)

## 문제 098 | 경계값 테스트

**실행 준비** Salesforce Developer Console의 CRMPracticeTest 클래스 편집 창에서 작성합니다. 이번 개념은 경계 테스트입니다.

**작게 나눠 풀기**

1. 같은 테스트 클래스에 메서드를 추가합니다.
2. 역전 시각, null, 90과 91의 결과를 단언합니다.
3. 기대값과 실제값을 비교하고, 왜 그 결과가 나왔는지 학습기록에 한 문장을 씁니다.

CRMPracticeTest 클래스 안에 시간 역전, null, 기준 90분 경계 테스트를 추가하세요.

**저장** submissions/098.md에 본인의 코드, 실행 로그와 풀이를 남깁니다.

**완료 기준** checksTimeAndBoundary 통과가 기대됩니다.

<details><summary>힌트</summary>

정상 예제 하나에 더해 경계와 실패 입력을 확인합니다.

</details>

[풀이](../answers/10-apex-tests.md#문제-098)

## 문제 099 | 200건과 재실행

**실행 준비** Salesforce Developer Console의 CRMPracticeTest 클래스 편집 창에서 작성합니다. 이번 개념은 여러 건 테스트입니다.

**작게 나눠 풀기**

1. 먼저 작은 개수로 입력과 결과를 읽습니다.
2. 200건으로 늘리고 두 번째 호출의 0건을 확인합니다.
3. 기대값과 실제값을 비교하고, 왜 그 결과가 나왔는지 학습기록에 한 문장을 씁니다.

동일 클래스에 200개 가상 문의의 작업 생성과 두 번째 실행 중복 방지 테스트를 추가하세요.

**저장** submissions/099.md에 본인의 코드, 실행 로그와 풀이를 남깁니다.

**완료 기준** 첫 생성 200, 두 번째 0, 실제 작업 200건입니다.

<details><summary>힌트</summary>

테스트가 만든 데이터로 검증합니다. 기존 조직 자료에 의존하지 않습니다.

</details>

[풀이](../answers/10-apex-tests.md#문제-099)

## 문제 100 | 최종 보호와 설명

**실행 준비** Salesforce Developer Console의 CRMPracticeTest 클래스 편집 창에서 작성합니다. 이번 개념은 최종 테스트입니다.

**작게 나눠 풀기**

1. 실습 밖 문의와 빈 입력을 각각 준비합니다.
2. 작업 0건을 확인하고 네 테스트 결과를 기록합니다.
3. 기대값과 실제값을 비교하고, 왜 그 결과가 나왔는지 학습기록에 한 문장을 씁니다.

동일 클래스에 빈 입력과 실습 외 문의 테스트를 추가하세요. 네 테스트를 실행하고 SQL 결과와 Apex 역할을 설명하세요.

**저장** submissions/100.md에 본인의 코드, 실행 로그와 풀이를 남깁니다.

**완료 기준** 네 테스트 메서드 통과를 확인합니다. SQL 70번까지와 별도의 실제 조직 결과로 기록합니다.

<details><summary>힌트</summary>

동시 실행, 권한 부족 사용자, 실제 기업 데이터는 추가 검증 범위로 명시합니다.

</details>

[풀이](../answers/10-apex-tests.md#문제-100)
