(function () {
  'use strict';
  var MODE = window.SITE_MODE || 'site';
  var $ = function (s) { return document.querySelector(s); };
  var esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  var reEsc = function (s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); };
  var fmt = function (n) { return n.toLocaleString('tr-TR'); };

  /* ---------- metin normalleştirme (build.py ile aynı kurallar) ---------- */
  var INVIS = /[‎‏‪-‮⁦-⁩﻿­]/g;
  var HARAKAT = /[ً-ٰٟۖ-ۭـ]/g;
  function faBase(s) {
    return String(s || '').replace(INVIS, '').replace(/[يى]/g, 'ی').replace(/ك/g, 'ک')
      .replace(HARAKAT, '').replace(/[أإٱآ]/g, 'ا').replace(/ؤ/g, 'و').replace(/[ۀة]/g, 'ه').replace(/ئ/g, 'ی').replace(/ء/g, '');
  }
  function faKey(s) { return faBase(s).replace(/[‌\s\-–—_\/.,،؛:!?؟«»"'()\[\]]+/g, ''); }
  function faWords(s) {
    return faBase(s).replace(/‌/g, ' ').split(/[\s\-–—\/.,،؛:!?؟«»"'()\[\]0-9۰-۹]+/).map(faKey).filter(Boolean);
  }
  var FOLD = { 'â': 'a', 'î': 'i', 'û': 'u', 'ı': 'i', 'ş': 's', 'ç': 'c', 'ğ': 'g', 'ö': 'o', 'ü': 'u', 'é': 'e', 'ê': 'e', 'ô': 'o', 'á': 'a', 'í': 'i', 'ú': 'u', 'ā': 'a', 'ī': 'i', 'ū': 'u' };
  function trKey(s) {
    s = String(s || '').replace(INVIS, '').replace(/I/g, 'ı').replace(/İ/g, 'i').toLowerCase();
    s = s.replace(/[âîûışçğöüéêôáíúāīū]/g, function (c) { return FOLD[c]; });
    s = s.normalize('NFKD').replace(/[̀-ͯ]/g, '');
    return s.replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim();
  }
  var AR = /[؀-ۿݐ-ݿﭐ-﷿ﹰ-﻿]/g, LA = /[A-Za-zÀ-ɏ]/g;
  function isFa(s) { var a = (s.match(AR) || []).length, l = (s.match(LA) || []).length; return a > 0 && a >= l; }

  /* ---------- veri ---------- */
  var S = null, E = [], BYKEY = {}, TURLER = [], GROUPS = [];
  var LETTERS = 'آابپتثجچحخدذرزژسشصضطظعغفقکگلمنوهی'.split('');
  function firstLetter(s) {
    s = String(s || '').replace(INVIS, '').replace(HARAKAT, '').replace(/[يى]/g, 'ی').replace(/ك/g, 'ک')
      .replace(/[أإٱ]/g, 'ا').replace(/ؤ/g, 'و').replace(/[ۀة]/g, 'ه').replace(/ئ/g, 'ی');
    for (var i = 0; i < s.length; i++) if (LETTERS.indexOf(s.charAt(i)) >= 0) return s.charAt(i);
    return '';
  }
  /* kelimelere ayırma: boşluk ve noktalama ayırır; yarım boşluk (ZWNJ) kelimenin parçasıdır */
  var FA_SEP = /[\s\-–—_\/.,،؛:!?؟«»"'()\[\]]+/;
  function faTokens(s) { return faBase(s).split(FA_SEP).map(faKey).filter(Boolean); }
  function faVariants(s) { return String(s || '').split(/\s*[\/،,]\s*/).map(faKey).filter(Boolean); }
  /* aranan anahtar, kelime sınırlarına oturan ardışık kelimelerin birleşimine eşit mi? (آتش‌بس = آتش بس) */
  function runAt(tokens, key) {
    for (var i = 0; i < tokens.length; i++) {
      var acc = '';
      for (var k = i; k < tokens.length; k++) {
        acc += tokens[k];
        if (acc === key) return i;
        if (acc.length >= key.length || key.indexOf(acc) !== 0) break;
      }
    }
    return -1;
  }
  function seqAt(arr, sub) {
    outer: for (var i = 0; i + sub.length <= arr.length; i++) {
      for (var k = 0; k < sub.length; k++) if (arr[i + k] !== sub[k]) continue outer;
      return i;
    }
    return -1;
  }
  var GROUP_DEF = [
    { id: 'kelimeler', name: 'Kelimeler', names: ['Kelime'] },
    { id: 'kalip', name: 'Kalıp ifadeler', names: ['Kalıp ifade'] },
    { id: 'deyim', name: 'Deyimler ve atasözleri', names: ['Deyim / ifade', 'Deyim / atasözü', 'İkileme', 'Argo', 'Günlük konuşma'] },
    { id: 'edat', name: 'Edatlar ve bağlaçlar', names: ['Edat / bağlaç'] },
    { id: 'ozel', name: 'Özel isimler', names: ['Özel isim: kişi', 'Özel isim: yer', 'Özel isim: kurum', 'Özel isim: gün / olay'] }
  ];

  function prep(j) {
    S = j; TURLER = j.turler;
    E = j.e.map(function (r, i) {
      var e = { i: i, f: r[0], o: r[1], a: r[2], x: r[3], s: r[4], z: r[5], n: r[6], t: r[7], e: r[8], d: r[9], u: r[10], v: r[11] || null };
      e.fk = faKey(e.f);
      e.fl = firstLetter(e.f);
      e.ft = faTokens(e.f);
      e.fv = faVariants(e.f);
      e.ov = String(e.o || '').split(/\s*[\/,;]\s*/).map(function (x) { return trKey(x).replace(/\s/g, ''); }).filter(Boolean);
      e.ot = trKey(e.o).split(' ').filter(Boolean);
      e.ap = [];
      e.at = [];
      e.a.forEach(function (m) {
        String(m).split(/\s*[,;]\s*|\s+veya\s+|\s+ya da\s+/).forEach(function (p) { var k = trKey(p); if (k) e.ap.push(k); });
        e.at.push(trKey(m).split(' ').filter(Boolean));
      });
      e.sk = e.s.map(faKey);
      BYKEY[e.fk] = e;
      return e;
    });
    var used = {};
    GROUPS = GROUP_DEF.map(function (g) {
      var t = g.names.map(function (n) { return TURLER.indexOf(n); }).filter(function (x) { return x >= 0; });
      t.forEach(function (x) { used[x] = 1; });
      return { id: g.id, name: g.name, t: t };
    });
    var rest = TURLER.map(function (_, i) { return i; }).filter(function (i) { return !used[i]; });
    if (rest.length) GROUPS.push({ id: 'diger', name: 'Diğer', t: rest });
    GROUPS.forEach(function (g) {
      g.items = E.filter(function (e) { return e.t.some(function (t) { return g.t.indexOf(t) >= 0; }); });
    });
  }

  /* ---------- arama ---------- */
  function search(q) {
    q = (q || '').trim();
    if (!q) return [];
    var out = [];
    if (isFa(q)) {
      var k = faKey(q);
      if (!k) return [];
      E.forEach(function (e) {
        var sc = 0, at;
        if (e.fk === k || e.fv.indexOf(k) >= 0) sc = 100;              // başlığın kendisi
        else if ((at = runAt(e.ft, k)) === 0) sc = 80;                 // başlık bu kelimeyle başlıyor
        else if (at > 0) sc = 60;                                      // başlıkta ayrı kelime olarak geçiyor
        else if (e.sk.indexOf(k) >= 0) sc = 50;                        // eş anlamlısı
        if (sc) out.push([sc, e]);
      });
    } else {
      var t = trKey(q), tt = t.split(' ').filter(Boolean), tn = tt.join('');
      if (!tn) return [];
      E.forEach(function (e) {
        var sc = 0;
        if (e.ov.indexOf(tn) >= 0) sc = 95;                            // okunuşun kendisi
        else if (e.ap.indexOf(t) >= 0) sc = 90;                        // anlamlardan biri tam olarak bu
        else {
          for (var i = 0; i < e.at.length; i++) {
            var at = seqAt(e.at[i], tt);
            if (at === 0) { sc = 70; break; }                          // anlam bu kelimeyle başlıyor
            if (at > 0) sc = Math.max(sc, 55);                         // anlamda ayrı kelime olarak geçiyor
          }
          if (!sc && seqAt(e.ot, tt) >= 0) sc = 65;                    // okunuşta ayrı kelime olarak geçiyor
        }
        if (sc) out.push([sc, e]);
      });
    }
    out.sort(function (a, b) { return b[0] - a[0] || a[1].i - b[1].i; });   // eşit puanda alfabe sırası
    return out.map(function (x) { return x[1]; });
  }

  /* ---------- fiil çekimi (fiil.py ile aynı kurallar) ---------- */
  var KISI = ['من', 'تو', 'او', 'ما', 'شما', 'آنها'];
  var EK = ['م', 'ی', 'د', 'یم', 'ید', 'ند'], EKG = ['م', 'ی', '', 'یم', 'ید', 'ند'];
  var NAKLI = ['\u200cام', '\u200cای', ' است', '\u200cایم', '\u200cاید', '\u200cاند'];
  var HAST = ['هستم', 'هستی', 'است', 'هستیم', 'هستید', 'هستند'];
  var BASH = ['باشم', 'باشی', 'باشد', 'باشیم', 'باشید', 'باشند'];
  var KHAH = ['خواهم', 'خواهی', 'خواهد', 'خواهیم', 'خواهید', 'خواهند'];
  var BE_ALMAYAN = { 'کردن': 1, 'شدن': 1, 'نمودن': 1, 'گردیدن': 1 };
  function be(k) {
    if (k.charAt(0) === 'آ') return 'بیا' + k.slice(1);
    if (k.slice(0, 2) === 'ای') return 'ب' + k;
    if (k.charAt(0) === 'ا') return 'بی' + k.slice(1);
    return 'ب' + k;
  }
  function na(k) {
    if (k.charAt(0) === 'آ') return 'نیا' + k.slice(1);
    if (k.slice(0, 2) === 'ای') return 'ن' + k;
    if (k.charAt(0) === 'ا') return 'نی' + k.slice(1);
    return 'ن' + k;
  }
  var NIST = ['نیستم', 'نیستی', 'نیست', 'نیستیم', 'نیستید', 'نیستند'];
  function cekimOlumsuz(w, on, p, pg, kt, sade) {
    var map = function (arr, fn) { return arr.map(fn); };
    if (sade === 'بودن' && !on) return [[
      ['Geniş / şimdiki zaman', map(NIST, w)],
      ['Geçmiş zaman', map(EKG, function (e) { return w('نبود' + e); })],
      ['Duyulan geçmiş (-miş)', map(NAKLI, function (e) { return w('نبوده' + e); })],
      ['Dilek kipi', map(BASH, function (x) { return w('ن' + x); })],
      ['Gelecek zaman', map(KHAH, function (k) { return w('ن' + k + ' بود'); })]], [w('نباش'), w('نباشید')]];
    if (sade === 'داشتن' && !on) return [[
      ['Geniş / şimdiki zaman', map(EK, function (e) { return w('ندار' + e); })],
      ['Geçmiş zaman', map(EKG, function (e) { return w('نداشت' + e); })],
      ['Duyulan geçmiş (-miş)', map(NAKLI, function (e) { return w('نداشته' + e); })],
      ['Dilek kipi', map(BASH, function (x) { return w('نداشته ' + x); })],
      ['Gelecek zaman', map(KHAH, function (k) { return w('ن' + k + ' داشت'); })]], [w('نداشته باش'), w('نداشته باشید')]];
    var nmi = on + 'نمی\u200c';
    return [[
      ['Geniş / şimdiki zaman', map(EK, function (e) { return w(nmi + pg + e); })],
      ['Geçmiş zaman', map(EKG, function (e) { return w(on + na(kt) + e); })],
      ['Sürekli geçmiş', map(EKG, function (e) { return w(nmi + kt + e); })],
      ['Duyulan geçmiş (-miş)', map(NAKLI, function (e) { return w(on + na(kt) + 'ه' + e); })],
      ['Dilek kipi', map(EK, function (e) { return w(on + na(pg) + e); })],
      ['Gelecek zaman', map(KHAH, function (k) { return w((on ? on + ' ' : '') + 'ن' + k + ' ' + kt); })]],
      [w(on + na(p)), w(on + na(pg) + 'ید')]];
  }
  function cekim(v) {
    var nom = v[0], inf = v[1], p = v[2], pg = v[3], on = v[4];
    var t = inf.slice(0, -1), kt = on ? t.slice(on.length) : t, sade = on ? inf.slice(on.length) : inf;
    var bil = !!on || (!!nom && !!BE_ALMAYAN[sade]);
    var w = function (x) { return ((nom ? nom + ' ' : '') + x).trim(); };
    var map = function (arr, fn) { return arr.map(fn); };
    if (v[5]) return cekimOlumsuz(w, on, p, pg, kt, sade);
    if (sade === 'بودن' && !on) return [[
      ['Geniş / şimdiki zaman', map(HAST, w)],
      ['Geçmiş zaman', map(EKG, function (e) { return w('بود' + e); })],
      ['Duyulan geçmiş (-miş)', map(NAKLI, function (e) { return w('بوده' + e); })],
      ['Dilek kipi', map(BASH, w)],
      ['Gelecek zaman', map(KHAH, function (k) { return w(k + ' بود'); })]], [w('باش'), w('باشید')]];
    if (sade === 'داشتن' && !on) return [[
      ['Geniş / şimdiki zaman', map(EK, function (e) { return w('دار' + e); })],
      ['Geçmiş zaman', map(EKG, function (e) { return w('داشت' + e); })],
      ['Duyulan geçmiş (-miş)', map(NAKLI, function (e) { return w('داشته' + e); })],
      ['Dilek kipi', map(BASH, function (x) { return w('داشته ' + x); })],
      ['Gelecek zaman', map(KHAH, function (k) { return w(k + ' داشت'); })]], [w('داشته باش'), w('داشته باشید')]];
    var mi = on + 'می\u200c';
    return [[
      ['Geniş / şimdiki zaman', map(EK, function (e) { return w(mi + pg + e); })],
      ['Geçmiş zaman', map(EKG, function (e) { return w(t + e); })],
      ['Sürekli geçmiş', map(EKG, function (e) { return w(mi + kt + e); })],
      ['Duyulan geçmiş (-miş)', map(NAKLI, function (e) { return w(t + 'ه' + e); })],
      ['Dilek kipi', map(EK, function (e) { return w((bil ? on + pg : be(pg)) + e); })],
      ['Gelecek zaman', map(KHAH, function (k) { return w((on ? on + ' ' : '') + k + ' ' + kt); })]],
      [w(bil ? on + p : be(p)), w((bil ? on + pg : be(pg)) + 'ید')]];
  }
  function conjHTML(v) {
    if (!v) return '';
    var c = cekim(v), lead;
    if (v[5]) lead = (v[0] ? '<b lang="fa">' + esc(v[0]) + '</b> + <b lang="fa">' + esc(v[5]) + '</b> olumsuz birleşik fiili' : '<b lang="fa">' + esc(v[5]) + '</b> olumsuz fiili') +
      ' (<b lang="fa">' + esc(v[1]) + '</b> fiilinden)';
    else lead = v[0] ? '<b lang="fa">' + esc(v[0]) + '</b> + <b lang="fa">' + esc(v[1]) + '</b> birleşik fiili' : '<b lang="fa">' + esc(v[1]) + '</b> fiili';
    var box = function (name, forms, who) {
      return '<div class="tense"><h3>' + esc(name) + '</h3><ul lang="fa" dir="rtl">' + forms.map(function (x, i) {
        return '<li><span class="pr">' + (who || KISI)[i] + '</span>' + esc(x) + '</li>';
      }).join('') + '</ul></div>';
    };
    return '<section class="block conj"><h2>Fiil çekimi</h2><p class="stems">' + lead + ' · geçmiş zaman kökü <b lang="fa">' + esc(v[1].slice(0, -1)) +
      '</b> · şimdiki zaman kökü <b lang="fa">' + esc(v[4] + v[2]) + '</b></p><div class="tenses">' +
      c[0].map(function (r) { return box(r[0], r[1]); }).join('') + box('Emir', c[1], ['تو', 'شما']) +
      '</div><p class="note small">Tablo, fiilin köklerinden kurallarla otomatik oluşturulmuştur.</p></section>';
  }

  /* ---------- çekimli fiilden mastara ---------- */
  var P2I = null, T2I = null;
  var ONEK = ['', 'بر', 'در', 'باز', 'فرو', 'فرا', 'وا', 'ور'];
  var VEK = ['هایم', 'هاید', 'هاند', 'هام', 'های', 'یم', 'ید', 'ند', 'م', 'ی', 'د', 'ه', ''];
  var VEK_GECMIS = { 'هایم': 1, 'هاید': 1, 'هاند': 1, 'هام': 1, 'های': 1, 'ه': 1 };
  function buildVK() {
    P2I = {}; T2I = {};
    var add = function (m, k, v) { if (!k) return; (m[k] = m[k] || []); if (m[k].indexOf(v) < 0) m[k].push(v); };
    (S.vk || []).forEach(function (r) {
      add(P2I, faKey(r[1] + r[2]), r[0]); add(P2I, faKey(r[1] + r[3]), r[0]); add(T2I, faKey(r[0].slice(0, -1)), r[0]);
    });
  }
  function lemmas(tok) {
    if (!P2I) buildVK();
    var k = faKey(tok), out = [];
    if (k.length < 2) return out;
    ONEK.forEach(function (on) {
      if (k.indexOf(on) !== 0) return;
      var r1 = k.slice(on.length);
      ['', 'می', 'نمی', 'ب', 'ن'].forEach(function (pre) {
        if (r1.indexOf(pre) !== 0) return;
        var r0 = r1.slice(pre.length), vars = [r0];
        if ((pre === 'ب' || pre === 'ن') && r0.slice(0, 2) === 'یا') vars.push('ا' + r0.slice(2));   // بیا… / نیا… ← آ…
        if ((pre === 'ب' || pre === 'ن') && r0.charAt(0) === 'ی') vars.push('ا' + r0.slice(1));      // بیفت… ← افت…
        vars.forEach(function (r2) {
          VEK.forEach(function (end) {
            if (r2.length <= end.length || r2.slice(r2.length - end.length) !== end) return;
            var st = on + r2.slice(0, r2.length - end.length);
            if (pre !== 'ن' && !VEK_GECMIS[end]) (P2I[st] || []).forEach(function (x) { if (out.indexOf(x) < 0) out.push(x); });
            if (pre !== 'ب') (T2I[st] || []).forEach(function (x) { if (out.indexOf(x) < 0) out.push(x); });
          });
        });
      });
    });
    return out;
  }
  /* çekimli bir fiil içeren sorguyu mastarlı biçime çevirir: "تقدیر می‌کنم" → "تقدیر کردن" */
  function lemmaQuery(q) {
    if (!T2I) buildVK();
    var s = faBase(q).replace(/(^|\s)(ن?می)\s+/g, '$1$2\u200c');
    var toks = s.split(/\s+/).filter(Boolean), outs = [];
    var push = function (x) { if (outs.indexOf(x) < 0) outs.push(x); };
    for (var i = 0; i < toks.length - 1; i++) {              // gelecek zaman: خواهم رفت → رفتن
      if (KHAH.indexOf(toks[i]) >= 0) (T2I[faKey(toks[i + 1])] || []).forEach(function (inf) {
        push(toks.slice(0, i).concat([inf], toks.slice(i + 2)).join(' '));
      });
    }
    for (var k = toks.length - 1; k >= 0; k--) {
      lemmas(toks[k]).forEach(function (inf) { push(toks.slice(0, k).concat([inf], toks.slice(k + 1)).join(' ')); });
    }
    return outs;
  }

  /* ---------- "Bunu mu demek istediniz?" ---------- */
  function ed1(a, b) {
    if (a === b) return true;
    var la = a.length, lb = b.length;
    if (Math.abs(la - lb) > 1) return false;
    var i = 0, j = 0, diff = 0;
    while (i < la && j < lb) {
      if (a[i] === b[j]) { i++; j++; continue; }
      if (++diff > 1) return false;
      if (la > lb) i++; else if (lb > la) j++; else { i++; j++; }
    }
    return diff + (la - i) + (lb - j) <= 1;
  }
  var TRTOK = null;
  function didYouMean(q) {
    var out = [];
    var push = function (x) { if (x && out.indexOf(x) < 0 && out.length < 6) out.push(x); };
    if (isFa(q)) {
      var toks = faBase(q).split(/\s+/).filter(Boolean), last = toks[toks.length - 1] || '', head = toks.slice(0, -1).join(' ');
      var lk = faKey(last);
      ['هایی', 'های', 'ها', 'ترین', 'تر', 'ای', 'ان', 'ات', 'مان', 'تان', 'شان', 'ی', 'م', 'ت', 'ش', 'را'].forEach(function (suf) {
        if (lk.length > suf.length + 1 && lk.slice(-suf.length) === suf) {
          var c = ((head ? head + ' ' : '') + lk.slice(0, -suf.length)).trim();
          if (search(c).length) push(c);
        }
      });
      var k = faKey(q);
      if (k.length >= 4) E.forEach(function (e) { if (out.length < 6 && e.fk !== k && Math.abs(e.fk.length - k.length) <= 1 && ed1(e.fk, k)) push(e.f); });
    } else {
      var t = trKey(q);
      if (!TRTOK) {
        TRTOK = {};
        E.forEach(function (e) { e.at.forEach(function (ts) { ts.forEach(function (x) { if (x.length >= 2) TRTOK[x] = 1; }); }); e.ot.forEach(function (x) { if (x.length >= 2) TRTOK[x] = 1; }); });
      }
      var words = t.split(' '), lw = words[words.length - 1], pre = words.slice(0, -1).join(' ');
      var EKLER = /^(l[ae]r)?([iu]m|[iu]n|[iu]miz|[iu]niz|s?[iu]|m|n)?(n?d[ae]n|n?t[ae]n|n?d[ae]|n?t[ae]|y?[ae]|n[ae]|n?[iu]n|y?[iu]|y?l[ae]|ki)?$/;
      var pref = Object.keys(TRTOK).filter(function (x) { return lw.length > x.length && lw.indexOf(x) === 0 && x.length >= 2 && EKLER.test(lw.slice(x.length)); })
        .sort(function (a, b) { return b.length - a.length; });
      pref.slice(0, 3).forEach(function (x) { var c = (pre ? pre + ' ' : '') + x; if (search(c).length) push(c); });
      if (lw.length >= 5) Object.keys(TRTOK).forEach(function (x) { if (out.length < 6 && x !== lw && Math.abs(x.length - lw.length) <= 1 && ed1(x, lw)) { var c = (pre ? pre + ' ' : '') + x; if (search(c).length) push(c); } });
    }
    return out;
  }

  /* ---------- yazarken öneriler: bu harflerle başlayan maddeler ---------- */
  function completions(q, n) {
    q = (q || '').trim();
    var out = [];
    if (!q) return out;
    if (isFa(q)) {
      var k = faKey(q);
      E.forEach(function (e) { if (e.fk.length > k.length && e.fk.indexOf(k) === 0) out.push([e.fk.length, e]); });
    } else {
      var t = trKey(q), tn = t.replace(/\s/g, '');
      if (tn.length < 2) return [];
      E.forEach(function (e) {
        var best = 0;
        e.ov.forEach(function (o) { if (o.length > tn.length && o.indexOf(tn) === 0) best = best || o.length; });
        e.ap.forEach(function (a) { if (a.length > t.length && a.indexOf(t) === 0) best = best ? Math.min(best, a.length) : a.length; });
        if (best) out.push([best, e]);
      });
    }
    out.sort(function (a, b) { return a[0] - b[0] || a[1].i - b[1].i; });
    return out.slice(0, n || 8).map(function (x) { return x[1]; });
  }

  /* ---------- benzer maddeler (build.py related_index ile aynı) ---------- */
  var STOPK = null, HAFIFK = null, TOKIDX = null;
  function related(e, limit) {
    if (!TOKIDX) {
      STOPK = {}; HAFIFK = {}; TOKIDX = {};
      'در به از با را و که این آن بر تا برای یک هر می هم نیز یا چه کسی چیزی خود'.split(' ').forEach(function (w) { STOPK[faKey(w)] = 1; });
      'کردن شدن دادن زدن داشتن گرفتن کشیدن آوردن آمدن رفتن بودن افتادن خوردن گذاشتن بردن یافتن انداختن رسیدن نهادن گفتن ساختن گشتن ماندن بستن نمودن'.split(' ').forEach(function (w) { HAFIFK[faKey(w)] = 1; });
      E.forEach(function (x) { var seen = {}; x.ft.forEach(function (w) { if (seen[w]) return; seen[w] = 1; (TOKIDX[w] = TOKIDX[w] || []).push(x); }); });
    }
    var head = faTokens(String(e.f).replace(/\s+[-–—]\s+.*$|\s*\(.*$|\s*[\/،,].*$/, '')).filter(function (w) { return !STOPK[w] && w.length >= 2; });
    var key = head.filter(function (w) { return !HAFIFK[w]; })[0] || head[0];
    if (!key) return [];
    return (TOKIDX[key] || []).filter(function (x) { return x !== e; })
      .sort(function (a, b) { return a.ft.length - b.ft.length || a.i - b.i; }).slice(0, limit || 12);
  }
  function formLink(word) {
    var u = (S && S.form) || '';
    if (!u) return '';
    return u.indexOf('KELIME') >= 0 ? u.replace('KELIME', encodeURIComponent(word)) : u;
  }

  /* ---------- parçalar ---------- */
  function entryHref(e) { return MODE === 'preview' ? '#k-' + e.i : 'k/' + encodeURIComponent(e.u) + '/'; }
  function trunc(s, n) { return s.length > n ? s.slice(0, n - 1) + '…' : s; }
  function turChip(e) {
    var names = e.t.map(function (t) { return TURLER[t]; }).filter(function (n) { return n !== 'Kelime'; });
    return names.length ? '<span class="chip small">' + esc(names[0]) + '</span>' : '';
  }
  function rowHTML(e) {
    return '<li><a class="row" href="' + entryHref(e) + '"><div class="row-fa" lang="fa" dir="rtl">' + esc(e.f) +
      '</div><div class="row-tr">' + turChip(e) + (e.o ? '<span class="translit">' + esc(e.o) + '</span>' : '') +
      '<span class="mean">' + esc(trunc(e.a.join(' · '), 170)) + '</span></div></a></li>';
  }
  function listWithMore(items, step, emptyMsg) {
    var id = 'L' + Math.random().toString(36).slice(2, 8);
    if (!items.length) return '<div class="empty">' + emptyMsg + '</div>';
    setTimeout(function () {
      var ul = document.getElementById(id), btn = document.getElementById(id + 'm'), shown = 0;
      if (!ul) return;
      function more() {
        ul.insertAdjacentHTML('beforeend', items.slice(shown, shown + step).map(rowHTML).join(''));
        shown += step;
        if (shown >= items.length) btn.hidden = true; else btn.textContent = 'Daha fazla göster (' + fmt(items.length - shown) + ' madde daha)';
      }
      btn.addEventListener('click', more); more();
    });
    return '<ul class="list" id="' + id + '"></ul><button class="more" id="' + id + 'm" type="button">Daha fazla göster</button>';
  }
  function setHome(on) {
    document.body.classList.toggle('is-home', on);
    $('#hero').hidden = !on;
  }
  function view(html) { $('#view').innerHTML = html; }

  /* ---------- görünümler ---------- */
  var query = '';
  function showHome() {
    setHome(true);
    document.title = 'Farsça–Türkçe Sözlük';
    if ($('#q').value.trim() !== query) $('#q').value = query;
    if (query) return showResults(query);
    var kel = (GROUPS[0] && GROUPS[0].items) || E;
    var pool = kel.filter(function (e) { return e.o && e.f.length < 18 && e.a.length >= 2; });
    var day = new Date().toISOString().slice(0, 10), h = 0;
    for (var c = 0; c < day.length; c++) h = (h * 31 + day.charCodeAt(c)) >>> 0;
    var w = pool[h % pool.length] || E[0];
    var recent = E.filter(function (e) { return e.d; }).sort(function (a, b) { return a.d < b.d ? 1 : a.d > b.d ? -1 : 0; }).slice(0, 8);
    var tiles = GROUPS.map(function (g) {
      return '<a class="tile" href="#bolum-' + g.id + '"><b>' + fmt(g.items.length) + '</b><span>' + esc(g.name) + '</span></a>';
    }).join('');
    var letters = LETTERS.map(function (l, i) { return '<a href="#harf-' + i + '" lang="fa">' + l + '</a>'; }).join('');
    view(
      '<div class="grid2"><div>' +
      '<h2 class="sec">Bölümler</h2><div class="tiles">' + tiles + '</div>' +
      '<h2 class="sec" style="margin-top:28px">Harf harf</h2><nav class="letters" aria-label="Farsça harfler">' + letters + '</nav>' +
      '</div><div>' +
      '<h2 class="sec">Günün kelimesi</h2><a class="wotd" href="' + entryHref(w) + '" style="color:inherit;text-decoration:none">' +
      '<div class="hw" lang="fa" dir="rtl">' + esc(w.f) + '</div>' + (w.o ? '<p class="translit">' + esc(w.o) + '</p>' : '') +
      '<ol>' + w.a.slice(0, 4).map(function (a) { return '<li>' + esc(a) + '</li>'; }).join('') + '</ol></a>' +
      '<h2 class="sec" style="margin-top:28px">Son eklenenler</h2><ul class="list stack">' + recent.map(rowHTML).join('') + '</ul>' +
      '</div></div>'
    );
  }

  function showResults(q) {
    var res = search(q), extra = '';
    var comp = completions(q, 8);
    var compHTML = comp.length ? '<div class="sugg"><span class="sugg-lbl">Bununla başlayanlar:</span>' + comp.map(function (e) {
      return '<a class="sugg-item" href="' + entryHref(e) + '"><span lang="fa" dir="rtl">' + esc(e.f) + '</span><small>' + esc(trunc(e.a[0] || '', 40)) + '</small></a>';
    }).join('') + '</div>' : '';
    if (!res.length && isFa(q)) {
      var lq = lemmaQuery(q), shown = null;
      for (var i = 0; i < lq.length; i++) { var r2 = search(lq[i]); if (r2.length) { res = r2; shown = lq[i]; break; } }
      if (shown) extra = '<p class="didyou">“' + esc(q) + '” çekimli bir fiil gibi görünüyor. Mastar hâli <a href="#" data-q="' + esc(shown) + '" lang="fa">' + esc(shown) + '</a> için sonuçlar gösteriliyor:</p>';
    }
    var hint = isFa(q) ? 'Farsça başlıklarda tam kelime olarak' : 'Türkçe anlamlarda ve okunuşlarda tam kelime olarak';
    if (!res.length) {
      var dym = didYouMean(q), fl = formLink(q);
      view(compHTML + '<p class="count">“' + esc(q) + '” için ' + hint + ' 0 sonuç</p>' +
        (dym.length ? '<div class="didyou"><span>Bunu mu demek istediniz?</span> ' + dym.map(function (x) {
          return '<button class="chip" type="button" data-q="' + esc(x) + '"' + (isFa(x) ? ' lang="fa"' : '') + '>' + esc(x) + '</button>';
        }).join(' ') + '</div>' : '') +
        '<div class="empty">Bu kelimeyle tam eşleşen madde yok. Arama yalnızca tam kelimeleri bulur: kelimenin sözlükteki yalın hâlini deneyin (fiillerde mastar: کردن، رفتن; Türkçede ek almamış hâli: ev, evden değil). Farsça kelimeleri Arapça klavyeyle (ي ، ك) yazsanız da bulunur.' +
        (fl ? '<p class="feedback"><a class="fb-btn" href="' + esc(fl) + '" target="_blank" rel="noopener">Bu kelimeyi sözlüğe önerin</a></p>' : '') + '</div>');
      return;
    }
    view(compHTML + extra + '<p class="count">“' + esc(shown || q) + '” için ' + hint + ' ' + fmt(res.length) + ' sonuç</p>' +
      listWithMore(res, 60, ''));
  }

  function highlightFa(text, f) {
    var first = f.split(/[\s\-–]+/)[0];
    var cands = [f, f.replace(/ (کردن|شدن|دادن|زدن|گرفتن|داشتن|آمدن|نمودن|گشتن|بودن|یافتن|کشیدن|افتادن)$/, ''), first.length >= 3 ? first : ''];
    var t = esc(text);
    for (var i = 0; i < cands.length; i++) {
      var c = esc(cands[i]);
      if (c.length >= 2 && t.indexOf(c) >= 0) return t.split(c).join('<mark>' + c + '</mark>');
    }
    return t;
  }

  function showEntry(i) {
    var e = E[i];
    if (!e) return showHome();
    setHome(false);
    document.title = e.f + ' — Türkçe anlamı | Farsça–Türkçe Sözlük';
    var chips = e.t.map(function (t) { return '<span class="chip">' + esc(TURLER[t]) + '</span>'; }).join('') +
      e.e.map(function (x) { return '<span class="chip ghost" lang="fa">' + esc(x) + '</span>'; }).join('');
    var rel = '';
    [['s', 'Eş anlamlılar'], ['z', 'Zıt anlamlılar']].forEach(function (p) {
      if (!e[p[0]].length) return;
      rel += '<div class="rel"><h3>' + p[1] + '</h3><div class="terms">' + e[p[0]].map(function (v) {
        var tgt = BYKEY[faKey(v)];
        return tgt ? '<a class="term" lang="fa" href="' + entryHref(tgt) + '">' + esc(v) + '</a>'
          : '<a class="term" lang="fa" href="#" data-q="' + esc(v) + '">' + esc(v) + '</a>';
      }).join('') + '</div></div>';
    });
    var exs = e.x.length ? '<section class="block"><h2>Örnek cümleler</h2><ol class="examples">' + e.x.map(function (x) {
      return '<li>' + (x[0] ? '<p class="fa-s" lang="fa" dir="rtl">' + highlightFa(x[0], e.f) + '</p>' : '') +
        (x[1] ? '<p class="tr-s">' + esc(x[1]) + '</p>' : '') + '</li>';
    }).join('') + '</ol></section>' : '';
    view('<a class="back" href="#" id="back">← Geri</a><article class="entry">' +
      '<div class="entry-head"><h1 class="hw" lang="fa" dir="rtl">' + esc(e.f) + '</h1>' +
      (e.o ? '<p class="translit">' + esc(e.o) + '</p>' : '') + '<div class="chips">' + chips + '</div></div>' +
      '<section class="block"><h2>Anlamları</h2><ol class="means">' + e.a.map(function (a) { return '<li>' + esc(a) + '</li>'; }).join('') + '</ol>' +
      (e.n ? '<p class="note">' + esc(e.n) + '</p>' : '') + '</section>' + rel + exs + conjHTML(e.v) + relatedHTML(e) + feedbackHTML(e.f) +
      '</article>');
    $('#back').addEventListener('click', function (ev) { ev.preventDefault(); if (history.length > 1) history.back(); else location.hash = ''; });
  }

  function relatedHTML(e) {
    var r = related(e, 12);
    if (!r.length) return '';
    return '<section class="block"><h2>Benzer maddeler</h2><div class="terms">' + r.map(function (x) {
      return '<a class="term" lang="fa" dir="rtl" href="' + entryHref(x) + '">' + esc(x.f) + '</a>';
    }).join('') + '</div></section>';
  }
  function feedbackHTML(word) {
    var u = formLink(word);
    return u ? '<p class="feedback"><a class="fb-btn" href="' + esc(u) + '" target="_blank" rel="noopener">Hata bildir / öneri gönder</a><span class="muted"> Bu maddede bir yanlış ya da eksik gördüyseniz yazın.</span></p>' : '';
  }

  function showSection(id, sub) {
    var g = GROUPS.filter(function (x) { return x.id === id; })[0];
    if (!g) return showHome();
    setHome(false);
    document.title = g.name + ' | Farsça–Türkçe Sözlük';
    var subs = g.t.length > 1 ? '<div class="filters">' + ['<button class="chip" type="button" data-sub="" aria-pressed="true">Tümü</button>']
      .concat(g.t.map(function (t) {
        var n = g.items.filter(function (e) { return e.t.indexOf(t) >= 0; }).length;
        return '<button class="chip" type="button" data-sub="' + t + '" aria-pressed="false">' + esc(TURLER[t].replace('Özel isim: ', '')) + ' · ' + fmt(n) + '</button>';
      })).join('') + '</div>' : '';
    view('<div class="pagehead"><h1>' + esc(g.name) + '</h1><p class="muted">' + fmt(g.items.length) + ' madde, Farsça alfabe sırasıyla</p></div>' +
      '<div class="inline-host kb-host"><label class="sr" for="sf">Bu bölümde ara</label><input class="inline-search" id="sf" type="search" placeholder="Bu bölümde ara (Farsça ya da Türkçe)" autocomplete="off" data-klavye dir="auto">' +
      '<button type="button" class="kb-toggle" data-klavye-ac="sf" aria-expanded="false" aria-controls="klavye"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="6" width="19" height="12" rx="2"/><path d="M6 10h1M9 10h1M12 10h1M15 10h1M18 10h0.01M7 14h10"/></svg><span>Farsça klavye</span></button></div>' +
      subs + '<div id="slist"></div>');
    var cur = '';
    function draw() {
      var f = $('#sf').value.trim(), items = g.items;
      if (cur !== '') items = items.filter(function (e) { return e.t.indexOf(+cur) >= 0; });
      if (f) {
        var ids = {}; search(f).forEach(function (e) { ids[e.i] = 1; });
        items = items.filter(function (e) { return ids[e.i]; });
      }
      $('#slist').innerHTML = (f ? '<p class="count">' + fmt(items.length) + ' sonuç</p>' : '') + listWithMore(items, 150, 'Bu bölümde eşleşen madde yok.');
    }
    var tmr; $('#sf').addEventListener('input', function () { clearTimeout(tmr); tmr = setTimeout(draw, 150); });
    Array.prototype.forEach.call(document.querySelectorAll('[data-sub]'), function (b) {
      b.addEventListener('click', function () {
        cur = b.getAttribute('data-sub');
        Array.prototype.forEach.call(document.querySelectorAll('[data-sub]'), function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        draw();
      });
    });
    draw();
  }

  function showLetter(n) {
    var l = LETTERS[n];
    if (!l) return showHome();
    setHome(false);
    var items = E.filter(function (e) { return e.fl === l; });
    document.title = l + ' harfi | Farsça–Türkçe Sözlük';
    var letters = LETTERS.map(function (x, i) { return '<a href="#harf-' + i + '" lang="fa"' + (i === n ? ' aria-current="page"' : '') + '>' + x + '</a>'; }).join('');
    view('<div class="pagehead"><h1><span class="fa-t" lang="fa">' + l + '</span> harfiyle başlayanlar</h1><p class="muted">' + fmt(items.length) + ' madde</p></div>' +
      '<nav class="letters" aria-label="Farsça harfler" style="margin:6px 0 18px">' + letters + '</nav>' + listWithMore(items, 150, 'Bu harfle başlayan madde yok.'));
  }

  /* ---------- yönlendirme ---------- */
  function route() {
    var h = location.hash.slice(1);
    if (/^k-\d+$/.test(h)) return showEntry(+h.slice(2));
    if (h.indexOf('bolum-') === 0) return showSection(h.slice(6));
    if (/^harf-\d+$/.test(h)) return showLetter(+h.slice(5));
    showHome();
  }
  function setQuery(q, goHome) {
    query = q;
    if (MODE === 'site') {
      var u = new URL(location.href);
      if (q) u.searchParams.set('q', q); else u.searchParams.delete('q');
      if (goHome) u.hash = '';
      history.replaceState(null, '', u.pathname + u.search + u.hash);
    }
    if (goHome && location.hash) { location.hash = ''; return; }
    showHome();
  }

  document.addEventListener('click', function (ev) {
    var a = ev.target.closest('[data-q],#brand');
    if (!a) return;
    if (a.id === 'brand') { ev.preventDefault(); $('#q').value = ''; setQuery('', true); window.scrollTo(0, 0); return; }
    ev.preventDefault(); $('#q').value = a.getAttribute('data-q'); setQuery(a.getAttribute('data-q'), true); window.scrollTo(0, 0);
  });

  function init(j) {
    prep(j);
    var nTotal = E.length;
    $('#stats').textContent = fmt(nTotal) + ' madde: kelimeler, okunuşlar, örnek cümleler, kalıp ifadeler, deyimler ve özel isimler.';
    $('#foot').textContent = 'Son güncelleme: ' + S.built + (MODE === 'preview' ? ' · Önizleme' : '') + ' · Veriler Google E-Tablolar\'dan alınır.';
    var tries = ['تقدیر کردن', 'afiyet olsun', 'nüfuz', 'دست', 'Cumhurbaşkanı'].filter(function (q) { return search(q).length; }).slice(0, 4);
    $('#tries').insertAdjacentHTML('beforeend', tries.map(function (q) {
      return '<button class="chip ghost" type="button" data-q="' + esc(q) + '"' + (isFa(q) ? ' lang="fa"' : '') + '>' + esc(q) + '</button>';
    }).join(''));
    var tmr;
    $('#q').addEventListener('input', function () {
      clearTimeout(tmr); var v = this.value;
      tmr = setTimeout(function () { setQuery(v.trim(), false); }, 140);
    });
    $('#bigform').addEventListener('submit', function (ev) { ev.preventDefault(); setQuery($('#q').value.trim(), false); });
    $('#topform').addEventListener('submit', function (ev) {
      ev.preventDefault(); var v = $('#tq').value.trim(); $('#tq').value = ''; $('#q').value = v; setQuery(v, true); window.scrollTo(0, 0);
    });
    if (MODE === 'site') { var p = new URLSearchParams(location.search).get('q'); if (p) { query = p; } }
    window.addEventListener('hashchange', function () { route(); window.scrollTo(0, 0); });
    route();
  }

  fetch('data/sozluk.json').then(function (r) {
    if (!r.ok) throw new Error(r.status);
    return r.json();
  }).then(init).catch(function () {
    view('<div class="empty">Sözlük verisi yüklenemedi. Sayfayı yenileyin; sorun sürerse internet bağlantınızı kontrol edin.</div>');
  });
})();
