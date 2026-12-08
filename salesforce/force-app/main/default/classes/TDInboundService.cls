/** Authenticated external reservation receiver. Only explicitly marked fictional batches are supported. */
@RestResource(urlMapping='/td-reservations/v1')
global with sharing class TDInboundService {
    public static Boolean writingReceipt {get;private set;}
    public class ReceiveException extends Exception {}
    public class Event {
        public String batchId,eventId,sourceSystem,reservationKey,customerKey,status;
        public Integer version;public Datetime scheduled;
    }
    public class Result {
        public Integer httpStatus;public String outcome,message,receiptId,reservationId,contactId;
        public Result(Integer code,String value,String detail){httpStatus=code;outcome=value;message=detail;}
    }
    public static String contactKey(String customer){return 'TD-DEMO:JP/J01:'+customer;}
    public static Map<String,Id> contacts(Set<String> customerKeys){
        TDReviewController.requireOperator();Set<String> externalKeys=new Set<String>();for(String k:customerKeys)externalKeys.add(contactKey(k));
        Map<String,Contact> found=new Map<String,Contact>();
        for(Contact c:[SELECT Id,TD_Customer_Key__c,TD_Demo__c FROM Contact WHERE TD_Customer_Key__c IN :externalKeys]){
            if(!c.TD_Demo__c)throw new ReceiveException('실습용 Contact 키 충돌입니다. 기존 고객은 수정하지 않습니다.');found.put(c.TD_Customer_Key__c,c);
        }
        List<Contact> created=new List<Contact>();for(String k:customerKeys)if(!found.containsKey(contactKey(k)))created.add(new Contact(LastName='가상 고객 '+k,TD_Customer_Key__c=contactKey(k),TD_Demo__c=true));
        if(!created.isEmpty())insert created;for(Contact c:created)found.put(c.TD_Customer_Key__c,c);
        Map<String,Id> out=new Map<String,Id>();for(String k:customerKeys)out.put(k,found.get(contactKey(k)).Id);return out;
    }
    public static String businessHash(String customer,String reservation,Datetime scheduled,Boolean included){return hash(JSON.serialize(new List<Object>{customer,reservation,scheduled,included}));}
    private static String hash(String value){return EncodingUtil.convertToHex(Crypto.generateDigest('SHA-256',Blob.valueOf(value)));}
    private static Boolean same(String a,String b){return a==null?b==null:a.equals(b);}
    private static void saveReceipt(TD_Inbound__c receipt){writingReceipt=true;try{upsert receipt;}finally{writingReceipt=false;}}
    private static void audit(Id batchId,String decision,String detail){TDReviewController.recordInbound(batchId,decision,detail);}
    @HttpPost global static void receive(){
        Result result;
        try{
            if(RestContext.request.requestBody==null||RestContext.request.requestBody.size()>16000)result=new Result(400,'Invalid','요청 본문이 없거나 실습 크기 제한을 넘었습니다.');
            else result=accept(RestContext.request.requestBody.toString());
        }catch(Exception ex){result=new Result(500,'Error','요청을 완료하지 못했습니다. 같은 이벤트 ID로 재시도하고 운영 이력을 확인하세요.');}
        RestContext.response.statusCode=result.httpStatus;RestContext.response.addHeader('Content-Type','application/json;charset=UTF-8');RestContext.response.responseBody=Blob.valueOf(JSON.serialize(result));
    }
    public static Result accept(String body){
        if(!FeatureManagement.checkPermission('TD_Receive')||!FeatureManagement.checkPermission('TD_Operate'))return new Result(403,'Forbidden','외부 예약 수신 권한이 없습니다.');
        Event event;try{event=(Event)JSON.deserializeStrict(body,Event.class);}catch(Exception ex){return new Result(400,'Invalid','요청 형식을 확인하세요.');}
        if(event==null||String.isBlank(event.batchId)||String.isBlank(event.eventId)||!Pattern.matches('[A-Za-z0-9_-]{1,80}',event.eventId)||!same(event.sourceSystem,'DEALER_DEMO_J01')||String.isBlank(event.customerKey)||!Pattern.matches('[A-Z0-9_-]{1,40}',event.customerKey)||String.isBlank(event.reservationKey)||!Pattern.matches('[A-Z0-9_-]{1,40}',event.reservationKey)||event.version==null||event.version<1||event.version>1000000||event.scheduled==null||(!same(event.status,'Confirmed')&&!same(event.status,'Cancelled')))return new Result(400,'Invalid','이벤트 키, 고객, 예약, 버전, 상태와 예약 시각을 확인하세요.');
        Id batchId;try{batchId=(Id)event.batchId;}catch(Exception ex){return new Result(400,'Invalid','작업 ID가 잘못됐습니다.');}
        List<TD_Batch__c> batches=[SELECT Id,Demo__c,Scope__c,Target_Date__c,Fail_Next_Receive__c FROM TD_Batch__c WHERE Id=:batchId FOR UPDATE];
        if(batches.isEmpty())return new Result(404,'Missing','접근 가능한 작업이 없습니다.');TD_Batch__c batch=batches[0];
        if(!batch.Demo__c||!same(batch.Scope__c,'JP/J01'))return new Result(403,'Forbidden','일본 J01 가상 실습 작업만 수신할 수 있습니다.');
        if(event.scheduled.format('yyyy-MM-dd','Asia/Tokyo')!=String.valueOf(batch.Target_Date__c))return new Result(400,'Invalid','예약의 현지 날짜가 작업 기준일과 다릅니다.');
        String payload=JSON.serialize(event),payloadHash=hash(payload),eventKey=batchId+':'+event.eventId;
        List<TD_Inbound__c> existing=[SELECT Id,Status__c,Attempts__c,Payload_Hash__c,Payload__c,First_Error__c,Message__c,Reservation__c,Contact__c FROM TD_Inbound__c WHERE Event_Key__c=:eventKey LIMIT 1];
        TD_Inbound__c receipt;
        if(existing.isEmpty())receipt=new TD_Inbound__c(Batch__c=batchId,Event_Key__c=eventKey,External_Event_Id__c=event.eventId,Payload_Hash__c=payloadHash,Payload__c=payload,Reservation_Key__c=event.reservationKey,Version__c=event.version,Attempts__c=0);
        else receipt=existing[0];
        receipt.Attempts__c++;receipt.Last_Received__c=Datetime.now();
        if(!same(receipt.Payload_Hash__c,payloadHash)){
            receipt.Message__c='동일 이벤트 ID의 내용 변경 거절';saveReceipt(receipt);audit(batchId,'수신 충돌 거절',event.eventId+' / 동일 이벤트 ID로 다른 내용을 보냈습니다.');return new Result(409,'Conflict','같은 이벤트 ID의 내용을 바꿀 수 없습니다.');
        }
        if(receipt.Id!=null&&(receipt.Status__c=='Applied'||receipt.Status__c=='Ignored')){
            receipt.Message__c='같은 이벤트 재수신, 예약 변경 없음';saveReceipt(receipt);audit(batchId,'중복 수신 무시',event.eventId+' / 이미 처리한 입력');Result duplicate=new Result(200,'Duplicate',receipt.Message__c);duplicate.receiptId=receipt.Id;duplicate.reservationId=receipt.Reservation__c;duplicate.contactId=receipt.Contact__c;return duplicate;
        }
        String reservationKey=batchId+':Dealer:'+event.reservationKey;
        List<TD_Reservation__c> stored=[SELECT Id,Customer_Key__c,Contact__c,Source_Version__c,Source_Hash__c FROM TD_Reservation__c WHERE External_Key__c=:reservationKey LIMIT 1];
        TD_Reservation__c reservation=stored.isEmpty()?null:stored[0];
        String business=businessHash(event.customerKey,event.reservationKey,event.scheduled,event.status=='Confirmed');
        if(reservation!=null&&reservation.Customer_Key__c!=event.customerKey){receipt.Status__c='Rejected';receipt.Message__c='예약 소유 고객 변경 거절';saveReceipt(receipt);audit(batchId,'수신 거절',event.eventId+' / 고객 변경');return new Result(409,'Conflict',receipt.Message__c);}
        if(reservation!=null&&reservation.Source_Version__c!=null&&event.version<=reservation.Source_Version__c){
            Boolean equalVersion=event.version==reservation.Source_Version__c;
            if(equalVersion&&!same(business,reservation.Source_Hash__c)){receipt.Status__c='Rejected';receipt.Message__c='동일 버전의 다른 예약 내용 거절';saveReceipt(receipt);audit(batchId,'수신 충돌 거절',event.eventId+' / 동일 버전 내용 충돌');return new Result(409,'Conflict',receipt.Message__c);}
            receipt.Status__c='Ignored';receipt.Message__c=equalVersion?'같은 버전과 내용, 변경 없음':'오래된 버전, 최신 예약 유지';receipt.Reservation__c=reservation.Id;receipt.Contact__c=reservation.Contact__c;saveReceipt(receipt);audit(batchId,'이전 입력 무시',event.eventId+' / '+receipt.Message__c);Result ignored=new Result(200,'Ignored',receipt.Message__c);ignored.receiptId=receipt.Id;return ignored;
        }
        Id originalReceiptId=receipt.Id;Savepoint point=Database.setSavepoint();Boolean failOnce=batch.Fail_Next_Receive__c;
        try{
            Id contact=contacts(new Set<String>{event.customerKey}).get(event.customerKey);
            if(reservation==null)reservation=new TD_Reservation__c(Batch__c=batchId,Source__c='Dealer',Customer_Key__c=event.customerKey,Reservation_Key__c=event.reservationKey,External_Key__c=reservationKey);
            reservation.Contact__c=contact;reservation.Source_Version__c=event.version;reservation.Source_Hash__c=business;reservation.Scheduled__c=event.scheduled;reservation.Included__c=event.status=='Confirmed';reservation.Exclusion_Reason__c=reservation.Included__c?null:'외부 예약 취소 이벤트';upsert reservation;
            if(failOnce)throw new ReceiveException('실습용 저장 중단');
            receipt.Status__c='Applied';receipt.Message__c='외부 예약 반영 완료';receipt.Reservation__c=reservation.Id;receipt.Contact__c=contact;saveReceipt(receipt);audit(batchId,'외부 예약 수신',event.eventId+' / 버전 '+event.version+' / '+event.status);
            Result success=new Result(200,'Applied','예약과 Contact 연결을 저장했습니다. 현재 명단을 재검사하세요.');success.receiptId=receipt.Id;success.reservationId=reservation.Id;success.contactId=contact;return success;
        }catch(Exception ex){
            Database.rollback(point);
            receipt.Id=originalReceiptId;
            // Clear the one-shot fault only after rollback. No partial Contact or reservation survives.
            if(failOnce)update new TD_Batch__c(Id=batchId,Fail_Next_Receive__c=false);
            receipt.Status__c='Failed';receipt.Message__c=failOnce?'실습용 저장 실패, 예약과 Contact 변경을 되돌렸습니다.':'저장 실패, 변경을 되돌렸습니다. 같은 이벤트로 재시도하세요.';
            if(String.isBlank(receipt.First_Error__c))receipt.First_Error__c=receipt.Message__c;
            receipt.Reservation__c=null;receipt.Contact__c=null;saveReceipt(receipt);audit(batchId,'외부 수신 실패',event.eventId+' / '+receipt.Message__c);
            Result failed=new Result(503,'Failed',receipt.Message__c);failed.receiptId=receipt.Id;return failed;
        }
    }
}
