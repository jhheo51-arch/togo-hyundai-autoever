trigger TDBatchGuard on TD_Batch__c (before insert,before update,before delete) {
    TDReviewController.requireOperator();
    if(Trigger.isInsert) for(TD_Batch__c b:Trigger.new) b.Revision__c=0;
    if(Trigger.isUpdate) for(TD_Batch__c b:Trigger.new) {
        TD_Batch__c old=Trigger.oldMap.get(b.Id);
        // Linking the output Campaign does not change the reviewed reservation input.
        Boolean outputLinkOnly=b.Campaign__c!=old.Campaign__c && b.Complete__c==old.Complete__c && b.Demo__c==old.Demo__c && b.Scope__c==old.Scope__c && b.Target_Date__c==old.Target_Date__c && b.Fail_Next_Receive__c==old.Fail_Next_Receive__c;
        b.Revision__c=outputLinkOnly?old.Revision__c:old.Revision__c+1;
    }
    if(Trigger.isDelete) for(TD_Batch__c b:Trigger.old) b.addError('검사 이력 보존을 위해 실습 작업을 삭제할 수 없습니다.');
}
