# flsc — FreeLang Search Console

사이트 등록 → 크롤링 → 색인 → 검색. FreeLang v11 풀스택, SQLite.
포트 40910. 웹 UI (인간용) + REST API + MCP (AI용).

## 경로 / 실행

```bash
# 빌드 (pages/*.flx → _app.fl)
cd /home/kim/repos/flsc && node fl-front-build.js

# 실행
node /home/kimjin/freelang-v11/bootstrap.js run _app.fl

# PM2
pm2 restart flsc
```

## 인증 구조

| 경로 | 인증 방식 | 대상 |
|------|-----------|------|
| 웹 UI 쓰기 | 쿠키 세션 (`/login` → `fl_session`) | 인간(kim) |
| MCP `/mcp` | Bearer 코드 또는 신뢰 IP 통과 | AI / 외부 클라이언트 |
| 읽기 API | 없음 | 누구나 |

**신뢰 IP (Bearer 불필요)**: `127.0.0.1`, `192.168.45.0/24`, `123.212.111.26`

웹 계정: `admin / admin123` (`_auth.flx`에서 변경)

MCP 코드 발급/폐기: SSH 73 서버에서 `auth-codes.json` 직접 편집,
또는 `search.dclub.kr/codes` 웹 UI (로그인 필요).

## 페이지 파일 구조

```
pages/
  index.flx       대시보드
  search.flx      검색 UI
  stats.flx       통계
  synonyms.flx    동의어 관리
  alerts.flx      알림
  login.flx       로그인
  logout.flx      로그아웃
  codes.flx       MCP 코드 관리 (로그인 필요)
  guide.flx       MCP 연결 가이드
  sites/[id].flx  사이트 상세
  sites/add.flx   사이트 등록
  api/*.flx       REST API
```

`.flx` = FLSC 페이지 라우팅 파일. FL 문법 그대로,
`fl-front-build.js`가 스캔해 라우트로 등록한다.

## API

`GET /api` → 자기설명 매니페스트 (13개 엔드포인트 스펙·규약·워크플로우)

| 분류 | 엔드포인트 | 인증 |
|------|-----------|------|
| 읽기 | GET /api, /api/sites, /api/sites/:id, /api/search, /api/stats, /api/synonyms, /api/alerts | 불필요 |
| 쓰기 | POST /api/sites, :id/crawl, :id/delete, /api/synonyms, :gid/delete, /api/alerts/:id/resolve | 쿠키 세션 |

HTTP status는 항상 200 (FL 제약). 성공/실패는 `body.ok` / `body.error`로 판별.

## MCP

`search.dclub.kr/mcp` (search-mcp 서비스, 포트 40063)

도구 10개: `recall`, `asset`, `code_list`, `code_get`, `ls_fns`, `fn_doc`, `check`, `run_snippet`, `recent`, `handoff`

Claude Code 등록:
```bash
claude mcp add search-hub --transport http https://search.dclub.kr/mcp
```

## 크롤

크롤은 별도 프로세스(`crawl-runner.fl`)로 격리 실행.
API 서버 큰 힙에서 직접 크롤 시 GC 폭발 → 44초. 별도 프로세스 → 2초.

환경변수 전달: `shell-env` 사용. (`fl-env-get`은 존재하지 않음)

## 색인 갱신

```bash
# 5자산(blog/gogs/tasks/guestbook/read2write) 직접 API 색인
node /home/kim/scripts/flsc-index-assets.js

# 크론: 3시간마다 자동 실행
# 수동: POST search.dclub.kr/api/v2/reindex
```

blog `site_id = 'site_708376'` (sites 테이블 PK 기준, pages 테이블과 JOIN).

## 기능

- 크롤러: BFS, robots.txt 준수, sitemap 자동 발견, 증분 재크롤(lastmod+hash)
- 검색: 다중 키워드 AND, 제목 가중치 랭킹, 한글 조사 제거, 동의어 확장
- 콘솔: 상태코드 분포, 오류 리포트, SEO 진단(title/desc/h1/canonical/중복)
- 통계: 검색어 로그, 클릭/CTR, 0건 검색어
- 알림: 크롤 스냅샷 비교(색인 급감/404 급증/5xx/크롤 실패)

## 운영 서버

| 항목 | 값 |
|------|----|
| 경로 | `/home/kim/repos/flsc` |
| DB | `data/flsc.db` (gitignore) |
| PM2 | `flsc` |
| URL | `search.dclub.kr` |
| Bootstrap | `/home/kimjin/freelang-v11/bootstrap.js` |
