/* Generated from data/20261207_v1 CSV. Fictional only. */
(function(root){const data={
  "scope": [
    {
      "scenario": "missing_cancel",
      "market": "JP",
      "dealer": "J01",
      "target_date": "2026-12-08",
      "dealer_as_of_utc": "2026-12-07T08:00:00Z",
      "crm_as_of_utc": "2026-12-07T08:00:00Z",
      "dealer_extract": "complete"
    },
    {
      "scenario": "same_count",
      "market": "JP",
      "dealer": "J01",
      "target_date": "2026-12-08",
      "dealer_as_of_utc": "2026-12-07T08:00:00Z",
      "crm_as_of_utc": "2026-12-07T08:00:00Z",
      "dealer_extract": "complete"
    },
    {
      "scenario": "partial",
      "market": "JP",
      "dealer": "J01",
      "target_date": "2026-12-08",
      "dealer_as_of_utc": "2026-12-07T08:00:00Z",
      "crm_as_of_utc": "2026-12-07T08:00:00Z",
      "dealer_extract": "partial"
    },
    {
      "scenario": "late_duplicate",
      "market": "JP",
      "dealer": "J01",
      "target_date": "2026-12-08",
      "dealer_as_of_utc": "2026-12-07T08:00:00Z",
      "crm_as_of_utc": "2026-12-07T08:00:00Z",
      "dealer_extract": "complete"
    },
    {
      "scenario": "release_ok",
      "market": "JP",
      "dealer": "J01",
      "target_date": "2026-12-08",
      "dealer_as_of_utc": "2026-12-07T08:00:00Z",
      "crm_as_of_utc": "2026-12-07T08:00:00Z",
      "dealer_extract": "complete"
    },
    {
      "scenario": "release_ok",
      "market": "ID",
      "dealer": "I01",
      "target_date": "2026-12-08",
      "dealer_as_of_utc": "2026-12-07T08:00:00Z",
      "crm_as_of_utc": "2026-12-07T08:00:00Z",
      "dealer_extract": "complete"
    },
    {
      "scenario": "release_regression",
      "market": "JP",
      "dealer": "J01",
      "target_date": "2026-12-08",
      "dealer_as_of_utc": "2026-12-07T08:00:00Z",
      "crm_as_of_utc": "2026-12-07T08:00:00Z",
      "dealer_extract": "complete"
    },
    {
      "scenario": "release_regression",
      "market": "ID",
      "dealer": "I01",
      "target_date": "2026-12-08",
      "dealer_as_of_utc": "2026-12-07T08:00:00Z",
      "crm_as_of_utc": "2026-12-07T08:00:00Z",
      "dealer_extract": "complete"
    },
    {
      "scenario": "both_wrong",
      "market": "JP",
      "dealer": "J01",
      "target_date": "2026-12-08",
      "dealer_as_of_utc": "2026-12-07T08:00:00Z",
      "crm_as_of_utc": "2026-12-07T08:00:00Z",
      "dealer_extract": "complete"
    },
    {
      "scenario": "both_wrong",
      "market": "ID",
      "dealer": "I01",
      "target_date": "2026-12-08",
      "dealer_as_of_utc": "2026-12-07T08:00:00Z",
      "crm_as_of_utc": "2026-12-07T08:00:00Z",
      "dealer_extract": "complete"
    }
  ],
  "dealer_snapshot": [
    {
      "scenario": "missing_cancel",
      "market": "JP",
      "dealer": "J01",
      "customer_id": "A",
      "reservation_id": "R2",
      "scheduled_local": "2026-12-08T14:00:00+09:00"
    },
    {
      "scenario": "same_count",
      "market": "JP",
      "dealer": "J01",
      "customer_id": "A",
      "reservation_id": "R2",
      "scheduled_local": "2026-12-08T14:00:00+09:00"
    },
    {
      "scenario": "late_duplicate",
      "market": "JP",
      "dealer": "J01",
      "customer_id": "A",
      "reservation_id": "R2",
      "scheduled_local": "2026-12-08T14:00:00+09:00"
    },
    {
      "scenario": "release_ok",
      "market": "JP",
      "dealer": "J01",
      "customer_id": "A",
      "reservation_id": "R2",
      "scheduled_local": "2026-12-08T14:00:00+09:00"
    },
    {
      "scenario": "release_ok",
      "market": "ID",
      "dealer": "I01",
      "customer_id": "B",
      "reservation_id": "R3",
      "scheduled_local": "2026-12-08T10:00:00+07:00"
    },
    {
      "scenario": "release_regression",
      "market": "JP",
      "dealer": "J01",
      "customer_id": "A",
      "reservation_id": "R2",
      "scheduled_local": "2026-12-08T14:00:00+09:00"
    },
    {
      "scenario": "release_regression",
      "market": "ID",
      "dealer": "I01",
      "customer_id": "B",
      "reservation_id": "R3",
      "scheduled_local": "2026-12-08T10:00:00+07:00"
    },
    {
      "scenario": "both_wrong",
      "market": "JP",
      "dealer": "J01",
      "customer_id": "A",
      "reservation_id": "R2",
      "scheduled_local": "2026-12-08T14:00:00+09:00"
    },
    {
      "scenario": "both_wrong",
      "market": "ID",
      "dealer": "I01",
      "customer_id": "B",
      "reservation_id": "R3",
      "scheduled_local": "2026-12-08T10:00:00+07:00"
    }
  ],
  "crm_baseline": [
    {
      "scenario": "missing_cancel",
      "market": "JP",
      "dealer": "J01",
      "customer_id": "A",
      "reservation_id": "R1",
      "scheduled_local": "2026-12-08T10:00:00+09:00"
    },
    {
      "scenario": "missing_cancel",
      "market": "JP",
      "dealer": "J01",
      "customer_id": "A",
      "reservation_id": "R2",
      "scheduled_local": "2026-12-08T14:00:00+09:00"
    },
    {
      "scenario": "same_count",
      "market": "JP",
      "dealer": "J01",
      "customer_id": "A",
      "reservation_id": "R1",
      "scheduled_local": "2026-12-08T10:00:00+09:00"
    },
    {
      "scenario": "partial",
      "market": "JP",
      "dealer": "J01",
      "customer_id": "A",
      "reservation_id": "R2",
      "scheduled_local": "2026-12-08T14:00:00+09:00"
    },
    {
      "scenario": "late_duplicate",
      "market": "JP",
      "dealer": "J01",
      "customer_id": "A",
      "reservation_id": "R2",
      "scheduled_local": "2026-12-08T14:00:00+09:00"
    },
    {
      "scenario": "release_ok",
      "market": "JP",
      "dealer": "J01",
      "customer_id": "A",
      "reservation_id": "R1",
      "scheduled_local": "2026-12-08T10:00:00+09:00"
    },
    {
      "scenario": "release_ok",
      "market": "JP",
      "dealer": "J01",
      "customer_id": "A",
      "reservation_id": "R2",
      "scheduled_local": "2026-12-08T14:00:00+09:00"
    },
    {
      "scenario": "release_ok",
      "market": "ID",
      "dealer": "I01",
      "customer_id": "B",
      "reservation_id": "R3",
      "scheduled_local": "2026-12-08T10:00:00+07:00"
    },
    {
      "scenario": "release_regression",
      "market": "JP",
      "dealer": "J01",
      "customer_id": "A",
      "reservation_id": "R1",
      "scheduled_local": "2026-12-08T10:00:00+09:00"
    },
    {
      "scenario": "release_regression",
      "market": "JP",
      "dealer": "J01",
      "customer_id": "A",
      "reservation_id": "R2",
      "scheduled_local": "2026-12-08T14:00:00+09:00"
    },
    {
      "scenario": "release_regression",
      "market": "ID",
      "dealer": "I01",
      "customer_id": "B",
      "reservation_id": "R3",
      "scheduled_local": "2026-12-08T10:00:00+07:00"
    },
    {
      "scenario": "both_wrong",
      "market": "JP",
      "dealer": "J01",
      "customer_id": "A",
      "reservation_id": "R1",
      "scheduled_local": "2026-12-08T10:00:00+09:00"
    },
    {
      "scenario": "both_wrong",
      "market": "ID",
      "dealer": "I01",
      "customer_id": "B",
      "reservation_id": "R3",
      "scheduled_local": "2026-12-08T10:00:00+07:00"
    }
  ],
  "crm_candidate": [
    {
      "scenario": "release_ok",
      "market": "JP",
      "dealer": "J01",
      "customer_id": "A",
      "reservation_id": "R2",
      "scheduled_local": "2026-12-08T14:00:00+09:00"
    },
    {
      "scenario": "release_ok",
      "market": "ID",
      "dealer": "I01",
      "customer_id": "B",
      "reservation_id": "R3",
      "scheduled_local": "2026-12-08T10:00:00+07:00"
    },
    {
      "scenario": "release_regression",
      "market": "JP",
      "dealer": "J01",
      "customer_id": "A",
      "reservation_id": "R2",
      "scheduled_local": "2026-12-08T14:00:00+09:00"
    },
    {
      "scenario": "release_regression",
      "market": "ID",
      "dealer": "I01",
      "customer_id": "B",
      "reservation_id": "R3",
      "scheduled_local": "2026-12-08T11:00:00+07:00"
    },
    {
      "scenario": "both_wrong",
      "market": "JP",
      "dealer": "J01",
      "customer_id": "A",
      "reservation_id": "R1",
      "scheduled_local": "2026-12-08T10:00:00+09:00"
    },
    {
      "scenario": "both_wrong",
      "market": "ID",
      "dealer": "I01",
      "customer_id": "B",
      "reservation_id": "R3",
      "scheduled_local": "2026-12-08T10:00:00+07:00"
    }
  ],
  "received_events": [
    {
      "scenario": "late_duplicate",
      "market": "JP",
      "dealer": "J01",
      "arrival_order": "1",
      "event_id": "E01",
      "customer_id": "A",
      "reservation_id": "R1",
      "source_sequence": "1",
      "status": "booked",
      "scheduled_local": "2026-12-08T10:00:00+09:00"
    },
    {
      "scenario": "late_duplicate",
      "market": "JP",
      "dealer": "J01",
      "arrival_order": "2",
      "event_id": "E03",
      "customer_id": "A",
      "reservation_id": "R2",
      "source_sequence": "1",
      "status": "booked",
      "scheduled_local": "2026-12-08T14:00:00+09:00"
    },
    {
      "scenario": "late_duplicate",
      "market": "JP",
      "dealer": "J01",
      "arrival_order": "3",
      "event_id": "E02",
      "customer_id": "A",
      "reservation_id": "R1",
      "source_sequence": "2",
      "status": "cancelled",
      "scheduled_local": "2026-12-08T10:00:00+09:00"
    },
    {
      "scenario": "late_duplicate",
      "market": "JP",
      "dealer": "J01",
      "arrival_order": "4",
      "event_id": "E03",
      "customer_id": "A",
      "reservation_id": "R2",
      "source_sequence": "1",
      "status": "booked",
      "scheduled_local": "2026-12-08T14:00:00+09:00"
    }
  ]
};if(typeof module!=="undefined"&&module.exports)module.exports=data;else root.ReservationFixtures=data;})(globalThis);
