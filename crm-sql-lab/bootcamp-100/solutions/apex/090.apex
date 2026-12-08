Set<String> names = new Set<String>{'CRM100-JP','CRM100-ID'};
List<Account> dealers = [SELECT Id, Name FROM Account WHERE Name IN :names WITH USER_MODE ORDER BY Name];
for (Account dealer : dealers) {
    System.debug(dealer.Name);
}
