# 외부 실행 코드

SQL 실행은 [sql.js](https://github.com/sql-js/sql.js) 1.17.0을 사용합니다. `npm pack sql.js@1.17.0`으로 받은 패키지의 `dist/sql-wasm.js`, `dist/sql-wasm.wasm`, `LICENSE`를 `dist/vendor`에 포함했습니다. 라이선스 사본은 `dist/vendor/LICENSE-sql-js`입니다.

버전 변경 시 같은 패키지의 JS와 WASM 파일을 함께 교체하고 70문제 및 브라우저 검사를 다시 수행합니다. `build.py`는 이 외부 실행 파일을 덮어쓰지 않습니다. 수정 원본과 생성 파일은 GitHub에 함께 보관합니다.

참고 사이트의 문제와 해설, 로고를 가져오지 않았습니다. 화면 구조를 참고하고 자체 CRM 교재로 구현했습니다.
