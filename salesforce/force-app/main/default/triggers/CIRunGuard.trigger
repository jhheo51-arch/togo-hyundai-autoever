trigger CIRunGuard on CI_Run__c (before insert,before update,before delete) {
    CIReviewController.requireOperator();
    if(Trigger.isDelete){for(CI_Run__c r:Trigger.old)r.addError('검사 원본과 이력은 삭제할 수 없습니다.');}
    else for(CI_Run__c r:Trigger.new){
        if(Trigger.isInsert){if(CIReviewController.writingRun!=true)r.addError('서버 실습 생성 기능을 사용하세요.');r.Revision__c=0;}
        else {CI_Run__c old=Trigger.oldMap.get(r.Id);
            if(CIReviewController.writingRun!=true&&(r.Plan__c!=old.Plan__c||r.Target_Date__c!=old.Target_Date__c||r.Cutoff__c!=old.Cutoff__c||r.Demo__c!=old.Demo__c||r.Scenario__c!=old.Scenario__c||r.Rule_Mode__c!=old.Rule_Mode__c||r.Baseline_Input_Hash__c!=old.Baseline_Input_Hash__c||r.Candidate_Input_Hash__c!=old.Candidate_Input_Hash__c||r.Baseline_Output_Hash__c!=old.Baseline_Output_Hash__c||r.Candidate_Output_Hash__c!=old.Candidate_Output_Hash__c))r.addError('사전 명세와 실행 증거는 서버 실행으로만 생성합니다.');
            r.Revision__c=old.Revision__c+1;
        }
    }
}
