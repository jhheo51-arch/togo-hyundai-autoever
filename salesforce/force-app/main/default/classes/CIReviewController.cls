/** Isolated fictional reservation fixtures persisted and executed in Salesforce. */
public with sharing class CIReviewController {
    public static Boolean writingAudit {get;private set;}
    public static Boolean writingRun {get;private set;}
    public class ReviewException extends Exception {}
    public class Row {public String key,market,dealer,customer,reservation;public Datetime scheduled;}
    public class Change {public String key,market;public Row beforeRow,afterRow;}
    public class Check {public String title,detail;public Boolean pass;public Check(String t,Boolean p,String d){title=t;pass=p;detail=d;}}
    public class Evaluation {
        public String verdict,fingerprint;public Boolean comparable;
        public List<Check> checks=new List<Check>();
        public List<Change> changes,planned,unexpected=new List<Change>(),missing=new List<Change>(),independent;
    }
    public class State {
        public CI_Run__c run;public Map<String,List<Row>> sources=new Map<String,List<Row>>();
        public List<CI_Row__c> raw;public List<String> errors=new List<String>();
    }
    private static final Set<String> SOURCES=new Set<String>{'Input','CandidateInput','Dealer','Baseline','Candidate'};
    public static void requireOperator(){if(!FeatureManagement.checkPermission('CI_Operate'))throw new ReviewException('법인 변경 검사 운영자 권한이 없습니다.');}
    private static void requireRead(){
        if(!FeatureManagement.checkPermission('CI_Read'))throw new ReviewException('법인 변경 검사 조회 권한이 없습니다.');
        for(Schema.SObjectType t:new List<Schema.SObjectType>{CI_Run__c.SObjectType,CI_Row__c.SObjectType,CI_Audit__c.SObjectType}){
            if(!t.getDescribe().isAccessible())throw new ReviewException('필수 객체 조회 권한이 없습니다.');
            for(String f:t.getDescribe().fields.getMap().keySet())if(f.endsWith('__c')&&!t.getDescribe().fields.getMap().get(f).getDescribe().isAccessible())throw new ReviewException('필수 필드 조회 권한이 없습니다.');
        }
    }
    public static void touchRuns(Set<Id> ids){requireOperator();List<CI_Run__c> parents=[SELECT Id FROM CI_Run__c WHERE Id IN :ids FOR UPDATE];update parents;}
    private static String str(Map<String,Object> p,String k){return (String)p.get(k);}
    private static Boolean same(String a,String b){return a==null?b==null:a.equals(b);}
    private static String digest(String value){return EncodingUtil.convertToHex(Crypto.generateDigest('SHA-256',Blob.valueOf(value)));}
    private static String rowText(Row r){return r==null?'null':JSON.serialize(new List<Object>{r.key,r.market,r.dealer,r.customer,r.reservation,r.scheduled});}
    private static String hash(List<Row> rows){List<String> values=new List<String>();for(Row r:rows)values.add(rowText(r));values.sort();return digest(JSON.serialize(values));}
    private static Row row(String market,String reservation,Integer hour){Row r=new Row();r.market=market;r.dealer=market=='JP'?'J01':'I01';r.customer=market=='JP'?'A':'B';r.reservation=reservation;r.key=market+':'+r.dealer+':'+reservation;r.scheduled=Datetime.newInstanceGmt(2026,12,8,hour,0,0);return r;}
    private static List<Row> copyRows(List<Row> rows){return (List<Row>)JSON.deserialize(JSON.serialize(rows),List<Row>.class);}
    private static List<Change> diff(List<Row> beforeRows,List<Row> afterRows){
        Map<String,Row> a=new Map<String,Row>(),b=new Map<String,Row>();for(Row r:beforeRows)a.put(r.key,r);for(Row r:afterRows)b.put(r.key,r);
        Set<String> keys=new Set<String>();keys.addAll(a.keySet());keys.addAll(b.keySet());List<String> ordered=new List<String>(keys);ordered.sort();List<Change> out=new List<Change>();
        for(String key:ordered)if(!same(rowText(a.get(key)),rowText(b.get(key)))){Change c=new Change();c.key=key;c.beforeRow=a.get(key);c.afterRow=b.get(key);c.market=(c.afterRow==null?c.beforeRow:c.afterRow).market;out.add(c);}return out;
    }
    private static Boolean containsChange(List<Change> listValue,Change wanted){for(Change c:listValue)if(same(c.key,wanted.key)&&same(rowText(c.beforeRow),rowText(wanted.beforeRow))&&same(rowText(c.afterRow),rowText(wanted.afterRow)))return true;return false;}
    private static List<Row> applyContract(List<Row> input,List<Change> plan){
        Map<String,Row> out=new Map<String,Row>();for(Row r:copyRows(input))out.put(r.key,r);
        for(Change c:plan){if(!same(c.market,'JP')||!same(rowText(out.get(c.key)),rowText(c.beforeRow)))throw new ReviewException('동결된 일본 변경 명세의 이전 값과 입력이 다릅니다. 새 변경 계획이 필요합니다.');if(c.afterRow==null)out.remove(c.key);else out.put(c.key,c.afterRow);}
        return out.values();
    }
    private static CI_Run__c getRun(Id runId){return [SELECT Id,Name,Revision__c,Demo__c,Complete__c,Plan__c,Target_Date__c,Cutoff__c,Scenario__c,Rule_Mode__c,Baseline_Input_Hash__c,Candidate_Input_Hash__c,Baseline_Output_Hash__c,Candidate_Output_Hash__c FROM CI_Run__c WHERE Id=:runId];}
    private static State readSource(Id runId){
        State s=new State();s.run=getRun(runId);for(String source:SOURCES)s.sources.put(source,new List<Row>());
        s.raw=[SELECT Id,Source__c,Market__c,Dealer__c,Customer_Key__c,Reservation_Key__c,Scheduled__c,Active__c,Storage_Key__c FROM CI_Row__c WHERE Run__c=:runId ORDER BY Source__c,Storage_Key__c,Id LIMIT 201];
        if(s.raw.size()>200)s.errors.add('실습 처리 한도 초과');Set<String> keys=new Set<String>();
        for(CI_Row__c record:s.raw){
            if(!SOURCES.contains(record.Source__c)){s.errors.add('알 수 없는 원본 구분');continue;}if(!record.Active__c)continue;
            Row r=new Row();r.market=record.Market__c;r.dealer=record.Dealer__c;r.customer=record.Customer_Key__c;r.reservation=record.Reservation_Key__c;r.scheduled=record.Scheduled__c;r.key=r.market+':'+r.dealer+':'+r.reservation;
            String k=record.Source__c+':'+r.key;
            if(keys.contains(k))s.errors.add('원본별 예약 키 중복: '+k);keys.add(k);
            if(String.isBlank(r.customer)||String.isBlank(r.reservation)||r.scheduled==null||!new Set<String>{'JP','ID'}.contains(r.market)||!same(r.dealer,r.market=='JP'?'J01':'I01'))s.errors.add('필수 값 또는 법인 범위 오류');
            else if(r.scheduled.format('yyyy-MM-dd',r.market=='JP'?'Asia/Tokyo':'Asia/Jakarta')!=String.valueOf(s.run.Target_Date__c))s.errors.add('검사 대상 현지 날짜 불일치');
            s.sources.get(record.Source__c).add(r);
        }
        for(String source:SOURCES)if(s.sources.get(source).isEmpty())s.errors.add(source+' 원본 없음');return s;
    }
    private static Evaluation evaluate(State s){
        Evaluation e=new Evaluation();e.planned=(List<Change>)JSON.deserialize(s.run.Plan__c,List<Change>.class);
        e.changes=diff(s.sources.get('Baseline'),s.sources.get('Candidate'));e.independent=diff(s.sources.get('Candidate'),s.sources.get('Dealer'));
        for(Change c:e.changes)if(!containsChange(e.planned,c))e.unexpected.add(c);for(Change c:e.planned)if(!containsChange(e.changes,c))e.missing.add(c);
        Boolean inputOk=hash(s.sources.get('Input'))==s.run.Baseline_Input_Hash__c&&hash(s.sources.get('CandidateInput'))==s.run.Candidate_Input_Hash__c&&s.run.Baseline_Input_Hash__c==s.run.Candidate_Input_Hash__c;
        Boolean sealed=hash(s.sources.get('Baseline'))==s.run.Baseline_Output_Hash__c&&hash(s.sources.get('Candidate'))==s.run.Candidate_Output_Hash__c;
        e.comparable=inputOk&&sealed;
        e.checks.add(new Check('같은 입력과 실행 결과',e.comparable,!inputOk?'현행과 변경 규칙의 입력이 다르거나 입력이 변경됐습니다.':!sealed?'저장된 실행 결과가 실행 이후 변경됐습니다.':'동일 입력, 서버 실행 결과 해시 일치'));
        e.checks.add(new Check('검사 범위와 추출 완전성',s.run.Complete__c&&s.errors.isEmpty(),s.run.Complete__c?String.join(s.errors,' / '):'추출 미완료'));
        e.checks.add(new Check('예상 밖 변경 없음',e.unexpected.isEmpty(),'명세 밖 변경 '+e.unexpected.size()+'건'));
        e.checks.add(new Check('사전 변경 명세 충족',e.missing.isEmpty(),'미충족 명세 '+e.missing.size()+'건'));
        e.checks.add(new Check('독립 딜러 원본 일치',e.independent.isEmpty(),'원본 불일치 '+e.independent.size()+'건'));
        e.verdict='기술 검증 통과';for(Check c:e.checks)if(!c.pass)e.verdict='배포 보류';
        e.fingerprint=digest(JSON.serialize(s));return e;
    }
    private static void storeRows(Id runId,String source,List<Row> wanted){
        Map<String,CI_Row__c> old=new Map<String,CI_Row__c>();for(CI_Row__c r:[SELECT Id,Storage_Key__c,Active__c FROM CI_Row__c WHERE Run__c=:runId AND Source__c=:source])old.put(r.Storage_Key__c,r);
        List<CI_Row__c> writes=new List<CI_Row__c>();for(Row r:wanted){String k=runId+':'+source+':'+r.key;CI_Row__c target=old.remove(k);if(target==null)target=new CI_Row__c(Run__c=runId,Source__c=source,Storage_Key__c=k);target.Market__c=r.market;target.Dealer__c=r.dealer;target.Customer_Key__c=r.customer;target.Reservation_Key__c=r.reservation;target.Scheduled__c=r.scheduled;target.Active__c=true;writes.add(target);}
        for(CI_Row__c r:old.values()){r.Active__c=false;writes.add(r);}upsert writes;
    }
    private static void execute(Id runId,String mode){
        State s=readSource(runId);List<Row> input=s.sources.get('Input'),candidateInput=copyRows(input);
        if(mode=='DifferentInput')for(Row r:candidateInput)if(r.market=='ID')r.scheduled=r.scheduled.addHours(1);
        List<Row> output=mode=='NoChange'?copyRows(candidateInput):applyContract(candidateInput,(List<Change>)JSON.deserialize(s.run.Plan__c,List<Change>.class));
        if(mode=='Regression'||mode=='JPShift')for(Row r:output)if(r.market==(mode=='Regression'?'ID':'JP'))r.scheduled=r.scheduled.addHours(1);
        storeRows(runId,'CandidateInput',candidateInput);storeRows(runId,'Baseline',input);storeRows(runId,'Candidate',output);
        CI_Run__c run=getRun(runId);run.Rule_Mode__c=mode;run.Baseline_Input_Hash__c=hash(input);run.Candidate_Input_Hash__c=hash(candidateInput);run.Baseline_Output_Hash__c=hash(input);run.Candidate_Output_Hash__c=hash(output);
        writingRun=true;try{update run;}finally{writingRun=false;}
    }
    private static Id seed(String scenario){
        if(!new Set<String>{'release_regression','release_ok','jp_unexpected','both_wrong','input_mismatch'}.contains(scenario))scenario='release_regression';
        List<Row> input=new List<Row>{row('JP','R1',1),row('JP','R2',5),row('ID','R3',3)};
        if(scenario=='both_wrong')input.remove(1);
        List<Row> dealer=new List<Row>{row('JP','R2',5),row('ID','R3',3)};List<Change> plan=new List<Change>();for(Change c:diff(input,dealer))if(c.market=='JP')plan.add(c);
        CI_Run__c run=new CI_Run__c(Demo__c=true,Complete__c=true,Plan__c=JSON.serialize(plan),Target_Date__c=Date.newInstance(2026,12,8),Cutoff__c=Datetime.now(),Scenario__c=scenario);
        writingRun=true;try{insert run;}finally{writingRun=false;}
        storeRows(run.Id,'Input',input);storeRows(run.Id,'Dealer',dealer);
        execute(run.Id,scenario=='release_ok'?'Fixed':scenario=='jp_unexpected'?'JPShift':scenario=='both_wrong'?'NoChange':scenario=='input_mismatch'?'DifferentInput':'Regression');return run.Id;
    }
    private static void log(State s,Evaluation e,String kind,String decision,String reference,String reason){
        CI_Audit__c audit=new CI_Audit__c(Run__c=s.run.Id,Kind__c=kind,Decision__c=decision,Fingerprint__c=e.fingerprint,Revision__c=s.run.Revision__c,Review_Ref__c=reference,Payload__c=JSON.serialize(new Map<String,Object>{'state'=>s,'evaluation'=>e,'reason'=>reason}));
        if(kind=='Report')audit.Report_Key__c=s.run.Id+':'+e.fingerprint;
        writingAudit=true;try{insert audit;}finally{writingAudit=false;}
    }
    private static Map<String,Object> response(Id runId,String message){
        State s=readSource(runId);Evaluation e=evaluate(s);List<CI_Audit__c> audits=[SELECT Id,CreatedDate,Kind__c,Decision__c,Fingerprint__c,Revision__c,Review_Ref__c,Payload__c FROM CI_Audit__c WHERE Run__c=:runId ORDER BY CreatedDate DESC,Id DESC LIMIT 100];
        CI_Audit__c latest;for(CI_Audit__c a:audits)if(a.Kind__c=='Validation'){latest=a;break;}
        return new Map<String,Object>{'state'=>s,'evaluation'=>e,'audits'=>audits,'review'=>latest,'current'=>latest!=null&&latest.Revision__c==s.run.Revision__c&&latest.Fingerprint__c==e.fingerprint,'canOperate'=>FeatureManagement.checkPermission('CI_Operate'),'message'=>message};
    }
    @RemoteAction public static String command(String action,String payload){
        requireRead();if(!new Set<String>{'read','createDemo','review','plan','apply','tamper','save'}.contains(action))throw new ReviewException('지원하지 않는 작업입니다.');if(action!='read')requireOperator();
        Map<String,Object> p=(Map<String,Object>)JSON.deserializeUntyped(payload);Id runId;
        if(action=='createDemo')runId=seed(str(p,'scenario'));else if(String.isNotBlank(str(p,'runId')))runId=(Id)str(p,'runId');else{List<CI_Run__c> recent=[SELECT Id FROM CI_Run__c WHERE Demo__c=true ORDER BY CreatedDate DESC LIMIT 1];if(recent.isEmpty())return JSON.serialize(new Map<String,Object>{'empty'=>true});runId=recent[0].Id;}
        List<CI_Run__c> locked=[SELECT Id FROM CI_Run__c WHERE Id=:runId FOR UPDATE];if(locked.isEmpty())throw new ReviewException('조회 가능한 검사 작업이 없습니다.');State s=readSource(runId);Evaluation e=evaluate(s);String message;
        if(action=='createDemo'||action=='review'){log(s,e,'Validation',e.verdict,null,null);message='서버 검사 완료: '+e.verdict;}
        else if(action=='plan'){Map<String,Object> out=response(runId,'수정 규칙 실행 전 미리보기입니다.');out.put('preview',diff(s.sources.get('Candidate'),applyContract(s.sources.get('Input'),e.planned)));out.put('planFingerprint',e.fingerprint);return JSON.serialize(out);}
        else if(action=='apply'){
            if(!same(str(p,'fingerprint'),e.fingerprint)){log(s,e,'Rejected','수정 거절',null,'미리보기 후 원본 변경');message='수정 거절: 원본을 다시 조회하고 미리보기를 여세요.';}
            else{execute(runId,'Fixed');log(s,e,'Execution','수정 규칙 재실행',null,'실행 전 원본과 보류 사유 보존');message='같은 입력으로 수정 규칙을 다시 실행했습니다. 전체 재검사가 필요합니다.';}
        }else if(action=='tamper'){
            if(!s.run.Demo__c)throw new ReviewException('가상 예약 실습에서만 변경할 수 있습니다.');CI_Row__c r=[SELECT Id,Scheduled__c FROM CI_Row__c WHERE Run__c=:runId AND Source__c='Candidate' AND Market__c='ID' AND Active__c=true LIMIT 1];r.Scheduled__c=r.Scheduled__c.addHours(1);update r;log(s,e,'Mutation','변경안 변조 실습',null,'변경 전 원본 보존');message='변경안 레코드가 바뀌었습니다. 이전 통과를 확정하면 서버에서 거절합니다.';
        }else if(action=='save'){
            String ref=str(p,'reviewId');List<CI_Audit__c> checks=[SELECT Id,Kind__c,Fingerprint__c,Revision__c,Decision__c FROM CI_Audit__c WHERE Id=:ref AND Run__c=:runId LIMIT 1];
            Boolean valid=checks.size()==1&&checks[0].Kind__c=='Validation'&&checks[0].Revision__c==s.run.Revision__c&&same(checks[0].Fingerprint__c,e.fingerprint)&&same(checks[0].Decision__c,e.verdict);
            if(!valid){log(s,e,'Rejected','판정 확정 거절',ref,'검사 후 원본 또는 실행 결과 변경');message='서버 확정 거절: 이전 검사는 무효입니다. 다시 검사하세요.';}
            else{String k=runId+':'+e.fingerprint;List<CI_Audit__c> saved=[SELECT Id FROM CI_Audit__c WHERE Report_Key__c=:k LIMIT 1];if(saved.isEmpty())log(s,e,'Report',e.verdict,ref,'운영 배포 승인과 별개인 기술 판정 기록');message=saved.isEmpty()?'판정 기록을 확정했습니다. 운영 환경에 배포하지 않습니다.':'이미 확정된 판정입니다. 중복 기록을 만들지 않았습니다.';}
        }
        return JSON.serialize(response(runId,message));
    }
}
