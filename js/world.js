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
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, big ? 2 : 1.6));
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

  // ---------------------------------------------------------------- veranda: floor, wall, roof
  const floorW = 2.55 - WALL_X;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(floorW, vLen), std({ map: tex(floorCv, floorW / 3.2, vLen / 3.2), roughness: 0.78 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(WALL_X + floorW / 2, 0, vMid);
  add(floor);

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
  instanced(new THREE.BoxGeometry(0.38, 0.34, 0.38), mBasalt, colZ.map((z) => (d) => d.position.set(COL_X, 0.17, z)), { cast: true });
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
  const bandL = new THREE.PlaneGeometry(-half - span[0], 0.8), bandR = new THREE.PlaneGeometry(span[1] - half, 0.8);
  for (const z of [GATE_Z, END_Z]) {
    const a = new THREE.Mesh(archGeo, mFacade);
    a.position.set(0, 0, z - 0.18);
    add(a, { cast: z === END_Z });
    const cop = new THREE.Mesh(coping, mTile);
    cop.position.set((span[0] + span[1]) / 2, archH + 0.08, z); add(cop);
    const l = new THREE.Mesh(bandL, mGeru); l.position.set((span[0] - half) / 2, 0.4, z + 0.185); add(l);
    const r = new THREE.Mesh(bandR, mGeru); r.position.set((span[1] + half) / 2, 0.4, z + 0.185); add(r);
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
  // chafa (frangipani) tree
  const tree = (x, z, seed) => {
    const r = P.rng(seed);
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.22, 2.6, 7), std({ color: 0x77695a }));
    trunk.position.y = 1.3; trunk.rotation.z = 0.08; trunk.castShadow = true; g.add(trunk);
    for (let i = 0; i < 11; i++) {
      const s = new THREE.Mesh(leafGeo, i % 2 ? mLeaf : mLeaf2);
      const a = r() * Math.PI * 2, rad = 0.4 + r() * 1.4;
      s.scale.set(0.7 + r() * 0.6, 0.5 + r() * 0.4, 0.7 + r() * 0.6);
      s.position.set(Math.cos(a) * rad, 2.9 + r() * 1.5, Math.sin(a) * rad);
      s.castShadow = true; g.add(s);
    }
    g.position.set(x, COURT_Y, z); scene.add(g);
  };
  tulsi(9.5, lerp(GATE_Z, END_Z, 0.2)); tulsi(9.5, lerp(GATE_Z, END_Z, 0.68));
  tree(7.2, lerp(GATE_Z, END_Z, 0.08), 3); tree(8.4, lerp(GATE_Z, END_Z, 0.42), 5);
  tree(7.0, lerp(GATE_Z, END_Z, 0.6), 8); tree(8.0, lerp(GATE_Z, END_Z, 0.9), 13);

  // beyond the last arch: stone steps down to a lake, and the Sahyadri hills
  const ghat = new THREE.Mesh(new THREE.PlaneGeometry(60, 7), groundMat(60 / 3.2, 7 / 3.2, 0xbdb7a8));
  ghat.rotation.x = -Math.PI / 2; ghat.position.set(4, -0.004, END_Z - 3.5); add(ghat);
  const lake = new THREE.Mesh(new THREE.PlaneGeometry(1400, 400), new THREE.MeshBasicMaterial({ color: 0xffffff }));
  lake.rotation.x = -Math.PI / 2; lake.position.set(0, -0.35, END_Z - 207); scene.add(lake);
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
      art = new THREE.Mesh(new THREE.PlaneGeometry(ex.w, ex.h), new THREE.MeshStandardMaterial({ map, roughness: 0.88, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0 }));
      art.position.set(WALL_X + 0.074, 1.72, ex.z);
    }
    art.rotation.y = Math.PI / 2;
    art.userData.index = ex.index;
    add(art);
    targets.push(art); arts.push(art);
  });

  // hanging boards that name each chapter
  const boardGeo = new THREE.BoxGeometry(2.7, 0.54, 0.05);
  const rodGeo = new THREE.CylinderGeometry(0.012, 0.012, 0.42, 6);
  const mIron = std({ color: 0x25221f, roughness: 0.6, metalness: 0.6 });
  stops.forEach((s) => {
    const face = std({ map: tex(P.signTexture(s.title)), roughness: 0.75 });
    const board = new THREE.Mesh(boardGeo, [mTeak, mTeak, mTeak, mTeak, face, mTeak]);
    board.position.set(0, 2.62, s.signZ); add(board, { cast: true });
    for (const x of [-1.15, 1.15]) { const rod = new THREE.Mesh(rodGeo, mIron); rod.position.set(x, 3.09, s.signZ); add(rod); }
  });

  // ---------------------------------------------------------------- brass lamps (samai)
  const lampAt = [[-1.85, GATE_Z + 0.75], [1.85, GATE_Z + 0.75], [-1.75, END_Z + 0.7], [1.75, END_Z + 0.7]];
  stops.forEach((s) => { lampAt.push([WALL_X + 0.42, s.signZ - 0.25], [COL_X - 0.5, s.signZ - 0.25]); });
  const prof = [[0.17, 0], [0.175, 0.03], [0.1, 0.07], [0.05, 0.13], [0.034, 0.25], [0.062, 0.3], [0.03, 0.36], [0.024, 0.8], [0.056, 0.85], [0.03, 0.9],
    [0.028, 1.0], [0.13, 1.06], [0.155, 1.1], [0.14, 1.115], [0.05, 1.09], [0.02, 1.13], [0.036, 1.2], [0.0, 1.3]].map(([x, y]) => new THREE.Vector2(x, y));
  instanced(new THREE.LatheGeometry(prof, 20), mBrass, lampAt.map(([x, z]) => (d) => d.position.set(x, 0, z)), { cast: true });
  const glowMap = tex(P.glowTexture());
  const flames = lampAt.map(([x, z]) => {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowMap, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0, fog: false }));
    sp.position.set(x, 1.19, z); sp.scale.setScalar(0.01); scene.add(sp);
    return sp;
  });
  const lampLights = [0, 1, 2].map(() => { const l = new THREE.PointLight(0xffc084, 0, 11, 1.7); scene.add(l); return l; });

  // ---------------------------------------------------------------- sun, sky, stars
  const sun = new THREE.DirectionalLight(0xffffff, 3);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(big ? 2048 : 1024);
  Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 17, bottom: -17, near: 1, far: 120 });
  sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.035;
  scene.add(sun, sun.target);
  const fill = new THREE.HemisphereLight(0xffffff, 0x888888, 1);
  scene.add(fill);

  const skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunCol: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3(1, 0.3, 0) }, spread: { value: 0.36 } };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(500, 32, 16), new THREE.ShaderMaterial({
    uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position.z = gl_Position.w; }',
    fragmentShader: `uniform vec3 top; uniform vec3 hor; uniform vec3 sunCol; uniform vec3 sunDir; uniform float spread; varying vec3 vDir;
      void main(){
        vec3 d = normalize(vDir);
        vec3 col = mix(hor, top, pow(clamp(d.y, 0.0, 1.0), spread));
        col = mix(col, hor * 0.9, smoothstep(0.0, -0.3, d.y));
        float s = max(dot(d, normalize(sunDir)), 0.0);
        col += sunCol * (pow(s, 1400.0) * 5.0 + pow(s, 40.0) * 0.3 + pow(s, 5.0) * 0.1);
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
  const dir = new THREE.Vector3();
  const tmp = new THREE.Color();
  let hovered = -1;

  function setDay(p, time) {
    dayAt(p, now);
    const e = THREE.MathUtils.degToRad(now.elev), a = THREE.MathUtils.degToRad(now.turn);
    dir.set(Math.cos(e) * Math.cos(a), Math.sin(e), -Math.cos(e) * Math.sin(a));
    const night = smooth(8, -6, now.elev);

    const tz = Math.round((camera.position.z - 3) / 0.5) * 0.5;
    sun.target.position.set(1, 0, tz);
    sun.position.copy(sun.target.position).addScaledVector(dir.y > 0.03 ? dir : dir.clone().setY(0.03).normalize(), 60);
    sun.color.copy(now.sunCol); sun.intensity = now.sun * smooth(-1, 5, now.elev);
    sun.visible = sun.intensity > 0.02;
    fill.color.copy(now.fillSky); fill.groundColor.copy(now.fillGround); fill.intensity = now.fill;
    scene.environmentIntensity = now.env;
    renderer.toneMappingExposure = now.exposure;

    skyU.top.value.copy(now.top); skyU.hor.value.copy(now.hor); skyU.sunCol.value.copy(now.sunCol).multiplyScalar(smooth(-6, 3, now.elev)); skyU.sunDir.value.copy(dir); skyU.spread.value = lerp(0.36, 0.2, night);
    scene.fog.color.copy(now.hor);
    sky.position.copy(camera.position); stars.position.copy(camera.position);
    stars.material.opacity = night * 0.9;
    ridges.forEach((r) => { tmp.copy(now.top).multiplyScalar(0.5).lerp(now.hor, 0.14 + r.userData.far * 0.42); r.material.color.copy(tmp); r.userData.mirror.material.color.copy(tmp); });
    lake.material.color.copy(now.hor).lerp(now.top, 0.45).multiplyScalar(0.9);

    // plates glow a little after dark so they stay readable
    const glow = night * 0.34;
    arts.forEach((m, i) => { m.material.emissiveIntensity = glow + (i === hovered ? 0.06 : 0); });

    // lamps: lit from sunset onwards; three real lights follow the nearest flames
    const lit = smooth(0.25, 0.85, night);
    if (lit > 0.001) {
      const near = lampAt.map(([x, z], i) => [Math.abs(z - (camera.position.z - 2)), i]).sort((m, n) => m[0] - n[0]);
      lampLights.forEach((l, k) => { const [, i] = near[k]; l.position.set(lampAt[i][0], 1.3, lampAt[i][1]); l.intensity = lit * 4.2; });
    } else lampLights.forEach((l) => { l.intensity = 0; });
    flames.forEach((f, i) => {
      const flick = 1 + Math.sin(time * 9 + i * 2.1) * 0.06 + Math.sin(time * 23 + i) * 0.03;
      f.material.opacity = lit; f.scale.setScalar(Math.max(0.01, 0.62 * lit * flick));
    });
    return { night, lit };
  }

  function setHover(i) {
    if (i === hovered) return;
    hovered = i;
    frames.forEach((f, k) => { if (f) { f.material.emissive.setHex(k === i ? 0xc39b3f : 0x000000); f.material.emissiveIntensity = k === i ? 0.45 : 0; } });
  }

  function resize(w, h) {
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w / h < 0.8 ? 64 : w / h < 1.25 ? 54 : 46;
    camera.updateProjectionMatrix();
  }

  return { renderer, scene, camera, targets, setDay, setHover, resize, render: () => renderer.render(scene, camera) };
}
