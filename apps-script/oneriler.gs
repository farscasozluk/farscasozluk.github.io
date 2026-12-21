/**
 * @OnlyCurrentDoc
 * Farsça–Türkçe Sözlük · Öneri aktarımı
 * Öneri formundan gelen satırları siz onayladıktan sonra "Sözlük" sekmesine toplu olarak ekler.
 *
 * Kullanım:
 *  1. Menüden "Öneriler → Öneri sekmesini hazırla" (bir kez): yanıt sekmesinin sağına
 *     Farsça, Okunuş, Türkçe anlamlar, Örnek cümleler, Tür, Onay ve Durum sütunlarını ekler.
 *  2. Her öneri için bu sütunları doldurun ve uygunsa "Onay" kutusunu işaretleyin (ya da "evet" yazın).
 *     "Farsça" boşsa formdaki "Kelime" kullanılır.
 *  3. "Öneriler → Onaylananları Sözlük'e aktar": işaretli satırları Sözlük'ün sonuna ekler.
 *     Aktarılanlar "Aktarıldı" olarak işaretlenir, iki kez eklenmez.
 *     Kelime Sözlük'te zaten varsa eklenmez; Durum sütununda hangi satırda olduğu yazar.
 * Öneriyi gönderenin adı Sözlük'e aktarılmaz.
 */
var YANIT_SEKMESI = 'Form Yanıtları 1';
var SOZLUK_SEKMESI = 'Sözlük';
var EK = ['Farsça (sözlüğe)', 'Okunuş (sözlüğe)', 'Türkçe anlamlar (sözlüğe)', 'Örnek cümleler (sözlüğe)', 'Tür (sözlüğe)', 'Onay', 'Durum'];
var TURLER = ['Kelime', 'Kalıp ifade', 'Deyim / ifade', 'Deyim / atasözü', 'Edat / bağlaç', 'İkileme', 'Argo',
  'Günlük konuşma', 'Özel isim: kişi', 'Özel isim: yer', 'Özel isim: kurum', 'Özel isim: gün / olay'];

function onOpen() {
  SpreadsheetApp.getUi().createMenu('Öneriler')
    .addItem('Öneri sekmesini hazırla', 'hazirla')
    .addItem('Onaylananları Sözlük\'e aktar', 'aktar')
    .addToUi();
}

function yanitSekmesi_() {
  var ss = SpreadsheetApp.getActive();
  var sh = ss.getSheetByName(YANIT_SEKMESI);
  if (sh) return sh;
  var all = ss.getSheets();
  for (var i = 0; i < all.length; i++) {
    var head = all[i].getRange(1, 1, 1, Math.max(1, all[i].getLastColumn())).getValues()[0];
    if (head.indexOf('Zaman damgası') >= 0 && head.indexOf('Kelime') >= 0) return all[i];
  }
  throw new Error('Öneri formunun yanıt sekmesi bulunamadı ("' + YANIT_SEKMESI + '").');
}

function basliklar_(sh) {
  return sh.getRange(1, 1, 1, Math.max(1, sh.getLastColumn())).getValues()[0].map(function (h) { return String(h).trim(); });
}

function hazirla() {
  var sh = yanitSekmesi_();
  var head = basliklar_(sh);
  var eksik = EK.filter(function (h) { return head.indexOf(h) < 0; });
  if (eksik.length) {
    var start = head.filter(function (h) { return h !== ''; }).length + 1;
    sh.getRange(1, start, 1, eksik.length).setValues([eksik]).setFontWeight('bold');
    head = basliklar_(sh);
  }
  var son = Math.max(2, sh.getMaxRows());
  var cOnay = head.indexOf('Onay') + 1, cTur = head.indexOf('Tür (sözlüğe)') + 1;
  var kutu = true;
  try {
    sh.getRange(2, cOnay, son - 1, 1).setDataValidation(SpreadsheetApp.newDataValidation().requireCheckbox().build());
    sh.getRange(2, cTur, son - 1, 1).setDataValidation(
      SpreadsheetApp.newDataValidation().requireValueInList(TURLER, true).setAllowInvalid(true).build());
  } catch (err) { kutu = false; }   // Google'ın "tablo" biçimi doğrulama kuralına izin vermeyebilir
  ['Farsça (sözlüğe)', 'Örnek cümleler (sözlüğe)'].forEach(function (h) {
    try { sh.getRange(2, head.indexOf(h) + 1, son - 1, 1).setHorizontalAlignment('right'); } catch (err) {}
  });
  SpreadsheetApp.getActive().toast(kutu
    ? 'Öneri sekmesi hazır. Sütunları doldurup "Onay" kutusunu işaretleyin.'
    : 'Öneri sekmesi hazır. Onaylamak için "Onay" sütununa evet yazın.', 'Öneriler', 8);
}

function onayli_(v) {
  return v === true || /^(evet|e|x|✓|✔|ok|tamam|onay)$/i.test(String(v == null ? '' : v).trim());
}

/* Farsça karşılaştırma anahtarı (sitedeki aramayla aynı kurallar) */
function faKey_(s) {
  return String(s || '')
    .replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069\ufeff\u00ad]/g, '')
    .replace(/[\u064a\u0649]/g, '\u06cc').replace(/\u0643/g, '\u06a9')
    .replace(/[\u064b-\u065f\u0670\u06d6-\u06ed\u0640]/g, '')
    .replace(/[أإٱآ]/g, 'ا').replace(/ؤ/g, 'و').replace(/[ۀة]/g, 'ه').replace(/ئ/g, 'ی').replace(/ء/g, '')
    .replace(/[\u200c\s\-–—_\/.,،؛:!?؟«»"'()\[\]]+/g, '');
}

function aktar() {
  var ss = SpreadsheetApp.getActive();
  var sh = yanitSekmesi_();
  var head = basliklar_(sh);
  if (EK.some(function (h) { return head.indexOf(h) < 0; })) { hazirla(); head = basliklar_(sh); }
  var c = {};
  ['Kelime', 'Farsça (sözlüğe)', 'Okunuş (sözlüğe)', 'Türkçe anlamlar (sözlüğe)', 'Örnek cümleler (sözlüğe)',
    'Tür (sözlüğe)', 'Onay', 'Durum'].forEach(function (h) { c[h] = head.indexOf(h); });

  var sz = ss.getSheetByName(SOZLUK_SEKMESI);
  if (!sz) throw new Error('"' + SOZLUK_SEKMESI + '" sekmesi bulunamadı.');
  var szHead = basliklar_(sz);
  var col = function (name) { return szHead.indexOf(name); };
  ['Farsça', 'Türkçe anlamlar'].forEach(function (n) {
    if (col(n) < 0) throw new Error('Sözlük sekmesinde "' + n + '" sütunu bulunamadı. Sütun başlıklarını değiştirmeyin.');
  });
  var var_ = {};
  var szVals = sz.getRange(1, col('Farsça') + 1, Math.max(1, sz.getLastRow()), 1).getValues();
  for (var r = 1; r < szVals.length; r++) { var k = faKey_(szVals[r][0]); if (k && !var_[k]) var_[k] = r + 1; }

  var n = sh.getLastRow();
  if (n < 2) { ss.toast('Henüz öneri yok.', 'Öneriler', 5); return; }
  var vals = sh.getRange(2, 1, n - 1, head.length).getValues();
  var bugun = Utilities.formatDate(new Date(), 'Europe/Istanbul', 'yyyy-MM-dd');
  var eklenen = 0, zaten = 0, eksikSay = 0, durum = [];

  for (var i = 0; i < vals.length; i++) {
    var row = vals[i], d = String(row[c['Durum']] || '');
    durum.push([d]);
    if (!onayli_(row[c['Onay']]) || d.indexOf('Aktarıldı') === 0) continue;
    var fa = String(row[c['Farsça (sözlüğe)']] || row[c['Kelime']] || '').trim();
    var tr = String(row[c['Türkçe anlamlar (sözlüğe)']] || '').trim();
    if (!fa || !tr || !/[\u0600-\u06ff]/.test(fa)) {
      durum[i] = ['Eksik: Farsça başlık (Farsça harflerle) ve Türkçe anlam gerekli']; eksikSay++; continue;
    }
    var key = faKey_(fa);
    if (var_[key]) { durum[i] = ['Zaten var: Sözlük satır ' + var_[key]]; zaten++; continue; }
    var yeni = new Array(szHead.length).fill('');
    var koy = function (name, v) { if (col(name) >= 0) yeni[col(name)] = v; };
    koy('Farsça', fa);
    koy('Okunuş', String(row[c['Okunuş (sözlüğe)']] || '').trim());
    koy('Türkçe anlamlar', tr);
    koy('Örnek cümleler', String(row[c['Örnek cümleler (sözlüğe)']] || '').trim());
    koy('Tür', String(row[c['Tür (sözlüğe)']] || '').trim() || 'Kelime');
    koy('Kaynak defter', 'Öneri formu');
    koy('Eklenme tarihi', "'" + bugun);
    sz.appendRow(yeni);
    var_[key] = sz.getLastRow();
    durum[i] = ['Aktarıldı ' + bugun + ' → Sözlük satır ' + sz.getLastRow()];
    eklenen++;
  }
  sh.getRange(2, c['Durum'] + 1, durum.length, 1).setValues(durum);
  var msg = eklenen + ' öneri Sözlük\'e eklendi.';
  if (zaten) msg += ' ' + zaten + ' tanesi zaten sözlükte vardı.';
  if (eksikSay) msg += ' ' + eksikSay + ' tanesinde eksik bilgi var (Durum sütununa bakın).';
  if (!eklenen && !zaten && !eksikSay) msg = 'Aktarılacak onaylı öneri yok. "Onay" kutusunu işaretlediğinizden emin olun.';
  SpreadsheetApp.getUi().alert('Öneriler', msg + (eklenen ? '\n\nYeni maddeler site bir sonraki güncellendiğinde (her sabah) yayına girer.' : ''), SpreadsheetApp.getUi().ButtonSet.OK);
}
