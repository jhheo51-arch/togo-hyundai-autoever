trigger MCRunGuard on MC_Run__c(before insert,before update,before delete){
    MCReviewController.requireOperator();
    if(Trigger.isInsert)for(MC_Run__c r:Trigger.new)r.Revision__c=0;
    if(Trigger.isUpdate)for(MC_Run__c r:Trigger.new)r.Revision__c=Trigger.oldMap.get(r.Id).Revision__c+1;
    if(Trigger.isDelete)for(MC_Run__c r:Trigger.old)r.addError('검수 이력 보존을 위해 작업을 삭제할 수 없습니다.');
}
