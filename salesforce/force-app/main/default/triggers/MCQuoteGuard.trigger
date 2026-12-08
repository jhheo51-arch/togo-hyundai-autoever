trigger MCQuoteGuard on MC_Quote__c(before insert,before update,before delete,after undelete){
    Set<Id> customers=new Set<Id>(),runs=new Set<Id>();
    if(Trigger.new!=null)for(MC_Quote__c q:Trigger.new)customers.add(q.Customer__c);
    if(Trigger.old!=null)for(MC_Quote__c q:Trigger.old)customers.add(q.Customer__c);
    for(MC_Customer__c c:[SELECT Run__c FROM MC_Customer__c WHERE Id IN :customers])runs.add(c.Run__c);
    MCReviewController.touchRuns(runs);
    if(Trigger.isDelete)for(MC_Quote__c q:Trigger.old)q.addError('CRM 견적 원본을 삭제할 수 없습니다.');
}
