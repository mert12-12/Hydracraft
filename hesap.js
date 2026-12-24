(() => {
  const servis = apiKur('hesap', localStorage);
  const istek = (yol, veri) => servis('hesap/' + yol, veri);
  const $ = id => document.getElementById(id);
  const el = (t, m) => Object.assign(document.createElement(t), { textContent: m });
  const tarih = t => new Date(t).toLocaleDateString('tr-TR');
  const hataYaz = m => document.querySelectorAll('.hata').forEach(x => x.textContent = m);
  let ben = {};
  const perde = a => $('perde').hidden = !a;
  // VIP ve mağaza ürünleri aynı yoldan satın alınır
  window.satinAl = async (u, dugme) => {
    if (!ben.ad) return void (location.hash = 'giris');
    if (!confirm(`${u.ad}: ${u.fiyat} kredi. Satın alınsın mı?`)) return;
    dugme.disabled = true;
    const yaz = m => document.querySelectorAll('.mBilgi').forEach(x => x.textContent = m);
    try { await istek('satinal', { id: u.id, fiyat: u.fiyat }); await yenile(); yaz(u.ad + ' sandığına eklendi.'); bildir(u.ad + ' sandığına eklendi'); }
    catch (x) { yaz(x.message); bildir(x.message); }
    dugme.disabled = false;
  };
  async function urunler() {
    const l = await servis('urunler'); $('urunler').textContent = '';
    if (!l.length) return $('urunler').append(el('p', 'Mağazaya henüz ürün eklenmedi.'));
    l.forEach(u => {
      const k = el('div', ''); k.className = 'kart';
      const d = el('button', 'Satın al'); d.className = 'dugme'; d.onclick = () => window.satinAl(u, d);
      const f = el('span', u.fiyat + ' kredi'); f.className = 'fiyat';
      k.append(el('h2', u.ad), el('p', u.aciklama), f, d); $('urunler').append(k);
      urunResmi(k, u.foto, async id => (await servis('foto/' + id)).veri);
    });
  }
  async function sandik() {
    const l = await istek('sandik'); $('esyalar').textContent = '';
    if (!l.length) return $('esyalar').append(el('p', 'Sandığın boş.'));
    l.forEach(x => {
      const k = el('div', ''); k.className = 'kart';
      k.append(el('h2', x.ad), el('p', tarih(x.zaman)));
      const d = el('button', { bekliyor: 'Etkinleştir', istendi: 'Oyuna girince gelecek', veriliyor: 'Teslim ediliyor', teslim: 'Teslim edildi' }[x.durum]);
      d.className = 'dugme'; d.disabled = x.durum !== 'bekliyor';
      d.onclick = async () => { d.disabled = true; try { await istek('etkinlestir', { id: x.id }); await sandik(); } catch (e) { hataYaz(e.message); } };
      k.append(d); $('esyalar').append(k);
      urunResmi(k, x.foto, async id => (await servis('foto/' + id)).veri);
    });
  }
  async function yenile() {
    const b = await istek('ben'), var_ = !!b.ad;
    ben = b; perde(false);
    if (var_ && ['#giris', '#kayit'].includes(location.hash)) return void (location.hash = 'profil');
    if (!var_ && ['#profil', '#sandik'].includes(location.hash)) return void (location.hash = 'giris');
    $('nGiris').hidden = $('nKayit').hidden = var_; $('nProfil').hidden = !var_;
    $('profilim').hidden = !var_; $('basvuruForm').hidden = !var_; $('bGiris').hidden = var_;
    $('bDurum').textContent = ''; $('pBasvuru').textContent = '';
    if (!var_) return;
    $('cAd').textContent = b.ad; $('cHarf').textContent = b.ad[0].toUpperCase(); $('cKredi').textContent = b.kredi;
    $('cSure').textContent = `${Math.floor(b.saniye / 3600)} sa`;
    if (location.hash === '#sandik') await sandik();
    $('nProfil').textContent = b.ad; $('pAd').textContent = b.ad; $('pHarf').textContent = b.ad[0].toUpperCase();
    $('pKaynak').textContent = b.kaynak === 'oyun' ? 'Oyundan kayıt oldu' : 'Siteden kayıt oldu';
    $('pKredi').textContent = b.kredi; $('pKayit').textContent = tarih(b.kayit); $('pSon').textContent = tarih(b.sonGiris);
    $('pSure').textContent = `${Math.floor(b.saniye / 3600)} sa ${Math.floor(b.saniye % 3600 / 60)} dk`;
    const satirlar = b.basvurular.map(x => `${tarih(x.zaman)}: ${{ bekliyor: 'Bekliyor', kabul: 'Kabul edildi', red: 'Reddedildi' }[x.durum]}`);
    satirlar.forEach(m => $('bDurum').append(el('li', m)));
    (satirlar.length ? satirlar : ['Henüz başvurun yok.']).forEach(m => $('pBasvuru').append(el('li', m)));
  }
  const guncelle = () => Promise.all([yenile(), location.hash === '#magaza' ? urunler() : null]).catch(x => hataYaz(x.message));
  for (const tur of ['giris', 'kayit']) $(tur + 'Form').onsubmit = async e => {
    e.preventDefault(); hataYaz('');
    const v = Object.fromEntries(new FormData(e.target)), d = e.target.querySelector('button');
    if (tur === 'kayit' && v.sifre !== v.tekrar) return hataYaz('Şifreler aynı değil.');
    d.disabled = true;
    try { await istek(tur, { ad: v.ad.trim(), sifre: v.sifre }); e.target.reset(); location.hash = 'profil'; await yenile(); }
    catch (x) { hataYaz(x.message); }
    d.disabled = false;
  };
  $('cikis').onclick = async () => { try { await istek('cikis', {}); } finally { localStorage.removeItem('hesap'); location.hash = 'giris'; } };
  $('basvuruForm').onsubmit = async e => {
    e.preventDefault();
    try { await istek('basvuru', Object.fromEntries(new FormData(e.target))); e.target.reset(); $('bHata').textContent = 'Başvurun alındı.'; await yenile(); }
    catch (x) { $('bHata').textContent = x.message; }
  };
  $('nProfil').onclick = async () => { await yenile(); if (ben.ad) perde(true); };
  $('perde').onclick = e => { if (e.target.id === 'perde' || e.target.tagName === 'A') perde(false); };
  addEventListener('keydown', e => { if (e.key === 'Escape') perde(false); });
  $('cCikis').onclick = () => $('cikis').click();
  setInterval(() => { if (location.hash === '#sandik' && ben.ad && !document.hidden) sandik().catch(() => {}); }, 15000);
  addEventListener('hashchange', () => { hataYaz(''); document.querySelectorAll('.mBilgi').forEach(x => x.textContent = ''); $('bHata').textContent = ''; guncelle(); });
  guncelle();
})();
