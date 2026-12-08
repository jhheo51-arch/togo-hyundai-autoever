trigger TDBatchGuard on TD_Batch__c (before insert,before update,before delete) {
    TDReviewController.requireOperator();
    if(Trigger.isInsert) for(TD_Batch__c b:Trigger.new) b.Revision__c=0;
    if(Trigger.isUpdate) for(TD_Batch__c b:Trigger.new) b.Revision__c=Trigger.oldMap.get(b.Id).Revision__c+1;
    if(Trigger.isDelete) for(TD_Batch__c b:Trigger.old) b.addError('검사 이력 보존을 위해 실습 작업을 삭제할 수 없습니다.');
}
