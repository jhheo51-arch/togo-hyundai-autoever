# 기술이 바뀔 때 먼저 하는 작은 연습

## 문제 정의

SQL을 배웠다고 Python, 웹 화면과 Salesforce 배포 도구까지 아는 것은 아닙니다. 이전 안내에는 이런 기술 전환을 한 문장으로 넘긴 부분이 있었습니다. 아래 연습은 본 과제의 정답을 주는 대신 새 도구에서 작은 동작 하나를 확인하게 합니다.

SQL을 처음 시작한다면 이 문서부터 할 필요가 없습니다. [웹 첫 연습과 001번](../learning-room/README.md)을 먼저 진행합니다. 아래의 준비 조건이 충족된 구간만 펼칩니다.

## 문제 해결

### A04~A06: JSON을 아직 읽을 줄 몰라도 SQL부터 연결하기

기초 DB의 날짜는 교육용 현지 시각이고, 심화 fixtures.json은 UTC를 포함합니다. 기초 DB에는 batchId나 complete가 없으므로 그 파일에서 찾지 않습니다.

1. [가상 심화 연습 DB](practice/baseline.sqlite3)를 내려받아 `advanced/submissions/A05/data/`에 복사합니다. GitHub 화면이라면 원본 파일 다운로드 기능을 사용합니다. 이름은 `my-baseline.sqlite3`로 정해 원본과 구분합니다.
2. DB Browser에서 Open Database로 그 사본을 엽니다. Browse Data의 표 선택에서 `lab_crm`과 `lab_dealer`를 차례로 봅니다. 각 4행인지 확인합니다.
3. `reservation_id`는 예약 번호, `customer_id`는 고객 번호, `scheduled_at`은 UTC 예약 시각입니다. `lab_batch`는 추출 회차와 완전성을 기록한 1행입니다. [자료 설명](practice/README.md)을 옆에 둡니다.
4. 종이에 양쪽 예약 번호를 각각 쓰고 합쳤을 때 서로 다른 번호가 몇 개인지 셉니다. 이 단계에는 Python이 필요하지 않습니다.
5. Execute SQL에서 양쪽의 번호를 함께 읽는 SQL을 직접 씁니다. 어려우면 기초 060번과 UNION을 복습합니다. 단순 조회가 되면 불일치 분류를 한 조건씩 추가합니다.
6. `A05/reconcile.sql`과 실제 결과를 저장합니다. A06에서는 사본 하나에만 R2의 시각을 NULL로 바꿔 다시 검사합니다. 원본 파일이나 기초 DB는 수정하지 않습니다. 변경 전후 어느 값이 달라졌는지 기록합니다.

현재 DB는 baseline만 담습니다. 완전성, 전송 실패 등 10개 전체 입력을 읽는 자동 검사는 P1의 파일 읽기 기능을 만든 뒤 진행합니다. A06에서 아직 없는 파일 입력 프로그램을 요구하지 않습니다. 조회 계획과 인덱스 비교는 기본 대조가 된 뒤 선택 확장으로 진행합니다.

NULL 반례를 만드는 방법이 낯설면 **본인이 복사한 심화 DB**의 Execute SQL에서 다음 한 문장을 실행하고 Write Changes로 저장합니다. `UPDATE`는 기존 행을 바꾸고, `SET`은 바꿀 열과 값, `WHERE`는 바꿀 행을 고릅니다. 이 코드는 입력 반례를 만드는 예제이며 대조 정답은 아닙니다. 웹 학습실에서는 UPDATE를 허용하지 않습니다.

```sql
UPDATE lab_dealer SET scheduled_at = NULL WHERE reservation_id = 'R2';
```

Browse Data에서 R2의 시각만 NULL인지 확인한 뒤 본인의 대조 SQL을 다시 실행합니다. 빈 문자열과 NULL은 다릅니다. 처음 입력으로 돌아가려면 준비된 원본 DB를 새 이름으로 복사하고 이전 반례 결과는 보관합니다.

### P1: Python을 설치하고 파일 하나 읽기

1. VS Code의 터미널을 열고 `python --version`을 입력합니다. 버전이 나오면 다시 설치하지 않습니다. 명령을 찾지 못하면 [Python 공식 Windows 안내](https://docs.python.org/3/using/windows.html)를 따라 Python install manager를 설치합니다. 설치 뒤 새 터미널을 열어 다시 확인합니다. 설치 화면이 다르거나 권한 오류가 나면 현재 화면과 오류를 확인한 뒤 진행합니다.
2. 탐색기에서 `advanced/submissions/P1` 폴더를 만들고 VS Code에서 그 폴더를 엽니다. 터미널에서 `Get-Location`을 입력합니다. 마지막 폴더가 P1인지 확인합니다. 여기서 설명하는 명령 창은 PowerShell이며 SQL 입력칸이 아닙니다.
3. `practice.py`에 아래 첫 연습을 저장한 뒤 터미널에서 `python practice.py`를 실행합니다. 저장한 파일을 읽어야 하므로 작성 후 Ctrl+S를 누릅니다.

```python
print("파일 읽기 연습")
```

4. 화면에 한 줄이 나오면 다음 내용을 읽습니다. `{ "id": "연습" }`는 이름 id에 값 연습을 붙인 한 객체이고, `[ ... ]`는 여러 항목의 목록입니다. JSON의 `null`은 Python에서 `None`으로 읽힙니다.
5. 그다음 아래 파일 읽기 예제를 `practice.py`에 추가합니다. 이는 예약 대조 정답이 아니라 자료를 여는 연습입니다.

```python
import json
from pathlib import Path

source = Path(__file__).resolve().parents[2] / "fixtures.json"
with source.open(encoding="utf-8") as file:
    data = json.load(file)
first = data["cases"][0]
print(first["id"])
print(len(first["crm"]))
```

6. 추가 출력은 `baseline`과 `4`입니다. `Path(__file__)`는 지금 실행한 파일 위치이고, 부모의 부모의 부모인 advanced에서 fixtures.json을 찾습니다. `data["cases"]`는 사례 목록, `[0]`은 첫 항목, `len`은 개수를 셉니다.
7. 이제 딜러 기록의 개수를 출력하는 줄을 본인이 추가합니다. 경로는 `first["dealer"]["records"]`입니다. 4가 나오면 입력 두 쪽을 읽은 것입니다. 각 줄을 자기 말로 설명한 다음 P1 2단계로 갑니다.
8. 파일 없음은 `FileNotFoundError`, JSON 형식 오류는 `JSONDecodeError`입니다. 파일 위치와 괄호를 먼저 확인합니다. 오류를 숨기거나 빈 목록으로 바꾸지 않습니다. P1은 표준 라이브러리로 시작하므로 처음부터 pip 패키지를 설치할 필요가 없습니다.

**완료 기준:** 본인 폴더에서 파일을 직접 읽고 양쪽 4건을 확인합니다. 아직 누락 예약을 찾거나 전체 프로젝트를 완성한 것이 아닙니다.

### A07~A09: Salesforce 객체와 권한은 한 개씩

1. [Salesforce 시작 안내](../bootcamp-100/SALESFORCE-START.md)의 교육용 계정과 071번 준비를 먼저 끝냅니다. CRM100 자료와 Lab 객체는 서로 다른 학습 자료입니다.
2. 교육용 조직의 Setup에서 Object Manager를 열고 사용자 정의 객체를 만듭니다. 첫 객체의 Label은 `Lab Reservation`, Object Name은 `Lab_Reservation`으로 정합니다. 저장 후 API 이름이 `Lab_Reservation__c`인지 확인합니다. `__c`는 사용자 정의 항목에 붙는 이름입니다.
3. 첫 필드는 Text 형식의 `ExternalKey`로 만듭니다. Unique와 External ID를 설정하고 저장한 API 이름 `ExternalKey__c`를 기록합니다. 필드를 한 번에 모두 만들지 말고 [P2 사전](projects/P2.md)과 대조합니다.
4. 레코드 한 건에 교육용 값 `LAB-R2`를 저장하고 같은 외부키의 두 번째 레코드 저장이 거부되는지 확인합니다. 오류 내용과 남은 건수를 기록합니다. 이 시험 뒤 중복 자료를 성공한 것처럼 보관하지 않습니다.
5. 조회자와 처리자의 권한표를 먼저 만듭니다. 객체를 읽는 권한, 필드를 읽는 권한, 어느 레코드를 읽는지 정하는 공유, 서버 기능 실행 권한은 다른 항목입니다.
6. A08에서는 객체와 필드 권한을 설정하고 A09에서는 실제 제한 사용자로 조회와 수정 거부를 확인합니다. 아직 만들지 않은 확정 메서드 검사는 `A11 구현 후 확인`으로 남깁니다. A11과 P2에서 반드시 다시 돌아옵니다.

**완료 기준:** 한 객체와 한 필드를 설명하고, 조회와 수정의 권한 차이를 실제 확인합니다. 사용자 라이선스가 없으면 설계는 진행할 수 있으나 제한 사용자 검증은 미검증입니다. 관리자 성공 화면으로 대체하지 않습니다.

### A10: DTO와 서비스라는 말이 처음이면

1. DTO는 함께 전달할 값의 묶음입니다. 종이에 예약 번호, 고객 번호, 예약 시각의 세 칸을 먼저 그립니다.
2. 091~100번에서 배운 클래스와 메서드를 복습합니다. 첫 메서드는 DB를 조회하지 않고 예약 번호 두 개가 같은지만 비교해 Boolean을 반환하도록 직접 만듭니다.
3. 같은 번호, 다른 번호, 빈값의 기대 결과를 적고 테스트합니다. 다음으로 고객 번호, 시간의 판단을 한 항목씩 추가합니다.
4. 비교만 하는 기능이 된 뒤에 저장을 연결합니다. SQL과 DML을 반복문 밖으로 옮기는 이유는 Salesforce 실행 한도를 아끼기 위해서입니다. 200건 테스트와 실제 대량 운영 성능은 다릅니다.

**완료 기준:** 입력, 반환값과 실패 조건을 설명하고 테스트 결과를 남깁니다. 전체 정답 클래스를 복사하는 것으로 이 단계를 대신하지 않습니다.

### A13~A15: 외부 서버 없이 응답부터 이해하기

1. 요청은 서버에 자료를 달라고 묻는 것, 응답은 서버가 돌려주는 상태와 본문입니다. HTTP 200과 500은 같은 결과가 아닙니다.
2. 먼저 문자열 JSON 한 개를 읽고 필수 필드가 있는지 검사합니다. 정상 빈 목록, 실패 응답, 불완전 목록의 결과를 종이에 각각 적습니다.
3. [공식 Callout 연습](https://trailhead.salesforce.com/content/learn/modules/apex_integration_services/apex_integration_rest_callouts)의 HTTP 기초와 HttpCalloutMock 예제를 본 뒤, 응답 하나만 고정해서 돌려주는 작은 Mock을 만듭니다. `Test.setMock`이 시험용 응답을 등록한다는 것을 확인합니다.
4. 정상 응답이 처리되면 HTTP 500, 잘못된 JSON, 예외를 차례로 추가합니다. Mock에서 만든 시간초과 예외는 실제 네트워크가 지연된 시험과 구분합니다.
5. 실제 HTTPS 연결과 Named Credential은 이 검사가 끝난 뒤의 별도 단계입니다. 엔드포인트가 없으면 A14의 Mock 검증까지 끝내고 실제 연동은 미검증으로 남깁니다. 주소를 임의로 만들어 성공했다고 기록하지 않습니다.

**완료 기준:** 모의 응답의 네 가지 결과를 구분합니다. 실제 연동 관문 완료에는 별도 네트워크 호출 증거가 필요합니다.

### A17: Flow, JavaScript, LWC를 한 번에 시작하지 않기

1. 처음 화면은 Salesforce 기본 목록이나 Screen Flow로 예약 한 건을 읽는 것만 만듭니다. 확정 기능이 구현되기 전에는 읽기 전용 화면임을 표시합니다.
2. 다음 HTML 예제를 `advanced/submissions/A17/hello.html`에 저장하고 브라우저로 엽니다. 이 파일은 외부 자료를 읽지 않으므로 더블클릭으로 실행할 수 있습니다.

```html
<!doctype html><html lang="ko"><meta charset="utf-8">
<title>버튼 연습</title>
<button id="show">연습하기</button><p id="message"></p>
<script>
document.querySelector('#show').addEventListener('click', () => {
  document.querySelector('#message').textContent = '버튼을 눌렀습니다.';
});
</script></html>
```

3. button은 누르는 요소, p는 글을 담는 요소, id는 요소를 찾는 이름입니다. addEventListener는 클릭이 일어났을 때 실행할 일을 등록합니다. 글자를 본인이 바꿔 저장하고 새로고침합니다.
4. 위 코드는 일반 HTML입니다. 그대로 LWC에 붙이는 코드가 아닙니다. LWC에서는 템플릿, JavaScript 파일과 Salesforce 설정을 나누므로 별도 컴포넌트 준비가 필요합니다.
5. LWC를 선택하면 **A19의 도구 준비 부분을 먼저** 진행합니다. VS Code와 Salesforce CLI를 설치하고 교육용 조직 연결 및 프로젝트 생성을 확인합니다. 새 화면에는 가상 글자 하나만 표시하고 배포 결과를 봅니다.
6. 정적 화면이 보일 때 목록 한 건, 선택 상세, 서버 조회, 오류 표시 순으로 넓힙니다. Flow 경로만 완료했다면 LWC 확장은 보류로 표시하고 기본 경로의 결과를 먼저 검토받습니다.

**완료 기준:** 버튼과 서버 조회를 구별하고 실제 선택한 기술의 흐름을 설명합니다. Flow를 썼다고 LWC 구현 경험이라고 말하지 않습니다.

### A19~A21: Git 저장, 검증과 실제 배포 구분하기

1. 코드 파일을 저장하는 것, Git 커밋으로 이력을 남기는 것, GitHub로 푸시하는 것, Salesforce에 배포하는 것은 네 가지 다른 행동입니다.
2. 도구가 준비되지 않았다면 A19를 이 지점에서 먼저 합니다. 기존 프로젝트에 새 인증 파일을 섞지 말고 `advanced/submissions/P2/salesforce/`를 사용합니다.
3. `sf --version`과 `sf project deploy start --help`를 터미널에서 확인합니다. 명령을 찾지 못하면 Salesforce CLI 설치를 확인하고 새 터미널을 엽니다. 본인 프로젝트의 교육용 alias를 확인한 뒤에만 배포 명령을 사용합니다.
4. `--dry-run`은 배포 가능 여부를 검사하는 단계입니다. 검사가 통과해도 실제 배포가 된 것은 아닙니다. P2 안내의 실제 배포 명령은 검증 결과를 읽은 다음 실행합니다.
5. 복구는 직전 정상 코드로 돌아가는 것과 자료를 되돌리는 것을 나누어 시험합니다. 복구 뒤에는 조회 한 건과 확정 재실행을 다시 확인합니다.

**완료 기준:** 어느 코드가 어느 교육 조직에 반영됐는지 설명하고 검증, 배포, 복구의 실제 결과를 따로 저장합니다.

#### 첫 Salesforce 프로젝트를 만드는 명령

아래는 학습자가 실행할 순서이며 이번 문서 작성에서 교육 조직에 실행한 명령이 아닙니다. VS Code와 [Salesforce CLI](https://developer.salesforce.com/tools/salesforcecli)를 준비합니다. 설치된 CLI의 도움말로 명령을 확인했습니다. 인증과 배포는 본인의 교육용 계정을 확인한 뒤 직접 수행합니다.

1. 터미널의 현재 위치를 `advanced/submissions/P2`로 맞춥니다. 이미 그 안에 Salesforce 프로젝트가 있다면 새로 만들지 말고 기존 `sfdx-project.json`이 있는 폴더를 엽니다.
2. 처음 만들 때만 다음 두 줄을 한 줄씩 실행합니다.

```powershell
sf template generate project --name salesforce
Set-Location salesforce
```

3. `sfdx-project.json`과 `force-app` 폴더가 생겼는지 확인합니다. 전자는 프로젝트 설정, 후자는 객체와 클래스 파일을 담을 공간입니다.
4. `sf org login web --alias crm-lab`을 실행하면 브라우저가 열립니다. 본인이 교육용 조직에 로그인합니다. 회사 운영 조직이나 다른 실습 조직으로 잘못 로그인하지 않았는지 확인합니다. `crm-lab`은 알아보기 쉬운 별명입니다.
5. UI에서 이미 만든 첫 Lab 객체를 파일로 받으려면 다음 명령을 실행합니다. 이는 실제 레코드를 내려받는 명령이 아니라 객체 정의를 받는 명령입니다.

```powershell
sf project retrieve start --metadata CustomObject:Lab_Reservation__c --target-org crm-lab
```

6. `force-app/main/default/objects/Lab_Reservation__c/`를 열어 필드 정의가 있는지 봅니다. 같은 경로에서 이미 수정 중인 파일이 있다면 먼저 차이를 확인하고 받습니다. 다른 클래스와 권한 설정도 해당 이름을 확인해 필요한 항목만 추가합니다. 모든 조직의 설정을 한꺼번에 받지 않습니다.
7. Git 등록 전 `git status`로 인증 폴더가 포함되지 않는지 확인합니다. 생성 명령은 파일 준비일 뿐 배포 완료가 아닙니다. 이후 P2의 검증과 배포 단계로 돌아갑니다.

## 결과 검토

### 사용 제한

작은 예제는 기술의 첫 동작을 이해하기 위한 것입니다. 업무 정답과 완성 프로그램이 아닙니다. 실제 Salesforce 객체 생성과 계정 권한은 학습자 조직에서 직접 확인해야 합니다. Python 설치 방식은 2026년 12월 8일 공식 Windows 안내를 확인했고, 개인 PC의 설치 상태는 별도입니다.

### 앞으로 추진

해당 작은 연습을 설명할 수 있으면 원래 과제로 돌아옵니다. 하나라도 실행되지 않으면 현재 폴더, 작성한 파일, 사용한 명령과 오류를 함께 기록하고 그 단계부터 해결합니다. 한 번에 여러 설치와 구현을 묶지 않습니다.
