PRAGMA foreign_keys=ON;
CREATE TABLE dealers(dealer_id TEXT PRIMARY KEY,market TEXT NOT NULL,name TEXT NOT NULL);
CREATE TABLE customers(customer_id TEXT PRIMARY KEY,dealer_id TEXT REFERENCES dealers,name TEXT,email TEXT,consent INTEGER CHECK(consent IN(0,1)));
CREATE TABLE cases(case_id TEXT PRIMARY KEY,customer_id TEXT REFERENCES customers,opened_at TEXT,priority TEXT,status TEXT);
CREATE TABLE activities(activity_id TEXT PRIMARY KEY,case_id TEXT REFERENCES cases,happened_at TEXT,actor TEXT,visibility TEXT);
CREATE TABLE reservations(reservation_id TEXT PRIMARY KEY,customer_id TEXT REFERENCES customers,scheduled_at TEXT,status TEXT);
CREATE TABLE dealer_snapshot(reservation_id TEXT PRIMARY KEY,customer_id TEXT REFERENCES customers,scheduled_at TEXT);
CREATE TABLE handoffs(event_id TEXT PRIMARY KEY,case_id TEXT REFERENCES cases,team TEXT,started_at TEXT);
CREATE TABLE business_calendar(day TEXT PRIMARY KEY,starts_at TEXT,ends_at TEXT);
INSERT INTO dealers VALUES ('J01','JP','Tokyo Demo'),('I01','ID','Jakarta Demo'),('K01','KR','Seoul Demo');
INSERT INTO customers VALUES
('A','J01','Demo A',' a@example.invalid ',1),('B','J01','Demo B','b@example.invalid',0),
('C','I01','Demo C',NULL,1),('D','I01','Demo D','d@example.invalid',NULL),
('E','K01','Demo E','A@example.invalid',1),('F','K01','Demo F','f@example.invalid',1);
INSERT INTO cases VALUES
('C01','A','2026-12-04 17:50:00','High','Open'),
('C02','B','2026-12-07 09:00:00','Normal','Open'),
('C03','C','2026-12-07 09:30:00','High','Closed'),
('C04','D','2026-12-07 10:00:00','Low','Open'),
('C05','A','2026-12-07 10:30:00','Normal','Open'),
('C06','F','2026-12-07 11:00:00','Low','Open');
INSERT INTO activities VALUES
('M01','C01','2026-12-04 17:55:00','agent','internal'),
('M02','C01','2026-12-07 09:10:00','agent','public'),
('M03','C01','2026-12-07 10:00:00','agent','public'),
('M04','C02','2026-12-07 09:01:00','bot','public'),
('M05','C03','2026-12-07 09:45:00','agent','public'),
('M06','C04','2026-12-07 10:05:00','customer','public'),
('M07','C04','2026-12-07 10:10:00','agent','internal'),
('M08','C05','2026-12-07 10:40:00','agent','public'),
('M09','C06','2026-12-07 11:05:00','agent','internal');
INSERT INTO reservations VALUES
('R1','A','2026-12-08 10:00:00','booked'),('R2','A','2026-12-08 14:00:00','booked'),
('R3','C','2026-12-08 10:00:00','booked'),('R4','B','2026-12-08 11:00:00','cancelled'),('R5','F','2026-12-09 09:00:00','booked');
INSERT INTO dealer_snapshot VALUES
('R2','A','2026-12-08 14:00:00'),('R3','C','2026-12-08 11:00:00'),('R5','F','2026-12-09 09:00:00'),('R6','D','2026-12-08 15:00:00');
INSERT INTO handoffs VALUES
('H1','C01','Sales','2026-12-07 09:00:00'),('H2','C01','Support','2026-12-07 10:00:00'),
('H3','C01','Sales','2026-12-07 11:00:00'),('H4','C02','Support','2026-12-07 09:00:00');
INSERT INTO business_calendar VALUES
('2026-12-04','2026-12-04 09:00:00','2026-12-04 18:00:00'),('2026-12-07','2026-12-07 09:00:00','2026-12-07 18:00:00');
