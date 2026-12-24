(() => {
  const servis = apiKur('hesap', localStorage);
  const istek = (yol, veri) => servis('hesap/' + yol, veri);
  const $ = id => document.getElementById(id);
  const el = (t, m) => Object.assign(document.createElement(t), { textContent: m });
  const tarih = t => new Date(t).toLocaleDateString('tr-TR');
  const hataYaz = m => document.querySelectorAll('.hata').forEach(x => x.textContent = m);
  async function yenile() {
    const b = await istek('ben'), var_ = !!b.ad;
    if (var_ && ['#giris', '#kayit'].includes(location.hash)) return void (location.hash = 'profil');
    if (!var_ && location.hash === '#profil') return void (location.hash = 'giris');
    $('nGiris').hidden = $('nKayit').hidden = var_; $('nProfil').hidden = !var_;
    $('profilim').hidden = !var_; $('basvuruForm').hidden = !var_; $('bGiris').hidden = var_;
    $('bDurum').textContent = ''; $('pBasvuru').textContent = '';
    if (!var_) return;
    $('nProfil').textContent = b.ad; $('pAd').textContent = b.ad; $('pHarf').textContent = b.ad[0].toUpperCase();
    $('pKaynak').textContent = b.kaynak === 'oyun' ? 'Oyundan kayıt oldu' : 'Siteden kayıt oldu';
    $('pKredi').textContent = b.kredi; $('pKayit').textContent = tarih(b.kayit); $('pSon').textContent = tarih(b.sonGiris);
    $('pSure').textContent = `${Math.floor(b.saniye / 3600)} sa ${Math.floor(b.saniye % 3600 / 60)} dk`;
    const satirlar = b.basvurular.map(x => `${tarih(x.zaman)}: ${{ bekliyor: 'Bekliyor', kabul: 'Kabul edildi', red: 'Reddedildi' }[x.durum]}`);
    satirlar.forEach(m => $('bDurum').append(el('li', m)));
    (satirlar.length ? satirlar : ['Henüz başvurun yok.']).forEach(m => $('pBasvuru').append(el('li', m)));
  }
  const guncelle = () => yenile().catch(x => hataYaz(x.message));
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
  addEventListener('hashchange', () => { hataYaz(''); $('bHata').textContent = ''; guncelle(); });
  guncelle();
})();
