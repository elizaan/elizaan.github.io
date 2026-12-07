/**
 * Receives visits from js/visit-notify.js, logs them to this Google Sheet and emails you.
 * Setup is described in SITE-GUIDE.md ("Visit notifications").
 *
 * Email goes to the account that deploys the script. To send elsewhere, add a
 * script property named NOTIFY_TO (Project Settings > Script properties).
 */
var SITE_PREFIX = 'https://elizaan.github.io/';
var OWNER_TZ = 'America/Denver';
var HEADER = ['Time (Utah)', 'City', 'Region', 'Country', 'Network', 'Came from', 'Page',
  'Returning', 'Visitor timezone', 'Language', 'Screen', 'Browser', 'Emailed'];

function doPost(e) {
  var visit = parseVisit(e);
  if (!visit) return reply('ignored');

  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    record(visit);
  } finally {
    lock.releaseLock();
  }
  return reply('ok');
}

function parseVisit(e) {
  var raw = e && e.postData && e.postData.contents;
  if (!raw || raw.length > 4000) return null;
  var data;
  try { data = JSON.parse(raw); } catch (err) { return null; }
  if (!data || typeof data.page !== 'string' || data.page.indexOf(SITE_PREFIX) !== 0) return null;

  var visit = {};
  ['page', 'referrer', 'tag', 'timezone', 'language', 'userAgent', 'screen',
    'city', 'region', 'country', 'network'].forEach(function (key) {
    visit[key] = String(data[key] || '').replace(/[\r\n\t]+/g, ' ').slice(0, 300);
  });
  visit.returning = data.returning === true;
  return visit;
}

function record(visit) {
  var now = new Date();
  var when = Utilities.formatDate(now, OWNER_TZ, 'EEE, MMM d yyyy, h:mm a z');
  var day = Utilities.formatDate(now, OWNER_TZ, 'yyyy-MM-dd');

  var props = PropertiesService.getScriptProperties();
  var total = Number(props.getProperty('total') || 0) + 1;
  var today = props.getProperty('day') === day ? Number(props.getProperty('today') || 0) + 1 : 1;
  props.setProperties({ total: String(total), day: day, today: String(today) });

  var place = [visit.city, visit.region, visit.country].filter(String).join(', ') || 'Unknown location';
  var source = describeSource(visit);

  var emailed = 'no (daily limit)';
  if (MailApp.getRemainingDailyQuota() > 0) {
    try {
      MailApp.sendEmail(
        props.getProperty('NOTIFY_TO') || Session.getEffectiveUser().getEmail(),
        'Website visit from ' + place,
        [
          'Location: ' + place + ' (approximate)',
          'Network: ' + (visit.network || 'unknown'),
          'Time: ' + when,
          'Came from: ' + source,
          'Page: ' + visit.page,
          '',
          'Visits today: ' + today,
          'Visits in total: ' + total,
          'Returning browser: ' + (visit.returning ? 'yes' : 'no'),
          '',
          'Visitor timezone: ' + visit.timezone,
          'Language: ' + visit.language,
          'Screen: ' + visit.screen,
          'Browser: ' + visit.userAgent
        ].join('\n')
      );
      emailed = 'yes';
    } catch (err) {
      emailed = 'failed: ' + err.message;
    }
  }

  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  if (sheet.getLastRow() === 0) sheet.appendRow(HEADER);
  sheet.appendRow([when, visit.city, visit.region, visit.country, visit.network, source,
    visit.page, visit.returning ? 'yes' : 'no', visit.timezone, visit.language,
    visit.screen, visit.userAgent, emailed].map(safeCell));
}

function describeSource(visit) {
  var parts = [];
  if (visit.referrer) parts.push(visit.referrer);
  if (visit.tag) parts.push('link tag "' + visit.tag + '"');
  return parts.join(', ') || 'direct or unknown (typed, bookmark, email, PDF or app)';
}

// Stops visitor-supplied text from being run as a spreadsheet formula.
function safeCell(value) {
  var text = String(value);
  return /^[=+\-@]/.test(text) ? "'" + text : text;
}

function reply(text) {
  return ContentService.createTextOutput(text);
}

// Run this once from the editor to grant permissions and receive a sample email.
function sendTestEmail() {
  doPost({ postData: { contents: JSON.stringify({
    page: SITE_PREFIX, referrer: 'https://scholar.google.com/', city: 'Test City',
    country: 'Testland', timezone: OWNER_TZ
  }) } });
}
