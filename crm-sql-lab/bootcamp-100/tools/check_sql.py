"""제출한 조회 하나를 새 가상 데이터에서 실행해 결과를 비교합니다."""
import argparse
import csv
import sqlite3
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def main():
    parser = argparse.ArgumentParser(description="SQL 문제 번호와 작성한 파일을 입력하세요.")
    parser.add_argument("number", type=int)
    parser.add_argument("submission", type=Path)
    args = parser.parse_args()
    if not 1 <= args.number <= 70:
        parser.error("SQL 문제 번호는 1부터 70까지입니다.")

    try:
        query = args.submission.read_text(encoding="utf-8-sig")
        with (ROOT / f"data/expected-{args.number:03}.csv").open(
            encoding="utf-8", newline=""
        ) as source:
            expected = list(csv.reader(source))
        with sqlite3.connect(":memory:") as connection:
            connection.executescript((ROOT / "data/setup.sql").read_text(encoding="utf-8"))
            connection.execute("PRAGMA query_only=ON")
            # 이 도구의 학습 범위는 조회입니다. 파일 연결과 환경 변경도 차단합니다.
            denied = {sqlite3.SQLITE_ATTACH, sqlite3.SQLITE_DETACH, sqlite3.SQLITE_PRAGMA}
            connection.set_authorizer(
                lambda action, *details: sqlite3.SQLITE_DENY
                if action in denied else sqlite3.SQLITE_OK
            )
            cursor = connection.execute(query)
            if cursor.description is None:
                raise ValueError("결과 열을 만드는 SELECT 문을 작성하세요.")
            actual = [[column[0] for column in cursor.description]]
            actual.extend(
                ["NULL" if value is None else str(value) for value in row]
                for row in cursor.fetchall()
            )
    except (OSError, sqlite3.Error, ValueError) as error:
        print(f"실행 확인 필요: {error}")
        return 2

    if actual == expected:
        print(f"{args.number:03} 결과 일치 ({len(actual) - 1}행). 풀이를 말로 설명해 보세요.")
        return 0
    print(f"{args.number:03} 결과 차이. 열 이름과 정렬도 비교합니다.")
    for index in range(max(len(actual), len(expected))):
        wanted = expected[index] if index < len(expected) else ["행 없음"]
        got = actual[index] if index < len(actual) else ["행 없음"]
        if wanted != got:
            print(f"첫 차이 {index} (0은 열 이름)\n기대 {wanted}\n실제 {got}")
            break
    return 1


if __name__ == "__main__":
    raise SystemExit(main())
