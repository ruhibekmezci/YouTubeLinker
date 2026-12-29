# VideoMarker for YouTube

[English](README.md) · **Türkçe**

YouTube'u çalışma masasına çeviren bir Chrome eklentisi. Videonun tam saniyesine not iğneleyin, kareleri yakalayın, o anı link veya QR kod olarak paylaşın ve hepsini tek bir kütüphanede bulun.

Hesap ve sunucu yok: notlarınız tarayıcınızda kalır.

![Alt+A ile eklenen not, ilerleme çubuğunda sarı bir işaretçiye dönüşüyor](docs/gif/tr/1-notes.gif)

## Nasıl çalışır?

### 1. Bir ana not iğneleyin

İzlerken `Alt + A` tuşlarına basın. Video durur, notunuzu yazarsınız ve ilerleme çubuğunda sarı bir işaretçi belirir. Notu okumak için işaretçinin üzerine gelin, o saniyeye dönmek için tıklayın, düzenlemek veya silmek için sağ tıklayın.

### 2. Ekran görüntüsü ekleyin

`Alt + S`, o anki kareyi oynatıcı düğmeleri olmadan kopyalar. Ardından aynı videoda `Alt + A` tuşlarına basarsanız kare notunuza eklenir.

![Alt+S kareyi kopyalıyor, Alt+A nota ekliyor](docs/gif/tr/2-screenshot.gif)

### 3. Tam o saniyeyi paylaşın

`Alt + C`, videoyu bulunduğunuz saniyeden açan bir link kopyalar. Link; Word, Notion ve Google Docs gibi uygulamalara tıklanabilir başlık olarak, diğer yerlere adresiyle birlikte düz metin olarak yapışır. `Alt + Q` aynı an için QR kod kopyalar, böylece telefonunuzdan devam edebilirsiniz.

![Belgeye yapıştırılan süreli link ve QR kod](docs/gif/tr/3-share.gif)

### 4. İstediğiniz süreye atlayın

Oynatıcıdaki süreye sağ tıklayın, `7:45` veya `1:02:03` gibi bir süre yazın ve Enter'a basın.

![Oynatıcıya süre yazarak o ana atlama](docs/gif/tr/4-jump.gif)

### 5. Hepsini kütüphanede bulun

Kütüphane tüm notlarınızı videolara göre listeler. Başlık, not ve açıklamalarda arama yapın, notlara uzun açıklama ekleyin, kaydettiğiniz kareleri büyütün ve videoyu o andan açmak için süreye tıklayın. Notlarınızı bir dosyaya yedekleyip geri de yükleyebilirsiniz.

![Kütüphanede notlara göz atma, arama ve açma](docs/gif/tr/5-library.gif)

## Kısayollar

| Kısayol | Ne yapar? |
| :--- | :--- |
| `Alt + A` | Bulunduğunuz saniyeye not ekler |
| `Alt + S` | O anki kareyi kopyalar |
| `Alt + C` | Bulunduğunuz saniyenin linkini kopyalar |
| `Alt + Q` | Bulunduğunuz saniyenin QR kodunu kopyalar |

Aynı işlemler, kütüphane ve dil ayarı (Türkçe veya İngilizce) araç çubuğundaki eklenti penceresinde de var.

## Kurulum

1. Kodu alın: bu sayfada **Code > Download ZIP** seçip arşivi açın veya şu komutu çalıştırın:
   ```bash
   git clone https://github.com/ruhibekmezci/YouTubeLinker.git
   ```
2. Chrome'da `chrome://extensions` adresini açın.
3. Sağ üstten **Geliştirici modu**'nu açın.
4. **Paketlenmemiş öğe yükle**'ye tıklayıp `manifest.json` dosyasının bulunduğu klasörü seçin.
5. Önceden açık olan YouTube sekmelerini yenileyin.

**Güncelleme:** dosyaları aynı klasörde yenileriyle değiştirin, sonra eklenti kartındaki yenile simgesine tıklayın. Eklentiyi önce kaldırmayın, çünkü Chrome notlarınızı da siler. Yine de güncellemeden önce kütüphaneden yedek alın.

## Gizlilik

Notlar, açıklamalar ve ekran görüntüleri tarayıcınızda (`chrome.storage.local`) saklanır, hiçbir sunucuya gönderilmez. Ayrıntılar [gizlilik politikasında](privacy-policy.md).

| İzin | Neden gerekli? |
| :--- | :--- |
| `storage`, `unlimitedStorage` | Notları ve ekran görüntülerini cihazınızda saklamak |
| `clipboardWrite` | Link, kare ve QR kod kopyalamak |
| `activeTab` | Eklenti penceresinin açık olan YouTube sekmesiyle çalışması |

Eklenti yalnızca YouTube sayfalarında çalışır.

## Geliştirme

Derleme adımı olmayan sade JavaScript. Testleri `node tests/test_suite.js` ile çalıştırın.

Fikir ve hata bildirimlerinizi [Issues](https://github.com/ruhibekmezci/YouTubeLinker/issues) sayfasına yazabilirsiniz.

---

Bu projenin YouTube veya Google ile bir bağlantısı yoktur. GIF'lerdeki video bu sayfa için hazırlanmış bir demodur.
