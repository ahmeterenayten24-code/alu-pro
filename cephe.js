// Kompozit kaset kaplama + giydirme cephe (dikme-kayıt) motorları
(function (AP) {
  const r1 = AP.r1;

  // Bir boyu modül + derzle böl (son parça kalan)
  function split(L, m, d) { const out = []; let x = 0; while (x < L - 0.5) { const w = Math.min(m, L - x); out.push({ s: x, w }); x += w + d; } return out; }
  function splitMode(L, m, d, mode) {
    if (mode !== 'esit') return split(L, m, d);
    const n = Math.max(1, Math.ceil((L + d) / (m + d))); const w = (L - (n - 1) * d) / n; return Array.from({ length: n }, (_, i) => ({ s: i * (w + d), w }));
  }

  // ===================== KOMPOZİT KASET =====================
  AP.calcKompozit = function (k) {
    const W = +k.W, H = +k.H, d = +k.derz, b = +k.bukum, bu = +(k.bukumUA || k.bukum), aski = +k.aski || 0, warn = [];
    if ((k.sistem || 'kaset') === 'kaset' && (b < 25 || bu < 25)) warn.push('Büküm 25 mm altında: V-kanal kenardan en az ~25 mm içeride olmalı, kaset rijitliği düşer.');
    const cols = splitMode(W, +k.pw, d, k.bolme), rows = splitMode(H, +k.ph, d, k.bolme);
    const panels = [];
    for (const r of rows) for (const c of cols) {
      let p = { x: c.s, y: r.s, w: c.w, h: r.w, durum: 'tam' };
      if (c.w < +k.pw - 0.5 || r.w < +k.ph - 0.5) p.durum = 'kesik';
      for (const o of k.bosluklar || []) {
        const ox = +o.x, oy = +o.y, ow = +o.w, oh = +o.h; // oy: alttan
        const ix = Math.max(p.x, ox), iy = Math.max(p.y, oy), ax = Math.min(p.x + p.w, ox + ow), ay = Math.min(p.y + p.h, oy + oh);
        if (ax - ix <= 0.5 || ay - iy <= 0.5) continue;
        if (ix <= p.x + 0.5 && ax >= p.x + p.w - 0.5 && iy <= p.y + 0.5 && ay >= p.y + p.h - 0.5) { p = null; break; }
        // boşluk paneli tam enine/boyuna keserse kalan dikdörtgeni al (derz bırakarak)
        if (ix <= p.x + 0.5 && ax >= p.x + p.w - 0.5) {
          if (iy <= p.y + 0.5) { const nh = p.y + p.h - (ay + d); if (nh > 30) { p.h = nh; p.y = ay + d; p.durum = 'boşluk kenarı'; } else { p = null; break; } }
          else if (ay >= p.y + p.h - 0.5) { const nh = iy - d - p.y; if (nh > 30) { p.h = nh; p.durum = 'boşluk kenarı'; } else { p = null; break; } }
          else { p.durum = 'yerinde ölç'; }
        } else if (iy <= p.y + 0.5 && ay >= p.y + p.h - 0.5) {
          if (ix <= p.x + 0.5) { const nw = p.x + p.w - (ax + d); if (nw > 30) { p.w = nw; p.x = ax + d; p.durum = 'boşluk kenarı'; } else { p = null; break; } }
          else if (ax >= p.x + p.w - 0.5) { const nw = ix - d - p.x; if (nw > 30) { p.w = nw; p.durum = 'boşluk kenarı'; } else { p = null; break; } }
          else { p.durum = 'yerinde ölç'; }
        } else p.durum = 'yerinde ölç';
      }
      if (p) panels.push(p);
    }
    // Açınım (düz levha) ölçüsü: görünür + 2×büküm, askılı ise üst/alt + askı payı
    const sis = k.sistem || 'kaset', hY = +k.hYuva || 12, hTol = +k.hTol || 2;
    panels.forEach((p, i) => { p.no = 'K' + String(i + 1).padStart(3, '0');
      if (sis === 'hprofil') { p.aw = p.w + 2 * hY - hTol; p.ah = p.h + 2 * hY - hTol; }
      else if (sis === 'percin') { p.aw = p.w; p.ah = p.h; }
      else { p.aw = p.w + 2 * b; p.ah = p.h + 2 * bu + 2 * aski; } });
    // Tipleri grupla
    const types = new Map();
    for (const p of panels) { const key = Math.round(p.w) + '×' + Math.round(p.h) + (p.durum === 'yerinde ölç' ? '*' : ''); const t = types.get(key) || { key, w: p.w, h: p.h, aw: p.aw, ah: p.ah, adet: 0, durum: p.durum, nos: [] }; t.adet++; t.nos.push(p.no); types.set(key, t); }
    // Levha yerleşimi (raf algoritması, yön sabitse döndürme yok)
    const LW = +k.LW, LH = +k.LH, kp = +k.kesimPayi || 5, kenar = +k.levhaKenar || 10;
    const items = panels.filter((p) => p.durum !== 'yerinde ölç').map((p) => ({ no: p.no, w: p.aw, h: p.ah })).sort((a, z) => z.h - a.h || z.w - a.w);
    const sheets = []; const big = [];
    for (const it of items) {
      let w = it.w, h = it.h;
      const fits = (ww, hh) => ww <= LW - 2 * kenar && hh <= LH - 2 * kenar;
      if (!fits(w, h)) { if (!k.yonSabit && fits(h, w)) { [w, h] = [h, w]; it.rot = true; } else { big.push(it); continue; } }
      let placed = false;
      for (const s of sheets) {
        for (const sh of s.shelves) { if (h <= sh.h && sh.x + w <= LW - kenar) { s.items.push({ ...it, x: sh.x, y: sh.y, w, h }); sh.x += w + kp; placed = true; break; } }
        if (placed) break;
        if (s.y + h <= LH - kenar) { s.shelves.push({ y: s.y, h, x: kenar + w + kp }); s.items.push({ ...it, x: kenar, y: s.y, w, h }); s.y += h + kp; placed = true; break; }
      }
      if (!placed) { const s = { shelves: [{ y: kenar, h, x: kenar + w + kp }], items: [{ ...it, x: kenar, y: kenar, w, h }], y: kenar + h + kp }; sheets.push(s); }
    }
    if (big.length) warn.push(big.length + ' kaset levhaya sığmıyor (açınım > levha). Levha ölçüsünü büyüt ya da modülü küçült.');
    const flat = items.filter((i) => !big.includes(i)).reduce((s, i) => s + i.w * i.h, 0) / 1e6;
    const sheetA = sheets.length * LW * LH / 1e6;
    const net = panels.reduce((s, p) => s + p.w * p.h, 0) / 1e6;
    const brut = W * H / 1e6 - (k.bosluklar || []).reduce((s, o) => s + o.w * o.h, 0) / 1e6;
    const olc = panels.filter((p) => p.durum === 'yerinde ölç').length;
    if (olc) warn.push(olc + ' kaset boşlukla L şeklinde kesişiyor: yerinde ölçülüp ayrı çıkarılmalı (* ile işaretli).');
    if (+k.pw > 1500 || +k.ph > 4000) warn.push('Büyük kaset: rüzgâr yükü için arkaya takviye (berkitme) profili gerekebilir.');
    // Alt konstrüksiyon
    const dA = +k.dikmeAralik || 600, kA = +k.konsolAralik || 1000;
    // Dikmeler kaset derzlerinin hizasında + aralık dA'yı aşarsa ara dikme
    const dx = [0]; cols.forEach((c, i) => { const e = i === cols.length - 1 ? W : c.s + c.w + d / 2; const s0 = dx[dx.length - 1]; const n = Math.max(1, Math.ceil((e - s0) / dA)); for (let j = 1; j <= n; j++) dx.push(s0 + (e - s0) * j / n); });
    const nDik = dx.length, konsolPer = Math.ceil(H / kA) + 1, konsol = nDik * konsolPer, sabitK = nDik * Math.max(1, Math.ceil(H / 3500));
    const dikBoy = +k.dikmeBoy || 6000, dikSeg = Math.ceil(H / dikBoy);
    const kg = sheetA * (+k.kgm2 || 0);
    const vJ = r1((cols.length - 1) * H / 1000), hJ = r1((rows.length - 1) * W / 1000), cevre = r1(2 * (W + H) / 1000);
    function sisAcc() {
      if (sis === 'hprofil') return {
        ['Dikey H profili (m) — ' + (cols.length - 1) + ' derz × ' + Math.round(H) + ' mm']: vJ,
        ['Dikey H profili parça (boy ' + dikBoy + ')']: (cols.length - 1) * Math.ceil(H / dikBoy),
        ['Yatay H profili (m) — ' + (rows.length - 1) + ' sıra']: hJ,
        'Başlangıç/bitiş (U-kenar) profili (m)': cevre,
        'H profil vidası (≈ her 300 mm)': Math.round(((vJ + hJ) * 1000) / 300) * 2,
        'Derz silikonu (m, H içine hafif)': r1(vJ + hJ),
        'Silikon kartuş (≈ 12 m/kartuş)': Math.ceil((vJ + hJ) / 12) };
      if (sis === 'percin') return { 'Perçin / vida (≈ her 300 mm, çevre)': Math.round(panels.reduce((s, p) => s + 2 * (p.w + p.h), 0) / 300), 'Derz bandı (m)': r1(vJ + hJ) };
      const o = { 'Kaset askı pimi / perçin (≈)': Math.round(panels.reduce((s, p) => s + 2 * (p.w + p.h), 0) / 300), 'Köşe perçini (kaset başına 8)': panels.length * 8 };
      if (k.derzTip === 'fitil') o['Derz fitili (m)'] = r1(vJ + hJ);
      else if (k.derzTip === 'silikon') { o['Derz silikonu (m)'] = r1(vJ + hJ); o['Fitil (silikon altı köpük) (m)'] = r1(vJ + hJ); o['Silikon kartuş (≈ 12 m/kartuş)'] = Math.ceil((vJ + hJ) / 12); }
      else o['Açık derz arkası EPDM bant (m)'] = r1(vJ + hJ);
      return o;
    }
    const acc = {
      'Kompozit levha (adet)': sheets.length,
      'Alt konstrüksiyon dikme (T/L) — adet × H': nDik + ' × ' + Math.round(H) + ' mm',
      ['Dikme parça (boy ' + dikBoy + ')']: nDik * dikSeg,
      'Konsol sabit (dikme başına kat başı 1)': sabitK,
      'Konsol kayar': Math.max(0, konsol - sabitK),
      'Dübel / ankraj': konsol * 2,
      ...sisAcc(),
      'Isı yalıtımı (m²)': r1(brut)
    };
    return { sis, vJ, hJ, W, H, panels, types: [...types.values()], sheets, flat, sheetA, net, brut, fire: sheetA ? 1 - flat / sheetA : 0, kg, acc, warn, cols, rows, LW, LH, nDik, dA, dx, b, bu, aski };
  };

  // Levhaya göre firesiz (en az fireli) kaset modülü ve sipariş levha boyu önerisi
  AP.modulOner = function (k) {
    const W = +k.W, H = +k.H, d = +k.derz, sis = k.sistem || 'kaset', b = sis === 'kaset' ? +k.bukum : sis === 'hprofil' ? (+k.hYuva || 12) - (+k.hTol || 2) / 2 : 0, bu = sis === 'kaset' ? +(k.bukumUA || k.bukum) + (+k.aski || 0) : b;
    const LW = +k.LW, kp = +k.kesimPayi || 5, ken = +k.levhaKenar || 10, LHmax = +k.LHmax || 6800, out = [];
    for (let nc = 1; nc <= 60; nc++) {
      const w = (W - (nc - 1) * d) / nc; if (w > 2000) continue; if (w < 400) break;
      for (let nr = 1; nr <= 40; nr++) {
        const h = (H - (nr - 1) * d) / nr; if (h > 6000) continue; if (h < 400) break;
        const aw = w + 2 * b, ah = h + 2 * bu, n = nc * nr;
        // levha eni yönünde kaç kaset sığar (döndürme yoksa)
        const across = Math.floor((LW - 2 * ken + kp) / (aw + kp)); if (across < 1) continue;
        // ideal sipariş boyu: boy yönünde k sıra
        const along = Math.max(1, Math.floor((LHmax - 2 * ken + kp) / (ah + kp)));
        const perSheet = across * along, sheets = Math.ceil(n / perSheet);
        const rowsLast = Math.ceil((n - (sheets - 1) * perSheet) / across);
        const LH = Math.ceil(along * (ah + kp) - kp + 2 * ken), LHlast = Math.ceil(rowsLast * (ah + kp) - kp + 2 * ken);
        const area = (sheets - 1) * LW * LH + LW * LHlast, fire = 1 - (n * aw * ah) / area;
        out.push({ nc, nr, w, h, aw, ah, n, across, along, sheets, LH, LHlast, fire });
      }
    }
    return out.sort((a, z) => a.fire - z.fire || z.w * z.h - a.w * a.h).slice(0, 8);
  };

  AP.drawKompozit = function (res, k) {
    const { W, H } = res, pad = Math.max(W, H) * 0.06 + 120;
    let s = `<svg class="draw" style="font-size:${Math.max(W, H) / 40}px" viewBox="${-pad} ${-pad} ${W + 2 * pad} ${H + 2 * pad}" role="img" aria-label="Kompozit cephe görünüşü">`;
    s += `<rect class="duvar" x="0" y="0" width="${W}" height="${H}"/>`;
    for (const x of res.dx) s += `<line class="dikmeline" x1="${x}" y1="0" x2="${x}" y2="${H}"/>`;
    for (const p of res.panels) {
      const y = H - p.y - p.h;
      s += `<rect class="panel ${p.durum === 'tam' ? '' : p.durum === 'yerinde ölç' ? 'olc' : 'kes'}" x="${p.x}" y="${y}" width="${p.w}" height="${p.h}"/>`;
      if (p.w > W / 40 && p.h > 120) s += `<text class="pno" x="${p.x + p.w / 2}" y="${y + p.h / 2}" text-anchor="middle" dominant-baseline="middle">${p.no}</text>`;
    }
    for (const o of k.bosluklar || []) s += `<rect class="bosluk" x="${o.x}" y="${H - o.y - o.h}" width="${o.w}" height="${o.h}"/>`;
    if (res.cols.length > 1 && res.cols.length < 40) res.cols.forEach((c) => (s += AP.svgDimH(c.s, c.s + c.w, H + pad * 0.22, Math.round(c.w), 'dim sub')));
    if (res.rows.length > 1 && res.rows.length < 30) res.rows.forEach((r) => (s += AP.svgDimV(H - r.s - r.w, H - r.s, W + pad * 0.22, Math.round(r.w), 'dim sub')));
    s += AP.svgDimH(0, W, H + pad * 0.6, Math.round(W)) + AP.svgDimV(0, H, -pad * 0.5, Math.round(H));
    return s + '</svg>';
  };

  AP.drawSheets = function (res) {
    return res.sheets.map((sh, i) => {
      const used = sh.items.reduce((a, it) => a + it.w * it.h, 0) / (res.LW * res.LH);
      return `<figure class="sheet"><svg viewBox="-10 -10 ${res.LW + 20} ${res.LH + 20}" role="img" aria-label="Levha ${i + 1}"><rect class="lev" x="0" y="0" width="${res.LW}" height="${res.LH}"/>${sh.items.map((it) => `<rect class="kas" x="${it.x}" y="${it.y}" width="${it.w}" height="${it.h}"/><text x="${it.x + it.w / 2}" y="${it.y + it.h / 2}" text-anchor="middle" dominant-baseline="middle" font-size="${Math.min(it.w, it.h) / 4}">${it.no}${it.rot ? '↻' : ''}</text>`).join('')}</svg><figcaption>Levha ${i + 1} · doluluk %${Math.round(used * 100)}</figcaption></figure>`;
    }).join('');
  };

  // Kaset açınımı (köşe kesimli düz levha + V-kanal çizgileri) SVG
  AP.drawAcinim = function (t, k) {
    if ((k.sistem || 'kaset') !== 'kaset') { const W = t.aw, H = t.ah, pad = 120; return `<svg class="draw acin" style="font-size:${Math.max(W, H) / 22}px" viewBox="${-pad} ${-pad} ${W + 2 * pad} ${H + 2 * pad}" role="img" aria-label="Düz levha ${t.key}"><rect class="kas" x="0" y="0" width="${W}" height="${H}"/>` + AP.svgDimH(0, W, H + 70, Math.round(W)) + AP.svgDimV(0, H, -70, Math.round(H)) + '</svg>'; }
    const b = +k.bukum + 2, a = +k.aski || 0, W = t.aw, H = t.ah, pad = 120, bu = +(k.bukumUA || k.bukum);
    const yb = bu + a + 2; // üst/alt büküm + askı + 2 mm köşe boşluğu
    const path = `M${b} 0H${W - b}V${yb}H${W}V${H - yb}H${W - b}V${H}H${b}V${H - yb}H0V${yb}H${b}Z`;
    let s = `<svg class="draw acin" style="font-size:${Math.max(W, H) / 22}px" viewBox="${-pad} ${-pad} ${W + 2 * pad} ${H + 2 * pad}" role="img" aria-label="Kaset açınımı ${t.key}"><path class="kas" d="${path}"/>`;
    s += `<g class="vk"><line x1="${b - 2}" y1="${bu + a}" x2="${W - b + 2}" y2="${bu + a}"/><line x1="${b - 2}" y1="${H - bu - a}" x2="${W - b + 2}" y2="${H - bu - a}"/><line x1="${b - 2}" y1="${bu + a}" x2="${b - 2}" y2="${H - bu - a}"/><line x1="${W - b + 2}" y1="${bu + a}" x2="${W - b + 2}" y2="${H - bu - a}"/>${a ? `<line x1="${b}" y1="${a}" x2="${W - b}" y2="${a}"/><line x1="${b}" y1="${H - a}" x2="${W - b}" y2="${H - a}"/>` : ''}</g>`;
    s += AP.svgDimH(0, W, H + 70, Math.round(W)) + AP.svgDimV(0, H, -70, Math.round(H)) + AP.svgDimH(b, W - b, -50, Math.round(W - 2 * b), 'dim sub');
    return s + '</svg>';
  };

  AP.dxfKompozit = function (res, k) {
    const d = AP.DXF();
    d.rect(0, 0, res.W, res.H, 'KASA');
    for (const p of res.panels) { d.rect(p.x, p.y, p.w, p.h, p.durum === 'tam' ? 'PANEL' : 'KESIK'); d.text(p.x + 20, p.y + 20, Math.min(60, p.h / 6), p.no, 'YAZI'); }
    for (const o of k.bosluklar || []) d.rect(+o.x, +o.y, +o.w, +o.h, 'CAM');
    d.dimH(0, res.W, 0, -400); d.dimV(0, res.H, 0, -400);
    res.cols.forEach((c) => d.dimH(c.s, c.s + c.w, 0, -200)); res.rows.forEach((r) => d.dimV(r.s, r.s + r.w, 0, -200));
    d.text(0, res.H + 150, 80, `DERZ PLANI - ${{ kaset: 'kaset', hprofil: 'H profilli', percin: 'percinli duz levha' }[res.sis] || ''} - derz ${k.derz} mm`, 'YAZI');
    // açınımlar sağa
    let ox = res.W + 1500, oy = 0; const b0 = +k.bukum, bu = +(k.bukumUA || k.bukum), a = +k.aski || 0, b = b0 + 2;
    for (const t of res.types) {
      const W = t.aw, H = t.ah, yb = bu + a + 2;
      const pts = [[b, 0], [W - b, 0], [W - b, yb], [W, yb], [W, H - yb], [W - b, H - yb], [W - b, H], [b, H], [b, H - yb], [0, H - yb], [0, yb], [b, yb]];
      for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; d.line(ox + p[0], oy + p[1], ox + q[0], oy + q[1], 'PANEL'); }
      const vy = bu + a; d.line(ox + b0, oy + vy, ox + W - b0, oy + vy, 'ACILIM'); d.line(ox + b0, oy + H - vy, ox + W - b0, oy + H - vy, 'ACILIM'); d.line(ox + b0, oy + vy, ox + b0, oy + H - vy, 'ACILIM'); d.line(ox + W - b0, oy + vy, ox + W - b0, oy + H - vy, 'ACILIM');
      d.text(ox, oy + H + 60, 50, `${t.key} acinim ${Math.round(W)}x${Math.round(H)} - ${t.adet} adet`, 'YAZI');
      oy += H + 400;
    }
    // levha yerleşimleri (freze/CNC için)
    let lx = 0; const ly = -res.LH - 1500;
    res.sheets.forEach((sh, i) => { d.rect(lx, ly, res.LW, res.LH, 'LEVHA'); sh.items.forEach((it) => { d.rect(lx + it.x, ly + res.LH - it.y - it.h, it.w, it.h, 'PANEL'); d.text(lx + it.x + 20, ly + res.LH - it.y - it.h / 2, 50, it.no + (it.rot ? ' R' : ''), 'YAZI'); }); d.text(lx, ly - 120, 70, 'LEVHA ' + (i + 1), 'YAZI'); lx += res.LW + 600; });
    return d;
  };

  // ===================== GİYDİRME CEPHE (dikme-kayıt) =====================
  AP.calcCephe = function (c, seri) {
    const used = new Set(); const sp = seri?.p || {};
    const g = (key, def) => { const v = sp[key]; if (v !== undefined && v !== null && v !== '') return +v; used.add(key); return def; };
    const dG = g('dikmeG', 50), dD = g('dikmeD', 150), kD = g('kayitD', Math.max(60, dG + 10)), camB = g('camBind', c.sistem === 'silikon' || c.sistem === 'kasetli' ? 12 : 15), dil = g('dilatasyon', 15), boy = g('boy', 6000), camTol = g('camTol', 4);
    const W = +c.W, H = +c.H, warn = [];
    // akslar
    let ax = [];
    if (c.aksListe && String(c.aksListe).trim()) { let x = 0; ax = [0]; for (const v of String(c.aksListe).split(/[;, ]+/).map(Number).filter((v) => v > 0)) { x += v; ax.push(x); } if (Math.abs(x - W) > 1) warn.push('Aks aralıkları toplamı (' + x + ') cephe enine (' + W + ') eşit değil.'); }
    else { const n = Math.max(1, Math.round(W / (+c.aks || 1250))); ax = Array.from({ length: n + 1 }, (_, i) => (W * i) / n); }
    let lv = [];
    if (c.kayitListe && String(c.kayitListe).trim()) { let y = 0; lv = [0]; for (const v of String(c.kayitListe).split(/[;, ]+/).map(Number).filter((v) => v > 0)) { y += v; lv.push(y); } if (Math.abs(y - H) > 1) warn.push('Kayıt aralıkları toplamı (' + y + ') cephe yüksekliğine (' + H + ') eşit değil.'); }
    else { const n = Math.max(1, Math.round(H / (+c.kayit || 1500))); lv = Array.from({ length: n + 1 }, (_, i) => (H * i) / n); }
    // uç dikmeler/kayıtlar cephe içinde: dış ölçüden dış ölçüye
    const kG = g('kayitG', dG);
    ax[0] += dG / 2; ax[ax.length - 1] -= dG / 2; lv[0] += kG / 2; lv[lv.length - 1] -= kG / 2;
    const kat = +c.katH || 0;
    const cuts = [], glass = [], acc = {}, add = (k, v) => (acc[k] = (acc[k] || 0) + v);
    const pk = (rol, def) => { const p = (seri?.profiller || {})[rol] || {}; return { kod: p.kod || (seri?.kisa || 'GC') + '-' + rol.toUpperCase(), kgm: +p.kgm || def }; };
    const P = { dikme: pk('dikme', 2.6), kayit: pk('kayit', 2.0), baski: pk('baski', 0.5), kapak: pk('kapak', 0.4), kaset: pk('kaset', 0.6) };
    const cut = (rol, ad, len, aci, konum, adet) => cuts.push({ profil: P[rol].kod, ad, len, aci, konum, adet, kgm: P[rol].kgm });
    // dikmeler: kat yüksekliğine (veya boy sınırına) göre parçala, dilatasyon bırak
    const segLen = kat > 0 ? kat : boy;
    const segs = []; { let y = 0; while (y < H - 1) { const L = Math.min(segLen, H - y); segs.push(L); y += L; } }
    if (segLen > boy) warn.push('Kat yüksekliği profil boyundan uzun: dikme ek yeri gerekir.');
    ax.forEach((x, i) => segs.forEach((L, j) => cut('dikme', 'Dikme', L - (j < segs.length - 1 ? dil : 0), '90°/90°', `aks ${i + 1}, parça ${j + 1}`, 1)));
    add('Dikme ek parçası (dilatasyon manşonu)', ax.length * (segs.length - 1));
    add('Ankraj sabit (dikme parçası başına üstte 1)', ax.length * segs.length); add('Ankraj kayar (dikme parçası başına altta 1)', ax.length * segs.length); add('Dübel / kimyasal ankraj (≈ ankraj × 2)', ax.length * segs.length * 4);
    // kayıtlar ve camlar
    for (let i = 0; i < ax.length - 1; i++) {
      const net = ax[i + 1] - ax[i] - dG;
      for (let j = 0; j < lv.length; j++) cut('kayit', 'Kayıt', net, '90°/90°', `açıklık ${i + 1}, seviye ${j + 1}`, 1);
      add('Kayıt bağlantı takozu', lv.length * 2);
      for (let j = 0; j < lv.length - 1; j++) {
        const hn = lv[j + 1] - lv[j] - kG;
        const cw = net + 2 * camB - camTol, ch = hn + 2 * camB - camTol;
        const tip = (c.acilir || []).includes(`${i + 1}.${j + 1}`) ? 'açılır kanat (gizli kanat)' : 'sabit';
        glass.push({ konum: `${i + 1}.${j + 1} ${tip}`, w: cw, h: ch, adet: 1, i, j });
        add('Cam oturma takozu', 2); add('EPDM cam contası (m)', r1((2 * (cw + ch) * 2) / 1000));
        if (tip !== 'sabit') { add('Gizli kanat aksesuar seti', 1); add('Gizli kanat profili (m, ≈ cam çevresi)', r1(2 * (cw + ch) / 1000)); }
      }
    }
    const sis = c.sistem || 'kapakli';
    const kapakDikey = sis === 'kapakli' || sis === 'yariDikey', kapakYatay = sis === 'kapakli' || sis === 'yariYatay';
    if (kapakDikey) ax.forEach((x, i) => segs.forEach((L, j) => { cut('baski', 'Baskı profili', L, '90°/90°', `aks ${i + 1} (dikey) parça ${j + 1}`, 1); cut('kapak', 'Kapak profili', L, '90°/90°', `aks ${i + 1} (dikey) parça ${j + 1}`, 1); }));
    if (kapakYatay) for (let i = 0; i < ax.length - 1; i++) { const net = ax[i + 1] - ax[i] - dG; cut('baski', 'Baskı profili', net, '90°/90°', `açıklık ${i + 1} (yatay)`, lv.length); cut('kapak', 'Kapak profili', net, '90°/90°', `açıklık ${i + 1} (yatay)`, lv.length); }
    if (kapakDikey || kapakYatay) add('Baskı profili vidası (≈ her 250 mm)', Math.round(((kapakDikey ? ax.length * H : 0) + (kapakYatay ? (W - dG * (ax.length - 1)) * lv.length : 0)) / 250));
    const silM = r1(glass.reduce((s, g2) => s + 2 * (g2.w + g2.h), 0) / 1000);
    if (sis === 'silikon') { add('Yapısal silikon (m)', silM); add('Hava sızdırmazlık silikonu (m)', silM); add('Silikon altı fitil (köpük) (m)', silM); }
    if (sis === 'yariDikey' || sis === 'yariYatay') { add('Yapısal silikon (kapaksız kenarlar) (m)', r1(silM / 2)); add('Hava sızdırmazlık silikonu (m)', r1(silM / 2)); }
    if (sis === 'kasetli') {
      // cam kaset çerçevesi: camın arkasına yapıştırılan kaset profili, 45° gönye, kaset = cam − 2×içe çekme
      const ic = g('kasetIc', 10);
      glass.forEach((g2) => { cut('kaset', 'Cam kaset profili', g2.w - 2 * ic, '45°/45°', `kaset ${g2.konum} yatay`, 2); cut('kaset', 'Cam kaset profili', g2.h - 2 * ic, '45°/45°', `kaset ${g2.konum} dikey`, 2); });
      add('Kaset köşe takozu', glass.length * 4); add('Yapısal silikon (kaset–cam) (m)', silM); add('Hava sızdırmazlık silikonu (dış derz) (m)', silM); add('Kaset askı/klips (≈ her 400 mm)', Math.round(silM * 1000 / 400));
      warn.push('Cam kasetli sistem: kaset profili içe çekme payı (' + ic + ' mm) ve askı detayı seri kataloğundan doğrulanmalı.');
    }
    const maxSpan = Math.max(...ax.slice(1).map((v, i) => v - ax[i]));
    if (maxSpan > 1800) warn.push('Aks aralığı ' + Math.round(maxSpan) + ' mm: cam ve kayıt sehimi için statik kontrol gerekir.');
    if ((c.acilir || []).length) warn.push('Açılır (gizli kanat) bölmeler: kanat profili ve kanat camı ölçüsü seri kataloğuna göre ayrıca kontrol edilmeli; burada cam sabit cam ölçüsüyle verildi.');
    glass.forEach((gl) => { if (gl.w * gl.h / 1e6 > 6) warn.push(`Cam ${gl.konum} ${r1(gl.w * gl.h / 1e6)} m² — büyük cam, taşıma/montaj ekipmanı ve statik kontrol.`); });
    return { W, H, ax, lv, dG, kG, dD, kD, camB, cuts, glass, acc, warn, used: [...used], segs, dil };
  };

  AP.drawCephe = function (res, c) {
    const { W, H, dG } = res, pad = Math.max(W, H) * 0.09 + 200;
    let s = `<svg class="draw" style="font-size:${Math.max(W, H) / 40}px" viewBox="${-pad} ${-pad} ${W + 2 * pad} ${H + 2 * pad}" role="img" aria-label="Giydirme cephe görünüşü">`;
    for (const gl of res.glass) {
      const x0 = res.ax[gl.i] + dG / 2, y0 = H - res.lv[gl.j + 1] + res.kG / 2, w = res.ax[gl.i + 1] - res.ax[gl.i] - dG, h = res.lv[gl.j + 1] - res.lv[gl.j] - res.kG;
      s += `<rect class="cam" x="${x0}" y="${y0}" width="${w}" height="${h}"/>`;
      if (!gl.konum.includes('sabit')) s += `<path class="sym" d="M${x0} ${y0 + h}L${x0 + w / 2} ${y0}L${x0 + w} ${y0 + h}"/>`;
      if (w > W / 25) s += `<text class="pno" x="${x0 + w / 2}" y="${y0 + h / 2}" text-anchor="middle">${gl.i + 1}.${gl.j + 1}</text>`;
    }
    res.ax.forEach((x) => { s += `<rect class="kasa" x="${x - dG / 2}" y="0" width="${dG}" height="${H}"/>`; });
    res.lv.forEach((y) => { s += `<rect class="kayit" x="0" y="${H - y - res.kG / 2}" width="${W}" height="${res.kG}"/>`; });
    let yy = 0; res.segs.forEach((L, i) => { yy += L; if (i < res.segs.length - 1) s += `<line class="dil" x1="${-60}" y1="${H - yy}" x2="${W + 60}" y2="${H - yy}"/>`; });
    for (let i = 0; i < res.ax.length - 1; i++) s += AP.svgDimH(res.ax[i], res.ax[i + 1], H + pad * 0.3, Math.round(res.ax[i + 1] - res.ax[i]), 'dim sub');
    s += AP.svgDimH(0, W, H + pad * 0.78, Math.round(W)) + AP.svgDimV(0, H, -pad * 0.55, Math.round(H));
    for (let j = 0; j < res.lv.length - 1; j++) s += AP.svgDimV(H - res.lv[j + 1], H - res.lv[j], W + pad * 0.3, Math.round(res.lv[j + 1] - res.lv[j]), 'dim sub');
    return s + '</svg>';
  };

  AP.dxfCephe = function (res) {
    const d = AP.DXF(), { W, H, dG } = res;
    res.ax.forEach((x) => d.rect(x - dG / 2, 0, dG, H, 'DIKME'));
    res.lv.forEach((y) => d.rect(0, y - dG / 2, W, dG, 'KAYIT'));
    res.glass.forEach((gl) => { const x0 = res.ax[gl.i] + dG / 2, y0 = res.lv[gl.j] + dG / 2; d.text(x0 + 40, y0 + 40, 50, `${gl.konum} cam ${Math.round(gl.w)}x${Math.round(gl.h)}`, 'YAZI'); });
    d.dimH(0, W, 0, -300); d.dimV(0, H, 0, -300);
    for (let i = 0; i < res.ax.length - 1; i++) d.dimH(res.ax[i], res.ax[i + 1], 0, -150);
    return d;
  };
})(window.AP);
