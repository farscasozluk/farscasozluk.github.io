"""Seçilen örnekleri, Google tablosuna "Yeni sayfa ekle" ile içe aktarılacak bir xlsx dosyasına yazar.

Kullanım: python3 -I tablo.py <secim.json> <Onerilen_ornekler.xlsx>
"""
import sys, json
from openpyxl import Workbook
from openpyxl.styles import Font, Alignment, PatternFill
from openpyxl.comments import Comment

BASLIK = ['Farsça', 'Okunuş', 'Türkçe anlamlar', 'Önerilen örnek (Farsça)', 'Türkçe karşılığı', 'Eşleşen biçim',
          'Kaynak', 'Sözlük satırı', 'Onay', 'Durum']


def main(secim_yol, cikti):
    secim = json.load(open(secim_yol))
    wb = Workbook()
    ws = wb.active
    ws.title = 'Önerilen örnekler'      # Apps Script bu adı arar
    ws.append(BASLIK)
    for x in secim:
        ws.append([x['farsca'], x['okunus'], x['anlam'], x['fa'], x['tr'], x['bicim'],
                   x['defter'] + (' · ' + x['not'][:80] if x['not'] else ''), x['satir'], None, None])
    f, fb = Font(name='Arial', size=10), Font(name='Arial', size=10, bold=True)
    rtl = Alignment(horizontal='right', vertical='top', wrap_text=True, readingOrder=2)
    ltr = Alignment(horizontal='left', vertical='top', wrap_text=True)
    for row in ws.iter_rows():
        for c in row:
            c.font = fb if c.row == 1 else f
            c.alignment = rtl if c.column in (1, 4, 6) and c.row > 1 else ltr
    for c in ws[1]:
        c.fill = PatternFill('solid', start_color='E8EEF9')
    for col, w in zip('ABCDEFGHIJ', [22, 18, 38, 70, 55, 16, 34, 10, 8, 30]):
        ws.column_dimensions[col].width = w
    ws.freeze_panes = 'B2'
    ws['I1'].comment = Comment('Uygun bulduğunuz satırları işaretleyin. Önce Öneriler → "Örnek sekmesini hazırla" '
                               'komutu bu sütuna onay kutuları koyar; kutu yerine "evet" de yazabilirsiniz.', 'Sözlük')
    ws['J1'].comment = Comment('Boş bırakın; aktarma komutu sonucu buraya yazar.', 'Sözlük')
    ws['H1'].comment = Comment('Örneğin yazılacağı Sözlük satırı (yalnız ipucu; satırlar kaysa da başlık '
                               'eşleşmesiyle doğru madde bulunur).', 'Sözlük')
    ws['E1'].comment = Comment('Yalnızca notlarınızda bu Farsça cümlenin Türkçesi bire bir duruyorsa doludur. '
                               'Bu Türkçe metin haberin sizin notunuzdaki Türkçe aslıdır; kelime kelime çeviri olmayabilir.', 'Sözlük')
    wb.save(cikti)
    print(cikti, len(secim), 'öneri')


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
