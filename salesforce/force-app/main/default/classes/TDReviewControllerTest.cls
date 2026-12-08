@IsTest
private class TDReviewControllerTest {
    @TestSetup static void permissions() {
        PermissionSet operatorSet=[SELECT Id FROM PermissionSet WHERE Name='TD_Operator'];
        if([SELECT COUNT() FROM PermissionSetAssignment WHERE AssigneeId=:UserInfo.getUserId() AND PermissionSetId=:operatorSet.Id]==0)
            insert new PermissionSetAssignment(AssigneeId=UserInfo.getUserId(),PermissionSetId=operatorSet.Id);
        Profile profile=[SELECT Id FROM Profile WHERE Name='Minimum Access - Salesforce' LIMIT 1];
        User viewer=new User(Alias='tdview',Email='tdviewer@example.invalid',EmailEncodingKey='UTF-8',LastName='시승 조회 실습',LanguageLocaleKey='ko',LocaleSidKey='ko_KR',TimeZoneSidKey='Asia/Seoul',ProfileId=profile.Id,Username='tdviewer.'+UserInfo.getOrganizationId()+'.'+Datetime.now().getTime()+'@example.invalid');
        insert viewer;
        insert new PermissionSetAssignment(AssigneeId=viewer.Id,PermissionSetId=[SELECT Id FROM PermissionSet WHERE Name='TD_Viewer'].Id);
    }
    private static Map<String,Object> call(String action,Map<String,Object> args) {
        return (Map<String,Object>)JSON.deserializeUntyped(TDReviewController.command(action,JSON.serialize(args)));
    }
    private static Map<String,Object> create() { return call('createDemo',new Map<String,Object>()); }
    private static Id batchId(Map<String,Object> response) { return (Id)(String)((Map<String,Object>)response.get('batch')).get('Id'); }
    private static String reviewId(Map<String,Object> response) {return (String)((Map<String,Object>)response.get('latestReview')).get('Id');}
    private static Map<String,Object> fix(Id batch) {
        Map<String,Object> result=call('plan',new Map<String,Object>{'batchId'=>batch,'customer'=>'A'});
        Map<String,Object> plan=(Map<String,Object>)result.get('plan');
        return call('fix',new Map<String,Object>{'batchId'=>batch,'customer'=>'A','fingerprint'=>plan.get('fingerprint')});
    }
    @IsTest static void holdFixConfirmAndRetry() {
        System.runAs(new User(Id=UserInfo.getUserId())) {
        Map<String,Object> state=create();Id batch=batchId(state);
        System.assertEquals(false,state.get('canConfirm'));
        TD_Review__c first=[SELECT Id,Payload__c,Decision__c FROM TD_Review__c WHERE Batch__c=:batch LIMIT 1];
        System.assertEquals('보류',first.Decision__c);
        call('confirm',new Map<String,Object>{'batchId'=>batch,'reviewId'=>first.Id});
        System.assertEquals(0,[SELECT COUNT() FROM TD_Review__c WHERE Batch__c=:batch AND Kind__c='Confirmation']);
        state=fix(batch);System.assertEquals(false,state.get('canConfirm'));
        System.assertEquals(3,[SELECT COUNT() FROM TD_Reservation__c WHERE Batch__c=:batch AND Source__c='CRM']);
        System.assertEquals(2,[SELECT COUNT() FROM TD_Reservation__c WHERE Batch__c=:batch AND Source__c='CRM' AND Included__c=true]);
        TD_Reservation__c excluded=[SELECT Included__c,Exclusion_Reason__c FROM TD_Reservation__c WHERE Batch__c=:batch AND Source__c='CRM' AND Reservation_Key__c='R1'];
        System.assertEquals(false,excluded.Included__c);System.assertNotEquals(null,excluded.Exclusion_Reason__c);
        state=call('review',new Map<String,Object>{'batchId'=>batch});System.assertEquals(true,state.get('canConfirm'));
        Map<String,Object> request=new Map<String,Object>{'batchId'=>batch,'reviewId'=>reviewId(state)};
        call('confirm',request);call('confirm',request);
        System.assertEquals(1,[SELECT COUNT() FROM TD_Review__c WHERE Batch__c=:batch AND Kind__c='Confirmation']);
        TD_Batch__c linked=[SELECT Campaign__c FROM TD_Batch__c WHERE Id=:batch];
        System.assertNotEquals(null,linked.Campaign__c);
        System.assertEquals(1,[SELECT COUNT() FROM Campaign WHERE Id=:linked.Campaign__c AND IsActive=false]);
        System.assertEquals(2,[SELECT COUNT() FROM CampaignMember WHERE CampaignId=:linked.Campaign__c AND Status='검토 완료']);
        System.assertEquals(first.Payload__c,[SELECT Payload__c FROM TD_Review__c WHERE Id=:first.Id].Payload__c);
        System.assertEquals(5,((List<Object>)call('read',new Map<String,Object>{'batchId'=>batch}).get('history')).size());
        }
    }
    @IsTest static void directReservationWriteRejectsOldPass() {
        System.runAs(new User(Id=UserInfo.getUserId())) {
        Id batch=batchId(create());fix(batch);
        Map<String,Object> state=call('review',new Map<String,Object>{'batchId'=>batch});String passed=reviewId(state);
        TD_Reservation__c r=[SELECT Id,Scheduled__c FROM TD_Reservation__c WHERE Batch__c=:batch AND Source__c='CRM' AND Reservation_Key__c='R2'];
        Datetime original=r.Scheduled__c;r.Scheduled__c=original.addHours(1);update r;
        state=call('confirm',new Map<String,Object>{'batchId'=>batch,'reviewId'=>passed});
        System.assert(((String)state.get('message')).startsWith('서버 확정 거절'));
        System.assertEquals(0,[SELECT COUNT() FROM TD_Review__c WHERE Batch__c=:batch AND Kind__c='Confirmation']);
        System.assertEquals(null,[SELECT Campaign__c FROM TD_Batch__c WHERE Id=:batch].Campaign__c);
        System.assertEquals(1,[SELECT COUNT() FROM TD_Review__c WHERE Batch__c=:batch AND Kind__c='Rejected']);
        // ABA: even if a field changes back, the old validation must remain invalid.
        r.Scheduled__c=original;update r;
        state=call('confirm',new Map<String,Object>{'batchId'=>batch,'reviewId'=>passed});
        System.assertEquals(false,state.get('canConfirm'));
        state=call('review',new Map<String,Object>{'batchId'=>batch});
        call('confirm',new Map<String,Object>{'batchId'=>batch,'reviewId'=>reviewId(state)});
        System.assertEquals(1,[SELECT COUNT() FROM TD_Review__c WHERE Batch__c=:batch AND Kind__c='Confirmation']);
        }
    }
    @IsTest static void staleCorrectionAndPartialSourceBlocked() {
        System.runAs(new User(Id=UserInfo.getUserId())) {
        Id batch=batchId(create());
        Map<String,Object> plan=(Map<String,Object>)call('plan',new Map<String,Object>{'batchId'=>batch,'customer'=>'A'}).get('plan');
        call('change',new Map<String,Object>{'batchId'=>batch});
        Map<String,Object> result=call('fix',new Map<String,Object>{'batchId'=>batch,'customer'=>'A','fingerprint'=>plan.get('fingerprint')});
        System.assert(((String)result.get('message')).contains('거절'));
        update new TD_Batch__c(Id=batch,Complete__c=false);
        Boolean blocked=false;try{fix(batch);}catch(Exception ex){blocked=true;}System.assert(blocked);
        System.assertEquals(3,[SELECT COUNT() FROM TD_Reservation__c WHERE Batch__c=:batch AND Source__c='CRM' AND Included__c=true]);
        }
    }
    @IsTest static void historyCannotBeForgedOrEdited() {
        System.runAs(new User(Id=UserInfo.getUserId())) {
        Id batch=batchId(create());
        TD_Review__c h=[SELECT Id,Decision__c FROM TD_Review__c WHERE Batch__c=:batch LIMIT 1];
        h.Decision__c='통과';System.assertEquals(false,Database.update(h,false).isSuccess());
        System.assertEquals(false,Database.insert(new TD_Review__c(Batch__c=batch,Kind__c='Validation',Decision__c='통과'),false).isSuccess());
        System.assertEquals(false,Database.delete(h,false).isSuccess());
        System.assertEquals(false,Database.delete(new TD_Batch__c(Id=batch),false).isSuccess());
        }
    }
    @IsTest static void readOnlyCannotConfirmOrModify() {
        System.runAs(new User(Id=UserInfo.getUserId())) {
        Id batch=batchId(create());
        User viewer=[SELECT Id FROM User WHERE Alias='tdview' LIMIT 1];
        System.runAs(viewer) {
            Map<String,Object> state=call('read',new Map<String,Object>{'batchId'=>batch});
            System.assertEquals(false,state.get('canOperate'));
            for(String action:new List<String>{'confirm','fix','review','createDemo','change'}) {
                Boolean denied=false;try{call(action,new Map<String,Object>{'batchId'=>batch});}catch(Exception ex){denied=true;}
                System.assert(denied,action+' must require operator permission');
            }
        }
        }
    }
    @IsTest static void mismatchedReviewAndUnknownActionDenied() {
        System.runAs(new User(Id=UserInfo.getUserId())) {
        Id first=batchId(create());fix(first);
        String passed=reviewId(call('review',new Map<String,Object>{'batchId'=>first}));
        Id second=batchId(create());
        call('confirm',new Map<String,Object>{'batchId'=>second,'reviewId'=>passed});
        System.assertEquals(0,[SELECT COUNT() FROM TD_Review__c WHERE Kind__c='Confirmation']);
        Boolean blocked=false;try{call('deleteEverything',new Map<String,Object>());}catch(Exception ex){blocked=true;}System.assert(blocked);
        }
    }
    @IsTest static void unrelatedCampaignCannotReceiveConfirmedContacts() {
        System.runAs(new User(Id=UserInfo.getUserId())) {
            Id batch=batchId(create());fix(batch);
            Map<String,Object> state=call('review',new Map<String,Object>{'batchId'=>batch});
            Campaign unrelated=new Campaign(Name='다른 작업의 캠페인',IsActive=false);
            insert unrelated;
            update new TD_Batch__c(Id=batch,Campaign__c=unrelated.Id);
            Boolean denied=false;
            try {call('confirm',new Map<String,Object>{'batchId'=>batch,'reviewId'=>reviewId(state)});} catch(Exception ex) {denied=true;}
            System.assert(denied);
            System.assertEquals(0,[SELECT COUNT() FROM CampaignMember WHERE CampaignId=:unrelated.Id]);
            System.assertEquals(0,[SELECT COUNT() FROM TD_Review__c WHERE Batch__c=:batch AND Kind__c='Confirmation']);
        }
    }
}
