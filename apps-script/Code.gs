/**
 * Ivan + Maena – Dec 19th 2026 – guest photo backend (Google Apps Script)
 *
 * Receives photos from the upload page and saves them into one Drive folder.
 * Gives the slideshow page the list of photos in that folder.
 *
 * Deploy as: Web app · Execute as: Me · Who has access: Anyone
 */

// The Drive folder where guest photos are saved.
const FOLDER_ID = '1BD-Ge0uPOS6kMgeoqTwoJkTzBhxnIQWy';

// Secret used by the slideshow "hide photo" button. CHANGE THIS before deploying.
const ADMIN_KEY = 'change-this-secret';

const MAX_BYTES = 12 * 1024 * 1024; // per photo, after the page has shrunk it
const MAX_LIST = 3000;              // never return more than this many photos
const ALLOWED = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents);
    if (body.action === 'upload') return json_(upload_(body));
    if (body.action === 'hide') return json_(hide_(body));
    return json_({ ok: false, error: 'unknown_action' });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}

function doGet(e) {
  try {
    const p = (e && e.parameter) || {};
    if (p.action === 'list') return json_(list_(Number(p.since) || 0));
    return json_({ ok: true, service: 'wedding-photos' });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}

function upload_(body) {
  const ext = ALLOWED[body.mime];
  if (!ext) return { ok: false, error: 'bad_type' };
  const bytes = Utilities.base64Decode(body.data || '');
  if (!bytes.length || bytes.length > MAX_BYTES) return { ok: false, error: 'bad_size' };

  const stamp = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyyMMdd-HHmmss');
  const rand = Math.random().toString(36).slice(2, 7);
  const blob = Utilities.newBlob(bytes, body.mime, 'guest-' + stamp + '-' + rand + '.' + ext);
  const file = DriveApp.getFolderById(FOLDER_ID).createFile(blob);
  return { ok: true, id: file.getId() };
}

// since = newest createdTime (ms) the slideshow already has; 0 = everything.
function list_(since) {
  const folder = DriveApp.getFolderById(FOLDER_ID);
  let it;
  if (since > 0) {
    // go back 2 minutes to be safe; the page de-duplicates by id
    const iso = new Date(since - 120000).toISOString();
    it = folder.searchFiles("createdDate > '" + iso + "' and mimeType contains 'image/' and trashed = false");
  } else {
    it = folder.getFiles();
  }
  const out = [];
  while (it.hasNext() && out.length < MAX_LIST) {
    const f = it.next();
    if (String(f.getMimeType()).indexOf('image/') !== 0) continue;
    out.push({ id: f.getId(), t: f.getDateCreated().getTime() });
  }
  out.sort(function (a, b) { return a.t - b.t; });
  return { ok: true, files: out };
}

// Hidden photos are moved (not deleted) into a "Hidden" subfolder, so nothing is lost.
function hide_(body) {
  if (body.key !== ADMIN_KEY) return { ok: false, error: 'forbidden' };
  const folder = DriveApp.getFolderById(FOLDER_ID);
  const sub = folder.getFoldersByName('Hidden');
  const hidden = sub.hasNext() ? sub.next() : folder.createFolder('Hidden');
  const file = DriveApp.getFileById(body.id);
  file.moveTo(hidden);
  return { ok: true };
}
