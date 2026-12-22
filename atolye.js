// Atölye ve teklif: usta modu (kesim sırası), QR'lı profil etiketleri, müşteri teklifi, revizyon ve kesime gönderme kilidi
(function (AP) {
  var $ = AP.$, esc = AP.esc, r1 = AP.r1, mmf = AP.mmf, tl = AP.tl;
  var S = function () { return AP.state(); };
  var view = $('v-atl'); if (!view) return;

  function liste() { return S().pozlar.map(function (p) { return { p: p, res: AP.calcPozUI(p) }; }); }
  function ozet(p) { return [p.W + '×' + p.H, (+p.adet || 1) + ' adet', p.renk || '', p.cam || ''].join('|'); }
  function teklifState() { var s = S(); s.teklif = s.teklif || { kar: 25, kdv: 20, gecerlilik: 15, odeme: '%50 peşin, %50 teslimde', termin: '30 iş günü', not: '', revs: [] }; return s.teklif; }
  function kilit() { return S().kilit || null; }
  function sonRev() { var t = teklifState(); return t.revs.length ? t.revs[t.revs.length - 1] : null; }

  // ---- hesaplar ----
  function pozFiyat(p, res, kar) {
    var A = AP.aggregate([{ p: p, res: res }]), m = AP.maliyetTop(A);
    var tutar = m.top * (1 + (+kar || 0) / 100);
    return { maliyet: m.top, tutar: tutar, birim: tutar / (+p.adet || 1), m2: A.m2, eksik: A.eksik.length };
  }
  function snapshot() {
    var t = teklifState(), L = liste(), toplam = 0;
    var pozlar = L.map(function (x) { var f = pozFiyat(x.p, x.res, t.kar); toplam += f.tutar; return { id: x.p.id, poz: x.p.poz, ad: x.p.ad, W: +x.p.W, H: +x.p.H, adet: +x.p.adet || 1, renk: x.p.renk || '', cam: x.p.cam || '', seri: x.res.seri.marka + ' ' + x.res.seri.seri, tutar: Math.round(f.tutar) }; });
    return { pozlar: pozlar, toplam: Math.round(toplam) };
  }
  function fark(a, b) { // a: önceki, b: şimdiki
    var out = [], ia = {}; (a ? a.pozlar : []).forEach(function (p) { ia[p.id] = p; });
    b.pozlar.forEach(function (p) {
      var o = ia[p.id]; if (!o) { out.push([p.poz, 'Yeni poz', '', p.W + '×' + p.H + ' · ' + p.adet + ' adet', p.tutar]); return; }
      [['Ölçü', o.W + '×' + o.H, p.W + '×' + p.H], ['Adet', o.adet, p.adet], ['Seri', o.seri, p.seri], ['Renk', o.renk, p.renk], ['Cam', o.cam, p.cam]].forEach(function (k) { if (String(k[1]) !== String(k[2])) out.push([p.poz, k[0], k[1], k[2], null]); });
      if (o.tutar !== p.tutar) out.push([p.poz, 'Fiyat', tl(o.tutar), tl(p.tutar), p.tutar - o.tutar]);
      delete ia[p.id];
    });
    Object.values(ia).forEach(function (o) { out.push([o.poz, 'Silindi', o.W + '×' + o.H, '', -o.tutar]); });
    return out;
  }

  // ---- ekran ----
  function render() {
    var t = teklifState(), k = kilit(), snap = snapshot(), r = sonRev(), fk = r ? fark(r, snap) : [];
    var h = '<div class="grid"><aside>';
    h += '<div class="card"><h3>Kesime gönder</h3>' + (k ? '<div class="notes" style="border-color:#2f8f4e;background:transparent"><b>Kilitli: ' + esc(k.rev) + '</b> · ' + esc(k.tarih) + '<br>Usta bu revizyonla kesiyor. Ölçü değişirse yeni revizyon aç.</div>' + (k.ozet !== JSON.stringify(snap.pozlar.map(function (p) { return [p.id, p.W, p.H, p.adet, p.seri, p.cam]; })) ? '<div class="notes"><b>Dikkat:</b> Kilitten sonra ölçü/adet/seri/cam değişti. Atölyedeki liste eski kaldı.</div>' : '') + '<button class="btn" id="aKilitAc">Kilidi kaldır</button>' : '<p style="font-size:13px;color:var(--mute);margin:0 0 8px">Kesim listesini revizyon numarasıyla kilitler. Sonradan ölçü değişirse program uyarır.</p><button class="btn pri" id="aKilit">Kesime gönder ve kilitle</button>') + '</div>';
    h += '<div class="card"><h3>Usta modu</h3><p style="font-size:13px;color:var(--mute);margin:0 0 8px">Büyük yazı, boy boy kesim sırası, kesildi işareti. Atölye ekranında ya da tablette aç.</p><button class="btn dk" id="aUsta">Usta modunu aç</button></div>';
    h += '<div class="card"><h3>Profil etiketleri</h3><p style="font-size:13px;color:var(--mute);margin:0 0 8px">Her kesilen parça için QR kodlu etiket: proje, poz, profil, boy, açı, renk. A4 sayfada 3×7 etiket.</p><button class="btn" id="aEtiket">Etiket PDF</button></div>';
    h += '</aside><main>';
    h += '<div class="card"><h3>Müşteri teklifi</h3><div class="row3"><label>Müşteri<input id="t_musteri" value="' + esc(t.musteri || S().ad || '') + '"></label><label>Kâr marjı %<input id="t_kar" type="number" value="' + esc(t.kar) + '"></label><label>KDV %<input id="t_kdv" type="number" value="' + esc(t.kdv) + '"></label></div>' +
      '<div class="row3 mt"><label>Geçerlilik (gün)<input id="t_gecerlilik" type="number" value="' + esc(t.gecerlilik) + '"></label><label>Ödeme<input id="t_odeme" value="' + esc(t.odeme) + '"></label><label>Termin<input id="t_termin" value="' + esc(t.termin) + '"></label></div>' +
      '<label class="mt">Not (teklifin altına)<input id="t_not" value="' + esc(t.not) + '" placeholder="Montaj dahildir, iskele hariçtir…"></label>';
    var kdvT = snap.toplam * (+t.kdv || 0) / 100;
    h += '<div class="kpis mt"><div class="kpi"><span>Poz</span><b>' + snap.pozlar.length + '</b></div><div class="kpi k"><span>Ara toplam</span><b>' + tl(snap.toplam) + '</b></div><div class="kpi"><span>KDV</span><b>' + tl(kdvT) + '</b></div><div class="kpi k"><span>Genel toplam</span><b>' + tl(snap.toplam + kdvT) + '</b></div></div>';
    if (!snap.toplam) h += '<div class="info">Fiyat çıkması için <a href="#" data-go="set">Fiyat ve ayarlar</a> sekmesinde profil ₺/kg, cam ve işçilik fiyatlarını gir.</div>';
    h += '<div class="presets mt"><button class="btn pri" id="tRev">Revizyon kaydet (REV-' + String(t.revs.length + 1).padStart(2, '0') + ')</button><button class="btn dk" id="tPdf">Teklif PDF</button></div></div>';
    h += '<div class="card"><h3>Revizyonlar ve fark tablosu</h3>' + (t.revs.length ? '<div class="scroll"><table><thead><tr><th>Rev</th><th>Tarih</th><th class="n">Toplam</th></tr></thead><tbody>' + t.revs.map(function (v) { return '<tr><td><b>' + esc(v.rev) + '</b></td><td>' + esc(v.tarih) + '</td><td class="n">' + tl(v.toplam) + '</td></tr>'; }).join('') + '</tbody></table></div>' : '<p style="font-size:13px;color:var(--mute)">Henüz revizyon yok. Müşteriye ilk teklifi gönderirken REV-01 kaydet.</p>');
    if (r) h += '<h3 class="mt">' + esc(r.rev) + ' ile şimdiki hali arasındaki farklar</h3>' + (fk.length ? '<div class="scroll"><table><thead><tr><th>Poz</th><th>Değişen</th><th>Önce</th><th>Şimdi</th><th class="n">Fiyat farkı</th></tr></thead><tbody>' + fk.map(function (f) { return '<tr><td>' + esc(f[0]) + '</td><td>' + esc(f[1]) + '</td><td>' + esc(f[2]) + '</td><td>' + esc(f[3]) + '</td><td class="n">' + (f[4] != null ? (f[4] > 0 ? '+' : '') + tl(f[4]) : '') + '</td></tr>'; }).join('') + '</tbody></table></div>' : '<p style="font-size:13px;color:#2f8f4e">Fark yok.</p>');
    h += '</div></main></div>';
    view.innerHTML = h;
    bindForm();
  }
  function bindForm() {
    var t = teklifState();
    ['musteri', 'kar', 'kdv', 'gecerlilik', 'odeme', 'termin', 'not'].forEach(function (k) {
      var el = $('t_' + k); if (el) el.addEventListener('change', function () { t[k] = el.type === 'number' ? AP.num(el.value) : el.value; AP.persist(); render(); });
    });
    var b;
    if ((b = $('aKilit'))) b.onclick = function () { var snap = snapshot(), t2 = teklifState(); S().kilit = { rev: t2.revs.length ? t2.revs[t2.revs.length - 1].rev : 'REV-00', tarih: new Date().toLocaleString('tr-TR'), ozet: JSON.stringify(snap.pozlar.map(function (p) { return [p.id, p.W, p.H, p.adet, p.seri, p.cam]; })) }; AP.persist(); render(); AP.toast('Kesime gönderildi, liste kilitlendi'); };
    if ((b = $('aKilitAc'))) b.onclick = function () { S().kilit = null; AP.persist(); render(); };
    if ((b = $('aUsta'))) b.onclick = usta;
    if ((b = $('aEtiket'))) b.onclick = etiketPdf;
    if ((b = $('tRev'))) b.onclick = function () { var t2 = teklifState(), s = snapshot(); s.rev = 'REV-' + String(t2.revs.length + 1).padStart(2, '0'); s.tarih = new Date().toLocaleDateString('tr-TR'); t2.revs.push(s); AP.persist(); render(); AP.toast(s.rev + ' kaydedildi'); };
    if ((b = $('tPdf'))) b.onclick = teklifPdf;
  }

  // ---- usta modu ----
  function usta() {
    var A = AP.aggregate(liste()), s = S(); s.kesildi = s.kesildi || {};
    var k = kilit(), ov = document.createElement('div');
    ov.id = 'ustaMod';
    ov.style.cssText = 'position:fixed;inset:0;z-index:30;background:var(--bg);overflow:auto;padding:14px;font-size:20px';
    var h = '<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:12px"><b style="font-size:26px;font-family:Inter Tight">' + esc(s.ad || 'Proje') + '</b><span class="badge" style="font-size:15px">' + esc(k ? k.rev + ' · kilitli' : 'kilitsiz') + '</span><span style="flex:1"></span><button class="btn" id="uSifirla" style="font-size:16px">İşaretleri sıfırla</button><button class="btn pri" id="uKapat" style="font-size:18px;min-height:48px">Kapat</button></div>';
    if (!k) h += '<div class="notes" style="font-size:16px">Bu liste kesime gönderilmedi (kilitsiz). Kesmeden önce teknik ofisle teyit et.</div>';
    if (A.eksik.length) h += '<div class="notes" style="font-size:16px;border-width:2px"><b>TASLAK:</b> Bazı kesim değerleri katalogdan girilmedi. Ölçüleri kontrol etmeden kesme.</div>';
    A.opt.forEach(function (g) {
      h += '<div class="card" style="margin-bottom:14px"><h3 style="font-size:24px">' + esc(g.profil) + ' <span style="font-weight:500;color:var(--mute);font-size:18px">' + esc(g.ad || '') + ' · ' + g.boy + ' boy</span></h3>';
      g.bars.forEach(function (bar, bi) {
        h += '<div style="margin:10px 0 4px;font-size:17px;color:var(--mute)">Boy ' + (bi + 1) + ' / ' + g.boy + ' — artık ' + Math.round(bar.free) + ' mm</div>';
        bar.items.forEach(function (it, ii) {
          var key = g.profil + '|' + bi + '|' + ii, ok = !!s.kesildi[key];
          h += '<label style="display:flex;align-items:center;gap:14px;padding:10px 12px;border:1px solid var(--line);border-radius:8px;margin-bottom:6px;background:' + (ok ? 'light-dark(#e6f4ea,#1d3325)' : 'var(--pn2)') + ';color:var(--ink);font-size:22px"><input type="checkbox" data-k="' + esc(key) + '"' + (ok ? ' checked' : '') + ' style="width:30px;height:30px;min-height:0"><b style="min-width:120px;font-size:30px;font-variant-numeric:tabular-nums">' + mmf(it.len) + '</b><span style="min-width:110px">' + esc(it.aci || '') + '</span><span style="font-size:18px;color:var(--mute)">' + esc(it.label || '') + '</span></label>';
        });
      });
      h += '</div>';
    });
    ov.innerHTML = h; document.body.appendChild(ov);
    ov.addEventListener('change', function (e) { var kk = e.target.dataset && e.target.dataset.k; if (!kk) return; s.kesildi[kk] = e.target.checked; AP.persist(); e.target.closest('label').style.background = e.target.checked ? 'light-dark(#e6f4ea,#1d3325)' : 'var(--pn2)'; });
    $('uKapat').onclick = function () { ov.remove(); };
    $('uSifirla').onclick = function () { s.kesildi = {}; AP.persist(); ov.remove(); usta(); };
  }

  // ---- QR ----
  function qrYukle() {
    if (window.qrcode) return Promise.resolve();
    return new Promise(function (ok, no) { var sc = document.createElement('script'); sc.src = 'qrcode.min.js'; sc.onload = ok; sc.onerror = no; document.head.appendChild(sc); });
  }
  function qrSvg(text) { var q = window.qrcode(0, 'M'); q.addData(AP.ascii(text)); q.make(); return q.createSvgTag({ cellSize: 2, margin: 0, scalable: true }); }

  async function etiketPdf() {
    try { await qrYukle(); } catch (e) { AP.toast('QR kitaplığı yüklenemedi'); return; }
    var s = S(), L = liste(), parcalar = [];
    L.forEach(function (x) {
      x.res.cuts.forEach(function (c) {
        for (var i = 0; i < c.adet; i++) parcalar.push({ proje: s.ad || 'Proje', poz: x.p.poz, profil: c.profil, ad: c.ad, boy: Math.round(c.len * 10) / 10, aci: c.aci, konum: c.konum, renk: x.p.renk || '', seri: x.res.seri.kisa || x.res.seri.seri });
      });
    });
    if (!parcalar.length) { AP.toast('Etiketlenecek parça yok'); return; }
    var rev = kilit() ? kilit().rev : 'kilitsiz', h = '';
    for (var i = 0; i < parcalar.length; i += 3) {
      h += '<div class="fyb" style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">' + parcalar.slice(i, i + 3).map(function (p, j) {
        var txt = ['ALUPRO', p.proje, p.poz, p.profil, p.boy, p.aci, p.renk, rev, (i + j + 1)].join('|');
        return '<div style="border:1px dashed #999;border-radius:4px;padding:6px 8px;display:flex;gap:8px;align-items:center;height:118px;font:12px Inter,sans-serif;color:#111"><div style="width:84px;height:84px;flex:none">' + qrSvg(txt) + '</div><div style="min-width:0"><div style="font-size:22px;font-weight:700">' + p.boy + ' mm</div><div><b>' + esc(p.profil) + '</b> · ' + esc(p.aci) + '</div><div>' + esc(p.poz) + ' · ' + esc(p.ad) + '</div><div style="color:#555">' + esc(p.renk || '-') + ' · ' + esc(p.seri) + '</div><div style="color:#777;font-size:10px">' + esc(p.proje) + ' · ' + esc(rev) + ' · #' + (i + j + 1) + '</div></div></div>';
      }).join('') + '</div>';
    }
    await AP.pdfFrom(h, AP.fname('pdf', 'etiket_'));
  }

  // ---- teklif PDF ----
  function teklifPdf() {
    var s = S(), t = teklifState(), L = liste(), r = sonRev(), toplam = 0;
    var logo = document.querySelector('.logo img'), logoSrc = logo ? logo.src : '';
    var tarih = new Date(), gec = new Date(tarih.getTime() + (+t.gecerlilik || 15) * 864e5);
    var h = '<div class="fyb" style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:3px solid #e8251a;padding-bottom:10px"><div style="display:flex;gap:12px;align-items:center">' + (logoSrc ? '<img src="' + logoSrc + '" style="height:54px">' : '') + '<div><div style="font-size:24px;font-weight:700">' + esc(s.set.firma || 'Buray Mühendislik') + '</div><div style="color:#555">Alüminyum doğrama · kompozit kaplama · giydirme cephe</div></div></div><div style="text-align:right"><div style="font-size:20px;font-weight:700">FİYAT TEKLİFİ</div><div>' + esc(r ? r.rev : 'Taslak') + ' · ' + tarih.toLocaleDateString('tr-TR') + '</div><div style="color:#555">Geçerlilik: ' + gec.toLocaleDateString('tr-TR') + '</div></div></div>';
    h += '<div class="fyb" style="padding:6px 0"><b>Sayın ' + esc(t.musteri || s.ad || '') + ',</b><br>Talep ettiğiniz alüminyum doğrama işleri için fiyat teklifimiz aşağıdadır.</div>';
    L.forEach(function (x) {
      var p = x.p, f = pozFiyat(p, x.res, t.kar); toplam += f.tutar;
      h += '<div class="fyb" style="display:grid;grid-template-columns:240px 1fr;gap:14px;border:1px solid #ddd;border-radius:6px;padding:10px;align-items:center"><div style="max-height:240px;overflow:hidden">' + AP.drawPoz(x.res, p) + '</div><div><div style="font-size:17px;font-weight:700">' + esc(p.poz) + ' — ' + esc(p.ad || 'Doğrama') + '</div><table style="margin-top:6px"><tbody>' +
        [['Sistem', x.res.seri.marka + ' ' + x.res.seri.seri], ['Ölçü', p.W + ' × ' + p.H + ' mm'], ['Adet', (+p.adet || 1)], ['Renk', p.renk || '-'], ['Cam', p.cam || '-'], ['Detay', AP.malzemeOzet ? AP.malzemeOzet(p) : '']].map(function (row) { return '<tr><td style="color:#555;width:90px">' + row[0] + '</td><td>' + esc(row[1]) + '</td></tr>'; }).join('') +
        '</tbody></table><div style="text-align:right;margin-top:6px;font-size:15px">Birim ' + tl(f.birim) + ' · <b>Toplam ' + tl(f.tutar) + '</b></div></div></div>';
    });
    var kdvT = toplam * (+t.kdv || 0) / 100;
    h += '<div class="fyb"><table style="width:60%;margin-left:40%;font-size:15px"><tbody><tr><td>Ara toplam</td><td class="n">' + tl(toplam) + '</td></tr><tr><td>KDV %' + esc(t.kdv) + '</td><td class="n">' + tl(kdvT) + '</td></tr><tr><td><b>Genel toplam</b></td><td class="n"><b style="font-size:18px">' + tl(toplam + kdvT) + '</b></td></tr></tbody></table></div>';
    h += '<div class="fyb" style="font-size:13px;color:#333"><b>Ödeme:</b> ' + esc(t.odeme) + ' · <b>Termin:</b> ' + esc(t.termin) + '<br>' + (t.not ? esc(t.not) + '<br>' : '') + 'Ölçüler yerinde alınacak kesin ölçüye göre revize edilebilir. Fiyatlar teklif tarihindeki profil ve cam fiyatlarına göredir.</div>';
    if (r && r !== t.revs[0]) { var fk = fark(t.revs[t.revs.length - 2], r); if (fk.length) h += '<div class="fyb"><h3>Önceki revizyona göre değişenler</h3><table><tbody>' + fk.map(function (f) { return '<tr><td>' + esc(f[0]) + '</td><td>' + esc(f[1]) + '</td><td>' + esc(f[2]) + ' → ' + esc(f[3]) + '</td></tr>'; }).join('') + '</tbody></table></div>'; }
    AP.pdfFrom(h, AP.fname('pdf', 'teklif_' + (r ? r.rev + '_' : '')));
  }

  document.getElementById('tabs').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b && b.dataset.v === 'atl') render(); });
  if (S().tab === 'atl') render();
  AP.renderAtolye = render;
})(window.AP);
