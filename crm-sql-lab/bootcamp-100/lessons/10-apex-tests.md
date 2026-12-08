# 10단원 | 재사용 기능과 자동 테스트

91~95번은 File > New > Apex Class에서 CRMPractice를 만든 뒤 메서드를 하나씩 추가합니다. 최종 클래스는 [정답 파일](../salesforce/CRMPractice.cls)에 있습니다. 96번은 Execute Anonymous입니다. 97~100번은 CRMPracticeTest 클래스를 작성하고 Test > New Run에서 실행합니다.

## 새 개념

static 메서드는 클래스 이름으로 호출합니다. List는 여러 레코드, Set은 중복 없는 ID, Map은 ID로 찾는 값입니다. DML은 레코드를 저장하는 작업입니다. 가상 개발 조직에서만 실습합니다. 본 단원의 정답은 조직 실행 미검증입니다.

## 문제 091 | 이메일 메서드

CRMPractice 클래스를 만들고 normalizeEmail을 작성하세요. null/공백은 null, 나머지는 공백 제거와 소문자 변환입니다.

**저장** submissions/091.md에 본인의 코드, 실행 로그와 풀이를 남깁니다.

**완료 기준** a@example.invalid

<details><summary>힌트</summary>

클래스는 기능 묶음, 메서드는 입력을 받아 결과를 돌려주는 기능입니다.

</details>

[풀이](../answers/10-apex-tests.md#문제-091)

## 문제 092 | 시간 검증 메서드

같은 클래스에 elapsedMinutes를 추가하세요. 입력이 없거나 종료가 시작보다 앞서면 null을 반환합니다.

**저장** submissions/092.md에 본인의 코드, 실행 로그와 풀이를 남깁니다.

**완료 기준** 20. 역전과 null 입력은 null입니다.

<details><summary>힌트</summary>

return은 결과를 돌려줍니다. 밀리초를 정수 분으로 내림합니다.

</details>

[풀이](../answers/10-apex-tests.md#문제-092)

## 문제 093 | 업무 기준 분리

needsFollowup을 추가하세요. 음수와 null은 false, 대기 시간이 기준보다 클 때 true입니다.

**저장** submissions/093.md에 본인의 코드, 실행 로그와 풀이를 남깁니다.

**완료 기준** false와 true입니다.

<details><summary>힌트</summary>

가상 업무 기준을 입력으로 받아 경계값을 시험합니다.

</details>

[풀이](../answers/10-apex-tests.md#문제-093)

## 문제 094 | 거래처별 조회

findLabCases를 추가하세요. 전달한 Account ID에 속하는 CRM100 문의만 조회하고 빈 입력이면 빈 목록입니다.

**저장** submissions/094.md에 본인의 코드, 실행 로그와 풀이를 남깁니다.

**완료 기준** 준비 데이터 기준 2입니다.

<details><summary>힌트</summary>

with sharing과 명시적 WITH USER_MODE를 사용하고 조직 권한 오류를 숨기지 않습니다.

</details>

[풀이](../answers/10-apex-tests.md#문제-094)

## 문제 095 | 후속 작업 생성

createFollowups를 추가하세요. 전달받은 실습 문의에만 작업을 만들고 기존 같은 제목 작업이 있으면 건너뜁니다.

**저장** submissions/095.md에 본인의 코드, 실행 로그와 풀이를 남깁니다.

**완료 기준** 새 준비 데이터에서 3과 0입니다. 이전 실행으로 작업이 있으면 첫 값도 0입니다.

<details><summary>힌트</summary>

한 번 조회해 Set을 만들고 반복문 밖에서 목록을 저장합니다. 이 예제는 순차 재실행 중복만 방지하며 동시 실행은 별도 설계 과제입니다.

</details>

[풀이](../answers/10-apex-tests.md#문제-095)

## 문제 096 | 실패 메시지 읽기

이름이 없는 Account 저장을 try/catch로 실행해 실패를 확인하세요. 실습은 savepoint로 항상 되돌립니다.

**저장** submissions/096.md에 본인의 코드, 실행 로그와 풀이를 남깁니다.

**완료 기준** 이름 필수에 관한 DML 오류 메시지. 정확한 문장은 조직 언어에 따라 다릅니다.

<details><summary>힌트</summary>

Execute Anonymous에서 실행합니다. 오류를 정상 성공으로 바꾸지 않고 원인을 기록합니다.

</details>

[풀이](../answers/10-apex-tests.md#문제-096)

## 문제 097 | 첫 자동 테스트

CRMPracticeTest 클래스를 새로 만들고 정규화의 정상값과 null/공백을 단언하세요.

**저장** submissions/097.md에 본인의 코드, 실행 로그와 풀이를 남깁니다.

**완료 기준** 테스트 메서드 normalizesEmail 통과가 기대됩니다.

<details><summary>힌트</summary>

@IsTest 메서드는 실제값과 기대값을 비교합니다. 테스트 기록은 끝나면 롤백됩니다.

</details>

[풀이](../answers/10-apex-tests.md#문제-097)

## 문제 098 | 경계값 테스트

CRMPracticeTest 클래스 안에 시간 역전, null, 기준 90분 경계 테스트를 추가하세요.

**저장** submissions/098.md에 본인의 코드, 실행 로그와 풀이를 남깁니다.

**완료 기준** checksTimeAndBoundary 통과가 기대됩니다.

<details><summary>힌트</summary>

정상 예제 하나에 더해 경계와 실패 입력을 확인합니다.

</details>

[풀이](../answers/10-apex-tests.md#문제-098)

## 문제 099 | 200건과 재실행

동일 클래스에 200개 가상 문의의 작업 생성과 두 번째 실행 중복 방지 테스트를 추가하세요.

**저장** submissions/099.md에 본인의 코드, 실행 로그와 풀이를 남깁니다.

**완료 기준** 첫 생성 200, 두 번째 0, 실제 작업 200건입니다.

<details><summary>힌트</summary>

테스트가 만든 데이터로 검증합니다. 기존 조직 자료에 의존하지 않습니다.

</details>

[풀이](../answers/10-apex-tests.md#문제-099)

## 문제 100 | 최종 보호와 설명

동일 클래스에 빈 입력과 실습 외 문의 테스트를 추가하세요. 네 테스트를 실행하고 SQL 결과와 Apex 역할을 설명하세요.

**저장** submissions/100.md에 본인의 코드, 실행 로그와 풀이를 남깁니다.

**완료 기준** 네 테스트 메서드 통과를 확인합니다. SQL 70번까지와 별도의 실제 조직 결과로 기록합니다.

<details><summary>힌트</summary>

동시 실행, 권한 부족 사용자, 실제 기업 데이터는 추가 검증 범위로 명시합니다.

</details>

[풀이](../answers/10-apex-tests.md#문제-100)
