async function ciz() {
  const l = (await api('loglar')).reverse(), kok = $('icerik'); kok.textContent = '';
  const tur = el('select', {}, ...['hepsi', 'kayit', 'giris', 'hatali-giris', 'basvuru', 'satinalma', 'teslim', 'yonetim'].map(x => el('option', { textContent: x })));
  const ara = el('input', { placeholder: 'Oyuncu ara' });
  const t = el('table');
  const doldur = () => {
    t.textContent = ''; t.append(satir('th', 'Zaman', 'Tür', 'Kim', 'Ayrıntı'));
    l.filter(x => (tur.value === 'hepsi' || x.tur === tur.value) && x.kim.toLowerCase().includes(ara.value.toLowerCase()))
      .slice(0, 500).forEach(x => t.append(satir('td', zaman(x.zaman), x.tur, x.kim, x.ayrinti)));
  };
  tur.onchange = ara.oninput = doldur; doldur();
  kok.append(el('div', {}, tur, ' ', ara, ' ', dugme('Yenile', ciz), ' ', dugme('Logları temizle', async () => { if (confirm('Tüm loglar silinsin mi?')) { await api('log-temizle', {}); await ciz(); } })), el('div', { className: 'kart' }, t));
}
basla();
