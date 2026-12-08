String dealerName = 'CRM100-JP';
List<Account> found = [SELECT Id, Name FROM Account WHERE Name = :dealerName WITH USER_MODE];
System.debug(found.size());
