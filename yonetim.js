const SEKMELER = ['Görünüm', 'Mağaza', 'Kredi ve Shopier', 'Sandık', 'Oyuncular', 'Başvurular', 'Fotoğraflar', 'Sistem'];
let sekme = SEKMELER[0];
const kart = (baslik, ...c) => el('div', { className: 'kart' }, el('h2', { textContent: baslik }), ...c);
const alan = (etiket, ozellik, uzun) => { const i = el(uzun ? 'textarea' : 'input', ozellik); return [el('div', {}, el('label', {}, etiket, i)), i]; };
const yap = async (yol, v) => { await api(yol, v); await ciz(); };
const hata = f => async (...a) => { try { $('hata').textContent = ''; await f(...a); } catch (e) { $('hata').textContent = e.message; scrollTo(0, 0); } };

// Fotoğrafı tarayıcıda küçültür
async function kucult(dosya, enBuyuk, saydam) {
  if (!/^image\/(png|jpeg|webp)$/.test(dosya.type)) throw new Error('PNG, JPG veya WEBP seç.');
  const r = await createImageBitmap(dosya);
  for (let en = enBuyuk; en >= 240; en = Math.floor(en * .8)) {
    const o = Math.min(1, en / Math.max(r.width, r.height)), c = el('canvas', { width: Math.round(r.width * o), height: Math.round(r.height * o) });
    c.getContext('2d').drawImage(r, 0, 0, c.width, c.height);
    const v = saydam && dosya.type !== 'image/jpeg' ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', .82);
    if (v.length <= 850000) return v;
  }
  throw new Error('Fotoğraf küçültülemedi.');
}
const dosyaSec = f => { const s = el('input', { type: 'file', accept: 'image/png,image/jpeg,image/webp' }); s.onchange = hata(() => s.files[0] && f(s.files[0])); return s; };

// Ürün, VIP ya da kredi paketi fotoğrafı
function fotoAlani(id, foto) {
  const kutu = el('div', {}, el('label', { textContent: foto ? 'Şu anki fotoğraf (değiştirmek için yeni seç)' : 'Fotoğraf ekle' }));
  if (foto) { const r = el('img', { className: 'urunfoto', alt: 'Şu anki fotoğraf' }); r.style.maxWidth = '220px'; api('foto/' + foto).then(x => r.src = x.veri); kutu.append(r); }
  kutu.append(dosyaSec(async d => yap('foto-ekle', { tur: 'urun', aciklama: id, veri: await kucult(d, 800, true) })));
  if (foto) kutu.append(dugme('Fotoğrafı sil', () => yap('foto-sil', { id: foto })));
  return kutu;
}

// ---- Görünüm: solda ayarlar, sağda canlı site ----
let deger = null, kayitli = '', cerceve = null, sonSecim = { sayfa: '', vurgula: '' };
const acikGruplar = new Set(['Genel']);
const sayfaBul = k => k.startsWith('s_') ? k.slice(2) : k.startsWith('kredi') ? 'kredi' : k.startsWith('magaza') ? 'magaza' : k === 'kurallar' ? 'nasil' : '';
function goster(sayfa, vurgula) {
  sonSecim = { sayfa, vurgula };
  cerceve?.contentWindow?.postMessage({ ayar: deger, sayfa, vurgula }, location.origin);
}
addEventListener('message', e => { if (e.origin === location.origin && e.data === 'hazir') goster(sonSecim.sayfa, sonSecim.vurgula); });
const farklar = () => Object.fromEntries(Object.entries(deger).filter(([k, v]) => k in VARSAYILAN && v !== VARSAYILAN[k]));

async function gorunum() {
  const d = await api('icerik');
  const eski = await fetch('config.json?v=' + Date.now(), { cache: 'no-store' }).then(r => r.json()).catch(() => ({}));
  if (!deger || JSON.stringify(farklar()) === kayitli) {
    deger = { ...VARSAYILAN };
    for (const k of ['ad', 'discord', 'youtube', 'instagram', 'tiktok', 'hakkinda', 'ip']) if (eski[k]) deger[k] = String(eski[k]);
    Object.assign(deger, Object.fromEntries(Object.entries(d.ayar).filter(([k]) => k in VARSAYILAN)));
    kayitli = JSON.stringify(farklar());
  }
  const durum = el('span', { textContent: 'Değişiklikler sağda hemen görünür, siteye Kaydet ile geçer.' });
  const gruplar = ALANLAR.map(g => {
    const det = el('details', { open: acikGruplar.has(g.grup) }, el('summary', { textContent: g.grup }));
    det.ontoggle = () => det.open ? acikGruplar.add(g.grup) : acikGruplar.delete(g.grup);
    for (const [k, etiket, , tur] of g.alanlar) {
      const [kutu, i] = alan(etiket, tur === 'renk' ? { type: 'color' } : tur === 'uzun' ? {} : { type: 'text' }, tur === 'uzun');
      i.value = deger[k];
      i.onfocus = () => goster(sayfaBul(k), k);
      i.oninput = () => { deger[k] = i.value; durum.textContent = 'Kaydedilmemiş değişiklik var.'; goster(sayfaBul(k), k); };
      det.append(kutu);
    }
    return det;
  });
  const gorseller = el('div', { className: 'gorseller' }, ...GORSELLER.map(([yer, ad, varsayilan]) => {
    const id = yer === 'logo' ? d.logo : d.gorsel[yer];
    const onizle = id || varsayilan ? el('img', { alt: ad + ': şu anki görsel', src: varsayilan || '' }) : el('div', { className: 'yok', textContent: 'Görsel yok, düz renk kullanılıyor' });
    if (id) api('foto/' + id).then(x => onizle.src = x.veri);
    const sec = dosyaSec(async f => {
      await api('foto-ekle', yer === 'logo' ? { tur: 'logo', veri: await kucult(f, 520, true) } : { tur: 'gorsel', aciklama: yer, veri: await kucult(f, yer === 'arkaplan' ? 1600 : 800) });
      await ciz();
    });
    const kutu = el('div', { className: 'gorsel' }, el('b', { textContent: ad }), onizle, sec);
    if (id) kutu.append(dugme('Varsayılana dön', () => yap('foto-sil', { id })));
    onizle.onclick = () => goster('', yer === 'arkaplan' ? 'arkaplan' : yer);
    return kutu;
  }));
  cerceve = el('iframe', { src: 'index.html?onizleme=1', title: 'Sitenin canlı önizlemesi' });
  const kaydet = el('div', { className: 'kaydetcubugu' }, dugme('Kaydet', async () => {
    await api('ayar-kaydet', { ayar: farklar() }); kayitli = JSON.stringify(farklar()); durum.textContent = 'Kaydedildi.';
  }), durum);
  return [el('div', { className: 'duzen' },
    el('div', {}, el('p', { textContent: 'Bir kutuya tıkla: sitede nereyi değiştirdiği sağda sarı çerçeveyle gösterilir.' }), kart('Görseller', gorseller), ...gruplar, kaydet),
    el('div', { className: 'onizleme' }, cerceve))];
}

const SAYFA = {
  'Görünüm': gorunum,
  async 'Mağaza'() {
    const d = await api('icerik');
    const urunForm = u => {
      const [a, ad] = alan('Ürün adı', { value: u.ad || '' }), [b, fiyat] = alan('Fiyat (kredi)', { type: 'number', min: 1, value: u.fiyat ?? '' });
      const [c, kat] = alan('Kategori (örnek: Eşyalar, Anahtarlar)', { value: u.kategori || '' }), [e, ac] = alan('Açıklama', { value: u.aciklama || '' });
      const [f, komut] = alan('Konsol komutları (her satıra bir tane): give {oyuncu} diamond 5', { value: u.komut || '', rows: 4 }, true);
      const sec = u.id ? null : el('input', { type: 'file', accept: 'image/png,image/jpeg,image/webp' });
      return kart(u.id ? u.ad : 'Yeni ürün', el('div', { className: 'urunform' }, a, b, c, e, f),
        u.id ? fotoAlani(u.id, u.foto) : el('div', {}, el('label', { textContent: 'Fotoğraf (isteğe bağlı)' }), sec),
        el('p', {}, dugme(u.id ? 'Kaydet' : 'Ürün ekle', async () => {
          const r = await api('urun-kaydet', { id: u.id, ad: ad.value, fiyat: Number(fiyat.value), kategori: kat.value, aciklama: ac.value, komut: komut.value });
          if (sec?.files[0]) await api('foto-ekle', { tur: 'urun', aciklama: r.id, veri: await kucult(sec.files[0], 800, true) });
          await ciz();
        }), ' ', ...(u.id ? [dugme('Sil', async () => { if (confirm(u.ad + ' silinsin mi?')) await yap('urun-sil', { id: u.id }); })] : [])));
    };
    const komutlar = new Map((await api('oyuncular')).urunler.map(u => [u.id, u.komut]));
    const vipForm = v => {
      const [a, ad] = alan('Paket adı', { value: v.ad || '' }), [b, fiyat] = alan('Fiyat (kredi)', { type: 'number', min: 0, value: v.fiyat ?? 0 });
      const [c, oz] = alan('Özellikler (her satıra bir tane)', { value: v.ozellikler || '' }, true), [k, komut] = alan('Konsol komutları (her satıra bir tane): lp user {oyuncu} parent addtemp vip 30d', { value: v.komut || '', rows: 4 }, true);
      return kart(v.id ? v.ad.replace(/<\/?#[0-9a-f]{6}>|[&§]#[0-9a-f]{6}|[&§][0-9a-fk-orx]/gi, '') : 'Yeni VIP paketi', a, b, c, k, v.id ? fotoAlani(v.id, v.foto) : el('p', { textContent: 'Fotoğraf, paketi kaydettikten sonra eklenir.' }),
        v.id ? el('p', { textContent: v.fiyat > 0 && v.komut ? 'Satışta.' : 'Sitede "Yakında" görünür: fiyat 0\'dan büyük ve komut dolu olmalı.' }) : '',
        dugme('Kaydet', () => yap('vip-kaydet', { id: v.id, ad: ad.value, fiyat: Number(fiyat.value), ozellikler: oz.value, komut: komut.value })), ' ',
        ...(v.id ? [dugme('Sil', async () => { if (confirm(v.ad + ' silinsin mi?')) await yap('vip-sil', { id: v.id }); })] : []));
    };
    const m = d.satis, acik = el('input', { type: 'checkbox', checked: m.acik });
    const [a, metin] = alan('Cümle ({oyuncu}, {urun}, {link} otomatik dolar)', { value: m.metin }, true), [b, link] = alan('Site linki (boşsa sitenin adresi)', { value: m.link, placeholder: m.adres || 'https://siteadresin.com' });
    return [urunForm({}), ...d.urunler.map(u => urunForm({ ...u, komut: komutlar.get(u.id) })), ...d.vip.map(vipForm), vipForm({}),
      kart('Oyundaki satış mesajı', el('label', {}, acik, ' Mesaj açık'), a, b, el('p', {}, dugme('Kaydet', () => yap('satis-kaydet', { acik: acik.checked, metin: metin.value, link: link.value }))))];
  },
  async 'Kredi ve Shopier'() {
    const d = await api('icerik'), o = await api('odemeler');
    const form = p => {
      const [a, ad] = alan('Paket adı', { value: p.ad || '' }), [b, tl] = alan('Fiyat (TL)', { type: 'number', min: 1, value: p.tl ?? '' }), [c, kredi] = alan('Verilecek kredi (fazlası bonus yazar)', { type: 'number', min: 1, value: p.kredi ?? '' });
      const on = el('input', { type: 'checkbox', checked: !!p.onerilen });
      return kart(p.id ? p.ad : 'Yeni kredi paketi', el('div', { className: 'urunform' }, a, b, c), el('label', {}, on, ' "En çok tercih edilen" olarak işaretle'),
        p.id ? fotoAlani(p.id, p.foto) : '', el('p', {}, dugme('Kaydet', () => yap('paket-kaydet', { id: p.id, ad: ad.value, tl: Number(tl.value), kredi: Number(kredi.value), onerilen: on.checked })), ' ',
          ...(p.id ? [dugme('Sil', async () => { if (confirm(p.ad + ' silinsin mi?')) await yap('paket-sil', { id: p.id }); })] : [])));
    };
    const t = el('table', {}, satir('th', 'Zaman', 'Oyuncu', 'Tutar', 'Durum', ''));
    o.liste.forEach(x => t.append(satir('td', zaman(x.zaman), x.ad, `${x.tl} TL / ${x.kredi} kredi`, { bekliyor: 'Bekliyor', odendi: 'Yüklendi', iptal: 'İptal', incele: 'İncele!' }[x.durum],
      ['bekliyor', 'incele'].includes(x.durum) ? el('div', {}, dugme('Elle onayla', async () => { if (confirm(`Parayı Shopier'de gördün mü? ${x.ad} hesabına ${x.kredi} kredi eklenecek.`)) await yap('odeme-islem', { id: x.id, islem: 'onayla' }); }), dugme('İptal', () => yap('odeme-islem', { id: x.id, islem: 'iptal' }))) : '')));
    return [kart('Shopier bağlantısı',
      el('p', { textContent: !o.anahtar ? 'Anahtar yok: Cloudflare > Workers > hydracraft > Settings > Variables and Secrets bölümüne SHOPIER_ANAHTARI adıyla "Secret" ekle.' : o.bagli ? 'Bağlı. Ödemeler otomatik kredi yükler.' : 'Anahtar eklenmiş. Ödeme bildirimlerini açmak için düğmeye bas.' }),
      ...(o.anahtar ? [dugme(o.bagli ? 'Yeniden bağla' : "Shopier'i bağla", () => yap('shopier-bagla', {}))] : [])),
      ...d.paketler.map(form), form({}), kart('Ödemeler', t)];
  },
  async 'Sandık'() {
    const d = await api('oyuncular'), t = el('table', {}, satir('th', 'Oyuncu', 'Eşya', 'Durum', ''));
    d.sandik.forEach(x => t.append(satir('td', x.k, x.ad, x.durum, el('div', {}, dugme('Sandığa geri koy', async () => { if (confirm('Eşya tekrar etkinleştirilebilir olacak. Emin misin?')) await yap('sandik-islem', { id: x.id, islem: 'geri' }); }), dugme('Sil', async () => { if (confirm('Silinsin mi?')) await yap('sandik-islem', { id: x.id, islem: 'sil' }); })))));
    const miktar = el('input', { type: 'number', min: 0, max: 1000, value: d.odul });
    return [kart('Sandık kayıtları', t), kart('Oynadıkça kredi', el('p', { textContent: d.odul ? `Açık: her 30 dakikada ${d.odul} kredi. Kredi artık parayla satıldığı için kapatmak isteyebilirsin.` : 'Kapalı.' }), miktar, ' ', dugme('Kaydet', () => yap('odul', { miktar: Number(miktar.value) })))];
  },
  async 'Oyuncular'() {
    const d = await api('oyuncular');
    const t = el('table', {}, satir('th', 'Oyuncu', 'Süre', 'Kredi', ''));
    const ara = el('input', { placeholder: 'Oyuncu ara', oninput: () => [...t.rows].slice(1).forEach(r => r.hidden = !r.cells[0].textContent.toLowerCase().includes(ara.value.toLowerCase())) });
    d.oyuncular.forEach(o => {
      const islem = (i, v) => yap('oyuncu-islem', { ad: o.ad, islem: i, deger: v });
      t.append(satir('td', o.ad, (o.saniye / 3600).toFixed(1) + ' sa', String(o.kredi), el('div', {},
        dugme('Kredi', async () => { const n = prompt(o.ad + ' için yeni kredi:', o.kredi); if (n !== null) await islem('kredi', n); }),
        dugme('Yeni şifre', async () => { const s = prompt(o.ad + ' için yeni şifre:'); if (s) await islem('sifre', s); }),
        dugme('Sıfırla', async () => { if (confirm(o.ad + ': kredi ve süre sıfırlansın mı?')) await islem('sifirla'); }),
        dugme('Sil', async () => { if (confirm(o.ad + ' hesabı silinsin mi?')) await islem('sil'); }))));
    });
    return [kart(`Oyuncular (${d.oyuncular.length})`, ara, t)];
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
  async 'Fotoğraflar'() {
    const d = await api('icerik');
    const [a, ac] = alan('Açıklama (isteğe bağlı)', { maxLength: 120 });
    const sec = el('input', { type: 'file', accept: 'image/png,image/jpeg,image/webp', multiple: true });
    const g = el('div', { className: 'fotolar' });
    d.foto.forEach(f => {
      const r = el('img', { alt: f.aciklama }), y = el('input', { value: f.aciklama, placeholder: 'Açıklama' });
      api('foto/' + f.id).then(x => r.src = x.veri);
      y.onchange = hata(() => api('foto-yazi', { id: f.id, aciklama: y.value }));
      g.append(el('figure', {}, r, el('figcaption', {}, y, dugme('←', () => yap('foto-sira', { id: f.id, yon: -1 })), dugme('→', () => yap('foto-sira', { id: f.id, yon: 1 })), dugme('Sil', async () => { if (confirm('Fotoğraf silinsin mi?')) await yap('foto-sil', { id: f.id }); }))));
    });
    return [kart('Sunucu fotoğrafı yükle', a, el('p', {}, sec), dugme('Yükle', async () => {
      if (!sec.files.length) throw new Error('Önce fotoğraf seç.');
      for (const f of sec.files) await api('foto-ekle', { tur: 'galeri', aciklama: ac.value, veri: await kucult(f, 1600) });
      await ciz();
    })), kart(`Ana sayfa galerisi (${d.foto.length}/30)`, g)];
  },
  async 'Sistem'() {
    return [kart('Oturum', dugme('Çıkış yap', async () => { sessionStorage.removeItem('yonetici'); location.reload(); })),
      kart('Her şeyi sıfırla', el('p', { textContent: 'Tüm hesapları, başvuruları, sandıkları ve logları siler. Ürünler, fotoğraflar ve ayarlar kalır.' }), dugme('Tüm hesapları sil', async () => { const s = prompt('Onaylamak için SIFIRLA yaz:'); if (s !== null) await yap('hepsini-sifirla', { onay: s }); }))];
  }
};
async function ciz() {
  const secilen = sekme, y = scrollY, c = await SAYFA[secilen]();
  if (secilen !== sekme) return;
  const s = $('sekmeler'); s.hidden = false;
  s.replaceChildren(...SEKMELER.map(x => el('button', { textContent: x, className: x === sekme ? 'secili' : '', onclick: () => { sekme = x; $('hata').textContent = ''; basla(); } })));
  $('icerik').replaceChildren(...c);
  scrollTo(0, y);
}
basla();
