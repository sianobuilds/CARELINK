CARELINK 역할별 진입 화면 및 빌드 오류 패치

1) 압축을 풀어 apply_carelink_role_patch.py 와 login_page.tsx 를 CARELINK/frontend 에 복사합니다.
2) 터미널에서 cd ~/CARELINK/frontend
3) python3 ../apply_carelink_role_patch.py (스크립트가 frontend 안에 있을 경우 python3 apply_carelink_role_patch.py)
   권장: 두 파일을 frontend 폴더에 복사한 뒤 python3 apply_carelink_role_patch.py 실행
4) npm run build
5) npm run dev
6) http://localhost:3000/login 에서 센터 관리자 / 방문간호사 / 환자·보호자 진입을 선택합니다.

라우트: 센터 /carelink, 간호사 /nurse-portal, 보호자 /guardian
주의: 현재 역할 선택은 데모 진입이며 실계정 인증·서버 권한 검증은 아닙니다. 데모 데이터도 실제 환자 정보가 아닙니다.
