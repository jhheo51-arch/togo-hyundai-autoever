# 학습실 배포 위치

[CRM 개발 학습실 열기](https://crm-sql-learning-room-20261208.sooyeon-jun-0389.chatgpt.site)

2026년 12월 8일 새 Sites 사이트에 소유자 비공개로 배포했습니다. URL을 안다고 누구나 볼 수 있는 공개 사이트로 바꾸지 않았습니다. 학습 기록은 사이트 서버가 아니라 각 브라우저에 저장됩니다.

| 위치 | 역할 | 최신 상태와 Git 반영 |
|---|---|---|
| `togo-hyundaiautoever/crm-sql-lab/learning-room/` | 수정 원본과 생성된 dist | GitHub에 함께 커밋하고 푸시하는 기준 원본 |
| `C:/STA Track/Codex/crm-learning-room-20261208-v1/` | Sites 배포용 dist 사본과 hosting.json | 원본 dist와 같은 내용, Sites 소스 저장소 푸시 완료 |
| `C:/STA Track/Codex/crm-learning-room-20261208-v1.tar.gz` | 위 소스에서 만든 배포 압축 파일 | Sites 저장과 배포에 사용, 편집 원본 아님 |
| 학습자의 브라우저와 내려받은 백업 | 개인 풀이 기록 | 위 저장소와 배포에 자동 포함되지 않음 |

Sites 배포 소스 커밋: `95864c95c0f06909eaae06e21dc25b2054987ba3`.

원본 교재를 바꿀 때는 GitHub 원본 폴더에서 `build.py`와 검사를 실행한 뒤 새 dist로 배포 사본을 갱신합니다. 사이트에서 생성한 풀이를 배포 소스로 역복사하지 않습니다. Sites 저장소의 인증 정보는 문서와 코드에 넣지 않습니다.
