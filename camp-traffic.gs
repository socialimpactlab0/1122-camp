// 建立在活動試算表的 Apps Script 專案中。
function setupCampTraffic() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet();
  if (!sheet || !sheet.getSheetByName('1226網站事件')) throw Error('請從活動試算表開啟 Apps Script。');
  PropertiesService.getScriptProperties().setProperty('campTrafficSheetId', sheet.getId());
}

// 在既有 doGet(e) 的第一行加入：
// if (e && e.parameter && e.parameter.action === 'campTrafficReady1226') return campTrafficReady1226();
function campTrafficReady1226() {
  const enabled = !!PropertiesService.getScriptProperties().getProperty('campTrafficSheetId');
  return ContentService.createTextOutput('window.campTrafficReady1226('+enabled+');').setMimeType(ContentService.MimeType.JAVASCRIPT);
}

// 在既有 doPost(e) 的第一行加入：
// if (e && e.parameter && e.parameter.action === 'campTraffic1226') return saveCampTraffic(e);
function saveCampTraffic(e) {
  const p = e.parameter;
  const reply = value => ContentService.createTextOutput(value);
  const types = ['page_view','registration_click','form_start'];
  const pages = ['https://socialimpactlab0.github.io/1122-camp/','https://socialimpactlab0.github.io/1122-camp/index.html','https://socialimpactlab0.github.io/1122-camp/quiz.html','https://socialimpactlab0.github.io/1122-camp/ad.html'];
  const validId = value => /^[a-z0-9-]{8,90}$/i.test(value || '');
  if (!types.includes(p.event) || !pages.includes(p.page) ||
      !validId(p.visitor) || !validId(p.session) || !validId(p.id)) return reply('invalid');
  const safe = value => {
    const s = String(value || '').slice(0,400);
    return /^[=+@\-]/.test(s) ? "'" + s : s;
  };
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('campTrafficSheetId')).getSheetByName('1226網站事件');
    const last = sheet.getLastRow();
    if (last > 1 && sheet.getRange(2,2,last-1,1).createTextFinder(p.id).matchEntireCell(true).findNext()) return reply('ok');
    sheet.appendRow([new Date(),p.id,p.event,p.visitor,p.session,'1226',safe(p.utm_source),safe(p.utm_medium),safe(p.utm_campaign),safe(p.utm_content),safe(p.fbclid),p.page,safe(p.referrer),safe(p.device),safe(p.agent),safe(p.time),'',safe(p.detail),safe(p.utm_term)]);
    SpreadsheetApp.flush();
    return reply('ok');
  } finally { lock.releaseLock(); }
}
