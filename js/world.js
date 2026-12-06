// The 3D world: the veranda of a Pune wada (courtyard house), walked from morning to dusk.
// Lime-plaster wall with the exhibits on the left, teak columns and the courtyard on the right.
import * as THREE from './vendor/three.module.min.js';
import { RoomEnvironment } from './room-environment.js';
import * as P from './paint.js';
import { exhibits, stops, WALL_X, COL_X, END_Z, GATE_Z, START_Z, clamp, smooth, lerp } from './layout.js';

const WALL_H = 3.5;
const CEIL_Y = 3.3;
const COURT_Y = -0.45;
const FAR_X = 17.5;

// ---- the day, as key moments along the walk (p = 0 at the gate, 1 at the last arch)
const DAY = [
  // p,   sun height, sun turn, sun colour, sun,  sky top,   horizon,   sky fill, ground fill, fill, env,  exposure
  [0.00, 10, -40, '#ffc896', 2.2, '#7fa8dc', '#f8dcc0', '#c6d6ee', '#b3a48c', 1.45, 0.60, 1.00],
  [0.14, 24, -30, '#ffe4c2', 3.0, '#5590dc', '#e2ecf5', '#cddcf2', '#b5ab98', 1.60, 0.65, 1.00],
  [0.42, 46,  -4, '#fff6e6', 3.3, '#3878d4', '#cde2f6', '#d4e2f5', '#bab3a2', 1.75, 0.70, 0.98],
  [0.66, 34,  28, '#ffe2b4', 3.2, '#4480cf', '#f0e0c8', '#cfd9ec', '#b8a88c', 1.60, 0.65, 1.00],
  [0.82, 15,  48, '#ffa860', 3.0, '#4a6cb0', '#f8b87e', '#b9bcd8', '#a88a6c', 1.25, 0.50, 1.03],
  [0.91,  3,  62, '#ff7a3a', 1.6, '#33457f', '#f09058', '#8088ba', '#7a5c4a', 0.85, 0.30, 1.10],
  [1.00, -9,  74, '#ff7a3a', 0.0, '#121a3e', '#c0623f', '#3c4a8c', '#33303a', 0.55, 0.14, 1.20],
].map((k) => ({
  p: k[0], elev: k[1], turn: k[2], sunCol: new THREE.Color(k[3]), sun: k[4], top: new THREE.Color(k[5]),
  hor: new THREE.Color(k[6]), fillSky: new THREE.Color(k[7]), fillGround: new THREE.Color(k[8]), fill: k[9], env: k[10], exposure: k[11],
}));

function dayAt(p, out) {
  let i = 0;
  while (i < DAY.length - 2 && p > DAY[i + 1].p) i++;
  const a = DAY[i], b = DAY[i + 1];
  const t = smooth(a.p, b.p, p);
  for (const k of ['elev', 'turn', 'sun', 'fill', 'env', 'exposure']) out[k] = lerp(a[k], b[k], t);
  for (const k of ['sunCol', 'top', 'hor', 'fillSky', 'fillGround']) out[k].copy(a[k]).lerp(b[k], t);
  return out;
}

export function buildWorld(canvas, { big }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  // Never draw more than about 4.2 million pixels: a large retina window is the main cost of a frame.
  let qualityScale = 1, viewW = 1, viewH = 1;
  const applyRatio = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, big ? 2 : 1.6);
    const cap = Math.sqrt(4.2e6 / Math.max(1, viewW * viewH));
    renderer.setPixelRatio(Math.max(1, Math.min(dpr, cap) * qualityScale));
  };
  applyRatio();
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0xffffff, 0.0095);
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 900);
  camera.position.set(0, 1.6, START_Z);

  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();

  const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const tex = (cv, rx = 0, ry = 0) => {
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = maxAniso;
    if (rx) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry || rx); }
    return t;
  };
  const std = (o) => new THREE.MeshStandardMaterial({ roughness: 0.92, metalness: 0, ...o });
  const add = (mesh, { cast = false, receive = true } = {}) => { mesh.castShadow = cast; mesh.receiveShadow = receive; scene.add(mesh); return mesh; };

  const vLen = GATE_Z - END_Z;
  const vMid = (GATE_Z + END_Z) / 2;

  // ---------------------------------------------------------------- shared surfaces
  const wallCv = P.wallTexture(1024, WALL_H);
  const plasterCv = P.wallTexture(1024, WALL_H, false);
  const floorCv = P.floorTexture(1024);
  const teakCv = P.teakTexture(512);

  const mTeak = std({ map: tex(teakCv, 1, 2), roughness: 0.7 });
  const mTeakDark = std({ map: tex(teakCv, 2, 30), color: 0x8a7466, roughness: 0.8 });
  const mBasalt = std({ color: 0x3a3c40, roughness: 0.75 });
  const mGeru = std({ color: 0x7f3527, roughness: 1 });
  const mTile = std({ color: 0x9a4b33, roughness: 0.9 });
  const mBrass = new THREE.MeshStandardMaterial({ color: 0xc9a046, metalness: 1, roughness: 0.3 });
  const mStone = std({ color: 0x5d5f63, roughness: 0.82, flatShading: true });
  const flat = (cv, o = {}) => new THREE.MeshBasicMaterial({ map: tex(cv), transparent: true, depthWrite: false, ...o });
  const blobCv = P.blobShadowTexture();

  // ---------------------------------------------------------------- veranda: floor, wall, roof
  const floorW = 2.55 - WALL_X;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(floorW, vLen), std({ map: tex(floorCv, floorW / 3.2, vLen / 3.2), color: 0xe9e2d5, roughness: 0.68 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(WALL_X + floorW / 2, 0, vMid);
  add(floor);

  const footShade = new THREE.Mesh(new THREE.PlaneGeometry(1.5, vLen), flat(P.edgeShadowTexture()));
  footShade.rotation.x = -Math.PI / 2; footShade.position.set(WALL_X + 0.75, 0.004, vMid); scene.add(footShade);

  const plinth = new THREE.Mesh(new THREE.PlaneGeometry(vLen, -COURT_Y), mBasalt);
  plinth.rotation.y = Math.PI / 2; plinth.position.set(2.55, COURT_Y / 2, vMid);
  add(plinth);

  const wall = new THREE.Mesh(new THREE.PlaneGeometry(vLen, WALL_H), std({ map: tex(wallCv, vLen / WALL_H, 1), roughness: 0.96 }));
  wall.rotation.y = Math.PI / 2; wall.position.set(WALL_X, WALL_H / 2, vMid);
  add(wall);

  const ceilW = 3.35 - WALL_X + 0.2;
  const ceil = new THREE.Mesh(new THREE.BoxGeometry(ceilW, 0.08, vLen), mTeakDark);
  ceil.position.set(WALL_X - 0.2 + ceilW / 2, CEIL_Y + 0.04, vMid);
  add(ceil, { cast: true });

  for (const x of [COL_X, WALL_X + 0.08]) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.24, vLen), mTeak);
    beam.position.set(x, 3.06, vMid);
    add(beam, { cast: x === COL_X });
  }
  const fascia = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.22, vLen), mTeak);
  fascia.position.set(3.33, CEIL_Y - 0.08, vMid);
  add(fascia, { cast: true });

  const dummy = new THREE.Object3D();
  const instanced = (geo, mat, list, opts) => {
    const m = new THREE.InstancedMesh(geo, mat, list.length);
    list.forEach((fn, i) => { dummy.position.set(0, 0, 0); dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1); fn(dummy); dummy.updateMatrix(); m.setMatrixAt(i, dummy.matrix); });
    m.instanceMatrix.needsUpdate = true;
    return add(m, opts);
  };

  const joists = [];
  for (let z = GATE_Z - 0.6; z > END_Z + 0.3; z -= 0.9) joists.push((d) => d.position.set(WALL_X + ceilW / 2 - 0.2, CEIL_Y - 0.07, z));
  instanced(new THREE.BoxGeometry(ceilW - 0.1, 0.14, 0.09), mTeak, joists);

  // teak columns on stone bases, with the curved brackets of a wada
  const colZ = [];
  for (let z = GATE_Z - 1.6; z > END_Z + 1; z -= 3) colZ.push(z);
  const baseGeo = new THREE.CylinderGeometry(0.185, 0.275, 0.36, 4); baseGeo.rotateY(Math.PI / 4);
  instanced(baseGeo, mStone, colZ.map((z) => (d) => d.position.set(COL_X, 0.18, z)), { cast: true });
  instanced(new THREE.BoxGeometry(0.26, 0.07, 0.26), mTeak, colZ.flatMap((z) => [(d) => d.position.set(COL_X, 0.4, z), (d) => d.position.set(COL_X, 2.74, z)]));
  instanced(new THREE.CylinderGeometry(0.092, 0.118, 2.5, 8), mTeak, colZ.map((z) => (d) => { d.position.set(COL_X, 1.59, z); d.rotation.y = Math.PI / 8; }), { cast: true });
  instanced(new THREE.BoxGeometry(0.3, 0.1, 0.3), mTeak, colZ.map((z) => (d) => d.position.set(COL_X, 2.89, z)), { cast: true });
  const bs = new THREE.Shape();
  bs.moveTo(0, 0); bs.lineTo(0.66, 0); bs.lineTo(0.66, -0.05);
  bs.quadraticCurveTo(0.5, -0.22, 0.27, -0.27);
  bs.quadraticCurveTo(0.1, -0.32, 0.1, -0.56);
  bs.lineTo(0, -0.56); bs.closePath();
  const bracketGeo = new THREE.ExtrudeGeometry(bs, { depth: 0.08, bevelEnabled: false });
  bracketGeo.translate(0, 0, -0.04);
  const brackets = [];
  colZ.forEach((z) => {
    brackets.push((d) => { d.position.set(COL_X, 2.94, z); d.rotation.y = -Math.PI / 2; });
    brackets.push((d) => { d.position.set(COL_X, 2.94, z); d.rotation.y = Math.PI / 2; });
  });
  instanced(bracketGeo, mTeak, brackets, { cast: true });

  // ---------------------------------------------------------------- the two cusped arches
  const span = [-9, FAR_X + 0.5], archH = 9.5, half = 1.25, spring = 2.0, rise = 1.2;
  const archShape = new THREE.Shape();
  archShape.moveTo(span[0], 0); archShape.lineTo(span[1], 0); archShape.lineTo(span[1], archH); archShape.lineTo(span[0], archH); archShape.closePath();
  const hole = new THREE.Path();
  const onArch = (t) => {                       // t: 0 = left spring, 1 = right spring
    const a = Math.PI * (1 - t);
    const pointy = 1 + 0.16 * Math.pow(Math.sin(a), 6);
    return [Math.cos(a) * half, spring + Math.sin(a) * rise * pointy];
  };
  hole.moveTo(-half, 0); hole.lineTo(-half, spring);
  const foils = 9;
  for (let i = 0; i < foils; i++) {
    const [ax, ay] = onArch(i / foils), [bx, by] = onArch((i + 1) / foils);
    const mx = (ax + bx) / 2, my = (ay + by) / 2;
    const ox = mx, oy = my - spring, len = Math.hypot(ox, oy) || 1;
    hole.quadraticCurveTo(mx + (ox / len) * 0.2, my + (oy / len) * 0.2, bx, by);
  }
  hole.lineTo(half, 0); hole.closePath();
  archShape.holes.push(hole);
  const archGeo = new THREE.ExtrudeGeometry(archShape, { depth: 0.36, bevelEnabled: false, curveSegments: 10 });
  const mFacade = std({ map: tex(plasterCv, 1 / WALL_H), roughness: 0.96 });
  const coping = new THREE.BoxGeometry(span[1] - span[0] + 0.4, 0.16, 0.62);
  const bandL = new THREE.PlaneGeometry(-half - span[0], 0.62), bandR = new THREE.PlaneGeometry(span[1] - half, 0.62);
  for (const z of [GATE_Z, END_Z]) {
    const a = new THREE.Mesh(archGeo, mFacade);
    a.position.set(0, 0, z - 0.18);
    add(a);
    const cop = new THREE.Mesh(coping, mTile);
    cop.position.set((span[0] + span[1]) / 2, archH + 0.08, z); add(cop);
    const l = new THREE.Mesh(bandL, mGeru); l.position.set((span[0] - half) / 2, 0.31, z + 0.185); add(l);
    const r = new THREE.Mesh(bandR, mGeru); r.position.set((span[1] + half) / 2, 0.31, z + 0.185); add(r);
  }

  // ---------------------------------------------------------------- outside: forecourt, courtyard, far wing, hills
  const groundMat = (rx, ry, colour) => std({ map: tex(floorCv, rx, ry), color: colour, roughness: 0.9 });
  const fore = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), groundMat(60 / 3.2, 40 / 3.2, 0xd2cdc0));
  fore.rotation.x = -Math.PI / 2; fore.position.set(4, -0.002, GATE_Z + 20); add(fore);

  const rangoli = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 2.9), new THREE.MeshStandardMaterial({ map: tex(P.rangoliTexture(1024)), transparent: true, roughness: 1, depthWrite: false }));
  rangoli.rotation.x = -Math.PI / 2; rangoli.position.set(0, 0.006, GATE_Z + 2.5); add(rangoli);

  const courtW = FAR_X - 2.55;
  const court = new THREE.Mesh(new THREE.PlaneGeometry(courtW, vLen), groundMat(courtW / 3.2, vLen / 3.2, 0xa6a196));
  court.rotation.x = -Math.PI / 2; court.position.set(2.55 + courtW / 2, COURT_Y, vMid); add(court);

  const wing = new THREE.Mesh(new THREE.PlaneGeometry(vLen, 7.4), std({ map: tex(P.wingTexture(1024), vLen / 8, 1) }));
  wing.rotation.y = -Math.PI / 2; wing.position.set(FAR_X, COURT_Y + 3.7, vMid); add(wing, { receive: false });
  const wingRoof = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.14, vLen), mTile);
  wingRoof.position.set(FAR_X - 0.7, COURT_Y + 7.55, vMid); wingRoof.rotation.z = 0.36; add(wingRoof, { receive: false });

  // tulsi vrindavan: the planter that stands in the courtyard of every wada
  const mLime = std({ color: 0xe7e8e1 }), mLeaf = std({ color: 0x5f7a4c, roughness: 1 }), mLeaf2 = std({ color: 0x4a6641, roughness: 1 });
  const leafGeo = new THREE.IcosahedronGeometry(1, 1);
  const tulsi = (x, z) => {
    const g = new THREE.Group();
    const part = (w, h, y, m) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), m); b.position.y = y; b.castShadow = true; b.receiveShadow = true; g.add(b); };
    part(1.3, 0.3, 0.15, mGeru); part(0.9, 0.7, 0.65, mLime); part(1.05, 0.12, 1.06, mGeru);
    for (let i = 0; i < 6; i++) {
      const s = new THREE.Mesh(leafGeo, i % 2 ? mLeaf : mLeaf2);
      const a = (i / 6) * Math.PI * 2;
      s.scale.setScalar(0.2 + (i % 3) * 0.05); s.position.set(Math.cos(a) * 0.17, 1.32 + (i % 3) * 0.15, Math.sin(a) * 0.17);
      g.add(s);
    }
    g.position.set(x, COURT_Y, z); scene.add(g);
  };
  // chafa (frangipani) trees: a short trunk, three limbs, and a broad canopy of small round masses
  const mLeaf3 = std({ color: 0x7c9160, roughness: 1 });
  const mBark = std({ color: 0x7b6f62, roughness: 1 });
  const leaves = [[], [], []];
  const up = new THREE.Vector3(0, 1, 0), va = new THREE.Vector3(), vb = new THREE.Vector3();
  const limb = (ax, ay, az, bx, by, bz, rad) => {
    va.set(ax, ay, az); vb.set(bx, by, bz);
    const len = va.distanceTo(vb);
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rad * 0.68, rad, len, 7), mBark);
    m.position.copy(va).add(vb).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(up, vb.clone().sub(va).normalize());
    add(m, { cast: true });
  };
  const leaf = (x, y, z, sx, sy, k) => leaves[k].push((d) => { d.position.set(x, y, z); d.scale.set(sx, sy, sx); });
  const tree = (x, z, seed) => {
    const r = P.rng(seed);
    const top = [x + (r() - 0.5) * 0.5, COURT_Y + 2.0 + r() * 0.5, z + (r() - 0.5) * 0.5];
    limb(x, COURT_Y, z, ...top, 0.19);
    for (let b = 0; b < 3; b++) {
      const a = (b / 3) * Math.PI * 2 + r() * 0.8, reach = 0.9 + r() * 0.7;
      const end = [top[0] + Math.cos(a) * reach, top[1] + 1.0 + r() * 0.6, top[2] + Math.sin(a) * reach];
      limb(...top, ...end, 0.1);
      for (let i = 0; i < 10; i++) {
        const aa = r() * Math.PI * 2, rr = r() * 1.0, s0 = 0.38 + r() * 0.42;
        leaf(end[0] + Math.cos(aa) * rr, end[1] + 0.15 + (r() - 0.35) * 0.9, end[2] + Math.sin(aa) * rr, s0, s0 * 0.78, Math.floor(r() * 3));
      }
    }
    for (let i = 0; i < 7; i++) { const aa = r() * Math.PI * 2, rr = r() * 0.8, s0 = 0.5 + r() * 0.35; leaf(top[0] + Math.cos(aa) * rr, top[1] + 1.5 + r() * 0.6, top[2] + Math.sin(aa) * rr, s0, s0 * 0.8, Math.floor(r() * 3)); }
  };
  tulsi(9.5, lerp(GATE_Z, END_Z, 0.2)); tulsi(9.5, lerp(GATE_Z, END_Z, 0.68));
  [[7.4, 0.045, 3], [9.2, 0.2, 4], [7.8, 0.36, 5], [10.4, 0.5, 6], [7.2, 0.62, 8], [9.0, 0.78, 9], [7.9, 0.93, 13]].forEach(([x, t, seed]) => tree(x, lerp(GATE_Z, END_Z, t), seed));

  // terracotta pots with shrubs along the edge of the veranda
  const potProf = [[0.0, 0], [0.11, 0], [0.16, 0.05], [0.2, 0.22], [0.18, 0.32], [0.15, 0.35], [0.17, 0.39], [0.13, 0.39]].map(([x, y]) => new THREE.Vector2(x, y));
  const potZ = colZ.filter((z, i) => i % 2 === 1).map((z) => z - 1.5);
  instanced(new THREE.LatheGeometry(potProf, 14), std({ color: 0xa65c3e, roughness: 0.85 }), potZ.map((z) => (d) => d.position.set(2.3, 0, z)), { cast: true });
  const pr = P.rng(77);
  potZ.forEach((z) => { for (let i = 0; i < 7; i++) { const s0 = 0.09 + pr() * 0.08; leaf(2.3 + (pr() - 0.5) * 0.26, 0.47 + pr() * 0.3, z + (pr() - 0.5) * 0.26, s0, s0, Math.floor(pr() * 3)); } });
  const leafBall = new THREE.SphereGeometry(1, 14, 10);
  leaves.forEach((list, k) => instanced(leafBall, [mLeaf, mLeaf2, mLeaf3][k], list, { cast: true }));

  // beyond the last arch: stone steps down to a lake, and the Sahyadri hills
  const ghat = new THREE.Mesh(new THREE.PlaneGeometry(60, 21), groundMat(60 / 3.2, 21 / 3.2, 0xbdb7a8));
  ghat.rotation.x = -Math.PI / 2; ghat.position.set(4, -0.004, END_Z - 10.5); add(ghat);
  const lake = new THREE.Mesh(new THREE.PlaneGeometry(1400, 400), new THREE.MeshBasicMaterial({ color: 0xffffff }));
  lake.rotation.x = -Math.PI / 2; lake.position.set(0, -0.35, END_Z - 207); scene.add(lake);
  // the path of the low sun on the water
  const shaftCv = P.shaftTexture();
  const glitterGeo = new THREE.PlaneGeometry(9, 240); glitterGeo.rotateX(-Math.PI / 2); glitterGeo.translate(0, 0, -128);
  const glitter = new THREE.Mesh(glitterGeo, flat(shaftCv, { blending: THREE.AdditiveBlending, fog: false, opacity: 0 }));
  glitter.position.set(0, -0.33, END_Z - 21); scene.add(glitter);
  // deepmala: the stone lamp tower that stands outside temples in Maharashtra
  const TOWER = [2.0, END_Z - 15];
  const towerBase = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.4, 1.1), mBasalt); towerBase.position.set(TOWER[0], 0.2, TOWER[1]); add(towerBase, { cast: true });
  const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.36, 3.5, 8), std({ color: 0x4a4c51, roughness: 0.85, flatShading: true }));
  tower.position.set(TOWER[0], 2.15, TOWER[1]); add(tower, { cast: true });
  const kalash = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 8), mBrass); kalash.position.set(TOWER[0], 4.02, TOWER[1]); add(kalash);
  const towerFlames = [];
  for (let row = 0; row < 9; row++) for (let k = 0; k < 8; k++) {
    const y = 0.75 + row * 0.34, rad = lerp(0.36, 0.15, (y - 0.4) / 3.5) + 0.05, a = (k / 8) * Math.PI * 2 + (row % 2) * Math.PI / 8;
    towerFlames.push((d) => d.position.set(TOWER[0] + Math.cos(a) * rad, y, TOWER[1] + Math.sin(a) * rad));
  }
  const towerLights = instanced(new THREE.SphereGeometry(0.03, 6, 5), new THREE.MeshBasicMaterial({ color: 0xffb961, fog: false, transparent: true, opacity: 0 }), towerFlames, { receive: false });
  const towerGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex(P.glowTexture()), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0, fog: false }));
  towerGlow.position.set(TOWER[0], 2.2, TOWER[1]); towerGlow.scale.set(3.0, 5.0, 1); scene.add(towerGlow);
  const ridges = [[110, 13, 0.0], [170, 24, 0.45], [260, 40, 0.8]].map(([dist, h, far], i) => {
    const m = new THREE.MeshBasicMaterial({ map: tex(P.ridgeTexture(17 + i * 9)), transparent: true, fog: false, depthWrite: false });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(dist * 9, h), m);
    mesh.position.set(0, h / 2 - 1.5, END_Z - dist); mesh.renderOrder = -5 + i * -1;
    mesh.userData.far = far; scene.add(mesh);
    const mirror = new THREE.Mesh(mesh.geometry, m.clone());       // its reflection in the lake
    mirror.material.opacity = 0.45;
    mirror.scale.y = -0.8; mirror.position.set(0, -0.36 - (h / 2 - 1.5) * 0.8 - 0.6, END_Z - dist); mirror.renderOrder = mesh.renderOrder;
    mesh.userData.mirror = mirror; scene.add(mirror);
    return mesh;
  });

  // ---------------------------------------------------------------- exhibits
  const targets = [];        // meshes that can be clicked
  const frames = [];
  const arts = [];
  const frameMatBase = std({ map: tex(teakCv, 1, 1), roughness: 0.6 });
  const frameShadowMat = flat(P.frameShadowTexture(), { opacity: 0.6 });
  exhibits.forEach((ex) => {
    const map = tex(P.artFor(ex, big));
    let art;
    if (ex.wide) {
      art = new THREE.Mesh(new THREE.PlaneGeometry(ex.w, ex.h), new THREE.MeshStandardMaterial({ map, transparent: true, roughness: 1, depthWrite: false, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0 }));
      art.position.set(WALL_X + 0.012, 1.78, ex.z);
      frames.push(null);
    } else {
      const fm = frameMatBase.clone();
      const frame = new THREE.Mesh(new THREE.BoxGeometry(0.07, ex.h + 0.13, ex.w + 0.13), fm);
      frame.position.set(WALL_X + 0.035, 1.72, ex.z);
      add(frame, { cast: false });
      frames.push(frame);
      const sh = new THREE.Mesh(new THREE.PlaneGeometry((ex.w + 0.13) / 0.6, (ex.h + 0.13) / 0.6), frameShadowMat);
      sh.rotation.y = Math.PI / 2; sh.position.set(WALL_X + 0.006, 1.72 - 0.07, ex.z - 0.03); scene.add(sh);
      art = new THREE.Mesh(new THREE.PlaneGeometry(ex.w, ex.h), new THREE.MeshStandardMaterial({ map, roughness: 0.88, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0 }));
      art.position.set(WALL_X + 0.074, 1.72, ex.z);
    }
    art.rotation.y = Math.PI / 2;
    art.userData.index = ex.index;
    add(art);
    targets.push(art); arts.push(art);
  });

  // small arched niches (devli) between the plates, each with a brass diya that is lit at dusk
  const nicheZ = [];
  for (let i = 0; i < exhibits.length - 1; i++) {
    const a = exhibits[i], b = exhibits[i + 1];
    if (a.chapter === b.chapter) nicheZ.push((a.z - a.w / 2 + b.z + b.w / 2) / 2);
  }
  const nicheGeo = new THREE.PlaneGeometry(0.46, 0.61); nicheGeo.rotateY(Math.PI / 2);
  instanced(nicheGeo, new THREE.MeshStandardMaterial({ map: tex(P.nicheTexture()), transparent: true, roughness: 1, depthWrite: false }), nicheZ.map((z) => (d) => d.position.set(WALL_X + 0.006, 1.5, z)));
  instanced(new THREE.BoxGeometry(0.09, 0.022, 0.36), mLime, nicheZ.map((z) => (d) => d.position.set(WALL_X + 0.045, 1.209, z)), { cast: true });
  const diyaProf = [[0, 0], [0.03, 0], [0.056, 0.018], [0.062, 0.036], [0.05, 0.036], [0.02, 0.02], [0, 0.02]].map(([x, y]) => new THREE.Vector2(x, y));
  instanced(new THREE.LatheGeometry(diyaProf, 12), mBrass, nicheZ.map((z) => (d) => d.position.set(WALL_X + 0.058, 1.22, z)));
  const nicheGlowGeo = new THREE.PlaneGeometry(0.7, 0.7); nicheGlowGeo.rotateY(Math.PI / 2);
  const nicheGlow = instanced(nicheGlowGeo, flat(P.glowTexture(), { blending: THREE.AdditiveBlending, fog: false, opacity: 0 }), nicheZ.map((z) => (d) => d.position.set(WALL_X + 0.075, 1.33, z)), { receive: false });

  // the last words, painted on the wall before the final arch
  const closingMap = tex(P.closingArt(['Thank you for walking with me.', 'Now, let’s talk.'], big ? 1750 : 1100));
  const closing = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 1.5), new THREE.MeshStandardMaterial({ map: closingMap, transparent: true, roughness: 1, depthWrite: false, emissive: 0xffffff, emissiveMap: closingMap, emissiveIntensity: 0 }));
  closing.rotation.y = Math.PI / 2; closing.position.set(WALL_X + 0.012, 1.74, END_Z + 10.6); add(closing);

  // hanging boards that name each chapter
  const boardGeo = new THREE.BoxGeometry(1.9, 0.38, 0.045);
  const rodGeo = new THREE.CylinderGeometry(0.011, 0.011, 0.3, 6);
  const mIron = std({ color: 0x25221f, roughness: 0.6, metalness: 0.6 });
  stops.forEach((s) => {
    const face = std({ map: tex(P.signTexture(s.title)), roughness: 0.75 });
    const board = new THREE.Mesh(boardGeo, [mTeak, mTeak, mTeak, mTeak, face, mTeak]);
    board.position.set(0, 2.8, s.signZ); add(board, { cast: true });
    for (const x of [-0.8, 0.8]) { const rod = new THREE.Mesh(rodGeo, mIron); rod.position.set(x, 3.14, s.signZ); add(rod); }
  });

  // ---------------------------------------------------------------- brass lamps (samai)
  const lampAt = [[-1.85, GATE_Z + 0.75, 1], [1.85, GATE_Z + 0.75, 1], [-1.75, END_Z + 0.7, 1], [1.75, END_Z + 0.7, 1]];
  stops.forEach((s) => { lampAt.push([WALL_X + 0.3, s.signZ - 0.9, 0.84], [COL_X - 0.36, s.signZ - 0.9, 0.84]); });
  const prof = [[0.17, 0], [0.175, 0.03], [0.1, 0.07], [0.05, 0.13], [0.034, 0.25], [0.062, 0.3], [0.03, 0.36], [0.024, 0.8], [0.056, 0.85], [0.03, 0.9],
    [0.028, 1.0], [0.13, 1.06], [0.155, 1.1], [0.14, 1.115], [0.05, 1.09], [0.02, 1.13], [0.036, 1.2], [0.0, 1.3]].map(([x, y]) => new THREE.Vector2(x, y));
  instanced(new THREE.LatheGeometry(prof, 20), mBrass, lampAt.map(([x, z, k]) => (d) => { d.position.set(x, 0, z); d.scale.setScalar(k); }), { cast: true });
  // soft contact shadows under lamps, columns and pots
  const blobGeo = new THREE.PlaneGeometry(1, 1); blobGeo.rotateX(-Math.PI / 2);
  instanced(blobGeo, flat(blobCv), [
    ...lampAt.map(([x, z, k]) => (d) => { d.position.set(x, 0.005, z); d.scale.setScalar(0.75 * k); }),
    ...colZ.map((z) => (d) => { d.position.set(COL_X, 0.005, z); d.scale.setScalar(1.0); }),
    ...potZ.map((z) => (d) => { d.position.set(2.3, 0.005, z); d.scale.setScalar(0.62); }),
  ], { receive: false });
  const glowMap = tex(P.glowTexture());
  const flames = lampAt.map(([x, z, k]) => {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowMap, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0, fog: false }));
    sp.position.set(x, 1.2 * k, z); sp.scale.setScalar(0.01); sp.userData.k = k; scene.add(sp);
    return sp;
  });
  const lampOrder = lampAt.map((_, i) => i);
  const lampLights = [0, 1, 2].map(() => { const l = new THREE.PointLight(0xffc084, 0, 11, 1.7); scene.add(l); return l; });

  // ---------------------------------------------------------------- sunbeams, dust, vignette
  // Each gap between two columns lets in a slab of sunlight. It is drawn as a few faint sheets
  // that run from the opening along the direction of the sun until they meet the floor or the wall.
  const SHEETS = [0.7, 1.4, 2.1, 2.8];
  const shaftPos = new Float32Array(SHEETS.length * 12), shaftUv = [], shaftIdx = [];
  SHEETS.forEach((_, k) => { shaftUv.push(0, 1, 1, 1, 1, 0, 0, 0); shaftIdx.push(k * 4, k * 4 + 1, k * 4 + 2, k * 4, k * 4 + 2, k * 4 + 3); });
  const shaftGeo = new THREE.BufferGeometry();
  shaftGeo.setAttribute('position', new THREE.BufferAttribute(shaftPos, 3));
  shaftGeo.setAttribute('uv', new THREE.Float32BufferAttribute(shaftUv, 2));
  shaftGeo.setIndex(shaftIdx);
  const shaftMat = flat(shaftCv, { blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false, opacity: 0 });
  const shafts = instanced(shaftGeo, shaftMat, colZ.slice(0, -1).map((z) => (d) => d.position.set(0, 0, z)), { receive: false });
  shafts.frustumCulled = false;
  function aimShafts(d) {
    const dx = Math.max(d.x, 0.05), dy = Math.max(d.y, 0.02);
    SHEETS.forEach((y0, k) => {
      const t = Math.min(y0 / dy, (COL_X - WALL_X) / dx);
      const ex = COL_X - d.x * t, ey = y0 - d.y * t, ez = -d.z * t;
      shaftPos.set([COL_X, y0, -0.22, COL_X, y0, -2.78, ex, ey, -2.78 + ez, ex, ey, -0.22 + ez], k * 12);
    });
    shaftGeo.attributes.position.needsUpdate = true;
  }

  const DUST = 520, dustPos = [], dustSeed = [];
  const dr = P.rng(5);
  for (let i = 0; i < DUST; i++) { dustPos.push(lerp(WALL_X + 0.1, COL_X + 0.5, dr()), 0.15 + dr() * 2.9, dr() * 18); dustSeed.push(dr()); }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.Float32BufferAttribute(dustPos, 3));
  dustGeo.setAttribute('seed', new THREE.Float32BufferAttribute(dustSeed, 1));
  const dustU = { sunDir: { value: new THREE.Vector3() }, camZ: { value: 0 }, time: { value: 0 }, scale: { value: 10 }, colour: { value: new THREE.Color() }, strength: { value: 0 } };
  const dust = new THREE.Points(dustGeo, new THREE.ShaderMaterial({
    uniforms: dustU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `uniform vec3 sunDir; uniform float camZ; uniform float time; uniform float scale; attribute float seed; varying float vLit; varying float vIn;
      void main(){
        vec3 p = position;
        p.z = camZ + 3.0 - mod(camZ + 3.0 - p.z, 18.0);
        p.x += sin(time * 0.13 + seed * 40.0) * 0.22; p.y += sin(time * 0.09 + seed * 71.0) * 0.18; p.z += cos(time * 0.11 + seed * 23.0) * 0.2;
        float lit = 0.0;
        if (sunDir.x > 0.04 && sunDir.y > 0.0) {            // is this speck inside a beam? follow it back towards the sun
          float t = (${COL_X.toFixed(2)} - p.x) / sunDir.x;
          float y1 = p.y + t * sunDir.y, z1 = p.z + t * sunDir.z;
          float y2 = y1 + (1.13 / sunDir.x) * sunDir.y;
          float zc = mod(z1 - ${(GATE_Z - 1.6).toFixed(2)} + 1.5, 3.0) - 1.5;
          lit = step(0.0, y1) * step(y1, 2.94) * step(y2, 3.2) * step(0.14, abs(zc));
        }
        float inside = step(p.z, ${(GATE_Z - 0.5).toFixed(2)}) * step(${(END_Z + 0.5).toFixed(2)}, p.z);
        vLit = lit * inside; vIn = inside;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = min(scale * (0.5 + seed * 0.8) / max(0.8, -mv.z), scale * 0.7);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `uniform vec3 colour; uniform float strength; varying float vLit; varying float vIn;
      void main(){ float a = smoothstep(0.5, 0.08, length(gl_PointCoord - 0.5)); gl_FragColor = vec4(colour, a * (0.02 + 0.5 * vLit) * strength * vIn); }`,
  }));
  dust.frustumCulled = false; scene.add(dust);

  const vignette = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    transparent: true, depthTest: false, depthWrite: false, fog: false,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: 'varying vec2 vUv; void main(){ vec2 q = vUv - 0.5; float a = smoothstep(0.4, 0.86, length(q * vec2(1.0, 0.92))) * 0.36; gl_FragColor = vec4(0.07, 0.045, 0.03, a); }',
  }));
  vignette.renderOrder = 1000; vignette.frustumCulled = false; scene.add(vignette);

  // ---------------------------------------------------------------- sun, sky, stars
  const sun = new THREE.DirectionalLight(0xffffff, 3);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(big ? 2048 : 1024);
  Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 17, bottom: -17, near: 1, far: 120 });
  sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.035;
  scene.add(sun, sun.target);
  const fill = new THREE.HemisphereLight(0xffffff, 0x888888, 1);
  scene.add(fill);

  const skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunCol: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3(1, 0.3, 0) }, spread: { value: 0.36 }, time: { value: 0 }, night: { value: 0 } };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(500, 32, 16), new THREE.ShaderMaterial({
    uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position.z = gl_Position.w; }',
    fragmentShader: `uniform vec3 top; uniform vec3 hor; uniform vec3 sunCol; uniform vec3 sunDir; uniform float spread; uniform float time; uniform float night; varying vec3 vDir;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y); }
      float fbm(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++) { s += a * noise(p); p = p * 2.03 + vec2(17.0, 9.0); a *= 0.5; } return s; }
      void main(){
        vec3 d = normalize(vDir);
        vec3 col = mix(hor, top, pow(clamp(d.y, 0.0, 1.0), spread));
        col = mix(col, hor * 0.9, smoothstep(0.0, -0.3, d.y));
        float s = max(dot(d, normalize(sunDir)), 0.0);
        col += sunCol * (pow(s, 1400.0) * 5.0 + pow(s, 40.0) * 0.3 + pow(s, 5.0) * 0.1);
        if (d.y > 0.0) {                                   // thin, high cloud, stretched by the wind
          vec2 cp = d.xz / (d.y + 0.14) * 0.42 + vec2(time * 0.0035, 0.0);
          float c = smoothstep(0.5, 0.86, fbm(cp * vec2(0.8, 2.4))) * smoothstep(0.015, 0.2, d.y);
          vec3 cc = mix(hor, vec3(1.0), 0.6 * (1.0 - night)) + sunCol * (0.18 + 0.5 * pow(s, 3.0));
          col = mix(col, cc, c * 0.62);
        }
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  sky.renderOrder = -10; sky.frustumCulled = false; scene.add(sky);

  const starPos = [];
  const sr = P.rng(99);
  for (let i = 0; i < 460; i++) {
    const a = sr() * Math.PI * 2, y = 0.08 + sr() * 0.9, rr = Math.sqrt(1 - y * y);
    starPos.push(Math.cos(a) * rr * 480, y * 480, Math.sin(a) * rr * 480);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPos, 3));
  const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xfff3da, size: 1.7, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false }));
  stars.renderOrder = -9; stars.frustumCulled = false; scene.add(stars);

  // ---------------------------------------------------------------- per-frame updates
  const now = { sunCol: new THREE.Color(), top: new THREE.Color(), hor: new THREE.Color(), fillSky: new THREE.Color(), fillGround: new THREE.Color() };
  const dir = new THREE.Vector3(), aim = new THREE.Vector3();
  const tmp = new THREE.Color();
  let hovered = -1, activeIdx = -1, beamsOn = true;

  function setDay(p, time) {
    dayAt(p, now);
    const e = THREE.MathUtils.degToRad(now.elev), a = THREE.MathUtils.degToRad(now.turn);
    dir.set(Math.cos(e) * Math.cos(a), Math.sin(e), -Math.cos(e) * Math.sin(a));
    const night = smooth(8, -6, now.elev);

    const tz = Math.round((camera.position.z - 3) / 0.5) * 0.5;
    sun.target.position.set(1, 0, tz);
    aim.copy(dir); if (aim.y < 0.03) aim.setY(0.03).normalize();
    sun.position.copy(sun.target.position).addScaledVector(aim, 60);
    sun.color.copy(now.sunCol); sun.intensity = now.sun * smooth(-1, 5, now.elev);
    sun.visible = sun.intensity > 0.02;
    fill.color.copy(now.fillSky); fill.groundColor.copy(now.fillGround); fill.intensity = now.fill;
    scene.environmentIntensity = now.env;
    renderer.toneMappingExposure = now.exposure;

    skyU.top.value.copy(now.top); skyU.hor.value.copy(now.hor); skyU.sunCol.value.copy(now.sunCol).multiplyScalar(smooth(-6, 3, now.elev)); skyU.sunDir.value.copy(dir); skyU.spread.value = lerp(0.36, 0.2, night); skyU.time.value = time; skyU.night.value = night;
    scene.fog.color.copy(now.hor);
    sky.position.copy(camera.position); stars.position.copy(camera.position);
    stars.material.opacity = night * 0.9;
    ridges.forEach((r) => { tmp.copy(now.top).multiplyScalar(0.5).lerp(now.hor, 0.14 + r.userData.far * 0.42); r.material.color.copy(tmp); r.userData.mirror.material.color.copy(tmp); });
    lake.material.color.copy(now.top).lerp(now.hor, 0.3).multiplyScalar(0.82);
    const low = smooth(-7, 1, now.elev) * (1 - smooth(10, 22, now.elev));       // the sun is near the horizon
    glitter.rotation.y = Math.atan2(-dir.x, -dir.z);
    glitter.material.color.copy(now.sunCol); glitter.material.opacity = low * 0.5;

    // sunbeams are strongest when the sun is low, and gone at night
    const beam = smooth(0.5, 7, now.elev) * (1 - 0.7 * smooth(26, 46, now.elev));
    if (beam > 0.001) aimShafts(dir);
    shaftMat.color.copy(now.sunCol); shaftMat.opacity = beam * 0.1; shafts.visible = beamsOn && beam > 0.001;
    dustU.sunDir.value.copy(dir); dustU.camZ.value = camera.position.z; dustU.time.value = time;
    dustU.colour.value.copy(now.sunCol).lerp(tmp.set(0xffffff), 0.55); dustU.strength.value = smooth(1, 9, now.elev) * 0.8; dustU.scale.value = renderer.getPixelRatio() * 7;

    // plates glow a little after dark so they stay readable
    const glow = night * 0.34;
    closing.material.emissiveIntensity = glow;
    arts.forEach((m, i) => { m.material.emissiveIntensity = glow + (i === hovered ? 0.06 : 0) + (i === activeIdx ? 0.045 : 0); });

    // lamps: lit from sunset onwards; three real lights follow the nearest flames
    const lit = smooth(0.25, 0.85, night);
    if (lit > 0.001) {
      const cz = camera.position.z - 2;
      lampOrder.sort((m, n) => Math.abs(lampAt[m][1] - cz) - Math.abs(lampAt[n][1] - cz));
      lampLights.forEach((l, k) => { const i = lampOrder[k]; l.position.set(lampAt[i][0], 1.3 * lampAt[i][2], lampAt[i][1]); l.intensity = lit * 4.2; });
    } else lampLights.forEach((l) => { l.intensity = 0; });
    towerLights.material.opacity = lit; towerLights.visible = lit > 0.01;
    towerGlow.material.opacity = lit * 0.3;
    nicheGlow.material.opacity = lit * 0.9; nicheGlow.visible = lit > 0.01;
    flames.forEach((f, i) => {
      const flick = 1 + Math.sin(time * 9 + i * 2.1) * 0.06 + Math.sin(time * 23 + i) * 0.03;
      f.material.opacity = lit; f.scale.setScalar(Math.max(0.01, 0.56 * f.userData.k * lit * flick));
    });
    return { night, lit };
  }

  function setHover(i) {
    if (i === hovered) return;
    hovered = i;
    frames.forEach((f, k) => { if (f) { f.material.emissive.setHex(k === i ? 0xc39b3f : 0x000000); f.material.emissiveIntensity = k === i ? 0.45 : 0; } });
  }

  // Called when the device cannot keep up: trade a little finish for a smooth walk.
  function degrade(level) {
    if (level === 1) qualityScale = 0.8;                       // first, a slightly softer picture
    if (level === 2) {                                         // then softer again, with a smaller shadow map
      qualityScale = 0.64;
      sun.shadow.mapSize.setScalar(1024);
      if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; }
    }
    if (level >= 3) { beamsOn = false; dust.visible = false; }  // last, give up the sunbeams and dust
    applyRatio();
    renderer.setSize(viewW, viewH, false);
  }

  function resize(w, h) {
    viewW = w; viewH = h;
    applyRatio();
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w / h < 0.8 ? 64 : w / h < 1.25 ? 54 : 46;
    camera.updateProjectionMatrix();
  }

  return { renderer, scene, camera, targets, setDay, setHover, setActive: (i) => { activeIdx = i; }, degrade, resize, render: () => renderer.render(scene, camera) };
}
