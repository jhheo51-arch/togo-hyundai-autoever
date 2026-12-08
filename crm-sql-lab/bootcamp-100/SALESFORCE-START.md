# SOQL과 Apex 시작 안내

071번 전까지는 로컬 SQL 학습입니다. 여기서는 개인 Developer Edition의 가상 자료로 연습합니다. 로컬 SQLite의 표와 Salesforce 표준 객체는 별도 데이터입니다.

## 준비

1. 본인 Salesforce Developer Edition에 로그인합니다. 계정이 없으면 공식 개발 환경 안내에서 가입합니다. 로그인과 본인 인증은 직접 진행합니다. [Salesforce 개발 환경](https://developer.salesforce.com/free-trials)
2. 실제 회사 운영 조직 대신 교육용 조직임을 확인합니다. 설정에서 Developer Console을 엽니다. 접근 메뉴가 없다면 개발 조직과 Apex 권한을 확인합니다.
3. 콘솔의 Debug 메뉴에서 Open Execute Anonymous Window를 엽니다. 이 창은 짧은 Apex를 실행하는 곳입니다. [공식 실행 안내](https://trailhead.salesforce.com/content/learn/projects/quick-start-apex-coding-for-admins/execute-anonymous-blocks)
4. [setup.apex](salesforce/setup.apex)를 읽고 복사합니다. 실행하면 CRM100 접두어의 거래처 3개, 연락처 4개, 문의 3개를 만듭니다. 이미 같은 자료가 있으면 중단하도록 작성했습니다.
5. Open Log를 선택해 실행하고 로그에서 USER_DEBUG를 찾습니다. 데이터 생성 성공 문구를 확인합니다. 071번 조회로 실제 건수도 확인합니다.

## Query Editor와 Execute Anonymous

071~080번의 SOQL은 콘솔 아래 Query Editor에 입력합니다. 실행 결과에서 ID와 Name, Subject를 읽습니다. Use Tooling API 옵션이 있다면 해제한 일반 데이터 조회를 사용합니다.

081~090번의 Apex는 Execute Anonymous에 문제별로 입력합니다. System.debug의 출력은 USER_DEBUG 로그에서 확인합니다. 같은 창에서 한 문제씩 실행하면 변수 이름 충돌을 피할 수 있습니다.

091~095번은 File > New > Apex Class에서 CRMPractice라는 클래스를 만든 뒤 메서드를 하나씩 클래스 중괄호 안에 추가하고 저장합니다. 공개된 최종 답안은 [CRMPractice.cls](salesforce/CRMPractice.cls)입니다. 호출 코드는 Execute Anonymous에 입력합니다.

097~100번은 CRMPracticeTest 클래스를 작성합니다. Test > New Run에서 해당 클래스를 선택해 실행하고 Tests 영역에서 메서드별 결과를 확인합니다. 최종 답안은 [CRMPracticeTest.cls](salesforce/CRMPracticeTest.cls)입니다. 오류가 나면 클래스 이름, 줄 번호, 메시지와 사용한 API 버전을 기록합니다.

## 조직마다 달라질 수 있는 점

이 코드는 사용자 접근 수준을 WITH USER_MODE와 insert as user로 명시합니다. 이 문법을 지원하는 API 버전 58.0 이상에서 학습합니다. 조직의 최신 버전과 권한을 확인하고 저장한 버전을 기록하세요. 기본 보안 동작은 API 버전에 따라 달라질 수 있습니다.

기존 검증 규칙, 자동화, 필수 항목 추가 때문에 예제 저장이 실패할 수 있습니다. 오류를 기록하고 교육용 조직 설정을 확인합니다. 표준 상태값을 임의의 한국어 문자열로 바꾸지 마세요. 본 코드에서는 새 Case와 Task에 조직의 기본 상태값을 사용합니다.

095번의 작업 중복 방지는 순차 재실행 범위입니다. 두 요청의 동시 실행, 대량 운영 배치, 권한이 제한된 다른 사용자로 실행하는 상황은 후속 검증 범위입니다. 접근 권한, 동시성, 운영량을 검증하기 전에는 개인 개발 실습으로 표시합니다.

## 초기화와 제출

setup.apex를 재실행하면 자료가 이미 있다는 메시지가 나옵니다. 각 객체 목록에서 CRM100 자료를 확인하고 기존 데이터를 이어서 사용할 수 있습니다. 새 교육 조직에서 다시 시작하면 원본 상태를 얻을 수 있습니다.

Salesforce 조직 ID나 접근 토큰, 실제 연락처를 GitHub에 올리지 않습니다. 코드는 submissions에 저장하고 결과는 문제 번호, 통과/실패, 기대값과 실제값, 오류 원인으로 기록합니다. 실제 조직 실행이 끝나기 전에는 ‘기대 결과, 조직 미검증’으로 표시합니다.
