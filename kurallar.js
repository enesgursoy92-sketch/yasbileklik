// Yaş bilekliği kuralları. Kaynak: EK-2, revizyon 8 Eylül 2026.
// Renk veya yaş aralığı değişirse yalnızca bu tabloyu güncelleyin.
const KURALLAR = [
  { min: 0, max: 3, kod: 'yok', ad: 'Bileklik yok', grup: '0-3 yaş' },
  { min: 4, max: 4, kod: 'kirmizi', ad: 'Kırmızı', grup: '4 yaş' },
  { min: 5, max: 5, kod: 'sari', ad: 'Sarı', grup: '5 yaş' },
  { min: 6, max: 7, kod: 'yesil', ad: 'Yeşil', grup: '6-7 yaş' },
  { min: 8, max: 11, kod: 'mavi', ad: 'Mavi', grup: '8-11 yaş' },
  { min: 12, max: Infinity, kod: 'yok', ad: 'Bileklik yok', grup: '12 yaş ve üzeri' },
];

// Tamamlanan yaş, telefonun yerel tarihine göre. Geçersiz tarihte { hata } döner.
function kontrolEt(gun, ay, yil, bugun = new Date()) {
  const d = new Date(yil, ay - 1, gun);
  if (yil < 1900 || d.getFullYear() !== yil || d.getMonth() !== ay - 1 || d.getDate() !== gun) {
    return { hata: 'Böyle bir tarih yok, kontrol et' };
  }
  if (d > bugun) return { hata: 'Tarih gelecekte, kontrol et' };
  let yas = bugun.getFullYear() - yil;
  const ayFarki = bugun.getMonth() - (ay - 1);
  if (ayFarki < 0 || (ayFarki === 0 && bugun.getDate() < gun)) yas--;
  const dogumGunu = yas > 0 && ayFarki === 0 && bugun.getDate() === gun;
  return { yas, dogumGunu, kural: KURALLAR.find((k) => yas >= k.min && yas <= k.max) };
}

// Bugün her kurala giren doğum tarihleri: ilk ve son gün dahil. Açık uç null olur.
function araliklar(bugun = new Date()) {
  const [y, a, g] = [bugun.getFullYear(), bugun.getMonth(), bugun.getDate()];
  // Bugün en az `yas` yaşında olanların en geç doğum günü. 29 Şubat, artık olmayan yılda 28 Şubat olur.
  const sonGun = (yas, ek = 0) => {
    const d = new Date(y - yas, a, g);
    return d.getMonth() === a ? new Date(y - yas, a, g + ek) : new Date(y - yas, a, 28 + ek);
  };
  return KURALLAR.map((kural) => ({
    kural,
    ilk: kural.max === Infinity ? null : sonGun(kural.max + 1, 1),
    son: kural.min === 0 ? null : sonGun(kural.min),
  }));
}

if (typeof module !== 'undefined') module.exports = { KURALLAR, kontrolEt, araliklar };
