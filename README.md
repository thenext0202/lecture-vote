# 강의 투표 PWA

모바일 친화 투표 앱. 익명·1회 투표, 결과는 Google Sheets에 자동 저장.

## 🔗 링크 (최초 배포: 2026-05-22)

| 용도 | URL |
|---|---|
| 라이브 사이트 | https://thenext0202.github.io/lecture-vote/ |
| GitHub 리포 | https://github.com/thenext0202/lecture-vote |
| Apps Script 엔드포인트 | https://script.google.com/macros/s/AKfycbwdS2XfqDUL9N1YFN5USs6OtAn4A2xuAUwn8yyG5sEQ4Mmqf7MMC1EybaqF51utWzMxIA/exec |

## 📁 폴더 위치

`D:\개발\투표` (로컬)

## 🧩 파일 구성

| 파일 | 역할 | 자주 건드릴 부분 |
|---|---|---|
| `index.html` | 화면 마크업 (투표 / 로딩 / 완료 3개 섹션) | 투표 항목 추가·삭제 시 `.option-btn` 블록 |
| `style.css` | 모바일 우선 스타일, 다크모드 자동 대응 | 색상은 `:root` 의 CSS 변수 (`--primary` 등) |
| `app.js` | 투표 로직 + GAS POST + SW 등록 | 1번째 줄 `SCRIPT_URL` 변경 시 |
| `manifest.json` | PWA 메타 (이름, 색상, 아이콘) | 앱 이름·색상 변경 시 |
| `service-worker.js` | 정적 파일 캐시 | **수정 시 `CACHE` 버전 숫자 올리기 (`v1` → `v2`)** |
| `icon.svg` | 앱 아이콘 | 디자인 교체 시 |
| `apps-script.gs` | 구글시트에 붙여넣은 백엔드 코드 (참고용) | GAS 콘솔에서 직접 수정 |

## 🛠 자주 하는 수정 시나리오

### 1) 투표 항목 변경 (예: "게임" 추가)
1. `index.html` — `.options` 안에 `<button class="option-btn" data-option="게임">…</button>` 추가
2. `apps-script.gs` — 화이트리스트 배열에 `'게임'` 추가 → GAS 콘솔에서 **새 버전으로 재배포**
   - 주의: 재배포 시 URL이 그대로 유지되도록 **기존 배포 수정**(연필 아이콘) → "새 버전" 선택
3. `service-worker.js` — `CACHE` 버전 올리기 (`v1` → `v2`)
4. 푸시 (아래 "배포 절차")

### 2) 디자인/색상 변경
- `style.css` 상단 `:root` 의 CSS 변수만 바꾸면 전체 색상 반영
- 다크모드 색상은 `@media (prefers-color-scheme: dark)` 블록

### 3) 앱 이름 변경
- `manifest.json` 의 `name`, `short_name`
- `index.html` 의 `<title>`, `<h1>`, `<meta name="apple-mobile-web-app-title">`

### 4) GAS URL 바뀌었을 때
- `app.js` 1번째 줄 `SCRIPT_URL` 만 교체

## 🚀 배포 절차 (수정 후 반영)

```bash
git -C "D:/개발/투표" add .
git -C "D:/개발/투표" commit -m "수정 내용"
git -C "D:/개발/투표" push
```

푸시 후 GitHub Pages가 1~2분 내 자동 빌드. 빌드 상태는:

```bash
gh api repos/thenext0202/lecture-vote/pages/builds/latest --jq '.status'
```

`built` 나오면 완료.

## 🧪 로컬 테스트

```bash
cd "D:/개발/투표"
python -m http.server 8080
```

→ 브라우저 http://localhost:8080

**같은 Wi-Fi 모바일에서**: http://192.168.0.49:8080 (PC IP 바뀌면 `ipconfig` 로 확인)

> ⚠️ 로컬은 http 라 Service Worker 가 등록되지 않음 (localhost 예외라 등록은 되지만 PWA 설치는 안 됨). 실배포 URL에서 PWA 동작 확인하는 게 정확함.

## 🔄 투표 다시 하고 싶을 때 (테스트용)

브라우저 개발자도구 → Application 탭 → Local Storage → 해당 도메인 → `lecture-vote-done` 삭제 → 새로고침

또는 시크릿창에서 재접속.

## ⚠️ 알아둘 함정들

1. **Service Worker 캐시** — 코드 수정 후 사용자에게 바로 반영되지 않을 수 있음. 큰 변경 있으면 `service-worker.js` 의 `CACHE` 버전 숫자를 꼭 올릴 것.
2. **Apps Script CORS** — `FormData` 로 POST 해야 preflight 안 거침. `JSON.stringify` + `Content-Type: application/json` 으로 바꾸면 깨짐.
3. **GAS 재배포 URL** — "새 배포"가 아닌 "배포 관리 → 기존 배포 수정 → 새 버전" 으로 해야 URL 유지됨. 새 배포 만들면 URL 바뀌어서 `app.js` 도 같이 고쳐야 함.
4. **GitHub Pages는 public 리포만 무료** — private 으로 바꾸면 Pages 안 됨.
5. **시트 첫 시트 = 활성 시트** — GAS 코드가 `getActiveSheet()` 쓰니까 시트 탭 순서 바뀌면 다른 시트에 기록될 수 있음. 안전하게 하려면 `getSheetByName('시트1')` 로 명시.

## 📊 데이터 구조 (Google Sheet)

| A: 시각 | B: 항목 |
|---|---|
| 2026-05-22 17:45:12 | 웹사이트 |
| 2026-05-22 17:46:03 | 앱 |
| ... | ... |

집계는 시트에서 직접:
- 항목별 카운트: `=COUNTIF(B:B, "웹사이트")`
- 또는 피벗 테이블 / 차트 삽입

## 📦 기술 스택

- 순수 HTML/CSS/JS (프레임워크 없음)
- PWA (manifest + service worker)
- 백엔드: Google Apps Script Web App
- 호스팅: GitHub Pages
