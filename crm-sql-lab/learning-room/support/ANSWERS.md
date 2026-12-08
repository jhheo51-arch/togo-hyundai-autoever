# 직접 시도한 뒤 읽는 보충 풀이

이 파일은 M01~M06의 참고 코드와 기대 결과입니다. [문제](README.md)를 직접 시도한 뒤 해당 번호만 읽습니다. 다른 코드도 요구한 범위와 결과를 올바르게 처리할 수 있습니다.

## M01 | NULL과 거부 0 구별

<details><summary>참고 코드와 기대 결과 열기</summary>

```sql
SELECT customer_id FROM customers WHERE consent IS NULL ORDER BY customer_id;
```

| customer_id |
|---|
| D |

B의 consent 0은 거부이고 D의 NULL은 미확인입니다. 두 값을 같게 처리하지 않습니다.

SQL 기대값은 기초 가상 DB 기준입니다.

</details>

## M02 | 전체 행 수와 값이 있는 행 수

<details><summary>참고 코드와 기대 결과 열기</summary>

```sql
SELECT COUNT(*) AS all_rows, COUNT(email) AS known_emails FROM customers;
```

| all_rows | known_emails |
|---|---|
| 6 | 5 |

고객은 6행이고 이메일 NULL인 C 한 명은 COUNT(email)에서 빠집니다. 문자열의 공백과 NULL은 다릅니다.

SQL 기대값은 기초 가상 DB 기준입니다.

</details>

## M03 | 답변 0건인 문의도 남기기

<details><summary>참고 코드와 기대 결과 열기</summary>

```sql
SELECT c.case_id, COUNT(a.activity_id) AS public_replies
FROM cases c LEFT JOIN activities a
 ON a.case_id=c.case_id AND a.actor='agent' AND a.visibility='public'
GROUP BY c.case_id ORDER BY c.case_id;
```

| case_id | public_replies |
|---|---|
| C01 | 2 |
| C02 | 0 |
| C03 | 1 |
| C04 | 0 |
| C05 | 1 |
| C06 | 0 |

활동 조건을 WHERE에 두면 답변이 없는 문의가 사라질 수 있습니다. LEFT JOIN으로 남은 빈 연결 행은 COUNT(activity_id)로 0건이 됩니다.

SQL 기대값은 기초 가상 DB 기준입니다.

</details>

## M04 | 정오를 포함하는 조건 구별

<details><summary>참고 코드와 기대 결과 열기</summary>

```sql
SELECT '2026-12-07 12:00:00' < '2026-12-07 12:00:00' AS strict_before,
       '2026-12-07 12:00:00' <= '2026-12-07 12:00:00' AS at_or_before;
```

| strict_before | at_or_before |
|---|---|
| 0 | 1 |

기준 시각과 같은 기록을 포함할지 먼저 정해야 합니다. 서로 다른 시간대나 형식의 시각을 이렇게 문자열로 비교해도 된다는 뜻은 아닙니다.

SQL 기대값은 기초 가상 DB 기준입니다.

</details>

## M05 | 같은 고객이 다시 나올 때 Map 갱신

<details><summary>참고 코드와 기대 결과 열기</summary>

```apex
List<String> values=new List<String>{'AX','AX','BY'};
Map<String,Integer> counts=new Map<String,Integer>();
for(String key:values){
 counts.put(key,counts.containsKey(key)?counts.get(key)+1:1);
}
List<String> keys=new List<String>(counts.keySet()); keys.sort();
for(String key:keys){System.debug(key+'='+counts.get(key));}
```

| 출력 순서 | 기대 로그 |
|---|---|
| 1 | AX=2 |
| 2 | BY=1 |

Map은 고객 번호별 횟수를 보관합니다. 입력 순서가 바뀌어도 집계는 같고, 출력 순서는 별도로 정렬합니다.

이 결과는 기대값이며 학습자 조직의 실제 성공 기록은 아닙니다.

</details>

## M06 | 로그 출력과 assert 실패 구별

<details><summary>참고 코드와 기대 결과 열기</summary>

```apex
// 첫 실행
Integer actual=2+2;
System.assertEquals(4,actual);
System.debug('첫 검사 통과');
```

첫 실행을 마친 뒤 창 내용을 비우고 다음 블록만 별도로 실행합니다.

```apex
// 두 번째 실행은 의도적으로 실패해야 합니다.
Integer actual=2+2;
System.assertEquals(3,actual);
```

| 실행 | 기대 |
|---|---|
| 기대값 4 | assert 통과 |
| 기대값 3 | assert 실패, Expected 3 / Actual 4 |

로그에 숫자를 적는 것만으로 기대값이 맞는지 검사되지 않습니다. 의도한 assert 실패와 뜻밖의 문법 오류를 구별해야 합니다. 두 블록을 한 번에 붙이면 변수 중복으로 다른 오류가 날 수 있습니다.

이 결과는 기대값이며 학습자 조직의 실제 성공 기록은 아닙니다.

</details>
