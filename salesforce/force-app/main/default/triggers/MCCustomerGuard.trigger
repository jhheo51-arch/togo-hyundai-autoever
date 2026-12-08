trigger MCCustomerGuard on MC_Customer__c(before insert,before update,before delete,after undelete){
    Set<Id> ids=new Set<Id>();
    if(Trigger.new!=null)for(MC_Customer__c c:Trigger.new)ids.add(c.Run__c);
    if(Trigger.old!=null)for(MC_Customer__c c:Trigger.old)ids.add(c.Run__c);
    MCReviewController.touchRuns(ids);
    if(Trigger.isDelete)for(MC_Customer__c c:Trigger.old)c.addError('CRM 실습 원본을 삭제할 수 없습니다.');
}
