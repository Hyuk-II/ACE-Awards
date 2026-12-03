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
- `/admin`: 진행 현황(전체·그룹별 완료율, 사람별 쓴 개수·받은 개수, 미접속·비밀번호 미변경), 작성 열기/닫기, 배정 실행·재배정 경고, CSV 내보내기(`/admin/export`)
- `/admin/roster`: 그룹 추가, 그룹별 k(배정 안 함·2·3), 명단 일괄 등록(`src/lib/rosterLineParser.ts`), 개인 비밀번호 초기화
- `/password`: 참여자 비밀번호 변경. 바꾸기 전까지 `/me`에 권장 안내
- `/admin/roster`의 "비밀번호 한 번에 정하기": "이름 비밀번호" 줄을 붙여넣어 학번 등으로 일괄 설정 (운영진 포함, 모르는 이름이 하나라도 있으면 아무것도 안 바꿈)
- `/members` (로그인 후 메인): three.js로 그린 나선형 입자 트리(`src/components/spiralTree/`, 점 배치는 `src/lib/spiralTreeParticles.ts`)가 계속 돈다. 트리 아래 3D 선물상자 하나가 국, 맨 위 별이 군바리(`src/lib/treeStarGroup.ts`, k=0이라 서로 필수 배정 없음). 상자·별·이름표를 누르면 그 자리에서 국원 이름표가 튀어나와 상자 아래로 깔리고(`GiftNameBurst`, 배치 `src/lib/nameBurstLayout.ts`), 이름을 누르면 작성 화면. 이름 뒤 "(기획)" 같은 동명이인 구분은 떼고 보인다. 동작 줄이기 설정이면 멈춤
- 트리 이스터에그 (`src/lib/treeEasterEggs.ts`): 내가 쓴 수만큼 밝아짐(8개면 꽉 참), 필수 완료 축하, 별 7번 연타 불꽃(별 한 번 누르면 0.45초 뒤 이름표), 국 순례(5개 국을 다 열어보면 색 물결), 내 빛 걸기(쓴 문구마다 트리에 빛, 새로 쓰면 날아와 걸림), 새벽 접속(한국 0~5시 달·별똥별), ACE 로고(키보드 A·C·E 또는 헤더 로고 5번), 마지막 날(한국 12/18 금색 트리). 받은 문구 수는 쓰지 않는다. 안내 문구 없음. 발견하면 `easter_egg_events`에 기록하고 `/admin/eggs`에서 사람별로 본다
- 헤더의 "꼭 쓸 사람"(로그아웃 왼쪽): 안 쓴 필수 인원을 빨간 점 숫자로, 누르면 필수 명단 패널 (`RequiredWritingMenu`). `/me`는 "내가 쓴 문구"(고치기·지우기)
- 관리자 조회 함수는 `src/lib/adminQueries.ts`에만 둔다

남은 일: 배포 (Vercel + Supabase)

제외 범위: 상장 디자인·인쇄물 제작, 문구 검수 기능, 알림(카톡/메일) 발송, 회원가입, 다국어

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
```

- `db:reset`, `db:seed-sample`, `assign`은 배포 DB를 바꾼다. 실행 전에 사용자에게 확인한다.
- 새 컴퓨터에서는 `.env.local`을 직접 만든다 (git에 없음). `DATABASE_URL`은 Supabase Connect > Direct > Transaction pooler 문자열 + `?sslmode=require`.
- 로컬 Postgres로 따로 시험하려면 `.env.local`의 `DATABASE_URL`을 `postgres://<user>@localhost:5432/ace_dev`로 바꾼다.
- 배포: Vercel(함수 리전 `icn1`), 환경변수 `DATABASE_URL`, `SESSION_SECRET`, `CRON_SECRET`. Cron이 하루 한 번 `/api/keep-alive`를 불러 Supabase 일시 중지를 막는다 (`vercel.json`).

샘플 명단의 관리자는 운영진 `이회장`, `김부회장` (비밀번호 1234).

환경변수는 `.env.example`을 복사해 `.env.local`로 만든다.

## 프로젝트 규칙

- 세션(cookies)이나 searchParams를 읽는 컴포넌트는 `<Suspense>` 안에 둔다. 밖에서 읽으면 `cacheComponents` 때문에 빌드 오류가 난다.
- 익명성: 참여자 화면의 조회 함수(`src/lib/participantQueries.ts`)는 "내가 쓴 것"과 "나에게 배정된 것"만 돌려준다. 남이 나에게 쓴 문구를 돌려주는 함수를 만들지 않는다. 관리자 화면에서도 내용과 작성자를 같이 보여주지 않는다 (개요 문서 7번).
- 디자인 토큰은 `src/app/globals.css`의 `@theme`에 있다 (솔밤·전나무·금박·직인·눈종이·먹). 밝은 카드 면은 `.award-card` 클래스. 배경에 눈이 내린다(`SnowfallBackground`, 동작 줄이기 설정이면 멈춤). 메인의 입자 트리는 계속 돈다(마우스를 올리면 멈춤, 이스터에그 동작 포함). 그 외에 움직이는 것은 튀어나오는 이름표(`.name-pop`)와 저장 직후 직인(`.stamp-in`)뿐이다. 학생회 로고는 `public/ace-logo-mark.png`(금색 기호). 참여자 화면에는 설명 문장을 두지 않는다.
- 상장 자체(양식, 발행 문구, 날짜, 인쇄)는 만들지 않는다. 시스템은 상 이름과 이유만 모으고, 상장은 관리자가 CSV를 받아 직접 출력한다 (DECISIONS.md).
- 화면은 폰(320px)부터 모니터(1920px)까지 모두 지원한다. 1024px(`lg`) 이상에서는 로그인과 내 상장 화면이 두 칸이 된다. 화면을 바꾸면 320, 390, 768, 1024, 1440 폭에서 가로 스크롤, 잘린 글자, 40px 미만 터치 영역이 없는지 확인한다.
- 커밋 메시지는 한국어 한 줄 요약. 브랜치는 main.
- `Security.md`는 작업용 비밀 정보(DB 비밀번호 등)를 담는 로컬 전용 파일이다. `.gitignore`에 있다. 내용을 다른 파일, 커밋, 응답에 옮겨 적지 않는다.
