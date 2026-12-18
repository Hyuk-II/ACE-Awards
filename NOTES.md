# NOTES

## 2026-12-18 상장 본문 글자 크기와 잘림 측정
- 관찰: 추천 목록 47개의 이유는 24~248자, 상 이름은 최대 15자. 지금 크기 단계(4.3/3.8/3.3/2.95/2.7cqw, 줄바꿈 1번을 20자로 셈)에서 47장 모두 본문이 칸 안에 들어가고, 가장 긴 이유가 칸의 86%를 채운다. 상장 글자는 상장 폭 비례(cqw)라 320px과 1440px 결과가 같다.
- 확인 방법: 로컬 프로덕션 빌드(포트 3100, 로컬 DB에 추천 목록 import)에 Playwright로 `/awards/<id>` 47개를 열어 본문 높이와 칸 높이 비교

## 2026-12-05 국 별 근처 정지 효과 측정
- 관찰: 화면 구석에서 기획 별 쪽으로 마우스를 옮기는 동안 국 별 주석은 48px(1320×600), 68px(1440×900), 76px(1920×1080) 움직이고, 별 위에 커서를 올린 뒤에는 3~5px만 움직인다. 세 크기 모두 그 자리 클릭으로 국이 열린다.
- 확인 방법: 로컬 프로덕션 빌드에 Playwright로 마우스 이동 전후 주석 위치를 비교 (스크래치패드 `layoutWide.mjs`)

## 2026-12-04 관리자 화면 접근 차단 확인
- 관찰: 로그인 안 한 사람은 `/admin`, `/admin/roster`, `/admin/eggs`에서 로그인 화면으로, 관리자 아닌 참여자는 `/members`로 돌려보내진다. 첫 응답 HTML에도 관리자 데이터가 없다. `/admin/export`(CSV)는 둘 다 403. 관리자 서버 액션 9개는 모두 `requireAdmin()`을 먼저 부른다.
- 관찰: 배포 DB의 관리자 권한(`is_admin`)은 운영진 계정 2개뿐이고, 둘 다 비밀번호를 바꾼 기록(`password_changed`)이 없다.
- 확인 방법: 로컬 프로덕션 빌드(포트 3100)에 Playwright로 비로그인·참여자 접속, 응답 HTML 검색. 배포 DB는 `select ... where is_admin` 읽기 전용 조회.

## 2026-12-04 3차원 별 공간 확인과 성능
- 관찰: 320·768·1024px에서 가로 스크롤 없음, 국 주석 높이 44px, 국을 열었을 때 이름표가 화면 밖으로 나가거나 겹치지 않음. 390·1440px에서 열기·국방부 수송기 투하·ACE 로고 동작, 페이지 오류 없음.
- 확인 방법: playwright + swiftshader로 프로덕션 빌드(포트 3100, 로컬 ace_dev DB) 스크린샷과 DOM 좌표 검사.
- 관찰: 프레임당 메인 스레드 시간 약 0.9ms (390px, CPU 4배 느리게 해도 같음, Mac Metal GPU 헤드리스). 실제 폰 GPU에서는 재지 않았다. 헤드리스 swiftshader는 30fps로 묶여 비교에 못 쓴다.
- 관찰: 시차 카메라 이동을 가로 0.9로 두면 폰(가로/세로 0.46)에서 국 별이 약 90px 밀려 주석이 화면 밖으로 나갔다. 가로 이동에 화면 비율을 곱해 해결.
- 관찰: 국장 중 한 명은 동명이인이라 `leader:set`에 등록 이름("이름(국)" 형식)으로 넘겨야 했다 (로컬 ace_dev). 배포 DB도 같은 형식일 가능성이 높다.

## 2026-12-03 별자리 밤하늘 확인
- 관찰: 320·390·768·1024·1440px 모두 가로 스크롤 없음, 국 이름표 5개 40px·안 겹침. 국 5개를 하나씩 확대하면 이름표가 인원수만큼 나오고 서로 안 겹치며 캔버스 안, 높이 40px. 군바리 → 이름표 3개 투하(.name-drop), 내려앉은 자리 안 겹침. 이름 → /write?to=, 뒤로 오면 닫혀 있음. 헤더 로고 한 번 → ace_logo 기록. 동작 줄이기면 비행기 없이 바로 이름표. 페이지 오류 없음 (25개 항목).
- 관찰: 확대 시 별 가로 간격은 320px에서 약 96px(작은 이름표 최대 72px), 1440px에서 158px.
- 확인 방법: playwright-core(swiftshader), 로컬 DB + 프로덕션 빌드, 스크린샷

## 2026-12-03 Juejin 방식 입자 트리 확인
- 관찰: 390·1440px에서 네온 무지개 나선 10바퀴가 보이고 별에 "?" 없음, 무지개 반짝이가 별 둘레를 돎. 처음 크기(나선 0.05~0.09)는 가늘고 어두워서 나선 0.08~0.14, 원뿔 0.06~0.11, 번짐 둘레 0.5로 올림. 수송기 투하·로고 한 번 등 기존 점검 10개 통과, 페이지 오류 없음.
- 참고: Juejin 글에는 입자 수·기본값이 없다 (lil-gui 범위만 있음). 저장소 https://github.com/licwits/Threejs-ChristmasTree
- 확인 방법: playwright-core(swiftshader), 로컬 DB + 프로덕션 빌드

## 2026-12-03 수송기 투하·별 물음표·로고 한 번 확인
- 관찰: 1024·390px에서 별을 누르면 이름표 3개가 `.name-drop`으로 떨어져 상자 이름표 아래 12px에 내려앉음. 별을 다시 누르면 닫힘. 헤더 로고 한 번에 ace_logo 기록, /members에 머묾. 동작 줄이기면 비행기 없이 바로 이름표. 페이지 오류 없음.
- 관찰: 비행기를 y 5.3에 두면 1024·390px에서 화면 위 끝에 걸려 반쯤 잘렸다. y 4.3·z 2.2(별 높이, 트리 앞)로 내리니 390·1024·1440px 모두 기체 전체가 별 왼쪽에서 보인다. "?"는 빛 고리가 퍼질 때 별 가운데에 보인다.
- 확인 방법: playwright-core(swiftshader), 로컬 DB + 프로덕션 빌드, 비행 중 0.5초 간격 스크린샷

## 2026-12-03 상자별 이름표 시작 위치, 별, 눈 이름표 확인
- 관찰: 320·390·1440px에서 다섯 상자 모두 이름표 시작 x가 누른 상자 가운데와 0~1px 차이. 별 버튼은 글씨 없음·56px·다른 이름표와 안 겹침. 별 → 군바리 3명이 눈처럼 떨어져 상자 이름표 아래에 내려앉음. 동작 줄이기면 별 누르자마자 이름표. 페이지 오류 없음.
- 측정 주의: 애니메이션 중 getBoundingClientRect로 재면 이동 중 위치가 섞여 54px까지 어긋나 보인다. 시작 위치는 style.left + --dx로 잰다.
- 확인 방법: playwright-core(swiftshader), 로컬 DB + 프로덕션 빌드

## 2026-12-03 선물상자·이름표·추가 이스터에그 확인
- 관찰: 로컬 DB + 프로덕션 빌드에서 20개 항목 통과 (국 버튼 줄·국 옆 패널 없음, 3D 상자 클릭 → 이름표, 같은 것 다시·빈 곳·Esc로 닫힘, 키보드로 열면 첫 이름에 포커스, 별 → 0.45초 뒤 군바리 3명, 꼭 쓸 사람 금색, 이름 → 작성 → 돌아오면 ✓, 국 순례 기록, 320~1440px에서 기획국 11명 이름표가 상자 이름표 아래·서로 안 겹침·가로 안 넘침·높이 40px, 괄호 국 표시 없음). 앞선 확인에서 ACE 키보드·로고 5번·새벽·마지막 날 기록과 하루 한 번 기록도 통과.
- 이름표에서 작성 화면으로 갔다 돌아오면 열린 채 남는 문제가 있어(옆 패널과 같은 원인) 이름을 누를 때 닫도록 했다.
- 소프트웨어 렌더링은 프레임이 느려 빛이 날아오는 데 시험에서 5초 넘게 걸렸다 (실제 1.5초 + 출발 0.6초 설계).
- 확인 방법: playwright-core(swiftshader), `page.clock.install`로 한국 시각 지정, `easter_egg_events` 조회

## 2026-12-03 이스터에그 기록 확인
- 관찰: 로컬 DB + 프로덕션 빌드에서 10개 항목 통과 (별 연타→star_fireworks, 문구 8개+필수 완료→tree_full·required_celebration, 다시 와도 A·B 재기록 없음, `/admin/eggs` 320·390·1440px 가로 스크롤 없음, 참여자는 `/admin/eggs`에서 `/members`로)
- 확인 방법: playwright-core + `easter_egg_events` 조회. 시험 데이터는 지움

## 2026-12-03 열린 옆 패널이 저장 후에도 남아 있던 문제
- 관찰: "꼭 쓸 사람" 패널에서 쓰기 → 저장 → `/members?saved=`로 돌아오면 패널이 열린 채 남아 트리를 어둡게 가렸다. Next 16(`cacheComponents`)이 이전 화면의 컴포넌트 상태를 보존하기 때문. 패널 안 링크를 누르면 패널을 닫도록 고쳤다 (`RequiredWritingMenu`, `RosterTree`).
- 확인 방법: playwright로 저장 후 `[role=dialog]` 중 inert가 아닌 것이 남아 있는지 조회

## 2026-12-03 나선 입자 트리 확인
- 관찰: 로컬 DB + 프로덕션 빌드에서 15개 항목 통과 (회전, 이름표, 빛 덩어리 클릭→국 패널, 별 한 번→0.45초 뒤 군바리 패널, 별 7번 연타→패널 안 열림·불꽃, 필수 3명 작성 후 축하·저장소 기록, 12/24 색, 동작 줄이기에서 멈춤·별 바로 열림, 320~1440px 가로 스크롤 없음). 소프트웨어 WebGL(swiftshader) 390px에서 24fps.
- 첫 실행에서 390px 화면 한 장만 별이 2.5배 크게 찍혔고, 같은 조건으로 두 번 다시 실행했을 때는 재현되지 않았다.
- 확인 방법: playwright-core(시스템 Chrome, swiftshader), 크리스마스는 `page.clock.install`로 2026-12-24 지정

## 2026-12-02 3D 트리 메인 화면 확인
- 관찰: 로컬 DB + 프로덕션 빌드에서 26개 항목 통과 (로그인→트리, 회전, 이름표, 헤더 빨간 점 3→작성 후 2, 꼭 쓸 사람 패널, 국 버튼·별 이름표·3D 장식 클릭→국 패널, Esc 닫기, 운영진, 동작 줄이기에서 멈춤, 320~1920px 레이아웃). 트리 캔버스는 폰 280~350px, 태블릿 460px, 노트북 540px 폭.
- 확인 방법: playwright-core(시스템 Chrome, 소프트웨어 WebGL)
- 주의:
  - WebGL 캔버스는 기본 설정(preserveDrawingBuffer 없음)이라 `createImageBitmap`·`toDataURL`로 읽으면 비어 있다. 그려졌는지·도는지는 요소 스크린샷 비교로 확인한다.
  - 화면에 캔버스가 두 개다(배경 눈, 트리). 트리는 `main canvas`로 찾는다.
  - 별이 계속 움직여 자동 클릭이 "요소가 안정되지 않음"으로 실패했다. 사람도 누르기 어렵다고 보고, 장식·이름표에 마우스를 올리면 트리와 별이 멈추게 했다.
  - GPU 없는 테스트 브라우저에서 고해상도(2배)로 그리면 페이지가 느려져 클릭이 멈췄다. 패널이 열려 트리를 가리는 동안에는 그리기를 멈춘다.

## 2026-12-02 내부 IP로 개발 서버에 접속하면 주기적으로 새로고침된다
- 관찰: `http://172.30.1.55:3000`으로 접속하면 HMR 웹소켓(`/_next/hmr`)이 `ERR_INVALID_HTTP_RESPONSE`로 거부되고, localhost로는 정상 연결된다. Next.js 16 개발 서버는 localhost와 시작한 호스트 이름 말고는 개발용 요청을 막는다. `next.config.ts`에 `allowedDevOrigins: ["172.*.*.*", "192.168.*.*", "10.*.*.*"]`를 넣자 같은 주소로 웹소켓이 정상 연결됐다. 개발 서버는 next.config 변경을 감지해 스스로 다시 시작한다. 배포(Vercel)에는 해당 없음.
- 확인 방법: playwright-core로 두 주소에서 웹소켓 이벤트·콘솔 오류 비교, 문서 `node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/allowedDevOrigins.md`
- 참고: Next.js 16은 한 프로젝트 폴더에서 개발 서버를 하나만 띄울 수 있다 (두 번째 `next dev`는 기존 서버 PID를 알려 주고 종료).

## 2026-12-02 군바리 서로 배정 없앰 (공유 DB 적용)
- 관찰: 공유 DB에 k 제약을 0~3으로 바꾸고 군바리 k=0, 군바리끼리의 현재 회차 배정 6건을 지웠다. 이후 배정 132건(다른 5개 국 각자 3명), 군바리 0건, 문구 0건. 로컬에서 명단 화면 "배정 안 함" 표시·저장, 군바리 참여자의 필수 0명, 트리에서 자유 작성 가능을 확인.
- 확인 방법: psql 읽기 전용 조회, playwright-core 스크립트

## 2026-12-02 실제 명단 입력과 트리 화면 확인
- 관찰:
  - 공유 DB: 6개 그룹 참여자 47명(기획 11, 복지 9, 사무 7, 총무 9, 홍보 8, 군바리 3) + 운영진 2명. 배정 1회차 138건(44명×3 + 3명×2), 모든 국에서 쓰는 수 = 받는 수, 다른 국 배정 0건. 참여자 비밀번호는 아무도 모르는 무작위 값이라 관리자가 학번을 넣기 전까지 로그인할 수 없다.
  - 로컬 DB에서 같은 SQL로 확인한 브라우저 검사 25개 통과 (비밀번호 일괄 설정, 괄호 이름 로그인, 트리 별·장식 선택, 트리에서 바로 쓰기, 운영진 미리보기, 키보드 선택, 320~1920px에서 장식 겹침·44px 미만 없음, 동작 줄이기에서 별 멈춤)
- 확인 방법: psql 읽기 전용 조회, playwright-core 스크립트

## 2026-12-02 "use client" 파일에서 내보낸 상수는 서버 컴포넌트에서 문자열이 아니다
- 관찰: `RosterTree.tsx`("use client")에서 `export const TREE_STAR_GROUP_NAME = "군바리"`를 서버 컴포넌트가 가져와 비교하자 항상 false였다. 서버 쪽에는 값 대신 클라이언트 참조가 들어온다. 그래서 군바리가 별이 아니라 일반 장식으로 그려졌다. 상수를 `src/lib/treeStarGroup.ts`(클라이언트 표시 없는 파일)로 옮겨 해결.
- 확인 방법: 별 버튼 안에 svg가 없는 것을 브라우저 검사로 발견, 옮긴 뒤 같은 검사 통과

## 2026-11-29 공유 Supabase DB에 운영진 마이그레이션 적용
- 관찰: 적용 전 5개 국 44명 + 회장단 3명(모두 관리자), 배정 0건, 문구 0건. 적용 후 `members.group_id` null 허용, 운영진 3명(이회장, 김부회장, 이재혁), 그룹 5개, 전체 47명 유지. 개발 서버를 Supabase로 띄워 운영진 로그인 → /admin, 현황에 운영진 없음, 명단 화면 "운영진 3명"을 확인.
- 확인 방법: psql 읽기 전용 트랜잭션으로 적용 전후 조회, playwright-core로 화면 확인

## 2026-11-29 운영진 분리·미리보기를 원격 코드로 옮긴 뒤 확인
- 관찰:
  - 마이그레이션: 원격의 예전 스키마+샘플(회장단 그룹 포함)로 만든 로컬 DB에 두 번 실행했다. 회장단 그룹이 사라지고 이회장·김부회장이 운영진(관리자)이 되었으며, 회장단끼리의 문구는 지워지고 국원끼리의 문구는 남았다. 두 번째 실행도 결과가 같았다.
  - 브라우저 24개 항목 통과 (운영진 → /admin, 현황·CSV·받는 사람 목록에서 운영진 제외, 미리보기 안내, 운영진 저장 거부, 참여자 저장, 320·390·1024·1440px 레이아웃, staff:create)
- 확인 방법: 로컬 Postgres + 개발 서버(포트 3000), playwright-core 스크립트, psql 대조

## 2026-11-29 Supabase Transaction pooler에서 동시 쿼리가 멈춘다 (파이프라이닝)
- 관찰: Supabase DB에 붙인 로컬 서버에서 `/me`, `/admin`이 30초 넘게 응답하지 않았다. 서버 로그에는 오류가 없었다. postgres.js는 동시 쿼리가 연결 수보다 많으면 한 연결에 여러 쿼리를 이어 보내는데(파이프라이닝, 기본 `max_pipeline: 100`), Transaction pooler는 이를 지원하지 않아 응답이 오지 않는다. 로컬 Postgres는 파이프라이닝을 지원해 드러나지 않았다.
  - 측정 (동시 쿼리, 15초 넘으면 멈춤으로 판정):
    | 연결 수 | max_pipeline | 4개 | 20개 |
    | --- | --- | --- | --- |
    | 5 | 100 (기본) | 61ms | 멈춤 |
    | 1 | 100 (기본) | 멈춤 | - |
    | 5 | 1 | 65ms | 69ms |
    | 1 | 1 | 86ms | 160ms |
  - 해결: `db.ts`에 `max_pipeline: 1`. 수정 후 Supabase DB로 관리자 흐름 36개 항목 통과, 응답 시간 `/me` 85ms, `/admin` 58ms, `/admin/roster` 50ms (로컬 서버 → 서울 pooler). DB 왕복은 `select 1` 7ms.
- 확인 방법: scratchpad 스크립트로 연결 수·`max_pipeline` 조합별 `Promise.all` 시간 측정, 브라우저 확인 스크립트

## 2026-11-29 Supabase 프로젝트 접속과 스키마 적용
- 관찰:
  - 리전 ap-northeast-2(서울), Transaction pooler 포트 6543으로 접속됨. 접속 역할 `postgres`(`rolbypassrls = true`), PostgreSQL 17.12.
  - `pg_stat_ssl.ssl`은 false로 나온다. 이 값은 pooler와 DB 사이 연결이고, 클라이언트와 pooler 사이는 `sslmode=require`라 TLS가 아니면 접속이 거부된다.
  - Supabase는 새 public 테이블에 anon·authenticated 권한을 DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE 전부 준다. TRUNCATE는 RLS 대상이 아니라서 `schema.sql`에서 회수하도록 했다. 회수 후 두 역할의 테이블 권한은 0건.
  - `.env.supabase.local`을 처음 받았을 때 `DATABASE_URL=` 없이 연결 문자열만 있었고 `?sslmode=require`도 없었다. 앞뒤를 붙여 고쳤다.
- 확인 방법: scratchpad의 접속 확인 스크립트(`current_user`, `pg_stat_ssl`, `pg_tables.rowsecurity`, `information_schema.role_table_grants`). 저장소에 넣지 않았다.

## 2026-11-29 배포 전 확인한 Supabase·Vercel 사실
- 관찰:
  - DB 환경변수 없이도 `npm run build`가 성공한다 (DB 조회는 모두 요청 때 실행). Vercel 빌드에 DB가 필요 없다.
  - `postgres` 4.1.1은 연결 문자열의 `?sslmode=require`를 `ssl` 옵션으로 읽는다 (`node_modules/postgres/src/index.js` 479행).
  - Supabase: 서버리스는 Transaction pooler(6543) 권장, prepared statement 미지원(`prepare: false`), 사용자 이름은 `postgres.<project-ref>`, 호스트는 Connect 화면에서 복사. 직접 연결은 무료 요금제에서 IPv6 전용.
  - Supabase: `public` 테이블은 기본으로 anon·authenticated에 select/insert/update/delete 권한이 붙어 Data API로 노출된다. RLS를 켜고 정책이 없으면 API 요청은 모두 거부된다. `postgres` 역할은 `bypassrls`. Data API는 대시보드 Integrations > Data API에서 끌 수 있다.
  - Supabase 무료 요금제: 1주 동안 쓰지 않으면 일시 중지, 활성 프로젝트 2개, DB 500MB, 자동 백업 없음.
  - Vercel: 함수 기본 리전은 `iad1`(워싱턴 D.C.). 서울은 `icn1`, `vercel.json`의 `regions`로 지정. Hobby는 리전 1개. 환경변수 변경은 다음 배포부터 적용. `main`에 push하면 프로덕션 배포, 다른 브랜치는 미리보기 배포.
- 확인 방법: 환경변수를 뺀 빌드 실행, postgres 소스 grep, 공식 문서 (supabase.com/docs/guides/database/connecting-to-postgres, /guides/api/securing-your-api, /guides/database/postgres/row-level-security, supabase.com/pricing, vercel.com/docs/functions/configuring-functions/region, /docs/environment-variables, /docs/git)

## 2026-11-29 관리자 화면 확인 결과
- 관찰: 관리자 흐름 36개 항목이 모두 통과했다 (배정, 재배정 확인 칸, 비관리자 차단과 CSV 403, CSV에 작성자 없음, 그룹 추가, 명단 일괄 등록과 중복 건너뜀, 형식 오류 시 입력 유지, k 저장, 비밀번호 초기화·변경, 마감·열기). `/admin`, `/admin/roster`, `/password`, `/me`를 320·390·768·1024·1440px에서 검사해 가로 스크롤, 화면 밖 요소, 12px 미만 글자, 40px 미만 터치 영역이 없었다.
  - 고친 것: 명단 등록의 "관리자 권한 주기" 체크박스 줄이 28px → 44px(`min-h-11`).
  - 재배정 후 DB에서 1회차 필수 문구가 2회차 배정에 없으면 `kind = free`로 바뀐 것을 확인했다.
- 확인 방법: playwright-core(channel: "chrome") 스크립트 + psql. 스크립트는 저장소에 넣지 않았다.

## 2026-11-29 폼이 비워질 때 select는 바뀐 defaultValue를 따르지 않는다
- 관찰: `useActionState` 폼에서 액션이 끝나면 React가 폼을 비운다. `input`, `textarea`는 새 `defaultValue`로 돌아가지만 `select`는 첫 옵션(빈 값)으로 돌아갔다. 그래서 명단 등록 오류 뒤 그룹 선택이 풀려 다시 제출하면 `required`에 막혔다.
- 해결: 클라이언트에서 제출 횟수(`seq`)를 세어 `select`의 `key`로 쓴다 (`RosterImportForm`, `PasswordResetForm`).
- 확인 방법: 브라우저 스크립트로 오류 뒤 선택값 확인 (고치기 전 빈 값, 고친 뒤 "테스트국")

## 2026-11-28 두 번째 개발 환경 (Mac mini)
- 관찰: Node v22.23.2(fnm). `node_modules`, `.env.local`, Postgres가 없어 새로 설치했다. Homebrew `postgresql@14` 설치 후 `brew services`로 실행, `/tmp:5432`. `psql` 등은 PATH에 없어 `/opt/homebrew/opt/postgresql@14/bin/`으로 실행한다. `timeout` 명령이 없다.
- 확인 방법: `node -v`, `which psql`, `pg_isready`, `npm test`(20개 통과), `npm run build`

## 2026-11-26 화면 비율별 확인 결과 (15개 크기 × 6개 화면)
- 관찰: 아래 15개 크기에서 로그인, 로그인 오류, 내 상장, 필수 작성, 자유 작성, 마감 후 내 상장 화면을 프로덕션 빌드로 확인했다. 최종 결과는 90건 모두 문제 없음.
  - 크기: 320×568, 360×780, 375×667, 390×844, 430×932, 667×375(가로), 844×390(가로), 768×1024, 820×1180, 1024×768, 1280×800, 1366×768, 1440×900, 1536×864, 1920×1080
  - 자동 검사: 가로 스크롤, 화면 밖으로 나간 요소, 잘린 글자, 입력칸 안내 문구가 칸보다 긴지, 12px 미만 글자, 터치 화면에서 높이 40px 미만인 버튼·링크
  - 고친 것: 상단 로고 링크 높이 32px → 44px. 320px 폭에서 상 이름 입력칸 안내 문구가 잘림(글자 191px > 칸 174px) → 문구를 "예: 새벽 단톡 응답상"으로 줄이고 좁은 화면에서 글자 크기를 한 단계 줄임.
  - 320px 로그인 화면과 폰 가로 화면은 세로 스크롤이 생긴다. 잘리는 내용은 없다.
- 확인 방법: playwright-core(시스템 Chrome) 스크립트로 크기마다 스크린샷과 DOM 측정, 비교 시트를 눈으로 검토. 스크립트는 저장소에 넣지 않았다.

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
