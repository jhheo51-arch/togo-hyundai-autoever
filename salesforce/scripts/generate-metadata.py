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
objects = {'TD_Batch__c':'시승 대조 작업', 'TD_Reservation__c':'시승 예약 원본', 'TD_Review__c':'시승 검사 이력'}
for obj, label in objects.items():
    sharing = 'ReadWrite' if obj == 'TD_Batch__c' else 'ControlledByParent'
    put(base/f'objects/{obj}/{obj}.object-meta.xml', xml('CustomObject', f'<deploymentStatus>Deployed</deploymentStatus><label>{label}</label><nameField><displayFormat>TD-{{000000}}</displayFormat><label>번호</label><type>AutoNumber</type></nameField><pluralLabel>{label}</pluralLabel><sharingModel>{sharing}</sharingModel>'))
field('TD_Batch__c','Revision__c','Number','<precision>18</precision><scale>0</scale><defaultValue>0</defaultValue>')
field('TD_Batch__c','Complete__c','Checkbox','<defaultValue>true</defaultValue>')
field('TD_Batch__c','Demo__c','Checkbox','<defaultValue>true</defaultValue>')
field('TD_Batch__c','Scope__c','Text','<length>80</length>')
field('TD_Batch__c','Target_Date__c','Date')
for obj, relation in [('TD_Reservation__c','Reservations'),('TD_Review__c','Reviews')]:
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
for name in ['TD_Read','TD_Operate']:
    put(base/f'customPermissions/{name}.customPermission-meta.xml',xml('CustomPermission',f'<label>{name}</label><isLicensed>false</isLicensed>'))
for name,write in [('TD_Viewer',False),('TD_Operator',True)]:
    body='<label>시승 대조 '+('운영자' if write else '조회자')+'</label><classAccesses><apexClass>TDReviewController</apexClass><enabled>true</enabled></classAccesses><pageAccesses><apexPage>TDReview</apexPage><enabled>true</enabled></pageAccesses>'
    for perm in ['TD_Read']+(['TD_Operate'] if write else []): body+=f'<customPermissions><enabled>true</enabled><name>{perm}</name></customPermissions>'
    for obj in objects:
        editable=write and obj!='TD_Review__c'
        flag=str(editable).lower()
        body+=f'<objectPermissions><allowCreate>{flag}</allowCreate><allowDelete>false</allowDelete><allowEdit>{flag}</allowEdit><allowRead>true</allowRead><modifyAllRecords>false</modifyAllRecords><object>{obj}</object><viewAllRecords>false</viewAllRecords></objectPermissions>'
        for f in (base/f'objects/{obj}/fields').glob('*.xml'):
            fieldname=f.name.split('.')[0]
            if fieldname=='Batch__c': continue
            body+=f'<fieldPermissions><editable>{flag}</editable><field>{obj}.{fieldname}</field><readable>true</readable></fieldPermissions>'
    body=''.join(m.group(0) for tag in ['classAccesses','customPermissions','fieldPermissions','label','objectPermissions','pageAccesses'] for m in re.finditer(f'<{tag}>.*?</{tag}>',body))
    put(base/f'permissionsets/{name}.permissionset-meta.xml',xml('PermissionSet',body))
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
html=re.sub(r'<nav class="suite-nav".*?</nav>','<span class="suite-nav">Salesforce Developer Edition / 가상 예약</span>',html)
html=html.replace('<label for="scenario">가상 사례</label><select id="scenario"></select>','<button id="reload">서버 새로 조회</button><button id="newDemo">새 실습 작업</button>')
html=html.replace('가상 데이터 / 실제 Salesforce 연결, 안내 및 배포 없음','Salesforce 실제 저장 / 고객과 예약은 가상 / 안내 발송 없음').replace('새로 고침 시 초기화 / 결과 저장은 JSON','보류, 수정과 확정 이력을 서버에 보존')
html=html.replace('가상 원본 변경 수신','통과 후 예약 변경 실습')
html=html.replace('전체 이력 저장','조회 이력 저장')
html=html.replace(' crossorigin',' crossorigin="anonymous"')
html=re.sub(r' hidden(?=[ >])',' hidden="hidden"',html)
html=re.sub(r'<meta([^>]*)(?<!/)>',r'<meta\1/>',html)
html=re.sub(r'<link([^>]*)(?<!/)>',r'<link\1/>',html)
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
html=html.replace('</head>','<style>#sourceData .data-table td,#history .data-table td{padding:5px 8px;font-size:15px}#history .history-proof{padding:3px 0}#history .history-summary{margin:2px 0}.scenario-control button{font-size:15px;min-height:38px;padding:4px 12px}</style></head>')
put(base/'pages/TDReview.page','<apex:page controller="TDReviewController" showHeader="false" sidebar="false" standardStylesheets="false" applyHtmlTag="false" applyBodyTag="false" docType="html-5.0" cache="false">'+html+'</apex:page>')
put(base/'pages/TDReview.page-meta.xml',xml('ApexPage','<apiVersion>62.0</apiVersion><label>시승 안내 명단 대조</label>'))
print('시승 대조 메타데이터와 기존 한 화면 레이아웃 생성 완료')
