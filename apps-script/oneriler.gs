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
 *
 * Önerilen örnek cümleler (haber notlarından seçilmiş):
 *  1. Önerilen_ornekler.xlsx dosyasını Dosya → İçe aktar → Yükle → "Yeni sayfa ekle" ile ekleyin.
 *  2. "Öneriler → Örnek sekmesini hazırla" (bir kez): Onay sütununa onay kutuları koyar.
 *  3. Uygun bulduğunuz satırların Onay kutusunu işaretleyin.
 *  4. "Öneriler → Onaylı örnek cümleleri Sözlük'e aktar": örneği hâlâ boş olan maddeye yazar;
 *     maddenin zaten örneği varsa dokunmaz.
 *  5. "Öneriler → Aktarılan örnek cümleleri geri al": bu yolla yazılmış örnekleri siler.
 *     Sonradan elle değiştirdiğiniz örneklere dokunmaz.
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
    .addSeparator()
    .addItem('Örnek sekmesini hazırla', 'ornekSekmesiniHazirla')
    .addItem('Onaylı örnek cümleleri Sözlük\'e aktar', 'ornekleriAktar')
    .addItem('Aktarılan örnek cümleleri geri al', 'ornekleriGeriAl')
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


/* ---------- Önerilen örnek cümleler ---------- */
var ORNEK_SEKMESI = 'Önerilen örnekler';
var ORNEK_SUTUN = ['Farsça', 'Önerilen örnek (Farsça)', 'Türkçe karşılığı', 'Sözlük satırı', 'Onay', 'Durum'];

function ornekSekmesi_() {
  var sh = SpreadsheetApp.getActive().getSheetByName(ORNEK_SEKMESI);
  if (!sh) throw new Error('"' + ORNEK_SEKMESI + '" sekmesi bulunamadı. Önerilen_ornekler.xlsx dosyasını ' +
    'Dosya → İçe aktar → Yükle → "Yeni sayfa ekle" seçeneğiyle ekleyin.');
  return sh;
}

function ornekSutunlari_(sh) {
  var head = basliklar_(sh), c = {};
  ORNEK_SUTUN.forEach(function (h) {
    c[h] = head.indexOf(h);
    if (c[h] < 0) throw new Error('"' + ORNEK_SEKMESI + '" sekmesinde "' + h + '" sütunu yok. Sütun başlıklarını değiştirmeyin.');
  });
  c.n = head.length;
  return c;
}

function ornekMetni_(fa, tr) {
  fa = String(fa || '').trim(); tr = String(tr || '').trim();
  return fa + (tr ? '\n' + tr : '');
}

/* Sözlük'ün Farsça ve Örnek cümleler sütunları; aynı başlığın bütün satırları */
function sozlukOrnekleri_() {
  var sz = SpreadsheetApp.getActive().getSheetByName(SOZLUK_SEKMESI);
  if (!sz) throw new Error('"' + SOZLUK_SEKMESI + '" sekmesi bulunamadı.');
  var head = basliklar_(sz), cFa = head.indexOf('Farsça'), cOr = head.indexOf('Örnek cümleler');
  if (cFa < 0 || cOr < 0) throw new Error('Sözlük sekmesinde "Farsça" ya da "Örnek cümleler" sütunu bulunamadı.');
  var n = Math.max(2, sz.getLastRow());
  var fa = sz.getRange(2, cFa + 1, n - 1, 1).getValues();
  var or = sz.getRange(2, cOr + 1, n - 1, 1).getValues();
  var satir = {};
  for (var i = 0; i < fa.length; i++) {
    var k = faKey_(fa[i][0]);
    if (k) (satir[k] = satir[k] || []).push(i);
  }
  return { sheet: sz, col: cOr + 1, n: n, ornek: or, satir: satir };
}

function ornekSekmesiniHazirla() {
  var sh = ornekSekmesi_(), c = ornekSutunlari_(sh);
  var son = Math.max(2, sh.getLastRow());
  var kutu = true;
  try { sh.getRange(2, c['Onay'] + 1, son - 1, 1).insertCheckboxes(); } catch (err) { kutu = false; }
  ['Farsça', 'Önerilen örnek (Farsça)'].forEach(function (h) {
    try { sh.getRange(2, c[h] + 1, son - 1, 1).setHorizontalAlignment('right'); } catch (err) {}
  });
  sh.setFrozenRows(1);
  SpreadsheetApp.getActive().toast(kutu
    ? 'Hazır. Uygun bulduğunuz örneklerin Onay kutusunu işaretleyin.'
    : 'Hazır. Onaylamak için Onay sütununa evet yazın.', 'Örnek cümleler', 8);
}

function ornekleriAktar() {
  var ui = SpreadsheetApp.getUi();
  var sh = ornekSekmesi_(), c = ornekSutunlari_(sh), s = sozlukOrnekleri_();
  var m = sh.getLastRow();
  if (m < 2) { ui.alert('Örnek cümleler', 'Sekmede öneri yok.', ui.ButtonSet.OK); return; }
  var vals = sh.getRange(2, 1, m - 1, c.n).getValues();
  var durum = [], aktarilan = 0, atlanan = 0, bulunamayan = 0;
  for (var i = 0; i < vals.length; i++) {
    var row = vals[i], d = String(row[c['Durum']] || '');
    durum.push([d]);
    if (!onayli_(row[c['Onay']]) || d.indexOf('Aktarıldı') === 0) continue;
    var metin = ornekMetni_(row[c['Önerilen örnek (Farsça)']], row[c['Türkçe karşılığı']]);
    if (!metin) { durum[i] = ['Eksik: örnek cümle boş']; continue; }
    var liste = s.satir[faKey_(row[c['Farsça']])];
    if (!liste) { durum[i] = ['Bulunamadı: bu başlık Sözlük\'te yok']; bulunamayan++; continue; }
    var dolu = liste.filter(function (j) { return String(s.ornek[j][0] || '').trim() !== ''; });
    if (dolu.length) { durum[i] = ['Atlandı: maddenin örneği var (Sözlük satır ' + (dolu[0] + 2) + ')']; atlanan++; continue; }
    var ipucu = Number(row[c['Sözlük satırı']]) - 2;
    var hedef = liste.indexOf(ipucu) >= 0 ? ipucu : liste[0];
    s.ornek[hedef][0] = metin;
    durum[i] = ['Aktarıldı → Sözlük satır ' + (hedef + 2)];
    aktarilan++;
  }
  if (aktarilan) s.sheet.getRange(2, s.col, s.n - 1, 1).setValues(s.ornek);
  sh.getRange(2, c['Durum'] + 1, durum.length, 1).setValues(durum);
  var msg = aktarilan + ' örnek cümle Sözlük\'e yazıldı.';
  if (atlanan) msg += ' ' + atlanan + ' tanesi atlandı (maddenin zaten örneği var).';
  if (bulunamayan) msg += ' ' + bulunamayan + ' başlık Sözlük\'te bulunamadı.';
  if (!aktarilan && !atlanan && !bulunamayan) msg = 'Aktarılacak onaylı örnek yok. Onay kutusunu işaretlediğinizden emin olun.';
  ui.alert('Örnek cümleler', msg + (aktarilan ? '\n\nSite bir sonraki güncellemede (her sabah) yeni örnekleri gösterir.' : ''), ui.ButtonSet.OK);
}

function ornekleriGeriAl() {
  var ui = SpreadsheetApp.getUi();
  var ok = ui.alert('Örnek cümleler',
    'Bu sekmeden Sözlük\'e aktarılan örnek cümleler silinecek. Sonradan elle değiştirdiğiniz örneklere dokunulmaz. Devam edilsin mi?',
    ui.ButtonSet.YES_NO);
  if (ok !== ui.Button.YES) return;
  var sh = ornekSekmesi_(), c = ornekSutunlari_(sh), s = sozlukOrnekleri_();
  var m = sh.getLastRow();
  if (m < 2) return;
  var vals = sh.getRange(2, 1, m - 1, c.n).getValues();
  var durum = [], silinen = 0, kalan = 0;
  for (var i = 0; i < vals.length; i++) {
    var row = vals[i], d = String(row[c['Durum']] || '');
    durum.push([d]);
    if (d.indexOf('Aktarıldı') !== 0) continue;
    var metin = ornekMetni_(row[c['Önerilen örnek (Farsça)']], row[c['Türkçe karşılığı']]);
    var liste = s.satir[faKey_(row[c['Farsça']])] || [];
    var bulundu = false;
    liste.forEach(function (j) {
      if (String(s.ornek[j][0] || '').trim() === metin) { s.ornek[j][0] = ''; bulundu = true; }
    });
    if (bulundu) { durum[i] = ['Geri alındı']; silinen++; }
    else { durum[i] = [d + ' · geri alınmadı: örnek sonradan değiştirilmiş']; kalan++; }
  }
  if (silinen) s.sheet.getRange(2, s.col, s.n - 1, 1).setValues(s.ornek);
  sh.getRange(2, c['Durum'] + 1, durum.length, 1).setValues(durum);
  ui.alert('Örnek cümleler', silinen + ' örnek cümle Sözlük\'ten silindi.' +
    (kalan ? ' ' + kalan + ' tanesi sonradan değiştirildiği için yerinde bırakıldı.' : ''), ui.ButtonSet.OK);
}
