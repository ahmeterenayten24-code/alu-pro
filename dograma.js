// Doğrama hesap motoru: menteşeli ızgara (pencere/kapı) ve sürme
(function (AP) {
  const r1 = AP.r1;

  // Seriler için genel varsayılanlar (katalog değeri yoksa kullanılır, uyarı verilir)
  const DEF = {
    menteseli: { kasaD: 60, kanatD: 70, kasaG: 50, kanatG: 30, kayitG: 76, bindirme: 8, kanatCam: 16, sabitCam: 20, citaG: 18, boy: 6000, kayitPay: 0, kertmePayi: 0, esikH: 25, kapiAltBosluk: 6, kapiKanatG: 90, birlesimAdaptorG: 20, kgm: { kasa: 1.2, kanat: 1.3, kayit: 1.5, cita: 0.25, kapiKanat: 1.9, esik: 0.8, adaptor: 0.9, birlesim: 0.7, denizlik: 1.0 } },
    kapi: { kasaD: 60, kanatD: 70, kasaG: 50, kanatG: 90, kayitG: 76, bindirme: 8, kanatCam: 16, sabitCam: 20, citaG: 18, boy: 6000, kayitPay: 0, kertmePayi: 0, esikH: 25, kapiAltBosluk: 6, kapiKanatG: 90, birlesimAdaptorG: 20, kgm: { kasa: 1.5, kanat: 1.9, kayit: 1.6, cita: 0.25, kapiKanat: 1.9, esik: 0.8, adaptor: 0.9, birlesim: 0.7, denizlik: 1.0 } },
    surme: { kasaD: 80, kanatD: 35, kasaG: 45, kanatG: 60, bindirme: 0, kanatCam: 16, citaG: 0, boy: 6000, yanPay: 15, ortaBindirme: 40, yukPay: -20, kgm: { kasa: 1.6, kanat: 1.1, kenet: 1.0 } }
  };
  AP.DOG_DEF = DEF;

  // Seri parametresini al: katalog > varsayılan; varsayılan kullanılırsa not düş
  function P(seri, key, used) {
    const base = DEF[seri.tip === 'kapi' ? 'kapi' : seri.tip === 'surme' ? 'surme' : 'menteseli'];
    const v = seri.p && seri.p[key];
    if (v !== undefined && v !== null && v !== '') return +v;
    used.add(key); return base[key];
  }
  function prof(seri, rol) {
    const pr = (seri.profiller || {})[rol] || {};
    const base = DEF[seri.tip === 'surme' ? 'surme' : seri.tip === 'kapi' ? 'kapi' : 'menteseli'].kgm;
    return { kod: pr.kod || (seri.kisa || seri.seri || 'SERI') + '-' + rol.toUpperCase(), kgm: +pr.kgm || base[rol] || 1, tahmini: !pr.kgm };
  }

  // ---- Aksesuar şablonları: her açılım tipi için kalem + adet formülü (kw, kh: kanat dış mm; kg: kanat ağırlığı) ----
  // Genel atölye kuralları; Fiyat ve ayarlar > Aksesuar şablonu'ndan firmaya göre değiştirilebilir.
  AP.AKS_SABLON_DEF = {
    acilir: [['Pencere menteşesi', 'kh > 1800 || kg > 90 ? 4 : 3'], ['Pencere kolu', '1'], ['Kol tiji (kare mil)', '1'], ['Espanyolet (kilit mekanizması)', '1'], ['Kilit karşılığı', 'kh > 1400 ? 3 : 2'], ['Kanat köşe takozu (gönye)', '4'], ['Köşe gönye pimi', '8'], ['Drenaj kapağı', '2']],
    cift: [['Çift açılım menteşe seti (alt menteşe + üst makas)', '1'], ['Çift açılım köşe aktarıcı', 'kw > 800 || kh > 1200 ? 2 : 1'], ['Pencere kolu', '1'], ['Kol tiji (kare mil)', '1'], ['Espanyolet (kilit mekanizması)', '1'], ['Kilit karşılığı', 'kh > 1400 ? 4 : 3'], ['Kanat köşe takozu (gönye)', '4'], ['Köşe gönye pimi', '8'], ['Drenaj kapağı', '2']],
    vasistas: [['Vasistas menteşesi (alt)', 'kw > 1000 ? 3 : 2'], ['Vasistas makası', 'kw > 1000 ? 2 : 1'], ['Pencere kolu', '1'], ['Kol tiji (kare mil)', '1'], ['Kilit karşılığı', 'kw > 1000 ? 2 : 1'], ['Kanat köşe takozu (gönye)', '4'], ['Köşe gönye pimi', '8'], ['Drenaj kapağı', '2']],
    kapi: [['Kapı menteşesi', 'kh > 2200 || kg > 80 ? 4 : 3'], ['Kapı kilit gövdesi', '1'], ['Barel (silindir)', '1'], ['Kapı kolu takımı', '1'], ['Kilit karşılığı', '1'], ['Kapı kapatıcı (opsiyonel)', '1'], ['Kanat köşe takozu (gönye)', '4'], ['Köşe gönye pimi', '8']],
    sabit: [['Cam takozu', '4']],
    surme: [['Sürme tekerleği', '2'], ['Sürme kilit / kol', '1'], ['Kilit karşılığı', '1'], ['Kanat stoperi', '2'], ['Kanat köşe birleşim parçası', '4']]
  };
  AP.aksSablon = () => (AP.S && AP.S().aksSablon) || AP.AKS_SABLON_DEF;
  AP.evalAks = function (grup, ctx, add, warn) {
    for (const [ad, f] of AP.aksSablon()[grup] || []) {
      let n = 0; try { n = Function('kw', 'kh', 'kg', 'n', '"use strict";return (' + f + ')')(ctx.kw, ctx.kh, ctx.kg, ctx.n || 1); } catch (e) { warn && warn.push('Aksesuar formülü hatalı: ' + ad + ' → ' + f); }
      n = +n || 0; if (n > 0) add(ad, n);
    }
  };

  AP.TIPLER = {
    sabit: { ad: 'Sabit', acilir: false },
    solMent: { ad: 'Açılır · menteşe solda', acilir: true },
    sagMent: { ad: 'Açılır · menteşe sağda', acilir: true },
    vasistas: { ad: 'Vasistas', acilir: true },
    ciftSol: { ad: 'Çift açılım (vasistas + yana) · menteşe solda', acilir: true },
    ciftSag: { ad: 'Çift açılım (vasistas + yana) · menteşe sağda', acilir: true },
    kapiSol: { ad: 'Kapı · menteşe solda', acilir: true, kapi: true },
    kapiSag: { ad: 'Kapı · menteşe sağda', acilir: true, kapi: true }
  };

  // Hazır tipolojiler
  AP.PRESETS = [
    { ad: 'Tek kanat açılır', W: 800, H: 1200, cols: [{ f: 1, rows: [{ f: 1, tip: 'ciftSol' }] }] },
    { ad: '2 bölme: sabit + açılır', W: 1600, H: 1400, cols: [{ f: 1, rows: [{ f: 1, tip: 'sabit' }] }, { f: 1, rows: [{ f: 1, tip: 'ciftSag' }] }] },
    { ad: '3 bölme, orta sabit', W: 2400, H: 1500, cols: [{ f: 1, rows: [{ f: 1, tip: 'ciftSol' }] }, { f: 1.2, rows: [{ f: 1, tip: 'sabit' }] }, { f: 1, rows: [{ f: 1, tip: 'ciftSag' }] }] },
    { ad: 'Üstte vasistas, altta sabit', W: 1200, H: 1800, cols: [{ f: 1, rows: [{ f: 0.35, tip: 'vasistas' }, { f: 0.65, tip: 'sabit' }] }] },
    { ad: 'Balkon kapısı + pencere', W: 2000, H: 2400, cols: [{ f: 0.9, rows: [{ f: 1, tip: 'kapiSol' }] }, { f: 1.1, rows: [{ f: 0.42, tip: 'sabit' }, { f: 0.58, tip: 'ciftSag' }] }] },
    { ad: 'Giriş kapısı + yan sabit', W: 1500, H: 2400, cols: [{ f: 1, rows: [{ f: 1, tip: 'kapiSol' }] }, { f: 0.5, rows: [{ f: 1, tip: 'sabit' }] }] }
  ];

  // f oranlarından mm'ye dağıt (en son eleman yuvarlama farkını alır)
  function distribute(total, parts, key = 'w') {
    const hasMM = parts.every((p) => +p[key] > 0);
    if (hasMM) return parts.map((p) => +p[key]);
    const sf = parts.reduce((s, p) => s + (+p.f || 1), 0); let acc = 0;
    return parts.map((p, i) => { if (i === parts.length - 1) return total - acc; const v = Math.round((total * (+p.f || 1)) / sf); acc += v; return v; });
  }

  // ---------- Menteşeli / kapı ızgara hesabı ----------
  AP.calcGrid = function (poz, seri) {
    const used = new Set(), W = +poz.W, H = +poz.H, warn = [];
    const kasaG = P(seri, 'kasaG', used), kanatG = P(seri, 'kanatG', used), kayitG = P(seri, 'kayitG', used), bind = P(seri, 'bindirme', used);
    const sp = seri.p || {}, has = (k) => sp[k] !== undefined && sp[k] !== null && sp[k] !== '';
    const camBosluk = has('camBosluk') ? +sp.camBosluk : null;
    // cam payı: yuva/boşluk girildiyse ondan hesapla (cam = iç ölçü + 2×yuva − 2×boşluk), yoksa doğrudan fark
    const kanatCam = has('camYuvasi') && camBosluk !== null ? 2 * +sp.camYuvasi - 2 * camBosluk : P(seri, 'kanatCam', used);
    const sabitCam = has('kasaCamYuvasi') && camBosluk !== null ? 2 * +sp.kasaCamYuvasi - 2 * camBosluk : P(seri, 'sabitCam', used);
    const citaG = P(seri, 'citaG', used), kayitPay = P(seri, 'kayitPay', used);
    const kasaD = P(seri, 'kasaD', used), kanatD = P(seri, 'kanatD', used);
    const kertme = (seri.p?.kayitBaglanti || 'kertme') !== 'klips';
    const kertmePayi = kertme ? P(seri, 'kertmePayi', used) : 0, kertmeEk = 2 * kertmePayi;
    const kayitAci = kertme ? `90° + kertme (her uç +${kertmePayi} mm)` : '90°/90° (klipsli)';
    const fitilKasaSira = +(sp.kasaFitilSira ?? 1), fitilKanatSira = +(sp.kanatFitilSira ?? 1), ortaConta = +(sp.ortaConta ?? 0) > 0, fitilF = 1 + (+(sp.fitilFire ?? 5)) / 100;
    const cita45 = String(seri.p?.citaAci || '90').startsWith('45'), camKgM2 = (+poz.camKalinlikToplam || 8) * 2.5;
    const pr = { kasa: prof(seri, 'kasa'), kanat: prof(seri, 'kanat'), kayit: prof(seri, 'kayit'), cita: prof(seri, 'cita'), kapiKanat: prof(seri, 'kapiKanat'), esik: prof(seri, 'esik') };
    const colW = distribute(W, poz.cols, 'w');
    if (Math.abs(colW.reduce((a, b) => a + b, 0) - W) > 0.5) warn.push('Sütun genişlikleri toplamı dış ölçüye eşit değil (' + colW.reduce((a, b) => a + b, 0) + ' ≠ ' + W + ').');
    const cells = [], cuts = [], glass = [], acc = {}, add = (k, n) => (acc[k] = (acc[k] || 0) + n);
    const cut = (role, len, aci, konum, adet = 1) => cuts.push({ profil: pr[role].kod, ad: { kasa: 'Kasa', kanat: 'Kanat', kayit: 'Kayıt (orta)', cita: 'Cam çıtası', kapiKanat: 'Kapı kanadı', esik: 'Eşik' }[role], konum: (poz.poz || '') + ' ' + konum, len, aci, adet: adet * (+poz.adet || 1), kgm: pr[role].kgm });
    const hasDoor = poz.cols.some((c) => c.rows.some((r) => AP.TIPLER[r.tip]?.kapi));
    const doorAtBottomEdge = poz.cols.some((c) => AP.TIPLER[c.rows[c.rows.length - 1].tip]?.kapi);

    // Kasa (kapı altta ise eşik yalnız kapı sütununa, alt kasa sütun sütun 90° kesilir, dikey kasa 45°/90°)
    const esikVar = doorAtBottomEdge && poz.esik !== false, esikH = esikVar ? P(seri, 'esikH', used) : 0;
    const colDoor = (c) => !!AP.TIPLER[c.rows[c.rows.length - 1].tip]?.kapi;
    cut('kasa', W, '45°/45°', 'kasa yatay (üst)', 1);
    add('Kasa köşe takozu (gönye)', doorAtBottomEdge ? 2 : 4);
    if (!doorAtBottomEdge) { cut('kasa', W, '45°/45°', 'kasa yatay (alt)', 1); cut('kasa', H, '45°/45°', 'kasa dikey', 2); }
    else cut('kasa', H, '45° üst / 90° alt', 'kasa dikey', 2);

    // Dikey kayıtlar
    let x = 0; const xb = [0];
    colW.forEach((w) => { x += w; xb.push(x); });
    for (let i = 1; i < colW.length; i++) { cut('kayit', (doorAtBottomEdge ? H - kasaG + kertmePayi : H - 2 * kasaG + kertmeEk) + kayitPay, kayitAci, doorAtBottomEdge ? 'dikey kayıt (yere kadar)' : 'dikey kayıt', 1); if (!kertme) add('Kayıt bağlantı parçası (klips)', 2); }
    if (doorAtBottomEdge) poz.cols.forEach((col, ci) => {
      const L = ci === 0 ? kasaG : xb[ci] + kayitG / 2, Rr = ci === colW.length - 1 ? W - kasaG : xb[ci + 1] - kayitG / 2;
      if (colDoor(col) && esikVar) cut('esik', Rr - L, '90°/90°', 'eşik (sütun ' + (ci + 1) + ')', 1);
      else if (!colDoor(col)) cut('kasa', Rr - L, '90°/90°', 'alt kasa (sütun ' + (ci + 1) + ')', 1);
      if (!kertme) add('Kayıt bağlantı parçası (klips)', 2);
    });

    poz.cols.forEach((col, ci) => {
      const L = ci === 0 ? kasaG : xb[ci] + kayitG / 2, R = ci === colW.length - 1 ? W - kasaG : xb[ci + 1] - kayitG / 2;
      const netW = R - L;
      const rowH = distribute(H, col.rows, 'h');
      let y = 0; const yb = [0]; rowH.forEach((h) => { y += h; yb.push(y); });
      for (let j = 1; j < rowH.length; j++) { cut('kayit', netW + kayitPay + kertmeEk, kayitAci, 'yatay kayıt (sütun ' + (ci + 1) + ')', 1); if (!kertme) add('Kayıt bağlantı parçası (klips)', 2); }
      col.rows.forEach((row, rj) => {
        const T = rj === 0 ? kasaG : yb[rj] + kayitG / 2;
        const isLast = rj === rowH.length - 1;
        const B = isLast ? H - (AP.TIPLER[row.tip]?.kapi ? esikH : kasaG) : yb[rj + 1] - kayitG / 2;
        const netH = B - T, t = AP.TIPLER[row.tip] || AP.TIPLER.sabit;
        const cell = { x: L, y: T, w: netW, h: netH, tip: row.tip, ci, rj };
        if (!t.acilir) {
          const cw = netW + sabitCam, ch = netH + sabitCam;
          glass.push({ konum: (poz.poz || '') + ' S' + (ci + 1) + '.' + (rj + 1) + ' sabit', w: cw, h: ch, adet: +poz.adet || 1 });
          if (cita45) { cut('cita', netW, '45°/45°', 'çıta yatay', 2); cut('cita', netH, '45°/45°', 'çıta dikey', 2); } else { cut('cita', netW, '90°/90°', 'çıta yatay', 2); cut('cita', netH - 2 * citaG, '90°/90°', 'çıta dikey', 2); }
          AP.evalAks('sabit', { kw: netW, kh: netH, kg: 0 }, add, warn); cell.cam = { w: cw, h: ch };
        } else {
          const role = t.kapi ? 'kapiKanat' : 'kanat', kG = t.kapi ? P(seri, 'kapiKanatG', used) : kanatG;
          const kapiAlt = t.kapi && isLast; const kw = netW + 2 * bind, kh = netH + (kapiAlt ? bind - P(seri, 'kapiAltBosluk', used) : 2 * bind);
          cut(role, kw, '45°/45°', (t.kapi ? 'kapı kanadı' : 'kanat') + ' yatay S' + (ci + 1) + '.' + (rj + 1), 2);
          cut(role, kh, '45°/45°', (t.kapi ? 'kapı kanadı' : 'kanat') + ' dikey S' + (ci + 1) + '.' + (rj + 1), 2);
          const iw = kw - 2 * kG, ih = kh - 2 * kG;
          const cw = iw + kanatCam, ch = ih + kanatCam;
          glass.push({ konum: (poz.poz || '') + ' S' + (ci + 1) + '.' + (rj + 1) + ' ' + t.ad.toLowerCase(), w: cw, h: ch, adet: +poz.adet || 1 });
          if (cita45) { cut('cita', iw, '45°/45°', 'çıta yatay (kanat)', 2); cut('cita', ih, '45°/45°', 'çıta dikey (kanat)', 2); } else { cut('cita', iw, '90°/90°', 'çıta yatay (kanat)', 2); cut('cita', ih - 2 * citaG, '90°/90°', 'çıta dikey (kanat)', 2); }
          add('Cam takozu', 4);
          const kanatKg = (cw * ch / 1e6) * camKgM2 + 2 * (kw + kh) / 1000 * pr[role].kgm;
          if (seri.p?.maxKanatAgirlik && kanatKg > +seri.p.maxKanatAgirlik) warn.push(`S${ci + 1}.${rj + 1}: kanat ağırlığı ~${Math.round(kanatKg)} kg, seri sınırı ${seri.p.maxKanatAgirlik} kg.`);
          const grup = t.kapi ? 'kapi' : row.tip === 'vasistas' ? 'vasistas' : row.tip.startsWith('cift') ? 'cift' : 'acilir';
          AP.evalAks(grup, { kw, kh, kg: kanatKg }, add, warn);
          add('Kanat fitili (m)', r1(((kw + kh) * 2 * fitilKanatSira) / 1000 * fitilF));
          add('Kasa fitili (m)', r1(((netW + netH) * 2 * fitilKasaSira) / 1000 * fitilF));
          if (ortaConta) add('Orta conta (m)', r1(((kw + kh) * 2) / 1000 * fitilF));
          cell.kanat = { w: kw, h: kh, g: kG, iw, ih, kg: kanatKg, prof: pr[role].kod }; cell.cam = { w: cw, h: ch };
          if (kw > 1400 && !t.kapi) warn.push(`S${ci + 1}.${rj + 1}: kanat eni ${Math.round(kw)} mm, menteşeli kanat için geniş — seri sınırını kontrol et.`);
          if (seri.p?.maxKanatW && kw > +seri.p.maxKanatW) warn.push(`S${ci + 1}.${rj + 1}: kanat eni seri sınırını (${seri.p.maxKanatW}) aşıyor.`);
          if (seri.p?.maxKanatH && kh > +seri.p.maxKanatH) warn.push(`S${ci + 1}.${rj + 1}: kanat boyu seri sınırını (${seri.p.maxKanatH}) aşıyor.`);
        }
        if (netW < 150 || netH < 150) warn.push(`S${ci + 1}.${rj + 1}: bölme çok küçük (${Math.round(netW)}×${Math.round(netH)}).`);
        cells.push(cell);
      });
    });
    // ---- Adaptörler ----
    const adaptor = [];
    const duvar = +poz.duvarKal || 0;
    if (duvar > kasaD) { const dd = duvar - kasaD; adaptor.push({ tip: 'Kasa genişletme', olcu: `derinlik ${Math.round(dd)} mm`, len: W, aci: '45°/45°', adet: 2 }, { tip: 'Kasa genişletme', olcu: `derinlik ${Math.round(dd)} mm`, len: H, aci: '45°/45°', adet: 2 }); cuts.push({ profil: prof(seri, 'adaptor').kod, ad: 'Kasa genişletme adaptörü', konum: (poz.poz || '') + ' çevre (derinlik ' + Math.round(dd) + ')', len: W, aci: '45°/45°', adet: 2 * (+poz.adet || 1), kgm: prof(seri, 'adaptor').kgm }, { profil: prof(seri, 'adaptor').kod, ad: 'Kasa genişletme adaptörü', konum: (poz.poz || '') + ' çevre (derinlik ' + Math.round(dd) + ')', len: H, aci: '45°/45°', adet: 2 * (+poz.adet || 1), kgm: prof(seri, 'adaptor').kgm }); }
    const bir = (+poz.birSol || 0) + (+poz.birSag || 0);
    if (bir) { const bg = P(seri, 'birlesimAdaptorG', new Set()); adaptor.push({ tip: 'Birleşim adaptörü', olcu: `görünür ${bg} mm (kombine en +${bg} mm)`, len: H, aci: '90°/90°', adet: bir }); cuts.push({ profil: prof(seri, 'birlesim').kod, ad: 'Birleşim adaptörü', konum: (poz.poz || '') + ' yan birleşim', len: H, aci: '90°/90°', adet: bir * (+poz.adet || 1), kgm: prof(seri, 'birlesim').kgm }); }
    if (+poz.denizlikDonus > 0 || poz.denizlik) { const L = W + 2 * (+poz.denizlikDonus || 0); adaptor.push({ tip: 'Denizlik / pervaz adaptörü', olcu: 'yan dönüş ' + (+poz.denizlikDonus || 0) + ' mm', len: L, aci: '90°/90°', adet: 1 }); cuts.push({ profil: prof(seri, 'denizlik').kod, ad: 'Denizlik / pervaz', konum: (poz.poz || '') + ' alt', len: L, aci: '90°/90°', adet: +poz.adet || 1, kgm: prof(seri, 'denizlik').kgm }); add('Denizlik başlığı (yan kapak)', 2); }
    const camPer = cells.reduce((s, c) => s + (c.kanat ? 2 * (c.kanat.w + c.kanat.h - 4 * c.kanat.g) : 2 * (c.w + c.h)), 0);
    add('İç cam fitili (m)', r1(camPer / 1000 * fitilF)); add('Dış cam fitili (m)', r1(camPer / 1000 * fitilF));
    if (hasDoor && !doorAtBottomEdge) warn.push('Kapı bölmesi altta değil — kapı yerleşimini kontrol et.');
    const ZORUNLU = ['kasaG', 'kanatG', 'kayitG', 'bindirme', 'kanatCam', 'sabitCam', 'citaG', ...(kertme ? ['kertmePayi'] : []), ...(hasDoor ? ['kapiKanatG', 'kapiAltBosluk', ...(poz.esik !== false ? ['esikH'] : [])] : []), ...(bir ? ['birlesimAdaptorG'] : [])];
    if (bir && !has('birlesimAdaptorG')) used.add('birlesimAdaptorG');
    const eksik = ZORUNLU.filter((k) => used.has(k));
    return { W, H, kasaG, kayitG, kasaD, kanatD, xb, cells, cuts, glass, acc, warn, used: [...used], eksik, adaptor, cita45, citaG, mode: 'grid' };
  };

  // ---------- Sürme hesabı ----------
  AP.calcSurme = function (poz, seri) {
    const used = new Set(), W = +poz.W, H = +poz.H, warn = [], n = +poz.kanatSayisi || 2;
    const kasaG = P(seri, 'kasaG', used), kanatG = P(seri, 'kanatG', used), yanPay = P(seri, 'yanPay', used), orta = P(seri, 'ortaBindirme', used), yukPay = P(seri, 'yukPay', used), kanatCam = P(seri, 'kanatCam', used);
    const kasaD = P(seri, 'kasaD', used), kanatD = P(seri, 'kanatD', used);
    const pr = { kasa: prof(seri, 'kasa'), kanat: prof(seri, 'kanat'), kenet: prof(seri, 'kenet') };
    const ad = { kasa: 'Sürme kasa', kanat: 'Sürme kanat', kenet: 'Kenet (orta birleşim)' };
    const cuts = [], glass = [], acc = {}, add = (k, v) => (acc[k] = (acc[k] || 0) + v);
    const cut = (role, len, aci, konum, adet) => cuts.push({ profil: pr[role].kod, ad: ad[role], konum: (poz.poz || '') + ' ' + konum, len, aci, adet: adet * (+poz.adet || 1), kgm: pr[role].kgm });
    const kasaAci = seri.p?.kasaAci || '45°/45°';
    cut('kasa', W, kasaAci, 'kasa yatay (üst/alt ray)', 2); cut('kasa', H, kasaAci, 'kasa dikey', 2);
    add('Kasa köşe takozu (gönye)', 4);
    const netW = W - 2 * kasaG, netH = H - 2 * kasaG;
    const kw = (netW + 2 * yanPay + (n - 1) * orta) / n, kh = netH + yukPay;
    const kanatlar = [];
    for (let i = 0; i < n; i++) {
      const xL = kasaG - yanPay + i * (kw - orta);
      kanatlar.push({ x: xL, y: kasaG - yukPay / 2, w: kw, h: kh, ray: i % (+poz.ray || 2) });
    }
    const kAci = seri.p?.kanatAci || '45°/45°';
    cut('kanat', kw, kAci, 'kanat yatay', 2 * n);
    if (n > 1) { cut('kanat', kh, kAci, 'kanat dikey (yan)', 2); cut('kenet', kh, kAci, 'kenet (orta dikey)', 2 * (n - 1)); } else cut('kanat', kh, kAci, 'kanat dikey', 2);
    const kYG = +(seri.p?.kanatYatayG ?? kanatG), kenG = +(seri.p?.kenetG ?? kanatG);
    const cwKenar = kw - kanatG - (n > 1 ? kenG : kanatG) + kanatCam, cwOrta = kw - 2 * kenG + kanatCam, cw = n > 2 ? cwOrta : cwKenar, ch = kh - 2 * kYG + kanatCam;
    if (n > 2) { glass.push({ konum: (poz.poz || '') + ' sürme kenar kanat', w: cwKenar, h: ch, adet: 2 * (+poz.adet || 1) }); glass.push({ konum: (poz.poz || '') + ' sürme orta kanat', w: cwOrta, h: ch, adet: (n - 2) * (+poz.adet || 1) }); }
    else glass.push({ konum: (poz.poz || '') + ' sürme kanat', w: cwKenar, h: ch, adet: n * (+poz.adet || 1) });
    for (let i = 0; i < n; i++) AP.evalAks('surme', { kw, kh, kg: 0, n }, add, warn); add('Fırça fitil (m)', r1(((2 * kw * n) + (2 * kh) + (2 * kh * (n - 1))) / 1000)); add('Cam contası (m)', r1((2 * (kw + kh - 4 * kanatG) * 2 * n) / 1000)); add('Ray/kasa drenaj kapağı', 2);
    if (kw > 2500) warn.push('Kanat eni ' + Math.round(kw) + ' mm — sürme kanat için çok geniş, kanat sayısını artır.');
    if (seri.p?.maxKanatAgirlik) { const kg = (cw * ch / 1e6) * (+poz.camKalinlikToplam || 8) * 2.5; if (kg > +seri.p.maxKanatAgirlik) warn.push(`Cam ağırlığı ~${Math.round(kg)} kg, seri sınırı ${seri.p.maxKanatAgirlik} kg.`); }
    const eksik = ['kasaG', 'kanatG', 'yanPay', 'ortaBindirme', 'yukPay', 'kanatCam'].filter((k) => used.has(k));
    return { W, H, kasaG, kanatG, kasaD, kanatD, kanatlar, n, cuts, glass, acc, warn, used: [...used], eksik, adaptor: [], mode: 'surme' };
  };

  AP.calcPoz = (poz, seri) => (poz.mod === 'surme' ? AP.calcSurme(poz, seri) : AP.calcGrid(poz, seri));

  // ---------- 2D çizim (SVG, dıştan görünüş, mm) ----------
  AP.drawPoz = function (res, poz) {
    const { W, H } = res, pad = Math.max(260, Math.max(W, H) * 0.12);
    let s = `<svg class="draw" style="font-size:${Math.max(W, H) / 34}px" viewBox="${-pad} ${-pad} ${W + pad * 2} ${H + pad * 2}" role="img" aria-label="${AP.esc(poz.poz)} görünüş çizimi">`;
    const fr = (x, y, w, h, g, cls) => `<path class="${cls}" fill-rule="evenodd" d="M${x} ${y}h${w}v${h}h${-w}Z M${x + g} ${y + g}v${h - 2 * g}h${w - 2 * g}v${-(h - 2 * g)}Z"/>`;
    if (res.mode === 'surme') {
      s += fr(0, 0, W, H, res.kasaG, 'kasa');
      res.kanatlar.forEach((k, i) => {
        s += `<rect class="cam" x="${k.x + res.kanatG}" y="${k.y + res.kanatG}" width="${k.w - 2 * res.kanatG}" height="${k.h - 2 * res.kanatG}"/>`;
        s += fr(k.x, k.y, k.w, k.h, res.kanatG, k.ray ? 'kanat k2' : 'kanat');
        const cy = k.y + k.h / 2, dir = i % 2 ? -1 : 1, cx = k.x + k.w / 2;
        s += `<g class="sym"><line x1="${cx - dir * k.w * 0.25}" y1="${cy}" x2="${cx + dir * k.w * 0.25}" y2="${cy}"/><path d="M${cx + dir * k.w * 0.25} ${cy} l${-dir * 60} -35 v70 Z" class="arr"/></g>`;
      });
      s += AP.svgDimH(0, W, H + pad * 0.75, Math.round(W)) + AP.svgDimV(0, H, -140, Math.round(H));
      s += AP.svgDimH(res.kanatlar[0].x, res.kanatlar[0].x + res.kanatlar[0].w, H + 70, 'kanat ' + Math.round(res.kanatlar[0].w), 'dim sub');
    } else {
      // camlar
      res.cells.forEach((c) => { s += `<rect class="cam" x="${c.x}" y="${c.y}" width="${c.w}" height="${c.h}"/>`; });
      s += fr(0, 0, W, H, res.kasaG, 'kasa');
      // kayıtlar
      const kg = res.kayitG;
      for (let i = 1; i < res.xb.length - 1; i++) s += `<rect class="kayit" x="${res.xb[i] - kg / 2}" y="${res.kasaG}" width="${kg}" height="${H - 2 * res.kasaG}"/>`;
      res.cells.forEach((c) => { if (c.rj > 0) s += `<rect class="kayit" x="${c.x}" y="${c.y - kg}" width="${c.w}" height="${kg}"/>`; });
      res.cells.forEach((c) => {
        const t = c.tip; let X = c.x, Y = c.y, w = c.w, h = c.h;
        if (c.kanat) {
          const b = (c.kanat.w - c.w) / 2; X -= b; Y -= b; w = c.kanat.w; h = c.kanat.h;
          s += fr(X, Y, w, h, c.kanat.g, AP.TIPLER[t]?.kapi ? 'kanat kapi' : 'kanat');
        }
        // açılım sembolü: çizgiler menteşe tarafında birleşir
        const L = X, R = X + w, T = Y, B = Y + h, mx = X + w / 2, my = Y + h / 2; let d = '';
        if (t === 'solMent' || t === 'kapiSol' || t === 'ciftSol') d += `M${R} ${T}L${L} ${my}L${R} ${B}`;
        if (t === 'sagMent' || t === 'kapiSag' || t === 'ciftSag') d += `M${L} ${T}L${R} ${my}L${L} ${B}`;
        if (t === 'vasistas' || t === 'ciftSol' || t === 'ciftSag') d += `M${L} ${T}L${mx} ${B}L${R} ${T}`;
        if (d) s += `<path class="sym" d="${d}"/>`;
        if (c.kanat) { // kol
          const hx = t.endsWith('Sol') || t === 'solMent' ? R - c.kanat.g / 2 : t === 'vasistas' ? mx : L + c.kanat.g / 2;
          const hy = t === 'vasistas' ? T + c.kanat.g / 2 : (AP.TIPLER[t]?.kapi ? Y + Math.min(h - 1050, h / 2) : my);
          s += `<rect class="kol" x="${hx - 9}" y="${hy - 60}" width="18" height="120" rx="6"/>`;
        }
        s += `<text class="lbl" x="${c.x + c.w / 2}" y="${c.y + c.h / 2 + 16}" text-anchor="middle">${AP.esc((AP.TIPLER[t]?.ad || '').split(' ·')[0])}</text>`;
      });
      // ölçüler
      s += AP.svgDimH(0, W, H + 170, Math.round(W)) + AP.svgDimV(0, H, -170, Math.round(H));
      if (res.xb.length > 2) for (let i = 0; i < res.xb.length - 1; i++) s += AP.svgDimH(res.xb[i], res.xb[i + 1], H + 80, Math.round(res.xb[i + 1] - res.xb[i]), 'dim sub');
      const col0 = res.cells.filter((c) => c.ci === 0);
      if (col0.length > 1) { let yy = 0; col0.forEach((c, i) => { const nb = i === col0.length - 1 ? H : (c.y + c.h + kg / 2); s += AP.svgDimV(yy, nb, -80, Math.round(nb - yy), 'dim sub'); yy = nb; }); }
    }
    s += `<text class="ttl" x="0" y="${-pad + 70}">${AP.esc([poz.poz, poz.ad].filter(Boolean).join(' · '))} · dıştan görünüş · ${+poz.adet || 1} adet</text></svg>`;
    return s;
  };

  // ---------- DXF ----------
  AP.dxfPoz = function (res, poz, dx = 0, d = AP.DXF()) {
    const Y = (y) => res.H - y; // DXF y yukarı
    const R = (x, y, w, h, l) => d.rect(dx + x, Y(y + h), w, h, l);
    R(0, 0, res.W, res.H, 'KASA'); R(res.kasaG, res.kasaG, res.W - 2 * res.kasaG, res.H - 2 * res.kasaG, 'KASA');
    if (res.mode === 'surme') {
      res.kanatlar.forEach((k) => { R(k.x, k.y, k.w, k.h, 'KANAT'); R(k.x + res.kanatG, k.y + res.kanatG, k.w - 2 * res.kanatG, k.h - 2 * res.kanatG, 'KANAT'); });
    } else {
      for (let i = 1; i < res.xb.length - 1; i++) R(res.xb[i] - res.kayitG / 2, res.kasaG, res.kayitG, res.H - 2 * res.kasaG, 'KASA');
      res.cells.forEach((c) => {
        if (c.rj > 0) R(c.x, c.y - res.kayitG, c.w, res.kayitG, 'KASA');
        if (c.kanat) { const b = (c.kanat.w - c.w) / 2; R(c.x - b, c.y - b, c.kanat.w, c.kanat.h, 'KANAT'); R(c.x - b + c.kanat.g, c.y - b + c.kanat.g, c.kanat.w - 2 * c.kanat.g, c.kanat.h - 2 * c.kanat.g, 'KANAT');
          const X = c.x - b, T = c.y - b, w = c.kanat.w, h = c.kanat.h, t = c.tip;
          if (/Sol|solMent/.test(t)) { d.line(dx + X + w, Y(T), dx + X, Y(T + h / 2), 'ACILIM'); d.line(dx + X, Y(T + h / 2), dx + X + w, Y(T + h), 'ACILIM'); }
          if (/Sag|sagMent/.test(t)) { d.line(dx + X, Y(T), dx + X + w, Y(T + h / 2), 'ACILIM'); d.line(dx + X + w, Y(T + h / 2), dx + X, Y(T + h), 'ACILIM'); }
          if (t === 'vasistas' || t.startsWith('cift')) { d.line(dx + X, Y(T), dx + X + w / 2, Y(T + h), 'ACILIM'); d.line(dx + X + w / 2, Y(T + h), dx + X + w, Y(T), 'ACILIM'); }
        }
        d.text(dx + c.x + 30, Y(c.y + c.h / 2), 45, (AP.TIPLER[c.tip]?.ad || '').split(' ·')[0], 'YAZI');
      });
    }
    d.dimH(dx, dx + res.W, 0, -200); d.dimV(0, res.H, dx, -200);
    d.text(dx, res.H + 120, 70, `${poz.poz || ''} ${poz.ad || ''} - ${res.W}x${res.H} - ${+poz.adet || 1} adet`, 'YAZI');
    return d;
  };
})(window.AP);
