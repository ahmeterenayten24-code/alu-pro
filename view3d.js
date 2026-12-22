// three.js ile 3D görünümler (mm → m)
(function (AP) {
  const S = 0.001, views = {};
  function get(id) {
    if (views[id]) return views[id];
    const el = document.getElementById(id);
    if (!window.THREE || !el) return null;
    const T = window.THREE;
    const renderer = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    el.prepend(renderer.domElement);
    const scene = new T.Scene();
    const cam = new T.PerspectiveCamera(35, 1, 0.01, 500);
    scene.add(new T.HemisphereLight(0xffffff, 0x8a9096, 0.9));
    const sun = new T.DirectionalLight(0xffffff, 0.9); sun.position.set(-3, 5, 6); scene.add(sun);
    const ctr = T.OrbitControls ? new T.OrbitControls(cam, renderer.domElement) : null;
    const group = new T.Group(); scene.add(group);
    const v = { el, T, renderer, scene, cam, ctr, group, dirty: true };
    const render = () => { const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; if (renderer.domElement.width !== Math.floor(w * renderer.getPixelRatio())) { renderer.setSize(w, h, false); renderer.domElement.style.width = w + 'px'; renderer.domElement.style.height = h + 'px'; cam.aspect = w / h; cam.updateProjectionMatrix(); } renderer.render(scene, cam); };
    v.render = render;
    if (ctr) { ctr.enableDamping = true; ctr.addEventListener('change', render); }
    const loop = () => { if (el.offsetParent && ctr) ctr.update(); render(); v.raf = requestAnimationFrame(loop); };
    v.raf = requestAnimationFrame(loop);
    new ResizeObserver(render).observe(el);
    views[id] = v; return v;
  }
  const MAT = {};
  function mats(T) {
    if (MAT.alu) return MAT;
    MAT.alu = new T.MeshStandardMaterial({ color: 0x8f989f, metalness: 0.55, roughness: 0.38 });
    MAT.dark = new T.MeshStandardMaterial({ color: 0x3c4146, metalness: 0.5, roughness: 0.45 });
    MAT.glass = new T.MeshStandardMaterial({ color: 0x9fd3f0, transparent: true, opacity: 0.32, metalness: 0.1, roughness: 0.05, side: T.DoubleSide, depthWrite: false });
    MAT.wall = new T.MeshStandardMaterial({ color: 0xd8d4cc, roughness: 0.95 });
    MAT.panel = new T.MeshStandardMaterial({ color: 0xb8bec4, metalness: 0.45, roughness: 0.35 });
    MAT.panelCut = new T.MeshStandardMaterial({ color: 0xd99a94, metalness: 0.3, roughness: 0.4 });
    MAT.handle = new T.MeshStandardMaterial({ color: 0x1a1a1a, metalness: 0.6, roughness: 0.3 });
    return MAT;
  }
  function colorOf(hex, T) { try { return new T.Color(hex); } catch (e) { return null; } }
  // kutu: x,y alttan-soldan mm; z ön yüz ofseti
  function box(v, x, y, z, w, h, d, m) { const T = v.T; const g = new T.Mesh(new T.BoxGeometry(Math.max(w, 1) * S, Math.max(h, 1) * S, Math.max(d, 1) * S), m); g.position.set((x + w / 2) * S, (y + h / 2) * S, (z + d / 2) * S); v.group.add(g); return g; }
  function frame(v, x, y, w, h, g, z, d, m) { box(v, x, y, z, w, g, d, m); box(v, x, y + h - g, z, w, g, d, m); box(v, x, y + g, z, g, h - 2 * g, d, m); box(v, x + w - g, y + g, z, g, h - 2 * g, d, m); }
  function reset(v) { while (v.group.children.length) { const c = v.group.children.pop(); c.geometry?.dispose(); } }
  function fit(v, W, H, D = 200) {
    const T = v.T, cx = W / 2 * S, cy = H / 2 * S, r = Math.max(W, H) * S;
    const asp = (v.el.clientWidth || 1) / (v.el.clientHeight || 1); v.cam.aspect = asp; const tf = Math.tan((v.cam.fov * Math.PI) / 360);
    const dist = Math.max((H * S * 0.62) / tf, (W * S * 0.62) / (tf * asp)) * 1.1;
    v.cam.position.set(cx + dist * 0.35, cy + dist * 0.15, dist + D * S); v.cam.near = r / 200; v.cam.far = r * 20; v.cam.updateProjectionMatrix();
    if (v.ctr) { v.ctr.target.set(cx, cy, 0); v.ctr.update(); } else v.cam.lookAt(cx, cy, 0);
    v.render();
  }

  AP.v3Dograma = function (id, res, poz) {
    const v = get(id); if (!v) return false; reset(v); let M = mats(v.T);
    const alu = poz.renkHex ? new v.T.MeshStandardMaterial({ color: colorOf(poz.renkHex, v.T) || 0x8f989f, metalness: 0.5, roughness: 0.4 }) : M.alu;
    const W = res.W, H = res.H, Y = (y, h) => H - y - h; // çizim y'si yukarıdan
    if (poz.camHex) M = Object.assign({}, M, { glass: new v.T.MeshStandardMaterial({ color: colorOf(poz.camHex, v.T) || 0x9fd3f0, transparent: true, opacity: 0.45, metalness: 0.3, roughness: 0.05, side: v.T.DoubleSide, depthWrite: false }) });
    const kD = res.kasaD || 60, nD = res.kanatD || 70;
    frame(v, 0, 0, W, H, res.kasaG, 0, kD, alu);
    if (res.mode === 'surme') {
      res.kanatlar.forEach((k) => { const z = kD - nD * (k.ray + 1) - 2; frame(v, k.x, Y(k.y, k.h), k.w, k.h, res.kanatG, Math.max(2, z), Math.min(nD, kD / 2.2), alu); box(v, k.x + res.kanatG, Y(k.y, k.h) + res.kanatG, Math.max(2, z) + nD / 4, k.w - 2 * res.kanatG, k.h - 2 * res.kanatG, 4, M.glass); });
    } else {
      for (let i = 1; i < res.xb.length - 1; i++) box(v, res.xb[i] - res.kayitG / 2, res.kasaG, 0, res.kayitG, H - 2 * res.kasaG, kD, alu);
      res.cells.forEach((c) => {
        if (c.rj > 0) box(v, c.x, Y(c.y - res.kayitG, res.kayitG), 0, c.w, res.kayitG, kD, alu);
        if (c.kanat) {
          const b = (c.kanat.w - c.w) / 2, x = c.x - b, y = Y(c.y - b, c.kanat.h);
          frame(v, x, y, c.kanat.w, c.kanat.h, c.kanat.g, kD - nD + 10, nD, alu);
          box(v, x + c.kanat.g, y + c.kanat.g, kD - nD / 2, c.kanat.w - 2 * c.kanat.g, c.kanat.h - 2 * c.kanat.g, 4, M.glass);
          const hx = /Sol|solMent/.test(c.tip) ? x + c.kanat.w - c.kanat.g / 2 : c.tip === 'vasistas' ? x + c.kanat.w / 2 : x + c.kanat.g / 2;
          const hy = c.tip === 'vasistas' ? y + c.kanat.h - c.kanat.g / 2 : AP.TIPLER[c.tip]?.kapi ? y + 1050 : y + c.kanat.h / 2;
          box(v, hx - 10, hy - 70, kD + 10, 20, 140, 25, M.handle);
        } else box(v, c.x, Y(c.y, c.h), kD / 2, c.w, c.h, 4, M.glass);
      });
    }
    fit(v, W, H, kD); return true;
  };

  AP.v3Kompozit = function (id, res, k) {
    const v = get(id); if (!v) return false; reset(v); const M = mats(v.T);
    const pm = k.renkHex ? new v.T.MeshStandardMaterial({ color: colorOf(k.renkHex, v.T) || 0xb8bec4, metalness: 0.45, roughness: 0.35 }) : M.panel;
    box(v, -100, -100, -300, res.W + 200, res.H + 200, 200, M.wall);
    for (let i = 0; i < res.nDik; i++) box(v, Math.min(res.W - 40, i * res.dA) - 20, 0, -100, 40, res.H, 60, M.dark);
    const b = +k.bukum || 25;
    for (const p of res.panels) box(v, p.x, p.y, -40, p.w, p.h, b, p.durum === 'yerinde ölç' ? M.panelCut : pm);
    for (const o of k.bosluklar || []) box(v, +o.x, +o.y, -120, +o.w, +o.h, 6, M.glass);
    fit(v, res.W, res.H, 300); return true;
  };

  AP.v3Cephe = function (id, res, g) {
    const v = get(id); if (!v) return false; reset(v); let M = mats(v.T);
    const rh = g && AP.renkHex ? AP.renkHex(g.renk) : null, ch = g && AP.camHex ? AP.camHex(g.cam) : null;
    if (rh || ch) M = Object.assign({}, M, rh ? { alu: new v.T.MeshStandardMaterial({ color: colorOf(rh, v.T) || 0x8f989f, metalness: 0.5, roughness: 0.4 }), dark: new v.T.MeshStandardMaterial({ color: colorOf(g.kapakRenk && AP.renkHex(g.kapakRenk) || rh, v.T) || 0x3c4146, metalness: 0.5, roughness: 0.4 }) } : {}, ch ? { glass: new v.T.MeshStandardMaterial({ color: colorOf(ch, v.T), transparent: true, opacity: 0.5, metalness: 0.35, roughness: 0.05, side: v.T.DoubleSide, depthWrite: false }) } : {});
    const { W, H, dG, dD } = res;
    res.ax.forEach((x) => box(v, x - dG / 2, 0, -dD, dG, H, dD, M.alu));
    res.lv.forEach((y) => box(v, 0, y - dG / 2, -Math.min(dD, res.kD || dD), W, dG, Math.min(dD, res.kD || dD), M.alu));
    res.ax.forEach((x) => box(v, x - dG / 2, 0, 18, dG, H, 14, M.dark));
    res.lv.forEach((y) => box(v, 0, y - dG / 2, 18, W, dG, 14, M.dark));
    for (const g of res.glass) { const x0 = res.ax[g.i] + dG / 2, y0 = res.lv[g.j] + dG / 2; box(v, x0 - res.camB + 4, y0 - res.camB + 4, 2, res.ax[g.i + 1] - res.ax[g.i] - dG + 2 * res.camB - 8, res.lv[g.j + 1] - res.lv[g.j] - dG + 2 * res.camB - 8, 12, M.glass); }
    fit(v, W, H, dD); return true;
  };
  AP.v3Shot = (id) => views[id]?.renderer.domElement.toDataURL('image/jpeg', 0.85);
})(window.AP);
