// Where everything stands along the veranda. Shared by the 3D world and the app.
// The walk runs along -z. The wall with the exhibits is at x = WALL_X, the teak columns at x = COL_X.
import { person, work, jobs, writing, openSource, skills, education, certifications, chapters } from './data.js';

export const WALL_X = -2.2;
export const COL_X = 2.2;
export const SLOT = 2.7;        // distance between two plates
export const GAP = 6.2;         // open stretch between two chapters
export const PLATE_W = 1.2;
export const PLATE_H = 1.6;
export const WIDE_W = 3.5;      // the two painted pieces (about, skills)
export const WIDE_H = 1.75;
export const EYE = 1.6;
export const START_Z = 8.2;     // camera z at the very start (outside the gate)
export const GATE_Z = 2;        // entrance arch
export const STAND = 0.85;      // you stand this far before a plate to face it

const items = {
  about: [{ kind: 'about', id: 'about', wide: true, data: person }],
  work: work.map((d) => ({ kind: 'work', id: d.id, data: d })),
  experience: jobs.map((d) => ({ kind: 'job', id: d.id, data: d })),
  writing: writing.map((d) => ({ kind: 'article', id: d.id, data: d })),
  'open-source': openSource.map((d) => ({ kind: 'repo', id: d.id, data: d })),
  skills: [
    { kind: 'skills', id: 'skills', wide: true, data: skills },
    ...education.map((d) => ({ kind: 'edu', id: d.id, data: d })),
    { kind: 'cert', id: 'certifications', data: certifications },
  ],
  contact: [],
};

export const exhibits = [];
export const stops = [];   // one per chapter: { key, title, signZ, z (camera z to stand at), p }

let cursor = -3.5;
for (const ch of chapters) {
  const list = items[ch.key];
  const stop = { key: ch.key, title: ch.title, signZ: cursor, z: 0, p: 0 };
  if (ch.key === 'contact') { stops.push(stop); continue; }
  cursor -= 2.6;
  list.forEach((it, i) => {
    const w = it.wide ? WIDE_W : PLATE_W;
    const z = cursor - w / 2;
    exhibits.push({ ...it, chapter: ch.key, chapterTitle: ch.title, index: exhibits.length, z, w, h: it.wide ? WIDE_H : PLATE_H });
    cursor -= w + (SLOT - PLATE_W);
    if (i === 0) stop.z = z + STAND;
  });
  cursor -= GAP - (SLOT - PLATE_W);
  stops.push(stop);
}

export const END_Z = cursor - 7.5;          // the far wall with the last arch
export const FINAL_Z = END_Z + 6.4;         // where the walk stops
stops[stops.length - 1].z = FINAL_Z;
export const LENGTH = START_Z - FINAL_Z;

export const pOfZ = (z) => Math.min(1, Math.max(0, (START_Z - z) / LENGTH));
export const zOfP = (p) => START_Z - p * LENGTH;
stops.forEach((s) => { s.p = pOfZ(s.z); });
exhibits.forEach((e) => { e.standZ = e.z + STAND; e.p = pOfZ(e.standZ); });

// The walk slows down as you come to a plate and speeds up between plates, so a plate stays in front of
// you a little longer. It only reshapes the forward motion: scrolling never pulls you back.
const stations = [START_Z, ...exhibits.map((e) => e.standZ), FINAL_Z];
export function dwell(z, k = 0.6) {
  const n = stations.length - 1;
  for (let i = 0; i < n; i++) {
    const a = stations[i], b = stations[i + 1];
    if (z <= a && z >= b) {
      const t = (a - z) / (a - b);
      let f;
      if (i === 0) f = t + k * t * t - k * t * t * t;                                   // full speed at the gate
      else if (i === n - 1) { const u = 1 - t; f = 1 - (u + k * u * u - k * u * u * u); } // and at the last arch
      else f = t + (t * t * (3 - 2 * t) - t) * k;
      return a - (a - b) * f;
    }
  }
  return z;
}

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const lerp = (a, b, t) => a + (b - a) * t;

// Clock time for a place on the walk: 6:50 in the morning at the gate, 7:25 in the evening at the end.
export function clockAt(p) {
  const minutes = Math.round(lerp(6 * 60 + 50, 19 * 60 + 25, p) / 5) * 5;
  const h24 = Math.floor(minutes / 60), m = minutes % 60;
  const h = ((h24 + 11) % 12) + 1;
  return `${h}:${String(m).padStart(2, '0')} ${h24 < 12 ? 'am' : 'pm'}`;
}
