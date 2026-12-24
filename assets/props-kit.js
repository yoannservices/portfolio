/* Objets de décor communs, à la place des pavés simples. Chargement comme building-kit.js : import (effet de bord) ou script classique,
   puis const P = PropsKit(THREE). Chaque fonction rend une BufferGeometry (indexée, position + normale + uv, comme BoxGeometry), aux cotes
   extérieures demandées : w le long de x, h en hauteur, d le long de z, posée au sol (y = 0) et centrée en x et z. P.mid(g) la recentre en y.
   P.soft(w, h, d) remplace new BoxGeometry(w, h, d) telle quelle : même centre, arêtes cassées. */
(function (root) {
  const cache = new Map();
  root.PropsKit = (T) => {
    if (cache.has(T)) return cache.get(T);
    const V = (x, y, z) => new T.Vector3(x, y, z);

    /* pavé aux arêtes cassées : 6 faces, 12 chanfreins, 8 coins (44 triangles), uv 0..1 sur chaque face */
    function soft(w, h, d, r) {
      const m = Math.min(w, h, d); r = Math.min(r ?? Math.min(0.03, m * 0.16), m * 0.45);
      if (!(r > 1e-4)) return new T.BoxGeometry(w, h, d);
      const H = [w / 2, h / 2, d / 2], P = [], N = [], U = [], I = [], s2 = Math.SQRT1_2, s3 = 1 / Math.sqrt(3);
      const poly = (pts, n, uv) => {
        const b = P.length / 3, a = V(...pts[0]), c = V(...pts[1]).sub(a).cross(V(...pts[2]).sub(a)), flip = c.x * n[0] + c.y * n[1] + c.z * n[2] < 0;
        pts.forEach((p, i) => { P.push(...p); N.push(...n); U.push(...(uv ? uv[i] : [0.5, 0.5])); });
        for (let i = 2; i < pts.length; i++) I.push(b, ...(flip ? [b + i, b + i - 1] : [b + i - 1, b + i]));
      };
      const at = (o) => [0, 1, 2].map((k) => o[k] || 0);
      const g = new T.BufferGeometry();
      for (let k = 0; k < 3; k++) for (const s of [1, -1]) { // faces, dans l'ordre et avec les uv de BoxGeometry
        const [u, v] = k === 0 ? [2, 1] : k === 1 ? [0, 2] : [0, 1], su = k === 0 ? -s : k === 1 ? 1 : s, sv = k === 1 ? -s : 1, start = I.length;
        poly([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => { const p = [0, 0, 0]; p[k] = s * H[k]; p[u] = a * su * (H[u] - r); p[v] = b * sv * (H[v] - r); return p; }), at({ [k]: s }),
          [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [0.5 + a * (0.5 - r / 2 / H[u]), 0.5 + b * (0.5 - r / 2 / H[v])]));
        g.addGroup(start, 6, k * 2 + (s < 0 ? 1 : 0));
      }
      const rest = I.length;
      for (let k = 0; k < 3; k++) { const a = (k + 1) % 3, b = (k + 2) % 3; for (const s of [1, -1]) for (const t of [1, -1]) { const q = (e, f, z) => { const p = [0, 0, 0]; p[a] = s * (H[a] - e); p[b] = t * (H[b] - f); p[k] = z * (H[k] - r); return p; }; poly([q(0, r, -1), q(r, 0, -1), q(r, 0, 1), q(0, r, 1)], at({ [a]: s * s2, [b]: t * s2 })); } }
      for (const x of [1, -1]) for (const y of [1, -1]) for (const z of [1, -1]) poly([[x * H[0], y * (H[1] - r), z * (H[2] - r)], [x * (H[0] - r), y * H[1], z * (H[2] - r)], [x * (H[0] - r), y * (H[1] - r), z * H[2]]], [x * s3, y * s3, z * s3]);
      g.addGroup(rest, I.length - rest, 0);
      g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I);
      return g;
    }
    /* fusion en une géométrie indexée, sans dépendance */
    function join(list) {
      const P = [], N = [], U = [], I = [];
      for (const g of list) {
        const b = P.length / 3, p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv;
        for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); U.push(u ? u.getX(i) : 0, u ? u.getY(i) : 0); }
        if (g.index) for (let i = 0; i < g.index.count; i++) I.push(b + g.index.getX(i)); else for (let i = 0; i < p.count; i++) I.push(b + i);
        g.dispose();
      }
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I);
      return g;
    }
    const B = (w, h, d, x = 0, y = 0, z = 0, r) => soft(w, h, d, r).translate(x, y, z);          // pavé chanfreiné, y = centre
    const G = (w, h, d, x = 0, y = 0, z = 0) => new T.BoxGeometry(w, h, d).translate(x, y, z);     // petite pièce : arêtes vives
    const C = (r0, r1, h, x = 0, y = 0, z = 0, n = 10) => new T.CylinderGeometry(r0, r1, h, n).translate(x, y, z);
    const bar = (a, b, t) => { const p = V(...a), q = V(...b), l = p.distanceTo(q), g = new T.BoxGeometry(t, l, t); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), q.clone().sub(p).normalize())); return g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); };
    const legs = (w, h, d, t, make = (x, z) => B(t, h, t, x, h / 2, z)) => [-1, 1].flatMap((x) => [-1, 1].map((z) => make(x * (w / 2 - t / 2), z * (d / 2 - t / 2))));
    /* construit toujours avec la longueur le long de x, puis tourne si d > w */
    const along = (fn) => (w, h, d, ...o) => (d > w ? fn(d, h, w, ...o).rotateY(Math.PI / 2) : fn(w, h, d, ...o));

    const K = {
      soft, join, bar,
      mid(g) { g.computeBoundingBox(); g.translate(0, -(g.boundingBox.min.y + g.boundingBox.max.y) / 2, 0); g.boundingBox = null; g.boundingSphere = null; return g; },
      /* conteneur maritime (lite = version à 200 triangles, pour une ville entière) : tôle ondulée, montants, coins de levage, portes et barres de verrouillage au bout +x */
      container: along((w, h, d, lite) => {
        if (lite) { const t = 0.16, b = (l, y, z, a = t, c = t) => G(l, a, c, 0, y, z), o = [G(w - 0.08, h - 0.06, d - 0.08, 0, h / 2)]; for (const s of [-1, 1]) { for (const y of [t / 2, h - t / 2]) o.push(b(w, y, s * (d - t) / 2), G(t, t, d - 2 * t, s * (w - t) / 2, y)); for (const x of [-1, 1]) o.push(G(t, h - 2 * t, t, x * (w - t) / 2, h / 2, s * (d - t) / 2)); for (const z of [0.12, 0.33]) o.push(G(0.05, h - 2 * t, 0.05, w / 2 - 0.02, h / 2, s * z * d)); } return join(o); }
        const e = 0.07, o = [B(w - 2 * e, h - 2 * e, d - 2 * e, 0, h / 2, 0, 0.005)], n = Math.max(6, Math.round(w / 0.42)), p = (w - 0.3) / n;
        for (const s of [-1, 1]) for (let i = 0; i < n; i++) o.push(G(p * 0.5, h - 0.32, 0.05, -w / 2 + 0.15 + p * (i + 0.5), h / 2, s * (d / 2 - e + 0.012)));
        for (let i = 0; i < n; i++) o.push(G(p * 0.5, 0.04, d - 0.32, -w / 2 + 0.15 + p * (i + 0.5), h - e + 0.01, 0));
        for (const y of [0.08, h - 0.08]) { for (const s of [-1, 1]) o.push(B(w, 0.14, 0.12, 0, y, s * (d / 2 - 0.06), 0.012), B(0.12, 0.14, d, s * (w / 2 - 0.06), y, 0, 0.012)); }
        o.push(...legs(w, h, d, 0.15)); for (const x of [-1, 1]) for (const z of [-1, 1]) for (const y of [0.09, h - 0.09]) o.push(B(0.2, 0.18, 0.18, x * (w / 2 - 0.1), y, z * (d / 2 - 0.09), 0.015));
        for (const z of [-0.36, -0.14, 0.14, 0.36]) o.push(C(0.022, 0.022, h - 0.25, w / 2 - 0.02, h / 2, z * d, 6), B(0.05, 0.05, 0.26, w / 2 - 0.015, h * 0.42, z * d + 0.08, 0.008));
        o.push(B(0.02, h - 0.3, 0.025, w / 2 - e + 0.01, h / 2, 0, 0.004)); return join(o);
      }),
      /* caisse en bois : planches, cadre et écharpe sur les quatre côtés */
      crate(w, h, d) {
        const t = Math.min(w, h, d) * 0.1, e = t * 0.4, o = [B(w - 2 * e, h - 2 * e, d - 2 * e, 0, h / 2, 0, 0.004)];
        for (const [a, len, off, rot] of [[w, w, d / 2, 0], [d, d, w / 2, Math.PI / 2]]) for (const s of [-1, 1]) {
          const f = [B(a, t, e, 0, t / 2, 0, 0.006), B(a, t, e, 0, h - t / 2, 0, 0.006), B(t, h - 2 * t, e, -a / 2 + t / 2, h / 2, 0, 0.006), B(t, h - 2 * t, e, a / 2 - t / 2, h / 2, 0, 0.006)];
          const X = len - 2 * t, Y = h - 2 * t; f.push(B(Math.hypot(X, Y) - t * 0.9, t * 0.9, e * 0.7, 0, 0, 0, 0.005).rotateZ(Math.atan2(Y, X)).translate(0, h / 2, 0));
          o.push(...f.map((g) => g.translate(0, 0, s * (off - e / 2)).rotateY(rot)));
        }
        const n = Math.max(3, Math.round(w / 0.22)); for (let i = 0; i < n; i++) o.push(B(w / n * 0.93, e, d, -w / 2 + w / n * (i + 0.5), h - e / 2 + 0.001, 0, 0.005));
        return join(o);
      },
      /* groupe de climatisation : caisson, ailettes, ventilateurs grillagés sur le dessus, pieds */
      ac: along((w, h, d, lite) => {
        if (lite) { const r = Math.min(w, d) * 0.38, k = w > d * 1.5 ? [-w / 4, w / 4] : [0], o = [soft(w, h * 0.84, d, h * 0.05).translate(0, h * 0.42, 0)]; for (const x of k) o.push(new T.CylinderGeometry(r, r * 1.06, h * 0.16, 9, 1, true).translate(x, h * 0.92, 0), new T.CircleGeometry(r, 9).rotateX(-Math.PI / 2).translate(x, h * 0.96, 0)); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) o.push(new T.PlaneGeometry(w * 0.86, h * 0.09).rotateX(0.6).translate(0, h * (0.24 + i * 0.18), d / 2 + d * 0.02).rotateY(s < 0 ? Math.PI : 0)); return join(o); }
        const f = h * 0.1, o = [B(w, h * 0.78, d, 0, f + h * 0.39, 0, 0.03), ...legs(w * 0.9, f, d * 0.9, Math.min(w, d) * 0.1)], n = 7, k = Math.max(1, Math.round(w / d)), r = Math.min(w / k, d) * 0.38;
        for (const s of [-1, 1]) for (let i = 0; i < n; i++) o.push(new T.BoxGeometry(w * 0.88, h * 0.035, d * 0.03).rotateX(s * 0.5).translate(0, f + h * (0.12 + i * 0.09), s * (d / 2 + d * 0.008)));
        for (let i = 0; i < k; i++) { const x = w * ((i + 0.5) / k - 0.5), y = f + h * 0.78; o.push(new T.CylinderGeometry(r, r * 1.05, h * 0.12, 16, 1, true).translate(x, y + h * 0.06, 0), C(r * 0.2, r * 0.2, h * 0.1, x, y + h * 0.05, 0, 8), new T.TorusGeometry(r, h * 0.015, 4, 16).rotateX(Math.PI / 2).translate(x, y + h * 0.12 - h * 0.015, 0)); for (let j = 0; j < 4; j++) o.push(new T.BoxGeometry(r * 0.85, h * 0.012, r * 0.32).rotateX(0.4).translate(r * 0.5, 0, 0).rotateY(j * Math.PI / 2).translate(x, y + h * 0.05, 0)); }
        return join(o);
      }),
      /* tête de lampadaire routier, le long de x, bout large vers +x ; vitre bombée dessous */
      lampHead(l = 0.75, w = 0.32) {
        const g = new T.SphereGeometry(0.5, 9, 6), p = g.attributes.position;
        for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), k = 0.62 + 0.38 * (x + 0.5); p.setXYZ(i, x * l, y * (y > 0 ? 0.3 : 0.16) * k * w * 1.6, p.getZ(i) * w * k); }
        g.computeVertexNormals(); return g;
      },
      /* bras courbe d'un lampadaire : part de l'axe du mât en (0, h - drop, 0), arrive en (reach, h, 0) */
      lampArm: (h, reach, drop = 0.7, r = 0.045) => new T.TubeGeometry(new T.CatmullRomCurve3([V(0, h - drop, 0), V(reach * 0.12, h - drop * 0.4, 0), V(reach * 0.45, h - drop * 0.06, 0), V(reach, h, 0)]), 6, r, 5),
      /* mât fuselé avec embase et trappe */
      lampPole: (h, r = 0.09) => join([new T.CylinderGeometry(r * 0.6, r, h, 8, 1, true).translate(0, h / 2, 0), C(r * 1.5, r * 1.8, 0.5, 0, 0.25, 0, 8), C(r * 2.4, r * 2.6, 0.06, 0, 0.03, 0, 8)]),
      /* banc à lattes, dossier côté -z ; h = hauteur du dossier */
      bench: along((w, h, d) => {
        const s = Math.min(0.46, h * 0.55), o = []; for (let i = 0; i < 4; i++) o.push(B(w, 0.035, d * 0.19, 0, s, d * (0.4 - i * 0.24), 0.01));
        for (let i = 0; i < 3; i++) o.push(B(w, 0.085, 0.03, 0, s + 0.12 + i * (h - s - 0.14) / 2.2, -d / 2 + 0.05 - i * 0.012, 0.01));
        for (const x of [-w * 0.38, w * 0.38]) o.push(B(0.06, s, 0.06, x, s / 2, d * 0.36, 0.012), B(0.06, h - 0.04, 0.06, x, h / 2 - 0.02, -d * 0.4, 0.012), B(0.05, 0.05, d * 0.8, x, s - 0.045, -d * 0.02, 0.012));
        return join(o);
      }),
      /* table à plateau, ceinture et quatre pieds */
      table: (w, h, d) => { const t = Math.min(0.05, h * 0.07), l = Math.min(0.08, Math.min(w, d) * 0.12); return join([B(w, t, d, 0, h - t / 2, 0, 0.012), B(w - l * 2.2, h * 0.11, d - l * 2.2, 0, h - t - h * 0.055, 0, 0.004), ...legs(w - l * 0.8, h - t, d - l * 0.8, l)]); },
      /* canapé : assise en coussins, dossier côté -z, accoudoirs, pieds */
      sofa: along((w, h, d) => {
        const a = Math.min(0.2, w * 0.1), f = h * 0.1, s = h * 0.5, n = Math.max(1, Math.round((w - 2 * a) / 0.75)), q = (w - 2 * a) / n, o = [B(w, s - f - h * 0.14, d, 0, f + (s - f - h * 0.14) / 2, 0, 0.03), B(w - a, h - f, d * 0.24, 0, (h + f) / 2, -d * 0.38, 0.05), ...legs(w * 0.94, f, d * 0.9, 0.06)];
        for (const x of [-1, 1]) o.push(B(a, h * 0.72 - f, d, x * (w - a) / 2, (h * 0.72 + f) / 2, 0, a * 0.3));
        for (let i = 0; i < n; i++) { const x = -w / 2 + a + q * (i + 0.5); o.push(B(q * 0.97, h * 0.17, d * 0.72, x, s - h * 0.05, d * 0.12, h * 0.05), B(q * 0.94, h * 0.42, d * 0.15, x, h * 0.74, -d * 0.2, h * 0.05)); }
        return join(o);
      }),
      /* lit, tête côté -z : sommier, matelas, couette, oreillers, tête de lit ; h = hauteur du matelas fait */
      bed: (w, h, d) => { const n = w > 1.2 ? 2 : 1, o = [B(w, h * 0.42, d, 0, h * 0.34, 0, 0.02), B(w * 0.96, h * 0.4, d * 0.97, 0, h * 0.7, 0.01, 0.06), B(w, h * 0.2, d * 0.66, 0, h * 0.9, d * 0.165, 0.045), B(w, h * 1.9, 0.06, 0, h * 0.95, -d / 2 + 0.03, 0.02), ...legs(w * 0.96, h * 0.14, d * 0.96, 0.08)]; for (let i = 0; i < n; i++) o.push(B(w / n * 0.8, h * 0.24, d * 0.18, w * ((i + 0.5) / n - 0.5), h * 0.98, -d * 0.36, 0.05)); return join(o); },
      /* meuble bas à portes ou tiroirs, façade côté +z */
      cabinet: along((w, h, d) => { const n = Math.max(1, Math.round(w / 0.55)), q = (w - 0.06) / n, o = [B(w - 0.03, h * 0.88, d - 0.05, 0, h * 0.52, -0.01, 0.008), B(w, 0.045, d, 0, h - 0.0225, 0, 0.012), B(w - 0.1, h * 0.08, d - 0.12, 0, h * 0.04, -0.03, 0.004)]; for (let i = 0; i < n; i++) { const x = -w / 2 + 0.03 + q * (i + 0.5); o.push(B(q - 0.02, h * 0.56, 0.02, x, h * 0.38, d / 2 - 0.03, 0.007), B(q - 0.02, h * 0.2, 0.02, x, h * 0.78, d / 2 - 0.03, 0.007), B(q * 0.4, 0.014, 0.022, x, h * 0.79, d / 2 - 0.012, 0.005), B(q * 0.4, 0.014, 0.022, x, h * 0.6, d / 2 - 0.012, 0.005)); } return join(o); }),
      /* bac à ordures roulant : cuve évasée, couvercle, poignée, deux roues */
      bin: (w, h, d) => { const g = B(w * 0.92, h * 0.8, d * 0.86, 0, h * 0.48, 0, 0.03), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = 0.8 + 0.2 * p.getY(i) / (h * 0.88); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } g.computeVertexNormals(); const o = [g, B(w, h * 0.06, d * 0.94, 0, h * 0.9, 0.01, 0.02), B(w * 0.9, h * 0.06, d * 0.7, 0, h * 0.95, 0, 0.025), C(0.018, 0.018, w * 0.8, 0, 0, 0, 7).rotateZ(Math.PI / 2).translate(0, h * 0.92, -d / 2 + 0.02)]; for (const s of [-1, 1]) o.push(C(h * 0.1, h * 0.1, w * 0.1, 0, 0, 0, 14).rotateZ(Math.PI / 2).translate(s * w * 0.4, h * 0.1, -d * 0.36)); return join(o); },
      /* charpente : quatre montants, ceintures et croix (pieds de citerne, tour, grue) */
      frame: (w, h, d, t, levels = 1) => { const o = legs(w, h, d, t), x = w / 2 - t / 2, z = d / 2 - t / 2, q = t * 0.6; for (let i = 0; i < levels; i++) { const a = h * i / levels, b = h * (i + 1) / levels; for (const s of [-1, 1]) o.push(bar([-x, a, s * z], [x, b, s * z], q), bar([x, a, s * z], [-x, b, s * z], q), bar([s * x, a, -z], [s * x, b, z], q), bar([s * x, a, z], [s * x, b, -z], q), bar([-x, b - t / 2, s * z], [x, b - t / 2, s * z], t), bar([s * x, b - t / 2, -z], [s * x, b - t / 2, z], t)); } return join(o); },
      /* poutre en treillis le long de x */
      truss: (w, h, d, t = h * 0.12) => { const o = [], n = Math.max(2, Math.round(w / h)), y = h / 2 - t / 2, z = d / 2 - t / 2; for (const a of [-1, 1]) for (const b of [-1, 1]) o.push(B(w, t, t, 0, h / 2 + a * y, b * z, t * 0.12)); for (let i = 0; i <= n; i++) { const x = -w / 2 + t / 2 + (w - t) * i / n, x2 = x + (w - t) / n, u = h / 2 - y, v = h / 2 + y; for (const b of [-1, 1]) { o.push(bar([x, u, b * z], [x, v, b * z], t * 0.7)); if (i < n) o.push(bar(i % 2 ? [x, u, b * z] : [x, v, b * z], i % 2 ? [x2, v, b * z] : [x2, u, b * z], t * 0.7)); } for (const q of [u, v]) o.push(bar([x, q, -z], [x, q, z], t * 0.7)); } return join(o); },
      /* bloc de béton préfabriqué : arêtes franches cassées, pied, anneaux de levage */
      block: (w, h, d) => { const c = Math.min(0.06, Math.min(w, h, d) * 0.12), o = [soft(w, h, d, c).translate(0, h / 2, 0)]; return join(o); },
      /* spectateur assis, très léger (2 000 par tribune) */
      fan: (h = 1.1) => join([new T.CylinderGeometry(h * 0.2, h * 0.15, h * 0.5, 5, 1, true).scale(1, 1, 0.7).translate(0, h * 0.48, 0), new T.IcosahedronGeometry(h * 0.13, 0).translate(0, h * 0.86, 0.01), new T.BoxGeometry(h * 0.32, h * 0.13, h * 0.36).translate(0, h * 0.25, h * 0.16)]),
      /* personnage debout (mécanicien, passant immobile) en deux géométries : top (buste, bras), low (jambes, chaussures) ; tête à part, à y = 0,91 h */
      person(h = 1.75) {
        const cap = (r, l, x, y, z, rx = 0, rz = 0) => new T.CapsuleGeometry(r * h, l * h, 3, 8).rotateX(rx).rotateZ(rz).translate(x * h, y * h, z * h);
        return { top: join([cap(0.092, 0.17, 0, 0.67, 0).scale(1.2, 1, 0.85), ...[-1, 1].flatMap((s) => [cap(0.032, 0.13, s * 0.135, 0.68, 0.01, -0.2, s * 0.12), cap(0.027, 0.13, s * 0.13, 0.565, 0.085, -1.2)])]), low: join([-1, 1].flatMap((s) => [cap(0.05, 0.38, s * 0.055, 0.3, 0), B(0.055 * h, 0.045 * h, 0.15 * h, s * 0.055 * h, 0.0225 * h, 0.025 * h, 0.015)])) };
      },
      /* table de pique-nique : plateau à lattes, deux bancs, piètements en A ; h = plateau, d = bancs compris */
      picnic: (w = 2, h = 0.78, d = 1.6) => { const o = [], s = h * 0.58, x = w * 0.36; for (let i = -2; i <= 2; i++) o.push(B(w, 0.045, d * 0.092, 0, h - 0.022, i * d * 0.1, 0.01)); for (const k of [-1, 1]) { for (const j of [0, 1]) o.push(B(w, 0.045, d * 0.085, 0, s, k * (d * 0.36 + j * d * 0.095), 0.01)); o.push(bar([k * x, s - 0.05, -d * 0.48], [k * x, s - 0.05, d * 0.48], 0.07), bar([k * x, h - 0.07, -d * 0.24], [k * x, h - 0.07, d * 0.24], 0.07)); for (const j of [-1, 1]) o.push(bar([k * x, 0, j * d * 0.42], [k * x, h - 0.05, j * d * 0.14], 0.08)); } return join(o); },
      /* baignoire : cuve creuse, rebord, mitigeur au bout -x */
      bath: along((w, h, d) => { const t = Math.min(w, d) * 0.09, o = [B(w - t, h * 0.25, d - t, 0, h * 0.13, 0, 0.03)]; for (const s of [-1, 1]) o.push(B(w, h * 0.94, t, 0, h * 0.53, s * (d - t) / 2, t * 0.4), B(t, h * 0.94, d - t, s * (w - t) / 2, h * 0.53, 0, t * 0.4)); o.push(C(0.016, 0.016, 0.16, -w / 2 + t, h + 0.08, 0, 8), C(0.013, 0.013, 0.14, 0, 0, 0, 8).rotateZ(Math.PI / 2).translate(-w / 2 + t + 0.06, h + 0.15, 0)); return join(o); }),
      /* chariot de supermarché : panier en fil, poignée, châssis, quatre roulettes ; avant vers +z */
      cart: (w = 0.6, h = 1, d = 0.95) => { const o = [], t = 0.012, x = w / 2, y0 = h * 0.5, y1 = h * 0.88, z = d / 2; for (let i = 0; i <= 5; i++) { const k = i / 5, zz = -z + d * k; for (const s of [-1, 1]) o.push(bar([s * x * 0.85, y0, zz], [s * x, y1, zz], t)); o.push(bar([-x * 0.85, y0, zz], [x * 0.85, y0, zz], t)); } for (const k of [0, 0.5, 1]) for (const s of [-1, 1]) { const y = y0 + (y1 - y0) * k, q = x * (0.85 + 0.15 * k); o.push(bar([s * q, y, -z], [s * q, y, z], t * 1.3), bar([-q, y, s * z], [q, y, s * z], t * 1.3)); } o.push(bar([-x, h, -z - 0.06], [x, h, -z - 0.06], 0.032)); for (const s of [-1, 1]) { o.push(bar([s * x, y1, -z], [s * x, h, -z - 0.06], 0.022), bar([s * x * 0.85, y0, -z], [s * x * 0.85, 0.13, -z * 0.8], 0.024), bar([s * x * 0.85, 0.13, -z * 0.8], [s * x * 0.7, 0.13, z * 0.9], 0.024)); for (const j of [-0.8, 0.9]) o.push(C(0.055, 0.055, 0.03, 0, 0, 0, 10).rotateZ(Math.PI / 2).translate(s * x * 0.8, 0.055, j * z)); } return join(o); },
      /* uv en mètres (projection selon la face dominante, dans le repère courant) : une texture répétée garde sa taille sur les petites pièces */
      uv(g, tile = 1) { const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv; for (let i = 0; i < p.count; i++) { const x = n.getX(i), y = n.getY(i), z = n.getZ(i), ax = Math.abs(x), ay = Math.abs(y), az = Math.abs(z); if (ay >= ax && ay >= az) u.setXY(i, p.getX(i) / tile, -Math.sign(y) * p.getZ(i) / tile); else if (ax >= az) u.setXY(i, -Math.sign(x) * p.getZ(i) / tile, p.getY(i) / tile); else u.setXY(i, Math.sign(z) * p.getX(i) / tile, p.getY(i) / tile); } return g; },
      /* voiture garée (nez vers +z), en quatre géométries à donner à quatre matières : body, glass, dark, lights (matière à vertexColors) */
      car(w = 1.8, h = 1.45, l = 4.3) {
        const R = h * 0.225, zf = l * 0.31, zr = -l * 0.3, y0 = h * 0.17;
        const hull = (pts, width, bev) => { const s = new T.Shape(); pts.forEach(([z, y], i) => (i ? s.lineTo(z, y) : s.moveTo(z, y))); s.closePath(); return new T.ExtrudeGeometry(s, { depth: width - 2 * bev, bevelEnabled: true, bevelSize: bev * 0.6, bevelThickness: bev, bevelSegments: 1, curveSegments: 4 }).translate(0, 0, -width / 2 + bev).rotateY(-Math.PI / 2); };
        const arch = (zc) => [0, 1, 2, 3, 4, 5, 6].map((i) => { const a = Math.PI * i / 6; return [zc + Math.cos(a) * R * 1.18, y0 + Math.sin(a) * R * 1.25]; });
        const e = l / 2 - 0.05, body = hull([[-e, y0 + 0.05], [-e, h * 0.56], [-e * 0.96, h * 0.66], [-l * 0.36, h * 0.68], [l * 0.17, h * 0.65], [l * 0.4, h * 0.57], [e, h * 0.46], [e, y0 + 0.03], ...arch(zf), ...arch(zr)], w, 0.09);
        const roof = hull([[-l * 0.24, h - 0.05], [-l * 0.2, h - 0.02], [l * 0.0, h - 0.02], [l * 0.045, h - 0.055]], w * 0.78, 0.05), cab = hull([[-l * 0.37, h * 0.64], [-l * 0.235, h - 0.07], [l * 0.045, h - 0.07], [l * 0.2, h * 0.62]], w * 0.8, 0.05), dark = [], lights = [];
        for (const z of [zf, zr]) for (const s of [-1, 1]) dark.push(C(R, R, w * 0.12, 0, 0, 0, 11).rotateZ(Math.PI / 2).translate(s * w * 0.43, R, z));
        dark.push(G(w * 0.86, h * 0.12, l * 0.86, 0, h * 0.18, 0), G(w * 0.5, h * 0.09, 0.03, 0, h * 0.36, l / 2 - 0.005));
        for (const s of [-1, 1]) lights.push(G(w * 0.2, h * 0.075, 0.05, s * w * 0.35, h * 0.44, l / 2 - 0.012), G(w * 0.2, h * 0.075, 0.05, s * w * 0.36, h * 0.55, -l / 2 + 0.012));
        const seam = [-1, 1].map((s) => G(w * 0.1, h * 0.07, l * 0.03, s * w * 0.53, h * 0.7, l * 0.13));
        const L = join(lights), c = []; for (let i = 0; i < L.attributes.position.count; i++) c.push(...(L.attributes.position.getZ(i) > 0 ? [1, 0.97, 0.88] : [0.75, 0.05, 0.04])); L.setAttribute('color', new T.Float32BufferAttribute(c, 3));
        return { body: join([body, roof, ...seam]), glass: join([cab]), dark: join(dark), lights: L };
      },
    };
    cache.set(T, K); return K;
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
