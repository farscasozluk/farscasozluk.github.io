"""Haber kitaplıklarından örnek cümle havuzu çıkarır.

Kullanım: python3 -I havuz.py <enex klasörü> <çıktı.json>
Yalnızca kullanıcının notlarındaki cümleler alınır; hiçbir cümle yazılmaz ya da çevrilmez.
Türkçe karşılık, yalnızca notta tek Farsça cümle ile tek Türkçe cümle bire bir duruyorsa eklenir.
"""
import sys, os, re, json, glob, unicodedata
sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'evernote-aktarim'))
from enml import read_enex, enml_lines

# Kaynak olarak kullanılan kitaplıklar (dosya adındaki Evernote kodlamasıyla eşleşir)
KULLAN = ['Foto ve Video alt yaz', 'Fla#U015f', 'Haz#U0131r fla#U015flar', 'Titr', '#U0130nfografikler',
          '#U00f6rnek alt yaz', 'Haber Ge#U00e7mi#U015fi', '#U00f6nemli g#U00fcn']
# Hiçbir koşulda kullanılmayanlar: hassas defterler ve ad listeleri
HARIC = ['haber akademisi', 'medya fars', 'takip edilecek', 'Tan#U0131nm#U0131#U015f', 'Yer Adlar',
         'siyasi grup', 'kal#U0131p ifadeler']

FA = re.compile('[\u0600-\u06ff]')
LATIN = re.compile('[A-Za-zÇĞİÖŞÜçğıöşüÂâÎîÛû]')
TR_HARF = re.compile('[A-Za-zÇĞİÖŞÜçğıöşüÂâÎîÛû]')
HASSAS = re.compile(r'(?<!\d)(?:\+?90|0)?\s?5\d{2}[\s.-]?\d{3}[\s.-]?\d{2}[\s.-]?\d{2}(?!\d)'
                    r'|[\w.+-]+@[\w-]+\.[\w.]+|https?://|www\.|\bftp\b|şifre|parola|password'
                    r'|رمز عبور|گذرواژه|شماره تماس|تلفن همراه', re.I)
ETIKET_BASLIK = re.compile(r'(haberi|haber|şablon|şablonu|taslak|notlar[ıi]?|isimsiz|untitled)\s*$', re.I)
FA_RAKAM = str.maketrans('۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩', '01234567890123456789')


def temiz(s):
    s = unicodedata.normalize('NFC', s).replace('\xa0', ' ')
    s = re.sub(r'[\u200e\u200f\u202a-\u202e\ufeff]', '', s)
    s = re.sub(r'\s+', ' ', s).strip()
    return s.strip(' -–—•*·|')


def fa_cumleler(metin):
    """Farsça paragrafı cümlelere böler (sayılardaki noktaları korur)."""
    parcalar = re.split(r'(?<=[.!؟?])\s+(?=[\u0600-\u06ff«"(])', metin)
    return [temiz(p) for p in parcalar if temiz(p)]


def tr_cumleler(metin):
    parcalar = re.split(r'(?<=[.!?])\s+(?=[A-ZÇĞİÖŞÜ"\'“])', metin)
    return [temiz(p) for p in parcalar if temiz(p)]


def fa_mi(s):
    fa, la = len(FA.findall(s)), len(LATIN.findall(s))
    return fa >= 8 and la == 0


def tr_mi(s):
    return len(TR_HARF.findall(s)) >= 8 and not FA.search(s)


def kelime(s):
    return len(s.split())


def rakamlar(s):
    return sorted(re.findall(r'\d+', s.translate(FA_RAKAM).replace('٫', '.').replace(',', '').replace('٬', '')))


def esles_uygun(fa, tr):
    """Tek Farsça cümle ile tek Türkçe cümle gerçekten aynı içeriği mi taşıyor? (sıkı denetim)"""
    oran = kelime(fa) / max(1, kelime(tr))
    if not (0.7 <= oran <= 2.2):
        return False
    if rakamlar(fa) != rakamlar(tr):
        return False
    return kelime(tr) >= 4


def uygun_cumle(s):
    n = kelime(s)
    return fa_mi(s) and 4 <= n <= 35 and not HASSAS.search(s)


def main(klasor, cikti):
    dosyalar = sorted(glob.glob(os.path.join(klasor, '*.enex')))
    havuz, gorulen, ozet = [], set(), {}
    for yol in dosyalar:
        ad = os.path.basename(yol)
        if any(h in ad for h in HARIC) or not any(k in ad for k in KULLAN):
            continue
        defter = re.sub(r'#U([0-9a-fA-F]{4})', lambda m: chr(int(m.group(1), 16)), ad[:-5])
        n_not = n_cumle = n_cift = 0
        for not_ in read_enex(yol):
            n_not += 1
            baslik = temiz(not_['title'])
            satirlar = [temiz(l['text']) for l in enml_lines(not_['content'])]
            satirlar = [s for s in satirlar if s]
            if any(HASSAS.search(s) for s in satirlar + [baslik]) and re.search(r'\d{7,}|@|şifre|parola|ftp', ' '.join(satirlar), re.I):
                continue   # kişisel bilgi taşıyan notu bütünüyle atla
            fa_satir = [s for s in satirlar if fa_mi(s)]
            tr_satir = [s for s in satirlar if tr_mi(s)]
            fa_c = [c for s in fa_satir for c in fa_cumleler(s)]
            # Türkçe eşi: notta tek Farsça cümle ve tek Türkçe cümle varsa
            tr_es = ''
            if len(fa_c) == 1:
                tr_c = [c for s in tr_satir for c in tr_cumleler(s)]
                aday = ''
                if len(tr_c) == 1:
                    aday = tr_c[0]
                elif not tr_c and tr_mi(baslik) and not ETIKET_BASLIK.search(baslik):
                    aday = baslik
                if aday and esles_uygun(fa_c[0], aday):
                    tr_es = aday
            for c in fa_c:
                if not uygun_cumle(c):
                    continue
                k = re.sub(r'[\u064b-\u065f\u0670\u200c\s]', '', c)
                if k in gorulen:
                    # aynı cümle başka notta Türkçe eşiyle geçiyorsa eşi koru
                    if tr_es:
                        for h in havuz:
                            if h['k'] == k and not h['tr']:
                                h['tr'] = tr_es
                    continue
                gorulen.add(k)
                havuz.append({'k': k, 'fa': c, 'tr': tr_es if len(fa_c) == 1 else '', 'defter': defter, 'not': baslik[:120]})
                n_cumle += 1
                n_cift += bool(tr_es and len(fa_c) == 1)
        ozet[defter] = (n_not, n_cumle, n_cift)
    json.dump([{x: h[x] for x in ('fa', 'tr', 'defter', 'not')} for h in havuz], open(cikti, 'w'), ensure_ascii=False)
    for d, (a, b, c) in ozet.items():
        print(f'{d}: {a} not → {b} cümle ({c} Türkçe eşli)')
    print('TOPLAM', len(havuz), 'cümle,', sum(1 for h in havuz if h['tr']), 'Türkçe eşli')


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
