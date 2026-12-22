// Ek seriler ve renk kataloğu (Aralık 2026)
window.AP = window.AP || {};
(function (AP) {
  // ---- Alumil: üretici ürün listesindeki seriler (ölçüleri katalogdan girilecek) ----
  var KAY = 'https://www.alumil.com/italy/en/products/windows-doors-frames/all-products';
  var NOT = 'Seri adı ve tipi Alumil ürün listesinden doğrulandı. Kesit ölçüleri ve kesim düşümleri girilmedi → Profil kütüphanesinden ya da Kalibrasyon kartından gir.';
  var yeni = [
    ['S91', 'menteseli', true], ['S61', 'menteseli', true], ['S67 PHOS', 'menteseli', true], ['S67 URBAN', 'menteseli', true],
    ['S77 PHOS', 'menteseli', true], ['M11000', 'menteseli', true], ['M9660', 'menteseli', true], ['M9660 PHOS', 'menteseli', true],
    ['M15000', 'menteseli', false], ['M940', 'menteseli', false], ['M9400', 'menteseli', false],
    ['S350', 'surme', true], ['S500 PHOS', 'surme', true], ['S650 PHOS', 'surme', true], ['M630 PHOS', 'surme', true],
    ['S700 (kaldır-sür)', 'surme', true], ['S560 (kaldır-sür)', 'surme', true],
    ['M12500 PHOS', 'surme', false], ['M14400', 'surme', false], ['M900', 'surme', false], ['M9050', 'surme', false], ['M45000', 'surme', false]
  ];
  var var_ = {}; (AP.SERILER || []).forEach(function (s) { var_[s.id] = 1; });
  yeni.forEach(function (y) {
    var id = 'alumil-' + y[0].toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-+$/, '');
    if (var_[id]) return;
    AP.SERILER.push({ id: id, marka: 'Alumil', seri: 'SMARTIA ' + y[0], kisa: y[0].split(' ')[0], tip: y[1], yalitimli: y[2], guven: 'kismi', kaynak: KAY, notlar: NOT, p: {}, profiller: {} });
  });

  // ---- Renk kataloğu: boya (RAL), eloksal, ahşap desen ----
  AP.RENKLER = [
    { g: 'Boya (RAL)', ad: 'RAL 9016 Trafik beyazı', hex: '#f1f0ea' }, { g: 'Boya (RAL)', ad: 'RAL 9010 Saf beyaz', hex: '#f1ece1' },
    { g: 'Boya (RAL)', ad: 'RAL 9001 Krem', hex: '#e9e0d2' }, { g: 'Boya (RAL)', ad: 'RAL 1015 Açık fildişi', hex: '#e6d2b5' },
    { g: 'Boya (RAL)', ad: 'RAL 7035 Açık gri', hex: '#c5c7c4' }, { g: 'Boya (RAL)', ad: 'RAL 7040 Pencere grisi', hex: '#9da3a6' },
    { g: 'Boya (RAL)', ad: 'RAL 7039 Kuvars gri', hex: '#6b665e' }, { g: 'Boya (RAL)', ad: 'RAL 7022 Umbra gri', hex: '#4b4d46' },
    { g: 'Boya (RAL)', ad: 'RAL 7021 Siyah gri', hex: '#2f3234' }, { g: 'Boya (RAL)', ad: 'RAL 7016 Antrasit', hex: '#383e42' },
    { g: 'Boya (RAL)', ad: 'RAL 7012 Bazalt gri', hex: '#4e5754' }, { g: 'Boya (RAL)', ad: 'RAL 9006 Beyaz alüminyum', hex: '#a1a1a0' },
    { g: 'Boya (RAL)', ad: 'RAL 9007 Gri alüminyum', hex: '#878581' }, { g: 'Boya (RAL)', ad: 'RAL 9005 Siyah', hex: '#0e0e10' },
    { g: 'Boya (RAL)', ad: 'RAL 8017 Çikolata kahve', hex: '#45322e' }, { g: 'Boya (RAL)', ad: 'RAL 8019 Gri kahve', hex: '#403a3a' },
    { g: 'Boya (RAL)', ad: 'RAL 8014 Sepya kahve', hex: '#4a3526' }, { g: 'Boya (RAL)', ad: 'RAL 3004 Bordo', hex: '#6d1f23' },
    { g: 'Boya (RAL)', ad: 'RAL 6005 Yosun yeşili', hex: '#114232' }, { g: 'Boya (RAL)', ad: 'RAL 5010 Gentiyan mavi', hex: '#0e4c88' },
    { g: 'Eloksal', ad: 'Eloksal natürel (gümüş)', hex: '#c3c5c7' }, { g: 'Eloksal', ad: 'Eloksal inox', hex: '#a9adb0' },
    { g: 'Eloksal', ad: 'Eloksal şampanya', hex: '#c9b48f' }, { g: 'Eloksal', ad: 'Eloksal açık bronz', hex: '#8f7556' },
    { g: 'Eloksal', ad: 'Eloksal koyu bronz', hex: '#4f3f30' }, { g: 'Eloksal', ad: 'Eloksal siyah', hex: '#1c1c1d' },
    { g: 'Ahşap desen', ad: 'Ahşap desen altın meşe', hex: '#a0682f' }, { g: 'Ahşap desen', ad: 'Ahşap desen ceviz', hex: '#5a3a22' },
    { g: 'Ahşap desen', ad: 'Ahşap desen maun', hex: '#6b2e1f' }, { g: 'Ahşap desen', ad: 'Ahşap desen çam', hex: '#c08a4f' },
    { g: 'Ahşap desen', ad: 'Ahşap desen antrasit meşe', hex: '#3d3b38' }
  ];
  AP.renkHex = function (r) {
    var s = String(r || '').trim().toLowerCase(); if (!s) return null;
    var tam = AP.RENKLER.find(function (x) { return x.ad.toLowerCase() === s; }); if (tam) return tam.hex;
    var m = s.match(/\d{4}/);
    if (m) { var ral = AP.RENKLER.find(function (x) { return x.ad.indexOf('RAL ' + m[0]) === 0; }); if (ral) return ral.hex; }
    var k = AP.RENKLER.find(function (x) { return x.ad.toLowerCase().indexOf(s) >= 0; });
    return k ? k.hex : null;
  };

  // Renk kutusuna açılır liste bağla (yazarak da seçilebilir)
  (function () {
    var dl = document.createElement('datalist'); dl.id = 'renkListe';
    AP.RENKLER.forEach(function (x) { var o = document.createElement('option'); o.value = x.ad; o.label = x.g; dl.appendChild(o); });
    document.body.appendChild(dl);
    var inp = document.getElementById('d_renk');
    if (inp) { inp.setAttribute('list', 'renkListe'); inp.placeholder = 'Seç ya da yaz: RAL 7016'; }
  })();
})(window.AP);

// ================= MALZEME SEÇİMLERİ (poz bazında) =================
(function (AP) {
  // ---- Cam: kalınlık hesabı (lamine 44.2 = 4+4+0,76 mm) ----
  function layerT(seg) {
    var m = String(seg).match(/(\d+(?:[.,]\d+)?)/); if (!m) return 0;
    var v = m[1].replace(',', '.');
    if (/^\d\d\.\d$/.test(v)) { var a = +v[0], b = +v[1], f = +v.split('.')[1]; return a + b + f * 0.38; }
    return +v;
  }
  function parts(name) { return String(name || '').split('+').map(function (s) { return s.trim(); }).filter(Boolean); }
  AP.camCam = function (name) { var p = parts(name), t = 0; for (var i = 0; i < p.length; i += 2) t += layerT(p[i]); return Math.round(t * 100) / 100 || 8; };
  AP.camPaket = function (name) { var p = parts(name), t = 0; p.forEach(function (s, i) { t += i % 2 ? (+((s.match(/\d+/) || [0])[0])) : layerT(s); }); return Math.round(t * 100) / 100; };

  var CAM_TIP = ['düz', 'Low-E', 'temperli', 'Low-E temperli', 'buzlu', 'reflekte', 'füme'];
  var CAM_K = ['4', '5', '6', '8', '10', '33.1 lamine', '44.2 lamine', '55.2 lamine'];
  var BOS = ['12', '14', '16', '18', '20'];
  var CITA = ['alüminyum çıta', 'warm-edge çıta'];
  var GAZ = ['hava', 'argon'];

  var SEC = {
    yuzey: ['Elektrostatik toz boya', 'Eloksal', 'Ahşap desen (süblimasyon)', 'Çift renk (iç/dış farklı)'],
    bariyer: ['Yalıtımsız', '14,8 mm poliamid', '20 mm poliamid', '24 mm poliamid', '34 mm poliamid', 'Seri standardı'],
    fitil: ['EPDM', 'TPE', 'Silikon'],
    fitilRenk: ['Siyah', 'Gri'],
    aksMarka: ['Giesse', 'Roto', 'Siegenia', 'Maco', 'Winkhaus', 'Sobinco', 'Savio', 'Yerli muadil'],
    kolRenk: ['Profil rengiyle aynı', 'Beyaz', 'Siyah', 'İnox', 'Gümüş', 'Bronz'],
    sineklik: ['Yok', 'Menteşeli', 'Plise', 'Sürme', 'Stor (yukarı sarmalı)'],
    denizlik: ['Yok', 'Alüminyum denizlik', 'Mermer (müşteride)', 'PVC'],
    montaj: ['Dübel ile', 'Ankraj (kenet) ile', 'Kör kasaya', 'Kimyasal dübel']
  };
  var DEF = { yuzey: 'Elektrostatik toz boya', icRenk: '', bariyer: 'Seri standardı', fitil: 'EPDM', fitilRenk: 'Siyah', aksMarka: 'Giesse', kolRenk: 'Profil rengiyle aynı', sineklik: 'Yok', denizlik: 'Yok', montaj: 'Dübel ile' };
  var AD = { yuzey: 'Yüzey', icRenk: 'İç renk', bariyer: 'Isı bariyeri', fitil: 'Fitil', fitilRenk: 'Fitil rengi', aksMarka: 'Aksesuar', kolRenk: 'Kol rengi', sineklik: 'Sineklik', denizlik: 'Denizlik', montaj: 'Montaj' };

  AP.mlzOf = function (p) { var m = {}; for (var k in DEF) m[k] = (p && p.mlz && p.mlz[k] != null) ? p.mlz[k] : DEF[k]; return m; };
  AP.malzemeOzet = function (p) {
    var m = AP.mlzOf(p), out = [m.yuzey + (m.yuzey.indexOf('Çift') === 0 && m.icRenk ? ' (iç: ' + m.icRenk + ')' : ''), m.bariyer, 'Fitil ' + m.fitil + ' ' + m.fitilRenk.toLowerCase(), m.aksMarka + ' aksesuar, kol ' + m.kolRenk.toLowerCase()];
    if (m.sineklik !== 'Yok') out.push('Sineklik: ' + m.sineklik);
    if (m.denizlik !== 'Yok') out.push(m.denizlik);
    out.push('Montaj: ' + m.montaj); return out.join(' · ');
  };
  AP.malzemeRows = function (pozlar) {
    var rows = [[], ['MALZEME SEÇİMLERİ', 'Poz', 'Renk', 'Cam', 'Seçimler']];
    (pozlar || []).forEach(function (p) { rows.push(['', p.poz, p.renk || '', p.cam || '', AP.malzemeOzet(p)]); });
    return rows;
  };

  function opts(list, v) { return list.map(function (x) { return '<option' + (x === v ? ' selected' : '') + '>' + AP.esc(x) + '</option>'; }).join(''); }
  function sel(id, label, list, v) { return '<label>' + label + '<select id="' + id + '">' + opts(list, v) + '</select></label>'; }

  AP.loadMlz = function (p) {
    var box = document.getElementById('mlzCard'); if (!box || !p) return;
    var m = AP.mlzOf(p), cift = m.yuzey.indexOf('Çift') === 0;
    var h = '<h3>Malzeme seçimleri</h3>' +
      '<div class="row2">' + sel('m_yuzey', AD.yuzey, SEC.yuzey, m.yuzey) +
      (cift ? '<label>' + AD.icRenk + '<input id="m_icRenk" list="renkListe" value="' + AP.esc(m.icRenk) + '" placeholder="İç taraf rengi"></label>' : sel('m_bariyer', AD.bariyer, SEC.bariyer, m.bariyer)) + '</div>' +
      (cift ? '<div class="mt">' + sel('m_bariyer', AD.bariyer, SEC.bariyer, m.bariyer) + '</div>' : '') +
      '<div class="row2 mt">' + sel('m_fitil', AD.fitil, SEC.fitil, m.fitil) + sel('m_fitilRenk', AD.fitilRenk, SEC.fitilRenk, m.fitilRenk) + '</div>' +
      '<div class="row2 mt">' + sel('m_aksMarka', AD.aksMarka, SEC.aksMarka, m.aksMarka) + sel('m_kolRenk', AD.kolRenk, SEC.kolRenk, m.kolRenk) + '</div>' +
      '<div class="row3 mt">' + sel('m_sineklik', AD.sineklik, SEC.sineklik, m.sineklik) + sel('m_denizlik', AD.denizlik, SEC.denizlik, m.denizlik) + sel('m_montaj', AD.montaj, SEC.montaj, m.montaj) + '</div>';
    // cam oluşturucu
    var c = p.camCfg || { dk: '4', dt: 'Low-E', b: '16', ci: 'warm-edge çıta', g: 'argon', ik: '4', it: 'düz', uclu: false, b2: '16', ok: '4', ot: 'düz' };
    h += '<h3 class="mt">Cam oluştur</h3><p id="m_camOzet" style="font-size:12.5px;color:var(--mute);margin:-4px 0 8px"></p>' +
      '<div class="row2">' + sel('c_dk', 'Dış cam (mm)', CAM_K, c.dk) + sel('c_dt', 'Dış cam tipi', CAM_TIP, c.dt) + '</div>' +
      '<div class="row3 mt">' + sel('c_b', 'Boşluk (mm)', BOS, c.b) + sel('c_ci', 'Ara çıta', CITA, c.ci) + sel('c_g', 'Gaz', GAZ, c.g) + '</div>' +
      '<label class="mt" style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="c_uclu" style="width:auto;min-height:0"' + (c.uclu ? ' checked' : '') + '> Üçlü cam</label>' +
      (c.uclu ? '<div class="row3 mt">' + sel('c_ok', 'Orta cam', CAM_K, c.ok) + sel('c_ot', 'Orta tip', CAM_TIP, c.ot) + sel('c_b2', '2. boşluk', BOS, c.b2) + '</div>' : '') +
      '<div class="row2 mt">' + sel('c_ik', 'İç cam (mm)', CAM_K, c.ik) + sel('c_it', 'İç cam tipi', CAM_TIP, c.it) + '</div>' +
      '<button class="btn sm mt" id="c_uygula">Bu camı poza uygula</button>';
    box.innerHTML = h;
    var ozet = function () { var cc = readCam(); document.getElementById('m_camOzet').textContent = camName(cc) + ' · paket ' + AP.camPaket(camName(cc)) + ' mm'; };
    ozet();
    box.querySelectorAll('select[id^=m_],input[id^=m_]').forEach(function (el) {
      el.addEventListener('change', function () {
        var pp = AP.curPoz(); pp.mlz = Object.assign(AP.mlzOf(pp), pp.mlz || {}); pp.mlz[el.id.slice(2)] = el.value; AP.persist();
        if (el.id === 'm_yuzey') AP.loadMlz(pp);
      });
    });
    box.querySelectorAll('select[id^=c_]').forEach(function (el) { el.addEventListener('change', ozet); });
    document.getElementById('c_uclu').addEventListener('change', function () { var pp = AP.curPoz(); pp.camCfg = readCam(); pp.camCfg.uclu = this.checked; AP.persist(); AP.loadMlz(pp); });
    document.getElementById('c_uygula').addEventListener('click', function () {
      var pp = AP.curPoz(), cc = readCam(); pp.camCfg = cc; pp.cam = camName(cc); AP.persist(); syncCamSel(pp); AP.renderAll(); AP.toast('Cam: ' + pp.cam);
    });
    syncCamSel(p);
  };
  function v(id) { var e = document.getElementById(id); return e ? e.value : ''; }
  function readCam() {
    var u = document.getElementById('c_uclu');
    return { dk: v('c_dk'), dt: v('c_dt'), b: v('c_b'), ci: v('c_ci'), g: v('c_g'), ik: v('c_ik'), it: v('c_it'), uclu: !!(u && u.checked), b2: v('c_b2') || '16', ok: v('c_ok') || '4', ot: v('c_ot') || 'düz' };
  }
  function glass(k, t) { return k + (t && t !== 'düz' ? ' ' + t : (/lamine/.test(k) ? '' : ' düz')); }
  function gap(b, c) { return b + ' ' + (c.g === 'argon' ? 'argon ' : '') + (c.ci === 'warm-edge çıta' ? 'warm-edge' : 'alü. çıta'); }
  function camName(c) {
    var s = [glass(c.dk, c.dt), gap(c.b, c)];
    if (c.uclu) s.push(glass(c.ok, c.ot), gap(c.b2, c));
    s.push(glass(c.ik, c.it)); return s.join(' + ');
  }
  function syncCamSel(p) {
    var s = document.getElementById('d_cam'); if (!s || !p.cam) return;
    if (![].some.call(s.options, function (o) { return o.value === p.cam; })) { var o = document.createElement('option'); o.value = o.textContent = p.cam; s.appendChild(o); }
    s.value = p.cam;
    if (!AP.CAMLAR.some(function (x) { return x.ad === p.cam; })) AP.CAMLAR.push({ ad: p.cam, t: AP.camCam(p.cam) });
  }

  (function () {
    var ref = document.getElementById('gridCard'); if (!ref) return;
    var c = document.createElement('div'); c.className = 'card'; c.id = 'mlzCard';
    ref.parentNode.insertBefore(c, ref);
  })();
})(window.AP);

// ================= KATALOG DOĞRULAMASI: verileri serilere işle =================
(function (AP) {
  var D = AP.KATALOG_DOGRULAMA || []; if (!D.length) return;
  var fold = function (t) { return String(t || '').toLowerCase().replace(/ı/g, 'i').normalize('NFD').replace(/[\u0300-\u036f]/g, ''); };
  var norm = function (m, s) { return fold(m + ' ' + s).replace(/smartia|\(.*?\)/g, '').replace(/[^a-z0-9+]/g, ''); };
  var kod = function (m, s) {
    var t = fold(s).replace(/\(.*?\)/g, '').split(/\s+/), c = t.find(function (w) { return /\d/.test(w); }) || '';
    var ek = t.filter(function (w) { return w === 'phos' || w === 'urban' || w === 'plus'; }).join(' ');
    return c ? fold(m) + '|' + c.replace(/[^a-z0-9+]/g, '') + (ek ? '|' + ek : '') : '';
  };
  var byId = {}, byNorm = {}, byKod = {};
  AP.SERILER.forEach(function (s) { byId[s.id] = s; byNorm[norm(s.marka, s.seri)] = s; var k = kod(s.marka, s.seri); if (k && !byKod[k]) byKod[k] = s; });
  D.forEach(function (r) {
    var s = byId[r.id] || byNorm[norm(r.marka, r.seri)] || (kod(r.marka, r.seri) && byKod[kod(r.marka, r.seri)]);
    var alan = Object.keys(r.p);
    var dog = { tarih: '22.12.2026', alanlar: alan, info: r.info, prof: r.prof, kaynaklar: r.kaynaklar, bulunamadi: r.bulunamadi, not: r.not, formul: r.formul };
    if (s) {
      s.p = Object.assign({}, s.p || {}, r.p);
      (r.sil || []).forEach(function (k) { if (!(k in r.p)) delete s.p[k]; });
      if (alan.length) s.guven = 'katalog';
      if (r.yalitimli != null) s.yalitimli = r.yalitimli;
      if (!s.kaynak) s.kaynak = Object.values(r.kaynaklar)[0] || '';
      s.dogrulama = dog;
    } else {
      var k = (kod(r.marka, r.seri).split('|')[1] || r.seri).toUpperCase();
      AP.SERILER.push({ id: r.id, marka: r.marka, seri: r.seri, kisa: k, tip: r.tip, yalitimli: r.yalitimli, guven: alan.length ? 'katalog' : 'kismi', kaynak: Object.values(r.kaynaklar)[0] || '', notlar: r.not, p: Object.assign({}, r.p), profiller: {}, dogrulama: dog });
    }
  });

  var AD = { kasaD: 'Kasa derinliği', kanatD: 'Kanat derinliği', kasaG: 'Kasa görünür genişlik', kanatG: 'Kanat görünür genişlik', kayitG: 'Kayıt görünür genişlik', kenetG: 'Kenet genişliği', dikmeG: 'Dikme görünür genişlik', kayitD: 'Kayıt derinliği', camMin: 'En ince cam', camMax: 'En kalın cam', uf: 'Uf (alt)', etKalinligi: 'Et kalınlığı', maxKanatAgirlik: 'En ağır kanat (kg)', boy: 'Profil boyu', bindirme: 'kanat–kasa bindirmesi', kanatCam: 'kanat cam düşümü', sabitCam: 'sabit cam düşümü', citaG: 'çıta yüksekliği', kertmePayi: 'kertme payı', kapiKanatG: 'kapı kanadı genişliği', esikH: 'eşik yüksekliği', yanPay: 'sürme yan payı', yukPay: 'sürme yükseklik payı', ortaBindirme: 'orta bindirme', camBind: 'cam bindirmesi', camTol: 'cam toleransı' };
  var e = function (t) { return AP.esc(t); };
  var link = function (u) { var m = String(u || '').match(/https?:\/\/[^\s)]+/); return m ? '<a href="' + e(m[0]) + '" target="_blank" rel="noopener">kaynak</a>' : e(u); };
  AP.libExtra = function (s) {
    var d = s && s.dogrulama; if (!d) return '';
    var h = '<h3 class="mt">Katalog doğrulaması <span class="badge katalog">' + e(d.tarih) + '</span></h3>';
    if (d.alanlar.length) h += '<div class="scroll"><table><thead><tr><th>Değer</th><th class="n">mm / değer</th><th>Kaynak</th></tr></thead><tbody>' + d.alanlar.map(function (k) { return '<tr><td>' + e(AD[k] || k) + '</td><td class="n">' + e(s.p[k]) + '</td><td>' + link(d.kaynaklar[k] || Object.values(d.kaynaklar)[0]) + '</td></tr>'; }).join('') + '</tbody></table></div>';
    else h += '<p style="font-size:13px;color:var(--mute)">Bu seride programın kullandığı bir ölçü katalogda bulunamadı.</p>';
    var inf = Object.entries(d.info || {}).filter(function (x) { return x[1] !== '' && x[1] != null && typeof x[1] !== 'object'; });
    if (inf.length) h += '<p style="font-size:12.5px;margin:8px 0 0"><b>Katalogdaki diğer bilgiler:</b> ' + inf.map(function (x) { return e(x[0]) + ': ' + e(x[1]); }).join(' · ') + '</p>';
    if (d.bulunamadi && d.bulunamadi.length) h += '<p style="font-size:12.5px;margin:6px 0 0;color:var(--red)"><b>Katalogda yok:</b> ' + d.bulunamadi.map(function (k) { return e(AD[k] || k); }).join(', ') + '. Bunları Kalibrasyon kartından gir.</p>';
    if (d.formul) h += '<p style="font-size:12.5px;margin:6px 0 0"><b>Katalogdaki kesim formülleri (sayfadan gözle teyit et, otomatik uygulanmadı):</b> ' + e(typeof d.formul === 'string' ? d.formul : JSON.stringify(d.formul)) + '</p>';
    if (d.not) h += '<p style="font-size:12px;margin:6px 0 0;color:var(--mute)">' + e(d.not) + '</p>';
    if (d.prof && d.prof.length) h += '<details class="mt"><summary style="cursor:pointer;font-size:13.5px"><b>Profil kodları ve kg/m (' + d.prof.length + ')</b></summary><div class="scroll" style="max-height:320px;overflow:auto"><table><thead><tr><th>Rol</th><th>Kod</th><th class="n">kg/m</th></tr></thead><tbody>' + d.prof.map(function (p) { return '<tr><td>' + e(p.rol) + '</td><td>' + e(p.kod) + '</td><td class="n">' + e(p.kgm ?? '') + '</td></tr>'; }).join('') + '</tbody></table></div><p style="font-size:12px;color:var(--mute)">Ağırlıklar katalog metninden okundu; siparişten önce basılı katalogla karşılaştır.</p></details>';
    return h;
  };
})(window.AP);

// ================= KATALOG KESİM FORMÜLLERİ (sayfadan okunmuş) =================
(function (AP) {
  var F = {
    'zahit-w65-yal-t-ml-pencere-ve-kap': {
      p: { kasaG: 51, kanatG: 30, kayitG: 51, bindirme: 6, kanatCam: -18, sabitCam: -18, citaG: 24, esikH: 25, kapiAltBosluk: 5, kasaD: 65 },
      kaynak: 'https://www.zahit.com.tr/images/user/urun-kataloglari/w65-yalitimli-pencere-ve-kapi-sistemi-katalog.pdf',
      sayfa: 'Kesim-Montaj Çizimleri s.513–515, Sistem Detayları s.472–474',
      formul: ['LK = LKA + 12 (kanat = kasa ara ölçü + 12)', 'HK = HKA + 12', 'Çift açılım: LK = LKA/2 + 3', 'D (çıta yatay) = A + 48, C (çıta düşey) = B', 'CA (cam) = A + 30, CB = B + 30', 'Adaptör = HKA − 64 (çift kanat kapıda HKA2 − 62)', 'Kapı eşiksiz: HK1 = HKA1 + 1 (yerden 5 mm), eşikli: HK2 = HKA1 − 24 (eşik 25 mm)', 'Kesitten: kasa W65+15.101 görünür 51, kanat W65+15.302 görünür 42 (6 mm boşluk), çıta LS55434 24 mm, orta kayıt W65+15.201 75 (çıta dahil)'],
      not: 'Programın ölçü tanımına çevrildi: A = kanat çıta ucu ara ölçüsü, program "kanat iç" = çıta oturma yüzü = A + 48. Bu yüzden cam düşümü −18 ve çıta yüksekliği 24 olarak girildi. Sağlama: 1600 mm tek kanatta kanat 1510, cam 1432 mm çıkar (katalog formülüyle aynı). Kayıt kertme payı katalogda yok.'
    }
  };
  var Z = 'https://www.zahit.com.tr/images/user/urun-kataloglari/';
  F['zahit-w75-yal-t-ml-pencere-ve-kap'] = {
    p: { kasaG: 51, kanatG: 30, bindirme: 6, kanatCam: -18, sabitCam: -18, citaG: 24, esikH: 25, kapiAltBosluk: 5, kasaD: 75 },
    kaynak: Z + 'w75-yalitimli-pencere-ve-kapi-sistemi-katalog.pdf', sayfa: 'Kesim-Montaj Çizimleri PDF s.112–114, Sistem Detayları PDF s.66–67',
    formul: F['zahit-w65-yal-t-ml-pencere-ve-kap'].formul.slice(0, 7).concat(['Kesitten: kasa W75+15.101 görünür 51, kanat W75+15.302 görünür 42 (6 mm boşluk), çıta LS55434 24 mm, kasa derinliği 75']),
    not: 'Formüller W65+ ile birebir aynı. Kayıt görünür genişliği ve kertme payı bu sayfalarda yok.'
  };
  F['zahit-w55-yal-t-ml-pencere-ve-kap'] = {
    p: { kasaG: 71, kanatG: 40, bindirme: 6, kanatCam: -18, sabitCam: -18, citaG: 24, esikH: 25, kapiAltBosluk: 5, kasaD: 55 },
    kaynak: Z + 'w55-yalitimli-pencere-ve-kapi-sistemi-katalog.pdf', sayfa: 'Kesim-Montaj Çizimleri PDF s.89–90, Sistem Detayları PDF s.55–57',
    formul: F['zahit-w65-yal-t-ml-pencere-ve-kap'].formul.slice(0, 7).concat(['Kesitten: kasa W55+15.103 görünür 71, kanat W55+15.303 görünür 52 (6 mm boşluk), çıta LS55432 24 mm']),
    not: 'Formüller W65+ ile aynı; kasa ve kanat profili daha geniş (71 / 52). Sürme birleşiminde W55+15.101 (51) kasa da var. Kayıt görünür genişliği ve kertme payı bu sayfalarda yok.'
  };
  var ATF = ['LK = LKA + 12, HK = HKA + 12', 'Çift açılım: LK = LKA/2 + 3', 'D (çıta yatay) = A + 40, C (çıta düşey) = B', 'CA (cam) = A + 30, CB = B + 30'];
  var ATN = 'Programın ölçü tanımına çevrildi: çıta 20 mm, program "kanat iç" = A + 40, cam düşümü −10. Kapı, kayıt ve kertme değerleri bu sayfalardan alınmadı.';
  F['zahit-at5500-yal-t-ml-kap-pencere'] = { p: { kasaG: 62.5, kanatG: 72, bindirme: 6, kanatCam: -10, sabitCam: -10, citaG: 20 }, kaynak: Z + 'at5500-yatilimli-kapi-pencere-sistemi-katalog.pdf', sayfa: 'Kesim-Montaj Çizimleri PDF s.51, Sistem Detayları PDF s.44', formul: ATF.concat(['Kesitten: kasa 5513 görünür 62,5, boşluk 6,7, kanat 5541 79,3 (çıta 5597 20 mm dahil)']), not: ATN };
  F['zahit-at6500-yal-t-ml-kap-pencere'] = { p: { kasaG: 63.9, kanatG: 40.9, bindirme: 6, kanatCam: -10, sabitCam: -10, citaG: 20, kasaD: 65 }, kaynak: Z + 'at6500-yalitimli-kapi-pencere-sistemi-katalog.pdf', sayfa: 'Kesim-Montaj Çizimleri PDF s.42, Sistem Detayları PDF s.35–36', formul: ATF.concat(['Kesitten: kasa 6519 görünür 63,9, boşluk 5, kanat 6518 49,9 (çıta 6507 20 mm dahil)']), not: ATN };
  F['zahit-aw5500-yal-t-ms-z-kap-pencere'] = { p: { kasaG: 62.5, kanatG: 75.2, bindirme: 6, kanatCam: -10, sabitCam: -10, citaG: 20 }, kaynak: Z + 'aw5500-yalitmsiz-kapi-pencere-sistemi-katalog.pdf', sayfa: 'Kesim-Montaj Çizimleri PDF s.46, Sistem Detayları PDF s.35, 38', formul: ATF.concat(['Kesitten: kanat 5611 görünür 82,5 (çıta 5597 20 dahil), boşluk 6,7; kasa 5613 görünür 62,5 (kapı kesitinden okundu, pencere kasasını teyit et)']), not: ATN };
  F['zahit-w55-pencere-ve-kap'] = { p: { kasaG: 51, kanatG: 30, bindirme: 6, kanatCam: -18, sabitCam: -18, citaG: 24, kasaD: 55 }, kaynak: Z + 'w55-pencere-ve-kapi-sistemi-katalog.pdf', sayfa: 'Kesim-Montaj Çizimleri PDF s.53, Sistem Detayları PDF s.36–38', formul: F['zahit-w65-yal-t-ml-pencere-ve-kap'].formul.slice(0, 5).concat(['Kesitten: kasa W55.15.101 görünür 51, kanat W55.15.302 görünür 42 (6 mm boşluk), çıta LS55432 24 mm']), not: 'Formüller W65+ ile aynı. Kayıt, kapı ve kertme değerleri bu sayfalardan alınmadı.' };
  AP.SERILER.forEach(function (s) {
    var f = F[s.id]; if (!f) return;
    s.p = Object.assign({}, s.p || {}, f.p); s.guven = 'katalog';
    s.dogrulama = s.dogrulama || { tarih: '22.12.2026', alanlar: [], info: {}, prof: [], kaynaklar: {}, bulunamadi: [], not: '' };
    Object.keys(f.p).forEach(function (k) { if (s.dogrulama.alanlar.indexOf(k) < 0) s.dogrulama.alanlar.push(k); s.dogrulama.kaynaklar[k] = f.kaynak + ' (' + f.sayfa + ')'; });
    s.dogrulama.bulunamadi = (s.dogrulama.bulunamadi || []).filter(function (k) { return !(k in f.p); });
    s.dogrulama.kesim = f;
  });
  var eski = AP.libExtra;
  AP.libExtra = function (s) {
    var h = eski ? eski(s) : '', k = s && s.dogrulama && s.dogrulama.kesim; if (!k) return h;
    return h + '<div class="info mt" style="border-color:#2f8f4e"><b style="color:#2f8f4e">Katalogdaki kesim formülleri</b> (' + AP.esc(k.sayfa) + ')<ul style="margin:4px 0 0;padding-left:18px">' + k.formul.map(function (x) { return '<li>' + AP.esc(x) + '</li>'; }).join('') + '</ul><p style="margin:6px 0 0;font-size:12px">' + AP.esc(k.not) + '</p></div>';
  };
})(window.AP);

// ================= RENKLER: kompozit, cephe, cam tonu, 2D çizimlerde renk =================
(function (AP) {
  AP.KOMPOZIT_RENK = [
    { g: 'Kompozit metalik', ad: 'Kompozit metalik gümüş', hex: '#b9bcbf' }, { g: 'Kompozit metalik', ad: 'Kompozit antrasit metalik', hex: '#46494c' },
    { g: 'Kompozit metalik', ad: 'Kompozit şampanya metalik', hex: '#c8b58e' }, { g: 'Kompozit metalik', ad: 'Kompozit bronz metalik', hex: '#7a5f43' },
    { g: 'Kompozit metalik', ad: 'Kompozit bakır metalik', hex: '#a8643b' }, { g: 'Kompozit metalik', ad: 'Kompozit altın metalik', hex: '#c9a54b' },
    { g: 'Kompozit özel', ad: 'Kompozit ayna gümüş', hex: '#d8dadc' }, { g: 'Kompozit özel', ad: 'Kompozit fırçalanmış inox', hex: '#a7aaad' },
    { g: 'Kompozit özel', ad: 'Kompozit corten (pas) desen', hex: '#8b4a26' }, { g: 'Kompozit özel', ad: 'Kompozit mermer desen', hex: '#e4e1da' },
    { g: 'Kompozit özel', ad: 'Kompozit taş desen', hex: '#8f8a80' }, { g: 'Kompozit özel', ad: 'Kompozit ahşap desen meşe', hex: '#9a6a3a' },
    { g: 'Kompozit özel', ad: 'Kompozit ahşap desen ceviz', hex: '#5b3b24' }, { g: 'Kompozit özel', ad: 'Kompozit beton desen', hex: '#9b9b96' }
  ];
  AP.CAM_RENK = [
    { ad: 'Şeffaf', hex: '#bfe1f2', k: /şeffaf|düz|low-e/i }, { ad: 'Füme', hex: '#5c6266', k: /füme/i },
    { ad: 'Reflekte mavi', hex: '#4f7fa6', k: /reflekte/i }, { ad: 'Reflekte gümüş', hex: '#a9b4bb', k: /gümüş/i },
    { ad: 'Bronz', hex: '#8a6b4c', k: /bronz/i }, { ad: 'Yeşil', hex: '#6f9a86', k: /yeşil/i }, { ad: 'Buzlu', hex: '#e6eef1', k: /buzlu/i }
  ];
  var eskiHex = AP.renkHex;
  AP.renkHex = function (r) {
    var s = String(r || '').trim().toLowerCase(); if (!s) return null;
    var k = AP.KOMPOZIT_RENK.find(function (x) { return x.ad.toLowerCase() === s; }); if (k) return k.hex;
    return eskiHex(r);
  };
  AP.camHex = function (cam) {
    var s = String(cam || ''); if (!s) return null;
    var ozel = AP.CAM_RENK.slice(1).find(function (x) { return x.k.test(s); });
    return ozel ? ozel.hex : null;
  };

  function dl(id, list) { var d = document.createElement('datalist'); d.id = id; list.forEach(function (x) { var o = document.createElement('option'); o.value = x.ad; o.label = x.g || ''; d.appendChild(o); }); document.body.appendChild(d); }
  dl('kmpRenkListe', AP.KOMPOZIT_RENK.concat(AP.RENKLER));

  // cam tipi listesine renkli camlar
  AP.CAM_EK = [];
  ['Füme', 'Reflekte mavi', 'Reflekte gümüş', 'Bronz', 'Yeşil'].forEach(function (t) {
    [['4', '16', '4'], ['6', '16', '6']].forEach(function (c) { AP.CAM_EK.push({ ad: c[0] + ' ' + t.toLowerCase() + '+' + c[1] + '+' + c[2], t: +c[0] + +c[2] }); });
  });

  function addField(afterId, html) { var ref = document.getElementById(afterId); if (!ref) return; var row = ref.closest('.row2,.row3,label'); row.insertAdjacentHTML('afterend', html); }
  addField('k_marka', '<label class="mt">Levha rengi / deseni<input id="k_renk" list="kmpRenkListe" placeholder="Seç ya da yaz: RAL 7016, metalik gümüş…"></label>');
  addField('c_cam', '<div class="row2 mt"><label>Profil rengi<input id="c_renk" list="renkListe" placeholder="RAL 7016"></label><label>Kapak rengi<input id="c_kapakRenk" list="renkListe" placeholder="Boş = profil rengi"></label></div>');

  function st() { return AP.state ? AP.state() : null; }
  function bind(id, obj, key) {
    var el = document.getElementById(id); if (!el) return;
    el.addEventListener('change', function () { var o = obj(); if (!o) return; o[key] = el.value; AP.persist && AP.persist(); AP.renderAll && AP.renderAll(); boya(); });
  }
  bind('k_renk', function () { return st() && st().kmp; }, 'renk');
  bind('c_renk', function () { return st() && st().gc; }, 'renk');
  bind('c_kapakRenk', function () { return st() && st().gc; }, 'kapakRenk');

  // 2D çizimlerde profil ve cam rengi
  var css = document.createElement('style');
  css.textContent = '.prf svg .kasa,.prf svg .kanat,.prf svg .kayit,.prf svg .dikme{fill:var(--prf)}.prf svg .kanat{filter:brightness(1.1)}.gls svg .cam,.gls svg .bosluk{fill:var(--gls)}' +
    '#kDraw.prf svg .panel:not(.kes):not(.olc){fill:var(--prf)}';
  document.head.appendChild(css);
  function setVar(el, k, v) { if (!el) return; var c = k.slice(2); if (v) { el.style.setProperty(k, v); el.classList.add(c); } else { el.style.removeProperty(k); el.classList.remove(c); } }
  function boya() {
    var S = st(); if (!S) return; var p = AP.curPoz && AP.curPoz();
    setVar(document.getElementById('dDraw'), '--prf', p && AP.renkHex(p.renk)); setVar(document.getElementById('dDraw'), '--gls', p && AP.camHex(p.cam));
    setVar(document.getElementById('kDraw'), '--prf', S.kmp && AP.renkHex(S.kmp.renk));
    setVar(document.getElementById('cDraw'), '--prf', S.gc && AP.renkHex(S.gc.renk)); setVar(document.getElementById('cDraw'), '--gls', S.gc && AP.camHex(S.gc.cam));
    var kr = document.getElementById('k_renk'); if (kr && document.activeElement !== kr) kr.value = (S.kmp && S.kmp.renk) || '';
    var cr = document.getElementById('c_renk'); if (cr && document.activeElement !== cr) cr.value = (S.gc && S.gc.renk) || '';
    var ck = document.getElementById('c_kapakRenk'); if (ck && document.activeElement !== ck) ck.value = (S.gc && S.gc.kapakRenk) || '';
  }
  AP.boya = boya;
  ['dDraw', 'kDraw', 'cDraw'].forEach(function (id) { var el = document.getElementById(id); if (el) new MutationObserver(boya).observe(el, { childList: true }); });
  document.addEventListener('change', function (e) { if (e.target && /^(d_renk|d_cam|c_cam)$/.test(e.target.id)) setTimeout(boya, 0); });
})(window.AP);
