/** Authenticated demo service. Inputs are identifiers, never client verdicts or rows.
 * The custom operator permission authorizes these narrow system-mode writes.
 * Queries enforce sharing; READABLE field access is checked before returning data.
 */
public with sharing class TDReviewController {
    public static Boolean writingHistory { get; private set; }
    public class ReviewException extends Exception {}
    public class Evaluation {
        public List<String> reasons = new List<String>();
        public Set<String> heldCustomers = new Set<String>();
        public List<TD_Reservation__c> rows;
        public String fingerprint;
        public Boolean passed;
        public Boolean sourceValid;
    }
    private static void requireRead() {
        if (!FeatureManagement.checkPermission('TD_Read')) throw new ReviewException('조회 권한이 없습니다.');
        for (Schema.SObjectType t : new List<Schema.SObjectType>{TD_Batch__c.SObjectType, TD_Reservation__c.SObjectType, TD_Review__c.SObjectType,TD_Inbound__c.SObjectType}) {
            if (!t.getDescribe().isAccessible()) throw new ReviewException('객체 조회 권한이 없습니다.');
            for (String key : t.getDescribe().fields.getMap().keySet()) {
                if (key.endsWith('__c') && !t.getDescribe().fields.getMap().get(key).getDescribe().isAccessible())
                    throw new ReviewException('필수 필드 조회 권한이 없습니다.');
            }
        }
    }
    private static void requireContactRead() {
        if(!Contact.SObjectType.getDescribe().isAccessible()||!Contact.Name.getDescribe().isAccessible()||!Contact.TD_Customer_Key__c.getDescribe().isAccessible()||!Contact.TD_Demo__c.getDescribe().isAccessible())throw new ReviewException('Contact 조회 권한이 없습니다.');
    }
    public static void requireOperator() {
        if (!FeatureManagement.checkPermission('TD_Operate')) throw new ReviewException('시승 대조 운영자 권한이 없습니다.');
    }
    private static String str(Map<String,Object> p, String key) { return (String)p.get(key); }
    @RemoteAction
    public static String command(String action, String payload) {
        requireRead();requireContactRead();
        Set<String> actions = new Set<String>{'read','createDemo','review','plan','fix','change','confirm','linkContacts','failNext','retryInbound'};
        if (!actions.contains(action)) throw new ReviewException('지원하지 않는 작업입니다.');
        if (action != 'read') requireOperator();
        Map<String,Object> p = (Map<String,Object>)JSON.deserializeUntyped(payload);
        Id batchId;
        if (action == 'createDemo') batchId = seed();
        else if (String.isNotBlank(str(p,'batchId'))) batchId = (Id)str(p,'batchId');
        else {
            List<TD_Batch__c> latest = [SELECT Id FROM TD_Batch__c WHERE Demo__c=true ORDER BY CreatedDate DESC LIMIT 1];
            if (latest.isEmpty()) return JSON.serialize(new Map<String,Object>{'empty'=>true, 'canOperate'=>FeatureManagement.checkPermission('TD_Operate')});
            batchId = latest[0].Id;
        }
        // Every operation and every reservation trigger takes this same parent lock.
        List<TD_Batch__c> locked = [SELECT Id FROM TD_Batch__c WHERE Id=:batchId FOR UPDATE];
        if (locked.isEmpty()) throw new ReviewException('조회 가능한 실습 작업이 없습니다.');
        TD_Batch__c batch = getBatch(batchId);
        Evaluation e = evaluate(batch);
        String message;
        Map<String,Object> plan;
        if (action == 'createDemo' || action == 'review') {
            log(batch, 'Validation', e.passed ? '통과' : '보류', e, null, null);
            message = e.passed ? '서버 재검사 통과. 현재 예약으로 확정할 수 있습니다.' : '서버에서 안내를 보류했습니다. 근거를 확인하세요.';
        } else if (action == 'plan') {
            plan = makePlan(e, str(p,'customer'));
        } else if (action == 'fix') {
            if (str(p,'fingerprint') != e.fingerprint) {
                log(batch,'Rejected','수정안 만료',e,null,null);
                message = '수정안을 연 뒤 입력이 바뀌어 반영을 거절했습니다. 다시 검토하세요.';
            } else {
                plan = makePlan(e, str(p,'customer'));
                List<TD_Reservation__c> changes = new List<TD_Reservation__c>();
                Map<String,TD_Reservation__c> dealer = indexRows(e.rows,'Dealer');
                Set<String> found = new Set<String>();
                for (TD_Reservation__c row : e.rows) {
                    if (row.Source__c!='CRM' || row.Customer_Key__c!=str(p,'customer')) continue;
                    TD_Reservation__c source = dealer.get(row.Reservation_Key__c);
                    found.add(row.Reservation_Key__c);
                    if (source==null) {
                        if (row.Included__c) { row.Included__c=false; row.Exclusion_Reason__c='완전한 딜러 원본에 없는 예약. 안내 후보에서 제외, 원본 보존.'; changes.add(row); }
                    } else if (source.Customer_Key__c!=row.Customer_Key__c) {
                        throw new ReviewException('예약 소유 고객이 다릅니다. 원본 담당자 확인이 필요합니다.');
                    } else if (!row.Included__c || row.Scheduled__c!=source.Scheduled__c) {
                        row.Included__c=true; row.Scheduled__c=source.Scheduled__c; row.Exclusion_Reason__c=null; changes.add(row);
                    }
                }
                for (TD_Reservation__c source : dealer.values()) {
                    if (source.Customer_Key__c==str(p,'customer') && !found.contains(source.Reservation_Key__c)) {
                        TD_Reservation__c added=reservation(batch.Id,'CRM',source.Customer_Key__c,source.Reservation_Key__c,source.Scheduled__c);added.Contact__c=source.Contact__c;changes.add(added);
                    }
                }
                if (changes.isEmpty()) throw new ReviewException('반영할 차이가 없습니다.');
                upsert changes External_Key__c;
                log(batch,'Correction','수정 반영',e,null,JSON.serialize(plan));
                plan=null; message='선택 고객의 안내 후보를 수정했습니다. 전체 재검사가 필요합니다.';
            }
        } else if(action=='linkContacts') {
            if(!batch.Demo__c)throw new ReviewException('가상 실습 작업에서만 연결합니다.');
            Set<String> keys=new Set<String>();for(TD_Reservation__c r:e.rows)keys.add(r.Customer_Key__c);
            Map<String,Id> contacts=TDInboundService.contacts(keys);List<TD_Reservation__c> changes=new List<TD_Reservation__c>();
            for(TD_Reservation__c r:e.rows)if(r.Contact__c==null){r.Contact__c=contacts.get(r.Customer_Key__c);changes.add(r);}if(!changes.isEmpty())update changes;
            log(batch,'Contact','Contact 연결',e,null,'기존 예약을 가상 표준 Contact에 연결했습니다.');message='Contact 연결 완료. 전체 재검사가 필요합니다.';
        } else if(action=='failNext') {
            if(!batch.Demo__c)throw new ReviewException('가상 실습 작업에서만 사용할 수 있습니다.');
            update new TD_Batch__c(Id=batchId,Fail_Next_Receive__c=!batch.Fail_Next_Receive__c);message=batch.Fail_Next_Receive__c?'실패 실습을 취소했습니다.':'다음 신규 수신의 저장 도중 한 번 실패시킵니다. 외부 발신기로 전송하세요.';
        } else if(action=='retryInbound') {
            String receiptId=str(p,'receiptId');List<TD_Inbound__c> failed=[SELECT Payload__c FROM TD_Inbound__c WHERE Id=:receiptId AND Batch__c=:batchId AND Status__c='Failed' LIMIT 1];
            if(failed.isEmpty())throw new ReviewException('이 작업의 실패한 수신 기록을 선택하세요.');
            TDInboundService.Result retry=TDInboundService.accept(failed[0].Payload__c);message='서버 재처리: '+retry.message;
        } else if (action == 'change') {
            if (!batch.Demo__c) throw new ReviewException('가상 실습 작업에서만 사용할 수 있습니다.');
            List<TD_Reservation__c> changed = [SELECT Id,Scheduled__c FROM TD_Reservation__c WHERE Batch__c=:batchId AND Source__c='CRM' AND Reservation_Key__c='R2'];
            if (changed.size()!=1) throw new ReviewException('실습 예약이 없습니다.');
            changed[0].Scheduled__c=changed[0].Scheduled__c.addHours(1);
            update changed;
            log(batch,'Change','예약 변경',e,null,'CRM R2 예약을 1시간 변경했습니다. 이전 검사는 확정에 사용할 수 없습니다.');
            message='Salesforce 예약이 바뀌었습니다. 이전 통과로 확정을 시도하면 서버가 거절합니다.';
        } else if (action == 'confirm') {
            String reviewId=str(p,'reviewId');
            List<TD_Review__c> reviews=[SELECT Id,Kind__c,Decision__c,Fingerprint__c,Revision__c FROM TD_Review__c WHERE Id=:reviewId AND Batch__c=:batchId LIMIT 1];
            Boolean valid=reviews.size()==1 && reviews[0].Kind__c=='Validation' && reviews[0].Decision__c=='통과'
                && reviews[0].Revision__c==batch.Revision__c && reviews[0].Fingerprint__c==e.fingerprint && e.passed;
            if (!valid) {
                // Return a normal response so the rejection audit is committed, not rolled back.
                log(batch,'Rejected','확정 거절',e,reviewId,'검사 후 예약 변경 또는 유효한 통과 없음');
                message='서버 확정 거절: 이전 통과가 현재 예약과 다릅니다. 수정 후 재검사하세요.';
            } else {
                String requestKey=String.valueOf(batchId)+':'+reviewId;
                List<TD_Review__c> existing=[SELECT Id FROM TD_Review__c WHERE Request_Key__c=:requestKey LIMIT 1];
                ensureCampaign(batch,e);
                if (existing.isEmpty()) log(batch,'Confirmation','확정',e,reviewId,null);
                message=existing.isEmpty() ? '확정 명단과 근거를 저장하고 표준 Campaign에 검토 완료 고객을 연결했습니다. 실제 안내는 발송하지 않습니다.' : '이미 저장한 확정입니다. Campaign과 고객을 중복 생성하지 않았습니다.';
            }
        }
        Map<String,Object> result=readState(batchId);
        result.put('message',message); result.put('plan',plan);
        return JSON.serialize(result);
    }
    private static TD_Batch__c getBatch(Id id) {
        return [SELECT Id,Name,Revision__c,Complete__c,Demo__c,Scope__c,Target_Date__c,Fail_Next_Receive__c,Campaign__c FROM TD_Batch__c WHERE Id=:id];
    }
    private static Map<String,TD_Reservation__c> indexRows(List<TD_Reservation__c> rows,String source) {
        Map<String,TD_Reservation__c> result=new Map<String,TD_Reservation__c>();
        for(TD_Reservation__c r:rows) if(r.Source__c==source && r.Included__c) result.put(r.Reservation_Key__c,r);
        return result;
    }
    private static Evaluation evaluate(TD_Batch__c b) {
        Evaluation e=new Evaluation();
        e.rows=[SELECT Id,Source__c,Customer_Key__c,Reservation_Key__c,Scheduled__c,Included__c,Exclusion_Reason__c,External_Key__c,Contact__c,Contact__r.Name,Contact__r.TD_Customer_Key__c,Contact__r.TD_Demo__c,Source_Version__c,Source_Hash__c FROM TD_Reservation__c WHERE Batch__c=:b.Id ORDER BY Source__c,Reservation_Key__c,Id LIMIT 501];
        if(e.rows.size()>500) e.reasons.add('실습 처리 한도 500행 초과. 범위 보류');
        if(!b.Complete__c || b.Scope__c!='JP/J01' || b.Target_Date__c==null) e.reasons.add('원본 추출 상태 또는 범위 불완전');
        for(TD_Inbound__c failed:[SELECT External_Event_Id__c FROM TD_Inbound__c WHERE Batch__c=:b.Id AND Status__c='Failed' LIMIT 20])e.reasons.add('외부 수신 미복구 '+failed.External_Event_Id__c);
        Set<String> keys=new Set<String>();
        for(TD_Reservation__c r:e.rows) {
            if(r.Contact__c==null||r.Contact__r.TD_Demo__c!=true||!TDInboundService.contactKey(r.Customer_Key__c).equals(r.Contact__r.TD_Customer_Key__c))e.reasons.add('Contact 연결 불일치 '+r.Reservation_Key__c);
            String k=r.Source__c+':'+r.Reservation_Key__c;
            if(keys.contains(k)) e.reasons.add('중복 예약 키 '+k);
            keys.add(k);
            if(!new Set<String>{'CRM','Dealer'}.contains(r.Source__c) || String.isBlank(r.Reservation_Key__c) || String.isBlank(r.Customer_Key__c) || r.Scheduled__c==null)
                e.reasons.add('필수 예약 데이터 누락');
            else if(r.Scheduled__c.format('yyyy-MM-dd','Asia/Tokyo')!=String.valueOf(b.Target_Date__c)) e.reasons.add('대상일 밖의 예약 '+r.Reservation_Key__c);
        }
        e.sourceValid=e.reasons.isEmpty();
        Map<String,TD_Reservation__c> dealer=indexRows(e.rows,'Dealer'), crm=indexRows(e.rows,'CRM');
        Set<String> unionKeys=new Set<String>(); unionKeys.addAll(dealer.keySet()); unionKeys.addAll(crm.keySet());
        for(String key:unionKeys) {
            TD_Reservation__c d=dealer.get(key),c=crm.get(key);
            if(d==null || c==null || d.Customer_Key__c!=c.Customer_Key__c || d.Scheduled__c!=c.Scheduled__c) {
                e.reasons.add(key+' '+(d==null?'CRM 초과':c==null?'CRM 누락':'고객 또는 예약 시각 불일치'));
                if(d!=null) e.heldCustomers.add(d.Customer_Key__c);
                if(c!=null) e.heldCustomers.add(c.Customer_Key__c);
            }
        }
        if(dealer.isEmpty()) e.reasons.add('안내 대상 없음. 빈 명단은 확정하지 않습니다.');
        if(!e.reasons.isEmpty() && e.heldCustomers.isEmpty()) for(TD_Reservation__c row:e.rows) e.heldCustomers.add(row.Customer_Key__c);
        e.passed=e.reasons.isEmpty();
        List<Object> canonical=new List<Object>{String.valueOf(b.Id),b.Revision__c,b.Scope__c,b.Target_Date__c,b.Complete__c,b.Demo__c};
        for(TD_Reservation__c r:e.rows) canonical.add(new List<Object>{String.valueOf(r.Id),r.Source__c,r.Customer_Key__c,r.Reservation_Key__c,r.Scheduled__c,r.Included__c,r.Exclusion_Reason__c,r.External_Key__c,r.Contact__c,r.Contact__c==null?null:r.Contact__r.TD_Customer_Key__c,r.Source_Version__c,r.Source_Hash__c});
        e.fingerprint=EncodingUtil.convertToHex(Crypto.generateDigest('SHA-256',Blob.valueOf(JSON.serialize(canonical))));
        return e;
    }
    private static Map<String,Object> makePlan(Evaluation e,String customer) {
        if(!e.sourceValid) throw new ReviewException('원본 범위 또는 필수값 오류를 먼저 해결하세요.');
        if(String.isBlank(customer) || !e.heldCustomers.contains(customer)) throw new ReviewException('보류 고객을 선택하세요.');
        List<TD_Reservation__c> dealer=new List<TD_Reservation__c>(),crm=new List<TD_Reservation__c>();
        for(TD_Reservation__c r:e.rows) if(r.Customer_Key__c==customer && r.Included__c) {
            if(r.Source__c=='Dealer') dealer.add(r); else crm.add(r);
        }
        return new Map<String,Object>{'customer'=>customer,'fingerprint'=>e.fingerprint,'dealer'=>dealer,'crm'=>crm,'policy'=>'딜러 원본 기준 안내 후보 수정. 기존 예약을 삭제하지 않습니다.'};
    }
    private static void log(TD_Batch__c b,String kind,String decision,Evaluation e,String reviewId,String detail) {
        TD_Review__c row=new TD_Review__c(Batch__c=b.Id,Kind__c=kind,Decision__c=decision,Fingerprint__c=e.fingerprint,Revision__c=b.Revision__c,Review_Ref__c=reviewId,
            Payload__c=JSON.serialize(new Map<String,Object>{'ruleVersion'=>'20261208-server-v1','scope'=>b,'evaluation'=>e,'detail'=>detail}));
        if(kind=='Confirmation') row.Request_Key__c=String.valueOf(b.Id)+':'+reviewId;
        writingHistory=true;
        try { insert row; } finally { writingHistory=false; }
    }
    private static void ensureCampaign(TD_Batch__c batch, Evaluation e) {
        if (!batch.Demo__c || batch.Scope__c!='JP/J01') throw new ReviewException('가상 일본 시승 작업만 Campaign에 연결합니다.');
        Set<Id> contacts=new Set<Id>();
        for(TD_Reservation__c row:e.rows) if(row.Source__c=='CRM' && row.Included__c) contacts.add(row.Contact__c);
        if(contacts.isEmpty() || contacts.contains(null)) throw new ReviewException('Campaign에 연결할 Contact가 없습니다.');
        Id campaignId=batch.Campaign__c;
        String expectedName='시승 안내 검토 '+batch.Name+' / '+String.valueOf(batch.Id);
        if(campaignId==null) {
            Campaign campaign=new Campaign(Name=expectedName,IsActive=false,Status='Planned',Description='가상 시승 명단 검토 완료. 실제 안내 발송 또는 Marketing Cloud 연계 없음.');
            insert campaign;campaignId=campaign.Id;
            insert new CampaignMemberStatus(CampaignId=campaignId,Label='검토 완료',HasResponded=false,IsDefault=false,SortOrder=3);
            update new TD_Batch__c(Id=batch.Id,Campaign__c=campaignId);
            batch.Campaign__c=campaignId;
        } else {
            List<Campaign> linked=[SELECT Id,Name,IsActive FROM Campaign WHERE Id=:campaignId LIMIT 1];
            if(linked.size()!=1 || linked[0].Name!=expectedName || linked[0].IsActive) throw new ReviewException('작업에 연결된 가상 Campaign을 확인할 수 없습니다.');
        }
        Set<Id> existing=new Set<Id>();
        for(CampaignMember member:[SELECT ContactId FROM CampaignMember WHERE CampaignId=:campaignId AND ContactId IN :contacts]) existing.add(member.ContactId);
        List<CampaignMember> members=new List<CampaignMember>();
        for(Id contactId:contacts) if(!existing.contains(contactId)) members.add(new CampaignMember(CampaignId=campaignId,ContactId=contactId,Status='검토 완료'));
        if(!members.isEmpty()) insert members;
    }
    public static void recordInbound(Id batchId,String decision,String detail) {
        requireOperator();TD_Batch__c b=getBatch(batchId);log(b,'Inbound',decision,evaluate(b),null,detail);
    }
    private static Map<String,Object> readState(Id id) {
        TD_Batch__c b=getBatch(id); Evaluation e=evaluate(b);
        List<TD_Review__c> history=[SELECT Id,Name,Kind__c,Decision__c,Revision__c,Fingerprint__c,Review_Ref__c,CreatedDate,CreatedById,Payload__c FROM TD_Review__c WHERE Batch__c=:id ORDER BY CreatedDate DESC,Id DESC LIMIT 100];
        TD_Review__c latest;
        for(TD_Review__c h:history) if(h.Kind__c=='Validation') {latest=h;break;}
        Boolean current=latest!=null && latest.Fingerprint__c==e.fingerprint && latest.Revision__c==b.Revision__c;
        String confirmationId;
        if(current) for(TD_Review__c h:history) if(h.Kind__c=='Confirmation' && h.Review_Ref__c==latest.Id && h.Fingerprint__c==e.fingerprint) {confirmationId=h.Id;break;}
        List<TD_Inbound__c> inbound=[SELECT Id,External_Event_Id__c,Reservation_Key__c,Version__c,Status__c,Attempts__c,First_Error__c,Message__c,Last_Received__c,Contact__c,Reservation__c FROM TD_Inbound__c WHERE Batch__c=:id ORDER BY Last_Received__c DESC,Id DESC LIMIT 50];
        return new Map<String,Object>{'canReceive'=>FeatureManagement.checkPermission('TD_Receive')&&FeatureManagement.checkPermission('TD_Operate'),'contactBaseUrl'=>URL.getOrgDomainUrl().toExternalForm(),'inbound'=>inbound,'batch'=>b,'evaluation'=>e,'history'=>history,'latestReview'=>latest,'reviewCurrent'=>current,'currentConfirmationId'=>confirmationId,'canConfirm'=>current && e.passed && latest.Decision__c=='통과','canOperate'=>FeatureManagement.checkPermission('TD_Operate'),'historyLimit'=>100};
    }
    private static TD_Reservation__c reservation(Id batchId,String source,String customer,String key,Datetime at) {
        return new TD_Reservation__c(Batch__c=batchId,Source__c=source,Customer_Key__c=customer,Reservation_Key__c=key,Scheduled__c=at,Included__c=true,External_Key__c=String.valueOf(batchId)+':'+source+':'+key);
    }
    private static Id seed() {
        TD_Batch__c b=new TD_Batch__c(Scope__c='JP/J01',Target_Date__c=Date.newInstance(2026,12,8),Complete__c=true,Demo__c=true);
        insert b;
        List<TD_Reservation__c> seeded=new List<TD_Reservation__c>{
            reservation(b.Id,'CRM','A','R1',Datetime.newInstanceGMT(2026,12,8,1,0,0)),
            reservation(b.Id,'CRM','A','R2',Datetime.newInstanceGMT(2026,12,8,5,0,0)),
            reservation(b.Id,'CRM','C','R4',Datetime.newInstanceGMT(2026,12,8,7,0,0)),
            reservation(b.Id,'Dealer','A','R2',Datetime.newInstanceGMT(2026,12,8,5,0,0)),
            reservation(b.Id,'Dealer','C','R4',Datetime.newInstanceGMT(2026,12,8,7,0,0))};
        Map<String,Id> contacts=TDInboundService.contacts(new Set<String>{'A','C'});
        for(TD_Reservation__c r:seeded){r.Contact__c=contacts.get(r.Customer_Key__c);if(r.Source__c=='Dealer'){r.Source_Version__c=1;r.Source_Hash__c=TDInboundService.businessHash(r.Customer_Key__c,r.Reservation_Key__c,r.Scheduled__c,true);}}
        insert seeded;
        return b.Id;
    }
}
