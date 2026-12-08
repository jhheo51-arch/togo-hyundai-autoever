@IsTest
private class MCReviewControllerTest {
    @TestSetup static void permissions(){
        Id perm=[SELECT Id FROM PermissionSet WHERE Name='MC_Operator'].Id;
        if([SELECT COUNT() FROM PermissionSetAssignment WHERE AssigneeId=:UserInfo.getUserId() AND PermissionSetId=:perm]==0)insert new PermissionSetAssignment(AssigneeId=UserInfo.getUserId(),PermissionSetId=perm);
        User viewer=new User(Alias='mcview',Email='mcviewer@example.invalid',EmailEncodingKey='UTF-8',LastName='MC 조회 실습',LanguageLocaleKey='ko',LocaleSidKey='ko_KR',TimeZoneSidKey='Asia/Seoul',ProfileId=[SELECT Id FROM Profile WHERE Name='Minimum Access - Salesforce' LIMIT 1].Id,Username='mcviewer.'+UserInfo.getOrganizationId()+'.'+Datetime.now().getTime()+'@example.invalid');
        insert viewer;insert new PermissionSetAssignment(AssigneeId=viewer.Id,PermissionSetId=[SELECT Id FROM PermissionSet WHERE Name='MC_Viewer'].Id);
    }
    private static Map<String,Object> call(String action,Map<String,Object> p){return (Map<String,Object>)JSON.deserializeUntyped(MCReviewController.command(action,JSON.serialize(p)));}
    private static Map<String,Object> create(String scenario){return call('createDemo',new Map<String,Object>{'scenario'=>scenario});}
    private static String id(Map<String,Object> d){return (String)d.get('runId');}
    private static String review(Map<String,Object> d){return (String)((Map<String,Object>)d.get('latestReview')).get('Id');}
    private static String hash(Map<String,Object> d){return (String)((Map<String,Object>)d.get('evaluation')).get('fingerprint');}
    private static String verdict(Map<String,Object> d){return (String)((Map<String,Object>)d.get('evaluation')).get('verdict');}
    private static Map<String,Object> act(String action,Map<String,Object> d){return call(action,new Map<String,Object>{'runId'=>id(d),'key'=>'S-101','fingerprint'=>hash(d),'reviewId'=>review(d)});}
    @IsTest static void versionOnlyThenSyncThenBodyAndApproval(){System.runAs(new User(Id=UserInfo.getUserId())){
        Map<String,Object> d=create('stale');String runId=id(d);MC_Audit__c first=[SELECT Id,Payload__c FROM MC_Audit__c WHERE Run__c=:runId LIMIT 1];
        Test.startTest();
        System.assertEquals('발송 보류',verdict(d));d=act('metadata',d);d=act('review',d);System.assertEquals('발송 보류',verdict(d));
        d=act('sync',d);d=act('review',d);System.assertEquals('발송 보류',verdict(d),'Updating MC input cannot repair stale body');
        d=act('generate',d);System.assertEquals(false,d.get('canApprove'));
        d=act('review',d);System.assertEquals(true,d.get('canApprove'));
        d=act('approve',d);d=act('approve',d);d=act('review',d);d=act('approve',d);
        System.assertEquals(1,[SELECT COUNT() FROM MC_Audit__c WHERE Run__c=:runId AND Kind__c='Approval']);
        System.assertEquals(first.Payload__c,[SELECT Payload__c FROM MC_Audit__c WHERE Id=:first.Id].Payload__c);
        Test.stopTest();
    }}
    @IsTest static void directConsentChangeBlocksAndEmptyIsNotPass(){System.runAs(new User(Id=UserInfo.getUserId())){
        Map<String,Object> d=create('healthy');String runId=id(d);String old=review(d);
        MC_Customer__c c=[SELECT Id,Consent__c FROM MC_Customer__c WHERE Run__c=:runId AND Subscriber_Key__c='S-101'];c.Consent__c=false;update c;
        d=call('approve',new Map<String,Object>{'runId'=>runId,'reviewId'=>old});System.assert(((String)d.get('message')).startsWith('서버 승인 거절'));
        System.assertEquals(0,[SELECT COUNT() FROM MC_Audit__c WHERE Run__c=:runId AND Kind__c='Approval']);
        d=act('repair',d);d=act('review',d);System.assertEquals('대상 없음',verdict(d));System.assertEquals(false,d.get('canApprove'));
        System.assertEquals(1,[SELECT COUNT() FROM MC_Audit__c WHERE Run__c=:runId AND Kind__c='Rejected']);
    }}
    @IsTest static void directQuoteUpdateBlocksEvenAfterChangingBack(){System.runAs(new User(Id=UserInfo.getUserId())){
        Map<String,Object> d=create('healthy');String runId=id(d),old=review(d);
        MC_Quote__c q=[SELECT Id,Options__c FROM MC_Quote__c WHERE Customer__r.Run__c=:runId AND Version__c=3];q.Options__c='프리미엄 오디오';update q;
        d=call('approve',new Map<String,Object>{'runId'=>runId,'reviewId'=>old});System.assertEquals(false,d.get('canApprove'));
        q.Options__c='파노라마 루프';update q;
        d=call('approve',new Map<String,Object>{'runId'=>runId,'reviewId'=>old});System.assertEquals(false,d.get('canApprove'));
        System.assertEquals(0,[SELECT COUNT() FROM MC_Audit__c WHERE Run__c=:runId AND Kind__c='Approval']);
        d=act('review',d);System.assertEquals(true,d.get('canApprove'));
    }}
    @IsTest static void newQuoteAndStaleMutation(){System.runAs(new User(Id=UserInfo.getUserId())){
        Map<String,Object> d=create('healthy'),old=d;d=act('newQuote',d);
        Map<String,Object> rejected=act('sync',old);System.assert(((String)rejected.get('message')).startsWith('수정 거절'));
        d=act('metadata',d);d=act('review',d);System.assertEquals('발송 보류',verdict(d));
        d=act('sync',d);d=act('generate',d);d=act('review',d);System.assertEquals(true,d.get('canApprove'));
    }}
    @IsTest static void unknownAndDuplicateBlocked(){System.runAs(new User(Id=UserInfo.getUserId())){
        for(String scenario:new List<String>{'unknown','duplicate'}){
            Map<String,Object> d=create(scenario);String runId=id(d);System.assertEquals('발송 보류',verdict(d));act('approve',d);
            System.assertEquals(0,[SELECT COUNT() FROM MC_Audit__c WHERE Run__c=:runId AND Kind__c='Approval']);
        }
    }}
    @IsTest static void subjectMissingAndExtractionBlocked(){System.runAs(new User(Id=UserInfo.getUserId())){
        for(String scenario:new List<String>{'subject','missing','extraction'}){
            Map<String,Object> d=create(scenario);System.assertEquals(false,d.get('canApprove'));
            System.assertNotEquals('검증 통과',verdict(d));
        }
    }}
    @IsTest static void restoreAndDuplicateLatestQuote(){System.runAs(new User(Id=UserInfo.getUserId())){
        Map<String,Object> d=create('healthy');d=act('withdraw',d);d=act('restore',d);System.assertEquals(false,d.get('canApprove'));
        String runId=id(d);MC_Quote__c q=[SELECT Customer__c,Quote_Key__c,Model__c,Options__c,Version__c FROM MC_Quote__c WHERE Customer__r.Run__c=:runId AND Version__c=3];
        insert q.clone(false,true,false,false);d=act('review',d);System.assertEquals('검증 불가',verdict(d));
    }}
    @IsTest static void readOnlyAndAuditIntegrity(){System.runAs(new User(Id=UserInfo.getUserId())){
        Map<String,Object> d=create('healthy');String runId=id(d);MC_Audit__c h=[SELECT Id,Decision__c FROM MC_Audit__c WHERE Run__c=:runId LIMIT 1];
        h.Decision__c='승인';System.assertEquals(false,Database.update(h,false).isSuccess());System.assertEquals(false,Database.delete(h,false).isSuccess());
        System.assertEquals(false,Database.insert(new MC_Audit__c(Run__c=runId,Kind__c='Validation',Decision__c='검증 통과'),false).isSuccess());
        User viewer=[SELECT Id FROM User WHERE Alias='mcview' LIMIT 1];
        System.runAs(viewer){
            System.assertEquals(false,act('read',d).get('canOperate'));
            for(String action:new List<String>{'approve','sync','newQuote','withdraw','createDemo'}){Boolean blocked=false;try{act(action,d);}catch(Exception ex){blocked=true;}System.assert(blocked);}
        }
    }}
    @IsTest static void otherRunReviewCannotApprove(){System.runAs(new User(Id=UserInfo.getUserId())){
        Map<String,Object> first=create('healthy'),second=create('healthy');
        call('approve',new Map<String,Object>{'runId'=>id(second),'reviewId'=>review(first)});
        System.assertEquals(0,[SELECT COUNT() FROM MC_Audit__c WHERE Kind__c='Approval']);
    }}
    @IsTest static void subscriberAndContentMustMatchCaseExactly(){System.runAs(new User(Id=UserInfo.getUserId())){
        Map<String,Object> d=create('healthy');String runId=id(d);
        MC_Run__c run=[SELECT Id,Mock__c,Subject__c FROM MC_Run__c WHERE Id=:runId];
        MCReviewController.Mock mock=(MCReviewController.Mock)JSON.deserialize(run.Mock__c,MCReviewController.Mock.class);
        mock.targets[0].key='s-101';run.Mock__c=JSON.serialize(mock);update run;
        d=act('review',d);System.assertEquals('발송 보류',verdict(d),'Subscriber keys must not be case-folded');
        mock.targets[0].key='S-101';run.Subject__c='TEST Subject';mock.emails.get('S-101').subject='test subject';run.Mock__c=JSON.serialize(mock);update run;
        d=act('review',d);System.assertEquals('발송 보류',verdict(d),'Rendered subject must exactly match');
    }}
}
