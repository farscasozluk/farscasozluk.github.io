# Örnek cümle önerileri

Haber kitaplıklarınızdaki (Evernote .enex) cümlelerden, örneği olmayan sözlük maddelerine birer örnek önerir.
Hiçbir cümle yazılmaz ya da çevrilmez; yalnızca notlardaki metin kullanılır.

1. `python3 -I havuz.py <enex klasörü> havuz.json`: cümle havuzu. Hassas defterler ve kişisel bilgi taşıyan notlar atlanır.
   Türkçe karşılık, yalnızca notta tek Farsça cümle ile tek Türkçe cümle bire bir duruyorsa eklenir.
2. `python3 -I eslestir.py <tablo.xlsx> havuz.json secim.json`: örneği olmayan her başlık için en uygun tek cümle.
   Tam kelime, çoğul ve fiil çekimleri tanınır. Daha uzun bir maddenin parçası olarak geçen kelimeler, iki harfli kelimeler
   ve virgülle anlamı daraltılmış başlıklar atlanır.
3. `python3 -I tablo.py secim.json Onerilen_ornekler.xlsx`: Google tablosuna "Yeni sayfa ekle" ile aktarılacak onay sekmesi.

Onay ve aktarım `apps-script/oneriler.gs` içindeki "Öneriler" menüsünden yapılır.
