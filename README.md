# flsc — FreeLang Search Console

사이트 등록 → 크롤링 → 색인 → 검색. FreeLang v11 풀스택(npm 0), SQLite.
포트 40910. 사람용 웹 UI + AI용 자기설명 API.

## 실행

```bash
cd /root/kim/flsc
node fl-front-build.js                                  # 빌드
node /root/freelang-v11/bootstrap.js run _app.fl        # 실행
```

## 운영 환경변수 (v1.0 안전한 운영 코어)

| 변수 | 설명 | 기본 |
|------|------|------|
| `FLSC_API_KEY` | 쓰기 작업(등록·크롤·삭제 등) 인증 키. 미설정 시 인증 비활성(하위호환) | 없음 |
| `FLSC_ALLOW_PRIVATE` | `1`이면 사설/내부 IP 크롤 허용. 미설정 시 SSRF 방지로 차단 | 없음 |

**운영 시작 예시** (인증 켜고, 내부 사이트도 크롤):
```bash
FLSC_API_KEY=<운영키> FLSC_ALLOW_PRIVATE=1 \
  node /root/freelang-v11/bootstrap.js run _app.fl
```
- 공개 검색 서비스로만 쓸 땐 `FLSC_ALLOW_PRIVATE` 생략(외부 도메인만 크롤).
- 키는 환경변수로만 — 코드/문서에 평문 저장 금지.

## API (AI용)

`GET /api` → 자기설명 매니페스트(13개 도구 스펙·규약·워크플로우).

**중요**: HTTP status는 항상 200(FL fl-front 제약). 성공/실패는 응답 **body의 `ok`/`error` 필드**로 판별.

| 분류 | 엔드포인트 | 인증 |
|------|-----------|------|
| 읽기(공개) | GET /api, /api/sites, /api/sites/:id, /api/search, /api/stats, /api/synonyms, /api/alerts | 불필요 |
| 통계 | POST /api/click | 불필요 |
| 쓰기(보호) | POST /api/sites, :id/crawl, :id/delete, /api/synonyms, :gid/delete, /api/alerts/:id/resolve | X-API-Key |

## 기능 (v0.1~v1.0)

- 크롤러: BFS, robots.txt 준수, sitemap 자동 발견, 증분 재크롤(lastmod+hash)
- 검색: 다중 키워드 AND, 제목 가중치 랭킹, 한글 조사 제거, 동의어 확장
- 콘솔: 상태코드 분포, 오류 리포트, SEO 진단(title/desc/h1/canonical/중복)
- 통계: 검색어 로그, 클릭/CTR, 0건 검색어
- 알림: 크롤 스냅샷 비교(색인 급감/404 급증/5xx/크롤 실패)
- 보안: API Key 인증, SSRF 가드, Rate Limit

웹 UI: `/` 대시보드 · `/search` · `/stats` · `/synonyms` · `/alerts`
