trigger TDReservationGuard on TD_Reservation__c (before insert,before update,before delete,after undelete) {
    TDReviewController.requireOperator();
    Set<Id> parents=new Set<Id>();
    if(Trigger.new!=null) for(TD_Reservation__c r:Trigger.new) parents.add(r.Batch__c);
    if(Trigger.old!=null) for(TD_Reservation__c r:Trigger.old) parents.add(r.Batch__c);
    List<TD_Batch__c> locked=[SELECT Id FROM TD_Batch__c WHERE Id IN :parents FOR UPDATE];
    // Re-read after acquiring the lock. Every source write invalidates the old revision, even ABA changes.
    List<TD_Batch__c> batches=[SELECT Id,Revision__c FROM TD_Batch__c WHERE Id IN :parents];
    for(TD_Batch__c b:batches) b.Revision__c=(b.Revision__c==null?0:b.Revision__c)+1;
    update batches;
    if(Trigger.isDelete) for(TD_Reservation__c r:Trigger.old) r.addError('원본을 삭제하지 말고 후보 제외 사유를 남기세요.');
}
