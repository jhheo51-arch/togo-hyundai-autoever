// 본인 교육용 Developer Edition의 Execute Anonymous에서 한 번 실행합니다.
// 준비 자료 생성이며 풀이 정답이 아닙니다. 기존 자료가 있으면 중단합니다.
if ([SELECT COUNT() FROM Account WHERE Name LIKE 'STUDY-R08-%'] > 0) {
    throw new IllegalArgumentException('STUDY-R08 자료가 이미 있습니다. 먼저 조회하고 준비 기록을 확인하세요.');
}
insert new List<Account>{
    new Account(Name='STUDY-R08-Kite',BillingCountry='JP'),
    new Account(Name='STUDY-R08-Moon',BillingCountry='KR'),
    new Account(Name='STUDY-R08-River',BillingCountry='JP')
};
System.debug('STUDY-R08 준비 3건. Query Editor에서 범위와 값을 확인하세요.');