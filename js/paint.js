// Everything that is drawn with a 2D canvas and then used as a texture in the 3D world:
// building surfaces (lime plaster, stone floor, teak) and the artwork on each plate.

export const C = {
  ink: '#1c2750',       // indigo paint
  paper: '#f2f0e8',
  lime: '#e7e8e1',      // lime-washed plaster
  geru: '#83382a',      // red-oxide band found on Maharashtrian walls
  teak: '#6a4126',
  brass: '#c39b3f',
  marigold: '#eba21c',
  basalt: '#2b2d32',
};

export const SANS = '"Anek Latin", "Segoe UI", system-ui, sans-serif';
export const SERIF = 'Newsreader, Georgia, "Times New Roman", serif';

// Small seeded random so the building looks the same on every visit.
export function rng(seed) {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return [c, c.getContext('2d')];
}

function setFont(ctx, weight, size, family, { italic = false, stretch = 'normal' } = {}) {
  ctx.font = `${italic ? 'italic ' : ''}${weight} ${size}px ${family}`;
  if ('fontStretch' in ctx) ctx.fontStretch = stretch;
}

function wrap(ctx, text, maxW) {
  const words = String(text).split(/\s+/);
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (line && ctx.measureText(test).width > maxW) { lines.push(line); line = w; } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

// Draws wrapped text and returns the y just below it.
function para(ctx, text, x, y, maxW, lineH, maxLines = 99) {
  const lines = wrap(ctx, text, maxW).slice(0, maxLines);
  lines.forEach((l, i) => ctx.fillText(l, x, y + i * lineH));
  return y + lines.length * lineH;
}

// Shrinks the font until the text fits on one line. Returns the size used.
function fit(ctx, text, maxW, weight, size, family, opts) {
  let s = size;
  setFont(ctx, weight, s, family, opts);
  while (ctx.measureText(text).width > maxW && s > 10) { s -= 2; setFont(ctx, weight, s, family, opts); }
  return s;
}

function grain(ctx, w, h, amount, seed, dark = '0,0,0', light = '255,255,255') {
  const r = rng(seed);
  const n = Math.floor((w * h) / 900 * amount);
  for (let i = 0; i < n; i++) {
    const x = r() * w, y = r() * h, s = 0.6 + r() * 1.8;
    ctx.fillStyle = `rgba(${r() < 0.5 ? dark : light},${0.03 + r() * 0.06})`;
    ctx.fillRect(x, y, s, s);
  }
}

// ---------------------------------------------------------------- building surfaces

// Lime plaster with the geru band at the foot of the wall. Tiles left to right.
export function wallTexture(S = 1024, wallH = 3.5, withBand = true) {
  const [c, ctx] = makeCanvas(S, S);
  const r = rng(11);
  ctx.fillStyle = C.lime; ctx.fillRect(0, 0, S, S);
  for (let i = 0; i < 260; i++) {
    const x = r() * S, y = r() * S, rad = 30 + r() * 140;
    const tone = r() < 0.5 ? '120,118,100' : '255,255,250';
    for (const dx of [-S, 0, S]) {
      const g = ctx.createRadialGradient(x + dx, y, 0, x + dx, y, rad);
      g.addColorStop(0, `rgba(${tone},${0.025 + r() * 0.035})`);
      g.addColorStop(1, `rgba(${tone},0)`);
      ctx.fillStyle = g; ctx.fillRect(x + dx - rad, y - rad, rad * 2, rad * 2);
    }
  }
  if (!withBand) { grain(ctx, S, S, 6, 12); return c; }
  // the wall is a little darker under the roof beams and brighter where the daylight reaches it
  const shade = ctx.createLinearGradient(0, 0, 0, S);
  shade.addColorStop(0, 'rgba(52,40,30,0.34)'); shade.addColorStop(0.1, 'rgba(52,40,30,0.12)');
  shade.addColorStop(0.24, 'rgba(52,40,30,0)'); shade.addColorStop(0.62, 'rgba(255,250,235,0.05)'); shade.addColorStop(0.76, 'rgba(52,40,30,0.05)');
  ctx.fillStyle = shade; ctx.fillRect(0, 0, S, S);
  const px = S / wallH;                 // pixels per metre
  const band = Math.round(0.62 * px);
  ctx.fillStyle = C.geru; ctx.fillRect(0, S - band, S, band);
  ctx.fillStyle = 'rgba(40,10,6,0.25)'; ctx.fillRect(0, S - band, S, 5);
  ctx.fillStyle = C.geru; ctx.fillRect(0, S - band - 17, S, 5);
  // rain and hand marks on the band
  for (let i = 0; i < 120; i++) {
    const x = r() * S, y = S - band + r() * band, rad = 20 + r() * 70;
    const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
    g.addColorStop(0, `rgba(${r() < 0.5 ? '60,18,10' : '190,110,90'},${0.025 + r() * 0.035})`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  const foot = ctx.createLinearGradient(0, S - 110, 0, S);
  foot.addColorStop(0, 'rgba(26,12,8,0)'); foot.addColorStop(1, 'rgba(26,12,8,0.5)');
  ctx.fillStyle = foot; ctx.fillRect(0, S - 110, S, 110);
  grain(ctx, S, S, 6, 12);
  return c;
}

// Dressed stone slabs.
export function floorTexture(S = 1024) {
  const [c, ctx] = makeCanvas(S, S);
  const r = rng(23);
  ctx.fillStyle = '#6d6a63'; ctx.fillRect(0, 0, S, S);
  const rows = 4, rh = S / rows;
  for (let j = 0; j < rows; j++) {
    let x = j % 2 ? -S * 0.13 : 0;
    while (x < S) {
      const w = S * (0.22 + r() * 0.2);
      const v = 150 + Math.floor(r() * 26);
      ctx.fillStyle = `rgb(${v + 6},${v + 3},${v - 6})`;
      ctx.fillRect(x + 2, j * rh + 2, w - 4, rh - 4);
      for (let k = 0; k < 5; k++) {
        const gx = x + r() * w, gy = j * rh + r() * rh, rad = 30 + r() * 90;
        const g = ctx.createRadialGradient(gx, gy, 0, gx, gy, rad);
        g.addColorStop(0, `rgba(${r() < 0.5 ? '70,66,58' : '235,232,220'},${0.05 + r() * 0.07})`);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.save(); ctx.beginPath(); ctx.rect(x + 2, j * rh + 2, w - 4, rh - 4); ctx.clip();
        ctx.fillStyle = g; ctx.fillRect(gx - rad, gy - rad, rad * 2, rad * 2); ctx.restore();
      }
      x += w;
    }
  }
  grain(ctx, S, S, 10, 24);
  return c;
}

export function teakTexture(S = 512) {
  const [c, ctx] = makeCanvas(S, S);
  const r = rng(31);
  ctx.fillStyle = C.teak; ctx.fillRect(0, 0, S, S);
  for (let i = 0; i < 240; i++) {
    const x = r() * S, w = 1 + r() * 3;
    ctx.fillStyle = `rgba(${r() < 0.6 ? '30,14,6' : '170,120,78'},${0.05 + r() * 0.1})`;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.bezierCurveTo(x + (r() - 0.5) * 24, S * 0.33, x + (r() - 0.5) * 24, S * 0.66, x + (r() - 0.5) * 10, S);
    ctx.lineTo(x + w, S); ctx.lineTo(x + w, 0); ctx.fill();
  }
  return c;
}

// The wing on the far side of the courtyard: plaster, shuttered windows, a wooden gallery.
export function wingTexture(S = 1024) {
  const [c, ctx] = makeCanvas(S, S);
  const r = rng(41);
  ctx.fillStyle = '#dedfd6'; ctx.fillRect(0, 0, S, S);
  for (let i = 0; i < 90; i++) {
    const x = r() * S, y = r() * S, rad = 40 + r() * 160;
    const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
    g.addColorStop(0, `rgba(110,105,90,${0.03 + r() * 0.05})`); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  ctx.fillStyle = C.geru; ctx.fillRect(0, S * 0.88, S, S * 0.12);
  ctx.fillStyle = '#4a2c19'; ctx.fillRect(0, S * 0.47, S, S * 0.045);          // gallery beam
  for (const [y, h] of [[0.14, 0.26], [0.58, 0.24]]) {
    for (let i = 0; i < 2; i++) {
      const x = S * (0.14 + i * 0.5), w = S * 0.22;
      ctx.fillStyle = '#4a2c19'; ctx.fillRect(x - 8, S * y - 8, w + 16, S * h + 16);
      ctx.fillStyle = '#231710'; ctx.fillRect(x, S * y, w, S * h);
      ctx.fillStyle = '#5b3920'; ctx.fillRect(x, S * y, w * 0.47, S * h); ctx.fillRect(x + w * 0.53, S * y, w * 0.47, S * h);
      ctx.strokeStyle = 'rgba(20,10,5,0.5)'; ctx.lineWidth = 3;
      for (let k = 1; k < 6; k++) { ctx.beginPath(); ctx.moveTo(x, S * y + (S * h * k) / 6); ctx.lineTo(x + w, S * y + (S * h * k) / 6); ctx.stroke(); }
    }
  }
  return c;
}

// White rangoli drawn on the ground before the gate.
export function rangoliTexture(S = 1024) {
  const [c, ctx] = makeCanvas(S, S);
  ctx.translate(S / 2, S / 2);
  ctx.strokeStyle = 'rgba(250,248,240,0.92)'; ctx.fillStyle = 'rgba(250,248,240,0.92)';
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const R = S * 0.46;
  const petals = (n, r0, r1, spread, lw) => {
    ctx.lineWidth = lw;
    for (let i = 0; i < n; i++) {
      ctx.save(); ctx.rotate((i / n) * Math.PI * 2);
      ctx.beginPath(); ctx.moveTo(0, -r0);
      ctx.bezierCurveTo(spread, -r0 - (r1 - r0) * 0.35, spread * 0.55, -r1 + (r1 - r0) * 0.2, 0, -r1);
      ctx.bezierCurveTo(-spread * 0.55, -r1 + (r1 - r0) * 0.2, -spread, -r0 - (r1 - r0) * 0.35, 0, -r0);
      ctx.stroke(); ctx.restore();
    }
  };
  const ring = (rad, lw) => { ctx.lineWidth = lw; ctx.beginPath(); ctx.arc(0, 0, rad, 0, Math.PI * 2); ctx.stroke(); };
  const dots = (n, rad, size, off = 0) => {
    for (let i = 0; i < n; i++) {
      const a = ((i + off) / n) * Math.PI * 2;
      ctx.beginPath(); ctx.arc(Math.sin(a) * rad, -Math.cos(a) * rad, size, 0, Math.PI * 2); ctx.fill();
    }
  };
  ring(R, 7); ring(R * 0.93, 3);
  petals(16, R * 0.56, R * 0.9, R * 0.17, 6);
  dots(16, R * 0.8, 7, 0.5);
  ring(R * 0.56, 5);
  petals(8, R * 0.2, R * 0.54, R * 0.2, 6);
  petals(8, R * 0.2, R * 0.4, R * 0.1, 3);
  dots(8, R * 0.45, 6, 0.5);
  ring(R * 0.2, 5);
  petals(8, 0, R * 0.18, R * 0.07, 4);
  dots(1, 0, 9);
  // chalk powder is never a clean line: break it up
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = 'destination-out';
  const r = rng(52);
  for (let i = 0; i < 5000; i++) { ctx.fillStyle = `rgba(0,0,0,${r() * 0.5})`; ctx.fillRect(r() * S, r() * S, 1 + r() * 3, 1 + r() * 3); }
  return c;
}

// A line of hills. The alpha channel carries the shape; the colour comes from the material.
export function ridgeTexture(seed, S = 2048, H = 256) {
  const [c, ctx] = makeCanvas(S, H);
  const r = rng(seed);
  const pts = [];
  let y = H * 0.5;
  for (let x = 0; x <= S; x += 16) {
    y += (r() - 0.5) * 16;
    y = Math.min(H * 0.82, Math.max(H * 0.12, y));
    pts.push([x, y + Math.sin(x * 0.006 + seed) * H * 0.14]);
  }
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.moveTo(0, H);
  pts.forEach(([x, yy]) => ctx.lineTo(x, yy));
  ctx.lineTo(S, H); ctx.fill();
  return c;
}

export function glowTexture(S = 128) {
  const [c, ctx] = makeCanvas(S, S);
  const g = ctx.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  g.addColorStop(0, 'rgba(255,226,170,1)');
  g.addColorStop(0.12, 'rgba(255,186,96,0.7)');
  g.addColorStop(0.4, 'rgba(255,140,50,0.16)');
  g.addColorStop(1, 'rgba(255,120,30,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, S, S);
  return c;
}

// Soft dark patch: under a lamp or a column, and along the foot of the wall.
export function blobShadowTexture(S = 128) {
  const [c, ctx] = makeCanvas(S, S);
  const g = ctx.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  g.addColorStop(0, 'rgba(20,14,10,0.6)'); g.addColorStop(0.45, 'rgba(20,14,10,0.28)'); g.addColorStop(1, 'rgba(20,14,10,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, S, S);
  return c;
}
export function edgeShadowTexture(S = 64) {
  const [c, ctx] = makeCanvas(S, 4);
  const g = ctx.createLinearGradient(0, 0, S, 0);
  g.addColorStop(0, 'rgba(20,14,10,0.42)'); g.addColorStop(0.35, 'rgba(20,14,10,0.14)'); g.addColorStop(1, 'rgba(20,14,10,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, S, 4);
  return c;
}
// The shadow a framed plate throws on the wall behind it.
export function frameShadowTexture(S = 256) {
  const [c, ctx] = makeCanvas(S, S);
  ctx.shadowColor = 'rgba(20,14,10,0.75)'; ctx.shadowBlur = S * 0.11;
  ctx.fillStyle = 'rgba(20,14,10,0.75)';
  ctx.fillRect(S * 0.2, S * 0.2, S * 0.6, S * 0.6);
  return c;
}
// A small arched niche in the wall (devli). Painted with its own shade so it reads as a recess.
export function nicheTexture(W = 256, H = 340) {
  const [c, ctx] = makeCanvas(W, H);
  const cx = W / 2, half = W * 0.36, spring = H * 0.5, base = H * 0.93, rise = H * 0.34;
  const on = (t) => { const a = Math.PI * (1 - t), pointy = 1 + 0.16 * Math.pow(Math.sin(a), 6); return [cx + Math.cos(a) * half, spring - Math.sin(a) * rise * pointy]; };
  const path = () => {
    ctx.beginPath(); ctx.moveTo(cx - half, base); ctx.lineTo(cx - half, spring);
    for (let i = 0; i < 5; i++) {
      const [ax, ay] = on(i / 5), [bx, by] = on((i + 1) / 5), mx = (ax + bx) / 2, my = (ay + by) / 2;
      const ox = mx - cx, oy = my - spring, len = Math.hypot(ox, oy) || 1;
      ctx.quadraticCurveTo(mx + (ox / len) * W * 0.06, my + (oy / len) * W * 0.06, bx, by);
    }
    ctx.lineTo(cx + half, base); ctx.closePath();
  };
  path();
  const g = ctx.createLinearGradient(0, spring - rise, 0, base);
  g.addColorStop(0, '#77716a'); g.addColorStop(0.55, '#aaa59a'); g.addColorStop(1, '#cbc7bc');
  ctx.fillStyle = g; ctx.fill();
  ctx.save(); path(); ctx.clip();
  ctx.shadowColor = 'rgba(28,20,12,0.7)'; ctx.shadowBlur = W * 0.16; ctx.shadowOffsetX = W * 0.03; ctx.shadowOffsetY = W * 0.05;
  ctx.lineWidth = W * 0.035; ctx.strokeStyle = 'rgba(28,20,12,0.3)';
  path(); ctx.stroke();
  ctx.restore();
  return c;
}

// A sheet of sunlight: bright where it enters, fading towards the wall, soft at both sides.
export function shaftTexture(S = 64) {
  const [c, ctx] = makeCanvas(S, S);
  const img = ctx.createImageData(S, S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u = x / (S - 1), v = y / (S - 1);
    const side = Math.min(1, Math.min(u, 1 - u) / 0.22);
    const a = side * side * (3 - 2 * side) * Math.pow(1 - v, 1.4);
    const i = (y * S + x) * 4;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = 255; img.data[i + 3] = Math.round(a * 255);
  }
  ctx.putImageData(img, 0, 0);
  return c;
}

// ---------------------------------------------------------------- signs and plates

// Paint on a wall is never perfect. Wear the fresh paint a little.
function weather(ctx, w, h, seed, amount = 1) {
  const r = rng(seed);
  ctx.save();
  ctx.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 2600 * amount; i++) {
    ctx.fillStyle = `rgba(0,0,0,${r() * 0.45})`;
    ctx.fillRect(r() * w, r() * h, 1 + r() * 2.5, 1 + r() * 2.5);
  }
  ctx.restore();
}

// Hanging teak board with the chapter name.
export function signTexture(title, W = 1280, H = 256) {
  const [c, ctx] = makeCanvas(W, H);
  const r = rng(title.length * 7 + 3);
  ctx.fillStyle = '#4f2f1a'; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 160; i++) {
    const y = r() * H;
    ctx.fillStyle = `rgba(${r() < 0.6 ? '20,8,3' : '170,115,70'},${0.05 + r() * 0.09})`;
    ctx.fillRect(0, y, W, 1 + r() * 3);
  }
  ctx.strokeStyle = 'rgba(236,226,200,0.85)'; ctx.lineWidth = 4;
  ctx.strokeRect(22, 22, W - 44, H - 44);
  ctx.fillStyle = '#efe6cf'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  fit(ctx, title, W - 150, 700, 132, SANS, { stretch: 'semi-condensed' });
  ctx.fillText(title, W / 2, H / 2 + 10);
  return c;
}

// About: words painted straight on the wall.
export function aboutArt(person, W = 1750) {
  const H = W / 2;
  const [c, ctx] = makeCanvas(W, H);
  const u = W / 1750;
  ctx.fillStyle = C.ink; ctx.textBaseline = 'alphabetic';
  setFont(ctx, 500, 104 * u, SERIF, { italic: true });
  let y = para(ctx, person.headline, 20 * u, 150 * u, W - 60 * u, 118 * u, 3);
  ctx.fillStyle = C.geru; ctx.fillRect(20 * u, y - 40 * u, 220 * u, 9 * u);
  const colW = (W - 40 * u) / person.facts.length;
  person.facts.forEach((f, i) => {
    const x = 20 * u + i * colW;
    ctx.fillStyle = C.ink;
    setFont(ctx, 800, 250 * u, SANS, { stretch: 'condensed' });
    ctx.fillText(f.value, x - 6 * u, H - 150 * u);
    setFont(ctx, 500, 44 * u, SANS);
    para(ctx, f.label, x, H - 86 * u, colW - 60 * u, 50 * u, 2);
  });
  weather(ctx, W, H, 61, 2);
  return c;
}

// The last words on the wall, before the final arch.
export function closingArt(lines, W = 1750) {
  const H = W / 2;
  const [c, ctx] = makeCanvas(W, H);
  const u = W / 1750;
  ctx.fillStyle = C.ink; ctx.textBaseline = 'alphabetic';
  setFont(ctx, 500, 150 * u, SERIF, { italic: true });
  ctx.fillText(lines[0], 20 * u, 330 * u);
  ctx.fillStyle = C.geru; ctx.fillRect(20 * u, 400 * u, 220 * u, 9 * u);
  ctx.fillStyle = C.ink;
  setFont(ctx, 800, 200 * u, SANS, { stretch: 'condensed' });
  ctx.fillText(lines[1], 14 * u, 640 * u);
  weather(ctx, W, H, 63, 2);
  return c;
}

export function skillsArt(skills, W = 1750) {
  const H = W / 2;
  const [c, ctx] = makeCanvas(W, H);
  const u = W / 1750;
  const colW = (W - 20 * u) / skills.length;
  ctx.textBaseline = 'alphabetic';
  skills.forEach((s, i) => {
    const x = 16 * u + i * colW;
    ctx.fillStyle = C.geru;
    fit(ctx, s.area, colW - 40 * u, 800, 70 * u, SANS, { stretch: 'condensed' });
    ctx.fillText(s.area, x, 110 * u);
    ctx.fillRect(x, 136 * u, colW - 46 * u, 7 * u);
    ctx.fillStyle = C.ink;
    setFont(ctx, 500, 41 * u, SERIF);
    let y = 214 * u;
    s.items.forEach((it) => { y = para(ctx, it, x, y, colW - 44 * u, 45 * u, 2) + 24 * u; });
  });
  weather(ctx, W, H, 62, 2);
  return c;
}

function lip(ctx, W, H) {
  const d = W * 0.03;
  const edge = (x0, y0, x1, y1, rx, ry, rw, rh, a) => { const g = ctx.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, `rgba(18,12,8,${a})`); g.addColorStop(1, 'rgba(18,12,8,0)'); ctx.fillStyle = g; ctx.fillRect(rx, ry, rw, rh); };
  edge(0, 0, 0, d * 1.6, 0, 0, W, d * 1.6, 0.42); edge(0, 0, d, 0, 0, 0, d, H, 0.3);
  edge(W, 0, W - d * 0.7, 0, W - d * 0.7, 0, d * 0.7, H, 0.16); edge(0, H, 0, H - d * 0.6, 0, H - d * 0.6, W, d * 0.6, 0.12);
}
function paperGround(ctx, W, H, colour, seed) {
  ctx.fillStyle = colour; ctx.fillRect(0, 0, W, H);
  grain(ctx, W, H, 5, seed);
}

export function workArt(d, W = 720) {
  const H = (W * 4) / 3, u = W / 720, m = 56 * u;
  const [c, ctx] = makeCanvas(W, H);
  paperGround(ctx, W, H, C.ink, 71);
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = C.paper;
  const big = d.figureTo ? 170 : 330;
  let s = fit(ctx, d.figure, W - 2 * m, 800, big * u, SANS, { stretch: 'condensed' });
  let y = m + s * 0.8;
  ctx.fillText(d.figure, m - 4 * u, y);
  if (d.figureTo) {
    y += 46 * u;
    ctx.fillStyle = C.marigold; ctx.fillRect(m, y - 14 * u, 120 * u, 8 * u);
    ctx.fillStyle = C.paper;
    s = fit(ctx, d.figureTo, W - 2 * m, 800, big * u, SANS, { stretch: 'condensed' });
    y += s * 0.86 + 6 * u;
    ctx.fillText(d.figureTo, m - 4 * u, y);
  }
  ctx.fillStyle = C.marigold;
  setFont(ctx, 500, 40 * u, SERIF, { italic: true });
  const labelEnd = para(ctx, d.figureLabel, m, y + 62 * u, W - 2 * m, 46 * u, 2);

  ctx.fillStyle = C.paper;
  setFont(ctx, 400, 36 * u, SERIF);
  const lines = wrap(ctx, d.line, W - 2 * m);
  const base = H - m - (lines.length - 1) * 44 * u;
  lines.forEach((l, i) => ctx.fillText(l, m, base + i * 44 * u));
  fit(ctx, d.title, W - 2 * m, 700, 66 * u, SANS);
  ctx.fillText(d.title, m, base - 62 * u);

  const tags = (d.tags || []).slice(0, 4), step = 46 * u;
  const titleTop = base - 62 * u - 70 * u;
  let ty = (labelEnd - 30 * u + titleTop) / 2 - ((tags.length - 1) * step) / 2 + 12 * u;
  setFont(ctx, 500, 31 * u, SANS);
  tags.forEach((t) => {
    ctx.fillStyle = C.marigold; ctx.fillRect(m, ty - 12 * u, 18 * u, 4 * u);
    ctx.fillStyle = 'rgba(242,240,232,0.82)'; ctx.fillText(t, m + 34 * u, ty);
    ty += step;
  });
  lip(ctx, W, H);
  return c;
}

export function jobArt(d, W = 720) {
  const H = (W * 4) / 3, u = W / 720, m = 56 * u;
  const [c, ctx] = makeCanvas(W, H);
  paperGround(ctx, W, H, C.paper, 72);
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = C.ink;
  setFont(ctx, 800, 300 * u, SANS, { stretch: 'condensed' });
  ctx.fillText(d.from, m - 10 * u, m + 222 * u);
  setFont(ctx, 500, 46 * u, SERIF, { italic: true });
  ctx.fillText(d.to ? `to ${d.to}` : d.span || '', m, m + 290 * u);

  ctx.fillStyle = C.geru; ctx.fillRect(m, m + 330 * u, W - 2 * m, 8 * u);
  ctx.fillStyle = C.ink;
  setFont(ctx, 700, 62 * u, SANS);
  let y = para(ctx, d.company, m, m + 430 * u, W - 2 * m, 66 * u, 3);
  ctx.fillStyle = '#4a4f66';
  setFont(ctx, 500, 40 * u, SERIF, { italic: true });
  y = para(ctx, d.title, m, y + 6 * u, W - 2 * m, 46 * u, 2);
  if (d.mark) {
    ctx.fillStyle = C.ink;
    setFont(ctx, 500, 36 * u, SANS);
    para(ctx, d.mark, m, Math.max(y + 48 * u, H * 0.635), W - 2 * m, 44 * u, 3);
  }

  // where this job sits on the whole career, 2005 to today
  const x0 = m, x1 = W - m, yy = H - m - 44 * u, y0 = 2005, y1 = 2027;
  const X = (yr) => x0 + ((yr - y0) / (y1 - y0)) * (x1 - x0);
  ctx.fillStyle = 'rgba(28,39,80,0.28)'; ctx.fillRect(x0, yy - 2 * u, x1 - x0, 4 * u);
  const a = Number(d.from), b = d.to === 'now' ? 2027 : d.to ? Number(d.to) : a + 0.7;
  ctx.fillStyle = C.marigold; ctx.fillRect(X(a), yy - 11 * u, Math.max(10 * u, X(b) - X(a)), 22 * u);
  ctx.fillStyle = C.ink;
  setFont(ctx, 500, 28 * u, SANS);
  ctx.textAlign = 'left'; ctx.fillText('2005', x0, yy + 48 * u);
  ctx.textAlign = 'right'; ctx.fillText('today', x1, yy + 48 * u);
  ctx.textAlign = 'left';
  lip(ctx, W, H);
  return c;
}

export function articleArt(d, W = 720) {
  const H = (W * 4) / 3, u = W / 720, m = 56 * u;
  const [c, ctx] = makeCanvas(W, H);
  paperGround(ctx, W, H, C.paper, 73);
  ctx.fillStyle = C.marigold; ctx.fillRect(0, 0, W, 128 * u);
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = C.ink;
  setFont(ctx, 700, 46 * u, SANS);
  ctx.fillText(d.outlet, m, 82 * u);
  setFont(ctx, 600, 80 * u, SERIF);
  let size = 80;
  while (wrap(ctx, d.title, W - 2 * m).length > 5 && size > 50) { size -= 4; setFont(ctx, 600, size * u, SERIF); }
  let y = para(ctx, d.title, m, 128 * u + m + size * u * 0.72, W - 2 * m, size * u * 1.08, 6);
  ctx.fillStyle = C.geru;
  setFont(ctx, 500, 44 * u, SERIF, { italic: true });
  para(ctx, d.sub, m, y + 14 * u, W - 2 * m, 52 * u, 3);
  ctx.fillStyle = C.ink; ctx.fillRect(m, H - m - 70 * u, W - 2 * m, 4 * u);
  setFont(ctx, 500, 32 * u, SANS);
  ctx.fillText(d.date, m, H - m - 12 * u);
  ctx.textAlign = 'right'; ctx.fillText(d.read, W - m, H - m - 12 * u); ctx.textAlign = 'left';
  lip(ctx, W, H);
  return c;
}

const LANG = { Python: '#4f8fd0', JavaScript: '#e6c84a', TypeScript: '#5aa0e0' };

export function repoArt(d, W = 720) {
  const H = (W * 4) / 3, u = W / 720, m = 56 * u;
  const [c, ctx] = makeCanvas(W, H);
  paperGround(ctx, W, H, C.basalt, 74);
  ctx.strokeStyle = 'rgba(195,155,63,0.9)'; ctx.lineWidth = 3 * u;
  ctx.strokeRect(m * 0.5, m * 0.5, W - m, H - m);
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = C.paper;
  const parts = d.name.split(/(?<=[-_])/);            // break long names after a hyphen
  let size = 92;
  setFont(ctx, 700, size * u, SANS, { stretch: 'condensed' });
  const rows = [];
  let row = '';
  for (const p of parts) {
    if (row && ctx.measureText(row + p).width > W - 2.2 * m) { rows.push(row); row = p; } else row += p;
  }
  rows.push(row);
  let y = m + 150 * u;
  rows.forEach((l) => { ctx.fillText(l, m, y); y += size * u * 1.02; });
  ctx.fillStyle = C.marigold; ctx.fillRect(m, y - 46 * u, 120 * u, 8 * u);
  ctx.fillStyle = '#d9d6cb';
  setFont(ctx, 400, 42 * u, SERIF);
  para(ctx, d.line, m, y + 42 * u, W - 2 * m, 52 * u, 6);
  ctx.fillStyle = LANG[d.lang] || C.brass;
  ctx.beginPath(); ctx.arc(m + 14 * u, H - m - 34 * u, 14 * u, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = C.paper;
  setFont(ctx, 500, 34 * u, SANS);
  ctx.fillText(d.lang, m + 44 * u, H - m - 22 * u);
  if (d.licence) { ctx.textAlign = 'right'; ctx.fillText(`${d.licence} licence`, W - m, H - m - 22 * u); ctx.textAlign = 'left'; }
  lip(ctx, W, H);
  return c;
}

export function eduArt(d, W = 720) {
  const H = (W * 4) / 3, u = W / 720, m = 56 * u;
  const [c, ctx] = makeCanvas(W, H);
  paperGround(ctx, W, H, C.paper, 75);
  ctx.strokeStyle = C.brass; ctx.lineWidth = 6 * u; ctx.strokeRect(m * 0.55, m * 0.55, W - m * 1.1, H - m * 1.1);
  ctx.lineWidth = 2 * u; ctx.strokeRect(m * 0.85, m * 0.85, W - m * 1.7, H - m * 1.7);
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = C.ink;
  setFont(ctx, 800, 230 * u, SANS, { stretch: 'condensed' });
  ctx.fillText(d.year, W / 2, H * 0.36);
  ctx.fillStyle = C.geru; ctx.fillRect(W / 2 - 60 * u, H * 0.42, 120 * u, 7 * u);
  ctx.fillStyle = C.ink;
  setFont(ctx, 700, 62 * u, SANS);
  const lines = wrap(ctx, d.school, W - 2.6 * m);
  let y = H * 0.56;
  lines.forEach((l) => { ctx.fillText(l, W / 2, y); y += 68 * u; });
  ctx.fillStyle = '#4a4f66';
  setFont(ctx, 500, 42 * u, SERIF, { italic: true });
  wrap(ctx, d.detail, W - 2.6 * m).forEach((l) => { ctx.fillText(l, W / 2, y + 16 * u); y += 50 * u; });
  ctx.textAlign = 'left';
  lip(ctx, W, H);
  return c;
}

export function certArt(list, W = 720) {
  const H = (W * 4) / 3, u = W / 720, m = 56 * u;
  const [c, ctx] = makeCanvas(W, H);
  paperGround(ctx, W, H, C.paper, 76);
  ctx.strokeStyle = C.brass; ctx.lineWidth = 6 * u; ctx.strokeRect(m * 0.55, m * 0.55, W - m * 1.1, H - m * 1.1);
  ctx.lineWidth = 2 * u; ctx.strokeRect(m * 0.85, m * 0.85, W - m * 1.7, H - m * 1.7);
  ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
  const x = m * 1.45, maxW = W - m * 2.9;
  ctx.fillStyle = C.ink;
  fit(ctx, 'Certifications', maxW, 800, 96 * u, SANS, { stretch: 'condensed' });
  ctx.fillText('Certifications', x, m + 150 * u);
  ctx.fillStyle = C.geru; ctx.fillRect(x, m + 186 * u, 120 * u, 7 * u);
  let y = m + 290 * u;
  list.forEach((t) => {
    const [head, ...rest] = t.split(', ');
    ctx.fillStyle = C.ink; setFont(ctx, 700, 40 * u, SANS);
    y = para(ctx, head, x, y, maxW, 46 * u, 2);
    if (rest.length) { ctx.fillStyle = '#4a4f66'; setFont(ctx, 500, 36 * u, SERIF, { italic: true }); y = para(ctx, rest.join(', '), x, y + 2 * u, maxW, 42 * u, 2); }
    y += 40 * u;
  });
  lip(ctx, W, H);
  return c;
}

export function artFor(ex, big) {
  const W = big ? 720 : 480, WW = big ? 1750 : 1100;
  switch (ex.kind) {
    case 'about': return aboutArt(ex.data, WW);
    case 'skills': return skillsArt(ex.data, WW);
    case 'work': return workArt(ex.data, W);
    case 'job': return jobArt(ex.data, W);
    case 'article': return articleArt(ex.data, W);
    case 'repo': return repoArt(ex.data, W);
    case 'edu': return eduArt(ex.data, W);
    case 'cert': return certArt(ex.data, W);
    default: return makeCanvas(8, 8)[0];
  }
}

// Canvas text needs the web fonts to be ready first.
export async function fontsReady() {
  if (!document.fonts || !document.fonts.load) return;
  const need = ['800 40px "Anek Latin"', '700 40px "Anek Latin"', '500 40px "Anek Latin"',
    '400 40px Newsreader', '600 40px Newsreader', 'italic 500 40px Newsreader'];
  try {
    await Promise.race([Promise.all(need.map((f) => document.fonts.load(f))), new Promise((r) => setTimeout(r, 4000))]);
  } catch { /* fall back to system fonts */ }
}
