public with sharing class CRMPractice {
    public static String normalizeEmail(String value) {
        if (String.isBlank(value)) {
            return null;
        }
        return value.trim().toLowerCase();
    }

    public static Long elapsedMinutes(Datetime startAt, Datetime endAt) {
        if (startAt == null || endAt == null || endAt < startAt) {
            return null;
        }
        return (endAt.getTime() - startAt.getTime()) / 60000;
    }

    public static Boolean needsFollowup(Integer minutes, Integer target) {
        if (minutes == null || target == null || minutes < 0 || target < 0) {
            return false;
        }
        return minutes > target;
    }

    public static List<Case> findLabCases(Set<Id> accountIds) {
        if (accountIds == null || accountIds.isEmpty()) {
            return new List<Case>();
        }
        return [SELECT Id, Subject, AccountId FROM Case
                WHERE AccountId IN :accountIds AND Subject LIKE 'CRM100-%'
                WITH USER_MODE ORDER BY Subject];
    }

    public static Integer createFollowups(Set<Id> caseIds) {
        if (caseIds == null || caseIds.isEmpty()) {
            return 0;
        }
        List<Case> targets = [SELECT Id FROM Case
                             WHERE Id IN :caseIds AND Subject LIKE 'CRM100-%'
                             WITH USER_MODE];
        Set<Id> existingCaseIds = new Set<Id>();
        for (Task existing : [SELECT WhatId FROM Task
                              WHERE WhatId IN :caseIds AND Subject = 'CRM100 Follow-up'
                              WITH USER_MODE]) {
            existingCaseIds.add(existing.WhatId);
        }
        List<Task> pending = new List<Task>();
        for (Case target : targets) {
            if (!existingCaseIds.contains(target.Id)) {
                pending.add(new Task(WhatId=target.Id, Subject='CRM100 Follow-up'));
            }
        }
        if (!pending.isEmpty()) {
            insert as user pending;
        }
        return pending.size();
    }
}
