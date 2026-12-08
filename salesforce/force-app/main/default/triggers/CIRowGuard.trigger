trigger CIRowGuard on CI_Row__c (before insert,before update,before delete) {
    CIReviewController.requireOperator();Set<Id> parents=new Set<Id>();
    for(CI_Row__c r:Trigger.isDelete?Trigger.old:Trigger.new){parents.add(r.Run__c);if(Trigger.isDelete)r.addError('원본 삭제 대신 활성 상태를 변경하세요.');if(Trigger.isUpdate){CI_Row__c old=Trigger.oldMap.get(r.Id);if(r.Run__c!=old.Run__c||r.Source__c!=old.Source__c||r.Storage_Key__c!=old.Storage_Key__c)r.addError('원본 구분과 저장 키는 변경할 수 없습니다.');}}
    CIReviewController.touchRuns(parents);
}
