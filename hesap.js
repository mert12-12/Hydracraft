(() => {
  const servis = apiKur('hesap', localStorage);
  const istek = (yol, veri) => servis('hesap/' + yol, veri);
  const $ = id => document.getElementById(id);
  const tarih = t => new Date(t).toLocaleDateString('tr-TR');
  async function yenile() {
    const b = await istek('ben'), var_ = !!b.ad;
    $('girisForm').hidden = var_; $('profilim').hidden = !var_;
    $('basvuruForm').hidden = !var_; $('bGiris').hidden = var_;
    $('profilLink').textContent = var_ ? b.ad : 'Giriş / Kayıt';
    $('bDurum').textContent = '';
    if (!var_) return;
    $('pAd').textContent = b.ad; $('pKredi').textContent = b.kredi; $('pKayit').textContent = tarih(b.kayit);
    $('pSure').textContent = `${Math.floor(b.saniye / 3600)} sa ${Math.floor(b.saniye % 3600 / 60)} dk`;
    b.basvurular.forEach(x => $('bDurum').append(el('li', `${tarih(x.zaman)}: ${{ bekliyor: 'Bekliyor', kabul: 'Kabul edildi', red: 'Reddedildi' }[x.durum]}`)));
  }
  $('girisForm').onsubmit = async e => {
    e.preventDefault(); $('hHata').textContent = '';
    try { await istek(e.submitter?.value || 'giris', Object.fromEntries(new FormData(e.target))); e.target.reset(); await yenile(); }
    catch (x) { $('hHata').textContent = x.message; }
  };
  $('cikis').onclick = async () => { try { await istek('cikis', {}); } finally { localStorage.removeItem('hesap'); await yenile(); } };
  $('basvuruForm').onsubmit = async e => {
    e.preventDefault();
    try { await istek('basvuru', Object.fromEntries(new FormData(e.target))); e.target.reset(); $('bHata').textContent = 'Başvurun alındı.'; await yenile(); }
    catch (x) { $('bHata').textContent = x.message; }
  };
  addEventListener('hashchange', () => { $('hHata').textContent = $('bHata').textContent = ''; yenile().catch(x => $('hHata').textContent = x.message); });
  yenile().catch(x => $('hHata').textContent = x.message);
})();
