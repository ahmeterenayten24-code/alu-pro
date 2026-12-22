// Arayüz: durum, formlar, sekmeler, çıktılar, kayıt
(function (AP) {
  const { $, esc, r1, mmf, tl, num } = AP;

  AP.CAMLAR = [
    { ad: '4+16+4', t: 8 }, { ad: '4+16+4 Low-E', t: 8 }, { ad: '4+12+4', t: 8 }, { ad: '6+16+6', t: 12 }, { ad: '6+16+6 Low-E temperli', t: 12 },
    { ad: '44.2+16+6 lamine', t: 14.8 }, { ad: '4+16+4+16+4 üçlü', t: 12 }, { ad: '6 tek cam', t: 6 }, { ad: '8 temperli', t: 8 }, { ad: '10 temperli', t: 10 }
  ].concat(AP.CAM_EK || []);
  const AKS_AD = ['Kasa köşe takozu (gönye)', 'Kanat köşe takozu (gönye)', 'Kayıt bağlantı parçası', 'Cam takozu', 'Pencere menteşesi', 'Pencere kolu', 'Vasistas makas seti', 'Çift açılım aksesuar seti', 'Kapı menteşesi', 'Kapı kilidi', 'Kapı kolu takımı', 'Kapı kapatıcı (ops.)', 'Kanat contası (m)', 'Cam contası (m)', 'Sürme tekerleği', 'Sürme kilit/kol', 'Fırça conta (m)', 'Ray/kasa drenaj kapağı'];
  const PNAME = { kasaD: 'Kasa derinliği', kanatD: 'Kanat derinliği', kasaG: 'Kasa görünür genişlik', kanatG: 'Kanat görünür genişlik', kayitG: 'Kayıt görünür genişlik', bindirme: 'Kanat–kasa bindirmesi (her kenar)', kanatCam: 'Kanat camı farkı (cam − kanat iç)', sabitCam: 'Sabit cam farkı (cam − net açıklık)', citaG: 'Çıta yüksekliği', kayitPay: 'Kayıt kesim farkı', kapiKanatG: 'Kapı kanadı görünür genişlik', camMin: 'Cam kalınlığı min', camMax: 'Cam kalınlığı max', uf: 'Uf (W/m²K)', maxKanatW: 'Maks. kanat eni', maxKanatH: 'Maks. kanat boyu', maxKanatAgirlik: 'Maks. kanat ağırlığı (kg)', boy: 'Profil boyu (mm)', yanPay: 'Sürme kanat yan payı', ortaBindirme: 'Sürme orta bindirme', yukPay: 'Sürme kanat boy farkı', kasaAci: 'Kasa kesim açısı', kanatAci: 'Kanat kesim açısı', dikmeG: 'Dikme görünür genişlik', dikmeD: 'Dikme derinliği', kayitD: 'Kayıt derinliği', camBind: 'Cam kenar bindirmesi (her kenar)', dilatasyon: 'Dikme dilatasyonu', esikH: 'Eşik yüksekliği', kapiAltBosluk: 'Kapı kanadı alt boşluğu', citaAci: 'Çıta kesim açısı (45 / 90)', camTol: 'Cam toleransı (toplam)', kayitBaglanti: 'Ara kayıt bağlantısı (kertme / klips)', camYuvasi: 'Kanat cam yuvası (her kenar)', kasaCamYuvasi: 'Kasa/kayıt cam yuvası (her kenar)', camBosluk: 'Cam boşluğu (her kenar)', kasaIcTirnak: 'Kasa iç tırnak', kasaDisTirnak: 'Kasa dış tırnak', kanatIcTirnak: 'Kanat iç tırnak', kanatDisTirnak: 'Kanat dış tırnak', kasaFitilSira: 'Kasa fitili sıra sayısı', kanatFitilSira: 'Kanat fitili sıra sayısı', ortaConta: 'Orta conta (1 = var)', fitilFire: 'Fitil firesi (%)', birlesimAdaptorG: 'Birleşim adaptörü görünür genişlik', kanatYatayG: 'Sürme kanat yatay yüz', kenetG: 'Sürme kenet yüzü', kayitG: 'Kayıt görünür genişlik', kasetIc: 'Cam kaset içe çekme payı', kertmePayi: 'Ara kayıt kertme payı (her uç, mm)', etKalinligi: 'Profil et kalınlığı (mm)' };
  const FIELDS = {
    menteseli: ['kasaD', 'kanatD', 'kasaG', 'kanatG', 'kayitG', 'bindirme', 'kanatCam', 'sabitCam', 'citaG', 'citaAci', 'camYuvasi', 'kasaCamYuvasi', 'camBosluk', 'kayitBaglanti', 'kertmePayi', 'kayitPay', 'esikH', 'kapiAltBosluk', 'birlesimAdaptorG', 'kasaIcTirnak', 'kasaDisTirnak', 'kanatIcTirnak', 'kanatDisTirnak', 'kasaFitilSira', 'kanatFitilSira', 'ortaConta', 'fitilFire', 'etKalinligi', 'camMin', 'camMax', 'uf', 'maxKanatW', 'maxKanatH', 'maxKanatAgirlik', 'boy'],
    surme: ['kasaD', 'kanatD', 'kasaG', 'kanatG', 'kanatYatayG', 'kenetG', 'etKalinligi', 'yanPay', 'ortaBindirme', 'yukPay', 'kanatCam', 'kasaAci', 'kanatAci', 'camMin', 'camMax', 'uf', 'maxKanatAgirlik', 'boy'],
    giydirme: ['dikmeG', 'kayitG', 'dikmeD', 'kayitD', 'etKalinligi', 'kasetIc', 'camBind', 'camTol', 'dilatasyon', 'camMin', 'camMax', 'uf', 'boy']
  };
  FIELDS.kapi = [...FIELDS.menteseli, 'kapiKanatG'];
  const ROLES = { menteseli: ['kasa', 'kanat', 'kayit', 'cita', 'kapiKanat', 'esik', 'adaptor', 'birlesim', 'denizlik'], kapi: ['kasa', 'kanat', 'kayit', 'cita', 'kapiKanat', 'esik', 'adaptor', 'birlesim', 'denizlik'], surme: ['kasa', 'kanat', 'kenet'], giydirme: ['dikme', 'kayit', 'baski', 'kapak', 'kaset'] };
  const GC_DEF = { dikmeG: 50, dikmeD: 150, kayitD: 60, camBind: 15, camTol: 4, dilatasyon: 15, boy: 6000 };

  // ---------------- Durum ----------------
  let uid = 1; const nid = () => 'p' + Date.now().toString(36) + (uid++);
  const newPoz = (i = 1) => ({ id: nid(), poz: 'P' + String(i).padStart(2, '0'), ad: '', adet: 1, renk: '', marka: 'Zahit', seri: 'zahit-w65-yal-t-ml-pencere-ve-kap', mod: 'grid', cam: '4+16+4', W: 1600, H: 1400, esik: true, kanatSayisi: 2, ray: 2, cols: [{ w: 800, rows: [{ h: 1400, tip: 'sabit' }] }, { w: 800, rows: [{ h: 1400, tip: 'ciftSag' }] }] });
  const DEF = () => ({
    ad: '', pozlar: [newPoz(1)], aktif: 0, ozel: {},
    kmp: { W: 12000, H: 3500, pw: 1250, ph: 2500, derz: 15, bukum: 30, bukumUA: 30, aski: 0, bolme: 'modul', marka: 'Alucobond', LW: 1500, LH: 5000, kal: 4, kgm2: 7.6, kesimPayi: 6, levhaKenar: 10, yonSabit: true, dikmeAralik: 600, konsolAralik: 1000, dikmeBoy: 6000, bosluklar: [{ x: 2000, y: 900, w: 1600, h: 1500 }] },
    gc: { marka: 'Zahit', seri: 'zahit-f50-kapakl-cephe', sistem: 'kapakli', cam: '6+16+6 Low-E temperli', W: 9000, H: 7200, aks: 1500, kayit: 1800, aksListe: '', kayitListe: '', katH: 3600, acilir: '' },
    fiyat: { cam: {}, aks: {} },
    set: { kerf: 4, uc: 10, firma: 'Buray Mühendislik', alkg: 0, isc: 0, levm2: 0, kmont: 0 }
  });
  let S = Object.assign(DEF(), AP.ls.get('state', {}));
  S.kmp = Object.assign(DEF().kmp, S.kmp); S.gc = Object.assign(DEF().gc, S.gc); S.set = Object.assign(DEF().set, S.set); S.fiyat = Object.assign(DEF().fiyat, S.fiyat);
  if (!S.pozlar?.length) S.pozlar = [newPoz(1)];
  if (!S.set.firma) S.set.firma = 'Buray Mühendislik';
  AP.S = () => S;
  const persist = () => { AP.ls.set('state', S); window.claude?.hot?.snapshot?.(() => S); };

  const seriler = () => { const base = AP.SERILER.map((s) => S.ozel[s.id] || s); const ek = Object.values(S.ozel).filter((o) => !AP.SERILER.some((s) => s.id === o.id)); return [...base, ...ek]; };
  const seriById = (id) => seriler().find((s) => s.id === id);
  const tipOK = (s, mod) => (mod === 'surme' ? s.tip === 'surme' : mod === 'giydirme' ? s.tip === 'giydirme' : s.tip === 'menteseli' || s.tip === 'kapi');
  const camT = (ad) => AP.camCam ? AP.camCam(ad) : (AP.CAMLAR.find((c) => c.ad === ad) || { t: 8 }).t;
  const syncSettings = () => { AP.settings.kerf = +S.set.kerf || 4; AP.settings.ucKesim = +S.set.uc || 10; };

  function fillSel(sel, items, val) { sel.innerHTML = items.map((i) => `<option value="${esc(i.v)}">${esc(i.t)}</option>`).join(''); if (items.some((i) => i.v === val)) sel.value = val; }
  function seriBadge(s) { return s ? `<div style="font-size:12.5px"><span class="badge ${s.duzenlendi ? 'ozel' : esc(s.guven)}">${s.duzenlendi ? 'düzenlendi' : esc(s.guven)}</span> ${s.p?.kasaD ? 'kasa ' + s.p.kasaD + ' mm · ' : ''}${s.p?.dikmeG ? 'dikme ' + s.p.dikmeG + ' mm · ' : ''}${s.p?.camMax ? 'cam ≤' + s.p.camMax + ' mm · ' : ''}${s.p?.uf ? 'Uf ' + s.p.uf : ''} ${s.kaynak ? `<a href="${esc(s.kaynak)}" target="_blank" rel="noopener">kaynak</a>` : ''}</div>` : ''; }

  // ---------------- Sekmeler ----------------
  $('tabs').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; for (const x of $('tabs').children) x.setAttribute('aria-selected', x === b); document.querySelectorAll('.view').forEach((v) => v.classList.toggle('on', v.id === 'v-' + b.dataset.v)); S.tab = b.dataset.v; persist(); renderAll(); });
  function subtabs(id) { const el = $(id); el.addEventListener('click', (e) => { const b = e.target.closest('button[data-p]'); if (!b) return; el.querySelectorAll('button[data-p]').forEach((x) => x.setAttribute('aria-selected', x === b)); el.parentElement.querySelectorAll(':scope > .pane').forEach((p) => p.classList.toggle('on', p.dataset.p === b.dataset.p)); renderAll(); }); }
  ['dSub', 'kSub', 'cSub'].forEach(subtabs);
  const activePane = (id) => $(id).querySelector('button[aria-selected=true]')?.dataset.p;

  // ================= DOĞRAMA =================
  const poz = () => S.pozlar[S.aktif] || S.pozlar[0];
  function renderPozList() {
    $('pozList').innerHTML = S.pozlar.map((p, i) => `<button data-i="${i}" aria-current="${i === S.aktif}"><span><b>${esc(p.poz)}</b> ${esc(p.ad)}</span><small>${p.W}×${p.H} · ${p.adet} ad</small></button>`).join('');
  }
  $('pozList').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; S.aktif = +b.dataset.i; loadPozForm(); renderAll(); });
  $('pYeni').onclick = () => { S.pozlar.push(newPoz(S.pozlar.length + 1)); S.aktif = S.pozlar.length - 1; loadPozForm(); renderAll(); };
  $('pKop').onclick = () => { const c = JSON.parse(JSON.stringify(poz())); c.id = nid(); c.poz = 'P' + String(S.pozlar.length + 1).padStart(2, '0'); S.pozlar.push(c); S.aktif = S.pozlar.length - 1; loadPozForm(); renderAll(); };
  $('pSil').onclick = () => { if (S.pozlar.length < 2) return AP.toast('En az bir poz kalmalı'); S.pozlar.splice(S.aktif, 1); S.aktif = Math.max(0, S.aktif - 1); loadPozForm(); renderAll(); };

  function loadPozForm() {
    const p = poz();
    ['poz', 'adet', 'renk', 'ad', 'W', 'H'].forEach((k) => ($('d_' + k).value = p[k] ?? ''));
    $('d_duvarKal').value = p.duvarKal || ''; $('d_denizlikDonus').value = p.denizlikDonus || ''; $('d_birSol').checked = !!p.birSol; $('d_birSag').checked = !!p.birSag;
    $('d_mod').value = p.mod; $('d_esik').checked = p.esik !== false; $('d_kanat').value = p.kanatSayisi || 2; $('d_ray').value = p.ray || 2;
    fillSel($('d_cam'), AP.CAMLAR.map((c) => ({ v: c.ad, t: c.ad })), p.cam);
    fillSeriSel('d', p, p.mod);
    $('gridCard').hidden = p.mod === 'surme'; $('surCard').hidden = p.mod !== 'surme';
    renderGridEditor();
    if (AP.loadMlz) AP.loadMlz(p);
  }
  function fillSeriSel(pre, o, mod) {
    const all = seriler().filter((s) => tipOK(s, mod));
    const markalar = [...new Set(all.map((s) => s.marka))];
    if (!markalar.includes(o.marka)) o.marka = markalar[0];
    fillSel($(pre + '_marka'), markalar.map((m) => ({ v: m, t: m })), o.marka);
    const list = all.filter((s) => s.marka === o.marka);
    if (!list.some((s) => s.id === o.seri)) o.seri = list[0]?.id;
    fillSel($(pre + '_seri'), list.map((s) => ({ v: s.id, t: s.seri })), o.seri);
    $(pre + '_seriInfo').innerHTML = seriBadge(seriById(o.seri));
  }
  function renderGridEditor() {
    const p = poz();
    $('gEdit').innerHTML = p.cols.map((c, ci) => `<div class="gcol"><div class="hd"><label>Sütun ${ci + 1} eni (mm)<input type="number" data-c="${ci}" data-k="w" value="${Math.round(c.w)}"></label><button class="ico" data-act="addRow" data-c="${ci}" title="Satır ekle">＋</button><button class="ico" data-act="delCol" data-c="${ci}" title="Sütunu sil">✕</button></div>${c.rows.map((r, ri) => `<div class="grow"><input type="number" aria-label="Satır yüksekliği" data-c="${ci}" data-r="${ri}" data-k="h" value="${Math.round(r.h)}"><select data-c="${ci}" data-r="${ri}" data-k="tip">${Object.entries(AP.TIPLER).map(([k, t]) => `<option value="${k}" ${k === r.tip ? 'selected' : ''}>${t.ad}</option>`).join('')}</select><button class="ico" data-act="delRow" data-c="${ci}" data-r="${ri}" title="Satırı sil">✕</button></div>`).join('')}</div>`).join('');
  }
  $('presets').innerHTML = AP.PRESETS.map((p, i) => `<button class="btn sm" data-i="${i}">${esc(p.ad)}</button>`).join('');
  $('presets').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const pr = AP.PRESETS[b.dataset.i], p = poz(); p.W = pr.W; p.H = pr.H; p.mod = 'grid';
    const sf = pr.cols.reduce((s, c) => s + c.f, 0); let ax = 0;
    p.cols = pr.cols.map((c, i) => { const w = i === pr.cols.length - 1 ? pr.W - ax : Math.round(pr.W * c.f / sf); ax += w; const rf = c.rows.reduce((s, r) => s + r.f, 0); let ay = 0; return { w, rows: c.rows.map((r, j) => { const h = j === c.rows.length - 1 ? pr.H - ay : Math.round(pr.H * r.f / rf); ay += h; return { h, tip: r.tip }; }) }; });
    loadPozForm(); renderAll(); });
  $('gAddCol').onclick = () => { const p = poz(); const last = p.cols[p.cols.length - 1]; const w = Math.round(last.w / 2); last.w -= w; p.cols.push({ w, rows: [{ h: +p.H, tip: 'sabit' }] }); renderGridEditor(); renderAll(); };
  $('gEdit').addEventListener('click', (e) => { const b = e.target.closest('button[data-act]'); if (!b) return; const p = poz(), ci = +b.dataset.c;
    if (b.dataset.act === 'addRow') { const c = p.cols[ci], last = c.rows[c.rows.length - 1], h = Math.round(last.h / 2); last.h -= h; c.rows.unshift({ h, tip: 'vasistas' }); }
    if (b.dataset.act === 'delRow') { const c = p.cols[ci]; if (c.rows.length > 1) { const [r] = c.rows.splice(+b.dataset.r, 1); c.rows[Math.max(0, +b.dataset.r - 1)].h += r.h; } }
    if (b.dataset.act === 'delCol' && p.cols.length > 1) { const [c] = p.cols.splice(ci, 1); p.cols[Math.max(0, ci - 1)].w += c.w; }
    renderGridEditor(); renderAll(); });
  $('gEdit').addEventListener('change', (e) => { const t = e.target, p = poz(); if (!t.dataset.k) return; const c = p.cols[+t.dataset.c];
    if (t.dataset.k === 'w') c.w = clamp(t.value, 150, 20000, t, 'Sütun eni'); else if (t.dataset.k === 'h') c.rows[+t.dataset.r].h = clamp(t.value, 150, 20000, t, 'Satır yüksekliği'); else c.rows[+t.dataset.r].tip = t.value;
    renderAll(); });
  // Dış ölçü değişince bölmeleri orantılı ölçekle
  function rescale(p, key, nv) {
    const old = +p[key]; p[key] = nv; if (!(old > 0) || !(nv > 0) || p.mod === 'surme') return;
    if (key === 'W') { let acc = 0; p.cols.forEach((c, i) => { c.w = i === p.cols.length - 1 ? nv - acc : Math.round(c.w * nv / old); acc += c.w; }); }
    else p.cols.forEach((c) => { let acc = 0; c.rows.forEach((r, i) => { r.h = i === c.rows.length - 1 ? nv - acc : Math.round(r.h * nv / old); acc += r.h; }); });
    renderGridEditor();
  }
  const clamp = (v, lo, hi, el, ad) => { let n = num(v, NaN); if (!isFinite(n)) n = lo; const c = Math.min(hi, Math.max(lo, n)); if (c !== n) AP.toast(`${ad} ${lo}–${hi} mm arasında olmalı; ${c} alındı`); if (el) el.value = c; return c; };
  AP.clamp = clamp;
  ['poz', 'adet', 'renk', 'ad', 'W', 'H'].forEach((k) => $('d_' + k).addEventListener('change', (e) => { const p = poz();
    if (k === 'W' || k === 'H') rescale(p, k, clamp(e.target.value, 300, 20000, e.target, k === 'W' ? 'Dış en' : 'Dış boy'));
    else if (k === 'adet') { p.adet = Math.max(1, Math.round(num(e.target.value, 1))); e.target.value = p.adet; }
    else p[k] = e.target.value; renderAll(); }));
  ['duvarKal', 'denizlikDonus'].forEach((k) => $('d_' + k).addEventListener('change', (e) => { poz()[k] = Math.max(0, num(e.target.value, 0)); renderAll(); }));
  ['birSol', 'birSag'].forEach((k) => $('d_' + k).addEventListener('change', (e) => { poz()[k] = e.target.checked ? 1 : 0; renderAll(); }));
  $('d_mod').onchange = (e) => { const p = poz(); p.mod = e.target.value; loadPozForm(); renderAll(); };
  $('d_marka').onchange = (e) => { const p = poz(); p.marka = e.target.value; p.seri = null; fillSeriSel('d', p, p.mod); renderAll(); };
  $('d_seri').onchange = (e) => { const p = poz(); p.seri = e.target.value; $('d_seriInfo').innerHTML = seriBadge(seriById(p.seri)); renderAll(); };
  $('d_cam').onchange = (e) => { poz().cam = e.target.value; renderAll(); };
  $('d_esik').onchange = (e) => { poz().esik = e.target.checked; renderAll(); };
  $('d_kanat').onchange = (e) => { poz().kanatSayisi = +e.target.value; renderAll(); };
  $('d_ray').onchange = (e) => { poz().ray = +e.target.value; renderAll(); };

  const RAL = { '9016': '#f1f0ea', '9010': '#f1ece1', '7016': '#383e42', '9005': '#0e0e10', '7035': '#c5c7c4', '8017': '#45322e', '9006': '#a1a1a0', '9007': '#878581', '7021': '#2f3234', '1015': '#e6d2b5' };
  const renkHex = (r) => { if (AP.renkHex) return AP.renkHex(r); const m = String(r || '').match(/\d{4}/); return m && RAL[m[0]] ? RAL[m[0]] : null; };

  function calcPoz(p) { if (!(+p.W >= 300)) p.W = 300; if (!(+p.H >= 300)) p.H = 300; const s = seriById(p.seri) || { tip: p.mod === 'surme' ? 'surme' : 'menteseli', p: {} }; const res = AP.calcPoz({ ...p, camKalinlikToplam: camT(p.cam) }, s); res.seri = s; return res; }
  const stockOf = (s) => (code) => +(s?.p?.boy) || 6000;

  function aggregate(list) {
    const cuts = [], glass = [], acc = {}; let warn = [], used = new Set(), eksik = new Set(), m2 = 0, kanat = 0; const stocks = {};
    const kanatlar = [], adaptorler = [];
    for (const { p, res } of list) {
      (res.cells || []).filter((c) => c.kanat).forEach((c) => kanatlar.push({ poz: p.poz, bolme: 'S' + (c.ci + 1) + '.' + (c.rj + 1), tip: AP.TIPLER[c.tip]?.ad, adet: +p.adet || 1, net: Math.round(c.w) + '×' + Math.round(c.h), kw: c.kanat.w, kh: c.kanat.h, iw: c.kanat.iw, ih: c.kanat.ih, cam: c.cam, kg: c.kanat.kg, prof: c.kanat.prof }));
      (res.kanatlar || []).forEach((k, i) => kanatlar.push({ poz: p.poz, bolme: 'K' + (i + 1), tip: 'Sürme kanat (ray ' + (k.ray + 1) + ')', adet: +p.adet || 1, net: '-', kw: k.w, kh: k.h, iw: null, ih: null, cam: null, kg: null, prof: '' }));
      (res.adaptor || []).forEach((a) => adaptorler.push({ poz: p.poz, ...a, adet: a.adet * (+p.adet || 1) }));
      cuts.push(...res.cuts); res.glass.forEach((g) => glass.push({ ...g, cam: p.cam, poz: p.poz }));
      for (const [k, v] of Object.entries(res.acc)) acc[k] = r1((acc[k] || 0) + v * (k.includes('(m)') ? (+p.adet || 1) : (+p.adet || 1)));
      warn = warn.concat(res.warn.map((w) => (list.length > 1 ? p.poz + ': ' : '') + w)); res.used.forEach((u) => used.add(u)); (res.eksik || []).forEach((u) => eksik.add(res.seri.marka + ' ' + res.seri.seri + ': ' + (PNAME[u] || u)));
      m2 += (p.W * p.H / 1e6) * (+p.adet || 1);
      kanat += (res.mode === 'surme' ? res.n : res.cells.filter((c) => c.kanat).length) * (+p.adet || 1);
      res.cuts.forEach((c) => (stocks[c.profil] = +(res.seri?.p?.boy) || 6000));
    }
    const merged = AP.mergeCuts(cuts);
    const opt = AP.optimizeAll(merged, (code) => stocks[code] || 6000);
    const kg = opt.reduce((s, g) => s + g.boy * (g.bars[0]?.stock || 6000) / 1000 * (g.kgm || 0), 0);
    const camM2 = glass.reduce((s, g) => s + g.w * g.h / 1e6 * g.adet, 0);
    return { kanatlar, adaptorler, cuts: merged, glass, acc, warn, used: [...used], eksik: [...eksik], m2, kanat, opt, kg, camM2 };
  }

  function renderDog() {
    syncSettings();
    const p = poz(); const tum = $('dTum').checked;
    renderPozList();
    const list = (tum ? S.pozlar : [p]).map((pp) => ({ p: pp, res: calcPoz(pp) }));
    const A = aggregate(list), cur = list.find((x) => x.p === p) || list[0];
    const fireAvg = A.opt.length ? A.opt.reduce((s, g) => s + g.fire * g.boy, 0) / Math.max(1, A.opt.reduce((s, g) => s + g.boy, 0)) : 0;
    $('dKpi').innerHTML = [['Doğrama alanı', r1(A.m2) + ' m²', 1], ['Kanat', A.kanat], ['Profil boyu', A.opt.reduce((s, g) => s + g.boy, 0) + ' boy', 1], ['Profil ağırlığı', r1(A.kg) + ' kg'], ['Cam', r1(A.camM2) + ' m²'], ['Fire', '%' + r1(fireAvg * 100)]].map((k) => `<div class="kpi ${k[2] ? 'k' : ''}"><span>${k[0]}</span><b>${k[1]}</b></div>`).join('');
    const seri = cur.res.seri;
    let notes = '';
    notes += A.eksik.length ? `<div class="notes" style="border-width:2px"><b style="font-size:15px">⛔ İMALATA HAZIR DEĞİL</b> — kesim ölçüsünü doğrudan etkileyen şu değerler üretici kataloğundan girilmedi: <ul>${A.eksik.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>Bu değerler <a href="#" data-go="lib">Profil kütüphanesi</a>nden girilene kadar kesim listesi ve föy <b>TASLAK</b> damgalıdır.</div>` : `<div class="info" style="border-color:#2f8f4e"><b style="color:#2f8f4e">✔ Kesim değerleri tam</b> — seri için zorunlu ölçüler girilmiş.</div>`;
    if (A.used.length) notes += `<div class="info"><b>Varsayılan kullanılan değerler</b> (${esc(seri.marka)} ${esc(seri.seri)} kataloğunda bulunamadı): ${A.used.map((u) => esc(PNAME[u] || u)).join(', ')}. Kesim ölçülerini imalattan önce <a href="#" data-go="lib">Profil kütüphanesi</a>nden üretici değerleriyle düzelt.</div>`;
    const camMax = +seri.p?.camMax, camMin = +seri.p?.camMin, ct = (AP.CAMLAR.find((c) => c.ad === p.cam) || {}).ad;
    const camTotal = AP.camPaket ? AP.camPaket(p.cam) : ct ? ct.split(/[+ ]/).filter((x) => /^\d/.test(x)).reduce((s, x) => s + parseFloat(x), 0) : 0;
    const warn = [...A.warn]; if (camMax && camTotal > camMax) warn.push(`Cam paketi ${camTotal} mm, seri en fazla ${camMax} mm alıyor.`); if (camMin && camTotal && camTotal < camMin) warn.push(`Cam paketi ${camTotal} mm, seri en az ${camMin} mm istiyor (çıta/conta uymaz).`);
    if (warn.length) notes += `<div class="notes"><b>Kontrol et</b><ul>${warn.map((w) => `<li>${esc(w)}</li>`).join('')}</ul></div>`;
    $('dNotes').innerHTML = notes;
    const pane = activePane('dSub');
    if (pane === 'ciz') $('dDraw').innerHTML = list.map((x) => AP.drawPoz(x.res, x.p)).join('<div class="mt"></div>');
    if (pane === '3d') { if (!AP.v3Dograma('d3d', cur.res, { ...cur.p, renkHex: renkHex(cur.p.renk), camHex: AP.camHex ? AP.camHex(cur.p.cam) : null })) $('d3d').insertAdjacentHTML('beforeend', '<p class="hint" style="top:10px">3D kitaplığı yüklenemedi</p>'); }
    if (pane === 'kes') $('dKes').innerHTML = AP.cutTable(A.cuts);
    if (pane === 'opt') $('dOpt').innerHTML = `<p style="font-size:13px;color:var(--mute);margin:0 0 8px">Testere payı ${AP.settings.kerf} mm, boy uçları ${AP.settings.ucKesim} mm temizleniyor. Taralı kısım artık.</p>` + AP.barsHtml(A.opt);
    if (pane === 'cam') $('dCam').innerHTML = camTable(A.glass);
    if (pane === 'aks') $('dAks').innerHTML = accTable(A.acc);
    if (pane === 'mal') $('dMal').innerHTML = maliyet(A, list);
    const tas = A.eksik.length ? '<div class="notes"><b>TASLAK</b> — katalog değeri eksik, ölçüler tahmini.</div>' : '';
    if (pane === 'kan') $('dKan').innerHTML = tas + (A.kanatlar.length ? `<div class="scroll"><table class="stack"><thead><tr><th>Poz</th><th>Bölme</th><th>Tip</th><th>Adet</th><th>Net açıklık</th><th>Kanat dış (kesim) en × boy</th><th>Kanat iç</th><th>Cam</th><th>Kanat kg</th><th>Profil</th></tr></thead><tbody>${A.kanatlar.map((k) => `<tr><td>${esc(k.poz)}</td><td>${esc(k.bolme)}</td><td>${esc(k.tip)}</td><td class="n">${k.adet}</td><td>${esc(k.net)}</td><td><b>${mmf(k.kw)} × ${mmf(k.kh)}</b></td><td>${k.iw ? mmf(k.iw) + ' × ' + mmf(k.ih) : '-'}</td><td>${k.cam ? mmf(k.cam.w) + ' × ' + mmf(k.cam.h) : '-'}</td><td class="n">${k.kg ? r1(k.kg) : '-'}</td><td>${esc(k.prof)}</td></tr>`).join('')}</tbody></table></div><p style="font-size:12.5px;color:var(--mute)">Kanat dış ölçüsü 45° kesim boyudur (uçtan uca). Kanat iç = dış − 2 × kanat yüzü.</p>` : '<p>Bu pozda açılır kanat yok.</p>');
    if (pane === 'ada') $('dAda').innerHTML = tas + (A.adaptorler.length ? `<table><thead><tr><th>Poz</th><th>Adaptör</th><th>Ölçü</th><th>Kesim boyu</th><th>Açı</th><th>Adet</th></tr></thead><tbody>${A.adaptorler.map((a) => `<tr><td>${esc(a.poz)}</td><td>${esc(a.tip)}</td><td>${esc(a.olcu)}</td><td class="n"><b>${mmf(a.len)}</b></td><td>${esc(a.aci)}</td><td class="n">${a.adet}</td></tr>`).join('')}</tbody></table>` : '<div class="info">Bu pozda adaptör yok. Soldaki <b>Adaptör / ek profiller</b> kartından duvar kalınlığı (kasa genişletme), denizlik ve birleşim adaptörü ekle.</div>');
    persist();
    return A;
  }
  function camTable(gl) {
    const m = new Map(); for (const g of gl) { const k = [g.cam, Math.round(g.w), Math.round(g.h)].join('|'); const o = m.get(k) || { ...g, w: Math.round(g.w), h: Math.round(g.h), adet: 0, konumlar: [] }; o.adet += g.adet; o.konumlar.push(g.konum); m.set(k, o); }
    const rows = [...m.values()];
    return `<div class="scroll"><table class="stack"><thead><tr><th>Cam</th><th>En (mm)</th><th>Boy (mm)</th><th>Adet</th><th>m²</th><th>kg (≈)</th><th>Konum</th></tr></thead><tbody>${rows.map((g) => `<tr><td>${esc(g.cam || '')}</td><td class="n">${g.w}</td><td class="n">${g.h}</td><td class="n">${g.adet}</td><td class="n">${r1(g.w * g.h / 1e6 * g.adet)}</td><td class="n">${Math.round(g.w * g.h / 1e6 * camT(g.cam) * 2.5)}</td><td style="font-size:12px">${esc(g.konumlar.slice(0, 4).join(', '))}${g.konumlar.length > 4 ? '…' : ''}</td></tr>`).join('')}</tbody></table></div><p style="font-size:12px;color:var(--mute)">Ağırlık: cam kalınlığı × 2,5 kg/m² (tek parça cam için).</p>`;
  }
  function accTable(acc) { return `<table><thead><tr><th>Aksesuar / sarf</th><th class="n">Miktar</th></tr></thead><tbody>${Object.entries(acc).map(([k, v]) => `<tr><td>${esc(k)}</td><td class="n">${typeof v === 'number' ? mmf(v) : esc(v)}</td></tr>`).join('')}</tbody></table>`; }
  function maliyet(A, list) {
    const al = A.kg * (+S.set.alkg || 0);
    const cam = A.glass.reduce((s, g) => s + g.w * g.h / 1e6 * g.adet * (+S.fiyat.cam[g.cam] || 0), 0);
    const aks = Object.entries(A.acc).reduce((s, [k, v]) => s + (+S.fiyat.aks[k] || 0) * (+v || 0), 0);
    const isc = A.m2 * (+S.set.isc || 0), top = al + cam + aks + isc;
    const rows = [['Profil', r1(A.kg) + ' kg × ' + tl(+S.set.alkg), al], ['Cam', r1(A.camM2) + ' m²', cam], ['Aksesuar', Object.keys(A.acc).length + ' kalem', aks], ['İşçilik', r1(A.m2) + ' m² × ' + tl(+S.set.isc), isc]];
    return `${top ? '' : '<div class="info">Birim fiyatları <a href="#" data-go="set">Fiyat ve ayarlar</a> sekmesinden gir.</div>'}<table><thead><tr><th>Kalem</th><th>Miktar</th><th class="n">Tutar</th></tr></thead><tbody>${rows.map((r) => `<tr><td>${r[0]}</td><td>${r[1]}</td><td class="n">${tl(r[2])}</td></tr>`).join('')}<tr><td><b>Toplam</b></td><td>${A.m2 ? tl(top / A.m2) + ' / m²' : ''}</td><td class="n"><b>${tl(top)}</b></td></tr></tbody></table>`;
  }
  document.addEventListener('click', (e) => { const a = e.target.closest('[data-go]'); if (!a) return; e.preventDefault(); $('tabs').querySelector(`[data-v=${a.dataset.go}]`).click(); });
  $('dTum').onchange = () => renderAll();

  // Çıktılar
  const fname = (ext, pre = '') => (pre + (S.ad || 'proje')).replace(/[^\wçğıöşüÇĞİÖŞÜ .-]/g, '').trim().replace(/\s+/g, '_') + '.' + ext;
  $('xDxf').onclick = () => { const d = AP.DXF(); let x = 0; for (const p of S.pozlar) { const res = calcPoz(p); AP.dxfPoz(res, p, x, d); x += res.W + 1200; } AP.save(fname('dxf', 'dograma_'), d.toString(), 'application/dxf'); };
  $('xKes').onclick = () => { const A = aggregate(S.pozlar.map((p) => ({ p, res: calcPoz(p) }))); AP.save(fname('csv', 'kesim_'), AP.csv([...(A.eksik.length ? [['TASLAK - IMALATA HAZIR DEGIL: katalog degeri eksik -> ' + A.eksik.join(' / ')]] : []), ['Profil', 'Ad', 'Konum', 'Boy mm', 'Açı', 'Adet'], ...A.cuts.map((c) => [c.profil, c.ad, c.konum, String(c.len).replace('.', ','), c.aci, c.adet])]), 'text/csv'); };
  $('xCam').onclick = () => { const A = aggregate(S.pozlar.map((p) => ({ p, res: calcPoz(p) }))); AP.save(fname('csv', 'cam_'), AP.csv([['Poz', 'Konum', 'Cam', 'En mm', 'Boy mm', 'Adet'], ...A.glass.map((g) => [g.poz, g.konum, g.cam, Math.round(g.w), Math.round(g.h), g.adet])]), 'text/csv'); };
  $('xSip').onclick = () => { const A = aggregate(S.pozlar.map((p) => ({ p, res: calcPoz(p) })));
    const rows = [['MALZEME SİPARİŞ LİSTESİ', S.ad || '', new Date().toLocaleDateString('tr-TR')], [], ['PROFİL', 'Kod', 'Ad', 'Boy adedi', 'Boy (mm)', 'kg (≈)', 'Renk']];
    const renkler = [...new Set(S.pozlar.map((p) => p.renk).filter(Boolean))].join(', ');
    A.opt.forEach((g) => rows.push(['', g.profil, g.ad, g.boy, g.bars[0]?.stock || 6000, r1(g.boy * (g.bars[0]?.stock || 6000) / 1000 * (g.kgm || 0)).toString().replace('.', ','), renkler]));
    rows.push([], ['AKSESUAR / SARF', 'Kalem', 'Miktar']); Object.entries(A.acc).forEach(([k, v]) => rows.push(['', k, String(v).replace('.', ',')]));
    const cm = new Map(); A.glass.forEach((g) => { const o = cm.get(g.cam) || { adet: 0, m2: 0 }; o.adet += g.adet; o.m2 += g.w * g.h / 1e6 * g.adet; cm.set(g.cam, o); });
    rows.push([], ['CAM', 'Tip', 'Adet', 'm²']); cm.forEach((o, k) => rows.push(['', k, o.adet, r1(o.m2).toString().replace('.', ',')])); if (AP.malzemeRows) AP.malzemeRows(S.pozlar).forEach((r) => rows.push(r));
    if (A.eksik.length) rows.unshift(['TASLAK - katalog degeri eksik: ' + A.eksik.join(' / ')]);
    AP.save(fname('csv', 'siparis_'), AP.csv(rows), 'text/csv'); };
  $('xJson').onclick = () => AP.save(fname('json', 'alupro_'), JSON.stringify(S, null, 1), 'application/json');
  $('xImp').onclick = () => $('fImp').click();
  $('fImp').onchange = async (e) => { const f = e.target.files[0]; if (!f) return; try { const d = JSON.parse(await f.text()); if (!d.pozlar) throw 0; S = Object.assign(DEF(), d); loadAll(); AP.toast('Proje yüklendi'); } catch (er) { AP.toast('Dosya okunamadı'); } e.target.value = ''; };

  // ================= KOMPOZİT =================
  const K = () => S.kmp;
  const kIds = { W: 'k_W', H: 'k_H', pw: 'k_pw', ph: 'k_ph', derz: 'k_derz', bukum: 'k_bukum', bukumUA: 'k_bukumUA', aski: 'k_aski', LH: 'k_LH', kgm2: 'k_kgm2', kesimPayi: 'k_kp', levhaKenar: 'k_kenar', dikmeAralik: 'k_dA', konsolAralik: 'k_kA', dikmeBoy: 'k_dB' };
  function loadKmpForm() {
    const k = K(); for (const [key, id] of Object.entries(kIds)) $(id).value = k[key];
    $('k_sistem').value = k.sistem || 'kaset'; $('k_derzTip').value = k.derzTip || 'acik'; $('k_hYuva').value = k.hYuva ?? 12; $('k_hTol').value = k.hTol ?? 2; $('k_LHmax').value = k.LHmax ?? 6800; kSisVis();
    $('k_bolme').value = k.bolme; $('k_yon').checked = !!k.yonSabit; $('k_kal').value = k.kal;
    const lev = AP.LEVHALAR.filter((l) => l.enler?.length);
    fillSel($('k_marka'), [...lev.map((l) => ({ v: l.marka, t: l.marka })), { v: 'Diğer', t: 'Diğer / elle' }], k.marka);
    levEnFill(); renderBos();
  }
  function levEnFill() { const k = K(), l = AP.LEVHALAR.find((x) => x.marka === k.marka); const en = l?.enler?.length ? l.enler : [1000, 1250, 1500, 2000]; if (!en.includes(+k.LW)) k.LW = en.includes(1500) ? 1500 : en[0]; fillSel($('k_LWs'), en.map((e) => ({ v: String(e), t: String(e) })), String(k.LW)); }
  const kLim = { W: [300, 100000], H: [300, 60000], pw: [200, 3000], ph: [200, 8000], derz: [0, 100], bukum: [0, 100], bukumUA: [0, 100], aski: [0, 100], LH: [1000, 12000], kgm2: [0, 50], kesimPayi: [0, 30], levhaKenar: [0, 100], dikmeAralik: [200, 2000], konsolAralik: [300, 3000], dikmeBoy: [1000, 7000] };
  for (const [key, id] of Object.entries(kIds)) $(id).addEventListener('change', (e) => { const l = kLim[key] || [0, 1e6]; K()[key] = clamp(e.target.value, l[0], l[1], e.target, e.target.closest('label')?.firstChild?.textContent?.trim() || key); renderAll(); });
  function kSisVis() { const s = K().sistem || 'kaset'; $('kHrow').style.display = s === 'hprofil' ? '' : 'none'; $('kDerzRow').style.display = s === 'kaset' ? '' : 'none'; document.querySelectorAll('#k_bukum,#k_bukumUA,#k_aski').forEach((e) => (e.closest('label').style.opacity = s === 'kaset' ? 1 : 0.4)); }
  $('k_sistem').onchange = (e) => { K().sistem = e.target.value; kSisVis(); renderAll(); };
  $('k_derzTip').onchange = (e) => { K().derzTip = e.target.value; renderAll(); };
  [['k_hYuva', 'hYuva', 0, 50], ['k_hTol', 'hTol', 0, 10], ['k_LHmax', 'LHmax', 2000, 12000]].forEach(([id, key, lo, hi]) => $(id).addEventListener('change', (e) => { K()[key] = clamp(e.target.value, lo, hi, e.target, key); renderAll(); }));
  $('k_bolme').onchange = (e) => { K().bolme = e.target.value; renderAll(); };
  $('k_yon').onchange = (e) => { K().yonSabit = e.target.checked; renderAll(); };
  $('k_LWs').onchange = (e) => { K().LW = +e.target.value; renderAll(); };
  $('k_kal').onchange = (e) => { const k = K(); k.kal = +e.target.value; const l = AP.LEVHALAR.find((x) => x.marka === k.marka); const kg = l?.kgm2?.[String(k.kal)]; if (kg) { k.kgm2 = kg; $('k_kgm2').value = kg; } renderAll(); };
  $('k_marka').onchange = (e) => { const k = K(); k.marka = e.target.value; levEnFill(); const l = AP.LEVHALAR.find((x) => x.marka === k.marka); const kg = l?.kgm2?.[String(k.kal)]; if (kg) { k.kgm2 = kg; $('k_kgm2').value = kg; } renderAll(); };
  function renderBos() { $('kBos').innerHTML = (K().bosluklar || []).map((o, i) => `<div class="grow" style="grid-template-columns:repeat(4,1fr) 32px">${['x', 'y', 'w', 'h'].map((f) => `<input type="number" aria-label="${f}" placeholder="${f}" data-i="${i}" data-f="${f}" value="${o[f]}">`).join('')}<button class="ico" data-del="${i}" title="Sil">✕</button></div>`).join('') || '<p style="font-size:12.5px;color:var(--mute)">Boşluk yok</p>'; }
  $('kAddB').onclick = () => { K().bosluklar.push({ x: 1000, y: 900, w: 1200, h: 1500 }); renderBos(); renderAll(); };
  $('kBos').addEventListener('change', (e) => { const t = e.target; if (t.dataset.f) { K().bosluklar[+t.dataset.i][t.dataset.f] = num(t.value); renderAll(); } });
  $('kBos').addEventListener('click', (e) => { const b = e.target.closest('[data-del]'); if (b) { K().bosluklar.splice(+b.dataset.del, 1); renderBos(); renderAll(); } });
  let kSel = 0;
  function renderKmp() {
    const k = K(), res = AP.calcKompozit(k);
    const levTL = res.sheetA * (+S.set.levm2 || 0), montTL = res.net * (+S.set.kmont || 0);
    $('kKpi').innerHTML = [['Kaset', res.panels.length + ' ad', 1], ['Tip sayısı', res.types.length], ['Net kaplama', r1(res.net) + ' m²'], ['Levha', res.sheets.length + ' ad', 1], ['Fire', '%' + r1(res.fire * 100)], ['Levha ağırlığı', r1(res.kg) + ' kg'], ...(levTL + montTL ? [['Tahmini tutar', tl(levTL + montTL)]] : [])].map((x) => `<div class="kpi ${x[2] ? 'k' : ''}"><span>${x[0]}</span><b>${x[1]}</b></div>`).join('');
    $('kNotes').innerHTML = res.warn.length ? `<div class="notes"><b>Kontrol et</b><ul>${res.warn.map((w) => `<li>${esc(w)}</li>`).join('')}</ul></div>` : '';
    const pane = activePane('kSub');
    if (pane === 'ciz') $('kDraw').innerHTML = AP.drawKompozit(res, k) + '<p style="font-size:12.5px;color:var(--mute)">Gri: tam kaset · kırmızı: kesik · sarı kesikli: yerinde ölçülecek · mavi kesikli: alt konstrüksiyon dikmeleri.</p>';
    if (pane === '3d') AP.v3Kompozit('k3d', res, { ...k, renkHex: AP.renkHex ? AP.renkHex(k.renk) : null });
    if (pane === 'tip') {
      kSel = Math.min(kSel, res.types.length - 1);
      $('kTip').innerHTML = `<div class="scroll"><table class="stack"><thead><tr><th>Tip</th><th>Görünür (mm)</th><th>Açınım (mm)</th><th>Adet</th><th>Durum</th><th>Kaset no</th></tr></thead><tbody>${res.types.map((t, i) => `<tr data-t="${i}" style="cursor:pointer;${i === kSel ? 'background:var(--pn2)' : ''}"><td><b>T${i + 1}</b></td><td>${esc(t.key)}</td><td>${Math.round(t.aw)}×${Math.round(t.ah)}</td><td class="n">${t.adet}</td><td>${esc(t.durum)}</td><td style="font-size:12px">${esc(t.nos.slice(0, 6).join(' '))}${t.nos.length > 6 ? '…' : ''}</td></tr>`).join('')}</tbody></table></div>`;
      const t = res.types[kSel]; $('kAcin').innerHTML = t ? `<h3 style="font-size:14px">T${kSel + 1} açınımı · köşe kesimi ${+k.bukum + 2}×${+(k.bukumUA || k.bukum) + (+k.aski || 0) + 2} mm (2 mm köşe boşluğu) · kırmızı kesikli: V-kanal freze</h3>` + AP.drawAcinim(t, k) : '';
    }
    if (pane === 'lev') $('kLev').innerHTML = `<p style="font-size:13px;color:var(--mute)">Levha ${res.LW}×${res.LH} mm, freze payı ${k.kesimPayi} mm, ${k.yonSabit ? 'desen yönü sabit' : 'döndürme serbest (↻)'}.</p><div class="sheets">${AP.drawSheets(res)}</div>`;
    if (pane === 'mlz') $('kMlz').innerHTML = accTable(res.acc);
    if (pane === 'mod') { const op = AP.modulOner(k); $('kMod').innerHTML = `<p style="font-size:13px;color:var(--mute);margin:0 0 8px">Cephe ${k.W}×${k.H} mm, derz ${k.derz} mm, levha eni ${k.LW} mm, fabrikadan en fazla ${k.LHmax || 6800} mm boy. Her seçenekte kasetler eşit ölçü; <b>sipariş levha boyu</b> fabrikaya "ölçüye kesim" verilecek boydur.</p><div class="scroll"><table class="stack"><thead><tr><th>Bölme</th><th>Kaset görünür</th><th>Açınım (levha)</th><th>Levha eni yönünde</th><th>Sipariş levha boyu</th><th>Levha</th><th>Fire</th><th></th></tr></thead><tbody>${op.map((o, i) => `<tr><td>${o.nc} × ${o.nr} = ${o.n}</td><td><b>${Math.round(o.w)} × ${Math.round(o.h)}</b></td><td>${Math.round(o.aw)} × ${Math.round(o.ah)}</td><td>${o.across} adet</td><td><b>${o.LH} mm</b>${o.sheets > 1 && o.LHlast !== o.LH ? ' (son levha ' + o.LHlast + ')' : ''}</td><td class="n">${o.sheets}</td><td class="n"><b>%${r1(o.fire * 100)}</b></td><td><button class="btn sm" data-mod="${i}">Uygula</button></td></tr>`).join('')}</tbody></table></div>` || '<p>Uygun modül bulunamadı.</p>'; AP._mod = op; }
    AP._kres = res; persist(); return res;
  }
  $('kMod').addEventListener('click', (e) => { const b = e.target.closest('[data-mod]'); if (!b) return; const o = AP._mod[+b.dataset.mod], k = K(); k.pw = Math.round(o.w * 10) / 10; k.ph = Math.round(o.h * 10) / 10; k.bolme = 'esit'; k.LH = o.LH; loadKmpForm(); AP.toast(`Modül ${Math.round(o.w)}×${Math.round(o.h)}, levha boyu ${o.LH} mm uygulandı`); $('kSub').querySelector('[data-p=lev]').click(); });
  $('kTip').addEventListener('click', (e) => { const r = e.target.closest('tr[data-t]'); if (r) { kSel = +r.dataset.t; renderKmp(); } });
  $('kxDxf').onclick = () => AP.save(fname('dxf', 'kompozit_'), AP.dxfKompozit(AP.calcKompozit(K()), K()).toString(), 'application/dxf');
  $('kxCsv').onclick = () => { const res = AP.calcKompozit(K()); AP.save(fname('csv', 'kaset_'), AP.csv([['No', 'Görünür en', 'Görünür boy', 'Açınım en', 'Açınım boy', 'Durum'], ...res.panels.map((p) => [p.no, Math.round(p.w), Math.round(p.h), Math.round(p.aw), Math.round(p.ah), p.durum])]), 'text/csv'); };

  // ================= GİYDİRME CEPHE =================
  const G = () => S.gc;
  const cIds = { W: 'c_W', H: 'c_H', aks: 'c_aks', kayit: 'c_kay', katH: 'c_kat' };
  function loadGcForm() {
    const c = G(); for (const [key, id] of Object.entries(cIds)) $(id).value = c[key];
    $('c_aksL').value = c.aksListe; $('c_kayL').value = c.kayitListe; $('c_ac').value = c.acilir; $('c_sis').value = c.sistem;
    fillSel($('c_cam'), AP.CAMLAR.map((x) => ({ v: x.ad, t: x.ad })), c.cam); fillSeriSel('c', c, 'giydirme');
  }
  const cLim = { W: [500, 200000], H: [500, 200000], aks: [300, 4000], kayit: [300, 6000], katH: [0, 12000] };
  for (const [key, id] of Object.entries(cIds)) $(id).addEventListener('change', (e) => { const l = cLim[key]; G()[key] = clamp(e.target.value, l[0], l[1], e.target, e.target.closest('label')?.firstChild?.textContent?.trim() || key); renderAll(); });
  $('c_aksL').onchange = (e) => { G().aksListe = e.target.value; renderAll(); };
  $('c_kayL').onchange = (e) => { G().kayitListe = e.target.value; renderAll(); };
  $('c_ac').onchange = (e) => { G().acilir = e.target.value; renderAll(); };
  $('c_sis').onchange = (e) => { G().sistem = e.target.value; renderAll(); };
  $('c_cam').onchange = (e) => { G().cam = e.target.value; renderAll(); };
  $('c_marka').onchange = (e) => { const c = G(); c.marka = e.target.value; c.seri = null; fillSeriSel('c', c, 'giydirme'); renderAll(); };
  $('c_seri').onchange = (e) => { G().seri = e.target.value; $('c_seriInfo').innerHTML = seriBadge(seriById(G().seri)); renderAll(); };
  function calcGc() { const c = G(); const s = seriById(c.seri) || { p: {} }; const res = AP.calcCephe({ ...c, acilir: String(c.acilir || '').split(/[;, ]+/).filter(Boolean) }, s); res.glass.forEach((g) => (g.cam = c.cam)); res.seri = s; return res; }
  function renderGc() {
    syncSettings();
    const res = calcGc(), cuts = AP.mergeCuts(res.cuts), opt = AP.optimizeAll(cuts, () => +(res.seri.p?.boy) || 6000);
    const kg = opt.reduce((s, g) => s + g.boy * (g.bars[0]?.stock || 6000) / 1000 * g.kgm, 0), camM2 = res.glass.reduce((s, g) => s + g.w * g.h / 1e6, 0);
    $('cKpi').innerHTML = [['Cephe', r1(res.W * res.H / 1e6) + ' m²', 1], ['Dikme', res.ax.length + ' aks'], ['Cam', res.glass.length + ' ad · ' + r1(camM2) + ' m²', 1], ['Profil boyu', opt.reduce((s, g) => s + g.boy, 0) + ' boy'], ['Profil ağırlığı (≈)', r1(kg) + ' kg']].map((x) => `<div class="kpi ${x[2] ? 'k' : ''}"><span>${x[0]}</span><b>${x[1]}</b></div>`).join('');
    let n = ''; if (res.used.length) n += `<div class="info"><b>Varsayılan kullanılan değerler:</b> ${res.used.map((u) => `${esc(PNAME[u] || u)} = ${GC_DEF[u] ?? ''}`).join(', ')}. Seri kataloğundan <a href="#" data-go="lib">Profil kütüphanesi</a>nde düzelt.</div>`;
    if (res.warn.length) n += `<div class="notes"><b>Kontrol et</b><ul>${res.warn.map((w) => `<li>${esc(w)}</li>`).join('')}</ul></div>`;
    $('cNotes').innerHTML = n;
    const pane = activePane('cSub');
    if (pane === 'ciz') $('cDraw').innerHTML = AP.drawCephe(res, G()) + '<p style="font-size:12.5px;color:var(--mute)">Kırmızı kesikli yatay çizgi: dikme ek yeri (dilatasyon). Hücre no: aks.sıra (soldan, alttan).</p>';
    if (pane === '3d') AP.v3Cephe('c3d', res, G());
    if (pane === 'kes') $('cKes').innerHTML = AP.cutTable(cuts);
    if (pane === 'opt') $('cOpt').innerHTML = AP.barsHtml(opt);
    if (pane === 'cam') $('cCam').innerHTML = camTable(res.glass.map((g) => ({ ...g, cam: G().cam })));
    if (pane === 'aks') $('cAks').innerHTML = accTable(res.acc);
    persist(); return { res, cuts, opt };
  }
  $('cxDxf').onclick = () => AP.save(fname('dxf', 'cephe_'), AP.dxfCephe(calcGc()).toString(), 'application/dxf');
  $('cxKes').onclick = () => { const res = calcGc(); AP.save(fname('csv', 'cephe_kesim_'), AP.csv([['Profil', 'Ad', 'Konum', 'Boy mm', 'Açı', 'Adet'], ...AP.mergeCuts(res.cuts).map((c) => [c.profil, c.ad, c.konum, String(c.len).replace('.', ','), c.aci, c.adet])]), 'text/csv'); };
  $('cxCam').onclick = () => { const res = calcGc(); AP.save(fname('csv', 'cephe_cam_'), AP.csv([['Hücre', 'Cam', 'En mm', 'Boy mm', 'Adet'], ...res.glass.map((g) => [g.konum, G().cam, Math.round(g.w), Math.round(g.h), 1])]), 'text/csv'); };

  // ================= KÜTÜPHANE =================
  let lSel = null;
  function renderLib() {
    const q = $('lAra').value.toLocaleLowerCase('tr');
    const all = seriler().filter((s) => !q || (s.marka + ' ' + s.seri + ' ' + s.tip).toLocaleLowerCase('tr').includes(q));
    const by = {}; all.forEach((s) => (by[s.marka] = by[s.marka] || []).push(s));
    const TIPAD = { menteseli: 'menteşeli', kapi: 'kapı', surme: 'sürme', giydirme: 'giydirme cephe' };
    $('lList').innerHTML = Object.entries(by).map(([m, l]) => `<h4>${esc(m)} (${l.length})</h4>${l.map((s) => `<button data-id="${esc(s.id)}" aria-current="${s.id === lSel}">${esc(s.seri)} <span class="badge ${s.duzenlendi ? 'ozel' : esc(s.guven)}">${s.duzenlendi ? 'düzenlendi' : esc(s.guven)}</span><br><small style="color:var(--mute)">${TIPAD[s.tip] || s.tip}${s.yalitimli ? ' · yalıtımlı' : ''}</small></button>`).join('')}`).join('');
    renderLibEdit(); renderKal();
  }
  function renderLibEdit() {
    const s = seriById(lSel); if (!s) { $('lEdit').innerHTML = '<p style="color:var(--mute)">Soldan bir seri seç ya da yeni seri ekle (ör. kullandığın başka bir marka).</p>'; return; }
    const tip = s.tip, base = tip === 'giydirme' ? GC_DEF : AP.DOG_DEF[tip === 'kapi' ? 'kapi' : tip === 'surme' ? 'surme' : 'menteseli'];
    const ozelMi = !AP.SERILER.some((x) => x.id === s.id);
    $('lEdit').innerHTML = `<h3>${esc(s.marka)} · ${esc(s.seri)} <span class="badge ${esc(s.guven)}">${esc(s.guven)}</span></h3>
      ${ozelMi ? `<label style="max-width:260px" class="mt">Seri tipi<select id="le_tip">${[['menteseli', 'Menteşeli pencere/kapı'], ['kapi', 'Kapı'], ['surme', 'Sürme'], ['giydirme', 'Giydirme cephe']].map(([v, n]) => `<option value="${v}" ${v === s.tip ? 'selected' : ''}>${n}</option>`).join('')}</select></label>` : ''}
      ${s.notlar ? `<p style="font-size:13px;color:var(--mute)">${esc(s.notlar)}</p>` : ''}${s.kaynak ? `<p style="font-size:13px"><a href="${esc(s.kaynak)}" target="_blank" rel="noopener">Kaynak sayfa</a></p>` : ''}
      <div class="row3"><label>Marka<input id="le_marka" value="${esc(s.marka)}"></label><label>Seri adı<input id="le_seri" value="${esc(s.seri)}"></label><label>Kod öneki<input id="le_kisa" value="${esc(s.kisa || '')}"></label></div>
      <h3 class="mt">Ölçü ve düşüm değerleri (mm)</h3><p style="font-size:12px;color:var(--mute);margin:0 0 6px">Boş alan = genel varsayılan (gri yazı). Mavi etiket katalogdan gelen değer.</p>
      <div class="pf">${FIELDS[tip].map((f) => `<label>${esc(PNAME[f] || f)} ${s.p?.[f] != null ? '<small>●</small>' : ''}<input data-pf="${f}" value="${s.p?.[f] ?? ''}" placeholder="${base?.[f] ?? ''}"></label>`).join('')}</div>
      <h3 class="mt">Profil kodları ve ağırlıklar</h3>
      <div class="pf">${ROLES[tip].map((r) => `<label>${r} kodu<input data-rk="${r}" value="${esc(s.profiller?.[r]?.kod || '')}" placeholder="${esc((s.kisa || 'SERI') + '-' + r.toUpperCase())}"></label><label>${r} kg/m<input data-rg="${r}" value="${s.profiller?.[r]?.kgm ?? ''}" placeholder="${(tip === 'giydirme' ? { dikme: 2.6, kayit: 2.0, baski: 0.5, kapak: 0.4 } : base.kgm)?.[r] ?? ''}"></label>`).join('')}</div>
      <div class="presets mt"><button class="btn pri" id="leSave">Kaydet</button>${S.ozel[s.id] && AP.SERILER.some((x) => x.id === s.id) ? '<button class="btn" id="leReset">Araştırma verisine dön</button>' : ''}${!AP.SERILER.some((x) => x.id === s.id) ? '<button class="btn" id="leDel">Seriyi sil</button>' : ''}<button class="btn" id="leUse">Bu seriyle doğrama yap</button></div>`;
  }
  // ---- Kalibrasyon: ustanın doğru kestiği bir işten seri değerlerini geri hesapla ----
  function renderKal() {
    const s = seriById(lSel); if (!s) { $('lKal').innerHTML = ''; return; }
    const tip = s.tip, base = tip === 'giydirme' ? GC_DEF : AP.DOG_DEF[tip === 'kapi' ? 'kapi' : tip === 'surme' ? 'surme' : 'menteseli'];
    const v = (k) => (s.p?.[k] ?? base[k]);
    const inp = (id, lab) => `<label>${lab}<input id="kl_${id}" type="number" step="0.1"></label>`;
    let h = `<h3>Atölyeden kalibre et <span class="badge ozel">en doğru yol</span></h3><p style="font-size:13px;color:var(--mute);margin:0 0 8px">Bu seriyle <b>daha önce doğru kestiğin</b> bir işin ölçülerini gir. Program bindirme, cam payı, kertme ve kayıt değerlerini bunlardan hesaplayıp seriye kaydeder; böylece kesimler senin atölyendekiyle birebir çıkar. Kullanılan kasa yüzü: <b>${v('kasaG') ?? '-'}</b> mm${s.p?.kasaG != null ? '' : ' (varsayılan — önce katalogdan gir)'}${tip !== 'giydirme' ? `, kanat yüzü: <b>${v('kanatG')}</b> mm` : ''}.</p>`;
    if (tip === 'menteseli' || tip === 'kapi') h += `<div class="gcol"><b>1) Tek kanat açılır pencere</b><div class="pf mt">${inp('W', 'Kasa dış en')}${inp('H', 'Kasa dış boy')}${inp('kw', 'Kestiğin kanat eni')}${inp('kh', 'Kestiğin kanat boyu')}${inp('cw', 'Kanat camı eni')}${inp('ch', 'Kanat camı boyu')}${inp('cl', 'Kanattaki dikey çıta boyu (ops.)')}</div></div>
      <div class="gcol"><b>2) Sabit bölme (ops.)</b><div class="pf mt">${inp('sW', 'Kasa dış en')}${inp('scw', 'Sabit cam eni')}</div></div>
      <div class="gcol"><b>3) Ara kayıtlı pencere (ops.)</b><div class="pf mt">${inp('kH', 'Kasa dış boy')}${inp('kL', 'Kestiğin dikey kayıt boyu')}${inp('cW', 'Kanatlı sütunun eni (kasa dışından kayıt eksenine)')}${inp('ckw', 'O sütundaki kanat eni')}</div></div>`;
    else if (tip === 'surme') h += `<div class="gcol"><b>Sürme pencere</b><div class="pf mt">${inp('W', 'Kasa dış en')}${inp('H', 'Kasa dış boy')}${inp('n', 'Kanat sayısı')}${inp('ob', 'Orta bindirme (katalog)')}${inp('kw', 'Kestiğin kanat eni')}${inp('kh', 'Kestiğin kanat boyu')}${inp('cw', 'Kanat camı eni')}</div></div>`;
    else h += `<div class="gcol"><b>Giydirme cephe</b><div class="pf mt">${inp('aks', 'Dikme aks aralığı')}${inp('cw', 'O açıklığa kestiğin cam eni')}</div></div>`;
    h += `<div class="presets mt"><button class="btn pri" id="klHesap">Hesapla ve seriye kaydet</button></div><div id="klSonuc" class="mt"></div>`;
    $('lKal').innerHTML = h; if (AP.libExtra) $('lKal').insertAdjacentHTML('beforeend', AP.libExtra(s));
  }
  $('lKal').addEventListener('click', (e) => {
    if (e.target.id !== 'klHesap') return; const s = seriById(lSel); if (!s) return;
    const g = (id) => { const el = $('kl_' + id); return el && el.value !== '' ? +el.value : null; };
    const tip = s.tip, base = tip === 'giydirme' ? GC_DEF : AP.DOG_DEF[tip === 'kapi' ? 'kapi' : tip === 'surme' ? 'surme' : 'menteseli'];
    const c = JSON.parse(JSON.stringify(s)); c.p = c.p || {}; const v = (k) => +(c.p[k] ?? base[k]); const out = [], wr = [];
    if (tip === 'menteseli' || tip === 'kapi') {
      const W = g('W'), H = g('H'), kw = g('kw'), kh = g('kh'), cw = g('cw'), ch = g('ch'), kG = v('kasaG'), nG = v('kanatG');
      if (W && kw) { const b1 = (kw - (W - 2 * kG)) / 2, b2 = H && kh ? (kh - (H - 2 * kG)) / 2 : b1; const b = r1((b1 + b2) / 2); c.p.bindirme = b; out.push('Bindirme (her kenar) = ' + b + ' mm'); if (Math.abs(b1 - b2) > 0.6) wr.push(`Enden ${r1(b1)}, boydan ${r1(b2)} mm çıktı — ölçüleri kontrol et.`); }
      if (kw && cw) { const kc = r1(cw - (kw - 2 * nG)); c.p.kanatCam = kc; delete c.p.camYuvasi; out.push('Kanat camı farkı = ' + kc + ' mm (cam = kanat iç + ' + kc + ')'); if (kh && ch && Math.abs((ch - (kh - 2 * nG)) - kc) > 0.6) wr.push('Cam boyundan çıkan fark enden farklı: ' + r1(ch - (kh - 2 * nG)) + ' mm.'); }
      if (kh && g('cl')) { const ih = kh - 2 * nG, L = g('cl'); if (Math.abs(L - ih) < 0.6) { c.p.citaAci = '45'; out.push('Çıta 45° gönye (çıta boyu = kanat iç ölçüsü)'); } else { c.p.citaAci = '90'; c.p.citaG = r1((ih - L) / 2); out.push('Çıta 90°, çıta yüksekliği = ' + c.p.citaG + ' mm'); } }
      if (W && kw) { if (c.p.kasaG == null) c.p.kasaG = kG; if (c.p.kanatG == null) c.p.kanatG = nG; }
      const sW = g('sW'), scw = g('scw'); if (sW && scw) { const sc = r1(scw - (sW - 2 * kG)); c.p.sabitCam = sc; delete c.p.kasaCamYuvasi; out.push('Sabit cam farkı = ' + sc + ' mm'); }
      const kH = g('kH'), kL = g('kL'); if (kH && kL) { const k2 = r1((kL - (kH - 2 * kG)) / 2); if (k2 > 0.4) { c.p.kayitBaglanti = 'kertme'; c.p.kertmePayi = k2; out.push('Ara kayıt kertmeli, kertme payı her uç ' + k2 + ' mm'); } else { c.p.kayitBaglanti = 'klips'; c.p.kertmePayi = 0; out.push('Ara kayıt düz kesim (klipsli / bağlantı parçalı)'); } }
      const cW = g('cW'), ckw = g('ckw'); if (cW && ckw) { const b = +c.p.bindirme || v('bindirme'); const kg2 = r1(2 * (cW - kG + 2 * b - ckw)); if (kg2 > 10 && kg2 < 200) { c.p.kayitG = kg2; out.push('Kayıt görünür genişlik = ' + kg2 + ' mm'); } else wr.push('Kayıt genişliği mantıksız çıktı (' + kg2 + ' mm), ölçüleri kontrol et.'); }
    } else if (tip === 'surme') {
      const W = g('W'), H = g('H'), n = g('n') || 2, ob = g('ob') ?? v('ortaBindirme'), kw = g('kw'), kh = g('kh'), cw = g('cw'), kG = v('kasaG'), nG = v('kanatG');
      if (W && kw) { if (c.p.kasaG == null) c.p.kasaG = kG; if (c.p.kanatG == null) c.p.kanatG = nG; } if (W && kw) { const yp = r1((n * kw - (W - 2 * kG) - (n - 1) * ob) / 2); c.p.yanPay = yp; c.p.ortaBindirme = ob; out.push('Yan pay = ' + yp + ' mm, orta bindirme = ' + ob + ' mm'); }
      if (H && kh) { const yk = r1(kh - (H - 2 * kG)); c.p.yukPay = yk; out.push('Kanat boy farkı = ' + yk + ' mm'); }
      if (kw && cw) { const kc = r1(cw - (kw - 2 * nG)); c.p.kanatCam = kc; out.push('Kanat camı farkı = ' + kc + ' mm'); }
    } else { const aks = g('aks'), cw = g('cw'), dG = v('dikmeG'); if (aks && cw) { if (c.p.dikmeG == null) c.p.dikmeG = dG; const cb = r1((cw - (aks - dG)) / 2); c.p.camBind = cb; c.p.camTol = 0; out.push('Cam bindirmesi (her kenar) = ' + cb + ' mm, tolerans 0 (senin ölçünden)'); } }
    if (!out.length) { $('klSonuc').innerHTML = '<div class="notes">En az bir grup ölçüyü eksiksiz gir.</div>'; return; }
    c.duzenlendi = true; c.kalibre = new Date().toLocaleDateString('tr-TR'); S.ozel[c.id] = c; persist(); saveLibDb(c);
    $('klSonuc').innerHTML = `<div class="info" style="border-color:#2f8f4e"><b style="color:#2f8f4e">✔ Seriye kaydedildi</b><ul>${out.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>${wr.length ? `<b class="warn">Kontrol:</b><ul>${wr.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}</div>`;
    renderLibEdit(); loadAllForms();
  });
  $('lAra').addEventListener('input', renderLib);
  $('lList').addEventListener('click', (e) => { const b = e.target.closest('button[data-id]'); if (b) { lSel = b.dataset.id; renderLib(); } });
  $('lEdit').addEventListener('click', (e) => {
    const s = seriById(lSel); if (!s) return;
    if (e.target.id === 'leSave') {
      const c = JSON.parse(JSON.stringify(s)); c.marka = $('le_marka').value.trim() || c.marka; c.seri = $('le_seri').value.trim() || c.seri; c.kisa = $('le_kisa').value.trim(); c.p = {};
      $('lEdit').querySelectorAll('[data-pf]').forEach((i) => { const v = i.value.trim(); if (v !== '') c.p[i.dataset.pf] = /Aci$|Baglanti$/.test(i.dataset.pf) ? (i.dataset.pf === 'kayitBaglanti' ? (/klips/i.test(v) ? 'klips' : 'kertme') : v) : num(v); });
      c.profiller = {}; ROLES[s.tip].forEach((r) => { const kod = $('lEdit').querySelector(`[data-rk="${r}"]`).value.trim(), kg = $('lEdit').querySelector(`[data-rg="${r}"]`).value.trim(); if (kod || kg) c.profiller[r] = { kod: kod || undefined, kgm: kg ? num(kg) : undefined }; });
      c.duzenlendi = true; S.ozel[c.id] = c; persist(); saveLibDb(c); AP.toast('Seri kaydedildi'); renderLib(); loadAllForms();
    }
    if (e.target.id === 'leReset') { delete S.ozel[s.id]; persist(); delLibDb(s.id); renderLib(); loadAllForms(); }
    if (e.target.id === 'leDel') { delete S.ozel[s.id]; persist(); delLibDb(s.id); lSel = null; renderLib(); loadAllForms(); }
    if (e.target.id === 'leUse') { if (s.tip === 'giydirme') { G().marka = s.marka; G().seri = s.id; $('tabs').querySelector('[data-v=gc]').click(); loadGcForm(); } else { const p = poz(); p.marka = s.marka; p.seri = s.id; p.mod = s.tip === 'surme' ? 'surme' : 'grid'; loadPozForm(); $('tabs').querySelector('[data-v=dog]').click(); } }
  });
  $('lYeni').onclick = () => {
    const tip = 'menteseli';
    const id = 'ozel-' + Date.now().toString(36);
    S.ozel[id] = { id, marka: 'Yeni marka', seri: 'Yeni seri', kisa: 'YENI', tip, yalitimli: true, guven: 'ozel', duzenlendi: true, p: {}, profiller: {}, notlar: 'Kendi eklediğin seri. Tipini aşağıdan seç.' };
    lSel = id; persist(); renderLib();
  };
  $('lEdit').addEventListener('change', (e) => { if (e.target.id === 'le_tip' && S.ozel[lSel]) { S.ozel[lSel].tip = e.target.value; persist(); renderLib(); } });

  // ================= AYARLAR =================
  const sIds = { kerf: 's_kerf', uc: 's_uc', firma: 's_firma', alkg: 's_alkg', isc: 's_isc', levm2: 's_levm2', kmont: 's_kmont' };
  function loadSet() {
    for (const [k, id] of Object.entries(sIds)) $(id).value = S.set[k] ?? '';
    $('sCam').innerHTML = AP.CAMLAR.map((c) => `<label>${esc(c.ad)}<input type="number" data-cam="${esc(c.ad)}" value="${S.fiyat.cam[c.ad] ?? ''}"></label>`).join('');
    const adlar = [...new Set([...Object.values(AP.aksSablon()).flat().map((r) => r[0]), 'Kasa köşe takozu (gönye)', 'Cam takozu', 'Kayıt bağlantı parçası (klips)', 'Kanat contası (m)', 'Cam contası (m)', 'Fırça conta (m)', 'Ray/kasa drenaj kapağı'])];
    $('sAks').innerHTML = adlar.map((a) => `<label>${esc(a)}<input type="number" data-aks="${esc(a)}" value="${S.fiyat.aks[a] ?? ''}"></label>`).join('');
  }
  const GRUP_AD = { acilir: 'Açılır pencere (menteşeli)', cift: 'Çift açılım', vasistas: 'Vasistas', kapi: 'Kapı', surme: 'Sürme (kanat başına)', sabit: 'Sabit bölme' };
  function renderSablon() {
    const sb = AP.aksSablon();
    $('sSab').innerHTML = Object.keys(AP.AKS_SABLON_DEF).map((g) => `<div class="gcol"><div class="hd"><b style="flex:1">${GRUP_AD[g]}</b><button class="ico" data-sadd="${g}" title="Kalem ekle">＋</button></div>${(sb[g] || []).map((r, i) => `<div class="grow" style="grid-template-columns:1.4fr 1fr 32px"><input aria-label="Kalem" data-sg="${g}" data-si="${i}" data-sf="0" value="${esc(r[0])}"><input aria-label="Adet formülü" data-sg="${g}" data-si="${i}" data-sf="1" value="${esc(r[1])}"><button class="ico" data-sdel="${g}" data-si="${i}" title="Sil">✕</button></div>`).join('')}</div>`).join('');
  }
  const sabCopy = () => { if (!S.aksSablon) S.aksSablon = JSON.parse(JSON.stringify(AP.AKS_SABLON_DEF)); return S.aksSablon; };
  $('sSab').addEventListener('change', (e) => { const d = e.target.dataset; if (!d.sg) return; sabCopy()[d.sg][+d.si][+d.sf] = e.target.value; persist(); loadSet(); });
  $('sSab').addEventListener('click', (e) => { const a = e.target.closest('[data-sadd]'), dl = e.target.closest('[data-sdel]'); if (a) { (sabCopy()[a.dataset.sadd] = sabCopy()[a.dataset.sadd] || []).push(['Yeni kalem', '1']); } else if (dl) { sabCopy()[dl.dataset.sdel].splice(+dl.dataset.si, 1); } else return; persist(); renderSablon(); });
  $('sSabReset').onclick = () => { delete S.aksSablon; persist(); renderSablon(); loadSet(); AP.toast('Aksesuar şablonu varsayılana döndü'); };
  for (const [k, id] of Object.entries(sIds)) $(id).addEventListener('change', (e) => { S.set[k] = k === 'firma' ? e.target.value : num(e.target.value); persist(); });
  $('sCam').addEventListener('change', (e) => { S.fiyat.cam[e.target.dataset.cam] = num(e.target.value); persist(); });
  $('sAks').addEventListener('change', (e) => { S.fiyat.aks[e.target.dataset.aks] = num(e.target.value); persist(); });

  // ================= PDF FÖY =================
  function loadScript(src) { return new Promise((ok, no) => { if ([...document.scripts].some((s) => s.src === src || s.src.endsWith('/' + src))) return ok(); const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
  async function pdfFrom(html, name) {
    AP.toast('PDF hazırlanıyor…');
    try {
      await loadScript('html2canvas.min.js');
      await loadScript('jspdf.umd.min.js');
      const fy = $('fy'); fy.innerHTML = html; fy.style.colorScheme = 'light';
      const pdf = new window.jspdf.jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      const blocks = [...fy.querySelectorAll('.fyb')]; let y = 10, first = true;
      for (const b of blocks) {
        const cv = await window.html2canvas(b, { scale: 1.6, backgroundColor: '#ffffff' });
        const w = 190, h = cv.height * w / cv.width;
        if (!first && y + h > 287) { pdf.addPage(); y = 10; }
        if (h > 277) { pdf.addImage(cv.toDataURL('image/jpeg', 0.9), 'JPEG', 10, y, 277 * cv.width / cv.height, 277); y = 300; }
        else { pdf.addImage(cv.toDataURL('image/jpeg', 0.9), 'JPEG', 10, y, w, h); y += h + 4; }
        first = false;
      }
      fy.innerHTML = '';
      await AP.save(name, pdf.output('blob'), 'application/pdf');
    } catch (e) { console.error(e); AP.toast('PDF oluşturulamadı'); }
  }
  const head = (t) => `<div class="fyb"><h2>${esc(S.set.firma || 'ALU·PRO')} — ${esc(t)}</h2><div>${esc(S.ad || '')} · ${new Date().toLocaleDateString('tr-TR')}</div></div>`;
  $('xPdf').onclick = () => {
    const list = S.pozlar.map((p) => ({ p, res: calcPoz(p) })), A = aggregate(list);
    let h = head('Doğrama imalat föyü') + (A.eksik.length ? `<div class="fyb" style="border:3px solid #e8251a;color:#e8251a;padding:10px;font-size:18px;font-weight:700">TASLAK — İMALATA HAZIR DEĞİL. Katalog değeri eksik: ${esc(A.eksik.join(' · '))}</div>` : '');
    list.forEach(({ p, res }) => { h += `<div class="fyb"><h3>${esc(p.poz)} ${esc(p.ad)} — ${esc(res.seri.marka)} ${esc(res.seri.seri)} · ${p.W}×${p.H} · ${p.adet} adet · ${esc(p.cam)} ${p.renk ? '· ' + esc(p.renk) : ''}</h3>${AP.malzemeOzet ? '<p style="margin:0 0 6px;font-size:12px">' + esc(AP.malzemeOzet(p)) + '</p>' : ''}${AP.drawPoz(res, p)}</div><div class="fyb">${AP.cutTable(AP.mergeCuts(res.cuts))}</div>`; });
    h += `<div class="fyb"><h3>Toplam kesim listesi</h3>${AP.cutTable(A.cuts)}</div><div class="fyb"><h3>Boy optimizasyonu</h3>${AP.barsHtml(A.opt)}</div><div class="fyb"><h3>Cam siparişi</h3>${camTable(A.glass)}</div><div class="fyb"><h3>Aksesuar</h3>${accTable(A.acc)}</div>`;
    if (A.used.length) h += `<div class="fyb"><b>Not:</b> Şu değerler genel varsayılanla hesaplandı, üretici kataloğundan doğrula: ${esc(A.used.map((u) => PNAME[u] || u).join(', '))}</div>`;
    pdfFrom(h, fname('pdf', 'foy_'));
  };
  $('kxPdf').onclick = () => { const k = K(), res = AP.calcKompozit(k); let h = head('Kompozit kaset föyü') + `<div class="fyb">${AP.drawKompozit(res, k)}</div><div class="fyb"><h3>Kaset tipleri</h3><table><tr><th>Tip</th><th>Görünür</th><th>Açınım</th><th>Adet</th><th>Kasetler</th></tr>${res.types.map((t, i) => `<tr><td>T${i + 1}</td><td>${esc(t.key)}</td><td>${Math.round(t.aw)}×${Math.round(t.ah)}</td><td>${t.adet}</td><td>${esc(t.nos.join(' '))}</td></tr>`).join('')}</table></div>`;
    res.types.slice(0, 12).forEach((t, i) => (h += `<div class="fyb"><h3>T${i + 1} açınım</h3>${AP.drawAcinim(t, k)}</div>`));
    h += `<div class="fyb"><h3>Levha yerleşimi</h3><div class="sheets" style="grid-template-columns:repeat(5,1fr)">${AP.drawSheets(res)}</div></div><div class="fyb"><h3>Malzeme</h3>${accTable(res.acc)}</div>`; pdfFrom(h, fname('pdf', 'kompozit_foy_')); };
  $('cxPdf').onclick = () => { const res = calcGc(); let h = head('Giydirme cephe föyü') + `<div class="fyb">${AP.drawCephe(res, G())}</div><div class="fyb">${AP.cutTable(AP.mergeCuts(res.cuts))}</div><div class="fyb"><h3>Cam</h3>${camTable(res.glass.map((g) => ({ ...g, cam: G().cam })))}</div><div class="fyb">${accTable(res.acc)}</div>`; pdfFrom(h, fname('pdf', 'cephe_foy_')); };

  // ================= KAYIT (db + yerel) =================
  let db = null;
  (async () => { try { db = await window.claude?.use?.('db'); if (db) { loadLibDb(); } } catch (e) { db = null; } })();
  async function loadLibDb() { try { const q = await db.collection('seriler').get(); let n = 0; q.docs.forEach((d) => { const v = d.data(); if (v?.id) { S.ozel[v.id] = JSON.parse(JSON.stringify(v)); n++; } }); if (n) { persist(); loadAllForms(); } } catch (e) { } }
  async function saveLibDb(c) { try { if (db) await db.doc('seriler/' + c.id).set(JSON.parse(JSON.stringify(c))); } catch (e) { } }
  async function delLibDb(id) { try { if (db) await db.doc('seriler/' + id).delete(); } catch (e) { } }
  $('projAd').onchange = (e) => { S.ad = e.target.value; persist(); };
  $('bKaydet').onclick = async () => {
    S.ad = $('projAd').value.trim() || S.ad || 'Proje ' + new Date().toLocaleDateString('tr-TR'); $('projAd').value = S.ad;
    const id = (S.pid = S.pid || 'pr' + Date.now().toString(36));
    const rec = { id, ad: S.ad, tarih: new Date().toISOString(), veri: JSON.stringify({ ...S, ozel: undefined }) };
    const loc = AP.ls.get('projeler', {}); loc[id] = rec; AP.ls.set('projeler', loc);
    try { if (db) await db.doc('projeler/' + id).set(rec); AP.toast('Proje kaydedildi' + (db ? '' : ' (bu cihaz)')); } catch (e) { AP.toast('Bu cihaza kaydedildi'); }
    persist();
  };
  $('bAc').onclick = async () => {
    let recs = Object.values(AP.ls.get('projeler', {}));
    try { if (db) { const q = await db.collection('projeler').get(); q.docs.forEach((d) => { const v = d.data(); if (v?.id && !recs.some((r) => r.id === v.id)) recs.push(v); else if (v?.id) recs = recs.map((r) => (r.id === v.id && v.tarih > r.tarih ? v : r)); }); } } catch (e) { }
    recs.sort((a, b) => (b.tarih > a.tarih ? 1 : -1));
    $('mList').innerHTML = recs.length ? `<table>${recs.map((r) => `<tr><td><b>${esc(r.ad)}</b><br><small>${esc(new Date(r.tarih).toLocaleString('tr-TR'))}</small></td><td class="n"><button class="btn sm" data-open="${esc(r.id)}">Aç</button></td></tr>`).join('')}</table>` : '<p>Kayıtlı proje yok.</p>';
    $('mList').onclick = (e) => { const b = e.target.closest('[data-open]'); if (!b) return; const r = recs.find((x) => x.id === b.dataset.open); try { const d = JSON.parse(r.veri); const oz = S.ozel; S = Object.assign(DEF(), d); S.ozel = oz; S.pid = r.id; loadAll(); $('mProj').classList.remove('on'); AP.toast(r.ad + ' açıldı'); } catch (er) { AP.toast('Proje okunamadı'); } };
    $('mProj').classList.add('on');
  };
  $('mKapat').onclick = () => $('mProj').classList.remove('on');
  $('mProj').addEventListener('click', (e) => { if (e.target.id === 'mProj') $('mProj').classList.remove('on'); });

  // Masaüstü kurulum
  (async () => { try { const dk = await window.claude?.use?.('desktop'); const st = await dk?.install?.state?.(); const b = $('bInst'); if (st === 'available') { b.hidden = false; b.onclick = () => dk.install.request().catch(() => { }); } else if (st === 'installed' && dk.install.open) { b.hidden = false; b.textContent = 'Uygulamada aç'; b.onclick = () => dk.install.open(); } } catch (e) { } })();

  // ================= Genel =================
  function renderAll() {
    const v = S.tab || 'dog';
    try { if (v === 'dog') renderDog(); else if (v === 'kmp') renderKmp(); else if (v === 'gc') renderGc(); else if (v === 'lib') renderLib(); } catch (e) { console.error(e); AP.toast('Hesap hatası: ' + e.message); }
  }
  function loadAllForms() { loadPozForm(); loadKmpForm(); loadGcForm(); loadSet(); renderSablon(); }
  function loadAll() { $('projAd').value = S.ad || ''; loadAllForms(); const t = $('tabs').querySelector(`[data-v=${S.tab || 'dog'}]`); for (const x of $('tabs').children) x.setAttribute('aria-selected', x === t); document.querySelectorAll('.view').forEach((v) => v.classList.toggle('on', v.id === 'v-' + (S.tab || 'dog'))); renderAll(); }
  AP.renderAll = renderAll; AP.curPoz = poz; AP.state = () => S; AP.pdfFrom = pdfFrom; AP.pdfHead = head; AP.fname = fname; AP.maliyetTop = (A) => { const al = A.kg * (+S.set.alkg || 0), cam = A.glass.reduce((s, g) => s + g.w * g.h / 1e6 * g.adet * (+S.fiyat.cam[g.cam] || 0), 0), aks = Object.entries(A.acc).reduce((s, [k, v]) => s + (+S.fiyat.aks[k] || 0) * (+v || 0), 0), isc = A.m2 * (+S.set.isc || 0); return { al, cam, aks, isc, top: al + cam + aks + isc }; }; AP.persist = persist; AP.aggregate = aggregate; AP.calcPozUI = calcPoz;
  // Sürüm yenilemesinde durumu geri yükle
  if (window.claude?.hot?.ready) window.claude.hot.ready((d) => { if (d && d.pozlar) { S = Object.assign(DEF(), d); } loadAll(); }); else loadAll();
})(window.AP);
