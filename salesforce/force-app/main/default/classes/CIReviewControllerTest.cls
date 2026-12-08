@IsTest private class CIReviewControllerTest {
    @TestSetup static void permissions(){
        Id perm=[SELECT Id FROM PermissionSet WHERE Name='CI_Operator'].Id;
        if([SELECT COUNT() FROM PermissionSetAssignment WHERE AssigneeId=:UserInfo.getUserId() AND PermissionSetId=:perm]==0)insert new PermissionSetAssignment(AssigneeId=UserInfo.getUserId(),PermissionSetId=perm);
        User u=new User(Alias='ciview',Email='ciview@example.invalid',EmailEncodingKey='UTF-8',LastName='CI 조회 실습',LanguageLocaleKey='ko',LocaleSidKey='ko_KR',TimeZoneSidKey='Asia/Seoul',ProfileId=[SELECT Id FROM Profile WHERE Name='Minimum Access - Salesforce' LIMIT 1].Id,Username='ciview.'+UserInfo.getOrganizationId()+'.'+Datetime.now().getTime()+'@example.invalid');insert u;
        insert new PermissionSetAssignment(AssigneeId=u.Id,PermissionSetId=[SELECT Id FROM PermissionSet WHERE Name='CI_Viewer'].Id);
    }
    private static Map<String,Object> call(String action,Map<String,Object> p){return (Map<String,Object>)JSON.deserializeUntyped(CIReviewController.command(action,JSON.serialize(p)));}
    private static Map<String,Object> create(String scenario){return call('createDemo',new Map<String,Object>{'scenario'=>scenario});}
    private static Map<String,Object> obj(Map<String,Object> d,String key){return (Map<String,Object>)d.get(key);}
    private static String id(Map<String,Object> d){return (String)obj(obj(d,'state'),'run').get('Id');}
    private static String verdict(Map<String,Object> d){return (String)obj(d,'evaluation').get('verdict');}
    private static Map<String,Object> act(String action,Map<String,Object> d){return call(action,new Map<String,Object>{'runId'=>id(d),'fingerprint'=>obj(d,'evaluation').get('fingerprint'),'reviewId'=>obj(d,'review').get('Id')});}
    @IsTest static void regressionFixedAndImmutableFirstHold(){System.runAs(new User(Id=UserInfo.getUserId())){
        Map<String,Object> d=create('release_regression');String runId=id(d);CI_Audit__c first=[SELECT Id,Payload__c FROM CI_Audit__c WHERE Run__c=:runId LIMIT 1];
        System.assertEquals('배포 보류',verdict(d));Test.startTest();d=act('plan',d);System.assertEquals(1,((List<Object>)d.get('preview')).size());d=act('apply',d);System.assertEquals(false,d.get('current'));
        d=act('save',d);System.assertEquals(1,[SELECT COUNT() FROM CI_Audit__c WHERE Run__c=:runId AND Kind__c='Rejected']);
        d=act('review',d);System.assertEquals('기술 검증 통과',verdict(d));System.assertEquals(true,d.get('current'));act('save',d);act('save',d);Test.stopTest();
        System.assertEquals(1,[SELECT COUNT() FROM CI_Audit__c WHERE Run__c=:runId AND Kind__c='Report']);System.assertEquals(first.Payload__c,[SELECT Payload__c FROM CI_Audit__c WHERE Id=:first.Id].Payload__c);
        System.assertEquals(3,[SELECT COUNT() FROM CI_Row__c WHERE Run__c=:runId AND Source__c='Input' AND Active__c=true]);
        System.assertEquals(2,[SELECT COUNT() FROM CI_Row__c WHERE Run__c=:runId AND Source__c='Candidate' AND Active__c=true]);
    }}
    @IsTest static void japanUnexpected(){System.runAs(new User(Id=UserInfo.getUserId())){Map<String,Object>d=create('jp_unexpected');System.assertEquals('배포 보류',verdict(d));d=act('apply',d);d=act('review',d);System.assertEquals('기술 검증 통과',verdict(d));}}
    @IsTest static void equalButWrong(){System.runAs(new User(Id=UserInfo.getUserId())){Map<String,Object>d=create('both_wrong');System.assertEquals('배포 보류',verdict(d));System.assertEquals(0,((List<Object>)obj(d,'evaluation').get('changes')).size());d=act('apply',d);d=act('review',d);System.assertEquals('기술 검증 통과',verdict(d));}}
    @IsTest static void differentInput(){System.runAs(new User(Id=UserInfo.getUserId())){Map<String,Object>d=create('input_mismatch');System.assertEquals(false,obj(d,'evaluation').get('comparable'));d=act('apply',d);d=act('review',d);System.assertEquals('기술 검증 통과',verdict(d));}}
    @IsTest static void directChangeInvalidatesAndStalePlanRejects(){System.runAs(new User(Id=UserInfo.getUserId())){
        Map<String,Object>d=create('release_ok');String runId=id(d);CI_Row__c r=[SELECT Id,Scheduled__c FROM CI_Row__c WHERE Run__c=:runId AND Source__c='Candidate' AND Market__c='ID'];Datetime original=r.Scheduled__c;r.Scheduled__c=r.Scheduled__c.addHours(1);update r;
        Map<String,Object> rejected=act('save',d);System.assertEquals('배포 보류',verdict(rejected));System.assert(((String)rejected.get('message')).startsWith('서버 확정 거절'));act('apply',d);
        r.Scheduled__c=original;update r;act('save',d);System.assertEquals(0,[SELECT COUNT() FROM CI_Audit__c WHERE Run__c=:runId AND Kind__c='Report']);System.assertEquals(3,[SELECT COUNT() FROM CI_Audit__c WHERE Run__c=:runId AND Kind__c='Rejected']);
    }}
    @IsTest static void duplicateIncompleteAndIndependent(){System.runAs(new User(Id=UserInfo.getUserId())){
        Map<String,Object>d=create('release_ok');String runId=id(d);CI_Row__c r=[SELECT Run__c,Source__c,Market__c,Dealer__c,Customer_Key__c,Reservation_Key__c,Scheduled__c,Active__c FROM CI_Row__c WHERE Run__c=:runId AND Source__c='Dealer' AND Market__c='ID'];r=r.clone(false,true,false,false);r.Storage_Key__c='duplicate-demo';insert r;d=act('review',d);System.assertEquals('배포 보류',verdict(d));
        update new CI_Run__c(Id=runId,Complete__c=false);d=act('review',d);System.assertEquals('배포 보류',verdict(d));
    }}
    @IsTest static void contractEvidenceAndHistoryProtected(){System.runAs(new User(Id=UserInfo.getUserId())){
        Map<String,Object>d=create('release_ok');String runId=id(d);Database.SaveResult r=Database.update(new CI_Run__c(Id=runId,Plan__c='[]'),false);System.assertEquals(false,r.isSuccess());
        r=Database.update(new CI_Run__c(Id=runId,Candidate_Output_Hash__c='forged'),false);System.assertEquals(false,r.isSuccess());
        CI_Audit__c a=[SELECT Id,Decision__c FROM CI_Audit__c WHERE Run__c=:runId LIMIT 1];a.Decision__c='변조';System.assertEquals(false,Database.update(a,false).isSuccess());System.assertEquals(false,Database.delete(a,false).isSuccess());
        System.assertEquals(false,Database.insert(new CI_Audit__c(Run__c=runId,Decision__c='위조'),false).isSuccess());
        System.assertEquals(false,Database.delete(new CI_Run__c(Id=runId),false).isSuccess());
    }}
    @IsTest static void viewerAndOtherRunCannotFinalize(){System.runAs(new User(Id=UserInfo.getUserId())){
        Map<String,Object>a=create('release_ok'),b=create('release_ok');String runId=id(a);call('save',new Map<String,Object>{'runId'=>runId,'reviewId'=>obj(b,'review').get('Id')});System.assertEquals(0,[SELECT COUNT() FROM CI_Audit__c WHERE Run__c=:runId AND Kind__c='Report']);
        User viewer=[SELECT Id FROM User WHERE Alias='ciview' LIMIT 1];System.runAs(viewer){Map<String,Object>d=call('read',new Map<String,Object>{'runId'=>runId});System.assertEquals(false,d.get('canOperate'));Boolean denied=false;try{act('review',d);}catch(Exception ex){denied=true;}System.assert(denied);}
    }}
    @IsTest static void demoMutation(){System.runAs(new User(Id=UserInfo.getUserId())){Map<String,Object>d=create('release_ok');d=act('tamper',d);System.assertEquals(false,d.get('current'));System.assertEquals('배포 보류',verdict(d));d=act('apply',d);d=act('review',d);System.assertEquals('기술 검증 통과',verdict(d));}}
}
