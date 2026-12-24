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
  const yeni = el('form', {}, ...[['ad', 'Ürün adı'], ['aciklama', 'Açıklama'], ['fiyat', 'Fiyat (kredi)'], ['komut', 'Konsol komutu, örnek: give {oyuncu} diamond 5']].map(([n, p]) => el('input', { name: n, placeholder: p, required: n !== 'aciklama' })), el('button', { className: 'dugme', textContent: 'Ürün ekle' }));
  yeni.onsubmit = async e => { e.preventDefault(); try { $('hata').textContent = ''; await yap('urun-ekle', Object.fromEntries(new FormData(yeni))); } catch (x) { $('hata').textContent = x.message; } };
  const ut = el('table', {}, satir('th', 'Ürün', 'Fiyat', 'Komut', ''));
  d.urunler.forEach(u => ut.append(satir('td', u.ad, String(u.fiyat), u.komut, dugme('Sil', () => yap('urun-sil', { id: u.id })))));
  const st = el('table', {}, satir('th', 'Oyuncu', 'Eşya', 'Durum', ''));
  d.sandik.forEach(x => st.append(satir('td', x.k, x.ad, x.durum, el('div', {}, dugme('Sandığa geri koy', async () => { if (confirm('Eşya tekrar etkinleştirilebilir olacak. Emin misin?')) await yap('sandik-islem', { id: x.id, islem: 'geri' }); }), dugme('Sil', async () => { if (confirm('Silinsin mi?')) await yap('sandik-islem', { id: x.id, islem: 'sil' }); })))));
  const miktar = el('input', { type: 'number', min: 0, max: 1000, value: d.odul || 1 });
  kok.append(
    el('div', { className: 'kart' }, el('h2', { textContent: 'Oynadıkça kredi' }),
      el('p', { textContent: d.odul ? `Açık: her 30 dakikada ${d.odul} kredi.` : 'Kapalı.' }), miktar,
      dugme(d.odul ? 'Kaydet' : 'Aç', () => yap('odul', { miktar: Number(miktar.value) })), ' ',
      ...(d.odul ? [dugme('Kapat', () => yap('odul', { miktar: 0 }))] : [])),
    el('div', { className: 'kart' }, el('h2', { textContent: 'Mağaza ürünleri' }), yeni, ut),
    el('div', { className: 'kart' }, el('h2', { textContent: 'Sandık kayıtları' }), st),
    el('div', { className: 'kart' }, el('h2', { textContent: 'Yetkili başvuruları' }), b),
    el('div', { className: 'kart' }, el('h2', { textContent: `Oyuncular (${d.oyuncular.length})` }), ara, t),
    el('div', { className: 'kart' }, el('h2', { textContent: 'Her şeyi sıfırla' }), dugme('Tüm hesapları sil', async () => { const s = prompt('Tüm hesaplar, başvurular ve loglar silinecek. Onaylamak için SIFIRLA yaz:'); if (s !== null) await yap('hepsini-sifirla', { onay: s }); })));
}
basla();
