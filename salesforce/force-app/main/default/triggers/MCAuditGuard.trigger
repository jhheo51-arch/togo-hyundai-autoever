trigger MCAuditGuard on MC_Audit__c(before insert,before update,before delete){
    if(!Trigger.isInsert||MCReviewController.writingAudit!=true)for(MC_Audit__c h:Trigger.isDelete?Trigger.old:Trigger.new)h.addError('검수 이력은 서버에서만 추가하며 기존 기록은 변경할 수 없습니다.');
}
