# SOQL과 Apex 시작 안내

071번 전까지는 로컬 SQL 학습입니다. 여기서는 개인 Developer Edition의 가상 자료로 연습합니다. 로컬 SQLite의 표와 Salesforce 표준 객체는 별도 데이터입니다.

## 공부 장소가 바뀌는 이유

지금까지는 컴퓨터의 SQLite 파일에 질문했습니다. 이제는 Salesforce 서버에 저장된 자료에 질문합니다. SOQL은 질문을 쓰는 언어, Apex는 조회한 값으로 판단하고 저장하는 언어입니다. 로컬 DB 파일을 Salesforce에 옮기는 과정은 포함하지 않습니다. 여기서는 별도의 작은 자료를 준비합니다.

Developer Edition은 개인 연습용 Salesforce 환경입니다. 조직(org)은 그 계정으로 접근하는 Salesforce 환경을 뜻합니다. GitHub에 코드를 올리는 것만으로 그 코드가 조직에서 실행되지는 않습니다. 로그인과 본인 인증은 직접 하고 아래 준비를 따라갑니다.

## 준비

1. 본인 Salesforce Developer Edition에 로그인합니다. 계정이 없으면 공식 개발 환경 안내에서 가입합니다. 로그인과 본인 인증은 직접 진행합니다. [Salesforce 개발 환경](https://developer.salesforce.com/free-trials)
2. 실제 회사 운영 조직 대신 교육용 조직임을 확인합니다. 설정에서 Developer Console을 엽니다. 접근 메뉴가 없다면 개발 조직과 Apex 권한을 확인합니다.
3. 콘솔의 Debug 메뉴에서 Open Execute Anonymous Window를 엽니다. 이 창은 짧은 Apex를 실행하는 곳입니다. [공식 실행 안내](https://trailhead.salesforce.com/content/learn/projects/quick-start-apex-coding-for-admins/execute-anonymous-blocks)
4. [setup.apex](salesforce/setup.apex)를 읽고 복사합니다. 실행하면 CRM100 접두어의 거래처 3개, 연락처 4개, 문의 3개를 만듭니다. 이미 같은 자료가 있으면 중단하도록 작성했습니다.
5. Open Log를 선택해 실행하고 로그에서 USER_DEBUG를 찾습니다. 데이터 생성 성공 문구를 확인합니다. 071번 조회로 실제 건수도 확인합니다.

준비 코드는 교재의 실습 재료를 만드는 것이므로 복사해도 됩니다. 매 문제의 답안을 직접 작성하는 것과 구분해 학습기록에 적습니다. 브라우저가 새 창을 차단하면 Salesforce의 Developer Console 창 열기를 허용해야 할 수 있습니다. 메뉴를 찾지 못하면 현재 화면과 오류를 확인한 뒤 진행합니다.

## 준비가 끝났는지 직접 확인하기

Query Editor에 아래 문장을 입력하고 Execute를 누릅니다. 코드 블록의 테두리는 복사하지 않습니다.

~~~sql
SELECT Name FROM Account WHERE Name LIKE 'CRM100-%' ORDER BY Name
~~~

CRM100-ID, CRM100-JP, CRM100-KR 세 행이 보여야 합니다. Id 열은 조직마다 달라질 수 있으므로 다른 사람의 긴 ID를 복사해 맞추지 않습니다. 0행이면 준비 코드를 실행한 조직과 지금 조회하는 조직이 같은지, 준비 로그에 실패가 있는지 확인합니다. 데이터가 이미 있다는 오류라면 먼저 기존 CRM100 자료를 조회합니다.

이제 [8단원 071번](lessons/08-soql.md#문제-071)을 풉니다. 001~070번에서 사용한 customers라는 표 이름은 여기서 사용하지 않습니다.

## Query Editor와 Execute Anonymous

071~080번의 SOQL은 콘솔 아래 Query Editor에 입력합니다. 실행 결과에서 ID와 Name, Subject를 읽습니다. Use Tooling API 옵션이 있다면 해제한 일반 데이터 조회를 사용합니다.

081~090번의 Apex는 Execute Anonymous에 문제별로 입력합니다. System.debug의 출력은 USER_DEBUG 로그에서 확인합니다. 같은 창에서 한 문제씩 실행하면 변수 이름 충돌을 피할 수 있습니다.

091~095번은 File > New > Apex Class에서 CRMPractice라는 클래스를 만든 뒤 메서드를 하나씩 클래스 중괄호 안에 추가하고 저장합니다. 공개된 최종 답안은 [CRMPractice.cls](salesforce/CRMPractice.cls)입니다. 호출 코드는 Execute Anonymous에 입력합니다.

097~100번은 CRMPracticeTest 클래스를 작성합니다. Test > New Run에서 해당 클래스를 선택해 실행하고 Tests 영역에서 메서드별 결과를 확인합니다. 최종 답안은 [CRMPracticeTest.cls](salesforce/CRMPracticeTest.cls)입니다. 오류가 나면 클래스 이름, 줄 번호, 메시지와 사용한 API 버전을 기록합니다.

## 081번 직전: 내 글자가 어디에 출력되는지 확인하기

Debug > Open Execute Anonymous Window를 열고 아래 한 줄만 입력합니다. Open Log를 선택한 뒤 Execute를 누릅니다.

~~~java
System.debug('연습 시작');
~~~

열린 실행 기록에서 USER_DEBUG 항목과 연습 시작이라는 글자를 찾습니다. 화면에서 바로 보이지 않으면 Logs 영역에서 방금 실행한 로그를 엽니다. Debug Only 같은 필터가 있으면 직접 남긴 로그를 찾기 쉽습니다. 여러 로그가 보일 때는 방금 실행한 시각을 확인합니다.

실행 기록이 로그이고 `System.debug`는 로그에 값을 적는 명령입니다. `System.debug(20);`으로 바꾸면 20이 기대됩니다. 이 한 줄의 출력 위치를 찾은 다음 081번을 풉니다.

## 091번 직전: 클래스 안에 메서드 넣는 자리

File > New > Apex Class에서 이름을 CRMPractice로 입력합니다. 처음에는 아래 틀로 저장할 수 있습니다. 자동으로 생성된 클래스 선언이 있다면 같은 선언을 두 번 붙이지 말고 편집 창 전체를 이 틀로 맞춥니다.

~~~java
public with sharing class CRMPractice {
    // 091번 메서드는 이 안에 작성합니다.
    // 092번 메서드는 091번 메서드가 끝난 뒤에 작성합니다.
}
~~~

첫 중괄호와 마지막 중괄호가 클래스의 범위입니다. 각 메서드도 자기 중괄호를 갖습니다. 메서드 안에 다음 메서드를 넣지 않습니다. 아래는 위치를 설명하는 모양이며 실행 코드는 아닙니다.

~~~text
CRMPractice 클래스 시작 {
    normalizeEmail 메서드 시작 {
        이메일을 처리할 코드
    } 이메일 메서드 끝

    elapsedMinutes 메서드 시작 {
        시간을 처리할 코드
    } 시간 메서드 끝
} 클래스 끝
~~~

문제를 풀며 사용할 입력과 반환값은 다음과 같습니다. 반환값은 기능을 실행한 뒤 돌려받는 결과입니다.

| 문제 | 메서드 이름 | 입력 | 반환할 값 |
|---|---|---|---|
| 091 | normalizeEmail | String value | String, 정리한 이메일 또는 null |
| 092 | elapsedMinutes | Datetime startAt, Datetime endAt | Long, 분 단위 정수 또는 null |
| 093 | needsFollowup | Integer minutes, Integer target | Boolean, true 또는 false |
| 094 | findLabCases | Set<Id> accountIds | List<Case>, 찾은 문의 목록 |
| 095 | createFollowups | Set<Id> caseIds | Integer, 새로 만든 작업 개수 |

091번의 첫 줄은 `public static String normalizeEmail(String value) {`입니다. 그 안에서 빈값 처리와 반환을 작성하고 중괄호를 닫습니다. 저장할 때 오류가 없으면 해당 문제에 있는 호출 코드를 Execute Anonymous에서 실행합니다. 클래스 선언 전체를 Execute Anonymous에 붙이지 않습니다.

`with sharing`은 레코드 공유 규칙을 따르도록 표시합니다. 그것만으로 모든 객체와 필드 권한을 확인하는 것은 아니므로 조회와 저장에는 아래의 사용자 모드를 따로 명시합니다. 자세한 보안 설계는 후속 주제이며 여기서는 오류를 숨기지 않고 기록합니다.

095번은 실제로 교육용 Task를 저장합니다. 이미 실행했다면 새로 생길 작업이 없어서 0이 나올 수 있습니다. 기존 작업이 있었는지 조회한 뒤 결과를 해석합니다. 먼저 대상 문의 목록과 기존 작업 목록을 출력하고, 이어서 새 작업 목록을 만든 뒤 저장하는 순서로 나눠 보세요.

## 097번 직전: 테스트를 저장하고 실행하기

테스트는 사람이 눈으로 결과를 보는 대신 코드가 기대값과 실제값을 비교하게 만드는 것입니다. File > New > Apex Class에서 CRMPracticeTest를 만들고 아래 틀로 시작합니다.

~~~java
@IsTest
private class CRMPracticeTest {
    // 097번 테스트 메서드를 여기에 작성합니다.
}
~~~

틀만 저장한 상태에는 실행할 테스트 메서드가 없습니다. 097번에서는 `@IsTest static void normalizesEmail() { ... }` 모양의 메서드 안에 실제 비교 코드를 씁니다. 점 세 개는 설명용 표시이므로 그대로 입력하지 않습니다.

`System.assertEquals('a@example.invalid', CRMPractice.normalizeEmail(' A@example.invalid '));`는 왼쪽 기대값과 오른쪽 실행 결과가 같은지 확인합니다. 맞으면 그 비교를 통과하고 다르면 실패 메시지가 나옵니다. 097번의 정상, null, 공백 세 입력을 모두 비교합니다.

1. CRMPractice와 CRMPracticeTest를 모두 저장합니다. 저장 오류가 있으면 아직 테스트할 단계가 아닙니다.
2. Test > New Run에서 CRMPracticeTest와 작성한 테스트 메서드를 선택해 실행합니다.
3. Tests 영역에서 끝날 때까지 상태를 확인합니다. 실행 대기와 통과는 다릅니다.
4. 실패하면 메시지의 기대값, 실제값, 줄 번호를 기록합니다. expected와 actual은 각각 기대값과 실제값이라는 뜻입니다.
5. 098~100번을 더한 뒤 네 메서드를 모두 실행하고 각 결과를 남깁니다.

테스트는 자체 가상 자료를 만들고 실행 후 데이터 변경을 되돌립니다. 테스트를 통과해도 일반 화면에 테스트용 문의 200건이 남아 있지 않는 것이 정상입니다. 일반 실행에서 만든 준비 자료와 테스트 안의 자료는 구분합니다. 099번의 200건은 대량 입력의 기본 점검이며 실제 운영 성능 시험을 뜻하지 않습니다.

## 오류 메시지를 읽는 순서

| 메시지에 보이는 말 | 먼저 확인할 것 |
|---|---|
| Unexpected token | 가리킨 줄과 앞줄의 세미콜론, 괄호, 중괄호 |
| Variable does not exist | 변수 이름 철자와 변수를 만든 코드 범위 |
| Method does not exist or incorrect signature | 클래스 저장 여부, 메서드 이름, 입력 개수와 자료형 |
| List index out of bounds | 목록이 비었는데 0번 값을 읽으려 했는지 |
| NullPointerException | null인 값에 점을 찍고 기능을 호출했는지 |
| DmlException | 저장할 필수 필드, 검증 규칙, 권한 오류의 상세 내용 |
| Assertion Failed | 코드가 낸 실제값과 테스트 기대값의 첫 차이 |

오류가 났다고 전체 코드를 계속 덧붙이지 않습니다. 작성 파일을 저장하고 첫 오류 한 개부터 고칩니다. 실제 메시지는 조직과 언어에 따라 다르므로 여기에 없는 오류는 원문을 기록합니다.

## 조직마다 달라질 수 있는 점

이 코드는 사용자 접근 수준을 WITH USER_MODE와 insert as user로 명시합니다. 이 문법을 지원하는 API 버전 58.0 이상에서 학습합니다. 조직의 최신 버전과 권한을 확인하고 저장한 버전을 기록하세요. 기본 보안 동작은 API 버전에 따라 달라질 수 있습니다.

기존 검증 규칙, 자동화, 필수 항목 추가 때문에 예제 저장이 실패할 수 있습니다. 오류를 기록하고 교육용 조직 설정을 확인합니다. 표준 상태값을 임의의 한국어 문자열로 바꾸지 마세요. 본 코드에서는 새 Case와 Task에 조직의 기본 상태값을 사용합니다.

095번의 작업 중복 방지는 순차 재실행 범위입니다. 두 요청의 동시 실행, 대량 운영 배치, 권한이 제한된 다른 사용자로 실행하는 상황은 후속 검증 범위입니다. 접근 권한, 동시성, 운영량을 검증하기 전에는 개인 개발 실습으로 표시합니다.

## 초기화와 제출

setup.apex를 재실행하면 자료가 이미 있다는 메시지가 나옵니다. 각 객체 목록에서 CRM100 자료를 확인하고 기존 데이터를 이어서 사용할 수 있습니다. 새 교육 조직에서 다시 시작하면 원본 상태를 얻을 수 있습니다.

Salesforce 조직 ID나 접근 토큰, 실제 연락처를 GitHub에 올리지 않습니다. 코드는 submissions에 저장하고 결과는 문제 번호, 통과/실패, 기대값과 실제값, 오류 원인으로 기록합니다. 실제 조직 실행이 끝나기 전에는 ‘기대 결과, 조직 미검증’으로 표시합니다.
