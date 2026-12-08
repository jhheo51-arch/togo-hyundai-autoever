# 첫날 안내

## 파일을 준비하기

1. GitHub의 togo-hyundaiautoever 저장소 첫 화면에서 Code 메뉴의 Download ZIP으로 내려받습니다. 파일 탐색기에서 압축을 모두 풉니다. 이미 로컬 저장소가 있다면 기존 crm-sql-lab/bootcamp-100 폴더를 사용합니다.
2. 폴더 안의 README.md가 교재 첫 페이지입니다. GitHub에서도 파일명을 클릭해 읽을 수 있습니다.
3. DB Browser for SQLite의 공식 다운로드 페이지에서 Windows용 설치판을 받아 설치합니다. 처음 실행하면 Open Database 기능으로 아래 파일을 엽니다. 버전이나 언어에 따라 메뉴 표현이 조금 다를 수 있습니다. [공식 다운로드](https://sqlitebrowser.org/dl/)
4. 이 과정의 data/crm-training.sqlite3를 선택합니다. 이것은 실습에 바로 쓸 수 있는 데이터 파일입니다. SQL 글자 파일 setup.sql과는 용도가 다릅니다.
5. Browse Data에서 customers 표를 선택해 A부터 F까지 가상 고객 여섯 명이 보이는지 확인합니다. 이 단계에서 행과 열을 눈으로 읽습니다.

## 첫 SQL을 실행하기

Execute SQL 탭에 아래를 직접 입력합니다. SELECT는 보여줄 열, FROM은 읽을 표를 정합니다. 별표는 모든 열입니다. ORDER BY는 결과 순서를 정하고 세미콜론은 문장을 끝냅니다.

~~~sql
SELECT *
FROM customers
ORDER BY customer_id;
~~~

실행 버튼을 누르면 고객 6행이 보여야 합니다. 한 번에 문제 하나만 실행하세요. 에디터에서 일부 글자만 선택한 상태라면 그 부분만 실행될 수 있으므로 선택을 해제합니다.

이제 SELECT *를 SELECT customer_id, name으로 바꾸어 실행합니다. 행은 6개이고 열은 두 개가 됩니다. 이 차이를 말로 설명할 수 있으면 001번과 002번을 풀 준비가 된 것입니다.

## SQL을 저장하기

에디터의 SQL 저장 기능으로 submissions/001.sql에 저장합니다. 저장 대화상자에서 파일 형식을 확인합니다. 메모장을 사용한다면 파일 이름을 001.sql로 하고 모든 파일 형식을 선택해 001.sql.txt가 되지 않게 합니다. 탐색기에서 파일 확장명을 표시하면 확인할 수 있습니다.

결과는 정답 문서의 표와 비교합니다. 행 수뿐 아니라 ID와 값, NULL도 확인합니다. 결과 내보내기는 도구의 결과 CSV 저장 기능을 쓰거나 기록 양식에 작은 결과표를 직접 적습니다.

## 자주 만나는 오류

| 현상 | 확인할 곳 |
|---|---|
| no such table | 데이터베이스를 열었는지, customers 철자가 맞는지 봅니다. |
| no such column | 데이터 사전에서 열 이름을 확인합니다. |
| near ... syntax error | 바로 앞의 쉼표, 작은따옴표, 괄호를 확인합니다. |
| 0행 | WHERE 조건을 잠시 빼서 원본의 실제 값을 봅니다. |
| 예상보다 행이 많음 | 조인한 표에서 같은 ID가 몇 번 나오는지 확인합니다. |
| database is locked | 같은 파일을 편집 중인 다른 창과 저장되지 않은 작업을 확인합니다. |

## 데이터가 바뀌었을 때

처음 내려받은 ZIP에서 crm-training.sqlite3를 새 폴더에 다시 풀어 엽니다. 기존 풀이와 기록을 보존하세요. data/setup.sql은 같은 데이터베이스를 만드는 원본 SQL입니다. 새 빈 데이터베이스에 Import Database from SQL 기능으로 적용할 수도 있습니다. 테이블이 이미 있으면 같은 이름 생성 오류가 나므로 새 빈 파일을 사용합니다.

## 선택 사항 | 자동 정답 비교

기본 학습은 DB Browser로 가능합니다. Python을 설치한 경우 bootcamp-100 폴더에서 아래처럼 실행할 수 있습니다. Python 실행이 안 되면 표를 직접 비교하며 계속 진행해도 됩니다.

~~~powershell
python tools/check_sql.py 1 submissions/001.sql
~~~

이 검사는 매번 setup.sql로 임시 데이터를 만들고 제출한 SELECT 결과를 정답 CSV와 비교합니다. 출력 열 이름, 값과 순서까지 확인합니다. 실패했다면 첫 차이를 읽고 수정합니다. 쿼리를 이해했는지까지 자동으로 판단하지는 않습니다.
