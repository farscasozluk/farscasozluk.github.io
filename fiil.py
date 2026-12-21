"""Farsça fiil kökleri ve çekim tablosu.

Kök kaynakları (öncelik sırasıyla):
  1. Maddenin kendi başlığı: "کندن / کن" biçiminde yazılmış mastar / şimdiki zaman kökü
  2. fiil_kokleri.json: "بن مضارع افعال" notundaki mastar–kök listesi
  3. DUZENSIZ: yaygın düzensiz fiillerin standart kök tablosu
  4. Düzenli kurallar: -یدن (پرسیدن → پرس) ve -اندن / -انیدن (خواندن → خوان)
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
        pg = kokler[1] if len(kokler) > 1 else (p + 'ی' if p.endswith(('ا', 'آ')) else p)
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
    return None


def fiil_coz(baslik, tablo, kendi_kok=None):
    """Başlıktaki fiili çözümle. Döner: dict(nom, inf, p, pg, on) ya da None."""
    s = HAFIF_BOLUM.sub('', baslik).strip()
    kel = s.split()
    if not kel or len(kel) > 7:
        return None
    inf = kel[-1].replace('\u200c', '')
    if not re.search(r'[دت]ن$', inf):
        return None
    r = (kendi_kok[0], kendi_kok[1], '') if kendi_kok else kok_bul(inf, tablo)
    if not r:
        return None
    return {'nom': ' '.join(kel[:-1]), 'inf': inf, 'p': r[0], 'pg': r[1], 'on': r[2]}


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
