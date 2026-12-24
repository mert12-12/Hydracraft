const $ = id => document.getElementById(id);
const el = (t, metin, sinif) => { const e = document.createElement(t); if (metin) e.textContent = metin; if (sinif) e.className = sinif; return e; };

function sayfa() {
  const h = location.hash.slice(1);
  const id = ['magaza', 'rehber', 'kurallar', 'destek', 'giris', 'kayit', 'profil', 'basvuru'].includes(h) ? h : 'anasayfa';
  document.querySelectorAll('main>section').forEach(s => s.classList.toggle('acik', s.id === id));
  document.querySelectorAll('nav a').forEach(a => a.classList.toggle('secili', a.hash === '#' + id));
  scrollTo(0, 0);
}
addEventListener('hashchange', sayfa); sayfa();

function liste(id, dizi, alt) {
  if (!dizi.length) return $(id).append(el('li', 'Henüz kayıt yok.', 'bos'));
  dizi.forEach((o, i) => {
    const li = el('li'), d = el('div', o.ad);
    d.append(el('small', alt(o, i)));
    li.append(el('i', (o.ad || '?')[0].toUpperCase()), d); $(id).append(li);
  });
}

(async () => {
  const c = await (await fetch('config.json?v=' + Date.now(), { cache: 'no-store' })).json();
  document.title = c.ad;
  document.documentElement.style.setProperty('--renk', c.renk);
  ['ad', 'ad2', 'ad3'].forEach(i => $(i).textContent = c.ad);
  const adres = c.port === 25565 ? c.ip : c.ip + ':' + c.port;
  $('ip').textContent = adres; $('hakkinda').textContent = c.hakkinda;
  if (c.duyuru) { $('duyuru').textContent = c.duyuru; $('duyuru').hidden = false; }
  if (c.logo) { $('logo').src = c.logo; $('logo').hidden = false; }
  if (c.arkaplan) document.body.style.backgroundImage = `url("${encodeURI(c.arkaplan)}")`;
  if (c.anaGorsel) $('buyuk').style.backgroundImage = `url("${encodeURI(c.anaGorsel)}")`;
  if (c.discord) ['dc', 'dc2'].forEach(i => { $(i).href = c.discord; $(i).hidden = false; });
  for (const [k, ad] of [['discord', 'Discord'], ['instagram', 'Instagram'], ['youtube', 'YouTube'], ['tiktok', 'TikTok']])
    if (c[k]) { const a = el('a', ad); a.href = c[k]; a.target = '_blank'; a.rel = 'noopener'; $('sosyal').append(a); }

  const kopyala = async () => {
    const eski = $('ip').textContent;
    try { await navigator.clipboard.writeText(adres); $('ip').textContent = 'Kopyalandı'; setTimeout(() => $('ip').textContent = adres, 1500); }
    catch { prompt('IP adresi:', eski); }
  };
  $('kopyala').onclick = $('buyuk').onclick = kopyala;

  liste('liderler', c.liderler, (o, i) => `${i + 1}. sıra${o.not ? ' · ' + o.not : ''}`);
  liste('alisverisler', c.alisverisler, o => o.not || '');
  for (const [id, m] of [['rehberListe', c.rehber], ['kuralListe', c.kurallar]])
    m.split('\n').filter(s => s.trim()).forEach(s => $(id).append(el('li', s)));
  if (!c.urunler.length) $('urunler').append(el('p', 'Mağazaya henüz ürün eklenmedi.', 'kart'));
  c.urunler.forEach(u => {
    const k = el('div', '', 'kart');
    k.append(el('h2', u.ad), el('p', u.aciklama), el('span', u.fiyat, 'fiyat'));
    if (c.discord) { const a = el('a', "Discord'dan satın al", 'dugme'); a.href = c.discord; a.target = '_blank'; a.rel = 'noopener'; k.append(a); }
    $('urunler').append(k);
  });

  const durum = async () => {
    try {
      const d = await (await fetch('https://api.mcsrvstat.us/3/' + encodeURIComponent(adres))).json();
      $('durum').textContent = d.online ? `${d.players.online} / ${d.players.max} oyuncu çevrimiçi` : 'Sunucu şu an kapalı';
    } catch { $('durum').textContent = 'Durum alınamadı'; }
  };
  durum(); setInterval(durum, 300000);
})();
