@IsTest
private class CRMPracticeTest {
    @IsTest
    static void normalizesEmail() {
        System.assertEquals('a@example.invalid', CRMPractice.normalizeEmail(' A@example.invalid '));
        System.assertEquals(null, CRMPractice.normalizeEmail(null));
        System.assertEquals(null, CRMPractice.normalizeEmail('   '));
    }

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
}
