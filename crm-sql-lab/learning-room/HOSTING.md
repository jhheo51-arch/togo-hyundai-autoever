# 학습실 배포와 유지 방법

## 문제 정의

Codex와 ChatGPT 구독 상태에 학습 접근을 의존하지 않도록 GitHub 저장소와 GitHub Pages를 기본 배포 경로로 사용합니다. 기존 Sites는 이전 배포본으로 남깁니다.

## 문제 해결

**[GitHub Pages 학습실 열기](https://jhheo51-arch.github.io/togo-hyundai-autoever/crm-sql-lab/learning-room/dist/)**

GitHub Pages가 master 브랜치의 파일을 제공합니다. 공개 주소이며 Codex 구독과 ChatGPT 로그인 없이 사용할 수 있습니다. 별도 서버나 API 키가 필요 없는 정적 HTML과 JavaScript이며 SQL은 브라우저에서 실행됩니다. GitHub 저장소와 Pages 설정을 유지하면 이 주소를 계속 사용할 수 있습니다. 영구적인 서비스 제공을 보장한다는 뜻은 아닙니다.

### 기존 학습 기록 옮기기

1. [이전 Sites 학습실](https://crm-sql-learning-room-20261208.sooyeon-jun-0389.chatgpt.site)에서 전체 기록 백업을 눌러 JSON 파일을 내려받습니다.
2. 새 GitHub Pages 학습실을 엽니다.
3. 백업 가져오기에서 그 JSON 파일을 고릅니다. 이미 내용이 있는 문제는 덮어쓰지 않습니다.
4. 문제를 열어 코드와 메모가 남아 있는지 확인합니다. 앞으로 새 주소를 즐겨찾기에 저장합니다.

Sites와 GitHub Pages처럼 호스트가 다르면 브라우저 저장 공간도 다릅니다. GitHub 서버에 개인 풀이가 자동 업로드되지는 않습니다. 기기를 옮길 때도 백업 파일을 사용합니다.

### 원본과 사본

| 위치 | 역할 | 최신 여부와 반영 |
|---|---|---|
| GitHub crm-sql-lab/learning-room | 수정 원본과 dist | 최신 기준 원본, 커밋과 푸시로 관리 |
| 같은 폴더의 dist | Pages가 직접 제공하는 실행 파일 | GitHub 원본과 동일, 별도 배포 사본 없음 |
| C:/STA Track/Codex/crm-learning-room-20261208-v1 | 이전 Sites 배포용 소스 사본 | 이전 배포 전용, 기본 주소가 아님 |
| C:/STA Track/Codex/crm-learning-room-20261208-v1.tar.gz 및 v2.tar.gz | 이전 Sites 배포 압축본 | 이전 배포 보관본, 수정 원본이 아님 |
| 각 브라우저와 내려받은 JSON | 개인 풀이와 메모 | GitHub 및 사이트 배포에 자동 포함되지 않음 |

Sites의 마지막 소스 커밋은 64e27442092217aaefca97f655fad7de97a7fb9c입니다. 이후 GitHub Pages 갱신이 Sites를 자동 갱신하지는 않습니다.

### 교재를 바꾸고 배포하는 순서

저장소 최상위 터미널에서 다음 검사를 실행합니다. 학습만 할 때는 실행할 필요 없습니다.

```powershell
python crm-sql-lab/learning-room/build.py
python crm-sql-lab/advanced/check_materials.py
node crm-sql-lab/learning-room/test-sql.cjs
node crm-sql-lab/learning-room/test-beginner.cjs
node crm-sql-lab/learning-room/test-storage.cjs
```

바뀐 원본과 dist를 함께 커밋하고 master에 푸시합니다. 저장소 Actions의 pages build and deployment 결과를 확인한 뒤 새 주소에서 첫 연습을 실행합니다. Pages 설정은 Settings, Pages의 master 브랜치와 저장소 루트를 사용합니다. 별도 유료 호스팅과 Codex 작업 실행은 배포 유지 조건이 아닙니다.

## 결과 검토

### 사용 제한

학습 콘텐츠와 가상 데이터는 공개입니다. 개인 풀이 기록은 브라우저에 저장하며 로그인 기반 동기화는 없습니다. SOQL과 Apex 실제 실행에는 별도 Salesforce 교육용 조직이 필요합니다. 브라우저 자료를 지우기 전에 JSON 백업을 남깁니다.

### 앞으로 추진

새 주소에서 첫 연습을 직접 실행하고 기존 기록이 있으면 백업을 가져옵니다. 코드, CSV와 학습기록을 내려받아 GitHub 제출 폴더에 등록합니다. 배포 파일을 변경한 뒤에는 Pages 배포 성공과 실제 SQL 실행을 다시 확인합니다.

저장소 이름이 togo-hyundai-autoever로 바뀌어 GitHub Pages도 같은 이름의 경로를 사용합니다. 기존 Pages와 호스트(jhheo51-arch.github.io)가 같으므로 같은 브라우저의 학습 기록 키는 유지됩니다. 다른 기기나 Sites에서 옮길 때는 JSON 백업을 사용합니다.
