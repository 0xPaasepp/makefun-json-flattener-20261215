import { readFileSync, writeFileSync, readdirSync } from 'node:fs';

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const name = readdirSync(inDir)[0];
const rows = JSON.parse(readFileSync(inDir + '/' + name, 'utf8'));

const QUOTE = /"/g;

// Quote a field exactly when it holds a comma, quote, LF or CR;
// double any quotes inside. Quote check first: it decides doubling.
function esc(s) {
  if (s.indexOf('"') >= 0) return '"' + s.replace(QUOTE, '""') + '"';
  if (s.indexOf(',') >= 0 || s.indexOf('\n') >= 0 || s.indexOf('\r') >= 0)
    return '"' + s + '"';
  return s;
}

// Provisional column names in first-seen order. The same name may be
// recorded twice (a dotted key vs the same nested path, or the shallow
// and deep walks below); duplicates merge when remapping to sorted order.
const cols = [];
const seen = Object.create(null); // shallow: full column name -> id + 1
const colSeen = Object.create(null); // deep: nodeId + '\0' + key -> id + 1
const nodeSeen = Object.create(null); // deep: nodeId + '\0' + key -> nodeId + 1
const nodeByName = Object.create(null); // deep entry: prefix -> nodeId
const nodeNames = []; // nodeId -> dotted prefix, trailing dot included
const flat = []; // per row: [columnId, escapedCell, columnId, escapedCell, ...]

function cellOf(v, t) {
  return t === 'string'
    ? esc(v)
    : t === 'object'
      ? v === null
        ? ''
        : esc(JSON.stringify(v))
      : String(v);
}

// Deep walk: paths are interned as node ids, so a leaf lookup hashes
// "nodeId\0key" instead of the whole dotted name (chains reach 32 levels).
function walkDeep(obj, nodeId, row) {
  const nk = nodeId + '\0';
  for (const k in obj) {
    const v = obj[k];
    const t = typeof v;
    const key = nk + k;
    if (t === 'object' && v !== null && !Array.isArray(v)) {
      let nid = nodeSeen[key];
      if (!nid) {
        nid = nodeNames.length;
        nodeSeen[key] = nid + 1;
        nodeNames.push(nodeNames[nodeId] + k + '.');
      } else nid--;
      walkDeep(v, nid, row);
      continue;
    }
    let idx = colSeen[key];
    if (!idx) {
      idx = cols.push(nodeNames[nodeId] + k);
      colSeen[key] = idx;
    }
    row.push(idx - 1, cellOf(v, t));
  }
}

// Shallow walk: dotted prefix strings, switching to the interned walk
// once nesting reaches 4 objects below the row.
function walk(obj, prefix, depth, row) {
  for (const k in obj) {
    const v = obj[k];
    const t = typeof v;
    if (t === 'object' && v !== null && !Array.isArray(v)) {
      const p = prefix + k + '.';
      if (depth + 1 >= 4) {
        let nid = nodeByName[p];
        if (nid === undefined) {
          nid = nodeNames.length;
          nodeByName[p] = nid;
          nodeNames.push(p);
        }
        walkDeep(v, nid, row);
      } else walk(v, p, depth + 1, row);
      continue;
    }
    const col = prefix + k;
    let idx = seen[col];
    if (!idx) idx = seen[col] = cols.push(col);
    row.push(idx - 1, cellOf(v, t));
  }
}

for (let i = 0; i < rows.length; i++) {
  const row = [];
  walk(rows[i], '', 0, row);
  flat.push(row);
}

const names = [...new Set(cols)];
names.sort();
const C = names.length;
const pos = Object.create(null);
for (let i = 0; i < C; i++) pos[names[i]] = i;
const remap = new Array(cols.length);
for (let i = 0; i < cols.length; i++) remap[i] = pos[cols[i]];

let out = '';
for (let i = 0; i < C; i++) {
  if (i) out += ',';
  out += esc(names[i]);
}
out += '\n';
for (let r = 0; r < flat.length; r++) {
  if (C === 0) {
    out += '\n';
    continue;
  }
  const row = flat[r];
  const cells = new Array(C); // holes join as empty cells
  for (let i = 0; i < row.length; i += 2) cells[remap[row[i]]] = row[i + 1];
  out += cells.join(',') + '\n';
}

writeFileSync(outDir + '/' + name.replace(/\.in$/, '.out'), out);
