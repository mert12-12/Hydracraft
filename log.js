const TURLER = { hepsi: 'Hepsi', kayit: 'Kayıt', giris: 'Giriş', 'hatali-giris': 'Hatalı giriş', satinalma: 'Satın alma', odeme: 'Ödeme', kredi: 'Kredi yükleme', teslim: 'Teslim', basvuru: 'Başvuru', yonetim: 'Panel işlemi' };
let suz = { tur: 'hepsi', ara: '', gun: '' };
async function ciz() {
  const l = (await api('loglar')).reverse(), kok = $('icerik'); kok.textContent = '';
  const gunu = t => new Date(t).toLocaleDateString('sv-SE');
  const bugun = l.filter(x => gunu(x.zaman) === gunu(Date.now()));
  const ozet = el('div', { className: 'sayilar' }, ...['kayit', 'giris', 'satinalma', 'kredi', 'hatali-giris'].map(k =>
    el('div', { className: 'kart' }, el('small', { textContent: 'Bugün: ' + TURLER[k] }), el('b', { textContent: bugun.filter(x => x.tur === k).length }))));
  const tur = el('select', {}, ...Object.entries(TURLER).map(([value, textContent]) => el('option', { value, textContent })));
  const ara = el('input', { type: 'text', placeholder: 'Oyuncu veya ayrıntı ara', value: suz.ara }); ara.style.width = 'auto';
  const gun = el('input', { type: 'date', value: suz.gun }); tur.value = suz.tur;
  const t = el('table'), sayi = el('p');
  let secili = [];
  const doldur = () => {
    suz = { tur: tur.value, ara: ara.value, gun: gun.value };
    const a = suz.ara.toLocaleLowerCase('tr');
    secili = l.filter(x => (suz.tur === 'hepsi' || x.tur === suz.tur) && (!suz.gun || gunu(x.zaman) === suz.gun) && (x.kim + ' ' + x.ayrinti).toLocaleLowerCase('tr').includes(a));
    sayi.textContent = secili.length + ' kayıt';
    t.textContent = ''; t.append(satir('th', 'Zaman', 'Tür', 'Kim', 'Ayrıntı'), ...secili.map(x => satir('td', zaman(x.zaman), TURLER[x.tur] || x.tur, x.kim, x.ayrinti)));
  };
  tur.onchange = ara.oninput = gun.onchange = doldur; doldur();
  const indir = () => {
    const h = v => '"' + String(v).replace(/^[=+\-@]/, "'$&").replaceAll('"', '""') + '"';
    const csv = '\ufeff' + [['Zaman', 'Tür', 'Kim', 'Ayrıntı'], ...secili.map(x => [zaman(x.zaman), TURLER[x.tur] || x.tur, x.kim, x.ayrinti])].map(r => r.map(h).join(';')).join('\n');
    const a = el('a', { href: URL.createObjectURL(new Blob([csv], { type: 'text/csv' })), download: 'loglar.csv' }); a.click();
  };
  kok.append(ozet, el('div', {}, tur, ' ', ara, ' ', gun, ' ', dugme('Yenile', ciz), ' ', dugme('Excel için indir', indir), ' ',
    dugme('Logları temizle', async () => { if (confirm('Tüm loglar silinsin mi?')) { await api('log-temizle', {}); await ciz(); } })), sayi, el('div', { className: 'kart' }, t));
}
basla();
