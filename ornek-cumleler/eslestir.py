"""Örneği olmayan sözlük başlıklarına cümle havuzundan tek bir örnek cümle seçer.

Kullanım: python3 -I eslestir.py <sözlük.xlsx> <havuz.json> <çıktı.json>
"""
import os, sys, re, json, collections
REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, REPO)
import openpyxl
from build import load_entries, group_entries, annotate_verbs, clean_display
from textnorm import fa_key
from fiil import cekim, HAFIF_BOLUM


def norm(s):
    s = re.sub('[\u064b-\u065f\u0670\u0640]', '', str(s))
    for a, b in (('ي', 'ی'), ('ى', 'ی'), ('ك', 'ک'), ('ة', 'ه'), ('ۀ', 'ه'), ('أ', 'ا'), ('إ', 'ا'), ('ٱ', 'ا'),
                 ('ؤ', 'و'), ('ئ', 'ی'), ('ء', '')):
        s = s.replace(a, b)
    s = s.replace('\u200c', ' ')
    s = re.sub('[^\u0600-\u06ff0-9 ]', ' ', s)
    s = re.sub('[\u060c\u061b\u061f\u066a-\u066d\u06d4]', ' ', s)
    return tuple(s.split())


# ‑ی / ‑ای ekleri bilerek yok: برابر → برابری, کلید → کلیدی gibi başka kelimeler türetir
# tek harflik ekler de yok: محافظ → محافظت, نگرانی → نگرانیم
EK_TAM = ['ها', 'های', 'هایی', 'هایش', 'هایشان', 'ان', 'تر', 'ترین']
EK_KISA = ['ها', 'های', 'هایی']
EK_AYRI = ['ها', 'های', 'هایی', 'هایش', 'هایشان', 'اش', 'ام', 'ات', 'مان', 'تان', 'شان', 'تر', 'ترین']


def bicimler(hw_tokens, v, tek_basliklar=frozenset()):
    """(biçim, tür) listesi. Emir kipi ve sözlükte ayrıca madde olan tek kelimelik çekimler
    (کرد = yaptı / Kürt, بستان = al! / bahçe) eşleşmeye alınmaz."""
    out = [(hw_tokens, 'tam')]
    if v:
        f = {'nom': v[0], 'inf': v[1], 'p': v[2], 'pg': v[3], 'on': v[4], 'neg': v[5] if len(v) > 5 else ''}
        rows, emir = cekim(f)
        seen = {hw_tokens}
        cek = [x for _, kisiler in rows for x in kisiler]
        nom = (f['nom'] + ' ') if f['nom'] else ''
        cek.append(nom + f['inf'][:-1] + 'ه')          # geçmiş ortaç: کرده (بود/است…)
        for x in cek:
            t = norm(x)
            if len(t) == 1 and t[0] in tek_basliklar:
                continue
            if t and t not in seen:
                seen.add(t)
                out.append((t, 'çekimli'))
        return out
    son = hw_tokens[-1]
    ekler = EK_TAM if len(son) >= 4 else EK_KISA
    for e in ekler:
        if e == 'ان' and son[-1] in 'هاوی':
            continue        # اوره → اورهان gibi: bu harflerle bitenlerin çoğulu ‑ان ile yapılmaz
        out.append((hw_tokens[:-1] + (son + e,), 'ekli'))
    for e in EK_AYRI:
        out.append((hw_tokens + (e,), 'ekli'))
    return out


def main(xlsx, havuz_yol, cikti):
    wb = openpyxl.load_workbook(xlsx, read_only=True, data_only=True)
    rows = list(wb['Sözlük'].iter_rows(values_only=True))
    h = list(rows[0])
    sat = []
    for i, r in enumerate(rows[1:], start=2):
        d = {h[j]: ('' if r[j] is None else str(r[j])) for j in range(len(h)) if h[j]}
        if d.get('Farsça', '').strip():
            sat.append((i, d))
    # sitenin birleştirdiği gibi grupla
    gruplar = collections.OrderedDict()
    for i, d in sat:
        k = fa_key(clean_display(d['Farsça'])) or clean_display(d['Farsça'])
        gruplar.setdefault(k, []).append((i, d))
    bgr = group_entries(load_entries([d for _, d in sat]))
    annotate_verbs(bgr)
    vmap = {(fa_key(g['f']) or g['f']): g.get('v') for g in bgr}

    havuz = json.load(open(havuz_yol))
    cum_tok = [norm(x['fa']) for x in havuz]
    index = collections.defaultdict(set)
    for sid, t in enumerate(cum_tok):
        for tok in set(t):
            index[tok].add(sid)

    # hedefler ve tüm çok kelimeli biçimler (daha uzun bir maddenin parçası olma denetimi için)
    hedef, ifadeler = [], collections.defaultdict(set)
    tek = frozenset(t[0] for t in (norm(HAFIF_BOLUM.sub('', clean_display(rs[0][1]['Farsça'])))
                                   for k, rs in gruplar.items() if not vmap.get(k)) if len(t) == 1)
    for k, rs in gruplar.items():
        ham = clean_display(rs[0][1]['Farsça'])
        hw = HAFIF_BOLUM.sub('', ham).strip()
        t = norm(hw)
        if not t or re.search('[A-Za-z]', hw):
            continue
        virgullu = bool(re.search('[،,]', ham))   # "دوشنبه، پایتخت تاجیکستان": anlam virgülden sonra daralıyor
        bc = bicimler(t, vmap.get(k), tek)
        for b, _ in bc:
            if len(b) >= 2:
                ifadeler[b[0]].add(b)
        ornekli = any(d.get('Örnek cümleler', '').strip() for _, d in rs)
        kisa = len(''.join(t)) <= 2          # مه، در، که…: çok anlamlı, sık geçen kısa kelimeler
        if not ornekli and not virgullu and not kisa:
            hedef.append((k, rs, hw, t, bc))

    def kapsayan(sid):
        t = cum_tok[sid]
        sp = []
        for i, tok in enumerate(t):
            for b in ifadeler.get(tok, ()):
                if t[i:i + len(b)] == b:
                    sp.append((i, i + len(b)))
        return sp
    kaps = {}

    def bul(b):
        ids = None
        for tok in set(b):
            s = index.get(tok)
            if not s:
                return []
            ids = s if ids is None else ids & s
        out = []
        for sid in ids:
            t = cum_tok[sid]
            for i in range(len(t) - len(b) + 1):
                if t[i:i + len(b)] == b:
                    out.append((sid, i, i + len(b)))
                    break
        return out

    adaylar = []
    for k, rs, hw, t, bc in hedef:
        c = {}
        for b, tur in bc:
            for sid, a, e in bul(b):
                if sid not in kaps:
                    kaps[sid] = kapsayan(sid)
                ic = any(s <= a and e <= z and (z - s) > (e - a) for s, z in kaps[sid])
                fiil = tur == 'çekimli' or (vmap.get(k) is not None)
                if ic and not fiil:
                    continue        # daha uzun bir maddenin parçası (آتش → آتش بس)
                if (e - a) >= 0.7 * len(cum_tok[sid]):
                    continue        # cümlenin neredeyse tamamı başlığın kendisi
                onceki = c.get(sid)
                kayit = (tur, ic, ' '.join(cum_tok[sid][a:e]))
                if onceki is None or (onceki[1] and not ic):
                    c[sid] = kayit
        if c:
            adaylar.append((k, rs, hw, c))

    kullanim = collections.Counter()
    secim = []
    for k, rs, hw, c in sorted(adaylar, key=lambda x: len(x[3])):
        def puan(sid):
            tur, ic, _ = c[sid]
            n = len(cum_tok[sid])
            return ((100 if havuz[sid]['tr'] else 0) + {'tam': 20, 'çekimli': 15, 'ekli': 10}[tur]
                    - abs(n - 14) * 0.8 - (25 if n > 28 else 0) - 8 * kullanim[sid] - (40 if ic else 0)
                    - (10 if havuz[sid]['defter'] == 'İnfografikler' else 0), -sid)
        sid = max(c, key=puan)
        kullanim[sid] += 1
        tur, ic, bicim = c[sid]
        satir, d = rs[0]
        secim.append({'satir': satir, 'farsca': d['Farsça'], 'okunus': d.get('Okunuş', ''),
                      'anlam': '\n'.join(dict.fromkeys(a.strip() for _, dd in rs for a in dd.get('Türkçe anlamlar', '').splitlines() if a.strip())),
                      'fa': havuz[sid]['fa'], 'tr': havuz[sid]['tr'],
                      'defter': havuz[sid]['defter'], 'not': havuz[sid]['not'], 'tur': tur, 'bicim': bicim,
                      'aday': len(c)})
    secim.sort(key=lambda x: x['satir'])
    json.dump(secim, open(cikti, 'w'), ensure_ascii=False)
    tr = sum(1 for x in secim if x['tr'])
    print(f'örneksiz başlık: {len(hedef)} | örnek bulunan: {len(secim)} (Türkçe eşli {tr}, yalnız Farsça {len(secim) - tr})')
    print('eşleşme türü:', collections.Counter(x['tur'] for x in secim))
    print('bir cümlenin en çok kullanımı:', kullanim.most_common(3))


if __name__ == '__main__':
    main(*sys.argv[1:4])
