CARELINK API 연결 실패 대응 패치

이 패치는 백엔드가 꺼져 있거나 연결되지 않아도 화면이 Failed to fetch로 중단되지 않도록 합니다.
API 연결이 되면 실제 API 데이터를 사용하고, 연결이 안 되면 내장 시연 데이터로 자동 전환합니다.
화면 상태는 DEMO DATA MODE로 표시됩니다.

적용:
1) CARELINK 프로젝트 루트에서 압축을 풉니다.
2) 프론트엔드 터미널:
   cd "$HOME/CARELINK/frontend"
   npm run dev

백엔드 실제 연결이 필요할 때는 별도 터미널에서:
   cd "$HOME/CARELINK/backend"
   source venv/bin/activate
   python3.12 -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8001

백엔드가 이미 실행 중이면 두 번째 명령은 Address already in use가 날 수 있으므로 다시 실행하지 마세요.
프론트엔드 API 주소는 frontend/src/lib/carelink-api.ts의 BASE 설정이 http://127.0.0.1:8001 인지 확인해야 합니다.
