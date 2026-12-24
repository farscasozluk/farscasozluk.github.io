# Farsça–Türkçe Sözlük

Google E-Tablolar'daki sözlük tablosundan her gün otomatik olarak üretilen, herkese açık sözlük sitesi.

**Adres:** https://farscasozluk.github.io/

- **Kaynak:** Google E-Tablolar'daki `Sözlük` sekmesi (yalnızca bu sekme yayınlanır)
- **Site:** GitHub Pages (ücretsiz), her gün 06:17'de ve bu depoya her değişiklik gönderildiğinde yeniden üretilir
- **Her kelimenin kendi sayfası var** (`/k/<kelime>/`). Google bu sayfaları tek tek dizine ekler.

## Bir kerelik kurulum

### 1. Tabloyu Google E-Tablolar'a taşıyın
1. `Farsca_Sozluk.xlsx` dosyasını Google Drive'a yükleyin.
2. Dosyayı açın ve **Dosya → Google E-Tablolar olarak kaydet** deyin. Bundan sonra yalnızca bu Google E-Tablolar kopyasında çalışın.

### 2. Yalnızca "Sözlük" sekmesini web'de yayınlayın
1. **Dosya → Paylaş → Web'de yayınla**.
2. Soldaki listeden **yalnızca Sözlük** sekmesini, sağdakinden **Virgülle ayrılmış değerler (.csv)** seçin → **Yayınla** → bağlantıyı kopyalayın.
3. "Değişiklik yapıldığında otomatik olarak yeniden yayınla" seçeneği açık kalsın.
4. Dosyanın paylaşım ayarını "Kısıtlanmış" bırakın. Böylece **Yayınlanmayanlar** sekmesi dışarıdan görünmez.

> Not: Yayınlanan *Sözlük* sekmesinin tamamı (Kontrol sütunu dahil) bağlantıyı bilen herkes tarafından okunabilir. Kişisel ya da gizli bir şeyi bu sekmeye yazmayın; yayınlamak istemediğiniz maddeleri **Yayınlanmayanlar** sekmesine taşıyın.

### 3. GitHub deposunu açın
1. GitHub'da yeni ve **herkese açık (Public)** bir depo açın. Depoya `<kullanıcı-adınız>.github.io` adını verirseniz site doğrudan `https://<kullanıcı-adınız>.github.io/` adresinde açılır; başka bir ad (ör. `farsca-sozluk`) verirseniz adres `https://<kullanıcı-adınız>.github.io/farsca-sozluk/` olur.
2. Bu klasördeki dosyaların hepsini depoya yükleyin. `.github` klasörü de yüklenmeli.
3. **Settings → Pages → Build and deployment → Source: GitHub Actions** seçin.
4. **Settings → Secrets and variables → Actions → Variables → New repository variable** ile iki değişken ekleyin:

| Ad | Değer |
|---|---|
| `SOZLUK_CSV_URL` | 2. adımda kopyaladığınız *Sözlük* bağlantısı |
| `SITE_URL` | sitenin tam adresi, ör. `https://farscasozluk.github.io/` |

5. **Actions → Sözlüğü güncelle ve yayınla → Run workflow**. Birkaç dakika sonra site `SITE_URL` adresinde açılır.

### 4. (İsteğe bağlı) Kendi alan adınız
Bir alan adı alırsanız (ör. `farscasozluk.com`), **Settings → Pages → Custom domain** bölümüne yazın ve `SITE_URL` değişkenini yeni adresle güncelleyin.

## Günlük kullanım
- Yeni kelimeyi Google E-Tablolar'da `Sözlük` sekmesinin en altına ekleyin. Kurallar tablonun **Nasıl kullanılır** sekmesinde.
- Bir maddeyi siteden kaldırmak için satırını **Yayınlanmayanlar** sekmesine taşıyın; geri almak için tersini yapın.
- Site her sabah kendiliğinden güncellenir. Hemen görmek isterseniz **Actions → Run workflow** deyin.
- Güvenlik önlemi: Tablo okunamazsa ya da 100'den az madde içerirse güncelleme durur ve mevcut site olduğu gibi kalır.

## Öneri formu (Hata bildir / öneri gönder)
Kelime sayfalarındaki "Hata bildir / öneri gönder" düğmesi ve sonuç bulunamadığında çıkan "Bu kelimeyi sözlüğe önerin" bağlantısı bir Google Form'a gider. Form adresi `ayarlar.json` dosyasındaki `oneri_form_url` alanına yazılır; alan boşsa düğmeler görünmez.

Adres "önceden doldurulmuş bağlantı" olarak yazılırsa, kelime alanına `KELIME` yazılmış olmalıdır; site bunu ilgili kelimeyle değiştirir:
`https://docs.google.com/forms/d/e/…/viewform?usp=pp_url&entry.123456=KELIME`

## Fiil çekimi
Fiille biten maddelerde (رفتن، تقدیر کردن، دست از کار کشیدن…) çekim tablosu otomatik oluşturulur. Kökler şu sırayla aranır:
1. Maddenin kendi başlığı: `کندن / کن` ya da `سر به آسمان سودن / سا` biçiminde yazılmış mastar / şimdiki zaman kökü (tabloya yeni fiil eklerken bu biçimi kullanmanız yeterli)
2. `fiil_kokleri.json`: "بن مضارع افعال" notundaki liste
3. `fiil.py` içindeki yaygın düzensiz fiiller tablosu
4. Düzenli kurallar (‑یدن, ‑اندن, ‑اردن)

Başlığın "/" sonrası yalnızca kök gibi görünüyorsa kök sayılır: `نالیدن / از` (edat) ya da `سر به سجود نهادن / گذاشتن` (ikinci mastar) yok sayılır.
Olumsuz mastarlar (سابقه نداشتن، به روی خود نیاوردن، برنگشتن) olumsuz çekilir. Harekeli (شماره گِرفتن) ve bitişik yazılmış (منعکس‌کردن) fiiller de tanınır.
Kökü bu yollarla bulunamayan fiillere ve "… و …" ile iki ayrı fiil içeren deyimlere tablo gösterilmez. Arama kutusuna çekimli bir fiil yazıldığında (می‌روم، تقدیر می‌کنم، خواهم رفت) site mastarına yönlendirir.
`python3 test_fiil.py _site/data/sozluk.json` komutu, sitedeki ve üreticideki çekim kurallarının aynı sonucu verdiğini denetler.

## Dosyalar
- `build.py`: tabloyu okur, siteyi `_site/` klasörüne üretir
- `assets/`: sayfa tasarımı (`style.css`), arama ve gezinme (`app.js`), ana sayfa iskeleti (`app.html`)
- `fiil.py`, `fiil_kokleri.json`: fiil kökleri ve çekim kuralları
- `ayarlar.json`: öneri formu adresi
- `assets/klavye.js`: Farsça sanal klavye
- `apps-script/oneriler.gs`: Google E-Tablolar'a eklenen "Öneriler" menüsü (onaylanan form önerilerini Sözlük sekmesine aktarır)
- `textnorm.py`: Farsça ve Türkçe arama için harf birleştirme (ي/ی, ك/ک, harekeler, yarım boşluk, â/î/û)
- `evernote-aktarim/`: Evernote yedeklerini tabloya çeviren tek seferlik araç

Bilgisayarınızda denemek için: `python3 build.py --xlsx Farsca_Sozluk.xlsx --out _site`, ardından `_site` klasöründe `python3 -m http.server` çalıştırıp tarayıcıda `http://localhost:8000` adresini açın.

## Örnek cümle önerileri
`ornek-cumleler/` klasöründeki araçlar, haber kitaplıklarınızdaki cümlelerden örneği olmayan maddelere birer örnek önerir (yalnızca notlardaki metin kullanılır, çeviri yapılmaz).
Öneriler tabloya "Önerilen örnekler" sekmesi olarak içe aktarılır; tablodaki **Öneriler** menüsünden onay kutuları hazırlanır, onaylananlar Sözlük'e aktarılır ve gerekirse geri alınır. Ayrıntılar: `ornek-cumleler/OKU.md`.
