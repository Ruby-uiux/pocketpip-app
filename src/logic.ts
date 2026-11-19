import type { Theme } from './theme';

/* ---------- utilities ---------- */
export const pad = (n: number) => String(n).padStart(2, '0');
export const key = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const addDays = (d: Date, n: number) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
export const parseKey = (k: string) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
export const todayKey = () => key(new Date());
export const uid = () => Math.random().toString(36).slice(2, 9);

export const CURRENCIES: Record<string, { s: string; after?: boolean }> = {
  MNT: { s: '₮', after: true }, USD: { s: '$' }, EUR: { s: '€' }, GBP: { s: '£' }, KRW: { s: '₩' }, JPY: { s: '¥' },
};

const group = (n: number) => String(Math.round(Math.abs(n))).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
export const fmtNum = group;

export const money = (n: number, currency: string) => {
  const c = CURRENCIES[currency] || CURRENCIES.MNT;
  const v = group(n);
  return (n < 0 ? '−' : '') + (c.after ? v + c.s : c.s + v);
};

export const short = (n: number) =>
  n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : n >= 1000 ? Math.round(n / 1000) + 'k' : String(Math.round(n));

export const num = (v: string) => { const n = parseFloat(String(v).replace(/[^\d.]/g, '')); return isFinite(n) ? n : NaN; };

export type CatId = 'food' | 'move' | 'fun' | 'shop' | 'bills' | 'other';
export const CATS: { id: CatId; name: string; c: keyof Theme }[] = [
  { id: 'food', name: 'Food', c: 'cFood' }, { id: 'move', name: 'Transport', c: 'cMove' }, { id: 'fun', name: 'Fun', c: 'cFun' },
  { id: 'shop', name: 'Shopping', c: 'cShop' }, { id: 'bills', name: 'Bills', c: 'cBills' }, { id: 'other', name: 'Other', c: 'cOther' },
];
export const cat = (id: string) => CATS.find(c => c.id === id) || CATS[5];

/* ---------- state ---------- */
export type Entry = { id: string; d: string; cat: CatId; amt: number; note: string };
export type Jar = { id: string; name: string; target: number; saved: number };
export type Slot = 'hat' | 'face' | 'neck';
export type Wear = Partial<Record<Slot, string | null>>;
export type State = {
  v: 1; sample: boolean; currency: string; daily: number; coins: number; started: string;
  entries: Entry[]; jars: Jar[]; deposits: { d: string; jar: string; amt: number }[];
  claimed: Record<string, boolean>; owned: string[]; wear: Wear;
};

export const STORE = 'pocket-pip-v1';

export function sampleState(): State {
  const t = new Date(), k = (n: number) => key(addDays(t, n));
  const e = (n: number, c: CatId, a: number, note: string): Entry => ({ id: uid(), d: k(n), cat: c, amt: a, note });
  return {
    v: 1, sample: true, currency: 'MNT', daily: 30000, coins: 14, started: k(-6),
    entries: [
      e(-6, 'food', 8500, 'Lunch with Saraa'), e(-6, 'move', 2000, 'Bus'), e(-6, 'fun', 12000, 'Movie night'),
      e(-5, 'food', 6000, 'Tsuivan'), e(-5, 'shop', 31000, 'Winter gloves'),
      e(-4, 'food', 9200, 'Groceries'), e(-4, 'move', 1500, 'Bus'),
      e(-3, 'food', 7800, 'Lunch'), e(-3, 'bills', 15000, 'Phone top-up'),
      e(-2, 'food', 11000, 'Groceries'), e(-2, 'fun', 6500, 'Board game cafe'),
      e(-1, 'food', 5400, 'Buuz'), e(-1, 'move', 3000, 'Taxi share'),
      e(0, 'food', 4800, 'Khuushuur'), e(0, 'move', 1000, 'Bus'),
    ],
    jars: [
      { id: uid(), name: 'New phone', target: 1200000, saved: 340000 },
      { id: uid(), name: 'Trip to Khövsgöl', target: 800000, saved: 120000 },
    ],
    deposits: [], claimed: { b_jar: true }, owned: ['beanie'], wear: { hat: 'beanie', face: null, neck: null },
  };
}

export function freshState(prev?: State): State {
  return {
    v: 1, sample: false, currency: prev?.currency || 'MNT', daily: prev?.daily || 30000, coins: 0, started: todayKey(),
    entries: [], jars: [], deposits: [], claimed: {}, owned: [], wear: { hat: null, face: null, neck: null },
  };
}

/* ---------- derived numbers ---------- */
export const spentOn = (s: State, k: string) => s.entries.filter(e => e.d === k).reduce((a, e) => a + e.amt, 0);
export const ratioOn = (s: State, k: string) => (s.daily > 0 ? spentOn(s, k) / s.daily : 0);
export function streak(s: State) {
  let n = 0, d = addDays(new Date(), -1);
  while (key(d) >= s.started && spentOn(s, key(d)) <= s.daily) { n++; d = addDays(d, -1); }
  return n;
}
export const totalSaved = (s: State) => s.jars.reduce((a, j) => a + j.saved, 0);

/* ---------- moods ---------- */
export type Eyes = 'dot' | 'happy' | 'low' | 'x';
export type Mouth = 'grin' | 'smile' | 'flat' | 'frown' | 'wave';
export type Mood = { id?: string; text?: string; eyes: Eyes; mouth: Mouth; cheeks?: boolean; sweat?: boolean; tear?: boolean };

export function moodFor(r: number): Mood & { id: string; text: string } {
  if (r <= 0.5) return { id: 'thriving', text: 'Pip is thriving.', eyes: 'happy', mouth: 'grin', cheeks: true };
  if (r <= 0.85) return { id: 'comfy', text: 'Pip is comfy.', eyes: 'dot', mouth: 'smile', cheeks: true };
  if (r <= 1) return { id: 'nervous', text: 'Pip is getting nervous.', eyes: 'dot', mouth: 'flat', sweat: true };
  if (r <= 1.5) return { id: 'over', text: 'Pip is over budget.', eyes: 'low', mouth: 'frown', tear: true };
  return { id: 'broke', text: 'Pip is broke.', eyes: 'x', mouth: 'wave', tear: true };
}

export const LINES: Record<string, string[]> = {
  thriving: ['Every coin has a job.', 'Look at us, budgeting!', 'Nap time. The money is safe.', "Oink. That's thanks."],
  comfy: ['Still room for tea.', 'Nice and steady.', 'Keep the change in me.'],
  nervous: ['Maybe walk instead of taxi?', "We're close to the line…", 'Hold the snacks.'],
  over: ['Tomorrow is a new day.', "Let's make it up this week.", 'I felt that one.'],
  broke: ["I'm running on air.", 'Rattle me. Nothing.', "Let's go easy for a few days."],
};

/* ---------- shop items ---------- */
export type Item = { id: string; name: string; slot: Slot; price: number; x: number; y: number; art: string[] };
export const ITEMS: Item[] = [
  { id: 'beanie', name: 'Knit beanie', slot: 'hat', price: 12, x: 6, y: 2, art: ['.....oo.....', '....oooo....', '..rrrrrrrr..', '.rrrrrrrrrr.', '.rrrrrrrrrr.', 'RRRRRRRRRRRR', 'RoRoRoRoRoRo'] },
  { id: 'bow', name: 'Bow tie', slot: 'neck', price: 15, x: 9, y: 20, art: ['rr..rr', 'rrRRrr', 'rr..rr'] },
  { id: 'party', name: 'Party hat', slot: 'hat', price: 18, x: 9, y: 1, art: ['..yy..', '..bb..', '.bbbb.', '.yyyy.', 'bbbbbb', 'yyyyyy', 'bbbbbb'] },
  { id: 'shades', name: 'Deal shades', slot: 'face', price: 20, x: 4, y: 11, art: ['kkkkkkkkkkkkkkkk', '.kkkkk....kkkkk.', '..kkk......kkk..'] },
  { id: 'scarf', name: 'Cozy scarf', slot: 'neck', price: 25, x: 4, y: 19, art: ['bbbbbbbbbbbbbbbb', 'BBBBBBBBBBBBBBBB', '............bB..', '............bB..'] },
  { id: 'flowers', name: 'Flower crown', slot: 'hat', price: 30, x: 5, y: 6, art: ['..f..g..f..g..', 'fyfgfyfgfyfgfy'] },
  { id: 'tophat', name: "Banker's hat", slot: 'hat', price: 45, x: 7, y: 1, art: ['..kkkkkk..', '..kkkkkk..', '..kkkkkk..', '..kkkkkk..', '..rrrrrr..', 'kkkkkkkkkk'] },
  { id: 'crown', name: 'Gold crown', slot: 'hat', price: 80, x: 7, y: 3, art: ['y...yy...y', 'yy.yyyy.yy', 'yyyyyyyyyy', 'yrryyyyrry', 'yyyyyyyyyy'] },
];
export const item = (id: string) => ITEMS.find(i => i.id === id);

/* ---------- missions ---------- */
export type Mission = { id: string; daily?: boolean; name: string; hint: string; ok: boolean; reward: number };
export function missions(s: State): Mission[] {
  const t = todayKey(), y = key(addDays(new Date(), -1));
  const m = (n: number) => money(n, s.currency);
  const loggedToday = s.entries.some(e => e.d === t);
  const yOk = y >= s.started && spentOn(s, y) <= s.daily;
  const depToday = s.deposits.some(d => d.d === t);
  const st = streak(s), saved = totalSaved(s);
  return [
    { id: 'd_log:' + t, daily: true, name: "Log today's spending", hint: 'Add at least one expense', ok: loggedToday, reward: 2 },
    { id: 'd_yday:' + t, daily: true, name: 'Yesterday stayed under budget', hint: `${m(spentOn(s, y))} of ${m(s.daily)}`, ok: yOk, reward: 5 },
    { id: 'd_jar:' + t, daily: true, name: 'Feed a jar today', hint: 'Any deposit counts', ok: depToday, reward: 3 },
    { id: 'b_jar', name: 'Open your first jar', hint: 'Make a savings goal', ok: s.jars.length > 0, reward: 5 },
    { id: 'b_streak3', name: '3 days under budget', hint: `Streak: ${st} day${st === 1 ? '' : 's'}`, ok: st >= 3, reward: 10 },
    { id: 'b_log25', name: 'Log 25 expenses', hint: `${s.entries.length} / 25`, ok: s.entries.length >= 25, reward: 10 },
    { id: 'b_save10', name: 'Save 10 days of budget', hint: `${m(saved)} / ${m(s.daily * 10)}`, ok: saved >= s.daily * 10, reward: 25 },
    { id: 'b_streak7', name: 'A full week under budget', hint: `Streak: ${st} / 7`, ok: st >= 7, reward: 30 },
    { id: 'b_fill', name: 'Fill a jar to the top', hint: 'Reach any goal', ok: s.jars.some(j => j.saved >= j.target), reward: 40 },
  ];
}
export const claimable = (s: State) => missions(s).filter(m => m.ok && !s.claimed[m.id]).length;

export const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
