"""Generate only this demo's metadata and copy the existing layout into Visualforce."""
from pathlib import Path
from xml.sax.saxutils import escape
import re

root = Path(__file__).resolve().parents[1]
base = root / 'force-app/main/default'
ns = 'xmlns="http://soap.sforce.com/2006/04/metadata"'
def put(path, text):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, encoding='utf-8')
def xml(tag, body): return f'<?xml version="1.0" encoding="UTF-8"?><{tag} {ns}>{body}</{tag}>'
def field(obj, name, kind, extra=''):
    put(base/f'objects/{obj}/fields/{name}.field-meta.xml', xml('CustomField', f'<fullName>{name}</fullName><label>{name[:-3].replace("_", " ")}</label><type>{kind}</type>{extra}'))
objects = {'TD_Batch__c':'시승 대조 작업', 'TD_Reservation__c':'시승 예약 원본', 'TD_Review__c':'시승 검사 이력', 'TD_Inbound__c':'외부 예약 수신'}
for obj, label in objects.items():
    sharing = 'ReadWrite' if obj == 'TD_Batch__c' else 'ControlledByParent'
    put(base/f'objects/{obj}/{obj}.object-meta.xml', xml('CustomObject', f'<deploymentStatus>Deployed</deploymentStatus><label>{label}</label><nameField><displayFormat>TD-{{000000}}</displayFormat><label>번호</label><type>AutoNumber</type></nameField><pluralLabel>{label}</pluralLabel><sharingModel>{sharing}</sharingModel>'))
field('TD_Batch__c','Revision__c','Number','<precision>18</precision><scale>0</scale><defaultValue>0</defaultValue>')
field('TD_Batch__c','Complete__c','Checkbox','<defaultValue>true</defaultValue>')
field('TD_Batch__c','Demo__c','Checkbox','<defaultValue>true</defaultValue>')
field('TD_Batch__c','Scope__c','Text','<length>80</length>')
field('TD_Batch__c','Target_Date__c','Date')
field('TD_Batch__c','Campaign__c','Lookup','<referenceTo>Campaign</referenceTo><relationshipLabel>시승 검토 작업</relationshipLabel><relationshipName>TDReviewBatches</relationshipName><deleteConstraint>Restrict</deleteConstraint>')
for obj, relation in [('TD_Reservation__c','Reservations'),('TD_Review__c','Reviews'),('TD_Inbound__c','InboundEvents')]:
    field(obj,'Batch__c','MasterDetail',f'<referenceTo>TD_Batch__c</referenceTo><relationshipLabel>{relation}</relationshipLabel><relationshipName>{relation}</relationshipName><reparentableMasterDetail>false</reparentableMasterDetail><writeRequiresMasterRead>false</writeRequiresMasterRead>')
for name, size in [('Source__c',20),('Customer_Key__c',80),('Reservation_Key__c',80),('Exclusion_Reason__c',255)]:
    field('TD_Reservation__c',name,'Text',f'<length>{size}</length>')
field('TD_Reservation__c','External_Key__c','Text','<length>160</length><externalId>true</externalId><unique>true</unique>')
field('TD_Reservation__c','Scheduled__c','DateTime')
field('TD_Reservation__c','Included__c','Checkbox','<defaultValue>true</defaultValue>')
for name,size in [('Kind__c',24),('Decision__c',40),('Fingerprint__c',64),('Review_Ref__c',18)]:
    field('TD_Review__c',name,'Text',f'<length>{size}</length>')
field('TD_Review__c','Revision__c','Number','<precision>18</precision><scale>0</scale>')
field('TD_Review__c','Payload__c','LongTextArea','<length>131072</length><visibleLines>5</visibleLines>')
field('TD_Review__c','Request_Key__c','Text','<length>100</length><externalId>true</externalId><unique>true</unique>')
field('TD_Batch__c','Fail_Next_Receive__c','Checkbox','<defaultValue>false</defaultValue>')
field('Contact','TD_Customer_Key__c','Text','<length>120</length><externalId>true</externalId><unique>true</unique>')
field('Contact','TD_Demo__c','Checkbox','<defaultValue>false</defaultValue>')
field('TD_Reservation__c','Contact__c','Lookup','<referenceTo>Contact</referenceTo><relationshipLabel>시승 예약</relationshipLabel><relationshipName>TDReservations</relationshipName><deleteConstraint>Restrict</deleteConstraint>')
field('TD_Reservation__c','Source_Version__c','Number','<precision>18</precision><scale>0</scale>')
field('TD_Reservation__c','Source_Hash__c','Text','<length>64</length>')
for name,size in [('External_Event_Id__c',80),('Reservation_Key__c',80),('Status__c',24),('Payload_Hash__c',64),('Message__c',255),('First_Error__c',255)]:field('TD_Inbound__c',name,'Text',f'<length>{size}</length>')
field('TD_Inbound__c','Event_Key__c','Text','<length>120</length><externalId>true</externalId><unique>true</unique>')
for name in ['Version__c','Attempts__c']:field('TD_Inbound__c',name,'Number','<precision>18</precision><scale>0</scale>')
field('TD_Inbound__c','Payload__c','LongTextArea','<length>32768</length><visibleLines>4</visibleLines>')
field('TD_Inbound__c','Last_Received__c','DateTime')
for name,obj,rel in [('Contact__c','Contact','TDInboundContacts'),('Reservation__c','TD_Reservation__c','TDInboundReservations')]:field('TD_Inbound__c',name,'Lookup',f'<referenceTo>{obj}</referenceTo><relationshipLabel>{rel}</relationshipLabel><relationshipName>{rel}</relationshipName><deleteConstraint>Restrict</deleteConstraint>')
for name in ['TD_Read','TD_Operate','TD_Receive']:
    put(base/f'customPermissions/{name}.customPermission-meta.xml',xml('CustomPermission',f'<label>{name}</label><isLicensed>false</isLicensed>'))
for name,write in [('TD_Viewer',False),('TD_Operator',True)]:
    body='<label>시승 대조 '+('운영자' if write else '조회자')+'</label><classAccesses><apexClass>TDReviewController</apexClass><enabled>true</enabled></classAccesses><pageAccesses><apexPage>TDReview</apexPage><enabled>true</enabled></pageAccesses>'
    for perm in ['TD_Read']+(['TD_Operate'] if write else []): body+=f'<customPermissions><enabled>true</enabled><name>{perm}</name></customPermissions>'
    for obj in objects:
        editable=write and obj not in ['TD_Review__c','TD_Inbound__c']
        flag=str(editable).lower()
        body+=f'<objectPermissions><allowCreate>{flag}</allowCreate><allowDelete>false</allowDelete><allowEdit>{flag}</allowEdit><allowRead>true</allowRead><modifyAllRecords>false</modifyAllRecords><object>{obj}</object><viewAllRecords>false</viewAllRecords></objectPermissions>'
        for f in (base/f'objects/{obj}/fields').glob('*.xml'):
            fieldname=f.name.split('.')[0]
            if fieldname=='Batch__c': continue
            field_editable=flag if fieldname!='Campaign__c' else 'false'
            body+=f'<fieldPermissions><editable>{field_editable}</editable><field>{obj}.{fieldname}</field><readable>true</readable></fieldPermissions>'
    body+='<objectPermissions><allowCreate>'+str(write).lower()+'</allowCreate><allowDelete>false</allowDelete><allowEdit>'+str(write).lower()+'</allowEdit><allowRead>true</allowRead><modifyAllRecords>false</modifyAllRecords><object>Contact</object><viewAllRecords>false</viewAllRecords></objectPermissions>'
    body+='<objectPermissions><allowCreate>'+str(write).lower()+'</allowCreate><allowDelete>false</allowDelete><allowEdit>false</allowEdit><allowRead>true</allowRead><modifyAllRecords>false</modifyAllRecords><object>Campaign</object><viewAllRecords>false</viewAllRecords></objectPermissions>'
    for f in ['TD_Customer_Key__c','TD_Demo__c']:body+=f'<fieldPermissions><editable>{str(write).lower()}</editable><field>Contact.{f}</field><readable>true</readable></fieldPermissions>'
    if write:body+='<classAccesses><apexClass>TDInboundService</apexClass><enabled>true</enabled></classAccesses>'
    body=''.join(m.group(0) for tag in ['classAccesses','customPermissions','fieldPermissions','label','objectPermissions','pageAccesses'] for m in re.finditer(f'<{tag}>.*?</{tag}>',body))
    put(base/f'permissionsets/{name}.permissionset-meta.xml',xml('PermissionSet',body))
put(base/'permissionsets/TD_Receiver.permissionset-meta.xml',xml('PermissionSet','<classAccesses><apexClass>TDInboundService</apexClass><enabled>true</enabled></classAccesses><customPermissions><enabled>true</enabled><name>TD_Receive</name></customPermissions><label>시승 외부 수신 추가 권한</label>'))
for folder,tag,suffix in [('classes','ApexClass','cls'),('triggers','ApexTrigger','trigger')]:
    for p in (base/folder).glob('*.'+suffix):
        put(Path(str(p)+'-meta.xml'),xml(tag,'<apiVersion>62.0</apiVersion><status>Active</status>'))
assets={'TDBrand':root.parent/'mc-review-20261208-v1/style.css','TDWorkbench':root.parent/'shared/workbench.css','TDLive':root/'ui/live.js'}
for name,src in assets.items():
    if not src.exists(): continue
    put(base/f'staticresources/{name}.resource',src.read_text(encoding='utf-8'))
    kind='text/css' if src.suffix=='.css' else 'application/javascript'
    put(base/f'staticresources/{name}.resource-meta.xml',xml('StaticResource',f'<cacheControl>Private</cacheControl><contentType>{kind}</contentType>'))
html=(root.parent/'test-drive-review/index.html').read_text(encoding='utf-8')
html=html.replace('<!doctype html>','')
html=re.sub(r'<script src=.*?</script>','',html)
html=re.sub(r'<link rel="stylesheet" href="../mc-review[^>]+>', '<link rel="stylesheet" href="{!URLFOR($Resource.TDBrand)}"/>',html)
html=re.sub(r'<link rel="stylesheet" href="../shared[^>]+>', '<link rel="stylesheet" href="{!URLFOR($Resource.TDWorkbench)}"/>',html)
html=re.sub(r'<nav class="suite-nav".*?</nav>','<nav class="suite-nav" aria-label="Salesforce 연결판 이동"><a href="/apex/MCReview">1 발송 검증</a><a href="/apex/TDReview" aria-current="page">2 시승 대조</a><a href="/apex/CIReview">3 변경 영향</a></nav>',html)
html=html.replace('<label for="scenario">가상 사례</label><select id="scenario"></select>','<button id="reload">서버 새로 조회</button><button id="newDemo">새 실습 작업</button>')
html=html.replace('가상 데이터 / 실제 Salesforce 연결, 안내 및 배포 없음','Salesforce 실제 저장 / 고객과 예약은 가상 / 안내 발송 없음').replace('새로 고침 시 초기화 / 결과 저장은 JSON','보류, 수정과 확정 이력을 서버에 보존')
html=html.replace('가상 원본 변경 수신','통과 후 예약 변경 실습')
html=html.replace('전체 이력 저장','조회 이력 저장').replace('원본 / 수신 이력','예약 원본')
html=html.replace(' crossorigin',' crossorigin="anonymous"')
html=re.sub(r' hidden(?=[ >])',' hidden="hidden"',html)
html=re.sub(r'<meta([^>]*)(?<!/)>',r'<meta\1/>',html)
html=re.sub(r'<link([^>]*)(?<!/)>',r'<link\1/>',html)
html=html.replace('<button id="historyTab"', '<button id="inboundTab" role="tab" aria-controls="inboundView" aria-selected="false" tabindex="-1">외부 수신</button><button id="historyTab"')
html=html.replace('<div id="historyView"', '<div id="inboundView" role="tabpanel" aria-labelledby="inboundTab" hidden="hidden"><div class="history-tools"><button id="linkContacts">Contact 연결</button><button id="failNext">다음 수신 실패 실습</button></div><div id="inboundData"></div></div><div id="historyView"')
bridge="""<script>
window.sfInvoke = function(action, payload) {
 return new Promise(function(resolve,reject) {
  Visualforce.remoting.Manager.invokeAction('{!$RemoteAction.TDReviewController.command}', action, JSON.stringify(payload || {}), function(value,event) {
   if(event.status) { resolve(JSON.parse(value)); } else { reject(new Error('Salesforce 요청 실패. 권한과 연결 상태를 확인하세요.')); }
  }, {escape:false, timeout:30000});
 });
};
</script><script src="{!URLFOR($Resource.TDLive)}"></script>"""
html=html.replace('</body>',bridge+'</body>')
html=html.replace('</head>','<style>.receive-guide{margin-top:10px;padding:10px;background:#f0f7ff;border-radius:12px;overflow-wrap:anywhere}.receive-guide small{font-size:12px;display:block;color:var(--muted)}.receive-guide code{font-size:13px;line-height:1.5}.inbound-proof{padding:10px 0}.inbound-proof p{font-size:15px;line-height:1.5;margin:4px 0}#inboundSelect{min-width:0;flex:1;font-size:14px}#inboundView .history-tools{margin-bottom:8px}.tabs button{padding:5px 10px}#sourceData .data-table td,#history .data-table td{padding:5px 8px;font-size:15px}#history .data-table td{padding:2px 8px;font-size:16px;line-height:1.25}#history .data-table th{padding:3px 8px}#history .history-proof{padding:3px 0}#history .history-proof p{font-size:15px;line-height:1.35;margin:0}#history .history-summary{margin:2px 0}.scenario-control button{font-size:15px;min-height:38px;padding:4px 12px}@media(max-width:750px){.work-toolbar .tabs{display:grid;grid-template-columns:1fr 1fr}.tabs button{white-space:normal}#inboundView .history-tools button{font-size:14px}}</style></head>')
put(base/'pages/TDReview.page','<apex:page controller="TDReviewController" showHeader="false" sidebar="false" standardStylesheets="false" applyHtmlTag="false" applyBodyTag="false" docType="html-5.0" cache="false">'+html+'</apex:page>')
put(base/'pages/TDReview.page-meta.xml',xml('ApexPage','<apiVersion>62.0</apiVersion><label>시승 안내 명단 대조</label>'))
print('시승 대조 메타데이터와 기존 한 화면 레이아웃 생성 완료')
