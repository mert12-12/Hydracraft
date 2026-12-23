const $ = id => document.getElementById(id);
const el = (t, o = {}) => Object.assign(document.createElement(t), o);
let c;
let token, depoYolu, sha;
async function gh(yol, govde) {
  const r = await fetch(`https://api.github.com/repos/${depoYolu}/contents/${yol}`, {
    method: govde ? 'PUT' : 'GET', cache: 'no-store',
    headers: { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json' },
    body: govde && JSON.stringify(govde)
  });
  if (!r.ok) throw new Error({ 401: 'Anahtar geçersiz veya süresi dolmuş', 403: 'Anahtarın yazma izni yok', 404: 'Depo bulunamadı ya da anahtarın izni yok', 409: 'Dosya başka yerden değişmiş, sayfayı yenile' }[r.status] || 'GitHub hatası ' + r.status);
  return r.json();
}
const b64 = s => btoa(String.fromCharCode(...new TextEncoder().encode(s)));
const BOLUMLER = [
  ['Genel', [['ad', 'Sunucu adı'], ['duyuru', 'Üstteki duyuru (boşsa görünmez)'], ['hakkinda', 'Alt kısım yazısı', 'uzun'], ['renk', 'Ana renk', 'color']]],
  ['Minecraft bağlantısı', [['ip', 'Sunucu IP / alan adı'], ['port', 'Sunucu portu', 'number'], ['api', 'Hesap servisi adresi (Worker linki)']]],
  ['Görseller', [['logo', 'Logo', 'resim'], ['arkaplan', 'Arka plan', 'resim'], ['anaGorsel', 'Büyük ana görsel', 'resim']]],
  ['Sosyal medya (https:// ile)', [['discord', 'Discord davet linki'], ['instagram', 'Instagram'], ['youtube', 'YouTube'], ['tiktok', 'TikTok']]],
  ['Yazılar (her satır bir madde)', [['rehber', 'Nasıl girilir', 'uzun'], ['kurallar', 'Kurallar', 'uzun']]]
];
const LISTELER = [
  ['urunler', 'Mağaza ürünleri', { ad: 'Ürün adı', fiyat: 'Fiyat', aciklama: 'Açıklama' }],
  ['liderler', 'Destekçi sıralaması', { ad: 'Oyuncu adı', not: 'Not' }],
  ['alisverisler', 'Son alışverişler', { ad: 'Oyuncu adı', not: 'Aldığı ürün' }]
];
function alan(k, ad, tur) {
  const d = el('div'); d.append(el('label', { textContent: ad }));
  const i = tur === 'uzun' ? el('textarea') : el('input', { type: tur === 'resim' ? 'file' : tur || 'text' });
  if (tur === 'resim') {
    i.accept = 'image/png,image/jpeg,image/webp';
    const not = el('small', { textContent: c[k] ? 'Görsel yüklü' : 'Görsel yok' });
    const sil = el('button', { type: 'button', className: 'dugme iki', textContent: 'Görseli kaldır', onclick: () => { c[k] = ''; not.textContent = 'Kaldırılacak, kaydet'; } });
    i.onchange = () => {
      const f = i.files[0]; if (!f) return;
      const o = new FileReader();
      o.onload = async () => { try { if (f.size > 4e6) throw new Error('En fazla 4 MB');
        const yol = `img-${Date.now()}.${{ 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp' }[f.type]}`;
        not.textContent = 'Yükleniyor...';
        await gh(yol, { message: 'Görsel yüklendi', content: o.result.split(',')[1] }); c[k] = yol; not.textContent = 'Yüklendi, kaydet'; } catch (e) { not.textContent = e.message; } };
      o.readAsDataURL(f);
    };
    d.append(i, not, el('br'), sil);
  } else {
    i.value = c[k] ?? '';
    i.oninput = () => c[k] = tur === 'number' ? Number(i.value) : i.value; d.append(i);
  }
  return d;
}
function ciz() {
  $('alanlar').textContent = '';
  for (const [baslik, alanlar] of BOLUMLER) {
    const k = el('div', { className: 'kart' }); k.append(el('h2', { textContent: baslik }), ...alanlar.map(a => alan(...a))); $('alanlar').append(k);
  }
  for (const [anahtar, baslik, sutun] of LISTELER) {
    const k = el('div', { className: 'kart' }); k.append(el('h2', { textContent: baslik }));
    c[anahtar].forEach((o, n) => {
      const s = el('div', { className: 'satir' });
      for (const [a, ad] of Object.entries(sutun)) s.append(el('input', { placeholder: ad, value: o[a] || '', oninput: e => o[a] = e.target.value }));
      s.append(el('button', { type: 'button', className: 'dugme iki', textContent: 'Sil', onclick: () => { c[anahtar].splice(n, 1); ciz(); } }));
      k.append(s);
    });
    k.append(el('button', { type: 'button', className: 'dugme iki', textContent: 'Yeni ekle', onclick: () => { c[anahtar].push({}); ciz(); } }));
    $('alanlar').append(k);
  }
}
async function ac() {
  const d = await gh('config.json'); sha = d.sha;
  c = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(d.content.replace(/\n/g, '')), x => x.charCodeAt(0))));
  ciz(); $('giris').hidden = true; $('panel').hidden = false;
}
const kayit = () => { try { return JSON.parse(localStorage.getItem('panel')) || {}; } catch { return {}; } };
const k = kayit();
$('sahip').value = k.sahip || (location.hostname.endsWith('.github.io') ? location.hostname.split('.')[0] : '');
$('depo').value = k.depo || location.pathname.split('/').filter(x => x && !x.endsWith('.html') && x !== 'panel')[0] || '';
$('token').value = k.token || ''; $('hatirla').checked = !!k.token;
$('giris').onsubmit = async e => {
  e.preventDefault(); $('ghata').textContent = 'Bağlanıyor...';
  token = $('token').value.trim(); depoYolu = encodeURIComponent($('sahip').value.trim()) + '/' + encodeURIComponent($('depo').value.trim());
  try {
    await ac();
    try { $('hatirla').checked ? localStorage.setItem('panel', JSON.stringify({ sahip: $('sahip').value.trim(), depo: $('depo').value.trim(), token })) : localStorage.removeItem('panel'); } catch {}
  } catch (x) { $('ghata').textContent = x.message; }
};
$('kaydet').onclick = async () => {
  $('kaydet').disabled = true; $('bilgi').textContent = 'Kaydediliyor...';
  try {
    sha = (await gh('config.json', { message: 'Site ayarları güncellendi', content: b64(JSON.stringify(c, null, 2)), sha })).content.sha;
    $('bilgi').textContent = 'Kaydedildi. Sitede görünmesi birkaç dakika sürebilir.';
  } catch (e) { $('bilgi').textContent = e.message; }
  $('kaydet').disabled = false;
};
$('cikis').onclick = () => { try { localStorage.removeItem('panel'); } catch {} location.reload(); };
