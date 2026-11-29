# ACE Awards

학생회 구성원끼리 익명으로 상장 문구(상 이름과 이유)를 써서 모으는 웹앱입니다. 국 안에서 꼭 써야 할 사람을 무작위로 배정해서, 문구를 하나도 못 받는 사람이 없게 합니다.

## 로컬에서 실행하기

필요한 것: Node 20 이상, PostgreSQL

```bash
npm install
cp .env.example .env.local     # DATABASE_URL, SESSION_SECRET 채우기
createdb ace_dev
npm run db:reset
npm run db:seed-sample         # 샘플 명단 46명, 비밀번호 1234
npm run assign                 # 랜덤 배정
npm run dev
```

http://localhost:3000 에서 샘플 명단의 이름(예: 김하늘)과 비밀번호 1234로 로그인합니다. 관리자 화면은 `이회장`으로 로그인하면 들어갈 수 있습니다.

## 실제 명단으로 시작하기

```bash
npm run db:reset
npm run admin:create -- <이름> 회장단 <비밀번호>   # 첫 관리자
```

그다음 관리자로 로그인해서 `관리자 화면 → 명단·그룹`에서 그룹을 추가하고 명단을 붙여넣은 뒤, `진행 현황`에서 배정을 실행하고 작성을 엽니다.

자세한 범위와 규칙은 `CLAUDE.md`, 결정 기록은 `DECISIONS.md`에 있습니다.
