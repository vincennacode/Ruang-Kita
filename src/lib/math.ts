/**
 * Kalibataku math engine: parsing Indonesian-style numbers, exact-ish decimal arithmetic,
 * and child-friendly step-by-step explanations with a visual model for each operation.
 * Pure functions only, so it is easy to test and to reuse on a backend.
 */

export type Op = 'tambah' | 'kurang' | 'kali' | 'bagi';

export const OP_INFO: Record<Op, { symbol: string; name: string; meaning: string; tint: 'sky' | 'peach' | 'sun' | 'mint' }> = {
  kali: { symbol: '×', name: 'Kali', meaning: 'Perkalian adalah penjumlahan yang diulang.', tint: 'sun' },
  bagi: { symbol: '÷', name: 'Bagi', meaning: 'Pembagian adalah membagi benda sama rata ke beberapa kelompok.', tint: 'mint' },
  tambah: { symbol: '+', name: 'Tambah', meaning: 'Penjumlahan adalah menggabungkan dua jumlah menjadi satu.', tint: 'sky' },
  kurang: { symbol: '−', name: 'Kurang', meaning: 'Pengurangan adalah mengambil sebagian, sehingga jumlahnya berkurang.', tint: 'peach' },
};

export const MAX_ABS = 1_000_000_000;

export type Parsed = { ok: true; value: number } | { ok: false; error: string };

/**
 * Accepts "25", "-7", "2,5" (Indonesian decimal comma), "2.5", and "1.000" (Indonesian thousands).
 */
export function parseNumber(raw: string): Parsed {
  let s = raw.trim().replace(/\s+/g, '').replace(/^−/, '-');
  if (s === '' || s === '-') return { ok: false, error: 'Isi angkanya dulu.' };
  if (s.includes(',')) {
    s = s.replace(/\./g, '').replace(',', '.');
  } else if (/^-?\d{1,3}(\.\d{3})+$/.test(s)) {
    s = s.replace(/\./g, '');
  }
  if (!/^-?\d+(\.\d+)?$/.test(s)) return { ok: false, error: 'Gunakan angka saja, misalnya 25, -3, atau 2,5.' };
  const dec = s.split('.')[1]?.length ?? 0;
  if (dec > 4) return { ok: false, error: 'Gunakan paling banyak 4 angka di belakang koma.' };
  const value = Number(s);
  if (Math.abs(value) > MAX_ABS) return { ok: false, error: 'Angkanya terlalu besar. Coba angka di bawah 1 miliar.' };
  return { ok: true, value: Object.is(value, -0) ? 0 : value };
}

const decimals = (n: number) => {
  const s = String(n);
  if (s.includes('e')) return 10;
  return s.split('.')[1]?.length ?? 0;
};

const roundTo = (n: number, d: number) => {
  const r = Number(n.toFixed(Math.min(d, 12)));
  return Object.is(r, -0) ? 0 : r;
};

export type Computed = { ok: true; value: number; rounded: boolean } | { ok: false; error: string };

export function compute(a: number, op: Op, b: number): Computed {
  const d = Math.max(decimals(a), decimals(b));
  switch (op) {
    case 'tambah': return { ok: true, value: roundTo(a + b, d), rounded: false };
    case 'kurang': return { ok: true, value: roundTo(a - b, d), rounded: false };
    case 'kali': return { ok: true, value: roundTo(a * b, decimals(a) + decimals(b)), rounded: false };
    case 'bagi': {
      if (b === 0) return { ok: false, error: 'Tidak bisa membagi dengan nol. Kalau tidak ada kelompok, bendanya tidak bisa dibagikan ke mana pun.' };
      const exact = a / b;
      const value = roundTo(exact, 6);
      return { ok: true, value, rounded: Math.abs(value - exact) > 1e-12 };
    }
  }
}

const fmt = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 6 });
export const format = (n: number) => fmt.format(n).replace('-', '−');
/** Number written as in Indonesian maths books, without thousands dots for small numbers. */
export const f = format;

export type Visual =
  | { kind: 'objects-add'; a: number; b: number }
  | { kind: 'objects-sub'; a: number; b: number }
  | { kind: 'groups'; groups: number; perGroup: number }
  | { kind: 'share'; total: number; groups: number; perGroup: number; remainder: number }
  | { kind: 'column'; a: number; b: number; op: 'tambah' | 'kurang'; result: number }
  | { kind: 'number-line'; start: number; change: number; end: number };

export interface Step { text: string; math?: string }

export interface Explanation {
  ok: boolean;
  expression: string; // "25 × 4"
  result?: number;
  resultText: string; // "100" or error text
  summary: string; // one sentence meaning
  quick?: string; // one-line process, e.g. "25 + 25 + 25 + 25"
  steps: Step[];
  visual: Visual | null;
  note?: string;
}

const isInt = (n: number) => Number.isInteger(n);
const PLACE = ['satuan', 'puluhan', 'ratusan', 'ribuan', 'puluh ribuan', 'ratus ribuan', 'jutaan', 'puluh jutaan', 'ratus jutaan', 'miliaran'];

function columnAddSteps(a: number, b: number): Step[] {
  const da = String(a).split('').reverse().map(Number);
  const db = String(b).split('').reverse().map(Number);
  const steps: Step[] = [];
  let carry = 0;
  for (let i = 0; i < Math.max(da.length, db.length); i++) {
    const x = da[i] ?? 0, y = db[i] ?? 0, sum = x + y + carry;
    const parts = [x, y].concat(carry ? [carry] : []);
    const text = sum >= 10
      ? `Jumlahkan ${PLACE[i]}: tulis ${sum % 10}, simpan 1 ke ${PLACE[i + 1]}.`
      : `Jumlahkan ${PLACE[i]}: tulis ${sum}.`;
    steps.push({ text, math: `${parts.join(' + ')} = ${sum}` });
    carry = sum >= 10 ? 1 : 0;
  }
  if (carry) steps.push({ text: `Tulis simpanan 1 di ${PLACE[Math.max(da.length, db.length)]}.` });
  return steps;
}

function columnSubSteps(a: number, b: number): Step[] {
  const da = String(a).split('').reverse().map(Number);
  const db = String(b).split('').reverse().map(Number);
  const steps: Step[] = [];
  const cap = (t: string) => t[0].toUpperCase() + t.slice(1);
  let borrow = 0;
  for (let i = 0; i < da.length; i++) {
    const d = da[i];
    const x = d - borrow;
    const y = db[i] ?? 0;
    const isTop = i === da.length - 1;
    if (x < y) {
      const why = borrow ? `${d} sudah dipinjam 1, jadi tidak cukup` : `${d} kurang dari ${y}`;
      steps.push({ text: `${cap(PLACE[i])}: ${why}. Pinjam 1 dari ${PLACE[i + 1]}.`, math: `${x + 10} − ${y} = ${x + 10 - y}` });
      borrow = 1;
    } else {
      if (isTop && x - y === 0) steps.push({ text: `${cap(PLACE[i])} tinggal 0, jadi tidak perlu ditulis.` });
      else if (i >= db.length) steps.push({ text: `${cap(PLACE[i])}: turunkan ${x}${borrow ? ` (${d} sudah dipinjam 1)` : ''}.` });
      else steps.push({ text: `Kurangi ${PLACE[i]}.`, math: `${x} − ${y} = ${x - y}` });
      borrow = 0;
    }
  }
  return steps;
}

function lineVisual(start: number, change: number, end: number): Visual | null {
  return isInt(start) && isInt(change) && Math.abs(start) <= 20 && Math.abs(end) <= 20 && Math.abs(change) <= 20
    ? { kind: 'number-line', start, change, end }
    : null;
}

export function explain(a: number, op: Op, b: number): Explanation {
  const sym = OP_INFO[op].symbol;
  const bText = b < 0 ? `(${f(b)})` : f(b);
  const expression = `${f(a)} ${sym} ${bText}`;
  const c = compute(a, op, b);
  if (!c.ok) {
    return {
      ok: false, expression, resultText: 'Tidak bisa dihitung', summary: c.error, visual: null,
      steps: [
        { text: 'Membagi artinya membagikan benda ke beberapa kelompok.' },
        { text: `${f(a)} ÷ 0 artinya membagikan ke 0 kelompok. Tidak ada kelompok yang bisa menerima.` },
        { text: 'Karena itu, pembagian dengan nol tidak punya jawaban. Coba ganti angka kedua.' },
      ],
    };
  }
  const r = c.value;
  const base = { ok: true, expression, result: r, resultText: f(r) };
  const allNonNegInt = isInt(a) && isInt(b) && a >= 0 && b >= 0;

  if (op === 'tambah') {
    const summary = 'Penjumlahan menggabungkan dua jumlah menjadi satu.';
    if (allNonNegInt) {
      if (a <= 10 && b <= 10) {
        return { ...base, summary, quick: `${f(a)} + ${f(b)} = ${f(r)}`, visual: { kind: 'objects-add', a, b },
          steps: [
            { text: `Ada ${f(a)} benda di kelompok pertama.` },
            { text: `Ada ${f(b)} benda di kelompok kedua.` },
            { text: 'Gabungkan kedua kelompok, lalu hitung semuanya.' },
            { text: `Semuanya ada ${f(r)} benda.`, math: `${f(a)} + ${f(b)} = ${f(r)}` },
          ] };
      }
      return { ...base, summary, quick: `${f(a)} + ${f(b)} = ${f(r)}`, visual: { kind: 'column', a, b, op: 'tambah', result: r },
        steps: [{ text: 'Tulis angka bersusun ke bawah. Satuan di bawah satuan, puluhan di bawah puluhan.' }, ...columnAddSteps(a, b), { text: `Hasilnya ${f(r)}.`, math: `${f(a)} + ${f(b)} = ${f(r)}` }] };
    }
    const steps: Step[] = [];
    if (b < 0) steps.push({ text: `Menambah bilangan negatif sama dengan mengurangi.`, math: `${f(a)} + (${f(b)}) = ${f(a)} − ${f(-b)}` });
    if (a < 0 && b >= 0) steps.push({ text: `Mulai dari ${f(a)} (di bawah nol), lalu maju ${f(b)} langkah ke kanan.` });
    if (!isInt(a) || !isInt(b)) steps.push({ text: 'Untuk desimal, sejajarkan koma, lalu jumlahkan seperti biasa.' });
    steps.push({ text: `Hasilnya ${f(r)}.`, math: `${expression} = ${f(r)}` });
    return { ...base, summary, quick: `${expression} = ${f(r)}`, steps, visual: lineVisual(a, b, r) };
  }

  if (op === 'kurang') {
    const summary = 'Pengurangan mengambil sebagian, sehingga jumlahnya berkurang.';
    if (allNonNegInt && b <= a) {
      if (a <= 20) {
        return { ...base, summary, quick: `${f(a)} − ${f(b)} = ${f(r)}`, visual: { kind: 'objects-sub', a, b },
          steps: [
            { text: `Mula-mula ada ${f(a)} benda.` },
            { text: `Ambil ${f(b)} benda. Benda yang diambil dicoret.` },
            { text: 'Hitung benda yang masih tersisa.' },
            { text: `Sisanya ${f(r)} benda.`, math: `${f(a)} − ${f(b)} = ${f(r)}` },
          ] };
      }
      return { ...base, summary, quick: `${f(a)} − ${f(b)} = ${f(r)}`, visual: { kind: 'column', a, b, op: 'kurang', result: r },
        steps: [{ text: 'Tulis angka bersusun. Angka yang lebih besar di atas.' }, ...columnSubSteps(a, b), { text: `Hasilnya ${f(r)}.`, math: `${f(a)} − ${f(b)} = ${f(r)}` }] };
    }
    const steps: Step[] = [];
    if (allNonNegInt && b > a) {
      steps.push({ text: `${f(b)} lebih besar dari ${f(a)}, jadi hasilnya kurang dari nol (negatif).` });
      steps.push({ text: `Hitung dulu selisihnya.`, math: `${f(b)} − ${f(a)} = ${f(b - a)}` });
      steps.push({ text: 'Beri tanda minus di depan hasilnya.' });
    } else {
      if (b < 0) steps.push({ text: 'Mengurangi bilangan negatif sama dengan menambah.', math: `${f(a)} − (${f(b)}) = ${f(a)} + ${f(-b)}` });
      if (!isInt(a) || !isInt(b)) steps.push({ text: 'Untuk desimal, sejajarkan koma, lalu kurangi seperti biasa.' });
      if (a < 0 && b >= 0) steps.push({ text: `Mulai dari ${f(a)}, lalu mundur ${f(b)} langkah ke kiri.` });
    }
    steps.push({ text: `Hasilnya ${f(r)}.`, math: `${expression} = ${f(r)}` });
    return { ...base, summary, quick: `${expression} = ${f(r)}`, steps, visual: lineVisual(a, -b, r) };
  }

  if (op === 'kali') {
    const summary = 'Perkalian adalah penjumlahan yang diulang.';
    const neg = (a < 0) !== (b < 0) && r !== 0;
    const A = Math.abs(a), B = Math.abs(b);
    const steps: Step[] = [];
    let quick: string | undefined;
    let visual: Visual | null = null;
    if (a === 0 || b === 0) {
      steps.push({ text: 'Apa pun yang dikali nol hasilnya nol, karena tidak ada yang dijumlahkan.' });
      return { ...base, summary, quick: `${expression} = 0`, steps: [...steps, { text: 'Hasilnya 0.', math: `${expression} = 0` }], visual: null };
    }
    if (a < 0 || b < 0) steps.push({ text: `Hitung dulu tanpa tanda minus: ${f(A)} × ${f(B)}.` });
    // repeated addition: count = integer factor <= 10
    let value = A, count = B, swapped = false;
    if (!(isInt(B) && B <= 10) && isInt(A) && A <= 10) { value = B; count = A; swapped = true; }
    if (isInt(count) && count <= 10) {
      if (swapped) steps.push({ text: `Urutan perkalian boleh ditukar supaya lebih mudah.`, math: `${f(A)} × ${f(B)} = ${f(B)} × ${f(A)}` });
      const terms = Array(count).fill(f(value));
      quick = `${terms.join(' + ')} = ${f(A * B)}`;
      steps.push({ text: `${f(value)} × ${f(count)} artinya ${f(value)} dijumlahkan ${f(count)} kali.`, math: terms.join(' + ') });
      let run = value;
      for (let i = 1; i < count; i++) {
        const next = roundTo(run + value, decimals(value));
        steps.push({ text: `Tambah ${f(value)} lagi (${i + 1} dari ${f(count)}).`, math: `${f(run)} + ${f(value)} = ${f(next)}` });
        run = next;
      }
      if (isInt(value) && value <= 100) visual = { kind: 'groups', groups: count, perGroup: value };
    } else if (isInt(A) && isInt(B)) {
      const big = Math.max(A, B), small = Math.min(A, B);
      const tens = Math.floor(small / 10) * 10, ones = small % 10;
      steps.push({ text: `Pecah ${f(small)} menjadi ${f(tens)} dan ${f(ones)} supaya lebih mudah.`, math: `${f(big)} × ${f(small)} = ${f(big)} × ${f(tens)} + ${f(big)} × ${f(ones)}` });
      steps.push({ text: `Kalikan dengan ${f(tens)}.`, math: `${f(big)} × ${f(tens)} = ${f(big * tens)}` });
      if (ones) steps.push({ text: `Kalikan dengan ${f(ones)}.`, math: `${f(big)} × ${f(ones)} = ${f(big * ones)}` });
      steps.push({ text: 'Jumlahkan kedua hasil.', math: `${f(big * tens)} + ${f(big * ones)} = ${f(big * small)}` });
      quick = `${f(big)} × ${f(tens)} + ${f(big)} × ${f(ones)} = ${f(big * small)}`;
    } else {
      const da = decimals(A), db = decimals(B);
      const ia = Math.round(A * 10 ** da), ib = Math.round(B * 10 ** db);
      steps.push({ text: 'Hilangkan dulu komanya, lalu kalikan seperti bilangan bulat.', math: `${f(ia)} × ${f(ib)} = ${f(ia * ib)}` });
      steps.push({ text: `Ada ${da + db} angka di belakang koma, jadi geser koma ${da + db} langkah ke kiri.`, math: f(roundTo(A * B, da + db)) });
      quick = `${f(ia)} × ${f(ib)} = ${f(ia * ib)} → ${f(roundTo(A * B, da + db))}`;
    }
    if (neg && quick) quick = `−(${quick.split(' = ')[0]}) = ${f(r)}`;
    if (neg) steps.push({ text: 'Satu angka negatif dan satu positif, jadi hasilnya negatif.' });
    else if (a < 0 && b < 0) steps.push({ text: 'Negatif dikali negatif hasilnya positif.' });
    steps.push({ text: `Hasilnya ${f(r)}.`, math: `${expression} = ${f(r)}` });
    return { ...base, summary, quick, steps, visual };
  }

  // bagi
  const summary = 'Pembagian membagi benda sama rata ke beberapa kelompok.';
  if (allNonNegInt) {
    const q = Math.floor(a / b), rem = a % b;
    const steps: Step[] = [
      { text: `${f(a)} ÷ ${f(b)} artinya ${f(a)} benda dibagi rata ke ${f(b)} kelompok.` },
      { text: `Cari angka yang jika dikali ${f(b)} hasilnya ${rem ? 'paling dekat dengan ' : ''}${f(a)}.`, math: `${f(q)} × ${f(b)} = ${f(q * b)}` },
      { text: `Jadi setiap kelompok mendapat ${f(q)}.` },
    ];
    if (rem) {
      steps.push({ text: `Masih ada sisa ${f(rem)} yang tidak cukup dibagi rata.`, math: `${f(a)} − ${f(q * b)} = ${f(rem)}` });
      steps.push({ text: `Kalau sisanya ikut dibagi sampai habis, hasilnya ${f(r)}${c.rounded ? ' (dibulatkan)' : ''}.` });
    } else steps.push({ text: `Tidak ada sisa. Hasilnya ${f(r)}.`, math: `${expression} = ${f(r)}` });
    return {
      ...base, summary,
      quick: rem ? `${f(a)} ÷ ${f(b)} = ${f(q)} sisa ${f(rem)}` : `${f(q)} × ${f(b)} = ${f(a)}, jadi ${expression} = ${f(q)}`,
      note: rem ? `${f(q)} sisa ${f(rem)}, atau ${f(r)} dalam bentuk desimal.` : undefined,
      steps,
      visual: a <= 60 && b <= 10 ? { kind: 'share', total: a, groups: b, perGroup: q, remainder: rem } : null,
    };
  }
  const steps: Step[] = [];
  if (a < 0 || b < 0) steps.push({ text: `Bagi dulu tanpa tanda minus: ${f(Math.abs(a))} ÷ ${f(Math.abs(b))}.` });
  if (!isInt(a) || !isInt(b)) {
    const d = Math.max(decimals(a), decimals(b));
    steps.push({ text: `Kalikan kedua angka dengan ${f(10 ** d)} supaya tidak ada koma. Hasil baginya tetap sama.`, math: `${f(Math.abs(a) * 10 ** d)} ÷ ${f(Math.abs(b) * 10 ** d)}` });
  }
  if ((a < 0) !== (b < 0)) steps.push({ text: 'Satu angka negatif, jadi hasilnya negatif.' });
  else if (a < 0 && b < 0) steps.push({ text: 'Negatif dibagi negatif hasilnya positif.' });
  steps.push({ text: `Hasilnya ${f(r)}${c.rounded ? ' (dibulatkan)' : ''}.`, math: `${expression} = ${f(r)}` });
  return { ...base, summary, quick: `${expression} = ${f(r)}`, steps, visual: null };
}

/** Practice problem generator. Division is always exact; subtraction never goes below zero. */
export function makeProblem(op: Op, level: 'mudah' | 'sedang' | 'menantang', rand: () => number = Math.random): { a: number; b: number; answer: number } {
  const ri = (lo: number, hi: number) => lo + Math.floor(rand() * (hi - lo + 1));
  const max = level === 'mudah' ? 5 : level === 'sedang' ? 20 : 100;
  if (op === 'tambah') { const a = ri(0, max), b = ri(0, max); return { a, b, answer: a + b }; }
  if (op === 'kurang') { const a = ri(1, max * 2), b = ri(0, a); return { a, b, answer: a - b }; }
  const tm = level === 'mudah' ? [1, 5, 1, 3] : level === 'sedang' ? [1, 10, 2, 5] : [2, 10, 2, 10];
  const x = ri(tm[0], tm[1]), y = ri(tm[2], tm[3]);
  if (op === 'kali') return { a: x, b: y, answer: x * y };
  return { a: x * y, b: y, answer: x };
}
