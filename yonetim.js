const SEKMELER = ['VIP paketleri', 'Başvurular', 'Loglar', 'Fotoğraflar', 'Site ayarları', 'Oyuncular', 'Mağaza', 'Sistem'];
let sekme = SEKMELER[0];
const kart = (baslik, ...c) => el('div', { className: 'kart' }, el('h2', { textContent: baslik }), ...c);
const alan = (etiket, ozellik, uzun) => { const i = el(uzun ? 'textarea' : 'input', ozellik); i.style.width = '100%'; return [el('div', {}, el('label', { textContent: etiket }), i), i]; };
const yap = async (yol, veri) => { await api(yol, veri); await ciz(); };

// Fotoğrafı tarayıcıda küçültür
async function kucult(dosya, logo, enBuyuk) {
  if (!/^image\/(png|jpeg|webp)$/.test(dosya.type)) throw new Error('PNG, JPG veya WEBP seç.');
  const r = await createImageBitmap(dosya);
  for (let en = enBuyuk || (logo ? 520 : 1600); en >= 240; en = Math.floor(en * .8)) {
    const o = Math.min(1, en / Math.max(r.width, r.height)), c = el('canvas', { width: Math.round(r.width * o), height: Math.round(r.height * o) });
    c.getContext('2d').drawImage(r, 0, 0, c.width, c.height);
    let v = logo || (enBuyuk && dosya.type === 'image/png') ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', .82);
    if (!logo && v.length > 850000) v = c.toDataURL('image/jpeg', .82);
    if (v.length <= 850000) return v;
  }
  throw new Error('Fotoğraf küçültülemedi.');
}

// Mağaza ürünü ya da VIP paketi için fotoğraf seç / sil
function fotoAlani(id, foto) {
  const sec = el('input', { type: 'file', accept: 'image/png,image/jpeg,image/webp' });
  sec.onchange = async () => { try { $('hata').textContent = ''; await yap('foto-ekle', { tur: 'urun', aciklama: id, veri: await kucult(sec.files[0], false, 800) }); } catch (e) { $('hata').textContent = e.message; } };
  const kutu = el('div', {}, el('label', { textContent: foto ? 'Fotoğrafı değiştir' : 'Fotoğraf ekle' }), sec);
  if (foto) {
    const r = el('img', { className: 'urunfoto', alt: '' }); r.style.maxWidth = '220px';
    api('foto/' + foto).then(x => r.src = x.veri);
    kutu.prepend(r); kutu.append(' ', dugme('Fotoğrafı sil', () => yap('foto-sil', { id: foto })));
  }
  return kutu;
}
const SAYFA = {
  async 'VIP paketleri'() {
    const d = await api('icerik');
    const form = v => {
      const [a, ad] = alan('Paket adı', { value: v.ad || '' }), [b, fiyat] = alan('Fiyat (kredi)', { type: 'number', min: 0, value: v.fiyat ?? 0 });
      const [c, oz] = alan('Özellikler (her satıra bir tane)', { value: v.ozellikler || '' }, true), [k, komut] = alan('Konsol komutu, örnek: lp user {oyuncu} parent add vip', { value: v.komut || '' });
      return kart(v.id ? v.ad : 'Yeni paket', a, b, c, k, v.id ? fotoAlani(v.id, v.foto) : el('p', { textContent: 'Fotoğraf, paketi kaydettikten sonra eklenir.' }),
        el('p', { textContent: fiyat.value > 0 && komut.value ? 'Satışta.' : 'Sitede "Yakında" görünür: fiyat 0\'dan büyük ve komut dolu olmalı.' }),
        dugme('Kaydet', () => yap('vip-kaydet', { id: v.id, ad: ad.value, fiyat: Number(fiyat.value), ozellikler: oz.value, komut: komut.value })), ' ',
        ...(v.id ? [dugme('Sil', async () => { if (confirm(v.ad + ' silinsin mi?')) await yap('vip-sil', { id: v.id }); })] : []));
    };
    return [...d.vip.map(form), form({})];
  },
  async 'Başvurular'() {
    const d = await api('oyuncular');
    const t = el('table', {}, satir('th', 'Oyuncu', 'Başvuru', 'Durum', ''));
    d.basvurular.slice().reverse().forEach(x => t.append(satir('td', x.ad,
      el('div', {}, ...[zaman(x.zaman), 'Yaş: ' + x.yas, 'Discord: ' + x.discord, 'Deneyim: ' + x.deneyim, 'Neden: ' + x.neden].map(m => el('div', { textContent: m }))),
      { bekliyor: 'Bekliyor', kabul: 'Kabul', red: 'Red' }[x.durum],
      el('div', {}, ...[['Kabul', 'kabul'], ['Reddet', 'red'], ['Sil', 'sil']].map(([a, i]) => dugme(a, async () => { if (i !== 'sil' || confirm('Silinsin mi?')) await yap('basvuru-islem', { id: x.id, islem: i }); }))))));
    return [kart(`Yetkili başvuruları (${d.basvurular.length})`, t)];
  },
  async 'Loglar'() {
    const l = (await api('loglar')).reverse(), t = el('table');
    const tur = el('select', {}, ...['hepsi', 'kayit', 'giris', 'hatali-giris', 'basvuru', 'satinalma', 'teslim', 'yonetim'].map(x => el('option', { textContent: x })));
    const ara = el('input', { placeholder: 'Oyuncu ara' });
    const sirala = () => { t.textContent = ''; t.append(satir('th', 'Zaman', 'Tür', 'Kim', 'Ayrıntı')); l.filter(x => (tur.value === 'hepsi' || x.tur === tur.value) && x.kim.toLowerCase().includes(ara.value.toLowerCase())).slice(0, 500).forEach(x => t.append(satir('td', zaman(x.zaman), x.tur, x.kim, x.ayrinti))); };
    tur.onchange = ara.oninput = sirala; sirala();
    return [el('div', {}, tur, ' ', ara, ' ', dugme('Yenile', ciz), ' ', dugme('Logları temizle', async () => { if (confirm('Tüm loglar silinsin mi?')) await yap('log-temizle', {}); })), kart('Loglar', t)];
  },
  async 'Fotoğraflar'() {
    const d = await api('icerik');
    const [a, ac] = alan('Açıklama (isteğe bağlı)', { maxLength: 120 });
    const sec = el('input', { type: 'file', accept: 'image/png,image/jpeg,image/webp', multiple: true });
    const logo = el('input', { type: 'file', accept: 'image/png,image/jpeg,image/webp' });
    logo.onchange = async () => { try { await yap('foto-ekle', { tur: 'logo', veri: await kucult(logo.files[0], true) }); } catch (e) { $('hata').textContent = e.message; } };
    const g = el('div', { className: 'fotolar' });
    d.foto.forEach(f => {
      const r = el('img', { alt: f.aciklama }), y = el('input', { value: f.aciklama, placeholder: 'Açıklama' });
      api('foto/' + f.id).then(x => r.src = x.veri);
      y.onchange = () => api('foto-yazi', { id: f.id, aciklama: y.value }).catch(e => $('hata').textContent = e.message);
      g.append(el('figure', {}, r, el('figcaption', {}, y, dugme('←', () => yap('foto-sira', { id: f.id, yon: -1 })), dugme('→', () => yap('foto-sira', { id: f.id, yon: 1 })), dugme('Sil', async () => { if (confirm('Fotoğraf silinsin mi?')) await yap('foto-sil', { id: f.id }); }))));
    });
    return [kart('Sunucu fotoğrafı yükle', a, el('p', {}, sec), dugme('Yükle', async () => {
      if (!sec.files.length) throw new Error('Önce fotoğraf seç.');
      for (const f of sec.files) await api('foto-ekle', { tur: 'galeri', aciklama: ac.value, veri: await kucult(f) });
      await ciz();
    })), kart(`Galeri (${d.foto.length}/30)`, g),
    kart('Logo', el('p', { textContent: d.logo ? 'Panelden yüklenen logo kullanılıyor.' : 'Varsayılan logo kullanılıyor.' }), logo, ' ', ...(d.logo ? [dugme('Varsayılana dön', () => yap('foto-sil', { id: d.logo }))] : []))];
  },
  async 'Site ayarları'() {
    const d = await api('icerik');
    const eski = await fetch('config.json?v=' + Date.now(), { cache: 'no-store' }).then(r => r.json()).catch(() => ({}));
    const ALAN = [['ad', 'Sunucu adı'], ['ip', 'Sunucu IP'], ['surum', 'Sürüm yazısı'], ['bedrockPort', 'Bedrock portu (boşsa "yakında" yazar)'], ['slogan', 'Ana slogan'], ['aciklama', 'Slogan altı yazı', 1], ['duyuru', 'Üst duyuru (boşsa görünmez)'],
      ['mekanik', 'SMP anlatımı', 1], ['zorluk', 'Zorluk'], ['ekonomi', 'Ekonomi'], ['ozellikler', '"Neden biz" (satır: Başlık | Açıklama)', 1], ['sss', 'SSS (satır: Soru | Cevap, {bedrock} port bilgisini yazar)', 1], ['kurallar', 'Kurallar (her satır bir madde)', 1],
      ['discord', 'Discord davet linki (https://)'], ['instagram', 'Instagram (https://)'], ['youtube', 'YouTube (https://)'], ['tiktok', 'TikTok (https://)'], ['hakkinda', 'Alt kısım yazısı', 1]];
    const girdiler = ALAN.map(([k, e, uzun]) => [k, ...alan(e, { value: d.ayar[k] ?? (k !== 'kurallar' && eski[k]) ?? '', placeholder: 'Boşsa varsayılan yazı' }, uzun)]);
    // Boş alanlar varsayılanı kullansın diye gönderilmez; duyuru ve bağlantılar boş kalabilir
    const BOS_OLUR = ['duyuru', 'discord', 'instagram', 'youtube', 'tiktok', 'bedrockPort'];
    girdiler.forEach(g => { if (g[2].value === 'false') g[2].value = ''; });
    return [kart('Site ayarları', ...girdiler.map(g => g[1]), el('p', {}, dugme('Kaydet', () => yap('ayar-kaydet', { ayar: Object.fromEntries(girdiler.filter(([k, , i]) => i.value.trim() || BOS_OLUR.includes(k)).map(([k, , i]) => [k, i.value.trim()])) }))))];
  },
  async 'Oyuncular'() {
    const d = await api('oyuncular');
    const t = el('table', {}, satir('th', 'Oyuncu', 'Süre', 'Kredi', ''));
    const ara = el('input', { placeholder: 'Oyuncu ara', oninput: () => [...t.rows].slice(1).forEach(r => r.hidden = !r.cells[0].textContent.toLowerCase().includes(ara.value.toLowerCase())) });
    d.oyuncular.forEach(o => {
      const islem = (i, deger) => yap('oyuncu-islem', { ad: o.ad, islem: i, deger });
      t.append(satir('td', o.ad, (o.saniye / 3600).toFixed(1) + ' sa', String(o.kredi), el('div', {},
        dugme('Kredi', async () => { const n = prompt(o.ad + ' için yeni kredi:', o.kredi); if (n !== null) await islem('kredi', n); }),
        dugme('Yeni şifre', async () => { const s = prompt(o.ad + ' için yeni şifre:'); if (s) await islem('sifre', s); }),
        dugme('Sıfırla', async () => { if (confirm(o.ad + ': kredi ve süre sıfırlansın mı?')) await islem('sifirla'); }),
        dugme('Sil', async () => { if (confirm(o.ad + ' hesabı silinsin mi?')) await islem('sil'); }))));
    });
    return [kart(`Oyuncular (${d.oyuncular.length})`, ara, t)];
  },
  async 'Mağaza'() {
    const d = await api('oyuncular'), ic = await api('icerik'), m = ic.satis;
    const acik = el('input', { type: 'checkbox', checked: m.acik });
    const [a, metin] = alan('Cümle ({oyuncu}, {urun}, {link} yerleri otomatik dolar)', { value: m.metin }, true), [b, link] = alan('Site linki (boşsa sitenin adresi kullanılır)', { value: m.link, placeholder: m.adres || 'https://siteadresin.com' });
    const mesaj = kart('Oyundaki satış mesajı', el('label', {}, acik, ' Mesaj açık'), a, b, el('p', {}, dugme('Kaydet', () => yap('satis-kaydet', { acik: acik.checked, metin: metin.value, link: link.value }))));
    const yeni = el('form', {}, ...[['ad', 'Ürün adı'], ['aciklama', 'Açıklama'], ['fiyat', 'Fiyat (kredi)'], ['komut', 'Konsol komutu: give {oyuncu} diamond 5']].map(([n, p]) => el('input', { name: n, placeholder: p, required: n !== 'aciklama' })), el('button', { className: 'dugme', textContent: 'Ürün ekle' }));
    yeni.onsubmit = async e => { e.preventDefault(); try { $('hata').textContent = ''; await yap('urun-ekle', Object.fromEntries(new FormData(yeni))); } catch (x) { $('hata').textContent = x.message; } };
    const ut = el('table', {}, satir('th', 'Fotoğraf', 'Ürün', 'Fiyat', 'Komut', ''));
    d.urunler.forEach(u => ut.append(satir('td', fotoAlani(u.id, ic.urunResim[u.id]), u.ad, String(u.fiyat), u.komut, dugme('Sil', () => yap('urun-sil', { id: u.id })))));
    const st = el('table', {}, satir('th', 'Oyuncu', 'Eşya', 'Durum', ''));
    d.sandik.forEach(x => st.append(satir('td', x.k, x.ad, x.durum, el('div', {}, dugme('Sandığa geri koy', async () => { if (confirm('Eşya tekrar etkinleştirilebilir olacak. Emin misin?')) await yap('sandik-islem', { id: x.id, islem: 'geri' }); }), dugme('Sil', async () => { if (confirm('Silinsin mi?')) await yap('sandik-islem', { id: x.id, islem: 'sil' }); })))));
    const miktar = el('input', { type: 'number', min: 0, max: 1000, value: d.odul || 1 });
    return [mesaj, kart('Mağaza ürünleri', yeni, ut), kart('Sandık kayıtları', st),
      kart('Oynadıkça kredi', el('p', { textContent: d.odul ? `Açık: her 30 dakikada ${d.odul} kredi.` : 'Kapalı.' }), miktar, ' ', dugme(d.odul ? 'Kaydet' : 'Aç', () => yap('odul', { miktar: Number(miktar.value) })), ' ', ...(d.odul ? [dugme('Kapat', () => yap('odul', { miktar: 0 }))] : []))];
  },
  async 'Sistem'() {
    return [kart('Oturum', dugme('Çıkış yap', async () => { sessionStorage.removeItem('yonetici'); location.reload(); })),
      kart('Her şeyi sıfırla', el('p', { textContent: 'Tüm hesapları, başvuruları, sandıkları ve logları siler. VIP, fotoğraflar ve ayarlar kalır.' }), dugme('Tüm hesapları sil', async () => { const s = prompt('Onaylamak için SIFIRLA yaz:'); if (s !== null) await yap('hepsini-sifirla', { onay: s }); }))];
  }
};
async function ciz() {
  const secilen = sekme, c = await SAYFA[secilen]();
  if (secilen !== sekme) return;
  const s = $('sekmeler'); s.hidden = false;
  s.replaceChildren(...SEKMELER.map(x => el('button', { textContent: x, className: x === sekme ? 'secili' : '', onclick: () => { sekme = x; $('hata').textContent = ''; basla(); } })));
  $('icerik').replaceChildren(...c);
}
basla();
