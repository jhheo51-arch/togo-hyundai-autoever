trigger TDReviewGuard on TD_Review__c (before insert,before update,before delete) {
    if(!Trigger.isInsert || TDReviewController.writingHistory!=true) {
        for(TD_Review__c row:Trigger.isDelete?Trigger.old:Trigger.new) row.addError('검사 이력은 서버 검사로만 추가하며 수정과 삭제는 금지합니다.');
    }
}
