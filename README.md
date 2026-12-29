# Bileklik Kontrol

Kapıdaki greeter doğum tarihini girer, uygulama takılacak yaş bilekliğini gösterir.
iPhone ve Android'de çalışır, ilk açılıştan sonra internet gerektirmez.
Girilen tarih kaydedilmez ve hiçbir yere gönderilmez.

| Tamamlanan yaş | Bileklik |
|---|---|
| 0-3 | Takılmaz |
| 4 | Kırmızı |
| 5 | Sarı |
| 6-7 | Yeşil |
| 8-11 | Mavi |
| 12+ | Takılmaz |

Kaynak: EK-2, revizyon 8 Eylül 2026. Kural değişirse `kurallar.js` içindeki tabloyu ve testi güncelleyin.

## Özellikler

- Gece modu telefonun ayarını izler. Bileklik renkleri iki modda da aynıdır.
- Kullanılırken ekran kapanmaz. 2 dakika dokunulmazsa girilen tarih silinir.
- Doğum günü olan misafirde küçük bir kutlama çıkar.

## Telefona kurma

- iPhone: adresi Safari'de aç, Paylaş, Ana Ekrana Ekle.
- Android: adresi Chrome'da aç, menü, Ana ekrana ekle.

Kurduktan sonra uygulamayı internet varken bir kez ana ekrandan aç.
Yaş, telefonun tarihine göre hesaplanır. Telefonda tarih otomatik ayarda olmalı.

## Android uygulaması

`android/` canlı siteyi açan küçük bir uygulamadır. Kural değişince APK yenilemek gerekmez, siteye ulaşılamazsa içindeki kopya açılır.

Derleme: `cd android && BILEKLIK_ANAHTAR=/yol/bileklik.jks BILEKLIK_SIFRE=... gradle assembleRelease`
Anahtar depoda durmaz. Kaybolursa yeni sürüm eskisinin üstüne kurulamaz.

## Test

`node --test tests/*.test.js`
