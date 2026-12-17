/* Campus Santé Connecté — compteur anonyme + boîte de réception infirmerie.
   Stockage : le Google Sheet auquel ce script est lié. Aucune IP, aucun nom. */
var DAY = 864e5;
function key_() { return PropertiesService.getScriptProperties().getProperty('ADMIN_KEY'); }
function sh_(n, head) {
  var ss = SpreadsheetApp.getActive(), s = ss.getSheetByName(n);
  if (!s) { s = ss.insertSheet(n); s.appendRow(head); }
  return s;
}
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function dayStr_(t) { return Utilities.formatDate(new Date(t), Session.getScriptTimeZone(), 'yyyy-MM-dd'); }

function doPost(e) {
  var o; try { o = JSON.parse(e.postData.contents); } catch (x) { return out_({ ok: 0 }); }
  var lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    var t = Date.now(), a = o.a;
    if (a === 'ping') {
      var sid = String(o.sid || '').slice(0, 40);
      sh_('pings', ['t', 'sid']).appendRow([t, sid]);
      if (!o.h) sh_('visites', ['t', 'sid', 'page']).appendRow([t, sid, String(o.p || '').slice(0, 40)]);
      var p = sh_('pings', ['t', 'sid']), n = p.getLastRow();
      if (n > 4000) p.deleteRows(2, 2000);               // nettoyage : on ne garde que l'essentiel
    } else if (a === 'question') {
      sh_('questions', ['id', 't', 'categorie', 'texte', 'statut'])
        .appendRow([String(t), t, String(o.c || '').slice(0, 60), String(o.t || '').slice(0, 2000), 'nouveau']);
    } else if (a === 'urgence') {
      sh_('urgences', ['id', 't', 'type', 'lieu', 'contact', 'details', 'statut'])
        .appendRow([String(t), t, String(o.type || '').slice(0, 60), String(o.lieu || '').slice(0, 200),
                    String(o.contact || '').slice(0, 40), String(o.d || '').slice(0, 1000), 'nouvelle']);
      try { // alerte e-mail immédiate (facultatif : définir ALERT_EMAIL)
        var mail = PropertiesService.getScriptProperties().getProperty('ALERT_EMAIL');
        if (mail) MailApp.sendEmail(mail, '🚨 Alerte Campus Santé : ' + o.type,
          'Lieu : ' + o.lieu + '\nContact : ' + (o.contact || '—') + '\nDétails : ' + (o.d || '—'));
      } catch (x) {}
    } else if (a === 'status') {
      if (o.key !== key_()) return out_({ err: 1 });
      var s = sh_(o.sheet === 'u' ? 'urgences' : 'questions', []), v = s.getDataRange().getValues();
      var col = o.sheet === 'u' ? 7 : 5;
      for (var i = 1; i < v.length; i++) if (String(v[i][0]) === String(o.id)) s.getRange(i + 1, col).setValue(o.s);
    }
  } finally { lock.releaseLock(); }
  return out_({ ok: 1 });
}

function doGet(e) {
  if (!key_() || (e.parameter.key || '') !== key_()) return out_({ err: 1 });
  var t = Date.now(), days = [], pages = {}, uniq = {}, today = 0, i;
  for (i = 6; i >= 0; i--) days.push({ d: dayStr_(t - i * DAY), n: 0 });
  var vis = sh_('visites', ['t', 'sid', 'page']).getDataRange().getValues();
  for (i = 1; i < vis.length; i++) {
    var r = vis[i], d = dayStr_(r[0]);
    for (var k = 0; k < 7; k++) if (days[k].d === d) {
      days[k].n++; uniq[r[1]] = 1; pages[r[2]] = (pages[r[2]] || 0) + 1;
    }
    if (d === dayStr_(t)) today++;
  }
  var on = {}, pg = sh_('pings', ['t', 'sid']).getDataRange().getValues();
  for (i = pg.length - 1; i > 0 && t - pg[i][0] <= 120000; i--) on[pg[i][1]] = 1;
  function rows(name, head, map) {
    var v = sh_(name, head).getDataRange().getValues(), res = [];
    for (var j = v.length - 1; j > 0 && res.length < 60; j--) res.push(map(v[j]));
    return res;
  }
  return out_({
    online: Object.keys(on).length, today: today, week: Object.keys(uniq).length, days: days, pages: pages,
    u: rows('urgences', ['id', 't', 'type', 'lieu', 'contact', 'details', 'statut'],
            function (r) { return { id: String(r[0]), t: r[1], type: r[2], lieu: r[3], contact: r[4], d: r[5], s: r[6] }; }),
    q: rows('questions', ['id', 't', 'categorie', 'texte', 'statut'],
            function (r) { return { id: String(r[0]), t: r[1], c: r[2], x: r[3], s: r[4] }; })
  });
}
