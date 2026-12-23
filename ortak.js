const $ = id => document.getElementById(id);
const el = (t, o = {}, ...c) => { const e = Object.assign(document.createElement(t), o); e.append(...c); return e; };
const zaman = t => new Date(t).toLocaleString('tr-TR');
const api = apiKur('yonetici', sessionStorage);
function girisKutusu() {
  const s = el('input', { type: 'password', placeholder: 'Yönetici şifresi', autocomplete: 'current-password' });
  const f = el('form', { className: 'kart' }, s, el('button', { className: 'dugme', textContent: 'Giriş yap' }));
  f.onsubmit = async e => { e.preventDefault(); try { await api('giris', { sifre: s.value }); $('hata').textContent = ''; await ciz(); } catch (x) { $('hata').textContent = x.message; } };
  $('icerik').textContent = ''; $('icerik').append(f);
}
const basla = () => ciz().catch(e => { if (e.kod === 401) girisKutusu(); else $('hata').textContent = e.message; });
const satir = (etiket, ...h) => el('tr', {}, ...h.map(x => el(etiket, {}, x)));
const dugme = (ad, f) => el('button', { className: 'dugme', textContent: ad, onclick: async () => { try { $('hata').textContent = ''; await f(); } catch (e) { $('hata').textContent = e.message; } } });
