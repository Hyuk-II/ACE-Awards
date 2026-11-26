# NOTES

## 2026-11-26 1순위 기능 브라우저 확인 결과
- 관찰: 시스템 Chrome(390×844)으로 로그인 → 필수 작성 → 자유 작성 → 지우기 → 마감 → 로그아웃 흐름의 15개 항목을 확인했고 모두 통과했다. 다른 사람이 김하늘에게 쓴 문구("비밀테스트상")는 `/me` 화면 어디에도 나오지 않았다.
- 확인 방법: playwright-core(channel: "chrome") 스크립트 + psql로 DB 값 대조. 스크립트는 저장소에 넣지 않았다.

## 2026-11-26 React 19 폼은 액션이 끝나면 입력값이 초기화된다
- 관찰: `useActionState` 폼에서 로그인 오류가 나면 비밀번호 칸이 비워진다. 이름 칸은 `defaultValue={state?.name}`로 다시 채워진다. 자동화 스크립트가 초기화 전에 값을 넣으면 그 값이 지워져 `required` 때문에 제출되지 않는다.
- 확인 방법: 개발 서버 로그에 두 번째 POST가 찍히지 않음, 300ms 기다린 뒤 입력하면 정상 제출

## 2026-11-26 전역 CSS는 @layer base 안에 둬야 Tailwind 유틸리티가 이긴다
- 관찰: 레이어 밖에 쓴 `:focus-visible { outline }`이 Tailwind 4의 `focus:outline-none`보다 우선 적용됐다. `@layer base`로 옮기자 해결됐다.
- 확인 방법: 상장 작성 칸 포커스 스크린샷 비교

## 2026-11-26 `eslint`를 인자 없이 돌리면 강제 종료됐다
- 관찰: `npm run lint`(= `eslint`, 저장소 전체)가 종료 코드 137로 끊겼다. `eslint src scripts`는 1.7초에 끝난다. 그래서 lint 스크립트 대상을 `src scripts`로 좁혔다.
- 확인 방법: 두 명령을 각각 실행해 비교. 137의 정확한 원인(메모리 또는 외부 종료)은 확인하지 않았다.

## 2026-11-26 한글 웹폰트는 subsets에 "korean"이 없어도 나온다
- 관찰: next/font의 `Nanum_Myeongjo`, `IBM_Plex_Sans_KR`은 subsets 목록에 latin만 있지만 `preload: false`로 두면 한글이 해당 글꼴로 렌더링된다.
- 확인 방법: `node_modules/next/dist/compiled/@next/font/dist/google/font-data.json`, 스크린샷

## 2026-11-26 Next.js 16.4는 cacheComponents가 기본으로 켜진다
- 관찰: `create-next-app@latest`로 만든 `next.config.ts`에 `cacheComponents: true`, `partialPrefetching: true`가 들어간다. 이 모드에서는 `cookies()`를 `<Suspense>` 경계 밖에서 읽으면 빌드 오류가 난다.
- 확인 방법: 생성된 `next.config.ts`, `node_modules/next/dist/docs/01-app/02-guides/authentication-with-cache-components.md`

## 2026-11-26 로컬 개발 환경
- 관찰:
  - Node v23.11.0, npm 11.6.2, git 2.44.0
  - PostgreSQL 14.17 (Homebrew, `postgresql@14` 서비스로 실행 중, `/tmp:5432`)
  - Docker CLI는 있으나 데몬이 꺼져 있음 → Supabase 로컬 스택 사용 불가
  - Supabase / Vercel / Firebase CLI 미설치
  - Next.js 16.4.6, React 19.3.0, Tailwind CSS 4.3.3 (create-next-app@latest 기준)
- 확인 방법: `node -v`, `npm -v`, `git --version`, `postgres --version`, `pg_isready`, `brew services list`, `docker info`, `npm ls --depth=0`

## 2026-11-26 Google Sheets / Apps Script 제한값 (스택 비교 때 확인)
- 관찰: Sheets API는 읽기·쓰기 각각 프로젝트당 분당 300회, 사용자당 분당 60회. Apps Script는 사용자당 동시 실행 30개.
- 확인 방법: https://developers.google.com/sheets/api/limits , https://developers.google.com/apps-script/quotas
