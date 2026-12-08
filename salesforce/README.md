# 시승 안내 명단 대조: Salesforce 연결판

**표준 Contact, Campaign, CampaignMember와 외부 예약 수신을 연결했습니다.** 최신 설치, 재전송 방법과 검증 결과는 [표준 객체 연결과 외부 예약 수신](TD_INBOUND.md)에 있습니다. 기존 예약과 이력은 유지하며, 아래 초기 연결 결과의 6개 검사와 7개 이력은 당시 기록입니다. 확장 후 서버 검사는 세 아이템을 포함해 34개가 통과했습니다.

1번의 실제 CRM 연결은 [MC 발송 사전 검증 안내](MC_README.md), 3번은 [법인별 변경 영향 검사 안내](CI_README.md)에 따로 정리했습니다. 이 문서는 2번 시승 명단 대조를 설명합니다.

## 문제 정의

현지 운영자가 시승 안내 명단을 검사한 뒤 예약이 바뀌면, 화면에 남은 통과만으로 명단을 확정해서는 안 됩니다. 독립적인 딜러 유효 예약과 CRM 안내 후보를 비교하고, 확정 직전 서버에서 다시 확인하는 실습입니다. 현대오토에버 실제 내부 시스템을 재현한 것은 아닙니다.

## 문제 해결

공개 GitHub Pages는 기존 가상 데모입니다. 이 폴더의 연결판은 로그인한 Salesforce Developer Edition 안에서 실행합니다. 가상 고객 A와 C의 예약을 실제 사용자 정의 객체에 저장하며, 브라우저는 Apex의 판정을 표시합니다. 서버 접속 토큰을 GitHub Pages나 소스에 넣지 않습니다.

기존 한 화면 HTML 배치를 유지하기 위해 Visualforce와 JavaScript Remoting으로 Apex를 호출합니다. LWC 구현이나 Marketing Cloud 연결은 포함하지 않습니다.

| 저장 위치 | 역할 |
|---|---|
| `TD_Batch__c` | 일본 J01의 대상일, 추출 완료 여부, 입력 변경 버전을 보관합니다. |
| `TD_Reservation__c` | Dealer와 CRM 출처를 구분한 실제 가상 예약 레코드입니다. CRM 후보 제외 시 원본과 제외 이유를 보존합니다. |
| `TD_Review__c` | 최초 보류, 수정 전 근거, 통과, 확정 거절과 확정 명단 스냅샷을 추가 기록합니다. 기존 이력의 수정과 삭제는 트리거가 막습니다. |

검사와 예약 변경은 같은 작업 레코드를 잠급니다. 예약 수정 트리거가 입력 버전을 올리며, 확정 시 작업을 잠근 상태에서 최신 예약을 재조회하고 판정, 입력 버전과 SHA-256 내용 비교값을 확인합니다. 예약을 변경했다가 같은 값으로 돌려놓아도 버전이 달라 이전 검사는 무효입니다. 확정 거절은 예외를 던져 되돌리지 않고 별도 이력을 저장한 뒤 응답합니다.

확정 재요청은 작업 ID와 검사 ID의 고유 키로 중복을 막습니다. 확정 기록에는 당시 전체 입력이 보존되며, 안내 후보는 그중 `Source__c=CRM`이고 `Included__c=true`인 R2와 R4입니다. 현재 연결판은 이 두 고객의 표준 Contact를 비활성 Campaign의 CampaignMember로 중복 없이 저장합니다. 실제 안내는 발송하지 않습니다.

### 실행과 배포

이미 배포한 조직은 다음 명령으로 엽니다. Salesforce CLI 인증 별칭은 본인 환경에 맞게 지정합니다.

```powershell
cd salesforce
sf org open --target-org <개발조직별칭> --path /apex/TDReview
```

다른 Developer Edition에 설치할 경우 다음 순서로 진행합니다. 반드시 개발 조직임을 먼저 확인합니다.

```powershell
sf org login web --alias <개발조직별칭>
python scripts/generate-metadata.py
sf project deploy start --target-org <개발조직별칭> --source-dir force-app --test-level RunSpecifiedTests --tests TDReviewControllerTest --wait 10
sf org assign permset --target-org <개발조직별칭> --name TD_Operator
sf org open --target-org <개발조직별칭> --path /apex/TDReview
```

조회 전용은 `TD_Viewer`, 수정과 확정은 `TD_Operator` 권한 집합을 사용합니다. 서버는 사용자 정의 권한과 필수 객체 및 필드 조회 권한을 확인합니다. 데이터 읽기에는 `with sharing`이 적용됩니다. 쓰기는 운영자 권한을 통과한 제한된 서버 명령으로 수행하며, 브라우저가 보낸 임의 행이나 통과 판정을 저장하지 않습니다. 이력 객체의 일반 쓰기 권한은 부여하지 않습니다.

### 직접 확인하는 순서

1. `새 실습 작업`을 누릅니다. Salesforce에 Dealer 2행과 CRM 3행이 저장됩니다. A의 R1이 CRM에만 남아 A의 R1과 R2가 함께 보류되고, C의 R4는 정상 후보입니다.
2. A 예약을 선택하고 `선택 고객 수정안 검토`에서 변경 전후를 확인합니다. `변경 내용 반영`을 누르면 R1이 후보에서 제외됩니다. R1 레코드 자체는 남습니다.
3. `전체 재검사`를 누릅니다. 현재 입력 검사가 통과하면 확정할 수 있습니다.
4. `통과 후 예약 변경 실습`을 누릅니다. 실제 CRM R2 레코드의 시간이 1시간 바뀝니다. `이전 통과로 확정 시도`를 누르면 Apex가 확정을 거절하고 그 근거를 저장합니다. 이 버튼은 서버 차단을 직접 관찰하기 위한 실습 기능입니다.
5. A의 수정안을 다시 확인하고 반영한 뒤 전체 재검사와 확정 저장을 수행합니다. `확정 기록 다시 확인`을 반복해도 같은 검사에 대한 확정은 1건입니다.
6. 새로고침한 뒤 `검사 이력`에서 최초 보류를 선택합니다. 당시 R1과 R2의 입력, 보류 이유가 그대로 남습니다. `조회 이력 저장`으로 현재 조회한 최근 100개 이력을 JSON으로 내려받을 수 있습니다.

URL의 `batch` 매개변수는 해당 실습 작업을 다시 여는 레코드 ID입니다. 새 실습 작업을 만들면 이전 작업은 삭제되지 않습니다.

## 결과 검토

2026년 12월 8일 사용자 Developer Edition에 배포했습니다. 서버 자동 검사 6개가 통과했습니다. 실제 브라우저에서 최초 보류, 수정 전후 확인, 재검사, 확정, 확정 재요청과 새로고침 후 이력 복원을 확인했습니다.

화면이 통과 상태일 때 별도 Salesforce CLI 요청으로 CRM R2를 도쿄 14시에서 15시로 수정했습니다. 화면을 새로고침하지 않고 기존 확정 버튼을 눌렀을 때 서버가 거절했습니다. 이후 다시 수정하고 재검사한 결과 CRM 원본은 3행으로 유지되고, 안내 후보는 R2와 R4 2행, 확정은 1건으로 저장됐습니다. 최초 보류 1건, 수정 2건, 통과 2건, 확정 거절 1건과 확정 1건의 총 7개 이력이 새로고침과 JSON 내보내기에서도 확인됐습니다.

| 검사 구분 | 확인한 범위 |
|---|---|
| 서버 자동 검사 | 보류 중 확정 거절, 수정 후 통과와 중복 확정 방지, 직접 예약 수정 후 차단, 값을 되돌려도 이전 통과 무효, 오래된 수정안 거절, 부분 추출, 이력 변조 차단, 조회자 확정 차단, 다른 작업의 검사 ID 거절 |
| 실제 화면과 레코드 | 보류부터 확정까지, 다른 요청으로 예약을 수정한 뒤 서버 차단, 최초 보류 보존, JSON 이력 7건 |
| 화면 크기 | 1280×720, 1366×768, 1440×900, 1920×1080에서 대조/원본/이력 탭 한 화면 유지. 390px와 320px에서는 가로 넘침 없이 세로 이동 |
| 기존 기능 | 기존 세 가상 화면 자동 검사 26개 통과. 기존 공개 화면의 실행 코드는 변경하지 않음 |

**사용 제한:** 고객과 예약, 딜러 원본은 모두 가상입니다. 실제 딜러 시스템, 고객 정보, 안내 발송, Marketing Cloud와 연결하지 않습니다. 서버 잠금과 버전 검사는 구현했지만 다수 동시 사용자의 부하 및 경합 시험은 하지 않았습니다. 작업 공유는 이 실습 조직 안에서 ReadWrite이며 법인별 데이터 격리는 검증하지 않았습니다. 화면은 최근 100개 이력을 보여주며, 대규모 예약의 페이지 나눔은 구현하지 않았습니다. 단건 작업은 최대 500행까지 조회하고 초과하면 보류하지만, 많은 행을 한 화면에 보여주는 용도로 검증하지 않았습니다. 조회자 차단은 Apex `System.runAs`로 검사했으며 별도 조회자 계정의 브라우저 로그인 시험은 하지 않았습니다. 관리자에 의한 메타데이터 변경까지 막는 법적 감사 저장소는 아닙니다.

**앞으로 추진:** 표준 Contact와 CampaignMember 연결, 가상 발신기의 외부 키 재수신 검사는 추가했습니다. 실제 딜러 입력을 연결하려면 기준 시점과 전체 추출 완료 규약을 정하고 법인별 공유 모델과 동시 요청 시험을 적용합니다. 고객 안내가 필요해지면 Contact의 실제 고객 병합 정책과 Account 관계, 수신 동의 재확인과 발송 시스템 연계를 별도 검증합니다. 각 단계는 기존 보류와 오래된 통과 차단 시험을 유지하는 것을 완료 기준으로 삼습니다.

### 주요 파일

- `force-app/main/default/classes/TDReviewController.cls`: 조회, 검사, 수정과 확정 서버 처리
- `force-app/main/default/classes/TDReviewControllerTest.cls`: 서버 자동 검사
- `force-app/main/default/triggers/`: 입력 버전 증가, 원본과 이력 보존
- `ui/live.js`: 실제 서버 응답을 표시하는 화면 원본
- `scripts/generate-metadata.py`: 객체와 권한, 기존 한 화면 HTML의 Visualforce 연결판 생성
- `force-app/main/default/pages/TDReview.page`와 `staticresources/`: 위 생성기와 화면 원본에서 만든 배포 파일. 직접 고치지 않고 다시 생성

서버 잠금은 [Salesforce Apex 공식 문서](https://developer.salesforce.com/docs/platform/apex-dev/references/apex-dev/langcon-apex-locking-statements.html), 브라우저 호출 경계는 [Visualforce Remoting 공식 문서](https://developer.salesforce.com/docs/platform/salesforce-pages-developers-guide/guide/pages-js-remoting-invoking.html)를 참고했습니다.
