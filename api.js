// Hesap servisine (Cloudflare Worker) istek
const apiKur = (kutu, depo) => {
  let taban;
  return async (yol, veri) => {
    if (!taban) taban = fetch('config.json?v=' + Date.now(), { cache: 'no-store' }).then(r => r.json()).catch(() => ({})).then(c => (c.api || 'https://hydracraft.mertsylmz-123.workers.dev').trim().replace(/\/+$/, ''));
    const adres = await taban;
    if (!/^https?:\/\//.test(adres)) throw new Error('Hesap servisi adresi henüz ayarlanmadı.');
    let t = ''; try { t = depo.getItem(kutu) || ''; } catch {}
    const r = await fetch(adres + '/api/' + yol, { method: veri ? 'POST' : 'GET', headers: { ...(veri && { 'Content-Type': 'application/json' }), ...(t && { Authorization: 'Bearer ' + t }) }, body: veri && JSON.stringify(veri) });
    const j = await r.json();
    if (j.token) depo.setItem(kutu, j.token);
    if (!r.ok) { if (r.status === 401) depo.removeItem(kutu); throw Object.assign(new Error(j.hata), { kod: r.status }); }
    return j;
  };
};
