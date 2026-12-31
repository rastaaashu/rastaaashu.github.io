// Procedural plush toys: Sashi (QUB graduation teddy) and Moshi (grey penguin girl).
// ES module, no imports. THREE (r170) is passed in.

function rng(seed) {
  let s = seed >>> 0;
  return function () {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function mergeItems(THREE, items) {
  const geos = [];
  let total = 0;
  for (const it of items) {
    const g = it.geo.index ? it.geo.toNonIndexed() : it.geo.clone();
    g.applyMatrix4(it.m);
    geos.push(g);
    total += g.attributes.position.count;
  }
  const pos = new Float32Array(total * 3);
  const nor = new Float32Array(total * 3);
  const col = new Float32Array(total * 3);
  const c = new THREE.Color();
  let o = 0;
  for (let i = 0; i < geos.length; i++) {
    const g = geos[i];
    const n = g.attributes.position.count;
    pos.set(g.attributes.position.array.subarray(0, n * 3), o * 3);
    nor.set(g.attributes.normal.array.subarray(0, n * 3), o * 3);
    c.set(items[i].color);
    for (let k = 0; k < n; k++) {
      col[(o + k) * 3] = c.r;
      col[(o + k) * 3 + 1] = c.g;
      col[(o + k) * 3 + 2] = c.b;
    }
    o += n;
    g.dispose();
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  out.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return out;
}

function makeKit(THREE, furHex, seed) {
  const rand = rng(seed);
  const furMat = new THREE.MeshStandardMaterial({ color: furHex, roughness: 1, metalness: 0 });
  const fixMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95, metalness: 0, vertexColors: true, side: THREE.DoubleSide });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.12, metalness: 0.1, vertexColors: true });
  const sph = new THREE.SphereGeometry(1, 28, 20);
  const sphLo = new THREE.SphereGeometry(1, 16, 12);

  // 3-sided open cone, normals along the axis so it shades like the fur beneath
  const fz = new THREE.BufferGeometry();
  {
    const p = [];
    const n = [];
    for (let i = 0; i < 3; i++) {
      const a0 = (i / 3) * Math.PI * 2;
      const a1 = ((i + 1) / 3) * Math.PI * 2;
      p.push(Math.cos(a0), 0, Math.sin(a0), 0, 1, 0, Math.cos(a1), 0, Math.sin(a1));
      n.push(Math.cos(a0) * 0.5, 0.86, Math.sin(a0) * 0.5, 0, 1, 0, Math.cos(a1) * 0.5, 0.86, Math.sin(a1) * 0.5);
    }
    fz.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    fz.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3));
  }

  const V = new THREE.Vector3();
  const S = new THREE.Vector3();
  const Q = new THREE.Quaternion();
  const E = new THREE.Euler();
  const UP = new THREE.Vector3(0, 1, 0);
  const N = new THREE.Vector3();

  function part(parent, x, y, z) {
    const g = new THREE.Group();
    g.position.set(x || 0, y || 0, z || 0);
    parent.add(g);
    const fur = [];
    const fix = [];
    const fuzzM = [];
    const fuzzC = [];
    const api = {
      g,
      // color null => fur material
      add(geo, color, px, py, pz, sx, sy, sz, rx, ry, rz) {
        const m = new THREE.Matrix4();
        E.set(rx || 0, ry || 0, rz || 0);
        Q.setFromEuler(E);
        m.compose(V.set(px, py, pz), Q, S.set(sx, sy === undefined ? sx : sy, sz === undefined ? sx : sz));
        (color === null ? fur : fix).push({ geo, m, color: color === null ? 0xffffff : color });
        return api;
      },
      ball(color, px, py, pz, sx, sy, sz, rx, ry, rz) {
        return api.add(sph, color, px, py, pz, sx, sy, sz, rx, ry, rz);
      },
      fuzz(cx, cy, cz, rx, ry, rz, n, skip, len) {
        const ga = Math.PI * (3 - Math.sqrt(5));
        for (let i = 0; i < n; i++) {
          const yy = 1 - ((i + 0.5) / n) * 2;
          const r = Math.sqrt(1 - yy * yy);
          const th = i * ga;
          const ux = Math.cos(th) * r;
          const uz = Math.sin(th) * r;
          const px = cx + ux * rx;
          const py = cy + yy * ry;
          const pz = cz + uz * rz;
          const j1 = rand(), j2 = rand(), j3 = rand(), j4 = rand(), j5 = rand();
          if (skip && skip(px, py, pz)) continue;
          N.set(ux / rx + (j1 - 0.5) * 1.6, yy / ry + (j2 - 0.5) * 1.6 - 0.5, uz / rz + (j3 - 0.5) * 1.6).normalize();
          Q.setFromUnitVectors(UP, N);
          const h = len * (0.45 + j4 * 0.45);
          const m = new THREE.Matrix4();
          m.compose(V.set(px - N.x * 0.012, py - N.y * 0.012, pz - N.z * 0.012), Q, S.set(len * 0.34, h, len * 0.34));
          fuzzM.push(m);
          fuzzC.push(0.8 + j5 * 0.3);
        }
        return api;
      },
      done() {
        if (fur.length) g.add(new THREE.Mesh(mergeItems(THREE, fur), furMat));
        if (fix.length) g.add(new THREE.Mesh(mergeItems(THREE, fix), fixMat));
        if (fuzzM.length) {
          const im = new THREE.InstancedMesh(fz, furMat, fuzzM.length);
          const c = new THREE.Color();
          for (let i = 0; i < fuzzM.length; i++) {
            im.setMatrixAt(i, fuzzM[i]);
            im.setColorAt(i, c.setScalar(fuzzC[i]));
          }
          im.instanceMatrix.needsUpdate = true;
          im.instanceColor.needsUpdate = true;
          im.frustumCulled = false;
          g.add(im);
        }
        return g;
      },
    };
    return api;
  }

  // eyes: open (blinkable) + happy closed arcs + glasses, all inside the head group
  function face(head, ey, ex, ez, er, lashes, glassZ) {
    const open = [];
    const mk = (geo, color, px, py, pz, sx, sy, sz, rx, ry, rz) => {
      const m = new THREE.Matrix4();
      E.set(rx || 0, ry || 0, rz || 0);
      Q.setFromEuler(E);
      m.compose(V.set(px, py, pz), Q, S.set(sx, sy, sz));
      return { geo, m, color };
    };
    const cone = new THREE.ConeGeometry(1, 1, 5);
    for (const s of [-1, 1]) {
      open.push(mk(sph, 0x1c0f0a, s * ex, 0, 0, er, er * 1.08, er * 0.62, 0, s * 0.22, 0));
      open.push(mk(sphLo, 0xffffff, s * ex + er * 0.3, er * 0.36, er * 0.52, er * 0.3, er * 0.3, er * 0.2));
      open.push(mk(sphLo, 0xffffff, s * ex - er * 0.3, -er * 0.3, er * 0.56, er * 0.14, er * 0.14, er * 0.1));
      if (lashes) {
        for (let k = 0; k < 3; k++) {
          const a = 0.55 + k * 0.42;
          open.push(mk(cone, 0x1c0f0a, s * (ex + Math.cos(a) * er * 1.12), Math.sin(a) * er * 1.2, er * 0.1, er * 0.13, er * 0.55, er * 0.1, 0, 0, -s * (Math.PI / 2 - a)));
        }
      }
    }
    const eyes = new THREE.Mesh(mergeItems(THREE, open), eyeMat);
    eyes.position.set(0, ey, ez);
    head.add(eyes);

    const arcG = new THREE.TorusGeometry(er * 0.95, er * 0.22, 6, 14, Math.PI);
    const arcs = new THREE.Mesh(
      mergeItems(THREE, [
        mk(arcG, 0x2a1710, -ex, -er * 0.3, er * 0.25, 1, 1, 1, 0, -0.22, 0),
        mk(arcG, 0x2a1710, ex, -er * 0.3, er * 0.25, 1, 1, 1, 0, 0.22, 0),
      ]),
      fixMat
    );
    arcs.position.set(0, ey, ez);
    arcs.visible = false;
    head.add(arcs);

    const ring = new THREE.TorusGeometry(er * 1.75, 0.012, 6, 28);
    const bar = new THREE.CylinderGeometry(0.01, 0.01, 1, 5);
    const gMat = new THREE.MeshStandardMaterial({ color: 0xe8c36a, roughness: 0.3, metalness: 0.7, vertexColors: true, transparent: true, opacity: 0 });
    const gap = Math.max(0.02, 2 * ex - er * 3.5);
    const glasses = new THREE.Mesh(
      mergeItems(THREE, [
        mk(ring, 0xffffff, -ex, 0, 0, 1, 1, 1, 0, -0.2, 0),
        mk(ring, 0xffffff, ex, 0, 0, 1, 1, 1, 0, 0.2, 0),
        mk(bar, 0xffffff, 0, er * 0.3, 0.01, 1, gap, 1, 0, 0, Math.PI / 2),
        mk(bar, 0xffffff, -ex - er * 1.75 - 0.05, 0, -0.08, 1, 0.2, 1, Math.PI / 2, 0, 0.5),
        mk(bar, 0xffffff, ex + er * 1.75 + 0.05, 0, -0.08, 1, 0.2, 1, Math.PI / 2, 0, -0.5),
      ]),
      gMat
    );
    glasses.position.set(0, ey, ez + glassZ);
    glasses.visible = false;
    head.add(glasses);
    return { eyes, arcs, glasses, gMat };
  }

  return { furMat, fixMat, sph, sphLo, part, face };
}

function makeRig(THREE, kit, group, root, parts, f, furHex, cfg) {
  const base = new THREE.Color(furHex);
  const old = new THREE.Color(0xf6f2ea);
  const cur = { aLz: cfg.rest, aLx: 0, aRz: cfg.rest, aRx: 0, lL: 0, lR: 0, tilt: 0, eye: 1, hug: 0, sway: 0, hop: 0 };
  const tg = { aLz: 0, aLx: 0, aRz: 0, aRx: 0, lL: 0, lR: 0, tilt: 0, eye: 1, hug: 0, sway: 0, hop: 0 };
  const keys = Object.keys(cur);
  let last = -1;
  const headY = parts.head.position.y;
  const bodyY = parts.body.position.y;
  const ph = cfg.phase;

  function update(t, state) {
    const dt = last < 0 ? 0.016 : Math.min(0.1, Math.max(0, t - last));
    last = t;
    const r = cfg.rest;
    tg.aLz = r; tg.aRz = r; tg.aLx = 0; tg.aRx = 0; tg.lL = 0; tg.lR = 0;
    tg.tilt = Math.sin(t * 0.7 + ph) * 0.07; tg.eye = 1; tg.hug = 0; tg.sway = 0; tg.hop = 0;
    if (state === 'wave') {
      tg.aRz = 2.45 + Math.sin(t * 9) * 0.38;
      tg.aRx = -0.15;
      tg.tilt = -0.12 + Math.sin(t * 4.5) * 0.04;
      tg.sway = Math.sin(t * 4.5) * 0.03;
    } else if (state === 'jump') {
      tg.aLz = 2.65; tg.aRz = 2.65;
      tg.lL = -0.95; tg.lR = -0.95;
      tg.tilt = 0.05;
    } else if (state === 'fall') {
      tg.aLz = 1.7 + Math.sin(t * 15) * 0.75;
      tg.aRz = 1.7 + Math.sin(t * 15 + 2.2) * 0.75;
      tg.lL = Math.sin(t * 12) * 0.55;
      tg.lR = -Math.sin(t * 12) * 0.55;
      tg.tilt = Math.sin(t * 7) * 0.12;
    } else if (state === 'hug') {
      tg.aLz = -0.25; tg.aRz = -0.25;
      tg.aLx = -1.35; tg.aRx = -1.35;
      tg.eye = 0; tg.hug = 1;
      tg.sway = Math.sin(t * 1.8 + ph) * 0.06;
      tg.tilt = Math.sin(t * 1.8 + ph) * 0.05 + cfg.hugTilt;
    }
    const k = 1 - Math.exp(-dt * 9);
    for (let i = 0; i < keys.length; i++) cur[keys[i]] += (tg[keys[i]] - cur[keys[i]]) * k;

    const br = Math.sin(t * 1.9 + ph);
    parts.body.scale.set(1 + br * 0.012, 1 + br * 0.018, 1 + br * 0.02);
    parts.body.position.y = bodyY;
    parts.head.position.y = headY + br * 0.008;
    parts.head.rotation.z = cur.tilt;
    parts.head.rotation.x = Math.sin(t * 0.9 + ph) * 0.025 + cur.hug * 0.06;
    parts.armL.rotation.set(cur.aLx, 0, cur.aLz);
    parts.armR.rotation.set(cur.aRx, 0, -cur.aRz);
    parts.legL.rotation.x = cur.lL;
    parts.legR.rotation.x = cur.lR;
    root.rotation.z = cur.sway;

    // blink
    const bp = (t + ph * 1.7) % 3.6;
    const blink = bp < 0.14 ? Math.abs(bp - 0.07) / 0.07 : 1;
    const open = Math.min(blink, cur.eye);
    const showArc = cur.hug > 0.5;
    f.eyes.visible = !showArc;
    f.arcs.visible = showArc;
    f.eyes.scale.y = Math.max(0.06, showArc ? 0.06 : Math.min(open, 1 - cur.hug * 1.9));
    const as = showArc ? 0.4 + (cur.hug - 0.5) * 1.2 : 1;
    f.arcs.scale.set(1, as, 1);
  }

  function setAge(a) {
    a = Math.min(1, Math.max(0, a || 0));
    kit.furMat.color.copy(base).lerp(old, a * 0.92);
    const g = Math.min(1, Math.max(0, (a - 0.35) / 0.2));
    f.glasses.visible = a > 0.35;
    f.gMat.opacity = g;
    const s = 0.85 + 0.15 * g;
    f.glasses.scale.set(s, s, s);
  }
  setAge(0);
  update(0, 'idle');
  last = -1;
  return { group, parts, update, setAge };
}

function shieldTexture(THREE) {
  const c = document.createElement('canvas');
  c.width = 96; c.height = 112;
  const x = c.getContext('2d');
  const path = () => {
    x.beginPath();
    x.moveTo(8, 8); x.lineTo(88, 8); x.lineTo(88, 56);
    x.quadraticCurveTo(88, 92, 48, 106);
    x.quadraticCurveTo(8, 92, 8, 56);
    x.closePath();
  };
  path();
  x.save(); x.clip();
  x.fillStyle = '#ffffff'; x.fillRect(0, 0, 96, 112);
  x.fillStyle = '#d4213d'; x.fillRect(0, 0, 48, 54); x.fillRect(48, 54, 48, 60);
  x.fillStyle = '#d4213d'; x.fillRect(43, 0, 10, 112); x.fillRect(0, 49, 96, 10);
  x.fillStyle = '#ffffff'; x.fillRect(46, 0, 4, 112); x.fillRect(0, 52, 96, 4);
  x.restore();
  path();
  x.lineWidth = 6; x.strokeStyle = '#f1c453'; x.stroke();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function makeSashi(THREE) {
  const FUR = 0xcf8a2e;
  const LIGHT = 0xf3dcab;
  const BLACK = 0x25252d;
  const NAVY = 0x1f3470;
  const kit = makeKit(THREE, FUR, 11);
  const group = new THREE.Group();
  const root = new THREE.Group();
  group.add(root);

  // body
  const body = kit.part(root, 0, 0, 0);
  body.ball(null, 0, 0.58, 0, 0.4, 0.4, 0.36);
  body.ball(NAVY, 0, 0.67, 0, 0.425, 0.33, 0.385);
  body.add(new THREE.TorusGeometry(0.375, 0.035, 8, 28), 0x2a438c, 0, 0.47, 0, 1, 1, 0.92, Math.PI / 2, 0, 0);
  body.add(new THREE.TorusGeometry(0.2, 0.04, 8, 24), 0x2a438c, 0, 0.955, 0.02, 1, 1, 1, Math.PI / 2, 0, 0);
  // gown: open-front shell over shoulders and back
  body.add(new THREE.SphereGeometry(1, 28, 14, Math.PI / 2 + 0.75, Math.PI * 2 - 1.5, 0.3, 2.05), BLACK, 0, 0.68, -0.01, 0.47, 0.44, 0.43);
  body.fuzz(0, 0.58, 0, 0.4, 0.4, 0.36, 900, (x, y) => y > 0.45, 0.05);
  const bodyG = body.done();
  const shield = new THREE.Mesh(
    new THREE.PlaneGeometry(0.15, 0.175),
    new THREE.MeshStandardMaterial({ map: shieldTexture(THREE), roughness: 0.9, transparent: true, alphaTest: 0.5 })
  );
  shield.position.set(0.14, 0.76, 0.362);
  shield.rotation.set(-0.2, 0.36, 0);
  bodyG.add(shield);

  // head (pivot at neck)
  const head = kit.part(root, 0, 0.93, 0);
  const HY = 0.4;
  head.ball(null, 0, HY, 0, 0.53, 0.49, 0.48);
  for (const s of [-1, 1]) {
    head.ball(null, s * 0.39, HY + 0.4, -0.02, 0.17, 0.17, 0.1);
    head.ball(LIGHT, s * 0.385, HY + 0.395, 0.045, 0.105, 0.105, 0.05);
    head.ball(0xf29c8f, s * 0.31, HY - 0.09, 0.385, 0.065, 0.045, 0.02, 0, s * 0.6, 0);
    head.fuzz(s * 0.39, HY + 0.4, -0.02, 0.17, 0.17, 0.1, 220, (x, y, z) => z > 0.02 && Math.abs(x) < 0.47 && y < HY + 0.5 || y < HY + 0.3, 0.045);
  }
  head.ball(LIGHT, 0, HY - 0.1, 0.38, 0.215, 0.165, 0.17);
  head.ball(0x2a1710, 0, HY - 0.035, 0.545, 0.075, 0.052, 0.04);
  head.add(kit.sphLo, 0xffffff, 0.02, HY - 0.015, 0.578, 0.018, 0.012, 0.008);
  head.add(new THREE.CylinderGeometry(0.008, 0.008, 0.07, 5), 0x4a2a18, 0, HY - 0.105, 0.548, 1, 1, 1, 0.12, 0, 0);
  const sm = new THREE.TorusGeometry(0.05, 0.009, 5, 12, Math.PI);
  head.add(sm, 0x4a2a18, -0.05, HY - 0.135, 0.536, 1, 1, 1, 0.2, -0.25, Math.PI);
  head.add(sm, 0x4a2a18, 0.05, HY - 0.135, 0.536, 1, 1, 1, 0.2, 0.25, Math.PI);
  head.fuzz(0, HY, 0, 0.53, 0.49, 0.48, 2300, (x, y, z) => (z > 0.3 && Math.abs(x) < 0.3 && y > HY - 0.3 && y < HY + 0.2) || (y > HY + 0.36 && Math.abs(x) < 0.3), 0.055);
  // mortarboard, slightly jaunty
  {
    const hy = HY + 0.47;
    const tilt = -0.1;
    head.add(new THREE.CylinderGeometry(0.25, 0.29, 0.16, 20), BLACK, 0.01, hy, 0, 1, 1, 1, 0.05, 0, tilt);
    head.add(new THREE.BoxGeometry(0.74, 0.035, 0.74), 0x2c2c36, 0.02, hy + 0.09, 0, 1, 1, 1, 0.05, Math.PI / 4, tilt);
    head.add(kit.sphLo, 0xf1c453, 0.03, hy + 0.115, 0, 0.04, 0.02, 0.04);
    head.add(new THREE.CylinderGeometry(0.009, 0.009, 0.36, 5), 0xf1c453, 0.2, hy + 0.1, 0.1, 1, 1, 1, 0, -0.5, Math.PI / 2 + tilt);
    head.add(new THREE.CylinderGeometry(0.009, 0.009, 0.2, 5), 0xf1c453, 0.365, hy - 0.02, 0.2, 1, 1, 1);
    head.add(new THREE.ConeGeometry(0.04, 0.13, 8), 0xf7d36b, 0.365, hy - 0.17, 0.2, 1, 1, 1);
    head.add(kit.sphLo, 0xf1c453, 0.365, hy - 0.105, 0.2, 0.024, 0.024, 0.024);
  }
  const headG = head.done();
  const f = kit.face(headG, HY + 0.03, 0.185, 0.445, 0.058, false, 0.06);

  // arms: gown sleeve + furry paw
  const arms = {};
  for (const s of [-1, 1]) {
    const a = kit.part(root, s * 0.37, 0.86, 0);
    a.ball(BLACK, 0, -0.15, 0, 0.135, 0.2, 0.135);
    a.ball(null, 0, -0.34, 0.01, 0.115, 0.12, 0.115);
    a.fuzz(0, -0.34, 0.01, 0.115, 0.12, 0.115, 220, (x, y) => y > -0.3, 0.045);
    arms[s] = a.done();
  }
  const legs = {};
  for (const s of [-1, 1]) {
    const l = kit.part(root, s * 0.2, 0.3, 0);
    l.ball(null, 0, -0.14, 0.07, 0.17, 0.16, 0.2);
    l.ball(LIGHT, 0, -0.13, 0.215, 0.1, 0.1, 0.06);
    l.fuzz(0, -0.14, 0.07, 0.17, 0.16, 0.2, 300, (x, y, z) => z > 0.2 || y < -0.27, 0.045);
    legs[s] = l.done();
  }
  const parts = { head: headG, armL: arms[1], armR: arms[-1], legL: legs[1], legR: legs[-1], body: bodyG };
  return makeRig(THREE, kit, group, root, parts, f, FUR, { rest: 0.38, phase: 0, hugTilt: 0.06 });
}

export function makeMoshi(THREE) {
  const FUR = 0xb4bccb;
  const WHITE = 0xfdfcff;
  const ORANGE = 0xff9a2e;
  const RED = 0xd9263a;
  const kit = makeKit(THREE, FUR, 29);
  const group = new THREE.Group();
  const root = new THREE.Group();
  root.scale.setScalar(0.94);
  group.add(root);

  const body = kit.part(root, 0, 0, 0);
  body.ball(null, 0, 0.5, 0, 0.44, 0.42, 0.4);
  body.ball(WHITE, 0, 0.47, 0.12, 0.34, 0.34, 0.31);
  body.ball(null, 0, 0.3, -0.38, 0.09, 0.07, 0.1);
  // scarf + bow
  body.add(new THREE.TorusGeometry(0.33, 0.075, 10, 28), RED, 0, 0.85, 0.01, 1, 1, 0.85, Math.PI / 2, 0, 0);
  body.ball(RED, -0.1, 0.83, 0.42, 0.1, 0.075, 0.045, 0, 0, 0.35);
  body.ball(RED, 0.1, 0.83, 0.42, 0.1, 0.075, 0.045, 0, 0, -0.35);
  body.ball(0xf04358, 0, 0.83, 0.44, 0.045, 0.045, 0.04);
  body.ball(RED, -0.06, 0.72, 0.43, 0.045, 0.09, 0.03, 0.15, 0, -0.3);
  body.ball(RED, 0.07, 0.73, 0.43, 0.045, 0.08, 0.03, 0.15, 0, 0.35);
  body.fuzz(0, 0.5, 0, 0.44, 0.42, 0.4, 1500, (x, y, z) => y > 0.78 || (z > 0.12 && Math.abs(x) < 0.3 && y < 0.8), 0.055);
  const bodyG = body.done();

  const head = kit.part(root, 0, 0.85, 0);
  const HY = 0.42;
  head.ball(null, 0, HY, 0, 0.56, 0.52, 0.5);
  for (const s of [-1, 1]) {
    head.ball(WHITE, s * 0.175, HY - 0.02, 0.33, 0.245, 0.255, 0.185);
    head.ball(0xff9fb0, s * 0.33, HY - 0.15, 0.415, 0.075, 0.05, 0.025, 0, s * 0.62, 0);
  }
  head.ball(WHITE, 0, HY - 0.16, 0.32, 0.28, 0.2, 0.19);
  head.add(new THREE.ConeGeometry(0.075, 0.13, 12), ORANGE, 0, HY - 0.11, 0.55, 1, 1, 0.62, Math.PI / 2, 0, 0);
  head.fuzz(0, HY, 0, 0.56, 0.52, 0.5, 2600, (x, y, z) => (z > 0.2 && Math.abs(x) < 0.42 && y > HY - 0.36 && y < HY + 0.25) || y > HY + 0.33, 0.06);
  // santa hat, flopping to one side
  {
    const hy = HY + 0.38;
    head.add(new THREE.TorusGeometry(0.37, 0.095, 10, 28), WHITE, 0, hy, -0.01, 1, 1, 1, Math.PI / 2 + 0.06, 0.1, 0);
    head.add(new THREE.CylinderGeometry(0.2, 0.37, 0.28, 20), RED, 0.01, hy + 0.16, -0.01, 1, 1, 1, 0, 0, -0.08);
    head.add(new THREE.CylinderGeometry(0.1, 0.205, 0.26, 16), RED, 0.09, hy + 0.36, -0.01, 1, 1, 1, 0, 0, -0.6);
    head.add(new THREE.CylinderGeometry(0.035, 0.105, 0.27, 12), RED, 0.25, hy + 0.415, -0.01, 1, 1, 1, 0, 0, -1.9);
    head.ball(RED, 0.155, hy + 0.455, -0.01, 0.105, 0.105, 0.105);
    head.ball(WHITE, 0.4, hy + 0.34, -0.01, 0.1, 0.1, 0.1);
  }
  const headG = head.done();
  const f = kit.face(headG, HY + 0.015, 0.185, 0.5, 0.078, true, 0.05);

  const arms = {};
  for (const s of [-1, 1]) {
    const a = kit.part(root, s * 0.4, 0.76, 0);
    a.ball(null, 0, -0.19, 0, 0.075, 0.23, 0.15);
    a.fuzz(0, -0.19, 0, 0.075, 0.23, 0.15, 320, null, 0.045);
    arms[s] = a.done();
  }
  const legs = {};
  for (const s of [-1, 1]) {
    const l = kit.part(root, s * 0.19, 0.14, 0.04);
    l.ball(ORANGE, 0, -0.075, 0.12, 0.15, 0.065, 0.2, 0, s * 0.25, 0);
    legs[s] = l.done();
  }
  const parts = { head: headG, armL: arms[1], armR: arms[-1], legL: legs[1], legR: legs[-1], body: bodyG };
  return makeRig(THREE, kit, group, root, parts, f, FUR, { rest: 0.5, phase: 1.3, hugTilt: -0.06 });
}
