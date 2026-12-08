/** Real CRM records + explicitly simulated MC inputs. No send API exists here. */
public with sharing class MCReviewController {
    public static Boolean writingAudit {get; private set;}
    public class ReviewException extends Exception {}
    public class Customer {
        public String id,key,name,quote; public Boolean visited,consent;
    }
    public class Quote {
        public String id,recordId,quote,model,option; public Integer v;
    }
    public class Target {
        public String row,key,quote,model,option; public Integer v; public Boolean address,unsubscribed;
    }
    public class Email {
        public String subject,body,generated; public Integer v;
    }
    public class Mock {
        public Boolean complete; public List<Target> targets; public Map<String,Email> emails;
    }
    public class State {
        public List<Customer> customers=new List<Customer>(); public List<Quote> events=new List<Quote>();
        public Mock mock; public String subject,scenario; public Decimal revision;
    }
    public class RecordResult {
        public String key,label,expectedSubject,expectedBody;
        public Customer customer; public Quote q; public Target target; public List<Target> targets=new List<Target>(); public Email email;
        public Boolean known,expected,included,different,unavailable=false,inputMismatch=false,mismatch=false;
        public List<String> errors=new List<String>(),excluded=new List<String>();
    }
    public class Evaluation {
        public List<RecordResult> records=new List<RecordResult>(); public List<Integer> metrics;
        public Boolean extractionFailed,unavailable=false; public Integer rawRows;
        public String verdict,fingerprint; public List<String> globalErrors=new List<String>();
    }
    public static void requireOperator(){if(!FeatureManagement.checkPermission('MC_Operate'))throw new ReviewException('MC 운영자 권한이 없습니다.');}
    private static void requireRead(){
        if(!FeatureManagement.checkPermission('MC_Read'))throw new ReviewException('MC 조회 권한이 없습니다.');
        for(Schema.SObjectType t:new List<Schema.SObjectType>{MC_Run__c.SObjectType,MC_Customer__c.SObjectType,MC_Quote__c.SObjectType,MC_Audit__c.SObjectType}){
            if(!t.getDescribe().isAccessible())throw new ReviewException('필수 객체 조회 권한이 없습니다.');
            for(String f:t.getDescribe().fields.getMap().keySet())if(f.endsWith('__c')&&!t.getDescribe().fields.getMap().get(f).getDescribe().isAccessible())throw new ReviewException('필수 필드 조회 권한이 없습니다.');
        }
    }
    public static void touchRuns(Set<Id> ids){
        requireOperator(); List<MC_Run__c> locked=[SELECT Id FROM MC_Run__c WHERE Id IN :ids FOR UPDATE];
        // Run trigger advances the revision. No user-controlled revision is trusted.
        update locked;
    }
    private static String str(Map<String,Object> p,String key){return (String)p.get(key);}
    private static Boolean same(String a,String b){return a==null?b==null:a.equals(b);}
    @RemoteAction public static String command(String action,String payload){
        requireRead();
        if(!new Set<String>{'read','createDemo','review','sync','generate','metadata','repair','withdraw','newQuote','restore','approve'}.contains(action))throw new ReviewException('지원하지 않는 작업입니다.');
        if(action!='read')requireOperator();
        Map<String,Object> p=(Map<String,Object>)JSON.deserializeUntyped(payload); Id runId;
        if(action=='createDemo')runId=seed(str(p,'scenario'));
        else if(String.isNotBlank(str(p,'runId')))runId=(Id)str(p,'runId');
        else{
            List<MC_Run__c> recent=[SELECT Id FROM MC_Run__c WHERE Demo__c=true ORDER BY CreatedDate DESC LIMIT 1];
            if(recent.isEmpty())return JSON.serialize(new Map<String,Object>{'empty'=>true,'canOperate'=>FeatureManagement.checkPermission('MC_Operate')});
            runId=recent[0].Id;
        }
        List<MC_Run__c> locked=[SELECT Id FROM MC_Run__c WHERE Id=:runId FOR UPDATE];
        if(locked.isEmpty())throw new ReviewException('조회 가능한 검수 작업이 없습니다.');
        MC_Run__c run=getRun(runId);State state=readSource(run);Evaluation e=evaluate(state);String message;
        if(action=='createDemo'||action=='review'){
            log(run,'Validation',e.verdict,state,e,null,null);message=e.verdict=='검증 통과'?'서버 검증 통과. 승인 시 최신 CRM을 다시 확인합니다.':e.verdict=='대상 없음'?'발송 대상이 없어 승인하지 않습니다.':'서버 검증에서 보류했습니다. 대상과 콘텐츠를 확인하세요.';
        }else if(action=='approve'){
            String reviewId=str(p,'reviewId');
            List<MC_Audit__c> checks=[SELECT Id,Kind__c,Decision__c,Fingerprint__c,Revision__c FROM MC_Audit__c WHERE Id=:reviewId AND Run__c=:runId LIMIT 1];
            Boolean valid=checks.size()==1&&checks[0].Kind__c=='Validation'&&checks[0].Decision__c=='검증 통과'&&checks[0].Revision__c==run.Revision__c&&checks[0].Fingerprint__c==e.fingerprint&&e.verdict=='검증 통과';
            if(!valid){log(run,'Rejected','승인 거절',state,e,reviewId,'검사 후 CRM 또는 가상 MC 입력 변경 / 유효한 통과 없음');message='서버 승인 거절: 동의, 견적 또는 MC 입력이 검사 당시와 다릅니다.';}
            else{
                String approvalKey=String.valueOf(runId)+':'+e.fingerprint;
                List<MC_Audit__c> existing=[SELECT Id FROM MC_Audit__c WHERE Approval_Key__c=:approvalKey LIMIT 1];
                if(existing.isEmpty())log(run,'Approval','승인',state,e,reviewId,null);
                message=existing.isEmpty()?'검수 승인을 Salesforce에 저장했습니다. 실제 이메일은 발송하지 않습니다.':'이미 승인된 입력입니다. 중복 승인 기록을 만들지 않았습니다.';
            }
        }else if(new Set<String>{'withdraw','newQuote','restore'}.contains(action)){
            if(!run.Demo__c)throw new ReviewException('가상 고객 실습 작업에서만 CRM 변경을 수행합니다.');
            MC_Customer__c c=[SELECT Id,Consent__c,Quote_Key__c FROM MC_Customer__c WHERE Run__c=:runId AND Subscriber_Key__c='S-101' LIMIT 1];
            if(action=='newQuote'){
                MC_Quote__c latest=[SELECT Version__c,Model__c,Options__c FROM MC_Quote__c WHERE Customer__c=:c.Id ORDER BY Version__c DESC LIMIT 1];
                insert new MC_Quote__c(Customer__c=c.Id,Quote_Key__c=c.Quote_Key__c,Version__c=latest.Version__c+1,Model__c=latest.Model__c,Options__c=latest.Options__c=='프리미엄 오디오'?'파노라마 루프':'프리미엄 오디오');
            }else{c.Consent__c=action=='restore';update c;}
            log(run,'CRMChange',action=='withdraw'?'동의 철회':action=='newQuote'?'새 견적':'실습 동의 복원',state,e,null,'변경 직전 입력 보존');
            message='CRM 실제 레코드를 변경했습니다. 이전 통과로 승인하면 서버가 거절합니다.';
        }else if(new Set<String>{'sync','generate','metadata','repair'}.contains(action)){
            if(str(p,'fingerprint')!=e.fingerprint){log(run,'Rejected','수정 거절',state,e,null,'오래된 작업본');message='수정 거절: 원본이 바뀌었습니다. 다시 조회하세요.';}
            else{
                RecordResult selected;
                for(RecordResult r:e.records)if(same(r.key,str(p,'key')))selected=r;
                if(selected==null)throw new ReviewException('대상자를 선택하세요.');
                Mock mock=state.mock;
                if(action=='repair'){
                    if(e.extractionFailed){mock.complete=true;mock.targets=new List<Target>();for(RecordResult r:e.records)if(r.expected)mock.targets.add(targetFor(r));}
                    else{
                        List<Target> kept=new List<Target>();for(Target t:mock.targets)if(!same(t.key,selected.key))kept.add(t);
                        if(selected.expected)kept.add(targetFor(selected));else mock.emails.remove(selected.key);
                        mock.targets=kept;
                    }
                }else{
                    if(e.extractionFailed||!selected.expected||selected.target==null||selected.q==null)throw new ReviewException('유효한 CRM 대상과 단일 MC 입력이 필요합니다.');
                    if(action=='sync'){
                        for(Integer i=0;i<mock.targets.size();i++)if(same(mock.targets[i].key,selected.key))mock.targets[i]=targetFor(selected);
                    }else if(action=='metadata'){
                        selected.target.v=selected.q.v;if(selected.email!=null)selected.email.v=selected.q.v;
                    }else{
                        Email mail=new Email();mail.subject=run.Subject__c;mail.v=selected.target.v;mail.body=body(selected.target.model,selected.target.option);mail.generated=String.valueOf(Datetime.now());mock.emails.put(selected.key,mail);
                    }
                }
                run.Mock__c=JSON.serialize(mock);update run;
                log(run,'Mutation','가상 MC 수정',state,e,null,action+' / '+selected.key+' / 변경 전 입력 보존');
                message=action=='metadata'?'버전만 변경했습니다. 옵션과 이메일 본문은 그대로이므로 재검증하면 보류됩니다.':'가상 MC 작업본을 수정했습니다. 서버 재검증이 필요합니다.';
            }
        }
        Map<String,Object> response=readState(runId);response.put('message',message);return JSON.serialize(response);
    }
    private static MC_Run__c getRun(Id id){return [SELECT Id,Name,Revision__c,Demo__c,Subject__c,Scenario__c,Mock__c FROM MC_Run__c WHERE Id=:id];}
    private static State readSource(MC_Run__c run){
        State s=new State();s.revision=run.Revision__c;s.subject=run.Subject__c;s.scenario=run.Scenario__c;
        try{s.mock=(Mock)JSON.deserialize(run.Mock__c,Mock.class);}catch(Exception ex){s.mock=new Mock();s.mock.complete=false;}
        if(s.mock==null)s.mock=new Mock();if(s.mock.emails==null)s.mock.emails=new Map<String,Email>();
        List<MC_Customer__c> customers=[SELECT Id,Subscriber_Key__c,Display_Name__c,Quote_Key__c,Visited__c,Consent__c FROM MC_Customer__c WHERE Run__c=:run.Id ORDER BY Subscriber_Key__c,Id LIMIT 51];
        for(MC_Customer__c row:customers){Customer c=new Customer();c.id=row.Id;c.key=row.Subscriber_Key__c;c.name=row.Display_Name__c;c.quote=row.Quote_Key__c;c.visited=row.Visited__c;c.consent=row.Consent__c;s.customers.add(c);}
        for(MC_Quote__c row:[SELECT Id,Customer__c,Quote_Key__c,Version__c,Model__c,Options__c FROM MC_Quote__c WHERE Customer__r.Run__c=:run.Id ORDER BY Customer__c,Version__c DESC,Id LIMIT 151]){
            Quote q=new Quote();q.id=row.Customer__c;q.recordId=row.Id;q.quote=row.Quote_Key__c;q.v=row.Version__c==null?null:row.Version__c.intValue();q.model=row.Model__c;q.option=row.Options__c;s.events.add(q);
        }
        return s;
    }
    private static String body(String model,String option){return model+'의 '+option+' 옵션으로 견적을 준비했습니다.';}
    private static Target targetFor(RecordResult r){Target t=new Target();t.key=r.key;t.row='MOCK-'+r.key;t.quote=r.q.quote;t.v=r.q.v;t.model=r.q.model;t.option=r.q.option;t.address=true;t.unsubscribed=false;return t;}
    private static Evaluation evaluate(State s){
        Evaluation e=new Evaluation();e.extractionFailed=s.mock.complete!=true||s.mock.targets==null;
        if(s.customers.size()>50||s.events.size()>150)e.globalErrors.add('실습 처리 한도 초과');
        if(String.isBlank(s.subject))e.globalErrors.add('캠페인 기준 제목 없음');
        List<Target> rows=e.extractionFailed?new List<Target>():s.mock.targets;
        if(rows.size()>50)e.globalErrors.add('가상 MC 처리 한도 초과');
        Set<String> keys=new Set<String>();for(Customer c:s.customers)keys.add(c.key);for(Target t:rows){if(t==null)e.globalErrors.add('MC 원본 행 누락');else keys.add(t.key);}
        List<String> ordered=new List<String>(keys);ordered.sort();Integer expected=0,different=0,mismatch=0,held=0;
        for(String key:ordered){
            RecordResult r=new RecordResult();r.key=key;List<Customer> owners=new List<Customer>();
            for(Customer c:s.customers)if(same(c.key,key))owners.add(c);
            r.known=owners.size()==1;
            if(!owners.isEmpty())r.customer=owners[0];else{r.customer=new Customer();r.customer.key=key;r.customer.name='미등록 고객';}
            Integer newestCount=0;
            if(r.known)for(Quote q:s.events)if(same(q.id,r.customer.id)&&same(q.quote,r.customer.quote)){
                if(r.q==null||(q.v!=null&&(r.q.v==null||q.v>r.q.v))){r.q=q;newestCount=1;}else if(q.v==r.q.v)newestCount++;
            }
            if(!r.known)r.excluded.add('CRM 고객 대응 없음');else{
                if(r.customer.visited!=true)r.excluded.add('방문 미완료');if(r.customer.consent!=true)r.excluded.add('수신 미동의');if(r.q==null)r.excluded.add('견적 미확인');
            }
            r.expected=r.known&&r.excluded.isEmpty();
            for(Target t:rows)if(t!=null&&same(t.key,key))r.targets.add(t);
            r.target=r.targets.size()==1?r.targets[0]:null;r.included=e.extractionFailed?null:!r.targets.isEmpty();r.different=e.extractionFailed?null:r.expected!=r.included;r.email=s.mock.emails.get(key);
            if(e.extractionFailed){r.errors.add('MC 명단 추출 실패');r.unavailable=true;}
            else{
                if(String.isBlank(key))r.errors.add('구독자 키 누락');
                if(owners.size()>1)r.errors.add('CRM 구독자 키 중복');if(r.targets.size()>1)r.errors.add('MC 구독자 키 중복');
                if(r.different)r.errors.add(r.expected?'CRM에만 있음':'MC에만 있음');
                if(r.known&&r.customer.visited==true&&r.customer.consent==true&&(r.q==null||r.q.v==null||r.q.v<1||String.isBlank(r.q.model)||String.isBlank(r.q.option)||newestCount!=1)){r.errors.add('최신 CRM 견적 미확인 또는 중복');r.unavailable=true;}
                if(r.expected&&r.target!=null&&r.q!=null){
                    if(r.target.address!=true||r.target.unsubscribed!=false)r.errors.add('이메일 발송 불가');
                    r.inputMismatch=!same(r.target.quote,r.q.quote)||r.target.v!=r.q.v||!same(r.target.model,r.q.model)||!same(r.target.option,r.q.option);
                    if(r.inputMismatch)r.errors.add('MC 개인화 입력 불일치');
                    if(r.email==null){r.errors.add('이메일 결과 누락');r.unavailable=true;}
                    else{
                        if(String.isBlank(r.email.subject)){r.errors.add('이메일 제목 누락');r.unavailable=true;}else if(!same(r.email.subject,s.subject)){r.errors.add('이메일 제목 불일치');r.mismatch=true;}
                        if(String.isBlank(r.email.body)){r.errors.add('이메일 본문 누락');r.unavailable=true;}else if(!same(r.email.body,body(r.q.model,r.q.option))){r.errors.add('이메일 본문 불일치');r.mismatch=true;}
                        if(r.email.v!=r.q.v)r.errors.add('이메일 견적 버전 불일치');
                    }
                }
            }
            r.errors.addAll(e.globalErrors);if(!e.globalErrors.isEmpty())r.unavailable=true;
            if(r.expected){expected++;r.expectedSubject=s.subject;r.expectedBody=body(r.q.model,r.q.option);}
            if(r.different==true)different++;if(r.mismatch)mismatch++;if(!r.errors.isEmpty())held++;
            e.unavailable=e.unavailable||r.unavailable;
            r.label=!r.errors.isEmpty()?(r.unavailable?'검증 불가':'발송 보류'):r.expected?'일치':'정상 제외';e.records.add(r);
        }
        Set<String> targetKeys=new Set<String>();for(Target t:rows)if(t!=null)targetKeys.add(t.key);
        e.unavailable=e.unavailable||e.extractionFailed||!e.globalErrors.isEmpty();e.rawRows=e.extractionFailed?null:rows.size();
        e.metrics=new List<Integer>{expected,e.extractionFailed?null:targetKeys.size(),e.extractionFailed?null:different,e.extractionFailed?null:mismatch,e.extractionFailed?null:held};
        e.verdict=e.unavailable?'검증 불가':held>0?'발송 보류':targetKeys.isEmpty()?'대상 없음':'검증 통과';
        e.fingerprint=EncodingUtil.convertToHex(Crypto.generateDigest('SHA-256',Blob.valueOf(JSON.serialize(s))));return e;
    }
    private static void log(MC_Run__c run,String kind,String decision,State s,Evaluation e,String ref,String detail){
        MC_Audit__c row=new MC_Audit__c(Run__c=run.Id,Kind__c=kind,Decision__c=decision,Revision__c=s.revision,Fingerprint__c=e.fingerprint,Review_Ref__c=ref,Payload__c=JSON.serialize(new Map<String,Object>{'ruleVersion'=>'20261208-mc-server-v1','state'=>s,'evaluation'=>e,'detail'=>detail}));
        if(kind=='Approval')row.Approval_Key__c=String.valueOf(run.Id)+':'+e.fingerprint;
        writingAudit=true;try{insert row;}finally{writingAudit=false;}
    }
    private static Map<String,Object> readState(Id id){
        MC_Run__c run=getRun(id);State s=readSource(run);Evaluation e=evaluate(s);
        List<MC_Audit__c> history=[SELECT Id,Name,Kind__c,Decision__c,Revision__c,Fingerprint__c,Review_Ref__c,CreatedDate,CreatedById,Payload__c FROM MC_Audit__c WHERE Run__c=:id ORDER BY CreatedDate DESC,Id DESC LIMIT 100];
        MC_Audit__c latest;String approval;
        for(MC_Audit__c h:history){if(latest==null&&h.Kind__c=='Validation')latest=h;if(h.Kind__c=='Approval'&&h.Fingerprint__c==e.fingerprint)approval=h.Id;}
        Boolean current=latest!=null&&latest.Fingerprint__c==e.fingerprint&&latest.Revision__c==run.Revision__c;
        return new Map<String,Object>{'runId'=>run.Id,'name'=>run.Name,'state'=>s,'evaluation'=>e,'history'=>history,'latestReview'=>latest,'reviewCurrent'=>current,'approvalId'=>approval,'canApprove'=>current&&e.verdict=='검증 통과','canOperate'=>FeatureManagement.checkPermission('MC_Operate')};
    }
    private static Id seed(String scenario){
        if(!new Set<String>{'stale','healthy','unknown','duplicate','subject','extraction','missing'}.contains(scenario))scenario='stale';
        MC_Run__c run=new MC_Run__c(Demo__c=true,Scenario__c=scenario,Subject__c='전시장 방문 후 견적 안내');insert run;
        MC_Customer__c a=new MC_Customer__c(Run__c=run.Id,Subscriber_Key__c='S-101',Display_Name__c='고객 A',Quote_Key__c='Q-4101',Visited__c=true,Consent__c=true);
        MC_Customer__c b=new MC_Customer__c(Run__c=run.Id,Subscriber_Key__c='S-102',Display_Name__c='고객 B',Quote_Key__c='Q-4102',Visited__c=false,Consent__c=false);insert new List<MC_Customer__c>{a,b};
        insert new List<MC_Quote__c>{new MC_Quote__c(Customer__c=a.Id,Quote_Key__c='Q-4101',Version__c=3,Model__c='전기 SUV',Options__c='파노라마 루프'),new MC_Quote__c(Customer__c=a.Id,Quote_Key__c='Q-4101',Version__c=2,Model__c='전기 SUV',Options__c='열선 패키지'),new MC_Quote__c(Customer__c=b.Id,Quote_Key__c='Q-4102',Version__c=1,Model__c='전기 세단',Options__c='기본 사양')};
        Target t=new Target();t.row='MOCK-1';t.key='S-101';t.quote='Q-4101';t.v=scenario=='stale'?2:3;t.model='전기 SUV';t.option=scenario=='stale'?'열선 패키지':'파노라마 루프';t.address=true;t.unsubscribed=false;
        Email email=new Email();email.v=t.v;email.subject=scenario=='subject'?'이전 프로모션 안내':run.Subject__c;email.body=scenario=='missing'?null:body(t.model,t.option);email.generated=String.valueOf(Datetime.now());
        Mock mock=new Mock();mock.complete=scenario!='extraction';mock.targets=new List<Target>{t};mock.emails=new Map<String,Email>{'S-101'=>email};
        if(scenario=='unknown'||scenario=='duplicate'){Target extra=(Target)JSON.deserialize(JSON.serialize(t),Target.class);extra.row='MOCK-2';if(scenario=='unknown')extra.key='S-999';mock.targets.add(extra);}
        if(scenario=='extraction')mock.targets=null;
        run.Mock__c=JSON.serialize(mock);update run;return run.Id;
    }
}
