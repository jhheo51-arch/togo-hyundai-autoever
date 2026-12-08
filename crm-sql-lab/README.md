# Salesforce CRM 운영 SQL 개인 실습

**[브라우저 학습실 열기](https://jhheo51-arch.github.io/togo-hyundaiautoever/crm-sql-lab/learning-room/dist/)**: SQL을 처음 보면 첫 연습에서 행과 열부터 읽습니다. 개념노트, 표 설명, 100문제 직접 풀기, 내 복습과 심화 과정을 한 화면에서 사용합니다. GitHub Pages 공개 사이트이며 Codex 구독이나 ChatGPT 로그인이 필요 없습니다. 풀이 기록은 현재 브라우저에 저장됩니다. [사용과 결과 저장 방법](learning-room/README.md)

**100문제 다음에는 [심화 과정 24과제와 프로젝트 2개](advanced/README.md)를 진행합니다.** [첫 파일 만들기](advanced/FIRST-STEPS.md), [프로젝트 1: 딜러 원본 검수](advanced/projects/P1.md), [프로젝트 2: Salesforce 검수와 후속 작업](advanced/projects/P2.md), [완료 관문](advanced/READINESS.md)을 제공합니다. 구현할 과제와 가상 입력을 준비한 상태이며 수료만으로 실무 투입을 보장하지 않습니다.

**SQL을 처음 시작한다면 [100문제 부트캠프](bootcamp-100/README.md)부터 진행하세요.** SQL 70문제, SOQL 10문제, Apex 20문제에 설치 안내, 가상 데이터베이스, 힌트, 정답, 실행 결과, 진도표와 제출 방법을 제공합니다. 첫날은 [시작 안내](bootcamp-100/START-HERE.md)에서 데이터 파일을 열고 001번을 풉니다.

처음 배우는 분은 위의 100문제 과정을 기본 경로로 사용합니다. [첫날 실행과 저장](bootcamp-100/START-HERE.md), [매일 공부하고 GitHub에 등록하는 법](bootcamp-100/SUBMIT.md), [현대오토에버 CRM 직무와의 연결](bootcamp-100/WHY-CRM.md)을 순서대로 필요할 때 읽습니다.

아래 세 폴더는 기초를 익힌 뒤 스스로 넓혀 볼 별도 프로젝트입니다. [학습가이드](학습가이드.md)와 [실습기록 양식](실습기록_양식.md)을 사용해 [상담 첫 응답](01-first-response/README.md), [고객 중복 판정](02-duplicate-review/README.md), [상담 담당팀 이관](03-case-handoff/README.md)을 진행할 수 있습니다. 이 세 프로젝트는 직접 채울 폴더와 안내 문서를 준비한 상태입니다. 100문제 과정의 제출물은 bootcamp-100/submissions에 저장합니다.

직접 쿼리를 작성하고, 손으로 구한 기대값과 실제 결과를 비교하는 실습 후보입니다. 아래 사례와 운영 기준은 가상이며, 현대오토에버 내부 정책은 미확인입니다.

| 후보 | 운영자가 결정할 일 | 직접 만들 결과 |
|---|---|---|
| 상담 첫 응답 지연 분석 | 지금 어느 문의에 먼저 답할까? | 영업시간 기준 미응답 목록과 고객에게 첫 답변이 가기까지 걸린 시간 |
| 고객 중복 판정 규칙 검증 | 새 중복 규칙을 켜면 서로 다른 고객까지 묶일까? | 기존 규칙과 변경안의 오탐, 미탐 목록 및 판정 근거 |
| 상담 담당팀 이관 분석 | 어느 팀 사이에서 문의가 되돌아오고 오래 머무를까? | 문의별 담당 이력, 팀별 체류 시간, 왕복 이관 목록 |

## 첫 추천 | 상담 첫 응답 지연

입력은 문의, 상담 활동, 영업일별 운영 시작과 종료 시각입니다. 고객이 작성한 문의를 대상으로 최초 공개 상담원 답변을 찾습니다. 자동 접수 알림과 내부 메모는 제외합니다. 미응답 문의는 조회 기준 시각까지 계산합니다.

손으로 풀 첫 사례는 금요일 17시 50분 접수, 같은 날 17시 55분 내부 메모, 월요일 09시 10분 첫 공개 답변입니다. 현지 영업시간은 평일 09~18시이며 이 예시의 월요일은 영업일입니다. 기대값은 금요일 10분과 월요일 10분을 합한 20분입니다. 월요일이 휴일이라면 달력과 답변 입력을 어떻게 바꿔 시험할지 직접 정합니다.

완료 기준은 미응답 건도 목록에 남고, 담당자가 개별 문의의 계산 근거를 확인할 수 있는 것입니다. SQL, 결과표, 처음에 틀렸던 조건과 수정 이유를 남깁니다. Salesforce 확장은 가상 Case를 조회하고 후속 조치 Task를 중복 없이 등록하는 기능을 후보로 둡니다.

Salesforce는 Case와 서비스 목표 시간 계산에 영업시간을 적용합니다. GitHub의 Fivetran Zendesk 모델은 다른 상담 제품의 SQL 사례이며, 내부 활동과 실제 답변 구분이 결과에 어떤 영향을 주는지 참고할 수 있습니다. [Salesforce 영업시간](https://help.salesforce.com/s/articleView?id=customize_supporthours.htm&language=en_US&type=0) / [GitHub 변경 기록](https://github.com/fivetran/dbt_zendesk/blob/main/CHANGELOG.md)

중복 판정 실습에서는 공유 전화번호를 쓰는 서로 다른 가상 고객과 연락처 표기만 다른 같은 가상 고객을 준비합니다. 정답 쌍을 먼저 표시하고 두 규칙의 결과와 대조합니다. 이관 분석에서는 같은 문의가 A팀에서 B팀을 거쳐 A팀으로 돌아온 사례와 아직 담당 중인 마지막 구간을 포함합니다. [Salesforce 중복 관리](https://help.salesforce.com/s/articleView?id=managing_duplicates_overview.htm&language=en_US)
