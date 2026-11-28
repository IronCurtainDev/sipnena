/** Byte-mode QR, error correction L, mask 0. Returns modules, or null if the text is too long. */

const ECC_L: Array<[data: number, ecc: number, blocks: number]> = [
  [19, 7, 1],
  [34, 10, 1],
  [55, 15, 1],
  [80, 20, 1],
  [108, 26, 1],
  [136, 18, 2],
];

const ALIGN = [[], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34]];

const FORMAT_L_MASK0 = "111011111000100";

function gfTables() {
  const exp = new Uint8Array(512);
  const log = new Uint8Array(256);
  let value = 1;
  for (let i = 0; i < 255; i += 1) {
    exp[i] = value;
    log[value] = i;
    value <<= 1;
    if (value & 0x100) value ^= 0x11d;
  }
  for (let i = 255; i < 512; i += 1) exp[i] = exp[i - 255]!;
  return { exp, log };
}

const TABLES = gfTables();

function mul(a: number, b: number) {
  if (a === 0 || b === 0) return 0;
  return TABLES.exp[TABLES.log[a]! + TABLES.log[b]!]!;
}

function eccFor(data: Uint8Array, eccLen: number) {
  let poly = [1];
  for (let i = 0; i < eccLen; i += 1) {
    const next = new Array<number>(poly.length + 1).fill(0);
    for (let j = 0; j < poly.length; j += 1) {
      next[j] = (next[j] ?? 0) ^ (poly[j] ?? 0);
      next[j + 1] = (next[j + 1] ?? 0) ^ mul(poly[j] ?? 0, TABLES.exp[i]!);
    }
    poly = next;
  }
  const result = new Uint8Array(eccLen);
  for (const byte of data) {
    const factor = byte ^ (result[0] ?? 0);
    result.copyWithin(0, 1);
    result[eccLen - 1] = 0;
    if (factor === 0) continue;
    for (let i = 0; i < eccLen; i += 1) {
      result[i] = (result[i] ?? 0) ^ mul(poly[i + 1] ?? 0, factor);
    }
  }
  return result;
}

function dataCodewords(text: string, capacity: number) {
  const bytes = new TextEncoder().encode(text);
  const bits: number[] = [];
  const push = (value: number, length: number) => {
    for (let i = length - 1; i >= 0; i -= 1) bits.push((value >> i) & 1);
  };
  push(0b0100, 4);
  push(bytes.length, 8);
  for (const byte of bytes) push(byte, 8);
  const maxBits = capacity * 8;
  push(0, Math.min(4, maxBits - bits.length));
  while (bits.length % 8 !== 0) bits.push(0);
  const words = new Uint8Array(capacity);
  let pad = 0xec;
  for (let i = 0; i < capacity; i += 1) {
    if (i * 8 >= bits.length) {
      words[i] = pad;
      pad = pad === 0xec ? 0x11 : 0xec;
      continue;
    }
    let word = 0;
    for (let bit = 0; bit < 8; bit += 1)
      word = (word << 1) | (bits[i * 8 + bit] ?? 0);
    words[i] = word;
  }
  return words;
}

function interleave(words: Uint8Array, eccLen: number, blocks: number) {
  const dataLen = words.length / blocks;
  const data: Uint8Array[] = [];
  const ecc: Uint8Array[] = [];
  for (let block = 0; block < blocks; block += 1) {
    const slice = words.slice(block * dataLen, (block + 1) * dataLen);
    data.push(slice);
    ecc.push(eccFor(slice, eccLen));
  }
  const out: number[] = [];
  for (let i = 0; i < dataLen; i += 1) {
    for (const block of data) out.push(block[i] ?? 0);
  }
  for (let i = 0; i < eccLen; i += 1) {
    for (const block of ecc) out.push(block[i] ?? 0);
  }
  const bits: number[] = [];
  for (const word of out) {
    for (let bit = 7; bit >= 0; bit -= 1) bits.push((word >> bit) & 1);
  }
  return bits;
}

function finder(on: boolean[][], reserved: boolean[][], x: number, y: number) {
  for (let row = -1; row <= 7; row += 1) {
    for (let col = -1; col <= 7; col += 1) {
      const yy = y + row;
      const xx = x + col;
      if (yy < 0 || xx < 0 || yy >= on.length || xx >= on.length) continue;
      reserved[yy]![xx] = true;
      const edge = row < 0 || col < 0 || row > 6 || col > 6;
      const ring = row === 0 || col === 0 || row === 6 || col === 6;
      const core = row >= 2 && row <= 4 && col >= 2 && col <= 4;
      on[yy]![xx] = !edge && (ring || core);
    }
  }
}

export function encodeQr(text: string): boolean[][] | null {
  const byteLength = new TextEncoder().encode(text).length;
  const version = ECC_L.findIndex(([capacity]) => {
    const bits = 4 + 8 + byteLength * 8 + 4;
    return bits <= capacity * 8;
  });
  if (version < 0) return null;
  const [capacity, eccLen, blocks] = ECC_L[version]!;
  const size = 17 + (version + 1) * 4;
  const on = Array.from({ length: size }, () =>
    Array<boolean>(size).fill(false),
  );
  const reserved = Array.from({ length: size }, () =>
    Array<boolean>(size).fill(false),
  );
  finder(on, reserved, 0, 0);
  finder(on, reserved, size - 7, 0);
  finder(on, reserved, 0, size - 7);
  for (const y of ALIGN[version] ?? []) {
    for (const x of ALIGN[version] ?? []) {
      if (reserved[y]?.[x]) continue;
      for (let row = -2; row <= 2; row += 1) {
        for (let col = -2; col <= 2; col += 1) {
          reserved[y + row]![x + col] = true;
          const edge = Math.abs(row) === 2 || Math.abs(col) === 2;
          on[y + row]![x + col] = edge || (row === 0 && col === 0);
        }
      }
    }
  }
  for (let i = 0; i < size; i += 1) {
    if (!reserved[6]?.[i]) {
      on[6]![i] = i % 2 === 0;
      reserved[6]![i] = true;
    }
    if (!reserved[i]?.[6]) {
      on[i]![6] = i % 2 === 0;
      reserved[i]![6] = true;
    }
  }
  on[size - 8]![8] = true;
  reserved[size - 8]![8] = true;
  reserveFormat(reserved, size);
  const bits = interleave(dataCodewords(text, capacity), eccLen, blocks);
  let cursor = 0;
  let upward = true;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right -= 1;
    for (let vert = 0; vert < size; vert += 1) {
      const y = upward ? size - 1 - vert : vert;
      for (let shift = 0; shift < 2; shift += 1) {
        const x = right - shift;
        if (reserved[y]?.[x]) continue;
        const bit = bits[cursor] ?? 0;
        cursor += 1;
        const masked = (x + y) % 2 === 0 ? bit ^ 1 : bit;
        on[y]![x] = masked === 1;
      }
    }
    upward = !upward;
  }
  paintFormat(on, size);
  return on;
}

function reserveFormat(reserved: boolean[][], size: number) {
  const spots: Array<[number, number]> = [
    [0, 8],
    [1, 8],
    [2, 8],
    [3, 8],
    [4, 8],
    [5, 8],
    [7, 8],
    [8, 8],
    [8, 7],
    [8, 5],
    [8, 4],
    [8, 3],
    [8, 2],
    [8, 1],
    [8, 0],
  ];
  for (const [y, x] of spots) reserved[y]![x] = true;
  for (let i = 0; i < 7; i += 1) reserved[size - 1 - i]![8] = true;
  for (let i = 0; i < 8; i += 1) reserved[8]![size - 8 + i] = true;
}

function paintFormat(on: boolean[][], size: number) {
  const bits = FORMAT_L_MASK0.split("").map((bit) => bit === "1");
  const left: Array<[number, number]> = [
    [8, 0],
    [8, 1],
    [8, 2],
    [8, 3],
    [8, 4],
    [8, 5],
    [8, 7],
    [8, 8],
    [7, 8],
    [5, 8],
    [4, 8],
    [3, 8],
    [2, 8],
    [1, 8],
    [0, 8],
  ];
  bits.forEach((bit, index) => {
    const [y, x] = left[index]!;
    on[y]![x] = bit;
  });
  for (let i = 0; i < 7; i += 1) on[size - 1 - i]![8] = bits[i]!;
  for (let i = 0; i < 8; i += 1) on[8]![size - 8 + i] = bits[7 + i]!;
}
