import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const inDir = process.env.MAKEFUN_INPUT_DIR || process.env.INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || process.env.OUTPUT_DIR || '/output';
const name = readdirSync(inDir).find((f) => f.endsWith('.in')) || '';
const buf = readFileSync(inDir + '/' + name);
const n = buf.length;

let cap = 1024;
while (cap < n / 4) cap <<= 1;
let starts = new Int32Array(cap).fill(-1);
let lens = new Int32Array(cap);
let cnts = new Int32Array(cap);
let hashes = new Int32Array(cap);
let occ = new Int32Array(cap / 2 + 2);
let occN = 0;
let mask = cap - 1;

let i = 0;
while (i < n) {
  let c = buf[i];
  if (c < 97 || c > 122) { i++; continue; }
  const start = i;
  let h = 0;
  while (i < n) {
    c = buf[i];
    if (c < 97 || c > 122) break;
    h = Math.imul(h, 131) + c;
    i++;
  }
  const len = i - start;
  let slot = (h ^ (h >>> 16)) & mask;
  for (;;) {
    const s = starts[slot];
    if (s === -1) {
      starts[slot] = start;
      lens[slot] = len;
      cnts[slot] = 1;
      hashes[slot] = h;
      occ[occN++] = slot;
      if (occN * 2 > cap) {
        const oS = starts, oL = lens, oC = cnts, oH = hashes, oO = occ, oN = occN;
        cap <<= 1;
        mask = cap - 1;
        starts = new Int32Array(cap).fill(-1);
        lens = new Int32Array(cap);
        cnts = new Int32Array(cap);
        hashes = new Int32Array(cap);
        occ = new Int32Array(cap / 2 + 2);
        occN = 0;
        for (let k = 0; k < oN; k++) {
          const os = oO[k];
          const oh = oH[os];
          let ns = (oh ^ (oh >>> 16)) & mask;
          while (starts[ns] !== -1) ns = (ns + 1) & mask;
          starts[ns] = oS[os];
          lens[ns] = oL[os];
          cnts[ns] = oC[os];
          hashes[ns] = oh;
          occ[occN++] = ns;
        }
      }
      break;
    }
    if (lens[slot] === len && hashes[slot] === h) {
      let eq;
      if (len > 32) {
        eq = buf.compare(buf, start, i, s, s + len) === 0;
      } else {
        eq = true;
        for (let j = 0; j < len; j++) {
          if (buf[s + j] !== buf[start + j]) { eq = false; break; }
        }
      }
      if (eq) { cnts[slot]++; break; }
    }
    slot = (slot + 1) & mask;
  }
}

function cmpWord(s1, l1, s2, l2) {
  const m = l1 < l2 ? l1 : l2;
  for (let j = 0; j < m; j++) {
    const d = buf[s1 + j] - buf[s2 + j];
    if (d) return d;
  }
  return l1 - l2;
}

const top = [];
for (let k = 0; k < occN; k++) {
  const slot = occ[k];
  const s = starts[slot];
  const l = lens[slot];
  const c = cnts[slot];
  if (top.length === 10) {
    const last = top[9];
    if (c < last[2]) continue;
    if (c === last[2] && cmpWord(s, l, last[0], last[1]) > 0) continue;
    top.pop();
  }
  let j = top.length;
  while (j > 0 && (top[j - 1][2] < c ||
    (top[j - 1][2] === c && cmpWord(top[j - 1][0], top[j - 1][1], s, l) > 0))) j--;
  top.splice(j, 0, [s, l, c]);
}

let out = '';
for (let k = 0; k < top.length; k++) {
  out += buf.toString('latin1', top[k][0], top[k][0] + top[k][1]) + ' ' + top[k][2] + '\n';
}
writeFileSync(outDir + '/' + name.slice(0, -3) + '.out', out);
