trigger CIAuditGuard on CI_Audit__c (before insert,before update,before delete) {
    for(CI_Audit__c r:Trigger.isDelete?Trigger.old:Trigger.new)if(!Trigger.isInsert||CIReviewController.writingAudit!=true)r.addError('검사 이력은 서버에서 추가만 가능하며 변경과 삭제를 허용하지 않습니다.');
}
