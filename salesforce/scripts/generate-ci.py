"""Build the isolated change-impact module and preserve the existing workbench layout."""
from pathlib import Path
import re
root=Path(__file__).resolve().parents[1];base=root/'force-app/main/default';ns='xmlns="http://soap.sforce.com/2006/04/metadata"'
def put(p,s):p.parent.mkdir(parents=True,exist_ok=True);p.write_text(s,encoding='utf-8')
def xml(tag,s):return f'<?xml version="1.0" encoding="UTF-8"?><{tag} {ns}>{s}</{tag}>'
def field(obj,name,kind,extra=''):put(base/f'objects/{obj}/fields/{name}.field-meta.xml',xml('CustomField',f'<fullName>{name}</fullName><label>{name[:-3].replace("_"," ")}</label><type>{kind}</type>{extra}'))
def text(obj,name,n=100):field(obj,name,'Text',f'<length>{n}</length>')
def number(obj,name):field(obj,name,'Number','<precision>18</precision><scale>0</scale><defaultValue>0</defaultValue>')
def flag(obj,name):field(obj,name,'Checkbox','<defaultValue>true</defaultValue>')
def long(obj,name):field(obj,name,'LongTextArea','<length>131072</length><visibleLines>5</visibleLines>')
objects={'CI_Run__c':'법인 변경 영향 작업','CI_Row__c':'법인 변경 검사 레코드','CI_Audit__c':'법인 변경 검사 이력'}
for obj,label in objects.items():
    sharing='ReadWrite' if obj=='CI_Run__c' else 'ControlledByParent'
    put(base/f'objects/{obj}/{obj}.object-meta.xml',xml('CustomObject',f'<deploymentStatus>Deployed</deploymentStatus><label>{label}</label><nameField><displayFormat>CI-{{000000}}</displayFormat><label>번호</label><type>AutoNumber</type></nameField><pluralLabel>{label}</pluralLabel><sharingModel>{sharing}</sharingModel>'))
number('CI_Run__c','Revision__c');flag('CI_Run__c','Demo__c');flag('CI_Run__c','Complete__c');long('CI_Run__c','Plan__c')
field('CI_Run__c','Target_Date__c','Date');field('CI_Run__c','Cutoff__c','DateTime')
for name in ['Scenario__c','Rule_Mode__c']:text('CI_Run__c',name,30)
for name in ['Baseline_Input_Hash__c','Candidate_Input_Hash__c','Baseline_Output_Hash__c','Candidate_Output_Hash__c']:text('CI_Run__c',name,64)
for obj,relation in [('CI_Row__c','Rows'),('CI_Audit__c','Audits')]:field(obj,'Run__c','MasterDetail',f'<referenceTo>CI_Run__c</referenceTo><relationshipLabel>{relation}</relationshipLabel><relationshipName>{relation}</relationshipName><reparentableMasterDetail>false</reparentableMasterDetail><writeRequiresMasterRead>false</writeRequiresMasterRead>')
for name,n in [('Source__c',20),('Market__c',2),('Dealer__c',20),('Customer_Key__c',40),('Reservation_Key__c',40)]:text('CI_Row__c',name,n)
field('CI_Row__c','Scheduled__c','DateTime');flag('CI_Row__c','Active__c')
field('CI_Row__c','Storage_Key__c','Text','<length>160</length><externalId>true</externalId><unique>true</unique>')
for name,n in [('Kind__c',25),('Decision__c',40),('Fingerprint__c',64),('Review_Ref__c',18)]:text('CI_Audit__c',name,n)
number('CI_Audit__c','Revision__c');long('CI_Audit__c','Payload__c')
field('CI_Audit__c','Report_Key__c','Text','<length>100</length><externalId>true</externalId><unique>true</unique>')
for perm in ['CI_Read','CI_Operate']:put(base/f'customPermissions/{perm}.customPermission-meta.xml',xml('CustomPermission',f'<label>{perm}</label><isLicensed>false</isLicensed>'))
for name,write in [('CI_Viewer',False),('CI_Operator',True)]:
    body=f'<label>법인 변경 검사 {"운영자" if write else "조회자"}</label><classAccesses><apexClass>CIReviewController</apexClass><enabled>true</enabled></classAccesses><pageAccesses><apexPage>CIReview</apexPage><enabled>true</enabled></pageAccesses>'
    for perm in ['CI_Read']+(['CI_Operate'] if write else []):body+=f'<customPermissions><enabled>true</enabled><name>{perm}</name></customPermissions>'
    for obj in objects:
        writable=str(write and obj!='CI_Audit__c').lower()
        body+=f'<objectPermissions><allowCreate>{writable}</allowCreate><allowDelete>false</allowDelete><allowEdit>{writable}</allowEdit><allowRead>true</allowRead><modifyAllRecords>false</modifyAllRecords><object>{obj}</object><viewAllRecords>false</viewAllRecords></objectPermissions>'
        for f in (base/f'objects/{obj}/fields').glob('*.xml'):
            namefield=f.name.split('.')[0]
            if namefield=='Run__c':continue
            body+=f'<fieldPermissions><editable>{writable}</editable><field>{obj}.{namefield}</field><readable>true</readable></fieldPermissions>'
    body=''.join(m.group(0) for tag in ['classAccesses','customPermissions','fieldPermissions','label','objectPermissions','pageAccesses'] for m in re.finditer(f'<{tag}>.*?</{tag}>',body))
    put(base/f'permissionsets/{name}.permissionset-meta.xml',xml('PermissionSet',body))
for folder,tag,ext in [('classes','ApexClass','cls'),('triggers','ApexTrigger','trigger')]:
    for p in (base/folder).glob('CI*.'+ext):put(Path(str(p)+'-meta.xml'),xml(tag,'<apiVersion>62.0</apiVersion><status>Active</status>'))
if (root/'ui/ci-live.js').exists():
    put(base/'staticresources/CILive.resource',(root/'ui/ci-live.js').read_text(encoding='utf-8'))
    put(base/'staticresources/CILive.resource-meta.xml',xml('StaticResource','<cacheControl>Private</cacheControl><contentType>application/javascript</contentType>'))
html=(root.parent/'change-impact-review/index.html').read_text(encoding='utf-8').replace('<!doctype html>','')
html=re.sub(r'<script src=.*?</script>','',html)
html=re.sub(r'<link rel="stylesheet" href="../mc-review[^>]+>','<link rel="stylesheet" href="{!URLFOR($Resource.TDBrand)}"/>',html)
html=re.sub(r'<link rel="stylesheet" href="../shared[^>]+>','<link rel="stylesheet" href="{!URLFOR($Resource.TDWorkbench)}"/>',html)
html=re.sub(r'<nav class="suite-nav".*?</nav>','<nav class="suite-nav" aria-label="Salesforce 연결판 이동"><a href="/apex/MCReview">1 발송 검증</a><a href="/apex/TDReview">2 시승 대조</a><a href="/apex/CIReview" aria-current="page">3 변경 영향</a></nav>',html)
html=html.replace('<select id="scenario"></select>','<select id="scenario"></select><button id="reload">서버 조회</button><button id="newDemo">새 실습</button>')
html=html.replace('가상 데이터 / 실제 Salesforce 연결, 안내 및 배포 없음','실제 Salesforce 레코드 / 가상 예약 / 운영 환경 배포 없음').replace('새로 고침 시 초기화 / 결과 저장은 JSON','규칙 실행과 검사 이력을 서버 보관').replace('전체 이력 저장','조회 이력 저장')
html=html.replace('변경 내용 반영','수정 규칙 재실행').replace('가상 원본 변경 수신','통과 후 변경안 변조 실습')
html=html.replace(' crossorigin',' crossorigin="anonymous"');html=re.sub(r' hidden(?=[ >])',' hidden="hidden"',html)
for tag in ['meta','link']:html=re.sub(r'<'+tag+r'([^>]*)(?<!/)>',r'<'+tag+r'\1/>',html)
html=html.replace('</head>','<style>.scenario-control select{width:180px}.scenario-control button{font-size:14px;min-height:36px;padding:4px 10px}.source-log-note{font-size:13px;color:var(--muted)}#history .data-table th,#history .data-table td{padding:5px 8px;font-size:15px}#history .data-table td small{display:inline;margin-left:8px;font-size:13px}.history-summary .table-note{margin:3px 0}.history-tools{margin-bottom:6px}#inspectorEvidence .check-row{padding:10px 0;line-height:1.35}#correction p{line-height:1.4;margin:0}.inspector .panel-heading{min-height:24px}@media(min-width:1100px) and (max-height:800px){#inspectorEvidence .check-row{padding:5px 0;font-size:15px}.inspector{padding:12px 14px}.inspector .panel-heading{min-height:22px}#correction p{font-size:14px}#rowDetail .data-table td,#rowDetail .data-table th{padding:3px 7px}}@media(max-width:750px){.scenario-control{flex-wrap:wrap}.scenario-control select{flex:1;width:160px}}</style></head>')
bridge="""<script>window.sfInvoke=function(action,payload){return new Promise(function(resolve,reject){Visualforce.remoting.Manager.invokeAction('{!$RemoteAction.CIReviewController.command}',action,JSON.stringify(payload||{}),function(value,event){if(event.status){resolve(JSON.parse(value));}else{reject(new Error('Salesforce 요청 실패. 권한과 입력 또는 변경 명세를 확인하세요.'));}},{escape:false,timeout:30000});});};</script><script src="{!URLFOR($Resource.CILive)}"></script>"""
html=html.replace('</body>',bridge+'</body>')
put(base/'pages/CIReview.page','<apex:page controller="CIReviewController" showHeader="false" sidebar="false" standardStylesheets="false" applyHtmlTag="false" applyBodyTag="false" docType="html-5.0" cache="false">'+html+'</apex:page>')
put(base/'pages/CIReview.page-meta.xml',xml('ApexPage','<apiVersion>62.0</apiVersion><label>법인별 변경 영향 검사</label>'))
print('CI metadata generated')
