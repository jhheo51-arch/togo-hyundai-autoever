@IsTest private class TDInboundServiceTest {
    @TestSetup static void setup(){
        Id p=[SELECT Id FROM PermissionSet WHERE Name='TD_Operator'].Id;if([SELECT COUNT() FROM PermissionSetAssignment WHERE AssigneeId=:UserInfo.getUserId() AND PermissionSetId=:p]==0)insert new PermissionSetAssignment(AssigneeId=UserInfo.getUserId(),PermissionSetId=p);
        Id receive=[SELECT Id FROM PermissionSet WHERE Name='TD_Receiver'].Id;if([SELECT COUNT() FROM PermissionSetAssignment WHERE AssigneeId=:UserInfo.getUserId() AND PermissionSetId=:receive]==0)insert new PermissionSetAssignment(AssigneeId=UserInfo.getUserId(),PermissionSetId=receive);
        User viewer=new User(Alias='tdinview',Email='inbound@example.invalid',EmailEncodingKey='UTF-8',LastName='수신 조회 실습',LanguageLocaleKey='ko',LocaleSidKey='ko_KR',TimeZoneSidKey='Asia/Seoul',ProfileId=[SELECT Id FROM Profile WHERE Name='Minimum Access - Salesforce' LIMIT 1].Id,Username='tdin.'+UserInfo.getOrganizationId()+'.'+Datetime.now().getTime()+'@example.invalid');insert viewer;insert new PermissionSetAssignment(AssigneeId=viewer.Id,PermissionSetId=[SELECT Id FROM PermissionSet WHERE Name='TD_Viewer'].Id);
    }
    private static Map<String,Object> call(String action,Id batch,Map<String,Object> args){args.put('batchId',batch);return (Map<String,Object>)JSON.deserializeUntyped(TDReviewController.command(action,JSON.serialize(args)));}
    private static Id create(){Map<String,Object> d=call('createDemo',null,new Map<String,Object>());return (Id)(String)((Map<String,Object>)d.get('batch')).get('Id');}
    private static TDInboundService.Event event(Id b,String id,Integer version){TDInboundService.Event e=new TDInboundService.Event();e.batchId=b;e.eventId=id;e.version=version;e.sourceSystem='DEALER_DEMO_J01';e.reservationKey='R2';e.customerKey='A';e.scheduled=Datetime.newInstanceGmt(2026,12,8,6,0,0);e.status='Confirmed';return e;}
    private static TDInboundService.Result send(TDInboundService.Event e){return TDInboundService.accept(JSON.serialize(e));}
    private static Map<String,Object> fix(Id b,String customer){Map<String,Object> d=call('plan',b,new Map<String,Object>{'customer'=>customer});Map<String,Object> p=(Map<String,Object>)d.get('plan');return call('fix',b,new Map<String,Object>{'customer'=>customer,'fingerprint'=>p.get('fingerprint')});}
    @IsTest static void failedNewContactAndReservationRollbackThenRetry(){System.runAs(new User(Id=UserInfo.getUserId())){
        Id b=create();TDInboundService.Event e=event(b,'FAIL-1',1);e.customerKey='D';e.reservationKey='R5';update new TD_Batch__c(Id=b,Fail_Next_Receive__c=true);Test.startTest();
        System.assertEquals(503,send(e).httpStatus);System.assertEquals(0,[SELECT COUNT() FROM Contact WHERE TD_Customer_Key__c='TD-DEMO:JP/J01:D']);System.assertEquals(0,[SELECT COUNT() FROM TD_Reservation__c WHERE Batch__c=:b AND Reservation_Key__c='R5']);
        System.assertEquals(false,((Map<String,Object>)call('read',b,new Map<String,Object>()).get('evaluation')).get('sourceValid'));
        System.assertEquals('Applied',send(e).outcome);System.assertEquals('Duplicate',send(e).outcome);Test.stopTest();
        System.assertEquals(1,[SELECT COUNT() FROM Contact WHERE TD_Customer_Key__c='TD-DEMO:JP/J01:D']);System.assertEquals(1,[SELECT COUNT() FROM TD_Reservation__c WHERE Batch__c=:b AND Reservation_Key__c='R5']);
        TD_Inbound__c receipt=[SELECT Attempts__c,First_Error__c,Status__c FROM TD_Inbound__c WHERE Batch__c=:b];System.assertEquals(3,receipt.Attempts__c);System.assertNotEquals(null,receipt.First_Error__c);System.assertEquals('Applied',receipt.Status__c);
    }}
    @IsTest static void changedReservationBlocksOldConfirmationAndDuplicateKeepsFreshPass(){System.runAs(new User(Id=UserInfo.getUserId())){
        Id b=create();fix(b,'A');Map<String,Object> d=call('review',b,new Map<String,Object>());String old=(String)((Map<String,Object>)d.get('latestReview')).get('Id');Test.startTest();
        TDInboundService.Event e=event(b,'CHANGE-2',2);System.assertEquals('Applied',send(e).outcome);d=call('confirm',b,new Map<String,Object>{'reviewId'=>old});System.assert(((String)d.get('message')).startsWith('서버 확정 거절'));
        fix(b,'A');d=call('review',b,new Map<String,Object>());String fresh=(String)((Map<String,Object>)d.get('latestReview')).get('Id');Decimal revision=[SELECT Revision__c FROM TD_Batch__c WHERE Id=:b].Revision__c;
        System.assertEquals('Duplicate',send(e).outcome);System.assertEquals(revision,[SELECT Revision__c FROM TD_Batch__c WHERE Id=:b].Revision__c);d=call('confirm',b,new Map<String,Object>{'reviewId'=>fresh});System.assertNotEquals(null,d.get('currentConfirmationId'));Test.stopTest();
        System.assertEquals(1,[SELECT COUNT() FROM TD_Reservation__c WHERE Batch__c=:b AND Source__c='Dealer' AND Reservation_Key__c='R2']);
    }}
    @IsTest static void duplicateKeysConflictAndStaleVersions(){System.runAs(new User(Id=UserInfo.getUserId())){
        Id b=create();TDInboundService.Event e=event(b,'LATEST',3);Test.startTest();System.assertEquals('Applied',send(e).outcome);
        e.scheduled=e.scheduled.addHours(1);System.assertEquals(409,send(e).httpStatus);
        e.eventId='SAME-VERSION';System.assertEquals(409,send(e).httpStatus);e.eventId='OLD';e.version=2;System.assertEquals('Ignored',send(e).outcome);
        e.eventId='SAME-CONTENT';e.version=3;e.scheduled=e.scheduled.addHours(-1);System.assertEquals('Ignored',send(e).outcome);Test.stopTest();
        TD_Reservation__c r=[SELECT Source_Version__c,Scheduled__c FROM TD_Reservation__c WHERE Batch__c=:b AND Source__c='Dealer' AND Reservation_Key__c='R2'];System.assertEquals(3,r.Source_Version__c);System.assertEquals(e.scheduled,r.Scheduled__c);
    }}
    @IsTest static void cancelAndLateConfirmationDoNotResurrect(){System.runAs(new User(Id=UserInfo.getUserId())){
        Id b=create();TDInboundService.Event e=event(b,'CANCEL',2);e.status='Cancelled';System.assertEquals('Applied',send(e).outcome);e.status='Confirmed';e.eventId='LATE';e.version=1;System.assertEquals('Ignored',send(e).outcome);System.assertEquals(false,[SELECT Included__c FROM TD_Reservation__c WHERE Batch__c=:b AND Source__c='Dealer' AND Reservation_Key__c='R2'].Included__c);
    }}
    @IsTest static void standardContactReusedAcrossBatchesAndMissingLinkHeld(){System.runAs(new User(Id=UserInfo.getUserId())){
        Id first=create(),second=create();System.assertEquals(2,[SELECT COUNT() FROM Contact WHERE TD_Demo__c=true]);System.assertEquals(0,[SELECT COUNT() FROM TD_Reservation__c WHERE Batch__c IN :new Set<Id>{first,second} AND Contact__c=null]);
        TD_Reservation__c r=[SELECT Id,Contact__c FROM TD_Reservation__c WHERE Batch__c=:first LIMIT 1];r.Contact__c=null;update r;Test.startTest();Map<String,Object>d=call('review',first,new Map<String,Object>());System.assertEquals(false,((Map<String,Object>)d.get('evaluation')).get('sourceValid'));call('linkContacts',first,new Map<String,Object>());System.assertNotEquals(null,[SELECT Contact__c FROM TD_Reservation__c WHERE Id=:r.Id].Contact__c);Test.stopTest();
    }}
    @IsTest static void invalidPayloadScopeAndViewerDenied(){System.runAs(new User(Id=UserInfo.getUserId())){
        Id b=create();TDInboundService.Event e=event(b,'INVALID',2);e.scheduled=e.scheduled.addDays(1);System.assertEquals(400,send(e).httpStatus);e=event(b,'OWNERSHIP',2);e.customerKey='C';System.assertEquals(409,send(e).httpStatus);
        System.assertEquals(400,TDInboundService.accept('{"unexpected":true}').httpStatus);e=event(b,'FORBIDDEN',2);update new TD_Batch__c(Id=b,Demo__c=false);System.assertEquals(403,send(e).httpStatus);
        User viewer=[SELECT Id FROM User WHERE Alias='tdinview' LIMIT 1];System.runAs(viewer){System.assertEquals(403,send(e).httpStatus);}
    }}
    @IsTest static void operatorRetriesStoredFailedInput(){System.runAs(new User(Id=UserInfo.getUserId())){
        Id b=create();TDInboundService.Event e=event(b,'REPROCESS',2);update new TD_Batch__c(Id=b,Fail_Next_Receive__c=true);Test.startTest();
        TDInboundService.Result failed=send(e);System.assertEquals(503,failed.httpStatus);Map<String,Object> d=call('retryInbound',b,new Map<String,Object>{'receiptId'=>failed.receiptId});System.assertEquals(true,d.get('canReceive'));System.assertEquals('Applied',[SELECT Status__c FROM TD_Inbound__c WHERE Id=:failed.receiptId].Status__c);
        Boolean blocked=false;try{call('retryInbound',b,new Map<String,Object>{'receiptId'=>failed.receiptId});}catch(Exception ex){blocked=true;}System.assert(blocked);Test.stopTest();
    }}
    @IsTest static void receiptCannotBeForgedAndHttpHandler(){System.runAs(new User(Id=UserInfo.getUserId())){
        Id b=create();RestContext.request=new RestRequest();RestContext.response=new RestResponse();RestContext.request.requestBody=Blob.valueOf(JSON.serialize(event(b,'HTTP-1',2)));TDInboundService.receive();System.assertEquals(200,RestContext.response.statusCode);
        TD_Inbound__c r=[SELECT Id,Attempts__c FROM TD_Inbound__c WHERE Batch__c=:b];r.Attempts__c=100;System.assertEquals(false,Database.update(r,false).isSuccess());System.assertEquals(false,Database.delete(r,false).isSuccess());
        RestContext.request.requestBody=null;TDInboundService.receive();System.assertEquals(400,RestContext.response.statusCode);
    }}
}
