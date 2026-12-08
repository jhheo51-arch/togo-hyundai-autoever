-- 교육용 가상 baseline 입력만 생성합니다. 대조 정답은 포함하지 않습니다.
CREATE TABLE lab_crm (reservation_id TEXT, customer_id TEXT, scheduled_at TEXT, market TEXT, status TEXT);
INSERT INTO lab_crm VALUES ('R1','A','2026-12-08T01:00:00Z','JP','booked');
INSERT INTO lab_crm VALUES ('R2','A','2026-12-08T05:00:00Z','JP','booked');
INSERT INTO lab_crm VALUES ('R3','C','2026-12-08T01:00:00Z','ID','booked');
INSERT INTO lab_crm VALUES ('R5','F','2026-12-09T00:00:00Z','ID','booked');
CREATE TABLE lab_dealer (reservation_id TEXT, customer_id TEXT, scheduled_at TEXT, market TEXT, status TEXT);
INSERT INTO lab_dealer VALUES ('R2','A','2026-12-08T05:00:00Z','JP','booked');
INSERT INTO lab_dealer VALUES ('R3','C','2026-12-08T02:00:00Z','ID','booked');
INSERT INTO lab_dealer VALUES ('R5','F','2026-12-09T00:00:00Z','ID','booked');
INSERT INTO lab_dealer VALUES ('R6','D','2026-12-08T06:00:00Z','ID','booked');
CREATE TABLE lab_batch (batch_id TEXT, captured_at TEXT, as_of TEXT, complete INTEGER, transport_status TEXT);
INSERT INTO lab_batch VALUES ('B001','2026-12-07T23:00:00Z','2026-12-08T00:00:00Z',1,'ok');
