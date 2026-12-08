SELECT day,
       ROUND((JULIANDAY(ends_at) - JULIANDAY(starts_at)) * 1440, 1) AS open_minutes
FROM business_calendar
ORDER BY day;
