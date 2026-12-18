@AGENTS.md

# ACE Awards: 학생회 롤링 상장 수집 시스템

- 목적: 학생회 구성원 47명 전원이 개인별 상장을 받도록, 상 이름과 근거를 익명으로 모은다. 국 안에서 필수 작성자를 랜덤 배정해 문구를 하나도 못 받는 사람이 없게 한다.
- 사용자: 참여자 47명(기획·복지·사무·총무·홍보국과 군바리, 폰·태블릿·노트북 어디서든 접속), 관리자는 회장단(회장·부회장). 회장단은 참여자에 들어가지 않는 운영진 계정(`members.group_id`가 null)으로, 문구를 쓰지도 받지도 않고 로그인하면 관리자 화면으로 간다. 관리자 탭의 "사용자 화면"으로 참여자 화면을 미리 볼 수 있다(저장은 거부). 단 "작성 허용"을 켠 운영진(`staff_can_write`)은 누구에게나 문구를 쓸 수 있다(배정·받기에는 여전히 빠짐).
- 기획 원문: `상장수집시스템_프로젝트개요.md`

## 범위

핵심 기능 (1순위, 구현됨): 랜덤 배정 + 참여자 작성
- 그룹별 원형 배정 (`src/lib/ringAssignment.ts`), 인원이 k명 이하이면 k를 (인원 − 1)로 줄임
- 이름 + 비밀번호 로그인, 필수 배정 목록과 작성 상태, 자유 작성, 내가 쓴 목록에서 고치기·지우기

완료 기준 (1순위)
1. 샘플 명단으로 배정하면 모든 사람이 같은 그룹 안에서 k명을 쓰고 k개를 받는다 (`npm test`)
2. 폰 폭(390px)에서 로그인 → 필수 배정 목록 → 작성 → "작성 완료" 표시까지 된다
3. 다른 사람이 나에게 쓴 문구는 어느 화면에서도 보이지 않는다
4. 마감 상태에서는 작성·수정·삭제가 막힌다

2순위 (구현됨, 2026-11-28): 관리자 화면과 비밀번호
- `/admin`: 진행 현황(전체·그룹별 완료율, 사람별 쓴 개수·받은 개수, 미접속·비밀번호 미변경), 작성 열기/닫기, 배정 실행·재배정 경고, CSV 내보내기(`/admin/export`, 받는 사람, 그룹, 상 이름, 이유, 작성자)
- `/admin/roster`: 그룹 추가, 그룹별 k(배정 안 함·2·3), 명단 일괄 등록(`src/lib/rosterLineParser.ts`), 개인 비밀번호 초기화
- `/password`: 참여자 비밀번호 변경. 바꾸기 전까지 `/me`에 권장 안내
- `/admin/roster`의 "비밀번호 한 번에 정하기": "이름 비밀번호" 줄을 붙여넣어 학번 등으로 일괄 설정 (운영진 포함, 모르는 이름이 하나라도 있으면 아무것도 안 바꿈)
- `/members` (로그인 후 메인): three.js로 그린 검은 3차원 별 공간(`src/components/starSpace/StarSpace.tsx`, 별 배치 `src/lib/starSpaceParticles.ts`). 화면 전체에 고정(`fixed`)되어 헤더 뒤까지 깔리고, 색 없는 별(폰 5,000 ~ 넓은 화면 14,000개)이 카메라 쪽으로 천천히 흘러온다. 마우스·손가락을 따라 카메라가 움직여 시차가 생긴다. 국은 십자 빛 별(컴퓨터 화면 1024px 이상은 ???를 가운데 두고 원 위에 `src/lib/skyAnchorRing.ts`, 폰·태블릿은 무작위 자리 `src/lib/skyAnchorScatter.ts`이고 기획은 ??? 옆) + 천문도 주석("기획", `src/lib/skyGroupLabel.ts`), 둘레에 국원 수만큼 작은 별이 돈다. 군바리 그룹은 화면에서만 "국방부"이고 아래에 "???"만 붙은 초록 별(DB 이름은 `src/lib/treeStarGroup.ts`의 군바리 그대로, k=0). 국 별을 누르면 카메라가 날아가 국 별이 국장 별이 되고 둘레를 돌던 작은 별이 그 자리에서 날아가 별자리가 된 뒤 별마다 아래에 이름 글씨(`NameTagBurst`, `.name-pop`, 카드 없음, 필수 작성 대상은 금색). 국장은 별자리 허브 자리(`src/lib/groupConstellation.ts`)의 가장 큰 별. 국장은 `groups.leader_id`, `npm run leader:set -- <이름>`으로 정한다. 이름을 누르면 작성 화면, 위 가운데 "국 ✕"·빈 곳·Esc로 닫는다. 캔버스가 340px보다 좁으면 이름 글씨를 작게, 이름 뒤 "(기획)" 같은 동명이인 구분은 떼고 보인다
- 이스터에그 두 개 (`src/lib/starSpaceEasterEggs.ts`): 초록 별(국방부)을 누르면 군용 수송기(`militaryPlane.ts`)가 지나가며 이름표를 떨어뜨림(`.name-drop`), 헤더 ACE 로고를 누르면 별 전부가 로고로 모임. 안내 문구 없음. 발견하면 `easter_egg_events`에 기록하고 `/admin/eggs`에서 사람별로 본다
- 헤더의 "필수 작성"(로그아웃 왼쪽): 안 쓴 필수 인원을 빨간 점 숫자로, 누르면 필수 명단 패널 (`RequiredWritingMenu`). `/me`는 "작성한 문구"(수정·삭제)
- 관리자 조회 함수는 `src/lib/adminQueries.ts`에만 둔다

3순위 (구현됨, 2026-12-18): 시상식 화면 (DECISIONS.md 2026-12-18)
- 작성은 2026-12-17 00:00에 마감 (`src/lib/closingTime.ts`). 마감 후 참여자 화면(`/members`, `/me`, `/write`, `/password`)은 `/`로 보낸다 (`src/proxy.ts`). 집계 숫자는 `/results`
- 공개 시각 2026-12-18 18:00 (`src/lib/ceremonyRevealTime.ts`, `REVEAL_MODE`로 멈춤·항상 공개도 고름). 그 전에는 `/awards...`를 `/`로 보내고, `/`에는 상 내용을 보내지 않는다
- `/` (로그인 없이 공개): 별이 ACE 로고로 모여 머무는 화면(`CeremonySky`의 `intro`, `StarSpace`의 `logoHold`). 공개 시각이 지나야 "시상식"가 나오고, 누르면 로고가 흩어져 `/awards`와 같은 별 화면이 된다. 아래에 "관리자"(`/login`)
- `/awards`: 예전 메인의 3차원 별 공간(`CeremonySky`, `RosterSky`의 `onPick`). 국 별 → 이름을 누르면 상장 창이 겹쳐 뜬다(`AwardeeShowcase`). 함께 받은 상은 누르면 이름과 이유만(`OtherAwardList`)
- `/awards/[id]`: 주소로 바로 여는 상장 화면. 상장은 `src/components/ceremony/AwardCertificate.tsx`(A4 세로 비율, 글자는 상장 폭 비례 cqw, 가운데 옅은 ACE 로고). 날짜·수여자(첨단융합대학 학생회장)·직인 이미지(`public/ceremony-seal.png`)는 `src/lib/certificateText.ts`
- 수상 목록은 `ceremony_awards` 표. `npm run awards:import -- <CSV>`로 통째로 바꾼다 (열: 받는 사람, 그룹, 상 이름, 이유, 메인[선택: O면 상장, 아니면 상 이름만]). 조회는 `src/lib/ceremonyQueries.ts`. 실명 목록 파일은 저장소에 넣지 않는다

4순위 (구현됨, 2026-12-18): 뒷풀이 주루마블 (DECISIONS.md 2026-12-18 "뒷풀이 주루마블")
- 첫 화면에서 18시부터 "시상식" 옆 "뒷풀이" → `/party` (로그인 필요, 안 했으면 `/login?next=party` 뒤 돌아옴)
- 관리자(`is_admin`)는 판을 띄워 진행(`PartyHostScreen`): 새 게임, 던지기 순서 정하기(국 순서 무작위), 다음 사람 뽑기. 참여자는 폰 화면(`PartyPlayerScreen`)에서 자기 차례에만 주사위, 아래에 같은 판(폰에서는 640px 폭, 옆으로 밀어 봄). 눈은 서버가 정한다(`partyActions.ts`). 화면은 1.5초마다 `/api/party/state`를 읽는다
- 조는 국 5개. 국방부 사람은 `npm run party:team`으로 다른 국에 넣는다. 판은 9×6 26칸 3바퀴(지옥문 없음, 그림은 `PartyBoard`), 칸 문구는 `src/lib/partyBoardCells.ts`, 이동 규칙은 `src/lib/partyMove.ts`(테스트 있음)

남은 일: 날짜·수여자 문구 확인, 최종 수상 목록을 배포 DB에 import, 배포

제외 범위: 인쇄물 제작, 문구 검수 기능, 알림(카톡/메일) 발송, 회원가입, 다국어

## 스택

- Next.js 16 (App Router, `cacheComponents` 켜짐) + TypeScript + Tailwind CSS 4
- DB: Supabase Postgres (서울) 하나를 개발과 배포가 같이 쓴다 (DECISIONS.md 2026-11-29). `postgres` 라이브러리로 Transaction pooler에 직접 접속 (supabase-js 안 씀). `max_pipeline: 1` 필수 (NOTES.md)
- 로그인: bcrypt 해시 + jose로 서명한 세션 쿠키 (직접 구현)
- 배포: Vercel + Supabase (진행 중, DECISIONS.md "배포 구성")

## 명령

```bash
npm run dev                # 개발 서버 (http://localhost:3000)
npm test                   # Vitest
npm run lint               # ESLint (src, scripts)
npm run format             # Prettier
npm run build              # 프로덕션 빌드 (타입 검사 포함)

# DB 명령 (.env.local의 DATABASE_URL = 공유 Supabase DB). 배포 중인 실제 데이터에 바로 적용된다
npm run db:reset           # 테이블을 모두 지우고 db/schema.sql로 다시 만듦 (실제 데이터도 사라짐)
npm run db:seed-sample     # 샘플 명단 46명, 비밀번호 1234, 작성 열림
npm run assign             # 모든 그룹에 랜덤 배정 (새 회차, 재배정 경고 없음)
npm run staff:create -- <이름> <비밀번호>          # 운영진 관리자(회장단) 만들기
npm run admin:create -- <이름> <그룹> <비밀번호>   # 국에 속한 참여자 겸 관리자 만들기
npm run leader:set -- <이름> [<이름> ...]           # 국장 정하기 (그 사람이 속한 국, groups.leader_id 칸이 없으면 만듦)
npm run awards:import -- <CSV 파일>                 # 시상식 수상 목록을 통째로 바꾸기 (명단과 안 맞는 줄이 있으면 아무것도 안 바꿈)
npm run party:team -- <이름> <국> [...]             # 주루마블 표 만들기 + 국방부 사람을 그 국 조에 넣기
```

- `db:reset`, `db:seed-sample`, `assign`, `leader:set`, `awards:import`, `party:team`은 배포 DB를 바꾼다. 실행 전에 사용자에게 확인한다.
- 새 컴퓨터에서는 `.env.local`을 직접 만든다 (git에 없음). `DATABASE_URL`은 Supabase Connect > Direct > Transaction pooler 문자열 + `?sslmode=require`.
- 로컬 Postgres로 따로 시험하려면 `.env.local`의 `DATABASE_URL`을 `postgres://<user>@localhost:5432/ace_dev`로 바꾼다.
- 배포: Vercel(함수 리전 `icn1`), 환경변수 `DATABASE_URL`, `SESSION_SECRET`, `CRON_SECRET`. Cron이 하루 한 번 `/api/keep-alive`를 불러 Supabase 일시 중지를 막는다 (`vercel.json`).

샘플 명단의 관리자는 운영진 `이회장`, `김부회장` (비밀번호 1234).

환경변수는 `.env.example`을 복사해 `.env.local`로 만든다.

## 프로젝트 규칙

- 세션(cookies)이나 searchParams를 읽는 컴포넌트는 `<Suspense>` 안에 둔다. 밖에서 읽으면 `cacheComponents` 때문에 빌드 오류가 난다.
- 익명성: 참여자 화면의 조회 함수(`src/lib/participantQueries.ts`)는 "내가 쓴 것"과 "나에게 배정된 것"만 돌려준다. 남이 나에게 쓴 문구를 돌려주는 함수를 만들지 않는다. 작성자는 관리자 CSV(`/admin/export`)에만 넣는다. 관리자 화면에는 띄우지 않는다 (DECISIONS.md 2026-12-05, 개요 문서 7번을 바꿈).
- 디자인 토큰은 `src/app/globals.css`의 `@theme`에 있다 (night·dusk·dusk-line·paper·frost, 금박 gilt, 직인 seal). 배경은 사이트 전체 검은색. 밝은 카드 면은 `.award-card` 클래스. 움직이는 것은 메인 별 공간(동작 줄이기 설정이면 멈춤), 별 자리에 나타나는 이름표(`.name-pop`), 수송기에서 떨어지는 이름표(`.name-drop`), 저장 직후 직인(`.stamp-in`), 상장 직인(`.seal-press`), 상장이 나타나는 동작(`.certificate-reveal`), 뒷풀이 진행 화면의 눈(`.snow-fall`, 폰 화면에는 없음), 진행 화면에서 말이 커져서 한 칸씩 가는 연출(`usePieceWalk`, 주사위는 돌지 않고 바로 눈이 나옴)뿐이다. 시상식 조명은 `.ceremony-stage`(움직이지 않음). 학생회 로고는 `public/ace-logo-mark.png`(금색 기호). 참여자 화면에는 설명 문장을 두지 않는다. `/members`의 헤더·안내문은 별 공간 위에 놓이도록 `relative z-10`, 국 별은 `data-sky-top` 표시 아래에 놓인다.
- 상장은 화면에만 띄운다 (`/awards/[id]`, DECISIONS.md 2026-12-18). 인쇄용 파일은 만들지 않는다. 작성 폼은 상장 양식으로 꾸미지 않는다 (DECISIONS.md 2026-11-26).
- 시상식 화면은 로그인 없이 보이므로 `ceremony_awards`와 시상식 조회에 작성자를 넣지 않는다.
- 화면은 폰(320px)부터 모니터(1920px)까지 모두 지원한다. 1024px(`lg`) 이상에서는 로그인과 내 상장 화면이 두 칸이 된다. 화면을 바꾸면 320, 390, 768, 1024, 1440 폭에서 가로 스크롤, 잘린 글자, 40px 미만 터치 영역이 없는지 확인한다.
- 커밋 메시지는 한국어 한 줄 요약. 브랜치는 main.
- `Security.md`는 작업용 비밀 정보(DB 비밀번호 등)를 담는 로컬 전용 파일이다. `.gitignore`에 있다. 내용을 다른 파일, 커밋, 응답에 옮겨 적지 않는다.
