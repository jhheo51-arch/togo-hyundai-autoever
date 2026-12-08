Datetime startAt = Datetime.newInstanceGmt(2026,12,7,9,0,0);
Datetime endAt = Datetime.newInstanceGmt(2026,12,7,9,20,0);
Long minutes = (endAt.getTime()-startAt.getTime())/60000;
System.debug(minutes);
