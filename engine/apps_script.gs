// Paste into the tracker Sheet: Extensions > Apps Script. Then Deploy > New deployment > Web app
// (Execute as: Me, Who has access: Anyone). Copy the Web app URL into engine/config.json "webhook_url".
// The token below keeps strangers from writing to your Sheet - do not share it.
const TOKEN = 'YOUR_TOKEN_HERE';  // <-- pick a long random token, use the same value in engine/config.json

function doPost(e) {
  const body = JSON.parse(e.postData.contents);
  if (body.token !== TOKEN) return out({ ok: false, error: 'bad token' });
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  if (body.summary) sh.getRange(1, 1).setValue(body.summary);
  const rows = body.rows || [];
  if (rows.length) sh.getRange(sh.getLastRow() + 1, 1, rows.length, rows[0].length).setValues(rows);
  return out({ ok: true, added: rows.length });
}

function doGet(e) {
  if (e.parameter.token !== TOKEN) return out({ ok: false, error: 'bad token' });
  return out({ ok: true, rows: SpreadsheetApp.getActiveSpreadsheet().getSheets()[0].getDataRange().getDisplayValues() });
}

function out(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
