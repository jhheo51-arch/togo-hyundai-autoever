"""Generate isolated MC demo metadata; keep the public mock and TD module intact."""
from pathlib import Path
import re
root=Path(__file__).resolve().parents[1]; base=root/'force-app/main/default'
ns='xmlns="http://soap.sforce.com/2006/04/metadata"'
def put(p,s): p.parent.mkdir(parents=True,exist_ok=True);p.write_text(s,encoding='utf-8')
def xml(tag,s): return f'<?xml version="1.0" encoding="UTF-8"?><{tag} {ns}>{s}</{tag}>'
def field(obj,name,kind,extra=''):
    put(base/f'objects/{obj}/fields/{name}.field-meta.xml',xml('CustomField',f'<fullName>{name}</fullName><label>{name[:-3].replace("_"," ")}</label><type>{kind}</type>{extra}'))
def text(obj,name,n=100):field(obj,name,'Text',f'<length>{n}</length>')
def flag(obj,name,default='false'):field(obj,name,'Checkbox',f'<defaultValue>{default}</defaultValue>')
def number(obj,name):field(obj,name,'Number','<precision>18</precision><scale>0</scale><defaultValue>0</defaultValue>')
def master(obj,name,parent,relation):field(obj,name,'MasterDetail',f'<referenceTo>{parent}</referenceTo><relationshipLabel>{relation}</relationshipLabel><relationshipName>{relation}</relationshipName><reparentableMasterDetail>false</reparentableMasterDetail><writeRequiresMasterRead>false</writeRequiresMasterRead>')
objects={'MC_Run__c':'MC 발송 검수 작업','MC_Customer__c':'MC 실습 CRM 고객','MC_Quote__c':'MC 실습 CRM 견적','MC_Audit__c':'MC 발송 검수 이력'}
for obj,label in objects.items():
    share='ReadWrite' if obj=='MC_Run__c' else 'ControlledByParent'
    put(base/f'objects/{obj}/{obj}.object-meta.xml',xml('CustomObject',f'<deploymentStatus>Deployed</deploymentStatus><label>{label}</label><nameField><displayFormat>MC-{{000000}}</displayFormat><label>번호</label><type>AutoNumber</type></nameField><pluralLabel>{label}</pluralLabel><sharingModel>{share}</sharingModel>'))
number('MC_Run__c','Revision__c');flag('MC_Run__c','Demo__c','true');text('MC_Run__c','Scenario__c',30);text('MC_Run__c','Subject__c',255)
field('MC_Run__c','Mock__c','LongTextArea','<length>131072</length><visibleLines>5</visibleLines>')
master('MC_Customer__c','Run__c','MC_Run__c','Customers')
for name in ['Subscriber_Key__c','Display_Name__c','Quote_Key__c']:text('MC_Customer__c',name)
flag('MC_Customer__c','Consent__c');flag('MC_Customer__c','Visited__c')
master('MC_Quote__c','Customer__c','MC_Customer__c','Quotes')
for name in ['Quote_Key__c','Model__c','Options__c']:text('MC_Quote__c',name)
number('MC_Quote__c','Version__c')
master('MC_Audit__c','Run__c','MC_Run__c','Audits')
for name,size in [('Kind__c',25),('Decision__c',40),('Fingerprint__c',64),('Review_Ref__c',18)]:text('MC_Audit__c',name,size)
number('MC_Audit__c','Revision__c')
field('MC_Audit__c','Payload__c','LongTextArea','<length>131072</length><visibleLines>5</visibleLines>')
field('MC_Audit__c','Approval_Key__c','Text','<length>100</length><externalId>true</externalId><unique>true</unique>')
for perm in ['MC_Read','MC_Operate']:put(base/f'customPermissions/{perm}.customPermission-meta.xml',xml('CustomPermission',f'<label>{perm}</label><isLicensed>false</isLicensed>'))
for name,write in [('MC_Viewer',False),('MC_Operator',True)]:
    body=f'<label>MC 검수 {"운영자" if write else "조회자"}</label><classAccesses><apexClass>MCReviewController</apexClass><enabled>true</enabled></classAccesses><pageAccesses><apexPage>MCReview</apexPage><enabled>true</enabled></pageAccesses>'
    for perm in ['MC_Read']+(['MC_Operate'] if write else []):body+=f'<customPermissions><enabled>true</enabled><name>{perm}</name></customPermissions>'
    for obj in objects:
        enabled=str(write and obj!='MC_Audit__c').lower()
        body+=f'<objectPermissions><allowCreate>{enabled}</allowCreate><allowDelete>false</allowDelete><allowEdit>{enabled}</allowEdit><allowRead>true</allowRead><modifyAllRecords>false</modifyAllRecords><object>{obj}</object><viewAllRecords>false</viewAllRecords></objectPermissions>'
        for f in (base/f'objects/{obj}/fields').glob('*.xml'):
            namefield=f.name.split('.')[0]
            if namefield in ['Run__c','Customer__c']:continue
            body+=f'<fieldPermissions><editable>{enabled}</editable><field>{obj}.{namefield}</field><readable>true</readable></fieldPermissions>'
    body=''.join(m.group(0) for tag in ['classAccesses','customPermissions','fieldPermissions','label','objectPermissions','pageAccesses'] for m in re.finditer(f'<{tag}>.*?</{tag}>',body))
    put(base/f'permissionsets/{name}.permissionset-meta.xml',xml('PermissionSet',body))
for folder,tag,ext in [('classes','ApexClass','cls'),('triggers','ApexTrigger','trigger')]:
    for p in (base/folder).glob('MC*.'+ext):put(Path(str(p)+'-meta.xml'),xml(tag,'<apiVersion>62.0</apiVersion><status>Active</status>'))
if (root/'ui/mc-live.js').exists():
    put(base/'staticresources/MCLive.resource',(root/'ui/mc-live.js').read_text(encoding='utf-8'))
    put(base/'staticresources/MCLive.resource-meta.xml',xml('StaticResource','<cacheControl>Private</cacheControl><contentType>application/javascript</contentType>'))
html=(root.parent/'mc-review-20261208-v1/index.html').read_text(encoding='utf-8').replace('<!doctype html>','')
html=re.sub(r'<script src=.*?</script>','',html)
html=re.sub(r'<link rel="stylesheet" href="style.css[^>]+>','<link rel="stylesheet" href="{!URLFOR($Resource.TDBrand)}"/>',html)
html=re.sub(r'<nav class="suite-nav".*?</nav>','<nav class="suite-nav" aria-label="Salesforce 연결판 이동"><a href="/apex/MCReview" aria-current="page">1 발송 검증</a><a href="/apex/TDReview">2 시승 대조</a><a href="/apex/CIReview">3 변경 영향</a></nav>',html)
html=html.replace('<select id="scenario"></select>','<select id="scenario"></select><button id="reload">서버 조회</button><button id="newDemo">새 실습</button>')
html=html.replace('가상 CRM / 가상 MC 이메일','Salesforce 실제 CRM 레코드 / 가상 MC 명단과 이메일 / 발송 없음').replace('사례 변경 시 이력 유지 / 새로 고침으로 초기화','검증과 승인 이력은 서버 보관')
html=html.replace('이메일 / 2026.12.07 도쿄','이메일 / 도쿄 / Developer Edition').replace('가상 동의 재수신','실습 동의 복원')
html=html.replace(' crossorigin',' crossorigin="anonymous"')
html=re.sub(r' hidden(?=[ >])',' hidden="hidden"',html)
for tag in ['link','meta']:html=re.sub(r'<'+tag+r'([^>]*)(?<!/)>',r'<'+tag+r'\1/>',html)
html=html.replace('</head>','<style>.scenario-control select{width:170px}.scenario-control button{font-size:14px;min-height:36px;padding:4px 10px}#metadata{font-size:14px;min-height:36px}#actions #contextAction{grid-column:1/-1;margin-top:0;order:3}#actions #review{order:4}#actions #sync,#actions #repair{order:1}#actions #generate{order:2}#actions.has-stale #contextAction,#actions.has-stale #review{grid-column:auto;font-size:16px}#nextAction{display:none}@media(max-width:750px){.scenario-control{flex-wrap:wrap}.scenario-control select{width:160px;flex:1}}</style></head>')
# Approval shares the action grid so an invalidation does not add an overflowing row.
html=html.replace('<button id="contextAction" hidden="hidden"></button>','')
html=html.replace('<div id="actions">','<div id="actions"><button id="contextAction" hidden="hidden"></button>')
html=html.replace('<div id="draft"></div>','<div id="draft"></div><button id="metadata">견적 버전만 맞추기 (반례)</button>')
bridge="""<script>window.sfInvoke=function(action,payload){return new Promise(function(resolve,reject){Visualforce.remoting.Manager.invokeAction('{!$RemoteAction.MCReviewController.command}',action,JSON.stringify(payload||{}),function(value,event){if(event.status){resolve(JSON.parse(value));}else{reject(new Error('Salesforce 요청 실패. 권한 또는 원본 상태를 확인하세요.'));}},{escape:false,timeout:30000});});};</script><script src="{!URLFOR($Resource.MCLive)}"></script>"""
html=html.replace('</body>',bridge+'</body>')
html=html.replace('</head>','<style>@media(min-width:1100px) and (max-height:800px){#history .history-summary{margin:6px 0}#history .history-proof{padding:6px 0}#history .history-exclusion{margin-top:6px;padding-top:6px}}</style></head>')
put(base/'pages/MCReview.page','<apex:page controller="MCReviewController" showHeader="false" sidebar="false" standardStylesheets="false" applyHtmlTag="false" applyBodyTag="false" docType="html-5.0" cache="false">'+html+'</apex:page>')
put(base/'pages/MCReview.page-meta.xml',xml('ApexPage','<apiVersion>62.0</apiVersion><label>MC 발송 사전 검증</label>'))
print('MC metadata generated')
