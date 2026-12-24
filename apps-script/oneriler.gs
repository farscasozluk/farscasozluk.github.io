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
 *
 * Anlam düzeltmeleri (Türkçe anlamların gözden geçirilmesi):
 *  1. Anlam_duzeltmeleri.xlsx dosyasını Dosya → İçe aktar → Yükle → "Yeni sayfa ekle" ile ekleyin.
 *  2. "Öneriler → Anlam sekmesini hazırla" (bir kez): Onay sütununa onay kutuları koyar.
 *  3. Uygun bulduğunuz satırların Onay kutusunu işaretleyin. "Önerilen anlam" hücresini isterseniz düzeltin.
 *  4. "Öneriler → Onaylı anlam düzeltmelerini Sözlük'e aktar": maddeyi başlık ve "Mevcut anlam" ile bulur;
 *     Sözlük'teki anlam ya da başlık bu arada değişmişse o satıra dokunmaz.
 *     Çok sayıda satır onaylıysa komut birkaç dakikada bir durup kalanlar için yeniden çalıştırmanızı ister.
 *  5. "Öneriler → Aktarılan anlam düzeltmelerini geri al": aktarılanları eski hâline döndürür.
 *     Sonradan elle değiştirdiğiniz maddelere dokunmaz.
 *
 * Tür değişiklikleri (ör. "Kalıp ifade" → "Kelime"):
 *  1. Tur_duzeltmeleri.xlsx dosyasını Dosya → İçe aktar → Yükle → "Yeni sayfa ekle" ile ekleyin.
 *  2. "Öneriler → Tür sekmesini hazırla" (bir kez), uygun satırları işaretleyin.
 *  3. "Öneriler → Onaylı tür değişikliklerini Sözlük'e aktar": maddeyi başlık ve "Mevcut tür" ile bulup
 *     yalnız Tür hücresini değiştirir. Tür bu arada değiştiyse dokunmaz.
 *  4. "Öneriler → Aktarılan tür değişikliklerini geri al": eski türü geri yazar.
 *
 * Kalıp düzeltmeleri (cümle hâlindeki başlığı genel kalıba çevirme):
 *  Kalip_duzeltmeleri.xlsx → "Yeni sayfa ekle"; menüdeki "Kalıp …" komutları anlam düzeltmeleri gibi çalışır.
 * Cümle düzeltmeleri (cümle hâlindeki başlığı fiile çevirme, cümleyi örneğe taşıma, türü "Kelime" yapma):
 *  Cumle_duzeltmeleri.xlsx → "Yeni sayfa ekle"; menüdeki "Cümle …" komutları da aynı şekilde çalışır.
 *  Ek olarak "Örneğe taşınacak" sütunundaki cümle Sözlük'teki "Örnek cümleler" hücresinin sonuna eklenir.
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
    .addSeparator()
    .addItem('Anlam sekmesini hazırla', 'anlamSekmesiniHazirla')
    .addItem('Onaylı anlam düzeltmelerini Sözlük\'e aktar', 'anlamlariAktar')
    .addItem('Aktarılan anlam düzeltmelerini geri al', 'anlamlariGeriAl')
    .addSeparator()
    .addItem('Tür sekmesini hazırla', 'turSekmesiniHazirla')
    .addItem('Onaylı tür değişikliklerini Sözlük\'e aktar', 'turleriAktar')
    .addItem('Aktarılan tür değişikliklerini geri al', 'turleriGeriAl')
    .addSeparator()
    .addItem('Kalıp sekmesini hazırla', 'kalipSekmesiniHazirla')
    .addItem('Onaylı kalıp düzeltmelerini Sözlük\'e aktar', 'kaliplariAktar')
    .addItem('Aktarılan kalıp düzeltmelerini geri al', 'kaliplariGeriAl')
    .addSeparator()
    .addItem('Cümle sekmesini hazırla', 'cumleSekmesiniHazirla')
    .addItem('Onaylı cümle düzeltmelerini Sözlük\'e aktar', 'cumleleriAktar')
    .addItem('Aktarılan cümle düzeltmelerini geri al', 'cumleleriGeriAl')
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


/* ---------- Anlam düzeltmeleri ---------- */
var ANLAM_SEKMESI = 'Anlam düzeltmeleri';
var ANLAM_SUTUN = ['Farsça (mevcut)', 'Farsça önerisi', 'Mevcut anlam', 'Önerilen anlam', 'Not\'a taşınacak',
  'Okunuş önerisi', 'Sözlük satırı', 'Onay', 'Durum'];
var ANLAM_SURE = 270000;   // ms. Apps Script bir komutu 6 dakikada keser; ondan önce durup kaydederiz.
var KALIP_SEKMESI = 'Kalıp düzeltmeleri';   // aynı yapıda; ek olarak "Örneğe taşınacak" sütunu var
var CUMLE_SEKMESI = 'Cümle düzeltmeleri';   // ek olarak "Örneğe taşınacak", "Mevcut tür", "Önerilen tür" sütunları var
var ANLAM_DOSYA = { 'Anlam düzeltmeleri': 'Anlam_duzeltmeleri.xlsx', 'Kalıp düzeltmeleri': 'Kalip_duzeltmeleri.xlsx',
  'Cümle düzeltmeleri': 'Cumle_duzeltmeleri.xlsx' };

function anlamSekmesi_(ad) {
  ad = ad || ANLAM_SEKMESI;
  var sh = SpreadsheetApp.getActive().getSheetByName(ad);
  if (!sh) throw new Error('"' + ad + '" sekmesi bulunamadı. ' + (ANLAM_DOSYA[ad] || 'İlgili xlsx') + ' dosyasını ' +
    'Dosya → İçe aktar → Yükle → "Yeni sayfa ekle" seçeneğiyle ekleyin.');
  return sh;
}

function anlamSutunlari_(sh) {
  var head = basliklar_(sh), c = {};
  ANLAM_SUTUN.forEach(function (h) {
    c[h] = head.indexOf(h);
    if (c[h] < 0) throw new Error('"' + sh.getName() + '" sekmesinde "' + h + '" sütunu yok. Sütun başlıklarını değiştirmeyin.');
  });
  ['Okunuş', 'Örneğe taşınacak', 'Mevcut tür', 'Önerilen tür'].forEach(function (h) { c[h] = head.indexOf(h); });   // isteğe bağlı
  if ((c['Mevcut tür'] < 0) !== (c['Önerilen tür'] < 0))
    throw new Error('"' + sh.getName() + '" sekmesinde "Mevcut tür" ve "Önerilen tür" sütunları birlikte olmalı.');
  c.n = head.length;
  return c;
}

/* Karşılaştırma için hücre metni: satır sonları birleştirilir, satır başı/sonu boşlukları ve boş satırlar atılır */
function duz_(v) {
  return String(v == null ? '' : v).replace(/\r\n?/g, '\n').split('\n')
    .map(function (s) { return s.trim(); }).filter(function (s) { return s !== ''; }).join('\n');
}

/* Sheets'in formül, sayı ya da tarih sanabileceği metinleri düz metin olarak yazdırır */
function metinYaz_(v) {
  v = String(v);
  return (/^[=+\-@']/.test(v) || /^[\d\s.,:\/%]+$/.test(v)) ? "'" + v : v;
}

function sozlukAnlamlari_() {
  return sozlukOku_(['Farsça', 'Okunuş', 'Türkçe anlamlar', 'Not', 'Örnek cümleler', 'Tür']);
}

/* Sözlük'ün istenen sütunları + Farsça başlık anahtarına göre satır listesi */
function sozlukOku_(sutunlar) {
  var sz = SpreadsheetApp.getActive().getSheetByName(SOZLUK_SEKMESI);
  if (!sz) throw new Error('"' + SOZLUK_SEKMESI + '" sekmesi bulunamadı.');
  var head = basliklar_(sz), c = {}, v = {};
  sutunlar.forEach(function (h) {
    c[h] = head.indexOf(h);
    if (c[h] < 0) throw new Error('Sözlük sekmesinde "' + h + '" sütunu bulunamadı. Sütun başlıklarını değiştirmeyin.');
  });
  var n = Math.max(2, sz.getLastRow());
  Object.keys(c).forEach(function (h) { v[h] = sz.getRange(2, c[h] + 1, n - 1, 1).getValues(); });
  var satir = {};
  for (var i = 0; i < n - 1; i++) {
    var k = faKey_(v['Farsça'][i][0]);
    if (k) (satir[k] = satir[k] || []).push(i);
  }
  return { sheet: sz, c: c, v: v, satir: satir, kullanilan: {} };
}

/* Yalnız değişen hücreyi yazar (j: 0 tabanlı veri satırı) */
function sozlukHucre_(s, h, j, deger) {
  s.v[h][j][0] = deger;
  s.sheet.getRange(j + 2, s.c[h] + 1).setValue(metinYaz_(deger));
}

/* Satır j bu başlığı ve anlamı mı taşıyor? */
function anlamUyar_(s, j, fa, anlam) {
  return j >= 0 && j < s.v['Farsça'].length && !s.kullanilan[j] &&
    faKey_(s.v['Farsça'][j][0]) === faKey_(fa) && duz_(s.v['Türkçe anlamlar'][j][0]) === duz_(anlam);
}

/* Başlığı ve anlamı tutan Sözlük satırı; ipucu satır önce denenir. Bulunamazsa -1. */
function anlamBul_(s, fa, anlam, ipucu, tekOlmali) {
  if (anlamUyar_(s, ipucu, fa, anlam)) return ipucu;
  var aday = (s.satir[faKey_(fa)] || []).filter(function (j) { return anlamUyar_(s, j, fa, anlam); });
  if (!aday.length || (tekOlmali && aday.length > 1)) return -1;
  return aday[0];
}

function anlamSatiri_(row, c) {
  return {
    faEski: String(row[c['Farsça (mevcut)']] == null ? '' : row[c['Farsça (mevcut)']]).trim(),
    faYeni: String(row[c['Farsça önerisi']] == null ? '' : row[c['Farsça önerisi']]).trim(),
    anHam: String(row[c['Mevcut anlam']] == null ? '' : row[c['Mevcut anlam']]).replace(/\r\n?/g, '\n').trim(),
    anEski: duz_(row[c['Mevcut anlam']]),
    anYeni: duz_(row[c['Önerilen anlam']]),
    not: duz_(row[c['Not\'a taşınacak']]),
    ok: String(row[c['Okunuş önerisi']] == null ? '' : row[c['Okunuş önerisi']]).trim(),
    okEski: c['Okunuş'] >= 0 ? String(row[c['Okunuş']] == null ? '' : row[c['Okunuş']]).trim() : '',
    ornek: c['Örneğe taşınacak'] >= 0 ? duz_(row[c['Örneğe taşınacak']]) : '',
    turEski: c['Mevcut tür'] >= 0 ? String(row[c['Mevcut tür']] == null ? '' : row[c['Mevcut tür']]).trim() : '',
    turYeni: c['Önerilen tür'] >= 0 ? String(row[c['Önerilen tür']] == null ? '' : row[c['Önerilen tür']]).trim() : '',
    ipucu: Number(row[c['Sözlük satırı']]) - 2
  };
}

/* Çok satırlı hücreye bir satır ekler / sondan çıkarır (Not, Örnek cümleler) */
function satirEkle_(s, h, j, metin) {
  var eski = String(s.v[h][j][0] == null ? '' : s.v[h][j][0]).replace(/\s+$/, '');
  if (('\n' + duz_(eski) + '\n').indexOf('\n' + metin + '\n') < 0) sozlukHucre_(s, h, j, eski ? eski + '\n' + metin : metin);
}
function satirCikar_(s, h, j, metin) {
  var n = String(s.v[h][j][0] == null ? '' : s.v[h][j][0]).replace(/\s+$/, '');
  if (n === metin) sozlukHucre_(s, h, j, '');
  else if (n.slice(-(metin.length + 1)) === '\n' + metin) sozlukHucre_(s, h, j, n.slice(0, -(metin.length + 1)));
}

function anlamSekmesiniHazirla() { anlamHazirla_(ANLAM_SEKMESI); }
function anlamlariAktar() { anlamAktar_(ANLAM_SEKMESI); }
function anlamlariGeriAl() { anlamGeriAl_(ANLAM_SEKMESI); }
function kalipSekmesiniHazirla() { anlamHazirla_(KALIP_SEKMESI); }
function kaliplariAktar() { anlamAktar_(KALIP_SEKMESI); }
function kaliplariGeriAl() { anlamGeriAl_(KALIP_SEKMESI); }
function cumleSekmesiniHazirla() { anlamHazirla_(CUMLE_SEKMESI); }
function cumleleriAktar() { anlamAktar_(CUMLE_SEKMESI); }
function cumleleriGeriAl() { anlamGeriAl_(CUMLE_SEKMESI); }

function anlamHazirla_(ad) {
  var sh = anlamSekmesi_(ad), c = anlamSutunlari_(sh);
  var son = Math.max(2, sh.getLastRow());
  var kutu = true;
  try { sh.getRange(2, c['Onay'] + 1, son - 1, 1).insertCheckboxes(); } catch (err) { kutu = false; }
  ['Farsça (mevcut)', 'Farsça önerisi'].forEach(function (h) {
    try { sh.getRange(2, c[h] + 1, son - 1, 1).setHorizontalAlignment('right'); } catch (err) {}
  });
  sh.setFrozenRows(1);
  SpreadsheetApp.getActive().toast(kutu
    ? 'Hazır. Uygun bulduğunuz düzeltmelerin Onay kutusunu işaretleyin.'
    : 'Hazır. Onaylamak için Onay sütununa evet yazın.', ad, 8);
}

function anlamAktar_(ad) {
  var ui = SpreadsheetApp.getUi(), bas = Date.now();
  var sh = anlamSekmesi_(ad), c = anlamSutunlari_(sh);
  var m = sh.getLastRow();
  if (m < 2) { ui.alert(ad, 'Sekmede öneri yok.', ui.ButtonSet.OK); return; }
  var vals = sh.getRange(2, 1, m - 1, c.n).getValues();
  var s = sozlukAnlamlari_();
  var durum = vals.map(function (r) { return [String(r[c['Durum']] == null ? '' : r[c['Durum']])]; });
  var say = { yazilan: 0, zaten: 0, degismis: 0, yok: 0, bos: 0 }, yarim = false;
  var kaydet = function () { sh.getRange(2, c['Durum'] + 1, durum.length, 1).setValues(durum); };

  for (var i = 0; i < vals.length; i++) {
    var row = vals[i], d = durum[i][0];
    if (!onayli_(row[c['Onay']]) || d.indexOf('Aktarıldı') === 0) continue;
    if (Date.now() - bas > ANLAM_SURE) { yarim = true; break; }
    var x = anlamSatiri_(row, c);
    if (!x.faYeni && !x.anYeni && !x.not && !x.ok && !x.ornek && !x.turYeni) { durum[i] = ['Eksik: önerilen bir değişiklik yok']; say.bos++; continue; }

    var j = anlamBul_(s, x.faEski, x.anEski, x.ipucu, false);
    if (j < 0) {
      // Önceki bir çalıştırma yarıda kesildiyse düzeltme zaten yazılmış olabilir: yalnız aynı satırda kabul edilir.
      if ((x.faYeni || x.anYeni) && anlamUyar_(s, x.ipucu, x.faYeni || x.faEski, x.anYeni || x.anEski)) {
        s.kullanilan[x.ipucu] = true;
        durum[i] = ['Aktarıldı (zaten uygulanmıştı) → Sözlük satır ' + (x.ipucu + 2)];
        say.zaten++;
      } else if (s.satir[faKey_(x.faEski)]) {
        durum[i] = ['Atlandı: Sözlük\'teki anlam bu arada değişmiş; elle bakın'];
        say.degismis++;
      } else {
        durum[i] = ['Bulunamadı: bu başlık Sözlük\'te yok (değiştirilmiş ya da silinmiş olabilir)'];
        say.yok++;
      }
      continue;
    }
    s.kullanilan[j] = true;
    var ek = '';
    if (x.anYeni && x.anYeni !== duz_(s.v['Türkçe anlamlar'][j][0])) sozlukHucre_(s, 'Türkçe anlamlar', j, x.anYeni);
    if (x.faYeni && x.faYeni !== String(s.v['Farsça'][j][0]).trim()) sozlukHucre_(s, 'Farsça', j, x.faYeni);
    if (x.not) {
      var eskiNot = String(s.v['Not'][j][0] == null ? '' : s.v['Not'][j][0]).replace(/\s+$/, '');
      if (eskiNot.indexOf(x.not) < 0) sozlukHucre_(s, 'Not', j, eskiNot ? eskiNot + '\n' + x.not : x.not);
    }
    if (x.ornek) satirEkle_(s, 'Örnek cümleler', j, x.ornek);
    if (x.turYeni && x.turYeni !== String(s.v['Tür'][j][0] == null ? '' : s.v['Tür'][j][0]).trim())
      sozlukHucre_(s, 'Tür', j, x.turYeni);
    if (x.ok) {
      var okSimdi = String(s.v['Okunuş'][j][0] == null ? '' : s.v['Okunuş'][j][0]).trim();
      if (okSimdi === '') sozlukHucre_(s, 'Okunuş', j, x.ok);
      // Başlık değişiyorsa ve Okunuş dışa aktarıldığından beri aynıysa eski başlığın okunuşu yenisiyle değiştirilir
      else if (x.faYeni && x.okEski && okSimdi === x.okEski && okSimdi !== x.ok) { sozlukHucre_(s, 'Okunuş', j, x.ok); ek = ' (Okunuş yenilendi)'; }
      else if (okSimdi !== x.ok) ek = ' (Okunuş dolu olduğu için yazılmadı)';
    }
    durum[i] = ['Aktarıldı → Sözlük satır ' + (j + 2) + ek];
    say.yazilan++;
    if (say.yazilan % 100 === 0) { kaydet(); SpreadsheetApp.flush(); }
  }
  kaydet();
  SpreadsheetApp.flush();   // mesaj kutusu açılmadan önce her şey tabloya yazılsın

  var msg = say.yazilan + ' düzeltme Sözlük\'e yazıldı.';
  if (say.zaten) msg += ' ' + say.zaten + ' tanesi önceki çalıştırmada zaten yazılmıştı.';
  if (say.degismis) msg += ' ' + say.degismis + ' tanesi atlandı: Sözlük\'teki anlam bu arada değişmiş (Durum sütununa bakın).';
  if (say.yok) msg += ' ' + say.yok + ' başlık Sözlük\'te bulunamadı.';
  if (say.bos) msg += ' ' + say.bos + ' satırda önerilen değişiklik yok.';
  if (!say.yazilan && !say.zaten && !say.degismis && !say.yok && !say.bos && !yarim)
    msg = 'Aktarılacak onaylı düzeltme yok. Onay kutusunu işaretlediğinizden emin olun.';
  if (yarim) msg += '\n\nSüre sınırına gelmeden durdum. Kalan onaylılar için komutu bir kez daha çalıştırın; ' +
    'aktarılanlar ikinci kez işlenmez.';
  if (say.yazilan) msg += '\n\nDeğişiklikler site bir sonraki güncellemede (her sabah) yayına girer.';
  ui.alert(ad, msg, ui.ButtonSet.OK);
}

function anlamGeriAl_(ad) {
  var ui = SpreadsheetApp.getUi();
  var ok = ui.alert(ad,
    'Bu sekmeden Sözlük\'e aktarılan düzeltmeler eski hâline döndürülecek. Sonradan elle değiştirdiğiniz maddelere ' +
    'dokunulmaz. Devam edilsin mi?', ui.ButtonSet.YES_NO);
  if (ok !== ui.Button.YES) return;
  var bas = Date.now();
  var sh = anlamSekmesi_(ad), c = anlamSutunlari_(sh);
  var m = sh.getLastRow();
  if (m < 2) return;
  var vals = sh.getRange(2, 1, m - 1, c.n).getValues();
  var s = sozlukAnlamlari_();
  var durum = vals.map(function (r) { return [String(r[c['Durum']] == null ? '' : r[c['Durum']])]; });
  var geri = 0, kalan = 0, yarim = false;
  var kaydet = function () { sh.getRange(2, c['Durum'] + 1, durum.length, 1).setValues(durum); };

  for (var i = 0; i < vals.length; i++) {
    var d = durum[i][0];
    if (d.indexOf('Aktarıldı') !== 0 || d.indexOf('geri alınmadı') >= 0) continue;
    if (Date.now() - bas > ANLAM_SURE) { yarim = true; break; }
    var x = anlamSatiri_(vals[i], c);
    var faSimdi = x.faYeni || x.faEski, anSimdi = x.anYeni || x.anEski;
    var kayit = d.match(/Sözlük satır (\d+)/);
    var j = anlamBul_(s, faSimdi, anSimdi, kayit ? Number(kayit[1]) - 2 : -1, true);
    if (j < 0) { durum[i] = [d + ' · geri alınmadı: madde sonradan değişmiş']; kalan++; continue; }
    s.kullanilan[j] = true;
    if (x.anYeni && x.anYeni !== x.anEski) sozlukHucre_(s, 'Türkçe anlamlar', j, x.anHam);
    if (x.faYeni && x.faYeni !== x.faEski) sozlukHucre_(s, 'Farsça', j, x.faEski);
    if (x.not) {
      var n = String(s.v['Not'][j][0] == null ? '' : s.v['Not'][j][0]).replace(/\s+$/, '');
      if (n === x.not) sozlukHucre_(s, 'Not', j, '');
      else if (n.slice(-(x.not.length + 1)) === '\n' + x.not) sozlukHucre_(s, 'Not', j, n.slice(0, -(x.not.length + 1)));
    }
    if (x.ok && d.indexOf('Okunuş dolu') < 0 && String(s.v['Okunuş'][j][0]).trim() === x.ok)
      sozlukHucre_(s, 'Okunuş', j, d.indexOf('Okunuş yenilendi') >= 0 ? x.okEski : '');
    if (x.ornek) satirCikar_(s, 'Örnek cümleler', j, x.ornek);
    if (x.turYeni && x.turEski && String(s.v['Tür'][j][0] == null ? '' : s.v['Tür'][j][0]).trim() === x.turYeni)
      sozlukHucre_(s, 'Tür', j, x.turEski);
    durum[i] = ['Geri alındı'];
    geri++;
    if (geri % 100 === 0) { kaydet(); SpreadsheetApp.flush(); }
  }
  kaydet();
  SpreadsheetApp.flush();
  var msg = geri + ' düzeltme geri alındı.' +
    (kalan ? ' ' + kalan + ' tanesi sonradan değiştirildiği için yerinde bırakıldı (Durum sütununa bakın).' : '');
  if (yarim) msg += '\n\nSüre sınırına gelmeden durdum. Kalanlar için komutu bir kez daha çalıştırın.';
  ui.alert(ad, msg, ui.ButtonSet.OK);
}



/* ---------- Tür değişiklikleri ---------- */
var TUR_SEKMESI = 'Tür düzeltmeleri';
var TUR_SUTUN = ['Farsça', 'Mevcut tür', 'Önerilen tür', 'Sözlük satırı', 'Onay', 'Durum'];

function turSekmesi_() {
  var sh = SpreadsheetApp.getActive().getSheetByName(TUR_SEKMESI);
  if (!sh) throw new Error('"' + TUR_SEKMESI + '" sekmesi bulunamadı. Tur_duzeltmeleri.xlsx dosyasını ' +
    'Dosya → İçe aktar → Yükle → "Yeni sayfa ekle" seçeneğiyle ekleyin.');
  return sh;
}

function turSutunlari_(sh) {
  var head = basliklar_(sh), c = {};
  TUR_SUTUN.forEach(function (h) {
    c[h] = head.indexOf(h);
    if (c[h] < 0) throw new Error('"' + TUR_SEKMESI + '" sekmesinde "' + h + '" sütunu yok. Sütun başlıklarını değiştirmeyin.');
  });
  c.n = head.length;
  return c;
}

/* Satır j bu başlığı ve bu türü mü taşıyor? */
function turUyar_(s, j, fa, tur) {
  return j >= 0 && j < s.v['Farsça'].length && !s.kullanilan[j] &&
    faKey_(s.v['Farsça'][j][0]) === faKey_(fa) && String(s.v['Tür'][j][0] == null ? '' : s.v['Tür'][j][0]).trim() === tur;
}

function turBul_(s, fa, tur, ipucu, tekOlmali) {
  if (turUyar_(s, ipucu, fa, tur)) return ipucu;
  var aday = (s.satir[faKey_(fa)] || []).filter(function (j) { return turUyar_(s, j, fa, tur); });
  if (!aday.length || (tekOlmali && aday.length > 1)) return -1;
  return aday[0];
}

function turSatiri_(row, c) {
  var al = function (h) { return String(row[c[h]] == null ? '' : row[c[h]]).trim(); };
  return { fa: al('Farsça'), eski: al('Mevcut tür'), yeni: al('Önerilen tür'), ipucu: Number(row[c['Sözlük satırı']]) - 2 };
}

function turSekmesiniHazirla() {
  var sh = turSekmesi_(), c = turSutunlari_(sh);
  var son = Math.max(2, sh.getLastRow());
  var kutu = true;
  try { sh.getRange(2, c['Onay'] + 1, son - 1, 1).insertCheckboxes(); } catch (err) { kutu = false; }
  try { sh.getRange(2, c['Farsça'] + 1, son - 1, 1).setHorizontalAlignment('right'); } catch (err) {}
  sh.setFrozenRows(1);
  SpreadsheetApp.getActive().toast(kutu
    ? 'Hazır. Uygun bulduğunuz satırların Onay kutusunu işaretleyin.'
    : 'Hazır. Onaylamak için Onay sütununa evet yazın.', 'Tür değişiklikleri', 8);
}

function turleriAktar() {
  var ui = SpreadsheetApp.getUi(), bas = Date.now();
  var sh = turSekmesi_(), c = turSutunlari_(sh);
  var m = sh.getLastRow();
  if (m < 2) { ui.alert('Tür değişiklikleri', 'Sekmede öneri yok.', ui.ButtonSet.OK); return; }
  var vals = sh.getRange(2, 1, m - 1, c.n).getValues();
  var s = sozlukOku_(['Farsça', 'Tür']);
  var durum = vals.map(function (r) { return [String(r[c['Durum']] == null ? '' : r[c['Durum']])]; });
  var say = { yazilan: 0, zaten: 0, degismis: 0, yok: 0, bos: 0 }, yarim = false;
  var kaydet = function () { sh.getRange(2, c['Durum'] + 1, durum.length, 1).setValues(durum); };

  for (var i = 0; i < vals.length; i++) {
    var d = durum[i][0];
    if (!onayli_(vals[i][c['Onay']]) || d.indexOf('Aktarıldı') === 0) continue;
    if (Date.now() - bas > ANLAM_SURE) { yarim = true; break; }
    var x = turSatiri_(vals[i], c);
    if (!x.yeni || x.yeni === x.eski) { durum[i] = ['Eksik: önerilen tür boş ya da aynı']; say.bos++; continue; }
    var j = turBul_(s, x.fa, x.eski, x.ipucu, false);
    if (j < 0) {
      if (turUyar_(s, x.ipucu, x.fa, x.yeni)) {
        s.kullanilan[x.ipucu] = true;
        durum[i] = ['Aktarıldı (zaten uygulanmıştı) → Sözlük satır ' + (x.ipucu + 2)];
        say.zaten++;
      } else if (s.satir[faKey_(x.fa)]) {
        durum[i] = ['Atlandı: Sözlük\'teki tür bu arada değişmiş; elle bakın'];
        say.degismis++;
      } else {
        durum[i] = ['Bulunamadı: bu başlık Sözlük\'te yok (değiştirilmiş ya da silinmiş olabilir)'];
        say.yok++;
      }
      continue;
    }
    s.kullanilan[j] = true;
    sozlukHucre_(s, 'Tür', j, x.yeni);
    durum[i] = ['Aktarıldı → Sözlük satır ' + (j + 2)];
    say.yazilan++;
    if (say.yazilan % 100 === 0) { kaydet(); SpreadsheetApp.flush(); }
  }
  kaydet();
  SpreadsheetApp.flush();

  var msg = say.yazilan + ' maddenin türü değiştirildi.';
  if (say.zaten) msg += ' ' + say.zaten + ' tanesi önceki çalıştırmada zaten değiştirilmişti.';
  if (say.degismis) msg += ' ' + say.degismis + ' tanesi atlandı: Sözlük\'teki tür bu arada değişmiş (Durum sütununa bakın).';
  if (say.yok) msg += ' ' + say.yok + ' başlık Sözlük\'te bulunamadı.';
  if (say.bos) msg += ' ' + say.bos + ' satırda önerilen tür yok.';
  if (!say.yazilan && !say.zaten && !say.degismis && !say.yok && !say.bos && !yarim)
    msg = 'Aktarılacak onaylı satır yok. Onay kutusunu işaretlediğinizden emin olun.';
  if (yarim) msg += '\n\nSüre sınırına gelmeden durdum. Kalanlar için komutu bir kez daha çalıştırın.';
  if (say.yazilan) msg += '\n\nDeğişiklikler site bir sonraki güncellemede (her sabah) yayına girer.';
  ui.alert('Tür değişiklikleri', msg, ui.ButtonSet.OK);
}

function turleriGeriAl() {
  var ui = SpreadsheetApp.getUi();
  var ok = ui.alert('Tür değişiklikleri',
    'Bu sekmeden yapılan tür değişiklikleri eski hâline döndürülecek. Sonradan elle değiştirdiğiniz maddelere ' +
    'dokunulmaz. Devam edilsin mi?', ui.ButtonSet.YES_NO);
  if (ok !== ui.Button.YES) return;
  var bas = Date.now();
  var sh = turSekmesi_(), c = turSutunlari_(sh);
  var m = sh.getLastRow();
  if (m < 2) return;
  var vals = sh.getRange(2, 1, m - 1, c.n).getValues();
  var s = sozlukOku_(['Farsça', 'Tür']);
  var durum = vals.map(function (r) { return [String(r[c['Durum']] == null ? '' : r[c['Durum']])]; });
  var geri = 0, kalan = 0, yarim = false;
  var kaydet = function () { sh.getRange(2, c['Durum'] + 1, durum.length, 1).setValues(durum); };
  for (var i = 0; i < vals.length; i++) {
    var d = durum[i][0];
    if (d.indexOf('Aktarıldı') !== 0 || d.indexOf('geri alınmadı') >= 0) continue;
    if (Date.now() - bas > ANLAM_SURE) { yarim = true; break; }
    var x = turSatiri_(vals[i], c);
    var kayit = d.match(/Sözlük satır (\d+)/);
    var j = turBul_(s, x.fa, x.yeni, kayit ? Number(kayit[1]) - 2 : -1, true);
    if (j < 0) { durum[i] = [d + ' · geri alınmadı: madde sonradan değişmiş']; kalan++; continue; }
    s.kullanilan[j] = true;
    sozlukHucre_(s, 'Tür', j, x.eski);
    durum[i] = ['Geri alındı'];
    geri++;
    if (geri % 100 === 0) { kaydet(); SpreadsheetApp.flush(); }
  }
  kaydet();
  SpreadsheetApp.flush();
  var msg = geri + ' tür değişikliği geri alındı.' +
    (kalan ? ' ' + kalan + ' tanesi sonradan değiştirildiği için yerinde bırakıldı (Durum sütununa bakın).' : '');
  if (yarim) msg += '\n\nSüre sınırına gelmeden durdum. Kalanlar için komutu bir kez daha çalıştırın.';
  ui.alert('Tür değişiklikleri', msg, ui.ButtonSet.OK);
}
