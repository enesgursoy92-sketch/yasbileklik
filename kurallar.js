// Yaş bilekliği kuralları. Kaynak: EK-2, revizyon 8 Eylül 2026.
// Renk veya yaş aralığı değişirse yalnızca bu tabloyu güncelleyin.
const KURALLAR = [
  { min: 0, max: 3, kod: 'yok', ad: 'Bileklik Yok', grup: '0-3 yaş', selam: 'Minik misafirimiz hoş geldi!' },
  { min: 4, max: 4, kod: 'kirmizi', ad: 'Kırmızı', grup: '4 yaş', selam: 'Minik kahraman aramızda!' },
  { min: 5, max: 5, kod: 'sari', ad: 'Sarı', grup: '5 yaş', selam: 'Neşe kaynağımız geldi!' },
  { min: 6, max: 7, kod: 'yesil', ad: 'Yeşil', grup: '6-7 yaş', selam: 'Macera başlasın!' },
  { min: 8, max: 11, kod: 'mavi', ad: 'Mavi', grup: '8-11 yaş', selam: 'Bugün eğlence büyük!' },
  { min: 12, max: Infinity, kod: 'yok', ad: 'Bileklik Yok', grup: '12 yaş ve üzeri', selam: 'İyi eğlenceler!' },
];

// Tamamlanan yaş, telefonun yerel tarihine göre. Geçersiz tarihte { hata } döner.
function kontrolEt(gun, ay, yil, bugun = new Date()) {
  const d = new Date(yil, ay - 1, gun);
  if (yil < 1900 || d.getFullYear() !== yil || d.getMonth() !== ay - 1 || d.getDate() !== gun) {
    return { hata: 'Böyle bir tarih yok, kontrol edin.' };
  }
  if (d > bugun) return { hata: 'Gelecekten misafir mi? Kontrol edin.' };
  let yas = bugun.getFullYear() - yil;
  const ayFarki = bugun.getMonth() - (ay - 1);
  if (ayFarki < 0 || (ayFarki === 0 && bugun.getDate() < gun)) yas--;
  const dogumGunu = yas > 0 && ayFarki === 0 && bugun.getDate() === gun;
  return { yas, dogumGunu, kural: KURALLAR.find((k) => yas >= k.min && yas <= k.max) };
}

if (typeof module !== 'undefined') module.exports = { KURALLAR, kontrolEt };
