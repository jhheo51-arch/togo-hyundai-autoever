"""External fictional dealer sender. Salesforce CLI owns authentication; no token is read or stored."""
import argparse
import json
import shutil
import subprocess
import sys
import time

def transmit(sf, target, payload):
    try:
        process=subprocess.run([sf,'api','request','rest','/services/apexrest/td-reservations/v1','--target-org',target,'--method','POST','--body','-','--json'],input=payload,capture_output=True,text=True,encoding='utf-8',timeout=60)
        response=json.loads(process.stdout).get('result',{})
        if 'statusCode' not in response:return 0,{'outcome':'ClientError','message':'CLI 인증 또는 연결을 확인하세요.'}
        # CLI response headers and credentials are deliberately never emitted.
        return response['statusCode'],response.get('body',{})
    except (ValueError,subprocess.TimeoutExpired):
        return 0,{'outcome':'NetworkError','message':'응답을 받지 못했습니다. 같은 이벤트 ID로 다시 보내세요.'}

def main():
    parser=argparse.ArgumentParser(description='가상 외부 예약을 실제 Salesforce REST 수신기로 전송합니다.')
    parser.add_argument('--target-org',required=True)
    parser.add_argument('--batch',required=True)
    parser.add_argument('--event-id',required=True)
    parser.add_argument('--reservation',default='R2')
    parser.add_argument('--customer',default='A')
    parser.add_argument('--version',type=int,required=True)
    parser.add_argument('--time',default='2026-12-08T06:00:00Z',help='시간대가 있는 ISO 예약 시각')
    parser.add_argument('--status',choices=['Confirmed','Cancelled'],default='Confirmed')
    parser.add_argument('--retries',type=int,choices=range(0,4),default=0)
    parser.add_argument('--drop-first-response',action='store_true',help='성공 응답을 발신기에서 한 번 무시하고 같은 요청을 재전송하는 실습')
    args=parser.parse_args()
    sf=shutil.which('sf') or shutil.which('sf.cmd')
    if not sf:parser.error('Salesforce CLI 설치가 필요합니다.')
    payload=json.dumps({'batchId':args.batch,'eventId':args.event_id,'sourceSystem':'DEALER_DEMO_J01','reservationKey':args.reservation,'customerKey':args.customer,'version':args.version,'scheduled':args.time,'status':args.status},separators=(',',':'))
    dropped=False;attempt=0;remaining=args.retries
    while True:
        attempt+=1;code,body=transmit(sf,args.target_org,payload)
        print(json.dumps({'attempt':attempt,'eventId':args.event_id,'httpStatus':code,'result':body},ensure_ascii=False),flush=True)
        if code==200 and args.drop_first_response and not dropped:
            print(json.dumps({'simulation':'성공 응답을 발신기가 놓친 것으로 가정하고 같은 요청을 다시 보냅니다.'},ensure_ascii=False),flush=True);dropped=True;continue
        if code==200:return 0
        if (code==0 or code>=500) and remaining>0:
            remaining-=1;time.sleep(min(attempt,2));continue
        return 1

if __name__=='__main__':
    if hasattr(sys.stdout,'reconfigure'):sys.stdout.reconfigure(encoding='utf-8')
    raise SystemExit(main())
