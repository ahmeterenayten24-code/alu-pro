// Çekirdek yardımcılar: biçim, kesim optimizasyonu, DXF, CSV, kayıt
window.AP = window.AP || {};
(function (AP) {
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const r1 = (x) => Math.round(x * 10) / 10;
  const mmf = (x) => (Math.round(x * 10) / 10).toLocaleString('tr-TR');
  const tl = (x) => (x || 0).toLocaleString('tr-TR', { maximumFractionDigits: 0 }) + ' ₺';
  const num = (v, d = 0) => { const n = parseFloat(String(v).replace(',', '.')); return isFinite(n) ? n : d; };
  AP.$ = $; AP.esc = esc; AP.r1 = r1; AP.mmf = mmf; AP.tl = tl; AP.num = num;

  // Ayarlar (global imalat ayarları) — kullanıcı değiştirebilir
  AP.settings = {
    kerf: 4,          // testere payı mm
    ucKesim: 10,      // boy başı/sonu temizleme mm (her uç)
    minArtik: 300,    // stoğa alınacak en kısa artık mm
    alKgFiyat: 0,     // ₺/kg profil
    camM2Fiyat: 0,    // ₺/m²
    iscilikM2: 0,     // ₺/m²
    kur: 'TL'
  };

  // ---- Boy optimizasyonu (First Fit Decreasing, kerf + uç kesim) ----
  // pieces: [{len, label, role, profil, aci}]; stock: boy mm
  AP.optimize = function (pieces, stock, opt = {}) {
    const kerf = opt.kerf ?? AP.settings.kerf, uc = opt.ucKesim ?? AP.settings.ucKesim;
    const usable = stock - 2 * uc;
    const sorted = [...pieces].sort((a, b) => b.len - a.len);
    const bars = []; const tooLong = [];
    for (const p of sorted) {
      if (p.len > usable) { tooLong.push(p); continue; }
      let best = null, bestRest = Infinity;
      for (const b of bars) {
        const kf = String(p.aci || '').includes('45') ? kerf * 1.414 : kerf;
        const need = p.len + (b.items.length ? kf : 0);
        const rest = b.free - need;
        if (rest >= 0 && rest < bestRest) { best = b; bestRest = rest; }
      }
      if (!best) { best = { items: [], free: usable, stock }; bars.push(best); }
      best.free -= p.len + (best.items.length ? (String(p.aci || '').includes('45') ? kerf * 1.414 : kerf) : 0);
      best.items.push(p);
    }
    const used = pieces.reduce((s, p) => s + p.len, 0) - tooLong.reduce((s, p) => s + p.len, 0);
    const total = bars.length * stock;
    const artik = bars.filter((b) => b.free >= (AP.settings.minArtik || 300)).map((b) => Math.round(b.free));
    return { bars, tooLong, fire: total ? 1 - used / total : 0, boy: bars.length, artik };
  };

  // Profil koduna göre parçaları grupla ve her grubu optimize et
  AP.optimizeAll = function (cuts, stockOf) {
    const groups = {};
    for (const c of cuts) for (let i = 0; i < c.adet; i++) {
      (groups[c.profil] = groups[c.profil] || { profil: c.profil, ad: c.ad, kgm: c.kgm, list: [] }).list.push({ len: c.len, label: c.konum, aci: c.aci });
    }
    return Object.values(groups).map((g) => ({ ...g, ...AP.optimize(g.list, stockOf(g.profil)) }));
  };

  // Aynı profil/uzunluk/açı satırlarını birleştir
  AP.mergeCuts = function (cuts) {
    const m = new Map();
    for (const c of cuts) {
      const k = [c.profil, r1(c.len), c.aci, c.konum].join('|');
      if (m.has(k)) m.get(k).adet += c.adet; else m.set(k, { ...c, len: r1(c.len) });
    }
    return [...m.values()].sort((a, b) => (a.profil > b.profil ? 1 : a.profil < b.profil ? -1 : b.len - a.len));
  };

  // ---- DXF (R12 ASCII) yazıcı ----
  AP.DXF = function () {
    const ents = []; const layers = new Set(['0']);
    const L = (l) => { layers.add(l); return l; };
    return {
      line(x1, y1, x2, y2, l = '0') { ents.push(`0\nLINE\n8\n${L(l)}\n10\n${x1}\n20\n${y1}\n30\n0\n11\n${x2}\n21\n${y2}\n31\n0`); },
      rect(x, y, w, h, l = '0') { this.line(x, y, x + w, y, l); this.line(x + w, y, x + w, y + h, l); this.line(x + w, y + h, x, y + h, l); this.line(x, y + h, x, y, l); },
      text(x, y, h, s, l = 'YAZI', rot = 0) { ents.push(`0\nTEXT\n8\n${L(l)}\n10\n${x}\n20\n${y}\n30\n0\n40\n${h}\n1\n${AP.ascii(s)}\n50\n${rot}`); },
      dimH(x1, x2, y, off, l = 'OLCU') { // yatay ölçü çizgisi
        const yy = y + off; this.line(x1, y, x1, yy + Math.sign(off) * 30, l); this.line(x2, y, x2, yy + Math.sign(off) * 30, l);
        this.line(x1, yy, x2, yy, l); this.line(x1 - 15, yy - 15, x1 + 15, yy + 15, l); this.line(x2 - 15, yy - 15, x2 + 15, yy + 15, l);
        this.text((x1 + x2) / 2 - 40, yy + 15, 40, String(Math.round(Math.abs(x2 - x1))), l);
      },
      dimV(y1, y2, x, off, l = 'OLCU') {
        const xx = x + off; this.line(x, y1, xx + Math.sign(off) * 30, y1, l); this.line(x, y2, xx + Math.sign(off) * 30, y2, l);
        this.line(xx, y1, xx, y2, l); this.line(xx - 15, y1 - 15, xx + 15, y1 + 15, l); this.line(xx - 15, y2 - 15, xx + 15, y2 + 15, l);
        this.text(xx - 15, (y1 + y2) / 2 - 40, 40, String(Math.round(Math.abs(y2 - y1))), l, 90);
      },
      toString() {
        const lt = [...layers].map((n) => `0\nLAYER\n2\n${n}\n70\n0\n62\n${{ KASA: 7, KANAT: 5, CAM: 4, OLCU: 1, YAZI: 3, PANEL: 6, DIKME: 7, KAYIT: 2, ACILIM: 8, LEVHA: 8, KESIK: 1 }[n] || 7}\n6\nCONTINUOUS`).join('\n');
        return `0\nSECTION\n2\nHEADER\n9\n$INSUNITS\n70\n4\n0\nENDSEC\n0\nSECTION\n2\nTABLES\n0\nTABLE\n2\nLTYPE\n70\n1\n0\nLTYPE\n2\nCONTINUOUS\n70\n0\n3\nSolid line\n72\n65\n73\n0\n40\n0.0\n0\nENDTAB\n0\nTABLE\n2\nLAYER\n70\n${layers.size}\n${lt}\n0\nENDTAB\n0\nENDSEC\n0\nSECTION\n2\nENTITIES\n${ents.join('\n')}\n0\nENDSEC\n0\nEOF\n`;
      }
    };
  };
  // DXF R12 metni için Türkçe karakterleri sadeleştir
  AP.ascii = (s) => String(s).replace(/[çÇğĞıİöÖşŞüÜ²×]/g, (c) => ({ ç: 'c', Ç: 'C', ğ: 'g', Ğ: 'G', ı: 'i', İ: 'I', ö: 'o', Ö: 'O', ş: 's', Ş: 'S', ü: 'u', Ü: 'U', '²': '2', '×': 'x' }[c]));

  AP.csv = (rows) => '\ufeff' + rows.map((r) => r.map((v) => { const s = String(v ?? ''); return /[;"\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }).join(';')).join('\n');

  // ---- İndirme (downloads capability; yoksa panoya kopyala) ----
  AP.save = async function (filename, data, mime = 'text/plain') {
    try {
      const dl = await window.claude?.use?.('downloads');
      if (dl) { await dl.save({ filename, data: typeof data === 'string' ? new Blob([data], { type: mime }) : data }); AP.toast(filename + ' kaydedildi'); return; }
    } catch (e) { if (e && e.code === 'cancelled') return; console.warn(e); }
    try { // tarayıcı yedeği
      const blob = typeof data === 'string' ? new Blob([data], { type: mime }) : data; const u = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href = u; a.download = filename; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000);
    } catch (e) { }
    if (typeof data === 'string') { try { await navigator.clipboard.writeText(data); AP.toast('İçerik ayrıca panoya kopyalandı'); return; } catch (e) { } }
    AP.toast('İndirme denendi; görünmüyorsa Claude masaüstü uygulamasında aç');
  };

  AP.toast = function (msg) {
    let t = $('toast'); if (!t) { t = document.createElement('div'); t.id = 'toast'; document.body.appendChild(t); }
    t.textContent = msg; t.className = 'show'; clearTimeout(t._h); t._h = setTimeout(() => (t.className = ''), 2600);
  };

  // ---- Yerel saklama (try/catch) ----
  AP.ls = {
    get(k, d) { try { const v = localStorage.getItem('alupro:' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('alupro:' + k, JSON.stringify(v)); } catch (e) { } }
  };

  // ---- Ölçü çizgisi (SVG) ----
  AP.svgDimH = (x1, x2, y, txt, cls = 'dim') => `<g class="${cls}"><line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}"/><line x1="${x1}" y1="${y - 25}" x2="${x1}" y2="${y + 25}"/><line x1="${x2}" y1="${y - 25}" x2="${x2}" y2="${y + 25}"/><line x1="${x1 - 12}" y1="${y + 12}" x2="${x1 + 12}" y2="${y - 12}"/><line x1="${x2 - 12}" y1="${y + 12}" x2="${x2 + 12}" y2="${y - 12}"/><text x="${(x1 + x2) / 2}" y="${y}" dy="-.45em" text-anchor="middle">${esc(txt)}</text></g>`;
  AP.svgDimV = (y1, y2, x, txt, cls = 'dim') => `<g class="${cls}"><line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}"/><line x1="${x - 25}" y1="${y1}" x2="${x + 25}" y2="${y1}"/><line x1="${x - 25}" y1="${y2}" x2="${x + 25}" y2="${y2}"/><line x1="${x - 12}" y1="${y1 + 12}" x2="${x + 12}" y2="${y1 - 12}"/><line x1="${x - 12}" y1="${y2 + 12}" x2="${x + 12}" y2="${y2 - 12}"/><text x="${x}" y="${(y1 + y2) / 2}" dy="-.45em" text-anchor="middle" transform="rotate(-90 ${x} ${(y1 + y2) / 2})">${esc(txt)}</text></g>`;

  // Kesim tablosu HTML
  AP.cutTable = function (cuts) {
    return `<div class="scroll"><table class="stack"><thead><tr><th>Profil</th><th>Ad</th><th>Konum</th><th>Boy (mm)</th><th>Açı</th><th>Adet</th></tr></thead><tbody>${cuts.map((c) => `<tr><td><b>${esc(c.profil)}</b></td><td>${esc(c.ad)}</td><td>${esc(c.konum)}</td><td class="n">${mmf(c.len)}</td><td>${esc(c.aci)}</td><td class="n">${c.adet}</td></tr>`).join('')}</tbody></table></div>`;
  };

  // Boy optimizasyon görseli
  AP.barsHtml = function (groups) {
    return groups.map((g) => `<div class="optg"><div class="optt"><b>${esc(g.profil)}</b> ${esc(g.ad)} — <b>${g.boy}</b> boy × ${mmf(g.bars[0]?.stock || 0)} mm · fire %${r1(g.fire * 100)}${g.kgm ? ' · ' + r1(g.boy * (g.bars[0]?.stock || 0) / 1000 * g.kgm) + ' kg' : ''}${g.tooLong.length ? ` · <span class="warn">${g.tooLong.length} parça boydan uzun!</span>` : ''}${g.artik?.length ? ` · stoğa artık: ${g.artik.join(', ')} mm` : ''}</div>${g.bars.map((b, i) => `<div class="bar" title="Boy ${i + 1}">${b.items.map((p) => `<span style="width:${(p.len / b.stock) * 100}%" title="${esc(p.label)} ${p.len}">${p.len > b.stock * 0.07 ? Math.round(p.len) : ''}</span>`).join('')}<i style="width:${Math.max(0, (b.free / b.stock) * 100)}%">${b.free > b.stock * 0.08 ? Math.round(b.free) : ''}</i></div>`).join('')}</div>`).join('');
  };
})(window.AP);
