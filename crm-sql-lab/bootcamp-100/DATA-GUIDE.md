# 용어와 데이터 사전

## 처음 쓰는 말

| 말 | 쉬운 뜻 |
|---|---|
| 데이터베이스 | 관련 표를 함께 보관하는 파일 또는 시스템 |
| 테이블 | 열과 행으로 된 표 |
| 컬럼, 필드 | 고객 ID처럼 각 기록이 갖는 항목 |
| 행, 레코드 | 고객 한 명 또는 문의 한 건 |
| 키 | 특정 기록을 구별하는 값 |
| 쿼리 | 데이터를 골라 읽거나 처리하는 명령 |
| NULL | 값이 알려져 있지 않음 |
| 조인 | 관련 키를 기준으로 표를 연결하는 것 |
| 집계 | 여러 행을 묶어 개수나 합계 등을 구하는 것 |
| CTE | WITH로 중간 조회에 이름을 붙이는 방법 |
| 윈도 함수 | 각 행을 유지하면서 묶음 안의 순서나 합계를 구하는 기능 |
| 객체, sObject | Salesforce에서 Account나 Case 같은 데이터 종류 및 그 레코드 |
| SOQL | Salesforce 객체와 관계를 조회하는 언어 |
| Apex | Salesforce의 업무 처리 코드를 작성하는 언어 |
| DML | 레코드를 삽입하거나 수정하는 작업 |
| 단언, assert | 실제값이 기대값과 같은지 자동으로 확인하는 문장 |

## 이름과 기호를 읽는 보조 사전

| 말 | 쉬운 뜻과 예 |
|---|---|
| 함수 | 값을 넣으면 정해진 처리를 해서 결과를 주는 기능. LOWER('ABC')는 abc |
| 별명, alias | 결과 열이나 표를 짧게 부르는 임시 이름. COUNT(*) AS total |
| 문자열, String | 글자로 취급하는 값. 'Open', 'Demo A' |
| 정수, Integer | 소수 부분이 없는 수. 0, 20, 120 |
| 참과 거짓, Boolean | 조건이 맞는지 표현하는 true와 false |
| ID | 기록을 구별하는 값. A는 고객, C01은 문의, R1은 예약 |
| 디버그 로그 | 프로그램이 실행하며 남긴 확인용 기록 |
| 반환, return | 메서드가 계산한 결과를 호출한 곳에 돌려주기 |
| 인자, 매개변수 | 함수에 전달하는 값과 그 값을 받는 이름 |
| 스냅샷 | 특정 시점의 상태를 담은 자료. 여기서는 딜러 유효 예약 목록 |
| 인터페이스 | 두 시스템이 데이터를 주고받는 약속과 연결 부분 |
| 대조, reconciliation | 같은 기록이 양쪽에서 맞는지 비교하는 일 |
| 재실행 | 같은 기능을 다시 실행하기. 중복 생성 여부를 확인해야 함 |
| 가상 데이터 | 학습 목적으로 만든 기록. 실제 고객 기록이 아님 |

## SQLite 표

| 표 | 한 행의 의미와 개수 | 열의 뜻 |
|---|---|---|
| dealers | 딜러 하나, 3행 | dealer_id는 딜러 키, market은 JP/ID/KR 가상 법인, name은 이름 |
| customers | 고객 하나, 6행 | customer_id는 고객 키, dealer_id는 소속 딜러, name, email, consent는 동의 1/거부 0/미확인 NULL |
| cases | 문의 하나, 6행 | case_id, customer_id, opened_at 접수 시각, priority 우선순위, status 처리 상태 |
| activities | 활동 하나, 9행 | activity_id, case_id, happened_at, actor는 agent/bot/customer, visibility는 public/internal |
| reservations | CRM 예약 하나, 5행 | reservation_id, customer_id, scheduled_at, status는 booked/cancelled |
| dealer_snapshot | 원본 유효 예약 하나, 4행 | reservation_id, customer_id, scheduled_at |
| handoffs | 담당 시작 이력 하나, 4행 | event_id, case_id, team, started_at |
| business_calendar | 영업 구간 하나, 2행 | day, starts_at, ends_at |

## 업무 규칙

공개 상담원 답변은 actor가 agent이고 visibility가 public인 활동입니다. 자동 알림, 고객 글, 내부 메모는 첫 답변에서 제외합니다. 문의 C01은 금요일 17시 50분 접수됐고 월요일 09시 10분에 첫 공개 답변이 있습니다. 달력상 대기는 3800분이며 영업시간 대기는 20분입니다.

열린 문의와 미응답 문의는 다른 조건입니다. Closed인 C03에도 답변 기록이 있습니다. 답변이 있어도 상태가 Open일 수 있습니다.

JP, ID, KR은 법인 구분용 표기입니다. 본 과정 SQL 시간은 모두 같은 교육용 현지 시각으로 취급합니다. 영업 달력은 금요일과 월요일 09~18시를 포함하며 주말은 쉬는 것으로 가정합니다. 조회 기준 시각은 2026-12-07 12:00:00입니다. 달력이 완전하지 않은 실무 자료에는 0시간으로 처리하기 전 추가 검증이 필요합니다.

## 예약 대조에서 꼭 기억할 가정

dealer_snapshot은 이번 실습 범위의 유효 예약이 빠짐없이 들어 있는 자료라고 가정합니다. 비교 대상은 CRM에서 booked인 예약입니다. 취소 상태인 R4는 유효 예약 대조에서 제외합니다. 실제 연계 자료가 일부만 전달됐다면 한쪽에서 안 보인다는 이유만으로 취소를 확정할 수 없습니다.

## 파일 역할

setup.sql이 가상 데이터 생성 원본이고 crm-training.sqlite3는 즉시 열기 위한 같은 내용의 사본입니다. expected-001.csv부터 expected-070.csv는 정답 쿼리를 실행한 결과이며, NULL은 문자 NULL로 표시합니다. 부트캠프 데이터는 기존 data/20261207_v1의 예약 시나리오와 별도로 설계했습니다.
