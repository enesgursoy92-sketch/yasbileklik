// Çalıştır: node --test tests/
const test = require('node:test');
const assert = require('node:assert');
const { kontrolEt } = require('../kurallar.js');

const bugun = new Date(2026, 11, 29, 14, 0);
const renk = (g, a, y, b = bugun) => kontrolEt(g, a, y, b).kural.kod;

test('her yaş doğru rengi verir', () => {
  const beklenen = ['yok', 'yok', 'yok', 'yok', 'kirmizi', 'sari', 'yesil', 'yesil',
    'mavi', 'mavi', 'mavi', 'mavi', 'yok', 'yok'];
  beklenen.forEach((kod, yas) => {
    const s = kontrolEt(29, 12, 2026 - yas, bugun);
    assert.equal(s.yas, yas);
    assert.equal(s.kural.kod, kod);
  });
});

test('doğum gününden bir gün önce yaş dolmamıştır', () => {
  assert.equal(renk(30, 12, 2022), 'yok');
  assert.equal(renk(30, 12, 2021), 'kirmizi');
  assert.equal(renk(30, 12, 2020), 'sari');
  assert.equal(renk(30, 12, 2018), 'yesil');
  assert.equal(renk(30, 12, 2014), 'mavi');
});

test('gece yarısından hemen sonra doğum günü sayılır', () => {
  assert.equal(renk(29, 12, 2022, new Date(2026, 11, 29, 0, 0, 0)), 'kirmizi');
});

test('29 Şubat doğumlu, artık olmayan yılda 1 Mart\'ta yaş alır', () => {
  assert.equal(kontrolEt(29, 2, 2020, new Date(2027, 1, 28)).yas, 6);
  assert.equal(kontrolEt(29, 2, 2020, new Date(2027, 2, 1)).yas, 7);
});

test('geçersiz ve gelecek tarihler reddedilir', () => {
  for (const [g, a, y] of [[31, 2, 2020], [29, 2, 2021], [0, 1, 2020], [1, 13, 2020], [1, 1, 20], [30, 12, 2026]]) {
    assert.ok(kontrolEt(g, a, y, bugun).hata, `${g}.${a}.${y}`);
  }
});

test('doğum günü yalnızca gününde kutlanır', () => {
  assert.equal(kontrolEt(29, 12, 2020, bugun).dogumGunu, true);
  assert.equal(kontrolEt(28, 12, 2020, bugun).dogumGunu, false);
  assert.equal(kontrolEt(29, 11, 2020, bugun).dogumGunu, false);
  assert.equal(kontrolEt(29, 12, 2026, bugun).dogumGunu, false);
});
