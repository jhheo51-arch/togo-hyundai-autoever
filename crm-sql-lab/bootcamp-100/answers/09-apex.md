# 9단원 풀이

각 블록은 Execute Anonymous에서 따로 실행합니다.

## 문제 081

~~~java
Integer waitingMinutes = 20;
System.debug(waitingMinutes);
~~~

**풀이** Integer는 정수, 변수는 값을 붙잡아 둘 이름입니다. 문장은 세미콜론으로 끝납니다.

**기대 결과** DEBUG에 20이 나옵니다.

## 문제 082

~~~java
String email = null;
System.debug(String.isBlank(email));
~~~

**풀이** true와 false는 참과 거짓입니다. 빈값을 먼저 확인하면 오류를 줄입니다.

**기대 결과** true입니다.

## 문제 083

~~~java
Integer minutes = 120;
if (minutes > 90) {
    System.debug('follow-up');
} else {
    System.debug('wait');
}
~~~

**풀이** if 괄호는 조건, 중괄호는 실행할 부분입니다.

**기대 결과** follow-up입니다. minutes를 90으로 바꾸면 wait여야 합니다.

## 문제 084

~~~java
List<String> customers = new List<String>{'A','B','C'};
System.debug(customers.size());
System.debug(customers[0]);
~~~

**풀이** List는 순서가 있는 목록입니다. 첫 위치는 0입니다.

**기대 결과** 3과 A입니다.

## 문제 085

~~~java
Integer count = 0;
for (Integer minutes : new List<Integer>{20,120,60}) {
    if (minutes > 90) {
        count++;
    }
}
System.debug(count);
~~~

**풀이** for는 목록의 각 값을 차례로 처리합니다.

**기대 결과** 1입니다.

## 문제 086

~~~java
Set<String> ids = new Set<String>{'A','A','B'};
System.debug(ids.size());
~~~

**풀이** Set은 같은 값을 중복 보관하지 않습니다.

**기대 결과** 2입니다.

## 문제 087

~~~java
Map<String,Integer> waiting = new Map<String,Integer>{'A'=>20,'B'=>120};
System.debug(waiting.get('B'));
~~~

**풀이** Map은 키와 값을 연결합니다. SQL 조인 후 빠르게 찾는 상황을 떠올리세요.

**기대 결과** 120입니다.

## 문제 088

~~~java
Datetime startAt = Datetime.newInstanceGmt(2026,12,7,9,0,0);
Datetime endAt = Datetime.newInstanceGmt(2026,12,7,9,20,0);
Long minutes = (endAt.getTime()-startAt.getTime())/60000;
System.debug(minutes);
~~~

**풀이** getTime은 밀리초 단위입니다. 60000으로 나눕니다.

**기대 결과** 20입니다. 영업시간 계산은 포함하지 않습니다.

## 문제 089

~~~java
String dealerName = 'CRM100-JP';
List<Account> found = [SELECT Id, Name FROM Account WHERE Name = :dealerName WITH USER_MODE];
System.debug(found.size());
~~~

**풀이** 콜론 뒤 변수값을 조회에 사용합니다. SQL 문자열을 직접 이어붙일 필요가 없습니다.

**기대 결과** 준비 데이터 기준 1입니다.

## 문제 090

~~~java
Set<String> names = new Set<String>{'CRM100-JP','CRM100-ID'};
List<Account> dealers = [SELECT Id, Name FROM Account WHERE Name IN :names WITH USER_MODE ORDER BY Name];
for (Account dealer : dealers) {
    System.debug(dealer.Name);
}
~~~

**풀이** 반복문 바깥에서 한 번 조회하고 결과 목록을 처리합니다.

**기대 결과** CRM100-ID와 CRM100-JP입니다.
