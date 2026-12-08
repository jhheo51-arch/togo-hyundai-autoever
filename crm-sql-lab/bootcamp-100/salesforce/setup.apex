// 교육용 Developer Edition의 Execute Anonymous에서 한 번 실행합니다.
// 이 접두어를 가진 자료가 이미 있으면 재실행을 중단합니다.
Integer existing = [SELECT COUNT() FROM Account WHERE Name LIKE 'CRM100-%'];
System.assertEquals(0, existing, 'CRM100 자료가 이미 있습니다. 기존 데이터를 확인하세요.');
List<Account> dealers = new List<Account>{
    new Account(Name='CRM100-JP', BillingCountry='Japan'),
    new Account(Name='CRM100-ID', BillingCountry='Indonesia'),
    new Account(Name='CRM100-KR', BillingCountry='Korea')
};
insert dealers;
List<Contact> people = new List<Contact>{
    new Contact(LastName='CRM100-A', AccountId=dealers[0].Id, Email='a@example.invalid'),
    new Contact(LastName='CRM100-B', AccountId=dealers[0].Id),
    new Contact(LastName='CRM100-C', AccountId=dealers[1].Id, Email='c@example.invalid'),
    new Contact(LastName='CRM100-D', AccountId=dealers[2].Id, Email='d@example.invalid')
};
insert people;
insert new List<Case>{
    new Case(Subject='CRM100-001', AccountId=dealers[0].Id, ContactId=people[0].Id),
    new Case(Subject='CRM100-002', AccountId=dealers[0].Id, ContactId=people[1].Id),
    new Case(Subject='CRM100-003', AccountId=dealers[1].Id, ContactId=people[2].Id)
};
System.debug('가상 Account 3개, Contact 4개, Case 3개 생성 완료');
