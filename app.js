const $ = id => document.getElementById(id);
const el = (t, metin, sinif) => { const e = document.createElement(t); if (metin !== undefined) e.textContent = metin; if (sinif) e.className = sinif; return e; };
const svg = y => { const s = document.createElement('span'); s.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${y}</svg>`; return s.firstChild; }; // yalnızca bu dosyadaki sabit çizimler

// ---- Varsayılan yazılar (yönetim panelinden değiştirilir) ----
const VARSAYILAN = {
  ad: 'Hydracraft', ip: 'mc.hydracraft.com', surum: '1.21.11 (Java)', duyuru: '',
  slogan: 'Kendi dünyanı kur, birlikte hayatta kal.', aciklama: 'Hydracraft, arkadaşlarınla uzun soluklu oynayabileceğin bir SMP sunucusu.',
  discord: '', instagram: '', youtube: '', tiktok: '', bedrockPort: '', zorluk: 'Normal', ekonomi: 'Oyuncular arası takas',
  mekanik: 'Tek bir dünyada kaynak topla, üssünü kur ve diğer oyuncularla ticaret yap. İster tek başına ister ekibinle oyna.',
  ozellikler: 'Tek hesap | Sitede açtığın hesapla oyuna da girersin.\nSandık sistemi | Aldığın eşyayı istediğin zaman etkinleştir.\nOynadıkça kredi | Oyunda geçirdiğin süre kredi kazandırır.\nEkibe katıl | Yetkili başvurusunu siteden yap.',
  sss: 'Sunucuya nasıl girerim? | Minecraft Java Edition\'da Çok Oyunculu > Sunucu Ekle yolunu aç, IP\'yi yapıştır ve bağlan.\nİlk girişte ne yapmalıyım? | /kayit şifre şifre yaz. Sitede kayıt olduysan /giris şifren yeterli.\nTelefondan (Bedrock) girebilir miyim? | {bedrock}',
  kurallar: 'Hile ve makro kullanmak yasaktır.\nDiğer oyunculara hakaret etmek yasaktır.\nBaşkalarının yapılarına zarar vermek yasaktır.\nReklam yapmak yasaktır.',
  hakkinda: 'Hydracraft bir SMP Minecraft sunucusudur.'
};
const SIMGE = ['<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>', '<path d="M3 9h18v11H3zM3 9l2-5h14l2 5M10 12h4"/>', '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', '<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>'];
const SOSYAL = { discord: '<path d="M7 7c3-1.5 7-1.5 10 0l3 10c-2 2-4 2-4 2l-1-2H9l-1 2s-2 0-4-2z"/><path d="M9 12h.1M15 12h.1"/>', instagram: '<rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17 7h.1"/>', youtube: '<rect x="3" y="6" width="18" height="12" rx="4"/><path d="M10 9l5 3-5 3z"/>', tiktok: '<path d="M14 4v11a4 4 0 1 1-4-4M14 4c0 3 2 5 5 5"/>' };

// ---- Sayfa yönlendirme ----
const GORUNUM = ['magaza', 'destek', 'giris', 'kayit', 'profil', 'sandik', 'basvuru'];
function sayfa() {
  const h = location.hash.slice(1), g = GORUNUM.includes(h);
  $('anasayfa').hidden = g; $('gorunum').hidden = !g;
  GORUNUM.forEach(id => $(id).classList.toggle('acik', id === h));
  document.querySelectorAll('#menu>a').forEach(a => a.classList.toggle('secili', a.hash === '#' + h));
  menu(false);
  if (g || !h || h === 'anasayfa') scrollTo(0, 0);
  else $(h)?.scrollIntoView();
}
function menu(acik) { $('menu').classList.toggle('acik', acik); $('menuAc').setAttribute('aria-expanded', acik); }
$('menuAc').onclick = () => menu(!$('menu').classList.contains('acik'));
$('menu').addEventListener('click', e => { if (e.target.closest('a')) menu(false); });
addEventListener('hashchange', sayfa); sayfa();
$('yil').textContent = new Date().getFullYear();

function bildir(m) { const b = $('bildirim'); b.textContent = m; b.classList.add('acik'); clearTimeout(bildir.t); bildir.t = setTimeout(() => b.classList.remove('acik'), 1800); }

let adres = '';
$('ipKutu').onclick = async () => {
  try { await navigator.clipboard.writeText(adres); bildir('IP Kopyalandı!'); }
  catch { prompt('Sunucu adresi:', adres); }
};

const satirlar = m => String(m).split('\n').map(s => s.trim()).filter(Boolean);
const ciftler = m => satirlar(m).map(s => { const i = s.indexOf('|'); return i < 0 ? [s, ''] : [s.slice(0, i).trim(), s.slice(i + 1).trim()]; });

function doldur(a) {
  adres = a.ip; $('ip').textContent = a.ip;
  document.title = a.ad + ' · SMP Minecraft Sunucusu';
  document.querySelectorAll('.sad').forEach(x => x.textContent = a.ad);
  for (const k of ['slogan', 'aciklama', 'surum', 'mekanik', 'zorluk', 'ekonomi', 'hakkinda']) $(k).textContent = a[k];
  $('duyuru').textContent = a.duyuru; $('duyuru').hidden = !a.duyuru;
  $('ozellikler').replaceChildren(...ciftler(a.ozellikler).map(([b, m], i) => { const k = el('div', undefined, 'kart'); k.append(svg(SIMGE[i % 4]), el('h3', b), el('p', m)); return k; }));
  const bedrock = a.bedrockPort ? `Evet. Sunucu adresi: ${a.ip}, port: ${a.bedrockPort}` : 'Bedrock bilgisi yakında eklenecek.';
  $('sssListe').replaceChildren(...ciftler(a.sss).map(([s, c]) => { const d = el('details'); d.append(el('summary', s), el('p', c.replace('{bedrock}', bedrock))); return d; }));
  $('kuralListe').replaceChildren(...satirlar(a.kurallar).map(s => el('li', s)));
  const guvenli = u => /^https:\/\//i.test(u || '');
  if (guvenli(a.discord)) {
    document.querySelectorAll('.dlink, .dlink2').forEach(x => { x.href = a.discord; x.target = '_blank'; x.rel = 'noopener'; x.hidden = false; });
    document.querySelector('.dyok').hidden = true;
  }
  $('sosyal').replaceChildren(...Object.keys(SOSYAL).filter(k => guvenli(a[k])).map(k => { const x = el('a'); x.href = a[k]; x.target = '_blank'; x.rel = 'noopener'; x.setAttribute('aria-label', k); x.append(svg(SOSYAL[k])); return x; }));
}

const RENK = ['#cbd5e1', '#5eead4', '#c4a1e8']; // Demir, Elmas, Netherite
function vipler(l) {
  // Paket özellikleri yan yana karşılaştırılır
  const tum = [...new Set(l.flatMap(v => satirlar(v.ozellikler)))];
  $('vipler').replaceChildren(...l.map((v, i) => {
    const k = el('article', undefined, 'kart vip'); k.style.setProperty('--renk', RENK[i % 3]);
    const u = el('ul'), benim = satirlar(v.ozellikler);
    tum.forEach(o => { const li = el('li', o, benim.includes(o) ? '' : 'yok'); li.append(el('b', benim.includes(o) ? '✓' : '—')); u.append(li); });
    const d = el('button', v.satilik ? 'Satın al' : 'Yakında', 'dugme'); d.disabled = !v.satilik;
    d.onclick = () => window.satinAl(v, d);
    k.append(el('h3', v.ad), el('span', v.satilik ? v.fiyat + ' kredi' : '—', 'fiyat'), u, d);
    return k;
  }));
  if (!l.length) $('vipler').append(el('p', 'VIP paketleri yakında.', 'bosfoto'));
}

// Ürün fotoğrafı (yoksa hiçbir şey eklenmez)
function urunResmi(kart, id, veriAl) {
  if (!id) return;
  const r = el('img', undefined, 'urunfoto'); r.alt = ''; kart.prepend(r);
  veriAl(id).then(v => r.src = v).catch(() => r.remove());
}

function galeri(l, veriAl) {
  if (!l.length) return $('fotolar').replaceChildren(el('div', 'Sunucu fotoğrafları yakında burada olacak.', 'bosfoto'));
  $('fotolar').replaceChildren(...l.map(f => {
    const k = el('figure'), r = el('img'); r.alt = f.aciklama || 'Sunucu fotoğrafı';
    k.append(r); if (f.aciklama) k.append(el('figcaption', f.aciklama));
    veriAl(f.id).then(v => r.src = v).catch(() => k.remove());
    r.onclick = () => { const p = el('div'); p.id = 'buyuk'; const b = el('img'); b.src = r.src; b.alt = r.alt; p.append(b); p.onclick = () => p.remove(); document.body.append(p); };
    return k;
  }));
}

(async () => {
  // Eski config.json'daki ayarlar, panelden kaydedilene kadar geçerli
  const eski = await fetch('config.json?v=' + Date.now(), { cache: 'no-store' }).then(r => r.json()).catch(() => ({}));
  const temel = { ...VARSAYILAN };
  for (const k of Object.keys(VARSAYILAN)) if (typeof eski[k] === 'string' && eski[k] && k !== 'kurallar') temel[k] = eski[k];
  doldur(temel);
  const servis = apiKur('ziyaretci', sessionStorage);
  let a = temel;
  try {
    const s = await servis('site');
    const resimAl = async id => (await servis('foto/' + id)).veri;
    a = { ...temel, ...s.ayar }; doldur(a); vipler(s.vip);
    s.vip.forEach((v, i) => urunResmi($('vipler').children[i], v.foto, resimAl));
    galeri(s.foto, async id => (await servis('foto/' + id)).veri);
    const logo = s.logo ? (await servis('foto/' + s.logo)).veri : null;
    if (logo) document.querySelectorAll('img.logo').forEach(i => i.src = logo);
  } catch { vipler([]); galeri([]); }
  if (GORUNUM.every(g => '#' + g !== location.hash)) sayfa();
  const durum = async () => {
    try {
      const d = await (await fetch('https://api.mcsrvstat.us/3/' + encodeURIComponent(a.ip))).json();
      $('nokta').className = d.online ? 'acik' : 'kapali';
      $('durum').textContent = d.online ? `Çevrimiçi: ${d.players.online} / ${d.players.max} oyuncu` : 'Sunucu şu an kapalı';
    } catch { $('durum').textContent = 'Sunucu durumu alınamadı'; }
  };
  durum(); setInterval(durum, 300000);
})();
