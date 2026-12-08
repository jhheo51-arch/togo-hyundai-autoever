# 심화 SQL 시작용 가상 DB

## 문제 정의

A04~A06에서 JSON 읽기 프로그램을 먼저 만들지 않아도 SQL 대조를 시작할 수 있도록 입력 표를 준비했습니다. P1 정답 SQL이나 완성 프로그램은 포함하지 않습니다.

## 문제 해결

`baseline.sqlite3`는 `../fixtures.json`의 baseline 사례를 옮긴 학습용 사본입니다. `setup-baseline.sql`은 같은 표와 입력을 재생성하는 원본입니다. 모든 이름과 기록은 가상입니다.

| 표 | 한 행의 뜻 | 행 수 | 주요 항목 |
|---|---|---|---|
| lab_crm | CRM의 유효 예약 | 4 | reservation_id, customer_id, scheduled_at, market, status |
| lab_dealer | 딜러 원본의 유효 예약 | 4 | CRM과 같은 비교 항목 |
| lab_batch | 딜러 자료의 추출 정보 | 1 | batch_id, captured_at, as_of, complete, transport_status |

reservation_id는 예약 번호, customer_id는 고객 번호입니다. scheduled_at은 UTC 예약 시각, market은 가상 법인, status는 booked입니다. captured_at은 추출 시각이고 as_of는 검수 기준 시각입니다. complete의 1은 해당 범위의 명단이 완전하다는 가상 표시입니다.

처음에는 DB를 본인 `advanced/submissions/A05/data/`로 복사하고 DB Browser에서 그 사본을 엽니다. [작은 연습의 순서](../BRIDGES.md)를 따릅니다. 브라우저 학습실의 100문제 실행기는 기초 DB를 사용하므로 이 표가 없습니다. 심화 SQL은 이 파일을 연 DB Browser에서 실행합니다.

DB를 다시 만들고 싶으면 DB Browser에서 **새 데이터베이스**를 만들고 본인 폴더에 다른 이름으로 저장합니다. Execute SQL에서 setup-baseline.sql 내용을 실행하고 Write Changes로 저장합니다. 이미 표가 있는 DB에 반복 실행하면 table already exists 오류가 납니다. 기존 DB를 지우지 말고 새 이름의 빈 DB에서 실행합니다.

## 결과 검토

### 사용 제한

기초 DB와 표 이름, 시간대, 입력 형태가 다릅니다. 이 자료는 baseline만 담으며 나머지 9개 반례의 파일 입력 처리는 P1에서 직접 구현합니다.

### 앞으로 추진

양쪽 4행과 배치 1행을 확인하면 A05의 대조 SQL을 직접 작성합니다. 결과와 설명을 저장한 뒤 사본에서 NULL 시각 반례를 시험합니다. P1에서는 직접 만든 파일 읽기 단계가 같은 입력을 생성하는지 확인합니다.
