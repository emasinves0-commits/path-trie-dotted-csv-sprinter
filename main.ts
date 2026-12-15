// Fastest nested JSON flattener to dotted CSV.
// One JSON.parse, one walk. Column paths are interned in a trie keyed by
// single path segments, so a dotted column name is built (and hashed) once
// per distinct path, never once per cell. A dotted key such as "a.b" and a
// nested a.b resolve to the same trie node through the name registry, so
// they share one column exactly as the rules require.
// Cells land in two flat arrays (provisional column id + finished CSV text);
// rows are emitted sparsely: packed (column, position) numbers sort without
// a comparator, and runs of empty columns are single comma-run slices.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';

const NEED = /[",\n\r]/;
const esc = (s) => (NEED.test(s) ? '"' + s.replaceAll('"', '""') + '"' : s);

const file = readdirSync('/input')[0];
const rows = JSON.parse(readFileSync('/input/' + file, 'utf8'));

const byName = Object.create(null); // dotted name -> trie node
const cols = []; // leaf nodes in discovery order: [kids, name, provisionalId]
const root = [Object.create(null), '', -1];
const idxs = [];
const cells = [];
const starts = new Int32Array(rows.length + 1);

function walk(obj, node) {
  const kids = node[0];
  for (const k in obj) {
    let kid = kids[k];
    if (kid === undefined) {
      const name = node[1] ? node[1] + '.' + k : k;
      kid = byName[name];
      if (kid === undefined) {
        kid = [Object.create(null), name, -1];
        byName[name] = kid;
      }
      kids[k] = kid;
    }
    const v = obj[k];
    const t = typeof v;
    if (t === 'object' && v !== null && !Array.isArray(v)) {
      walk(v, kid);
    } else {
      if (kid[2] < 0) {
        kid[2] = cols.length;
        cols.push(kid);
      }
      idxs.push(kid[2]);
      cells.push(
        t === 'string' ? esc(v)
        : t === 'number' ? '' + v
        : t === 'boolean' ? (v ? 'true' : 'false')
        : v === null ? ''
        : esc(JSON.stringify(v)),
      );
    }
  }
}
for (let i = 0; i < rows.length; i++) {
  starts[i] = idxs.length;
  walk(rows[i], root);
}
starts[rows.length] = idxs.length;

const W = cols.length;
const names = new Array(W);
for (let i = 0; i < W; i++) names[i] = cols[i][1];
names.sort(); // default string order: UTF-16 code units, as specified
const remap = new Int32Array(W);
const head = new Array(W);
for (let i = 0; i < W; i++) {
  remap[byName[names[i]][2]] = i;
  head[i] = esc(names[i]);
}

let out = head.join(',') + '\n';
const commas = ','.repeat(W + 1);
let scratch = new Float64Array(256);
for (let r = 0; r < rows.length; r++) {
  const s = starts[r];
  const n = starts[r + 1] - s;
  if (n === 0) {
    out += commas.slice(0, W - 1) + '\n';
    continue;
  }
  if (n > scratch.length) scratch = new Float64Array(n * 2);
  for (let i = 0; i < n; i++) scratch[i] = remap[idxs[s + i]] * 1048576 + i;
  const packed = scratch.subarray(0, n).sort();
  let prev = 0;
  for (let i = 0; i < n; i++) {
    const idx = (packed[i] / 1048576) | 0;
    out += commas.slice(0, idx - prev) + cells[s + packed[i] - idx * 1048576];
    prev = idx;
  }
  out += commas.slice(0, W - 1 - prev) + '\n';
}
writeFileSync('/output/' + file.replace(/\.in$/, '.out'), out);
