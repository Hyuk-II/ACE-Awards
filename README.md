# ACE Awards

학생회 구성원끼리 익명으로 상장 문구(상 이름과 이유)를 써서 모으는 웹앱입니다. 국 안에서 꼭 써야 할 사람을 무작위로 배정해서, 문구를 하나도 못 받는 사람이 없게 합니다.

## 로컬에서 실행하기

필요한 것: Node 20 이상

```bash
npm install
cp .env.example .env.local     # DATABASE_URL(Supabase), SESSION_SECRET 채우기
npm run dev
```

개발 서버도 배포와 같은 Supabase DB를 씁니다. 어느 컴퓨터에서 개발해도 같은 계정과 데이터를 보지만, 개발 중에 쓰거나 지운 것이 실제 데이터에 바로 반영됩니다.

## 실제 명단으로 시작하기

아래 명령은 공유 DB의 데이터를 모두 지웁니다.

```bash
npm run db:reset
npm run admin:create -- <이름> 회장단 <비밀번호>   # 첫 관리자
```

그다음 관리자로 로그인해서 `관리자 화면 → 명단·그룹`에서 그룹을 추가하고 명단을 붙여넣은 뒤, `진행 현황`에서 배정을 실행하고 작성을 엽니다.

자세한 범위와 규칙은 `CLAUDE.md`, 결정 기록은 `DECISIONS.md`에 있습니다.
