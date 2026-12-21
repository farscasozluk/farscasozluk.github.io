"""Farsça alfabetik sıralama.

Kurallar:
- Harf sırası: آ ا ب پ ت ث ج چ ح خ د ذ ر ز ژ س ش ص ض ط ظ ع غ ف ق ک گ ل م ن و ه ی
  (آ, ا'dan önce ayrı harf sayılır; أ إ ٱ → ا, ؤ → و, ئ → ی, ة ۀ → ه; harekeler yok sayılır)
- Kelime kelime sıralama: boşluk her harften önce gelir. Böylece kök kelime,
  onunla kurulan ifadelerden ve daha uzun kelimelerden önce gelir: آب، آب و هوا، آباد
- Yarım boşluk (ZWNJ) kelimenin parçasıdır, sıralamada yok sayılır.
- Rakamlar harflerden, Latin ve diğer işaretler rakamlardan sonra gelir.
"""
import re
import unicodedata
from textnorm import clean_display

ORDER = 'آابپتثجچحخدذرزژسشصضطظعغفقکگلمنوهی'
RANK = {c: i + 1 for i, c in enumerate(ORDER)}
HARAKAT = re.compile(r'[\u064b-\u065f\u0670\u06d6-\u06ed\u0640]')
SEP = re.compile(r'[\s\-–—_/.,،؛:!?؟«»"\'()\[\]]+')


def fa_sort_string(s):
    s = HARAKAT.sub('', clean_display(s))
    for a, b in (('أ', 'ا'), ('إ', 'ا'), ('ٱ', 'ا'), ('ؤ', 'و'), ('ۀ', 'ه'), ('ة', 'ه'), ('ئ', 'ی'), ('ء', '')):
        s = s.replace(a, b)
    s = s.replace('\u200c', '')
    return SEP.sub(' ', s).strip()


def fa_sort_key(s):
    key = []
    for c in fa_sort_string(s):
        if c == ' ':
            key.append(0)
        elif c in RANK:
            key.append(RANK[c])
        elif c.isdigit():
            key.append(100 + unicodedata.digit(c, 0))
        else:
            key.append(200 + ord(c))
    return key


def fa_first_letter(s):
    for c in fa_sort_string(s):
        if c in RANK:
            return c
    return ''
