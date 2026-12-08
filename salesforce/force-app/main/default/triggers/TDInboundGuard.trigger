trigger TDInboundGuard on TD_Inbound__c (before insert,before update,before delete) {
    Set<Id> invalidated=new Set<Id>();
    for(TD_Inbound__c r:Trigger.isDelete?Trigger.old:Trigger.new){
        if(Trigger.isDelete||TDInboundService.writingReceipt!=true)r.addError('수신 기록은 인증된 서버 수신 기능으로만 저장합니다.');
        if(!Trigger.isDelete){String oldStatus=Trigger.isUpdate?Trigger.oldMap.get(r.Id).Status__c:null;if((r.Status__c=='Failed'||oldStatus=='Failed')&&r.Status__c!=oldStatus)invalidated.add(r.Batch__c);}
    }
    if(!invalidated.isEmpty()){List<TD_Batch__c> locked=[SELECT Id FROM TD_Batch__c WHERE Id IN :invalidated FOR UPDATE];update locked;}
}
