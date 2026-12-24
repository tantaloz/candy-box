// QRコードの生成と描画。QRコードメーカー（appTest/apps/qr-maker）の、画面以外の部分をそのまま取り出したもの。
// ここは直接直さず、アプリ側を直してから取り込み直す（README「QRコード」）
'use strict';

/* =====================================================================
   QRコード エンコーダー（JIS X 0510 / ISO/IEC 18004 準拠・外部依存なし）
   ===================================================================== */
const QR = (() => {
  // 誤り訂正レベル: ord=表の行番号, bits=形式情報の値
  const ECL = {
    L: { ord: 0, bits: 1 },
    M: { ord: 1, bits: 0 },
    Q: { ord: 2, bits: 3 },
    H: { ord: 3, bits: 2 }
  };

  // ブロックあたりの誤り訂正コード語数 [レベル][バージョン]
  const ECC_PER_BLOCK = [
    [-1, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28, 28, 28, 30, 30, 26, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
    [-1, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26, 26, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28],
    [-1, 13, 22, 18, 26, 18, 24, 18, 22, 20, 24, 28, 26, 24, 20, 30, 24, 28, 28, 26, 30, 28, 30, 30, 30, 30, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
    [-1, 17, 28, 22, 16, 22, 28, 26, 26, 24, 28, 24, 28, 22, 24, 24, 30, 28, 28, 26, 28, 30, 24, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30]
  ];
  // 誤り訂正ブロック数 [レベル][バージョン]
  const NUM_BLOCKS = [
    [-1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12, 12, 12, 13, 14, 15, 16, 17, 18, 19, 19, 20, 21, 22, 24, 25],
    [-1, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21, 23, 25, 26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49],
    [-1, 1, 1, 2, 2, 4, 4, 6, 6, 8, 8, 8, 10, 12, 16, 12, 17, 16, 18, 21, 20, 23, 23, 25, 27, 29, 34, 34, 35, 38, 40, 43, 45, 48, 51, 53, 56, 59, 62, 65, 68],
    [-1, 1, 1, 2, 4, 4, 4, 5, 6, 8, 8, 11, 11, 16, 16, 18, 16, 19, 21, 25, 25, 25, 34, 30, 32, 35, 37, 40, 42, 45, 48, 51, 54, 57, 60, 63, 66, 70, 74, 77, 81]
  ];

  const MODE = {
    numeric: { indicator: 0x1, countBits: [10, 12, 14] },
    alnum:   { indicator: 0x2, countBits: [9, 11, 13] },
    byte:    { indicator: 0x4, countBits: [8, 16, 16] }
  };
  const ALNUM_CHARS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:';
  const RE_NUMERIC = /^[0-9]+$/;
  const RE_ALNUM = /^[0-9A-Z $%*+\-./:]+$/;
  const utf8 = new TextEncoder();

  const countBits = (mode, ver) => mode.countBits[ver < 10 ? 0 : ver < 27 ? 1 : 2];

  function numRawDataModules(ver) {
    let r = (16 * ver + 128) * ver + 64;
    if (ver >= 2) {
      const n = Math.floor(ver / 7) + 2;
      r -= (25 * n - 10) * n - 55;
      if (ver >= 7) r -= 36;
    }
    return r;
  }

  function numDataCodewords(ver, ecl) {
    return Math.floor(numRawDataModules(ver) / 8) - ECC_PER_BLOCK[ecl.ord][ver] * NUM_BLOCKS[ecl.ord][ver];
  }

  function detectMode(text) {
    if (RE_NUMERIC.test(text)) return 'numeric';
    if (RE_ALNUM.test(text)) return 'alnum';
    return 'byte';
  }

  function pushBits(arr, val, len) {
    for (let i = len - 1; i >= 0; i--) arr.push((val >>> i) & 1);
  }

  function makeSegment(text) {
    const modeName = detectMode(text);
    const bits = [];
    let count;
    if (modeName === 'numeric') {
      count = text.length;
      for (let i = 0; i < text.length; i += 3) {
        const chunk = text.slice(i, i + 3);
        pushBits(bits, parseInt(chunk, 10), chunk.length * 3 + 1);
      }
    } else if (modeName === 'alnum') {
      count = text.length;
      let i = 0;
      for (; i + 1 < text.length; i += 2) {
        pushBits(bits, ALNUM_CHARS.indexOf(text[i]) * 45 + ALNUM_CHARS.indexOf(text[i + 1]), 11);
      }
      if (i < text.length) pushBits(bits, ALNUM_CHARS.indexOf(text[i]), 6);
    } else {
      const bytes = utf8.encode(text);
      count = bytes.length;
      for (const b of bytes) pushBits(bits, b, 8);
    }
    return { modeName, mode: MODE[modeName], count, bits };
  }

  // 最大バージョン(40)で入る文字数（数字/英数字は文字数、バイトはバイト数）
  function capacity(modeName, eclName) {
    const mode = MODE[modeName];
    const avail = numDataCodewords(40, ECL[eclName]) * 8 - 4 - countBits(mode, 40);
    if (modeName === 'numeric') {
      const r = avail % 10;
      return Math.floor(avail / 10) * 3 + (r >= 7 ? 2 : r >= 4 ? 1 : 0);
    }
    if (modeName === 'alnum') return Math.floor(avail / 11) * 2 + (avail % 11 >= 6 ? 1 : 0);
    return Math.floor(avail / 8);
  }

  // ---- GF(256) と リード・ソロモン符号 ----
  function gfMul(x, y) {
    let z = 0;
    for (let i = 7; i >= 0; i--) {
      z = (z << 1) ^ ((z >>> 7) * 0x11D);
      z ^= ((y >>> i) & 1) * x;
    }
    return z;
  }
  function rsDivisor(degree) {
    const res = new Array(degree).fill(0);
    res[degree - 1] = 1;
    let root = 1;
    for (let i = 0; i < degree; i++) {
      for (let j = 0; j < res.length; j++) {
        res[j] = gfMul(res[j], root);
        if (j + 1 < res.length) res[j] ^= res[j + 1];
      }
      root = gfMul(root, 0x02);
    }
    return res;
  }
  function rsRemainder(data, divisor) {
    const res = new Array(divisor.length).fill(0);
    for (const b of data) {
      const factor = b ^ res.shift();
      res.push(0);
      for (let i = 0; i < divisor.length; i++) res[i] ^= gfMul(divisor[i], factor);
    }
    return res;
  }

  function addEccAndInterleave(data, ver, ecl) {
    const nb = NUM_BLOCKS[ecl.ord][ver];
    const el = ECC_PER_BLOCK[ecl.ord][ver];
    const raw = Math.floor(numRawDataModules(ver) / 8);
    const nShort = nb - raw % nb;
    const shortLen = Math.floor(raw / nb);
    const div = rsDivisor(el);
    const blocks = [];
    for (let i = 0, k = 0; i < nb; i++) {
      const dat = data.slice(k, k + shortLen - el + (i < nShort ? 0 : 1));
      k += dat.length;
      const ecc = rsRemainder(dat, div);
      if (i < nShort) dat.push(0);
      blocks.push(dat.concat(ecc));
    }
    const out = [];
    for (let i = 0; i < blocks[0].length; i++) {
      for (let j = 0; j < blocks.length; j++) {
        if (i !== shortLen - el || j >= nShort) out.push(blocks[j][i]);
      }
    }
    return out;
  }

  function alignmentPositions(ver) {
    if (ver === 1) return [];
    const n = Math.floor(ver / 7) + 2;
    const step = ver === 32 ? 26 : Math.ceil((ver * 4 + 4) / (n * 2 - 2)) * 2;
    const res = [6];
    for (let p = ver * 4 + 10; res.length < n; p -= step) res.splice(1, 0, p);
    return res;
  }

  function maskBit(m, x, y) {
    switch (m) {
      case 0: return (x + y) % 2 === 0;
      case 1: return y % 2 === 0;
      case 2: return x % 3 === 0;
      case 3: return (x + y) % 3 === 0;
      case 4: return (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0;
      case 5: return (x * y) % 2 + (x * y) % 3 === 0;
      case 6: return ((x * y) % 2 + (x * y) % 3) % 2 === 0;
      default: return ((x + y) % 2 + (x * y) % 3) % 2 === 0;
    }
  }

  // マスク評価（失点計算）
  function penalty(mod, size) {
    let p = 0;
    const line = new Array(size + 8);
    const F1 = [1, 0, 1, 1, 1, 0, 1, 0, 0, 0, 0];
    const F2 = [0, 0, 0, 0, 1, 0, 1, 1, 1, 0, 1];
    for (let pass = 0; pass < 2; pass++) {
      for (let a = 0; a < size; a++) {
        // 規則1：同色の連続
        let run = 1;
        const get = (b) => (pass === 0 ? mod[a][b] : mod[b][a]);
        let prev = get(0);
        for (let b = 1; b < size; b++) {
          const c = get(b);
          if (c === prev) run++;
          else { if (run >= 5) p += run - 2; run = 1; prev = c; }
        }
        if (run >= 5) p += run - 2;
        // 規則3：1:1:3:1:1 のパターン（外側は明とみなす）
        for (let i = 0; i < size + 8; i++) line[i] = (i >= 4 && i < size + 4 && get(i - 4)) ? 1 : 0;
        for (let i = 0; i + 11 <= size + 8; i++) {
          let m1 = true, m2 = true;
          for (let k = 0; k < 11 && (m1 || m2); k++) {
            if (line[i + k] !== F1[k]) m1 = false;
            if (line[i + k] !== F2[k]) m2 = false;
          }
          if (m1) p += 40;
          if (m2) p += 40;
        }
      }
    }
    // 規則2：2×2 の同色ブロック
    let dark = 0;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const c = mod[y][x];
        if (c) dark++;
        if (x < size - 1 && y < size - 1 && c === mod[y][x + 1] && c === mod[y + 1][x] && c === mod[y + 1][x + 1]) p += 3;
      }
    }
    // 規則4：暗モジュールの比率
    const total = size * size;
    const k = Math.max(0, Math.ceil(Math.abs(dark * 20 - total * 10) / total) - 1);
    return p + k * 10;
  }

  function buildSymbol(ver, ecl, eclName, data, seg) {
    const size = ver * 4 + 17;
    const mod = [], fn = [];
    for (let i = 0; i < size; i++) {
      mod.push(new Array(size).fill(false));
      fn.push(new Array(size).fill(false));
    }
    const setFn = (x, y, dark) => { mod[y][x] = dark; fn[y][x] = true; };

    // タイミングパターン
    for (let i = 0; i < size; i++) { setFn(6, i, i % 2 === 0); setFn(i, 6, i % 2 === 0); }
    // 位置検出パターン（分離パターン含む）
    const finder = (cx, cy) => {
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          const d = Math.max(Math.abs(dx), Math.abs(dy));
          const x = cx + dx, y = cy + dy;
          if (x >= 0 && x < size && y >= 0 && y < size) setFn(x, y, d !== 2 && d !== 4);
        }
      }
    };
    finder(3, 3); finder(size - 4, 3); finder(3, size - 4);
    // 位置合わせパターン
    const pos = alignmentPositions(ver);
    const n = pos.length;
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if ((i === 0 && j === 0) || (i === 0 && j === n - 1) || (i === n - 1 && j === 0)) continue;
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) setFn(pos[i] + dx, pos[j] + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
        }
      }
    }
    // 形式情報
    const drawFormat = (mask) => {
      const d = (ecl.bits << 3) | mask;
      let rem = d;
      for (let k = 0; k < 10; k++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
      const bits = ((d << 10) | rem) ^ 0x5412;
      const g = (k) => ((bits >>> k) & 1) !== 0;
      for (let k = 0; k <= 5; k++) setFn(8, k, g(k));
      setFn(8, 7, g(6)); setFn(8, 8, g(7)); setFn(7, 8, g(8));
      for (let k = 9; k < 15; k++) setFn(14 - k, 8, g(k));
      for (let k = 0; k < 8; k++) setFn(size - 1 - k, 8, g(k));
      for (let k = 8; k < 15; k++) setFn(8, size - 15 + k, g(k));
      setFn(8, size - 8, true);
    };
    drawFormat(0);
    // 型番情報（バージョン7以上）
    if (ver >= 7) {
      let rem = ver;
      for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1F25);
      const bits = (ver << 12) | rem;
      for (let i = 0; i < 18; i++) {
        const bit = ((bits >>> i) & 1) !== 0;
        const a = size - 11 + i % 3, b = Math.floor(i / 3);
        setFn(a, b, bit); setFn(b, a, bit);
      }
    }
    // データ配置
    const cw = addEccAndInterleave(data, ver, ecl);
    let idx = 0;
    for (let right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (let vert = 0; vert < size; vert++) {
        for (let j = 0; j < 2; j++) {
          const x = right - j;
          const upward = ((right + 1) & 2) === 0;
          const y = upward ? size - 1 - vert : vert;
          if (!fn[y][x] && idx < cw.length * 8) {
            mod[y][x] = ((cw[idx >>> 3] >>> (7 - (idx & 7))) & 1) !== 0;
            idx++;
          }
        }
      }
    }
    // マスク選択
    const applyMask = (m) => {
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) if (!fn[y][x] && maskBit(m, x, y)) mod[y][x] = !mod[y][x];
      }
    };
    let best = 0, bestPen = Infinity;
    for (let m = 0; m < 8; m++) {
      applyMask(m);
      drawFormat(m);
      const pen = penalty(mod, size);
      if (pen < bestPen) { bestPen = pen; best = m; }
      applyMask(m);
    }
    applyMask(best);
    drawFormat(best);
    return { version: ver, size, ecc: eclName, mask: best, mode: seg.modeName, dataLength: seg.count, modules: mod };
  }

  function encode(text, eclName, minVersion) {
    const ecl = ECL[eclName];
    if (!ecl) throw new Error('INVALID_ECC');
    const seg = makeSegment(text);
    let ver = Math.min(40, Math.max(1, (minVersion | 0) || 1));
    for (;;) {
      const cb = countBits(seg.mode, ver);
      if (seg.count < (1 << cb) && 4 + cb + seg.bits.length <= numDataCodewords(ver, ecl) * 8) break;
      if (ver >= 40) throw new RangeError('DATA_TOO_LONG');
      ver++;
    }
    const capBits = numDataCodewords(ver, ecl) * 8;
    const bb = [];
    pushBits(bb, seg.mode.indicator, 4);
    pushBits(bb, seg.count, countBits(seg.mode, ver));
    for (const b of seg.bits) bb.push(b);
    pushBits(bb, 0, Math.min(4, capBits - bb.length));
    pushBits(bb, 0, (8 - bb.length % 8) % 8);
    for (let pad = 0xEC; bb.length < capBits; pad ^= 0xEC ^ 0x11) pushBits(bb, pad, 8);
    const data = [];
    for (let i = 0; i < bb.length; i += 8) {
      let v = 0;
      for (let j = 0; j < 8; j++) v = (v << 1) | bb[i + j];
      data.push(v);
    }
    return buildSymbol(ver, ecl, eclName, data, seg);
  }

  return { encode, capacity, detectMode, utf8Length: (s) => utf8.encode(s).length };
})();

/* =====================================================================
   描画（形状はSVGパスで作り、Canvas と SVG の両方に同じものを出力）
   ===================================================================== */
const fmt = (n) => String(Math.round(n * 10000) / 10000);

function pRect(x, y, w, h) {
  return `M${fmt(x)} ${fmt(y)}h${fmt(w)}v${fmt(h)}h${fmt(-w)}z`;
}
function pRound(x, y, w, h, r) {
  const [tl, tr, br, bl] = Array.isArray(r) ? r : [r, r, r, r];
  let d = `M${fmt(x + tl)} ${fmt(y)}H${fmt(x + w - tr)}`;
  if (tr) d += `A${fmt(tr)} ${fmt(tr)} 0 0 1 ${fmt(x + w)} ${fmt(y + tr)}`;
  d += `V${fmt(y + h - br)}`;
  if (br) d += `A${fmt(br)} ${fmt(br)} 0 0 1 ${fmt(x + w - br)} ${fmt(y + h)}`;
  d += `H${fmt(x + bl)}`;
  if (bl) d += `A${fmt(bl)} ${fmt(bl)} 0 0 1 ${fmt(x)} ${fmt(y + h - bl)}`;
  d += `V${fmt(y + tl)}`;
  if (tl) d += `A${fmt(tl)} ${fmt(tl)} 0 0 1 ${fmt(x + tl)} ${fmt(y)}`;
  return d + 'z';
}
function pCircle(cx, cy, r) {
  return `M${fmt(cx - r)} ${fmt(cy)}a${fmt(r)} ${fmt(r)} 0 1 0 ${fmt(2 * r)} 0a${fmt(r)} ${fmt(r)} 0 1 0 ${fmt(-2 * r)} 0z`;
}
function pPolygon(pts) {
  return 'M' + pts.map(([x, y]) => `${fmt(x)} ${fmt(y)}`).join('L') + 'z';
}

const MODULE_SHAPES = {
  square:  { label: 'スクエア', draw: (x, y) => pRect(x, y, 1, 1) },
  rounded: {
    label: 'なめらか',
    draw: (x, y, nb) => pRound(x, y, 1, 1, [
      !nb.t && !nb.l ? 0.5 : 0, !nb.t && !nb.r ? 0.5 : 0,
      !nb.b && !nb.r ? 0.5 : 0, !nb.b && !nb.l ? 0.5 : 0
    ])
  },
  dot:     { label: 'ドット', draw: (x, y) => pCircle(x + 0.5, y + 0.5, 0.45) },
  soft:    { label: '角丸', draw: (x, y) => pRound(x + 0.05, y + 0.05, 0.9, 0.9, 0.28) }
};

const EYE_SHAPES = {
  square:  { label: '四角', draw: (x, y) => ({ outer: pRect(x, y, 7, 7) + pRect(x + 1, y + 1, 5, 5), inner: pRect(x + 2, y + 2, 3, 3) }) },
  rounded: { label: '角丸', draw: (x, y) => ({ outer: pRound(x, y, 7, 7, 2.1) + pRound(x + 1, y + 1, 5, 5, 1.3), inner: pRound(x + 2, y + 2, 3, 3, 0.9) }) },
  circle:  { label: '円', draw: (x, y) => ({ outer: pCircle(x + 3.5, y + 3.5, 3.5) + pCircle(x + 3.5, y + 3.5, 2.5), inner: pCircle(x + 3.5, y + 3.5, 1.5) }) },
  leaf:    { label: 'リーフ', draw: (x, y) => ({ outer: pRound(x, y, 7, 7, [2.8, 0, 2.8, 0]) + pRound(x + 1, y + 1, 5, 5, [1.8, 0, 1.8, 0]), inner: pRound(x + 2, y + 2, 3, 3, [1.2, 0, 1.2, 0]) }) }
};

// アイコン（24×24 の座標系、evenodd で塗り）
function starPath() {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 10.5 : 4.4;
    const a = -Math.PI / 2 + i * Math.PI / 5;
    pts.push([12 + r * Math.cos(a), 12.8 + r * Math.sin(a)]);
  }
  return pPolygon(pts);
}
function wifiPath() {
  const cx = 12, cy = 19.5;
  const pt = (r, deg) => {
    const a = deg * Math.PI / 180;
    return `${fmt(cx + r * Math.cos(a))} ${fmt(cy + r * Math.sin(a))}`;
  };
  let d = pCircle(cx, cy, 2);
  for (const [ri, ro] of [[4.4, 6.6], [8.6, 10.8], [12.8, 15]]) {
    d += `M${pt(ro, -135)}A${ro} ${ro} 0 0 1 ${pt(ro, -45)}L${pt(ri, -45)}A${ri} ${ri} 0 0 0 ${pt(ri, -135)}z`;
  }
  return d;
}
const ICONS = {
  none:   { label: 'なし', d: '' },
  heart:  { label: 'ハート', d: 'M12 21C12 21 2.5 15 2.5 8.6C2.5 5.6 4.8 3.5 7.5 3.5C9.4 3.5 11 4.6 12 6.2C13 4.6 14.6 3.5 16.5 3.5C19.2 3.5 21.5 5.6 21.5 8.6C21.5 15 12 21 12 21z' },
  school: {
    label: '学校',
    d: pRect(11.55, 1, 0.9, 3) + pRect(12.45, 1, 3.2, 1.9) + 'M12 4L22.5 10H1.5z' + pCircle(12, 7.6, 1.4) +
       pRect(3.5, 10, 17, 11.5) + pRect(10.2, 16, 3.6, 5.5) +
       pRect(5.6, 12.3, 2.6, 2.6) + pRect(15.8, 12.3, 2.6, 2.6) + pRect(5.6, 16.6, 2.6, 2.6) + pRect(15.8, 16.6, 2.6, 2.6)
  },
  star:   { label: '星', d: starPath() },
  home:   { label: '家', d: 'M12 2.5L1.5 11.5H4.5V21.5H10V15H14V21.5H19.5V11.5H22.5z' },
  mail:   { label: 'メール', d: pRect(2, 5, 20, 14) + 'M3.8 6.8L12 13L20.2 6.8V8.9L12 15.1L3.8 8.9z' },
  phone:  { label: 'スマホ', d: pRound(6, 1.5, 12, 21, 2.2) + pRect(7.6, 4.2, 8.8, 13.6) + pCircle(12, 19.9, 1) },
  wifi:   { label: 'Wi-Fi', d: wifiPath() },
  cafe:   {
    label: 'カフェ',
    d: pRound(3, 8, 13, 11, [0, 0, 3.5, 3.5]) + pRound(16, 9.8, 4.8, 7, [0, 3, 3, 0]) + pRound(16, 12, 2.6, 2.6, [0, 1.3, 1.3, 0]) +
       pRound(2, 20, 17, 1.6, 0.8) + pRound(6, 3, 1.4, 3.6, 0.7) + pRound(9.3, 2, 1.4, 4.6, 0.7) + pRound(12.6, 3, 1.4, 3.6, 0.7)
  }
};

ICONS.text = { label: '文字', d: 'M12 3L20.5 21H16.9L15.1 17H8.9L7.1 21H3.5L12 3zM10.2 14H13.8L12 9.9z' };

// 中央に入れる文字：フォントで描いた文字をピクセル単位で図形（パス）に変換する
const LOGO_MAX_CHARS = 8;
const FONT_STACKS = {
  sans:  { label: 'ゴシック', css: 'system-ui, -apple-system, "Helvetica Neue", Arial, "Hiragino Sans", "Noto Sans JP", sans-serif' },
  serif: { label: '明朝', css: 'Georgia, "Times New Roman", "Hiragino Mincho ProN", "Yu Mincho", "Noto Serif JP", serif' },
  mono:  { label: '等幅', css: 'ui-monospace, Menlo, Consolas, "Courier New", monospace' }
};
const cleanLogoText = (s) => Array.from(String(s || '').replace(/[\u0000-\u001f\u007f]/g, '')).slice(0, LOGO_MAX_CHARS).join('');
const glyphCache = new Map();
function textGlyph(text, font) {
  const t = cleanLogoText(text).trim();
  if (!t) return null;
  const key = font + '\u0000' + t;
  if (glyphCache.has(key)) return glyphCache.get(key);
  const PX = 128;
  const cssFont = `700 ${PX}px ${(FONT_STACKS[font] || FONT_STACKS.sans).css}`;
  const cv = document.createElement('canvas');
  const ctx = cv.getContext('2d', { willReadFrequently: true });
  ctx.font = cssFont;
  const mt = ctx.measureText(t);
  const left = Math.ceil(mt.actualBoundingBoxLeft || 0);
  const right = Math.ceil(mt.actualBoundingBoxRight || mt.width);
  const asc = Math.ceil(mt.actualBoundingBoxAscent || PX * 0.8);
  const desc = Math.ceil(mt.actualBoundingBoxDescent || PX * 0.2);
  cv.width = Math.max(1, left + right + 8);
  cv.height = Math.max(1, asc + desc + 8);
  ctx.font = cssFont;
  ctx.fillStyle = '#000';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(t, left + 4, asc + 4);
  const W = cv.width, H = cv.height;
  const px = ctx.getImageData(0, 0, W, H).data;
  const runs = [];
  let minX = W, maxX = -1, minY = H, maxY = -1;
  for (let y = 0; y < H; y++) {
    let start = -1;
    for (let x = 0; x <= W; x++) {
      const ink = x < W && px[(y * W + x) * 4 + 3] >= 128;
      if (ink && start < 0) start = x;
      if (!ink && start >= 0) {
        runs.push([start, y, x - start]);
        if (start < minX) minX = start;
        if (x - 1 > maxX) maxX = x - 1;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        start = -1;
      }
    }
  }
  let g = null;
  if (runs.length) {
    g = {
      d: runs.map(([x, y, w]) => `M${x - minX} ${y - minY}h${w}v1h${-w}z`).join(''),
      w: maxX - minX + 1,
      h: maxY - minY + 1
    };
  }
  if (glyphCache.size > 60) glyphCache.clear();
  glyphCache.set(key, g);
  return g;
}

// 模様を消して絵柄を置く中央の領域（モジュール単位）
function hideBox(N, opt) {
  if (!opt.icon || opt.icon === 'none') return null;
  if (opt.icon === 'text') {
    const g = textGlyph(opt.logoText, opt.logoFont);
    if (!g) return null;
    const odd = (n) => (n % 2 === 0 ? n - 1 : n);
    let h = Math.max(5, Math.round(N * 0.18));
    if (h % 2 === 0) h++;
    // 位置検出パターン・タイミングパターンにかからず、全体の約7%以内に収める
    const maxW = odd(Math.min(N - 16, Math.floor(0.07 * N * N / h)));
    h = Math.min(h, maxW);
    const pad = h * 0.14;
    let w = Math.ceil((h - 2 * pad) * g.w / g.h + 2 * pad);
    if (w % 2 === 0) w++;
    w = Math.min(Math.max(w, h), maxW);
    return { x: (N - w) / 2, y: (N - h) / 2, w, h, pad, glyph: g };
  }
  let k = Math.round(N * 0.24);
  if (k % 2 === 0) k++;
  k = Math.max(k, 5);
  return { x: (N - k) / 2, y: (N - k) / 2, w: k, h: k, pad: k * 0.12, glyph: { d: ICONS[opt.icon].d, w: 24, h: 24 } };
}

function buildScene(qr, opt) {
  const N = qr.size, m = opt.margin;
  const hide = hideBox(N, opt);
  const isEye = (x, y) => (x < 7 && y < 7) || (x >= N - 7 && y < 7) || (x < 7 && y >= N - 7);
  const inHide = (x, y) => hide && x >= hide.x && x < hide.x + hide.w && y >= hide.y && y < hide.y + hide.h;
  const drawn = (x, y) => x >= 0 && y >= 0 && x < N && y < N && qr.modules[y][x] && !isEye(x, y) && !inHide(x, y);
  const shape = (MODULE_SHAPES[opt.module] || MODULE_SHAPES.square).draw;
  const parts = [];
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      if (drawn(x, y)) parts.push(shape(x + m, y + m, { t: drawn(x, y - 1), b: drawn(x, y + 1), l: drawn(x - 1, y), r: drawn(x + 1, y) }));
    }
  }
  const items = [{ d: parts.join(''), paint: 'fg', rule: 'nonzero' }];
  const eye = (EYE_SHAPES[opt.eye] || EYE_SHAPES.square).draw;
  const outer = [], inner = [];
  for (const [ex, ey] of [[0, 0], [N - 7, 0], [0, N - 7]]) {
    const e = eye(ex + m, ey + m);
    outer.push(e.outer);
    inner.push(e.inner);
  }
  items.push({ d: outer.join(''), paint: 'accent', rule: 'evenodd' });
  items.push({ d: inner.join(''), paint: 'accent', rule: 'evenodd' });
  if (hide) {
    const g = hide.glyph;
    const s = Math.min((hide.w - 2 * hide.pad) / g.w, (hide.h - 2 * hide.pad) / g.h);
    items.push({
      d: g.d, paint: 'accent', rule: opt.icon === 'text' ? 'nonzero' : 'evenodd',
      tx: hide.x + m + (hide.w - g.w * s) / 2, ty: hide.y + m + (hide.h - g.h * s) / 2, s
    });
  }
  return { T: N + 2 * m, N, m, items };
}

function renderToCanvas(canvas, scene, px, c) {
  canvas.width = px;
  canvas.height = px;
  const ctx = canvas.getContext('2d');
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, px, px);
  const u = px / scene.T;
  ctx.setTransform(u, 0, 0, u, 0, 0);
  if (!c.transparent) {
    ctx.fillStyle = c.bg;
    ctx.fillRect(0, 0, scene.T, scene.T);
  }
  let fgPaint = c.fg;
  if (c.gradient) {
    const g = ctx.createLinearGradient(scene.m, scene.m, scene.m + scene.N, scene.m + scene.N);
    g.addColorStop(0, c.fg);
    g.addColorStop(1, c.fg2);
    fgPaint = g;
  }
  for (const it of scene.items) {
    if (!it.d) continue;
    ctx.fillStyle = it.paint === 'fg' ? fgPaint : c.accent;
    if (it.s) {
      ctx.save();
      ctx.translate(it.tx, it.ty);
      ctx.scale(it.s, it.s);
      ctx.fill(new Path2D(it.d), it.rule);
      ctx.restore();
    } else {
      ctx.fill(new Path2D(it.d), it.rule);
    }
  }
}

function renderToSVG(scene, px, c) {
  const T = fmt(scene.T);
  let defs = '';
  let fgRef = c.fg;
  if (c.gradient) {
    const a = fmt(scene.m), b = fmt(scene.m + scene.N);
    defs = `<defs><linearGradient id="qrg" gradientUnits="userSpaceOnUse" x1="${a}" y1="${a}" x2="${b}" y2="${b}"><stop offset="0" stop-color="${c.fg}"/><stop offset="1" stop-color="${c.fg2}"/></linearGradient></defs>`;
    fgRef = 'url(#qrg)';
  }
  let body = c.transparent ? '' : `<rect width="${T}" height="${T}" fill="${c.bg}"/>`;
  for (const it of scene.items) {
    if (!it.d) continue;
    const fill = it.paint === 'fg' ? fgRef : c.accent;
    const tr = it.s ? ` transform="translate(${fmt(it.tx)} ${fmt(it.ty)}) scale(${Math.round(it.s * 1e6) / 1e6})"` : '';
    body += `<path d="${it.d}" fill="${fill}" fill-rule="${it.rule}"${tr}/>`;
  }
  return `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="0 0 ${T} ${T}">${defs}${body}</svg>\n`;
}

