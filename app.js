const $ = id => document.getElementById(id);
const $$ = s => document.querySelectorAll(s);
const el = (t, metin, sinif) => { const e = document.createElement(t); if (metin !== undefined) e.textContent = metin; if (sinif) e.className = sinif; return e; };
// Birdflop renk kodlu ismi renkli gösterir
const sade = s => String(s || '').replace(/<\/?#[0-9a-f]{6}>|[&§]#[0-9a-f]{6}|[&§][0-9a-fk-orx]/gi, '');
const MC = ['000', '00a', '0a0', '0aa', 'a00', 'a0a', 'fa0', 'aaa', '555', '55f', '5f5', '5ff', 'f55', 'f5f', 'ff5', 'fff'];
const renkli = (t, ad) => {
  const e = el(t); let renk = '', bicim = new Set();
  const m = String(ad || '').replace(/[&§]x((?:[&§][0-9a-f]){6})/gi, (_, x) => '&#' + x.replace(/[&§]/g, ''));
  for (const p of m.split(/(<\/?#[0-9a-f]{6}>|[&§]#[0-9a-f]{6}|[&§][0-9a-fk-or])/i)) {
    const hex = p.match(/^(?:<|[&§])#([0-9a-f]{6})>?$/i), kod = p.match(/^[&§]([0-9a-fk-or])$/i)?.[1].toLowerCase();
    if (hex) renk = '#' + hex[1];
    else if (p.startsWith('</#')) renk = '';
    else if (kod) { if ('lmno'.includes(kod)) bicim.add(kod); else if (kod !== 'k') { renk = kod === 'r' ? '' : '#' + MC[parseInt(kod, 16)]; bicim = new Set(); } }
    else if (p) {
      const x = el('span', p); x.style.color = renk;
      if (bicim.has('l')) x.style.fontWeight = '900';
      if (bicim.has('o')) x.style.fontStyle = 'italic';
      x.style.textDecoration = [bicim.has('n') && 'underline', bicim.has('m') && 'line-through'].filter(Boolean).join(' ');
      e.append(x);
    }
  }
  return e;
};
const tarih = t => new Date(t).toLocaleDateString('tr-TR');
const sure = s => `${Math.floor(s / 3600)} sa ${Math.floor(s % 3600 / 60)} dk`;
const guvenli = u => /^https:\/\//i.test(u || '');

const servis = apiKur('hesap', localStorage);
const istek = (yol, veri) => servis('hesap/' + yol, veri);
const resim = id => servis('foto/' + id).then(x => x.veri);

const ONIZLEME = new URLSearchParams(location.search).has('onizleme');
let ayar = { ...VARSAYILAN }, veri = { vip: [], urunler: [], paketler: [], foto: [], gorsel: {}, odemeAcik: false }, ben = {}, kategori = 'Tümü';

function bildir(m) { const b = $('bildirim'); b.textContent = m; b.classList.add('acik'); clearTimeout(bildir.t); bildir.t = setTimeout(() => b.classList.remove('acik'), 2600); }
const bilgi = m => $$('.mBilgi').forEach(x => x.textContent = m);
const hataYaz = m => $$('.hata').forEach(x => x.textContent = m);

// Fotoğraf sonradan yüklenir; alınamazsa kaldırılır
function fotografEkle(kart, id) {
  if (!id) return;
  const r = el('img', undefined, 'urunfoto'); r.alt = ''; kart.prepend(r);
  resim(id).then(v => r.src = v).catch(() => r.remove());
}

// ---- Ayarları sayfaya uygula ----
const KARTLAR = { magaza: 'm_magaza', kredi: 'm_kredi', siralama: 'm_siralama', sandik: 'm_sandik', destek: 'm_destek', basvuru: 'm_basvuru' };
const gorselOnbellek = new Map();
const gorselAl = id => { if (!gorselOnbellek.has(id)) gorselOnbellek.set(id, resim(id)); return gorselOnbellek.get(id); };

function uygula() {
  const a = ayar;
  document.title = a.ad + ' · Minecraft Sunucusu';
  $$('.sad').forEach(x => x.textContent = a.ad);
  $$('[data-yaz]').forEach(x => x.textContent = a[x.dataset.yaz]);
  if (/^#[0-9a-f]{6}$/i.test(a.renk)) document.documentElement.style.setProperty('--ana', a.renk);
  if (/^#[0-9a-f]{6}$/i.test(a.zemin)) document.documentElement.style.setProperty('--zemin', a.zemin);
  $('duyuru').textContent = a.duyuru; $('duyuru').hidden = !a.duyuru;
  $$('[data-m]').forEach(x => { const m = a['m_' + x.dataset.m]; x.textContent = m; x.hidden = !m; x.dataset.k = 'm_' + x.dataset.m; });
  $$('[data-h]').forEach(x => {
    const k = x.dataset.h; x.hidden = !a[KARTLAR[k]]; x.dataset.k = `k_${k} ${k}`;
    x.replaceChildren(el('b', a[KARTLAR[k]]), el('span', a['k_' + k]));
    if (veri.gorsel[k]) gorselAl(veri.gorsel[k]).then(v => x.style.setProperty('--resim', `url("${v}")`)).catch(() => {});
    else x.style.removeProperty('--resim');
  });
  $('ipJava').textContent = a.ip + (a.port ? ':' + a.port : '');
  $('bedrockKutu').hidden = !a.bedrockPort; $('ipBedrock').textContent = a.ip + ':' + a.bedrockPort;
  $$('.dlink').forEach(x => { x.hidden = !guvenli(a.discord); if (guvenli(a.discord)) { x.href = a.discord; x.target = '_blank'; x.rel = 'noopener'; } });
  $$('.sosyal').forEach(s => s.replaceChildren(...[['discord', 'Discord'], ['youtube', 'YouTube'], ['instagram', 'Instagram'], ['tiktok', 'TikTok']].filter(([k]) => guvenli(a[k])).map(([k, ad]) => Object.assign(el('a', ad), { href: a[k], target: '_blank', rel: 'noopener' }))));
  $$('.eposta').forEach(x => x.textContent = a.eposta);

  const logo = veri.gorsel.logo || veri.logo;
  (logo ? gorselAl(logo) : Promise.resolve('logo.png')).then(v => $$('img.logo').forEach(i => i.src = v)).catch(() => {});
  (veri.gorsel.arkaplan ? gorselAl(veri.gorsel.arkaplan) : Promise.resolve('img-1798075990428.jpg')).then(v => document.querySelector('.hero').style.setProperty('--resim', `url("${v}")`)).catch(() => {});

  urunleriCiz(); paketleriCiz(); galeriCiz(); sepetCiz(); yonlendir(false); discordSay();
}

// ---- Yönlendirme ----
const YAZILAR = { wiki: ['m_wiki', 's_wiki'], nasil: ['m_nasil', 's_nasil'], destek: ['m_destek', 's_destek'], iletisim: ['İletişim', 's_iletisim'], mesafeli: ['Mesafeli Satış Sözleşmesi', 's_mesafeli'], uyelik: ['Üyelik Sözleşmesi', 's_uyelik'], gizlilik: ['Gizlilik Sözleşmesi', 's_gizlilik'], kvkk: ['KVKK Aydınlatma Metni', 's_kvkk'] };
function yaziCiz(h) {
  const [baslik, k] = YAZILAR[h], kok = $('yaziIcerik');
  $('yaziBaslik').textContent = ayar[baslik] ?? baslik;
  kok.dataset.k = k; kok.textContent = '';
  (ayar[k] || 'Bu sayfanın metni henüz eklenmedi.').split('\n').forEach(s => { if (s.trim()) kok.append(s.startsWith('## ') ? el('h2', s.slice(3)) : el('p', s)); });
  if (h === 'nasil' && ayar.kurallar.trim()) {
    const o = el('ol'); o.dataset.k = 'kurallar'; o.append(...ayar.kurallar.split('\n').filter(s => s.trim()).map(s => el('li', s)));
    kok.append(el('h2', 'Kurallar'), o);
  }
  if (h === 'destek' && guvenli(ayar.discord)) kok.append(Object.assign(el('a', "Discord'a git", 'dugme'), { href: ayar.discord, target: '_blank', rel: 'noopener' }));
}
function yonlendir(kaydir = true) {
  const h = location.hash.slice(1), hedef = YAZILAR[h] ? 'yazi' : h;
  let bulundu = false;
  $$('[data-sayfa]').forEach(s => { s.hidden = s.dataset.sayfa !== hedef; if (!s.hidden) bulundu = true; });
  if (!bulundu) document.querySelector('[data-sayfa=""]').hidden = false;
  if (YAZILAR[h]) yaziCiz(h);
  $$('#menu>a').forEach(a => a.classList.toggle('secili', a.hash === '#' + h));
  menu(false);
  if (kaydir) scrollTo(0, 0);
}
function menu(acik) { $('menu').classList.toggle('acik', acik); $('menuAc').setAttribute('aria-expanded', acik); }
$('menuAc').onclick = () => menu(!$('menu').classList.contains('acik'));

// ---- Mağaza ve sepet ----
const urunBul = id => veri.urunler.find(u => u.id === id) || veri.vip.find(v => v.id === id && v.satilik);
const sepetAl = () => { try { const l = JSON.parse(localStorage.getItem('sepet')); return Array.isArray(l) ? l : []; } catch { return []; } };
let sepetYedek = null;
const sepet = () => sepetYedek ?? sepetAl();
function sepetYaz(l) { try { localStorage.setItem('sepet', JSON.stringify(l)); sepetYedek = null; } catch { sepetYedek = l; } sepetCiz(); }

function urunKarti(u, vip) {
  const k = el('article', undefined, 'kart urun' + (vip ? ' vip' : '')), d = el('button', vip && !u.satilik ? 'Yakında' : 'Sepete ekle', 'dugme');
  d.disabled = !!vip && !u.satilik;
  d.onclick = () => { sepetYaz([...sepet(), u.id]); bildir(sade(u.ad) + ' sepete eklendi'); };
  k.append(renkli('h2', u.ad));
  if (vip) { const l = el('ul'); l.append(...String(u.ozellikler).split('\n').filter(s => s.trim()).map(s => el('li', s))); k.append(l); }
  else k.append(el('p', u.aciklama));
  k.append(el('span', vip && !u.satilik ? '' : `${u.fiyat} ${ayar.parabirimi}`, 'fiyat'), d);
  fotografEkle(k, u.foto);
  return k;
}
function urunleriCiz() {
  const kategoriler = ['Tümü', ...(veri.vip.length ? ['VIP'] : []), ...new Set(veri.urunler.map(u => u.kategori).filter(k => k && k !== 'VIP'))];
  if (!kategoriler.includes(kategori)) kategori = 'Tümü';
  $('kategoriler').replaceChildren(...kategoriler.map(k => Object.assign(el('button', k, k === kategori ? 'secili' : ''), { onclick: () => { kategori = k; urunleriCiz(); } })));
  const kartlar = [
    ...(kategori === 'Tümü' || kategori === 'VIP' ? veri.vip.map(v => urunKarti(v, true)) : []),
    ...veri.urunler.filter(u => kategori === 'Tümü' || u.kategori === kategori).map(u => urunKarti(u))
  ];
  $('urunler').replaceChildren(...(kartlar.length ? kartlar : [el('p', 'Mağazaya henüz ürün eklenmedi.', 'bos')]));
}
function sepetCiz() {
  const tum = sepet(), l = tum.map(urunBul).filter(Boolean);
  $('sepetSayi').textContent = tum.length;
  const kok = $('sepetListe'); kok.textContent = '';
  if (!l.length) return kok.append(el('p', 'Sepetin boş.'), Object.assign(el('a', 'Mağazaya git', 'dugme'), { href: '#magaza' }));
  l.forEach((u, i) => {
    const s = el('div', undefined, 'sepetsatir'), sil = el('button', 'Çıkar', 'dugme cizgi');
    sil.onclick = () => { const y = l.map(x => x.id); y.splice(i, 1); sepetYaz(y); };
    s.append(renkli('b', u.ad), el('span', `${u.fiyat} ${ayar.parabirimi}`), sil); kok.append(s);
  });
  const toplam = l.reduce((t, u) => t + u.fiyat, 0), al = el('button', 'Satın al', 'dugme');
  al.onclick = async () => {
    if (!ben.ad) return void (location.hash = 'giris');
    if (ben.kredi < toplam) return bilgi(`${ayar.parabirimi} bakiyen yetmiyor. Toplam ${toplam}, sende ${ben.kredi}.`);
    if (!confirm(`${l.length} ürün, toplam ${toplam} ${ayar.parabirimi}. Satın alınsın mı?`)) return;
    al.disabled = true;
    const kalan = l.map(u => u.id);
    try {
      for (const u of l) { await istek('satinal', { id: u.id, fiyat: u.fiyat }); kalan.shift(); }
      bilgi('Aldıkların sandığına eklendi.');
    } catch (e) { bilgi(e.message); }
    sepetYaz(kalan); await yenile().catch(() => {});
  };
  kok.append(el('p', `Toplam: ${toplam} ${ayar.parabirimi}`, 'fiyat'), al);
}

// ---- Kredi ----
function paketleriCiz() {
  $('paketler').replaceChildren(...veri.paketler.map(p => {
    const k = el('article', undefined, 'kart urun' + (p.onerilen ? ' onerilen' : ''));
    if (p.onerilen) k.append(el('small', 'En çok tercih edilen', 'rozet'));
    k.append(el('h2', p.ad), el('p', `${p.kredi} ${ayar.parabirimi}` + (p.kredi > p.tl ? ` (+${p.kredi - p.tl} bonus)` : '')), el('span', p.tl + ' TL', 'fiyat'));
    const d = el('button', veri.odemeAcik ? "Shopier ile öde" : 'Yakında', 'dugme'); d.disabled = !veri.odemeAcik;
    d.onclick = async () => {
      if (!ben.ad) return void (location.hash = 'giris');
      d.disabled = true; bilgi('Ödeme sayfası açılıyor...');
      try { const r = await istek('kredi-al', { paket: p.id }); location.assign(r.url); }
      catch (e) { bilgi(e.message); d.disabled = false; }
    };
    k.append(d); fotografEkle(k, p.foto); return k;
  }));
}
async function odemeler() {
  const l = ben.ad ? await istek('odemelerim') : [];
  $('odemelerim').hidden = !l.length;
  const AD = { bekliyor: 'Ödeme bekleniyor', odendi: 'Kredi yüklendi', iptal: 'İptal edildi', incele: 'Yetkili inceliyor' };
  $('odemelerim').querySelector('ul').replaceChildren(...l.map(x => el('li', `${tarih(x.zaman)}: ${x.tl} TL, ${x.kredi} ${ayar.parabirimi}. ${AD[x.durum]}`)));
}

// ---- Sandık, sıralama, galeri ----
async function sandik() {
  const l = await istek('sandik'); $('esyalar').textContent = '';
  if (!l.length) return $('esyalar').append(el('p', 'Sandığın boş.', 'bos'));
  l.forEach(x => {
    const k = el('article', undefined, 'kart urun');
    const d = el('button', { bekliyor: 'Etkinleştir', istendi: 'Oyuna girince gelecek', veriliyor: 'Teslim ediliyor', teslim: 'Teslim edildi' }[x.durum], 'dugme');
    d.disabled = x.durum !== 'bekliyor';
    d.onclick = async () => { d.disabled = true; try { await istek('etkinlestir', { id: x.id }); await sandik(); } catch (e) { hataYaz(e.message); } };
    k.append(renkli('h2', x.ad), el('p', tarih(x.zaman)), d); fotografEkle(k, x.foto); $('esyalar').append(k);
  });
}
async function siralama() {
  const s = await servis('siralama');
  const yaz = (id, l, f) => $(id).replaceChildren(...(l.length ? l.map(x => { const li = el('li'); li.append(el('b', x.ad), el('span', f(x))); return li; }) : [el('p', 'Henüz kimse yok.', 'bos')]));
  yaz('sSure', s.sure, x => sure(x.saniye)); yaz('sDestek', s.destek, x => x.tl + ' TL');
}
function galeriCiz() {
  $('galeriBolum').hidden = !veri.foto.length;
  $('fotolar').replaceChildren(...veri.foto.map(f => {
    const k = el('figure'), r = el('img'); r.alt = f.aciklama || 'Sunucu fotoğrafı';
    k.append(r); if (f.aciklama) k.append(el('figcaption', f.aciklama));
    gorselAl(f.id).then(v => r.src = v).catch(() => k.remove());
    r.onclick = () => { const p = el('div'); p.id = 'buyuk'; const b = el('img'); b.src = r.src; b.alt = r.alt; p.append(b); p.onclick = () => p.remove(); document.body.append(p); };
    return k;
  }));
}

// ---- Discord üye sayısı ve sunucu durumu ----
let dcKod = '';
async function discordSay() {
  const kod = (ayar.discord.match(/(?:discord\.gg|discord\.com\/invite)\/([\w-]+)/) || [])[1];
  if (!kod || kod === dcKod) return; dcKod = kod;
  try {
    const d = await (await fetch(`https://discord.com/api/v9/invites/${kod}?with_counts=true`)).json();
    if (d.approximate_member_count) { $('dcUye').textContent = d.approximate_member_count + ' üye'; $('dcCevrimici').textContent = d.approximate_presence_count + ' kişi çevrimiçi'; }
  } catch {}
}
async function sunucuDurumu() {
  if (!ayar.ip.includes('.') || ayar.ip.includes('...')) return void ($('durum').textContent = 'Sunucu adresi yakında açıklanacak');
  try {
    const d = await (await fetch('https://api.mcsrvstat.us/3/' + encodeURIComponent(ayar.ip + (ayar.port ? ':' + ayar.port : '')))).json();
    $('nokta').className = d.online ? 'acik' : 'kapali';
    $('durum').textContent = d.online ? `${d.players.online} / ${d.players.max} oyuncu çevrimiçi` : 'Sunucu şu an kapalı';
  } catch { $('durum').textContent = 'Sunucu durumu alınamadı'; }
}
$$('[data-kopya]').forEach(b => b.onclick = async () => {
  const adres = $(b.dataset.kopya === 'java' ? 'ipJava' : 'ipBedrock').textContent;
  try { await navigator.clipboard.writeText(adres); bildir('Adres kopyalandı'); } catch { prompt('Sunucu adresi:', adres); }
});

// ---- Hesap ----
async function yenile() {
  const b = await istek('ben'), var_ = !!b.ad, h = location.hash;
  ben = b;
  if (var_ && ['#giris', '#kayit'].includes(h)) return void (location.hash = 'profil');
  if (!var_ && ['#profil', '#sandik'].includes(h)) return void (location.hash = 'giris');
  $('nGiris').hidden = $('nKayit').hidden = var_; $('nProfil').hidden = !var_;
  $('profilim').hidden = !var_; $('basvuruForm').hidden = !var_; $('bGiris').hidden = var_;
  $('bDurum').textContent = ''; $('pBasvuru').textContent = '';
  if (h === '#kredi') await odemeler();
  if (!var_) return;
  $('nProfil').textContent = `${b.ad} (${b.kredi})`; $('pAd').textContent = b.ad;
  $('pKafa').src = `https://mc-heads.net/avatar/${encodeURIComponent(b.ad)}/70`;
  $('pKaynak').textContent = b.kaynak === 'oyun' ? 'Oyundan kayıt oldu' : 'Siteden kayıt oldu';
  $('pKredi').textContent = b.kredi; $('pKayit').textContent = tarih(b.kayit); $('pSon').textContent = tarih(b.sonGiris);
  $('pSure').textContent = sure(b.saniye);
  const satirlar = b.basvurular.map(x => `${tarih(x.zaman)}: ${{ bekliyor: 'Bekliyor', kabul: 'Kabul edildi', red: 'Reddedildi' }[x.durum]}`);
  satirlar.forEach(m => $('bDurum').append(el('li', m)));
  (satirlar.length ? satirlar : ['Henüz başvurun yok.']).forEach(m => $('pBasvuru').append(el('li', m)));
  if (h === '#sandik') await sandik();
}
const guncelle = () => Promise.all([yenile(), location.hash === '#siralama' ? siralama() : null]).catch(x => hataYaz(x.message));

for (const tur of ['giris', 'kayit']) $(tur + 'Form').onsubmit = async e => {
  e.preventDefault(); hataYaz('');
  const v = Object.fromEntries(new FormData(e.target)), d = e.target.querySelector('button');
  if (tur === 'kayit' && v.sifre !== v.tekrar) return hataYaz('Şifreler aynı değil.');
  d.disabled = true;
  try { await istek(tur, { ad: v.ad.trim(), sifre: v.sifre }); e.target.reset(); location.hash = 'profil'; await yenile(); }
  catch (x) { hataYaz(x.message); }
  d.disabled = false;
};
$('cikis').onclick = async () => { try { await istek('cikis', {}); } finally { try { localStorage.removeItem('hesap'); } catch {} location.hash = 'giris'; } };
$('basvuruForm').onsubmit = async e => {
  e.preventDefault();
  try { await istek('basvuru', Object.fromEntries(new FormData(e.target))); e.target.reset(); $('bHata').textContent = 'Başvurun alındı.'; await yenile(); }
  catch (x) { $('bHata').textContent = x.message; }
};
addEventListener('hashchange', () => { hataYaz(''); bilgi(''); $('bHata').textContent = ''; yonlendir(); guncelle(); });
setInterval(() => {
  if (document.hidden || !ben.ad) return;
  if (location.hash === '#sandik') sandik().catch(() => {});
  if (location.hash === '#kredi') yenile().catch(() => {});
}, 15000);

// ---- Panel önizlemesi: kaydedilmemiş değişiklikleri göster, seçilen yeri işaretle ----
if (ONIZLEME) addEventListener('message', e => {
  if (e.origin !== location.origin || !e.data?.ayar) return;
  ayar = { ...VARSAYILAN, ...e.data.ayar };
  if (location.hash !== '#' + e.data.sayfa && !(e.data.sayfa === '' && !location.hash)) location.hash = e.data.sayfa;
  uygula();
  $$('.isaretli').forEach(x => x.classList.remove('isaretli'));
  setTimeout(() => {
    const h = e.data.vurgula && [...$$(`[data-k~="${CSS.escape(e.data.vurgula)}"]`)].find(x => x.offsetParent !== null);
    if (h) { h.classList.add('isaretli'); h.scrollIntoView({ block: 'center' }); }
  }, 60);
});

(async () => {
  $('yil').textContent = new Date().getFullYear();
  // config.json'daki eski değerler, panelden kaydedilene kadar geçerli
  const eski = await fetch('config.json?v=' + Date.now(), { cache: 'no-store' }).then(r => r.json()).catch(() => ({}));
  for (const k of ['ad', 'discord', 'youtube', 'instagram', 'tiktok', 'hakkinda', 'ip']) if (eski[k]) ayar[k] = String(eski[k]);
  uygula();
  try {
    const s = await servis('site');
    veri = { ...veri, ...s };
    ayar = { ...ayar, ...s.ayar };
    uygula();
  } catch { bildir('Sunucu bilgileri alınamadı, sayfayı yenile.'); }
  if (ONIZLEME) parent.postMessage('hazir', location.origin);
  guncelle(); sunucuDurumu(); setInterval(sunucuDurumu, 300000);
})();
