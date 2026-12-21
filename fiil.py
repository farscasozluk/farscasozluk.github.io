"""Farsça fiil kökleri ve çekim tablosu.

Kök kaynakları (öncelik sırasıyla):
  1. Maddenin kendi başlığı: "کندن / کن" ya da "سر به آسمان سودن / سا" biçiminde yazılmış mastar / şimdiki zaman kökü
  2. fiil_kokleri.json: "بن مضارع افعال" notundaki mastar–kök listesi
  3. DUZENSIZ: yaygın düzensiz fiillerin standart kök tablosu
  4. Düzenli kurallar: -یدن (پرسیدن → پرس), -اندن / -انیدن (خواندن → خوان), -اردن (گماردن → گمار)
Olumsuz mastarlar (نداشتن، نیاوردن، برنگشتن) olumlu fiilin kökleriyle olumsuz çekilir.
Kökü bu yollarla bilinmeyen fiillere çekim tablosu üretilmez.

Aynı kurallar assets/app.js içinde de var (önizleme için); test_fiil.py ikisinin aynı sonucu verdiğini denetler.
"""
import json
import os
import re

HERE = os.path.dirname(os.path.abspath(__file__))

# mastar: (şimdiki zaman kökü, ünlüyle biten köklerde kişi ekinden önceki biçim)
DUZENSIZ = {
    'کردن': ('کن', ''), 'شدن': ('شو', ''), 'دادن': ('ده', ''), 'زدن': ('زن', ''), 'داشتن': ('دار', ''),
    'گرفتن': ('گیر', ''), 'آوردن': ('آور', ''), 'آمدن': ('آ', 'آی'), 'رفتن': ('رو', ''), 'بودن': ('باش', ''),
    'افتادن': ('افت', ''), 'خوردن': ('خور', ''), 'گذاشتن': ('گذار', ''), 'بردن': ('بر', ''), 'یافتن': ('یاب', ''),
    'انداختن': ('انداز', ''), 'نهادن': ('نه', ''), 'گفتن': ('گو', 'گوی'), 'ساختن': ('ساز', ''), 'گشتن': ('گرد', ''),
    'بستن': ('بند', ''), 'نمودن': ('نما', 'نمای'), 'دیدن': ('بین', ''), 'خواستن': ('خواه', ''), 'دانستن': ('دان', ''),
    'توانستن': ('توان', ''), 'نشستن': ('نشین', ''), 'گذشتن': ('گذر', ''), 'شناختن': ('شناس', ''), 'فروختن': ('فروش', ''),
    'نوشتن': ('نویس', ''), 'پختن': ('پز', ''), 'ریختن': ('ریز', ''), 'شکستن': ('شکن', ''), 'شستن': ('شو', 'شوی'),
    'پرداختن': ('پرداز', ''), 'فرستادن': ('فرست', ''), 'ایستادن': ('ایست', ''), 'کاشتن': ('کار', ''), 'کشتن': ('کش', ''),
    'شنیدن': ('شنو', ''), 'آموختن': ('آموز', ''), 'سوختن': ('سوز', ''), 'دوختن': ('دوز', ''), 'گریختن': ('گریز', ''),
    'آمیختن': ('آمیز', ''), 'آویختن': ('آویز', ''), 'انگیختن': ('انگیز', ''), 'پذیرفتن': ('پذیر', ''), 'خفتن': ('خواب', ''),
    'نگریستن': ('نگر', ''), 'زیستن': ('زی', ''), 'گریستن': ('گری', ''), 'جستن': ('جو', 'جوی'), 'پیوستن': ('پیوند', ''),
    'خاستن': ('خیز', ''), 'کاستن': ('کاه', ''), 'آراستن': ('آرا', 'آرای'), 'افزودن': ('افزا', 'افزای'),
    'فرمودن': ('فرما', 'فرمای'), 'آزمودن': ('آزما', 'آزمای'), 'پیمودن': ('پیما', 'پیمای'), 'گشودن': ('گشا', 'گشای'),
    'ستودن': ('ستا', 'ستای'), 'سرودن': ('سرا', 'سرای'), 'ربودن': ('ربا', 'ربای'), 'آلودن': ('آلا', 'آلای'),
    'فرسودن': ('فرسا', 'فرسای'), 'آسودن': ('آسا', 'آسای'), 'شمردن': ('شمار', ''), 'سپردن': ('سپار', ''),
    'مردن': ('میر', ''), 'آزردن': ('آزار', ''), 'فشردن': ('فشار', ''), 'گستردن': ('گستر', ''), 'کندن': ('کن', ''),
    'افکندن': ('افکن', ''), 'پراکندن': ('پراکن', ''), 'زادن': ('زا', 'زای'), 'بافتن': ('باف', ''), 'تافتن': ('تاب', ''),
    'شتافتن': ('شتاب', ''), 'کوفتن': ('کوب', ''), 'روفتن': ('روب', ''), 'شکافتن': ('شکاف', ''), 'فریفتن': ('فریب', ''),
    'پنداشتن': ('پندار', ''), 'انگاشتن': ('انگار', ''), 'انباشتن': ('انبار', ''), 'گماشتن': ('گمار', ''),
    'نگاشتن': ('نگار', ''), 'گسستن': ('گسل', ''), 'آفریدن': ('آفرین', ''), 'چیدن': ('چین', ''), 'آرمیدن': ('آرام', ''),
    'ماندن': ('مان', ''), 'خواندن': ('خوان', ''), 'باختن': ('باز', ''), 'تاختن': ('تاز', ''), 'نواختن': ('نواز', ''),
}
# -یدن ile bitip kökü kurala uymayanlar (yukarıdaki tabloda olmalı)
YIDEN_ISTISNA = {'دیدن', 'شنیدن', 'آفریدن', 'چیدن', 'آرمیدن', 'گزیدن'}
ONEKLER = ('فرا', 'فرو', 'باز', 'بر', 'در', 'وا', 'ور')
BE_ALMAYAN = {'کردن', 'شدن', 'نمودن', 'گردیدن'}
HAFIF_BOLUM = re.compile(r'\s+[-–—]\s+.*$|\s*\(.*$|\s*[/،,].*$')


def _liste():
    p = os.path.join(HERE, 'fiil_kokleri.json')
    return json.load(open(p, encoding='utf-8')) if os.path.exists(p) else {}


LISTE = _liste()


def kok_tablosu(baslik_ciftleri=None):
    """mastar -> (kök, ek öncesi biçim, kaynak). baslik_ciftleri: maddelerden gelen {mastar: kök}."""
    t = {}
    for inf, (p, pg) in DUZENSIZ.items():
        t[inf] = (p, pg or p, 'tablo')
    for inf, kokler in LISTE.items():
        p = kokler[0]
        # ikinci öğe ya ek öncesi biçimdir (گو → گوی) ya da ikinci bir kök (آوردن: آور، آر); yalnızca ilki kullanılır
        if len(kokler) > 1 and kokler[1] == p + 'ی':
            pg = kokler[1]
        else:
            pg = p + 'ی' if p.endswith(('ا', 'آ')) else p
        t[inf] = (p, pg, 'liste')
    for inf, p in (baslik_ciftleri or {}).items():
        if inf not in t:
            pg = p + 'ی' if p.endswith(('ا', 'آ')) else p
            t[inf] = (p, pg, 'baslik')
    return t


def kok_bul(inf, tablo):
    """Tek kelimelik mastarın kökü: (kök, ek öncesi biçim, önek) ya da None."""
    if inf in tablo:
        p, pg, _ = tablo[inf]
        return p, pg, ''
    for on in ONEKLER:
        if inf.startswith(on) and len(inf) > len(on) + 2:
            kalan = inf[len(on):]
            r = kok_bul(kalan, tablo)
            if r and not r[2]:
                return r[0], r[1], on
    if inf.endswith('انیدن'):
        p = inf[:-3]
        return p, p, ''
    if inf.endswith('اندن'):
        p = inf[:-2]
        return p, p, ''
    if inf.endswith('یدن') and inf not in YIDEN_ISTISNA and len(inf) > 4:
        p = inf[:-3]
        return p, (p + 'ی' if p.endswith(('ا', 'آ')) else p), ''
    if inf.endswith('اردن') and len(inf) > 5:     # گماردن → گمار، سپاردن → سپار
        p = inf[:-2]
        return p, p, ''
    return None


HAREKE = re.compile('[\u064b-\u065f\u0670]')
MASTAR_RE = re.compile(r'[دت]ن$')
EN_COK_KELIME = 10


def olumlu_adaylar(inf):
    """Olumsuz mastardan olası olumlu mastarlar: [(önek, olumlu mastar)].
    نداشتن → داشتن، نیاوردن → آوردن، نیفتادن → افتادن، نایستادن → ایستادن، برنگشتن → برگشتن"""
    out = []
    for on in ('',) + ONEKLER:
        if not inf.startswith(on + 'ن'):
            continue
        kalan = inf[len(on) + 1:]
        if len(kalan) < 3:
            continue
        adaylar = [kalan]
        if kalan.startswith('یا'):
            adaylar.append('آ' + kalan[2:])
        if kalan.startswith('ی'):
            adaylar.append('ا' + kalan[1:])
        out += [(on, on + a) for a in adaylar]
    return out


def _bilinen_mi(olumlu, tablo, bilinen):
    if olumlu in tablo or olumlu in bilinen:
        return True
    return any(olumlu.startswith(o) and olumlu[len(o):] in tablo for o in ONEKLER)


def _tablodan(inf, tablo):
    """Mastar tabloda doğrudan ya da önekiyle (وانشستن = وا + نشستن) var mı?"""
    if inf in tablo:
        return True
    return any(inf.startswith(o) and len(inf) > len(o) + 2 and inf[len(o):] in tablo for o in ONEKLER)


def olumsuz_coz(inf, tablo, kendi_kok=None, bilinen=None):
    """Olumsuz mastarın olumlu karşılığı ve kökü: (olumlu mastar, (kök, ek öncesi biçim, önek)) ya da None.
    bilinen verilirse yalnızca olumlu hâli tabloda ya da sözlükte geçen fiiller kabul edilir
    (نامیدن، نوشیدن gibi ن ile başlayan olumlu fiiller olumsuz sanılmasın diye)."""
    if kendi_kok:
        # başlıkta kök yazılmışsa: mastar ن ile başlayıp kök başlamıyorsa olumsuzdur (نسودن / سا)
        p, pg, on = kendi_kok
        govde = inf[len(on):]
        if on or not govde.startswith('ن') or p.startswith('ن') or len(govde) < 5:
            return None
        kalan = govde[1:]
        if kalan.startswith('یا') and p.startswith('آ'):
            kalan = 'آ' + kalan[2:]
        elif kalan.startswith('ی') and p.startswith('ا'):
            kalan = 'ا' + kalan[1:]
        return kalan, kendi_kok
    for on, olumlu in olumlu_adaylar(inf):
        if bilinen is not None and not _bilinen_mi(olumlu, tablo, bilinen):
            continue
        r = kok_bul(olumlu, tablo)
        if r and r[2] == on:
            return olumlu, r
    return None


# "/" sonrasında kök yerine sık yazılan edatlar: "نالیدن / از"، "تسلط داشتن / بر"
EDATLAR = {'از', 'در', 'بر', 'به', 'با', 'را', 'تا', 'برای', 'که', 'و', 'یا', 'بی', 'نه', 'هم', 'چه', 'پیش', 'پس'}
CIFT_RE = re.compile(r'^\s*([^/]*\S)\s*/\s*(\S+)\s*$')
FA_HARF = re.compile('^[\u0621-\u063a\u0641-\u064a\u067e\u0686\u0698\u06a9\u06af\u06cc]+$')


def _ilk(c):
    return 'ا' if c == 'آ' else c


def baslik_koku(baslik, tablo):
    """'mastar / kök' ya da 'birleşik fiil / kök' biçimindeki başlıktan (mastar, (kök, ek öncesi biçim, önek)).
    "/" sonrası kök gibi görünmüyorsa (edat, başka bir mastar, ilgisiz kelime) None."""
    m = CIFT_RE.match(baslik)
    if not m:
        return None
    sol = m.group(1).split()
    if len(sol) > EN_COK_KELIME:
        return None
    son = HAREKE.sub('', sol[-1]).replace('\u200c', '')
    p = HAREKE.sub('', m.group(2)).replace('\u200c', '')
    if not MASTAR_RE.search(son) or MASTAR_RE.search(p) or p in EDATLAR or not FA_HARF.match(p):
        return None
    on = ''
    for o in ONEKLER:   # برگشتن / برگرد → önek بر + گرد (yalnızca kalan fiil tabloda bu kökle varsa)
        kalan = son[len(o):]
        if son.startswith(o) and p.startswith(o) and kalan in tablo and tablo[kalan][0] == p[len(o):]:
            on, p = o, p[len(o):]
            break
    if not on:
        for o in ONEKLER:   # برگشتن / گرد
            kalan = son[len(o):]
            if son.startswith(o) and kalan in tablo and tablo[kalan][0] == p:
                on = o
                break
    govde = son[len(on):]
    # kök, mastarla aynı harfle başlamalı (olumsuzda ن'den sonraki harfle); tablodakiyle aynıysa (دیدن / بین) serbest
    uygun = (_ilk(p[0]) == _ilk(govde[0])
             or (govde[0] == 'ن' and len(govde) > 2 and (_ilk(p[0]) == _ilk(govde[1]) or (govde[1] == 'ی' and p[0] in 'اآ')))
             or (son in tablo and tablo[son][0] == p))
    if not uygun:
        return None
    if govde in tablo and tablo[govde][0] == p:
        pg = tablo[govde][1]
    else:
        pg = p + 'ی' if p.endswith(('ا', 'آ')) else p
    return son, (p, pg, on)


def fiil_coz(baslik, tablo, kendi_kok=None, bilinen=None):
    """Başlıktaki fiili çözümle. Döner: dict(nom, inf, p, pg, on, neg) ya da None.
    kendi_kok: baslik_koku()'nun verdiği (kök, ek öncesi biçim, önek).
    bilinen: sözlükte geçen mastarlar (olumsuz mastarları tanımak için).
    neg: olumsuz mastar (başlıkta yazıldığı gibi) ya da ''; inf her zaman olumlu mastardır."""
    s = HAFIF_BOLUM.sub('', baslik).strip()
    kel = s.split()
    if not kel or len(kel) > EN_COK_KELIME:
        return None
    son = HAREKE.sub('', kel[-1])
    inf = son.replace('\u200c', '')
    if not MASTAR_RE.search(inf):
        return None
    nom = kel[:-1]
    # "به تن می مالیدن" gibi çekimli parçalar ("می خوردن" = şarap içmek hariç)
    if len(nom) > 1 and nom[-1] == 'می':
        return None
    # "سر به صحرا نهادن و رفتن" gibi sıralı fiiller tek tabloya sığmaz;
    # "سواد خواندن و نوشتن آموختن"deki gibi ad olarak sıralanan mastarlar ise sorun değil
    for i in range(len(nom) - 1):
        if (nom[i + 1] == 'و' and MASTAR_RE.search(nom[i]) and kok_bul(HAREKE.sub('', nom[i]), tablo)
                and not any(MASTAR_RE.search(x) for x in nom[i + 2:])):
            return None
    if kendi_kok:
        r, neg = kendi_kok, ''
        o = olumsuz_coz(inf, tablo, kendi_kok)
        if o:
            neg, (inf, r) = inf, o
    else:
        r, neg = None, ''
        if not _tablodan(inf, tablo) and inf.startswith(('ن',) + ONEKLER):
            o = olumsuz_coz(inf, tablo, bilinen=bilinen or set())
            if o:
                neg, (inf, r) = inf, o
        if not r:
            r = kok_bul(inf, tablo)
        if not r and '\u200c' in son:
            # bitişik yazılmış birleşik fiil: منعکس‌کردن → منعکس + کردن
            on_kisim, _, son_kisim = son.rpartition('\u200c')
            r2 = kok_bul(son_kisim, tablo) or None
            if r2 and MASTAR_RE.search(son_kisim):
                nom, inf, r = nom + [on_kisim], son_kisim, r2
        if not r:
            o = olumsuz_coz(inf, tablo)
            if o:
                neg, (inf, r) = inf, o
    if not r:
        return None
    return {'nom': ' '.join(nom), 'inf': inf, 'p': r[0], 'pg': r[1], 'on': r[2], 'neg': neg}


KISI = ['من', 'تو', 'او', 'ما', 'شما', 'آنها']
EK = ['م', 'ی', 'د', 'یم', 'ید', 'ند']
EK_GECMIS = ['م', 'ی', '', 'یم', 'ید', 'ند']
NAKLI = ['\u200cام', '\u200cای', ' است', '\u200cایم', '\u200cاید', '\u200cاند']
HAST = ['هستم', 'هستی', 'است', 'هستیم', 'هستید', 'هستند']
BASH = ['باشم', 'باشی', 'باشد', 'باشیم', 'باشید', 'باشند']
KHAH = ['خواهم', 'خواهی', 'خواهد', 'خواهیم', 'خواهید', 'خواهند']


def _be(kok):
    """Dilek kipi / emir öneki: بـ (آ ile başlayanda بیا…, ای ile başlayanda بای…, diğer ا ile başlayanda بی…)."""
    if kok.startswith('آ'):
        return 'بیا' + kok[1:]
    if kok.startswith('ای'):
        return 'ب' + kok
    if kok.startswith('ا'):
        return 'بی' + kok[1:]
    return 'ب' + kok


def _na(kok):
    """Olumsuzluk öneki: نـ (آ ile başlayanda نیا…, ای ile başlayanda نای…, diğer ا ile başlayanda نی…)."""
    if kok.startswith('آ'):
        return 'نیا' + kok[1:]
    if kok.startswith('ای'):
        return 'ن' + kok
    if kok.startswith('ا'):
        return 'نی' + kok[1:]
    return 'ن' + kok


def cekim(f):
    """Çekim tablosu: [(zaman adı, [6 kişi]), ...] ve emir [(tekil, çoğul)]."""
    nom, inf, p, pg, on = f['nom'], f['inf'], f['p'], f['pg'], f['on']
    t = inf[:-1]                       # geçmiş zaman kökü
    kok_t = t[len(on):] if on else t   # önek hariç geçmiş kökü
    sade = inf[len(on):] if on else inf
    # dilek kipi ve emirde بـ almayanlar: önekli fiiller (برگشتن → برگردم) ve کردن/شدن/نمودن/گردیدن ile kurulan birleşikler
    bilesik = bool(on) or (bool(nom) and sade in BE_ALMAYAN)
    pre = (nom + ' ') if nom else ''

    def w(x):
        return (pre + x).strip()

    if f.get('neg'):
        return _cekim_olumsuz(w, on, p, pg, kok_t, sade)
    if sade == 'بودن' and not on:
        rows = [
            ('Geniş / şimdiki zaman', [w(x) for x in HAST]),
            ('Geçmiş zaman', [w('بود' + e) for e in EK_GECMIS]),
            ('Duyulan geçmiş (-miş)', [w('بوده' + e) for e in NAKLI]),
            ('Dilek kipi', [w(x) for x in BASH]),
            ('Gelecek zaman', [w(k + ' بود') for k in KHAH]),
        ]
        return rows, (w('باش'), w('باشید'))
    if sade == 'داشتن' and not on:
        rows = [
            ('Geniş / şimdiki zaman', [w('دار' + e) for e in EK]),
            ('Geçmiş zaman', [w('داشت' + e) for e in EK_GECMIS]),
            ('Duyulan geçmiş (-miş)', [w('داشته' + e) for e in NAKLI]),
            ('Dilek kipi', [w('داشته ' + x) for x in BASH]),
            ('Gelecek zaman', [w(k + ' داشت') for k in KHAH]),
        ]
        return rows, (w('داشته باش'), w('داشته باشید'))
    mi = on + 'می\u200c'
    rows = [
        ('Geniş / şimdiki zaman', [w(mi + pg + e) for e in EK]),
        ('Geçmiş zaman', [w(t + e) for e in EK_GECMIS]),
        ('Sürekli geçmiş', [w(mi + kok_t + e) for e in EK_GECMIS]),
        ('Duyulan geçmiş (-miş)', [w(t + 'ه' + e) for e in NAKLI]),
        ('Dilek kipi', [w((on + pg if bilesik else _be(pg)) + e) for e in EK]),
        ('Gelecek zaman', [w(((on + ' ') if on else '') + k + ' ' + kok_t) for k in KHAH]),
    ]
    emir = (w(on + p if bilesik else _be(p)), w((on + pg if bilesik else _be(pg)) + 'ید'))
    return rows, emir


NIST = ['نیستم', 'نیستی', 'نیست', 'نیستیم', 'نیستید', 'نیستند']


def _cekim_olumsuz(w, on, p, pg, kok_t, sade):
    """Olumsuz çekim: نمی‌روم، نرفتم، نمی‌رفتم، نرفته‌ام، نروم، نخواهم رفت، نرو."""
    if sade == 'بودن' and not on:
        rows = [
            ('Geniş / şimdiki zaman', [w(x) for x in NIST]),
            ('Geçmiş zaman', [w('نبود' + e) for e in EK_GECMIS]),
            ('Duyulan geçmiş (-miş)', [w('نبوده' + e) for e in NAKLI]),
            ('Dilek kipi', [w('ن' + x) for x in BASH]),
            ('Gelecek zaman', [w('ن' + k + ' بود') for k in KHAH]),
        ]
        return rows, (w('نباش'), w('نباشید'))
    if sade == 'داشتن' and not on:
        rows = [
            ('Geniş / şimdiki zaman', [w('ندار' + e) for e in EK]),
            ('Geçmiş zaman', [w('نداشت' + e) for e in EK_GECMIS]),
            ('Duyulan geçmiş (-miş)', [w('نداشته' + e) for e in NAKLI]),
            ('Dilek kipi', [w('نداشته ' + x) for x in BASH]),
            ('Gelecek zaman', [w('ن' + k + ' داشت') for k in KHAH]),
        ]
        return rows, (w('نداشته باش'), w('نداشته باشید'))
    nmi = on + 'نمی\u200c'
    rows = [
        ('Geniş / şimdiki zaman', [w(nmi + pg + e) for e in EK]),
        ('Geçmiş zaman', [w(on + _na(kok_t) + e) for e in EK_GECMIS]),
        ('Sürekli geçmiş', [w(nmi + kok_t + e) for e in EK_GECMIS]),
        ('Duyulan geçmiş (-miş)', [w(on + _na(kok_t) + 'ه' + e) for e in NAKLI]),
        ('Dilek kipi', [w(on + _na(pg) + e) for e in EK]),
        ('Gelecek zaman', [w(((on + ' ') if on else '') + 'ن' + k + ' ' + kok_t) for k in KHAH]),
    ]
    return rows, (w(on + _na(p)), w(on + _na(pg) + 'ید'))
