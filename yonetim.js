async function ciz() {
  const d = await api('oyuncular'), kok = $('icerik'); kok.textContent = '';
  const yap = async (yol, veri) => { await api(yol, veri); await ciz(); };
  const b = el('table', {}, satir('th', 'Oyuncu', 'Başvuru', 'Durum', 'İşlem'));
  d.basvurular.slice().reverse().forEach(x => b.append(satir('td', x.ad,
    el('div', {}, ...[`${zaman(x.zaman)}`, `Yaş: ${x.yas}`, `Discord: ${x.discord}`, `Deneyim: ${x.deneyim}`, `Neden: ${x.neden}`].map(m => el('div', { textContent: m }))),
    x.durum, el('div', {}, ...[['Kabul', 'kabul'], ['Reddet', 'red'], ['Sil', 'sil']].map(([a, i]) => dugme(a, () => yap('basvuru-islem', { id: x.id, islem: i })))))));
  const ara = el('input', { placeholder: 'Oyuncu ara', oninput: () => [...t.rows].slice(1).forEach(r => r.hidden = !r.cells[0].textContent.toLowerCase().includes(ara.value.toLowerCase())) });
  const t = el('table', {}, satir('th', 'Oyuncu', 'Süre', 'Kredi', 'İşlem'));
  d.oyuncular.forEach(o => {
    const islem = (i, deger) => yap('oyuncu-islem', { ad: o.ad, islem: i, deger });
    t.append(satir('td', o.ad, `${(o.saniye / 3600).toFixed(1)} sa`, String(o.kredi), el('div', {},
      dugme('Kredi', async () => { const n = prompt(o.ad + ' için yeni kredi:', o.kredi); if (n !== null) await islem('kredi', n); }),
      dugme('Yeni şifre', async () => { const s = prompt(o.ad + ' için yeni şifre:'); if (s) await islem('sifre', s); }),
      dugme('Sıfırla', async () => { if (confirm(o.ad + ': kredi ve süre sıfırlansın mı?')) await islem('sifirla'); }),
      dugme('Sil', async () => { if (confirm(o.ad + ' hesabı silinsin mi?')) await islem('sil'); }))));
  });
  kok.append(
    el('div', { className: 'kart' }, el('h2', { textContent: 'Yetkili başvuruları' }), b),
    el('div', { className: 'kart' }, el('h2', { textContent: `Oyuncular (${d.oyuncular.length})` }), ara, t),
    el('div', { className: 'kart' }, el('h2', { textContent: 'Her şeyi sıfırla' }), dugme('Tüm hesapları sil', async () => { const s = prompt('Tüm hesaplar, başvurular ve loglar silinecek. Onaylamak için SIFIRLA yaz:'); if (s !== null) await yap('hepsini-sifirla', { onay: s }); })));
}
basla();
