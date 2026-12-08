# 10단원 풀이

조직에 저장한 뒤 실행해야 합니다. 정상 조직 설정을 전제로 하는 기대값이며 직접 실행한 로그와 통과 여부를 기록하세요.

## 문제 091

~~~java
    public static String normalizeEmail(String value) {
        if (String.isBlank(value)) {
            return null;
        }
        return value.trim().toLowerCase();
    }
~~~

**풀이** 클래스는 기능 묶음, 메서드는 입력을 받아 결과를 돌려주는 기능입니다.

**기대 결과** a@example.invalid

Execute Anonymous에서 호출합니다.

~~~java
System.debug(CRMPractice.normalizeEmail(' A@example.invalid '));
~~~

## 문제 092

~~~java
    public static Long elapsedMinutes(Datetime startAt, Datetime endAt) {
        if (startAt == null || endAt == null || endAt < startAt) {
            return null;
        }
        return (endAt.getTime() - startAt.getTime()) / 60000;
    }
~~~

**풀이** return은 결과를 돌려줍니다. 밀리초를 정수 분으로 내림합니다.

**기대 결과** 20. 역전과 null 입력은 null입니다.

Execute Anonymous에서 호출합니다.

~~~java
Datetime t = Datetime.newInstanceGmt(2026,12,7,9,0,0);
System.debug(CRMPractice.elapsedMinutes(t,t.addMinutes(20)));
~~~

## 문제 093

~~~java
    public static Boolean needsFollowup(Integer minutes, Integer target) {
        if (minutes == null || target == null || minutes < 0 || target < 0) {
            return false;
        }
        return minutes > target;
    }
~~~

**풀이** 가상 업무 기준을 입력으로 받아 경계값을 시험합니다.

**기대 결과** false와 true입니다.

Execute Anonymous에서 호출합니다.

~~~java
System.debug(CRMPractice.needsFollowup(90,90));
System.debug(CRMPractice.needsFollowup(91,90));
~~~

## 문제 094

~~~java
    public static List<Case> findLabCases(Set<Id> accountIds) {
        if (accountIds == null || accountIds.isEmpty()) {
            return new List<Case>();
        }
        return [SELECT Id, Subject, AccountId FROM Case
                WHERE AccountId IN :accountIds AND Subject LIKE 'CRM100-%'
                WITH USER_MODE ORDER BY Subject];
    }
~~~

**풀이** with sharing과 명시적 WITH USER_MODE를 사용하고 조직 권한 오류를 숨기지 않습니다.

**기대 결과** 준비 데이터 기준 2입니다.

Execute Anonymous에서 호출합니다.

~~~java
Account a = [SELECT Id FROM Account WHERE Name='CRM100-JP' LIMIT 1];
System.debug(CRMPractice.findLabCases(new Set<Id>{a.Id}).size());
~~~

## 문제 095

~~~java
    public static Integer createFollowups(Set<Id> caseIds) {
        if (caseIds == null || caseIds.isEmpty()) {
            return 0;
        }
        List<Case> targets = [SELECT Id FROM Case
                             WHERE Id IN :caseIds AND Subject LIKE 'CRM100-%'
                             WITH USER_MODE];
        Set<Id> existingCaseIds = new Set<Id>();
        for (Task existing : [SELECT WhatId FROM Task
                              WHERE WhatId IN :caseIds AND Subject = 'CRM100 Follow-up'
                              WITH USER_MODE]) {
            existingCaseIds.add(existing.WhatId);
        }
        List<Task> pending = new List<Task>();
        for (Case target : targets) {
            if (!existingCaseIds.contains(target.Id)) {
                pending.add(new Task(WhatId=target.Id, Subject='CRM100 Follow-up'));
            }
        }
        if (!pending.isEmpty()) {
            insert as user pending;
        }
        return pending.size();
    }
~~~

**풀이** 한 번 조회해 Set을 만들고 반복문 밖에서 목록을 저장합니다. 이 예제는 순차 재실행 중복만 방지하며 동시 실행은 별도 설계 과제입니다.

**기대 결과** 새 준비 데이터에서 3과 0입니다. 이전 실행으로 작업이 있으면 첫 값도 0입니다.

Execute Anonymous에서 호출합니다.

~~~java
Set<Id> ids = new Map<Id,Case>([SELECT Id FROM Case WHERE Subject LIKE 'CRM100-%']).keySet();
System.debug(CRMPractice.createFollowups(ids));
System.debug(CRMPractice.createFollowups(ids));
~~~

## 문제 096

~~~java
Savepoint sp = Database.setSavepoint();
try {
    insert new Account();
} catch (DmlException e) {
    System.debug(e.getDmlMessage(0));
} finally {
    Database.rollback(sp);
}
~~~

**풀이** Execute Anonymous에서 실행합니다. 오류를 정상 성공으로 바꾸지 않고 원인을 기록합니다.

**기대 결과** 이름 필수에 관한 DML 오류 메시지. 정확한 문장은 조직 언어에 따라 다릅니다.

## 문제 097

~~~java
@IsTest
private class CRMPracticeTest {
    @IsTest
    static void normalizesEmail() {
        System.assertEquals('a@example.invalid', CRMPractice.normalizeEmail(' A@example.invalid '));
        System.assertEquals(null, CRMPractice.normalizeEmail(null));
        System.assertEquals(null, CRMPractice.normalizeEmail('   '));
    }
}
~~~

**풀이** @IsTest 메서드는 실제값과 기대값을 비교합니다. 테스트 기록은 끝나면 롤백됩니다.

**기대 결과** 테스트 메서드 normalizesEmail 통과가 기대됩니다.

## 문제 098

~~~java
    @IsTest
    static void checksTimeAndBoundary() {
        Datetime startAt = Datetime.newInstanceGmt(2026,12,7,9,0,0);
        System.assertEquals(20L, CRMPractice.elapsedMinutes(startAt,startAt.addMinutes(20)));
        System.assertEquals(null, CRMPractice.elapsedMinutes(startAt,startAt.addMinutes(-1)));
        System.assertEquals(null, CRMPractice.elapsedMinutes(null,startAt));
        System.assertEquals(false, CRMPractice.needsFollowup(90,90));
        System.assertEquals(true, CRMPractice.needsFollowup(91,90));
        System.assertEquals(false, CRMPractice.needsFollowup(null,90));
        System.assertEquals(0, CRMPractice.findLabCases(new Set<Id>()).size());
    }
~~~

**풀이** 정상 예제 하나에 더해 경계와 실패 입력을 확인합니다.

**기대 결과** checksTimeAndBoundary 통과가 기대됩니다.

## 문제 099

~~~java
    @IsTest
    static void createsOnceForManyCases() {
        Account dealer = new Account(Name='CRM100-Test');
        insert dealer;
        List<Case> casesToCreate = new List<Case>();
        for (Integer i=0;i<200;i++) {
            casesToCreate.add(new Case(Subject='CRM100-Test-'+i,AccountId=dealer.Id));
        }
        insert casesToCreate;
        Set<Id> caseIds = new Map<Id,Case>(casesToCreate).keySet();
        Test.startTest();
        Integer found = CRMPractice.findLabCases(new Set<Id>{dealer.Id}).size();
        Integer firstCount = CRMPractice.createFollowups(caseIds);
        Integer secondCount = CRMPractice.createFollowups(caseIds);
        Test.stopTest();
        System.assertEquals(200, found);
        System.assertEquals(200, firstCount);
        System.assertEquals(0, secondCount);
        System.assertEquals(200, [SELECT COUNT() FROM Task WHERE WhatId IN :caseIds AND Subject='CRM100 Follow-up']);
    }
~~~

**풀이** 테스트가 만든 데이터로 검증합니다. 기존 조직 자료에 의존하지 않습니다.

**기대 결과** 첫 생성 200, 두 번째 0, 실제 작업 200건입니다.

## 문제 100

~~~java
    @IsTest
    static void ignoresNonLabAndEmptyInput() {
        Case unrelated = new Case(Subject='Unrelated training case');
        insert unrelated;
        Test.startTest();
        System.assertEquals(0, CRMPractice.createFollowups(null));
        System.assertEquals(0, CRMPractice.createFollowups(new Set<Id>()));
        System.assertEquals(0, CRMPractice.createFollowups(new Set<Id>{unrelated.Id}));
        Test.stopTest();
        System.assertEquals(0,[SELECT COUNT() FROM Task WHERE WhatId=:unrelated.Id]);
    }
~~~

**풀이** 동시 실행, 권한 부족 사용자, 실제 기업 데이터는 추가 검증 범위로 명시합니다.

**기대 결과** 네 테스트 메서드 통과를 확인합니다. SQL 70번까지와 별도의 실제 조직 결과로 기록합니다.
