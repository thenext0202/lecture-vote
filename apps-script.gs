/**
 * 강의 투표 - Google Apps Script
 *
 * 설치 방법:
 *  1. 구글 시트 새로 만들기 (예: "강의 투표 결과")
 *  2. 첫 행에 헤더 추가: A1 = 시각, B1 = 항목
 *  3. 메뉴 [확장 프로그램] → [Apps Script] 클릭
 *  4. 기본 코드 모두 삭제 후 이 파일 내용 전체 붙여넣기
 *  5. 상단 [배포] → [새 배포] 클릭
 *  6. 톱니바퀴 → [웹 앱] 선택
 *  7. 설정:
 *     - 설명: 강의 투표
 *     - 다음 사용자 권한으로 실행: 나
 *     - 액세스 권한: 모든 사용자  (← 중요)
 *  8. [배포] 클릭 → 권한 허용 → "웹 앱 URL" 복사
 *  9. 복사한 URL을 app.js 의 SCRIPT_URL 에 붙여넣기
 */

function doPost(e) {
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    const option = (e.parameter.option || '').toString().slice(0, 50);
    const timestampStr = e.parameter.timestamp;

    const allowed = ['웹사이트', '앱', '프로그램'];
    if (!allowed.includes(option)) {
      return jsonResponse({ status: 'error', message: 'invalid option' });
    }

    const ts = timestampStr ? new Date(timestampStr) : new Date();
    sheet.appendRow([ts, option]);

    return jsonResponse({ status: 'ok' });
  } catch (err) {
    return jsonResponse({ status: 'error', message: err.toString() });
  }
}

function doGet() {
  return jsonResponse({ status: 'ok', message: '강의 투표 endpoint is alive' });
}

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
