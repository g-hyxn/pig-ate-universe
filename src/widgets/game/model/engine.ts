/** 게임 상태와 규칙 (렌더링 없음). render.ts 가 읽어서 그리고, loop.ts 가 매 프레임 돌린다. */
import { BOSS_BITE, BUMP_WORDS, EAT_WORDS, ENDING_LINE, OPENING, STAGES, dispSize, fmtSize } from '@/entities/stage';
import type { ItemType, BossType } from '@/entities/stage';
import { SKILLS, SKILL_IDS } from '@/entities/skill';
import type { SkillId } from '@/entities/skill';
import { BUMP_R, EDIBLE_TARGET, GROW_K, HP_MAX, OBSTACLE_TARGET, S0, S1, SAVE_KEY } from '@/shared/config';
import { SND, TAU, clamp, pick, rand, readJSON, removeKey, writeJSON } from '@/shared/lib';

export type GameState = 'title' | 'cut' | 'play' | 'tr' | 'bh' | 'end';

export interface Item {
  type: ItemType | BossType; id: string; color: string; emoji: string;
  r: number; x: number; y: number; rot: number; seed: number; flip: boolean; hit: number;
  heading: number; vx: number; vy: number; boss: boolean; hp: number; inv: number; dead?: boolean;
  /** 보스 전용: 다음 공격까지 남은 초, 공격 예고 남은 초 */
  atk: number; warn: number;
}
/** 보스가 쏘는 것. curve: 초당 진행 방향 회전(rad), 소용돌이 탄 */
export interface Shot { x: number; y: number; vx: number; vy: number; r: number; t: number; life: number; e: string; curve: number; dmg: number }
export type ParticleKind = 'crumb' | 'steam' | 'spark';
interface Particle { x: number; y: number; vx: number; vy: number; r: number; color: string; t: number; life: number; kind: ParticleKind }
interface Pop { x: number; y: number; text: string; px: number; color: string; t: number; life: number; dx: number }
/** 충격파 링 */
interface Ring { x: number; y: number; r: number; t: number; life: number; color: string }
export interface Transition { t: number; rays: [number, number][][]; caption: string; title: string; next: string; news: string }
interface Cutscene { lines: [number, string][]; i: number; t: number; done: () => void }
type Eaten = Record<string, { n: number; u: string; e?: string }>;

/** 화면 크기 (CSS px). U = UI 배율 */
export const view = { W: 800, H: 600, DPR: 1, U: 1 };
/** 생성 범위 / 정리 범위 (화면 반폭 기준 배수). 화면엔 1/SPAWN_K² 정도가 보인다 */
const SPAWN_K = 2.0, DESPAWN_K = 2.6;
/** 이 시간(초) 안에 다음 걸 먹어야 콤보 유지 */
const COMBO_T = 1.4;
export const DEBUG = typeof location !== 'undefined' && /[?&]debug/.test(location.search);

export const G = {
  state: 'title' as GameState, t: 0, stage: 0, loop: 1, eaten: {} as Eaten, order: [] as string[], started: false,
  pig: { x: 0, y: 0, r: S0, vx: 0, vy: 0, face: 1, sq: 0, sqv: 0, stun: 0, flash: 0, hp: HP_MAX, inv: 0, rot: 0 },
  /** 체력 0 → 기절 연출 중 */
  faint: null as { t: number } | null, heartT: 0, steamT: 0,
  items: [] as Item[], shots: [] as Shot[], parts: [] as Particle[], pops: [] as Pop[], rings: [] as Ring[], cam: { x: 0, y: 0, z: 1 }, shake: 0,
  boss: null as Item | null, bossSpawned: false, clearTimer: 0, stageBest: null as { name: string; r: number } | null,
  banner: null as { text: string; t: number; boss: boolean } | null,
  tr: null as Transition | null, cut: null as Cutscene | null, end: null as { t: number; burped: boolean; total: number } | null,
  bh: null as { x: number; y: number; t: number } | null, saveT: 0,
  /** 연속으로 먹으면 콤보 (t 초 안에 다음 걸 먹어야 유지) */
  combo: { n: 0, t: 0 },
  /** 레벨업 강화: 스킬 레벨, 경험치, 고르는 중인 선택지(이때 게임 멈춤), 보호막 재충전 남은 초 */
  skills: {} as Partial<Record<SkillId, number>>, lv: 1, xp: 0, pick: null as SkillId[] | null, shieldT: 0,
};
export const input = { keys: { left: false, right: false, up: false, down: false }, ptr: { active: false, x: 0, y: 0 } };

// ---------- 파생 값 ----------
const loopMul = () => 1 + 0.25 * Math.min(G.loop - 1, 4);
export const skillLv = (id: SkillId) => G.skills[id] ?? 0;
/** 효과 계산용 세기: 만렙(각성)이면 +2 레벨 보너스 */
export const skillPow = (id: SkillId) => skillLv(id) + (skillLv(id) >= SKILLS[id].max ? 2 : 0);
export const pigSpeed = () => G.pig.r * 3.1 * loopMul() * (1 + 0.06 * skillPow('speed'));
const comboT = () => COMBO_T + 0.35 * skillPow('combo');
const xpNeed = () => 12 + G.lv * 6;
/** 흡입 범위 (돼지 중심에서, 돼지 반지름 배수) */
export const magnetR = () => (skillLv('magnet') ? 1.5 + 0.3 * skillPow('magnet') : 0);
export const targetZoom = () => Math.min(view.W, view.H) / (G.pig.r * 13);
export const viewR = () => Math.hypot(view.W, view.H) / 2 / G.cam.z;
export const progress = () => clamp(Math.log(G.pig.r / S0) / Math.log(S1 / S0), 0, 1);

// ---------- HUD 스냅샷 (React 가 구독) ----------
export interface HudSnapshot {
  state: GameState; stageLabel: string; progress: number; sizeText: string; remainText: string;
  boss: { name: string; hp: number; max: number } | null; eaten: { name: string; n: number; unit: string; emoji: string }[];
  sound: boolean; save: { stage: number; loop: number } | null; canSkip: boolean;
  hp: number; hpMax: number; combo: number; comboLeft: number; fainted: boolean; stageNo: number; stageName: string; loop: number;
  lv: number; xp: number; skills: { id: SkillId; name: string; emoji: string; lv: number }[];
  pick: { id: SkillId; name: string; emoji: string; desc: string; lv: number }[] | null; shield: 'none' | 'up' | 'charging';
}
let snapshot: HudSnapshot = makeSnapshot();
const listeners = new Set<() => void>();
function makeSnapshot(): HudSnapshot {
  const st = STAGES[G.stage], p = progress(), cur = dispSize(st, p);
  const remainText = st.boss && p >= 0.999 ? (G.boss ? '보스를 먹어라!' : '꺼억…') : `다음 단계까지 ${fmtSize(Math.max(0, st.disp[1] - cur))}`;
  const s = G.state === 'title' ? loadSave() : null; // 메뉴에서만 필요
  return {
    state: G.state,
    stageLabel: `${G.stage + 1}단계 · ${st.name}${G.loop > 1 ? ` · ${G.loop}회차` : ''}`,
    progress: p, sizeText: fmtSize(cur), remainText,
    boss: G.boss ? { name: G.boss.type.name, hp: G.boss.hp, max: (G.boss.type as BossType).hp } : null,
    eaten: G.order.slice(0, 6).filter(n => G.eaten[n]).map(n => ({ name: n, n: G.eaten[n].n, unit: G.eaten[n].u, emoji: G.eaten[n].e ?? '' })),
    hp: Math.max(0, Math.round(G.pig.hp)), hpMax: HP_MAX, combo: G.combo.t > 0 ? G.combo.n : 0, comboLeft: clamp(G.combo.t / comboT(), 0, 1),
    fainted: !!G.faint, stageNo: G.stage + 1, stageName: st.name, loop: G.loop,
    lv: G.lv, xp: clamp(G.xp / xpNeed(), 0, 1),
    skills: SKILL_IDS.filter(skillLv).map(id => ({ id, name: SKILLS[id].name, emoji: SKILLS[id].emoji, lv: skillLv(id) })),
    pick: G.pick && G.pick.map(id => ({ id, name: SKILLS[id].name, emoji: SKILLS[id].emoji, lv: skillLv(id) + 1, desc: skillLv(id) + 1 >= SKILLS[id].max ? `각성! ${SKILLS[id].desc(SKILLS[id].max + 2)}` : SKILLS[id].desc(skillLv(id) + 1) })),
    shield: !skillLv('shield') ? 'none' : G.shieldT > 0 ? 'charging' : 'up',
    sound: SND.on, save: s && s.started ? { stage: s.stage, loop: s.loop } : null,
    canSkip: G.state === 'cut' && !!G.cut && G.cut.lines.length > 1,
  };
}
export function emit() { snapshot = makeSnapshot(); listeners.forEach(l => l()); }
export const store = {
  subscribe(l: () => void) { listeners.add(l); return () => { listeners.delete(l); }; },
  get: () => snapshot,
  /** SSR/하이드레이션용: 저장 데이터를 모르는 초기값 (서버/클라 불일치 방지) */
  getServer: () => serverSnapshot,
};
const serverSnapshot: HudSnapshot = { ...snapshot, save: null, sound: true };

// ---------- 저장 ----------
interface SaveData { stage: number; r: number; eaten: Eaten; order: string[]; loop: number; sound: boolean; started: boolean; skills: Partial<Record<SkillId, number>>; lv: number; xp: number }
export function loadSave(): SaveData | null {
  const s = readJSON(SAVE_KEY) as Partial<SaveData> | null;
  if (!s || typeof s !== 'object') return null;
  return {
    stage: clamp((s.stage ?? 0) | 0, 0, STAGES.length - 1),
    r: clamp(Number(s.r) || S0, S0, S1),
    eaten: s.eaten && typeof s.eaten === 'object' ? s.eaten : {},
    order: Array.isArray(s.order) ? s.order.slice(0, 20) : [],
    loop: Math.max(1, (s.loop ?? 1) | 0),
    sound: s.sound !== false,
    started: !!s.started,
    skills: Object.fromEntries(SKILL_IDS.map(id => [id, clamp((s.skills?.[id] ?? 0) | 0, 0, SKILLS[id].max)]).filter(([, l]) => l)),
    lv: Math.max(1, (s.lv ?? 1) | 0), xp: Math.max(0, Number(s.xp) || 0),
  };
}
export function writeSave() {
  writeJSON(SAVE_KEY, { stage: G.stage, r: G.pig.r, eaten: G.eaten, order: G.order, loop: G.loop, sound: SND.on, started: G.started, skills: G.skills, lv: G.lv, xp: G.xp });
}

// ---------- 생성 ----------
function makeItem(type: ItemType, r: number, x: number, y: number): Item {
  return { type, id: type.id, color: type.color, emoji: type.emoji, r, x, y, rot: type.move ? 0 : rand(-0.25, 0.25),
    seed: Math.random() * 10, flip: false, hit: 0, heading: rand(0, TAU), vx: 0, vy: 0, boss: false, hp: 0, inv: 0, atk: 0, warn: 0 };
}
/** 먹이(작은 것) 또는 장애물(큰 것) 하나 생성. 크기에 가장 가까운 종류를 고름 */
function spawnItem(near: boolean, edible: boolean) {
  const st = STAGES[G.stage], pr = G.pig.r, hw = view.W / 2 / G.cam.z, hh = view.H / 2 / G.cam.z;
  const d = edible ? pr * rand(0.25, 0.85) : pr * rand(1.15, 2.6);
  // 크기가 가까운 종류일수록 잘 나오게 가중 랜덤 (한 종류만 도배되지 않게)
  const w = st.items.map(it => Math.exp(-2.5 * Math.abs(Math.log(it.size / d))));
  let roll = Math.random() * w.reduce((a, b) => a + b, 0), best = st.items[0];
  for (let i = 0; i < w.length; i++) { roll -= w[i]; if (roll <= 0) { best = st.items[i]; break; } }
  // 화면 비율에 맞춘 사각형 안에 생성: 처음엔 화면 포함 전체, 이후엔 화면 바로 바깥(갑자기 튀어나오지 않게)
  let x = 0, y = 0;
  for (let k = 0; k < 12; k++) {
    x = rand(-SPAWN_K, SPAWN_K) * hw; y = rand(-SPAWN_K, SPAWN_K) * hh;
    const inView = Math.abs(x) < hw * 1.08 + d && Math.abs(y) < hh * 1.08 + d;
    const free = G.items.every(o => Math.hypot(o.x - G.cam.x - x, o.y - G.cam.y - y) > (o.r + d) * 0.9); // 겹치지 않게
    if ((near ? Math.hypot(x, y) > pr * 2.5 + d : !inView) && free) break;
  }
  G.items.push(makeItem(best, d, G.cam.x + x, G.cam.y + y));
}
export function startStage(fresh: boolean) {
  Object.assign(G, { items: [], shots: [], parts: [], pops: [], rings: [], boss: null, bossSpawned: false, clearTimer: 0, stageBest: null, bh: null, faint: null });
  const p = G.pig; if (fresh) p.r = S0; p.vx = p.vy = 0; p.stun = 0; p.hp = HP_MAX; p.inv = 0; p.rot = 0;
  G.cam.x = p.x; G.cam.y = p.y; G.cam.z = targetZoom();
  for (let i = 0; i < EDIBLE_TARGET + OBSTACLE_TARGET; i++) spawnItem(true, i < EDIBLE_TARGET);
  G.banner = { text: `${G.stage + 1}단계 · ${STAGES[G.stage].name}`, t: 2.2, boss: false };
  G.state = 'play'; G.started = true; writeSave(); emit();
}

// ---------- 이펙트 ----------
/** 효과 글씨. 너무 쌓이면 지저분하니 오래된 것부터 버림 */
function pop(x: number, y: number, text: string, px: number, color = '#fff', life = 0.9) {
  G.pops.push({ x, y, text, px, color, t: 0, life, dx: rand(-20, 20) });
  if (G.pops.length > 6) G.pops.shift();
}
const MAX_PARTS = 200;
function crumbs(x: number, y: number, r: number, color: string, n: number) {
  if (G.parts.length > MAX_PARTS) n = Math.min(n, 2);
  for (let i = 0; i < n; i++) {
    const a = rand(0, TAU), v = rand(1, 4) * r;
    G.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: r * rand(0.08, 0.2), color: Math.random() < 0.5 ? color : '#f5c46b', t: 0, life: rand(0.4, 0.8), kind: 'crumb' });
  }
}
function sparks(x: number, y: number, r: number, n: number, color = '#fff6a8') {
  for (let i = 0; i < n; i++) {
    const a = rand(0, TAU), v = rand(2, 6) * r;
    G.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: r * rand(0.12, 0.25), color, t: 0, life: rand(0.35, 0.6), kind: 'spark' });
  }
}
function ring(x: number, y: number, r: number, color = 'rgba(255,255,255,.9)', life = 0.45) { G.rings.push({ x, y, r, t: 0, life, color }); if (G.rings.length > 10) G.rings.shift(); }

/** 체력 깎기. 무적 시간 중엔 무시. 0 이 되면 기절 */
function hurt(dmg: number) {
  const p = G.pig;
  if (p.inv > 0 || G.faint) return;
  if (skillLv('shield') && G.shieldT <= 0) { // 보호막이 대신 맞음
    G.shieldT = Math.max(3, 14 - 2 * skillPow('shield')); p.inv = 0.8;
    ring(p.x, p.y, p.r * 2.4, 'rgba(120,220,255,.95)', 0.5); sparks(p.x, p.y, p.r * 0.4, 10, '#bff4ff');
    pop(p.x, p.y - p.r * 1.3, '보호막!', 28 * view.U, '#9ff0ff'); SND.bump(); emit();
    return;
  }
  dmg *= 1 - 0.11 * skillPow('armor');
  p.hp = Math.max(0, p.hp - dmg); p.inv = 1.0;
  pop(p.x + p.r * 1.4, p.y, `-${Math.round(dmg)}`, 26 * view.U, '#ff4d4d', 0.8);
  SND.hurt();
  if (p.hp <= 0) faint();
}
function heal(n: number) { G.pig.hp = Math.min(HP_MAX, G.pig.hp + n); }
function faint() {
  const p = G.pig;
  G.faint = { t: 0 }; p.stun = 1.8; p.vx *= 0.3; p.vy *= 0.3;
  pop(p.x, p.y - p.r * 1.6, '기절!! 꾸에엑', 48 * view.U, '#ff4d4d', 1.6);
  ring(p.x, p.y, p.r * 3, 'rgba(255,80,80,.9)', 0.7);
  G.shake = 26 * view.U; SND.faint();
}
/** 기절 끝: 보스전이면 보스가 회복, 아니면 이번 단계 진행이 절반으로 */
function recover() {
  const p = G.pig, U = view.U;
  G.faint = null; p.hp = HP_MAX; p.inv = 2.2; p.rot = 0; p.stun = 0;
  if (G.boss) {
    const max = (G.boss.type as BossType).hp;
    G.boss.hp = Math.min(max, G.boss.hp + 1); G.boss.r = Math.min(G.boss.type.size, G.boss.r / 0.95);
    pop(p.x, p.y - p.r * 1.4, `${G.boss.type.name} 체력 회복…`, 30 * U, '#ffb3b3', 1.5);
  } else {
    p.r = Math.max(S0, S0 * Math.pow(p.r / S0, 0.5));
    pop(p.x, p.y - p.r * 1.4, '쪼그라들었다…', 30 * U, '#ffb3b3', 1.5);
  }
  emit();
}
function record(type: ItemType) {
  const e = G.eaten[type.name] || (G.eaten[type.name] = { n: 0, u: type.unit });
  e.n++; e.e = type.emoji; G.order = [type.name, ...G.order.filter(n => n !== type.name)].slice(0, 20);
}

// ---------- 충돌 결과 ----------
function eat(o: Item) {
  const p = G.pig, st = STAGES[G.stage], big = o.r / p.r, U = view.U;
  p.r = Math.min(st.boss ? S1 : Infinity, Math.sqrt(p.r * p.r + GROW_K * (1 + 0.07 * skillPow('glutton')) * o.r * o.r));
  record(o.type);
  if (!G.stageBest || o.r > G.stageBest.r) G.stageBest = { name: o.type.name, r: o.r };
  const px = (18 + big * 26) * U;
  if (o.type.msg && Math.random() < 0.7) pop(o.x, o.y, o.type.msg, px * 1.1, '#ffe14d', 1.2);
  else pop(o.x, o.y, pick(EAT_WORDS), px);
  crumbs(o.x, o.y, o.r, o.color, 6 + ((big * 10) | 0));
  if (big > 0.55) { ring(o.x, o.y, o.r * 2.2); sparks(o.x, o.y, o.r * 0.5, 8); }
  heal(1.5 + big * 4);
  G.shake = Math.max(G.shake, big * big * 22 * U);
  p.sq = -0.12 - big * 0.25; p.sqv = 0;
  const c = G.combo; c.n = c.t > 0 ? c.n + 1 : 1; c.t = comboT();
  if (c.n % 10 === 0) { heal(10); sparks(p.x, p.y, p.r * 0.4, 14, '#7df9ff'); ring(p.x, p.y, p.r * 2.5, 'rgba(125,249,255,.9)'); }
  SND.eat(big > 0.6, c.n);
  G.xp += 1 + big * 2; checkLevel();
}
/** 경험치가 차면 레벨업: 아직 만렙 아닌 스킬 중 3개를 골라 보여줌 (고를 때까지 게임 멈춤) */
function checkLevel() {
  if (G.pick || G.xp < xpNeed()) return;
  G.xp -= xpNeed(); G.lv++;
  const open = SKILL_IDS.filter(id => skillLv(id) < SKILLS[id].max).sort(() => Math.random() - 0.5);
  const p = G.pig;
  ring(p.x, p.y, p.r * 3, 'rgba(255,225,77,.95)', 0.6); sparks(p.x, p.y, p.r * 0.4, 16, '#ffe14d'); SND.clear();
  if (open.length) G.pick = open.slice(0, 3); else heal(30); // 전부 만렙이면 체력 보너스
  emit();
}
export function chooseSkill(id: SkillId) {
  if (!G.pick?.includes(id)) return;
  const p = G.pig;
  G.skills[id] = skillLv(id) + 1; G.pick = null;
  if (id === 'shield') G.shieldT = 0;
  p.inv = Math.max(p.inv, 1.2); // 고르고 나서 바로 부딪히지 않게
  const awake = skillLv(id) >= SKILLS[id].max;
  pop(p.x, p.y - p.r * 1.4, awake ? `${SKILLS[id].name} 각성!!` : `${SKILLS[id].name} Lv.${skillLv(id)}`, (awake ? 44 : 30) * view.U, awake ? '#ff7df0' : '#ffe14d', awake ? 2 : 1.4);
  if (awake) { ring(p.x, p.y, p.r * 4, 'rgba(255,125,240,.95)', 0.8); sparks(p.x, p.y, p.r * 0.5, 24, '#ff9df5'); G.shake = 18 * view.U; }
  writeSave(); emit(); checkLevel();
}
function spawnBoss() {
  const b = STAGES[G.stage].boss!, a = rand(0, TAU), d = viewR() * 0.8;
  const o = makeItem(b, b.size, G.pig.x + Math.cos(a) * d, G.pig.y + Math.sin(a) * d);
  o.boss = true; o.hp = b.hp; o.rot = 0; o.atk = 3; G.boss = o; G.items.push(o); G.bossSpawned = true;
  G.banner = { text: `⚠ 보스 출현: ${b.name} ⚠`, t: 2.6, boss: true };
  SND.siren(); G.shake = 14 * view.U;
}
function biteBoss(o: Item, nx: number, ny: number) {
  const p = G.pig, U = view.U, type = o.type as BossType;
  if (o.inv > 0) return;
  o.hp--; o.r *= 0.95; o.inv = 0.8; o.hit = 0.3;
  p.vx = -nx * pigSpeed() * 1.3; p.vy = -ny * pigSpeed() * 1.3; p.sq = -0.3; p.sqv = 0;
  crumbs(o.x - nx * o.r * 0.6, o.y - ny * o.r * 0.6, o.r * 0.5, o.color, 16);
  G.shake = 16 * U; SND.eat(true);
  ring(o.x - nx * o.r * 0.6, o.y - ny * o.r * 0.6, o.r, 'rgba(255,240,180,.9)');
  if (type.kind === 'burn') { pop(p.x, p.y - p.r, '앗뜨거', 30 * U, '#ff5a1a'); p.flash = 1; SND.hot(); p.inv = 0; hurt(14); }
  else pop(o.x, o.y, pick(BOSS_BITE), 34 * U, '#ffe14d');
  if (o.hp <= 0) {
    G.items.splice(G.items.indexOf(o), 1); G.boss = null; record(type);
    for (const q of G.shots) sparks(q.x, q.y, q.r, 3); G.shots = [];
    G.stageBest = { name: type.name, r: o.r };
    pop(o.x, o.y, type.msg || '꿀꺽', 64 * U, type.kind === 'burn' ? '#ff5a1a' : '#ffe14d', 1.8);
    crumbs(o.x, o.y, o.r, o.color, 50); sparks(o.x, o.y, o.r * 0.5, 30); ring(o.x, o.y, o.r * 3, 'rgba(255,255,255,.95)', 0.7); G.shake = 34 * U;
    if (type.kind === 'gravity') { G.bh = { x: o.x, y: o.y, t: 0 }; G.state = 'bh'; SND.suck(); emit(); }
    else G.clearTimer = 1.1;
  }
}
function bump(o: Item, nx: number, ny: number, d: number) {
  const p = G.pig, over = p.r + o.r * BUMP_R - d;
  p.x -= nx * over; p.y -= ny * over;
  if (p.stun > 0) return;
  const sp = pigSpeed(); p.vx = -nx * sp * 1.6; p.vy = -ny * sp * 1.6; p.stun = 0.55; p.sq = 0.3; p.sqv = 0;
  o.hit = 0.25; G.shake = Math.max(G.shake, 10 * view.U);
  pop(p.x, p.y - p.r, pick(BUMP_WORDS), 24 * view.U, '#ff8a8a'); SND.bump();
  // 클수록 아프다
  hurt(10 + 12 * clamp(o.r / p.r - 0.9, 0, 2));
}

// ---------- 보스 공격 ----------
/** 체력 절반 이하면 광폭화: 더 자주, 더 많이 */
const enraged = (o: Item) => o.hp <= (o.type as BossType).hp / 2;
function bossAttack(o: Item, dt: number, sp: number) {
  if (G.faint) return; // 기절 중엔 봐줌
  if (o.warn > 0) { o.warn -= dt; o.hit = 0.05; if (o.warn <= 0) fire(o, sp); return; }
  o.atk -= dt;
  if (o.atk <= 0) { o.warn = 0.75; o.atk = enraged(o) ? 1.9 : 3; SND.warn(); } // 쏘기 전에 예고 (피할 시간)
}
function shoot(o: Item, a: number, speed: number, e: string, curve = 0, dmg = 10) {
  const r = G.pig.r * 0.3;
  G.shots.push({ x: o.x + Math.cos(a) * o.r * 0.7, y: o.y + Math.sin(a) * o.r * 0.7, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, r, t: 0, life: 4.5, e, curve, dmg });
}
function fire(o: Item, sp: number) {
  const kind = (o.type as BossType).kind, rage = enraged(o), p = G.pig, aim = Math.atan2(p.y - o.y, p.x - o.x), off = rand(0, TAU);
  if (kind === 'flee') { // 롯데타워: 창문·엘리베이터를 사방으로, 광폭화면 벽돌 조준 3연발 추가
    const n = rage ? 14 : 10;
    for (let i = 0; i < n; i++) shoot(o, off + (i / n) * TAU, sp * 0.7, i % 2 ? '🪟' : '🛗');
    if (rage) for (let i = -1; i <= 1; i++) shoot(o, aim + i * 0.22, sp * 1.05, '🧱', 0, 13);
  } else if (kind === 'burn') { // 태양: 불덩이 소용돌이 두 겹
    const n = rage ? 16 : 11;
    for (let i = 0; i < n; i++) { shoot(o, off + (i / n) * TAU, sp * 0.65, '🔥', 0.7); if (rage) shoot(o, off + (i / n) * TAU, sp * 0.5, '🔥', -0.7); }
  } else { // 블랙홀: 혜성을 거꾸로 도는 소용돌이로 + 돼지 쪽 부채꼴
    const n = rage ? 14 : 10;
    for (let i = 0; i < n; i++) shoot(o, off + (i / n) * TAU, sp * 0.6, '☄️', -0.9);
    for (let i = -2; i <= 2; i++) shoot(o, aim + i * 0.18, sp * 0.95, '☄️', 0, 12);
  }
  ring(o.x, o.y, o.r * 2, 'rgba(255,90,90,.9)', 0.5); G.shake = Math.max(G.shake, 10 * view.U); SND.shoot();
}
function updateShots(dt: number) {
  const p = G.pig;
  for (let i = G.shots.length - 1; i >= 0; i--) {
    const q = G.shots[i];
    q.t += dt;
    if (q.curve) { const c = Math.cos(q.curve * dt), s = Math.sin(q.curve * dt), vx = q.vx; q.vx = vx * c - q.vy * s; q.vy = vx * s + q.vy * c; }
    q.x += q.vx * dt; q.y += q.vy * dt;
    if (Math.hypot(q.x - p.x, q.y - p.y) < p.r * 0.75 + q.r) { // 맞음
      G.shots.splice(i, 1); crumbs(q.x, q.y, q.r, '#ff9a6a', 6); hurt(q.dmg); G.shake = Math.max(G.shake, 12 * view.U); continue;
    }
    if (q.t > q.life) G.shots.splice(i, 1);
  }
}

// ---------- 매 프레임 ----------
export function updatePlay(dt: number) {
  const p = G.pig, st = STAGES[G.stage], sp = pigSpeed(), { keys, ptr } = input;
  let dx = (keys.right ? 1 : 0) - (keys.left ? 1 : 0), dy = (keys.down ? 1 : 0) - (keys.up ? 1 : 0), want = 0;
  if (dx || dy) { const l = Math.hypot(dx, dy); dx /= l; dy /= l; want = 1; }
  else if (ptr.active) { // 마우스/터치 따라가기
    const wx = (ptr.x - view.W / 2) / G.cam.z + G.cam.x - p.x, wy = (ptr.y - view.H / 2) / G.cam.z + G.cam.y - p.y, d = Math.hypot(wx, wy);
    if (d > p.r * 0.3) { dx = wx / d; dy = wy / d; want = Math.min(1, d / (p.r * 2.5)); }
  }
  if (G.faint) { // 기절: 빙글빙글
    G.faint.t += dt; p.rot += dt * 14 * Math.max(0, 1 - G.faint.t / 1.8); want = 0;
    if (G.faint.t > 1.8) recover();
  }
  if (p.inv > 0) p.inv -= dt;
  if (!G.faint && skillLv('regen')) heal(skillPow('regen') * dt);
  if (G.shieldT > 0) { G.shieldT -= dt; if (G.shieldT <= 0) emit(); }
  if (p.stun > 0) { p.stun -= dt; want = 0; }
  // 체력 낮으면 심장 소리
  if (p.hp < HP_MAX * 0.3 && !G.faint) { G.heartT -= dt; if (G.heartT <= 0) { G.heartT = 0.75; SND.heart(); } }
  // 구운 돼지라 김이 모락모락
  G.steamT -= dt;
  if (G.steamT <= 0) {
    G.steamT = 0.12;
    G.parts.push({ x: p.x + rand(-0.4, 0.4) * p.r, y: p.y - p.r * 0.6, vx: rand(-0.2, 0.2) * p.r, vy: -p.r * rand(0.5, 0.9), r: p.r * rand(0.12, 0.2), color: 'rgba(255,255,255,.5)', t: 0, life: rand(0.7, 1.1), kind: 'steam' });
  }
  const a = 1 - Math.exp(-dt * (p.stun > 0 ? 3 : 10));
  p.vx += (dx * sp * want - p.vx) * a; p.vy += (dy * sp * want - p.vy) * a;
  if (G.boss && (G.boss.type as BossType).kind === 'gravity') { // 블랙홀 중력
    const b = G.boss, gx = b.x - p.x, gy = b.y - p.y, d = Math.hypot(gx, gy) || 1, f = sp * 1.6 * clamp(1 - d / (viewR() * 1.6), 0, 1);
    p.vx += (gx / d) * f * dt; p.vy += (gy / d) * f * dt;
  }
  p.x += p.vx * dt; p.y += p.vy * dt;
  if (Math.abs(p.vx) > sp * 0.1) p.face = p.vx > 0 ? 1 : -1;
  p.sqv += (-320 * p.sq - 12 * p.sqv) * dt; p.sq += p.sqv * dt; // 말랑 스프링
  if (p.flash > 0) p.flash -= dt * 1.5;
  if (G.combo.t > 0) G.combo.t -= dt;

  const vr = viewR(), hw = view.W / 2 / G.cam.z, hh = view.H / 2 / G.cam.z, mag = magnetR() * p.r, pull = sp * (0.4 + 0.1 * skillPow('magnet'));
  for (let i = G.items.length - 1; i >= 0; i--) {
    const o = G.items[i];
    if (!o) continue;
    if (o.hit > 0) o.hit -= dt;
    let ox = o.x - p.x, oy = o.y - p.y, d = Math.hypot(ox, oy) || 0.001;
    if (!o.boss && (Math.abs(o.x - G.cam.x) > hw * DESPAWN_K + o.r || Math.abs(o.y - G.cam.y) > hh * DESPAWN_K + o.r)) { G.items.splice(i, 1); continue; }
    if (o.boss) {
      const kind = (o.type as BossType).kind;
      o.inv -= dt;
      bossAttack(o, dt, sp);
      if (kind === 'flee') {
        const v = d < vr * 0.75 ? sp * 0.55 : sp * 0.15;
        o.x += (ox / d) * v * dt + Math.cos(G.t * 1.7) * v * 0.3 * dt; o.y += (oy / d) * v * dt + Math.sin(G.t * 1.3) * v * 0.3 * dt;
        o.rot = Math.sin(G.t * 3) * 0.1;
      } else if (kind === 'burn') {
        if (Math.random() < 0.5) G.parts.push({ x: o.x + rand(-1, 1) * o.r, y: o.y + rand(-1, 1) * o.r, vx: rand(-1, 1) * o.r, vy: -o.r * rand(0.5, 1.5), r: o.r * rand(0.05, 0.12), color: pick(['#ff9a1a', '#ffd000', '#ff4a1a']), t: 0, life: 0.7, kind: 'crumb' });
        if (d > vr * 1.2) { o.x -= (ox / d) * sp * 0.3 * dt; o.y -= (oy / d) * sp * 0.3 * dt; }
      } else {
        for (const q of G.items) if (!q.boss) { // 주변 물체를 빨아들임
          const gx = o.x - q.x, gy = o.y - q.y, gd = Math.hypot(gx, gy) || 1;
          if (gd < o.r * 6) {
            const v = sp * 0.8 * (1 - gd / (o.r * 6));
            q.x += ((gx / gd) * v - (gy / gd) * v * 0.8) * dt; q.y += ((gy / gd) * v + (gx / gd) * v * 0.8) * dt;
            if (gd < o.r * 0.6) q.dead = true;
          }
        }
      }
      ox = o.x - p.x; oy = o.y - p.y; d = Math.hypot(ox, oy) || 0.001;
      if (d < p.r + o.r * 0.8) { biteBoss(o, ox / d, oy / d); if (G.state !== 'play') return; }
      continue;
    }
    if (o.dead) { crumbs(o.x, o.y, o.r, o.color, 4); G.items.splice(i, 1); continue; }
    if (o.type.move) {
      let v = o.r * o.type.move * 1.2;
      if (o.r < p.r * 0.9 && d < p.r * 5) { o.heading = Math.atan2(oy, ox); v *= 1.3; } // 도망
      else o.heading += rand(-1, 1) * dt * 2;
      o.vx = Math.cos(o.heading) * v; o.vy = Math.sin(o.heading) * v; o.x += o.vx * dt; o.y += o.vy * dt; o.flip = o.vx > 0;
      ox = o.x - p.x; oy = o.y - p.y; d = Math.hypot(ox, oy) || 0.001;
    }
    if (mag && o.r < p.r * 0.9 && d < mag) { // 흡입: 가까울수록 세게 끌려옴
      const v = Math.min(d, pull * (1.4 - d / mag) * dt); o.x -= (ox / d) * v; o.y -= (oy / d) * v;
      ox = o.x - p.x; oy = o.y - p.y; d = Math.hypot(ox, oy) || 0.001;
    }
    if (o.r < p.r * 0.9) { if (d < p.r + o.r * 0.2) { G.items.splice(i, 1); eat(o); } }
    else if (d < p.r + o.r * BUMP_R) bump(o, ox / d, oy / d, d);
  }
  updateShots(dt);
  let edible = 0, big = 0;
  for (const o of G.items) if (!o.boss) { if (o.r < p.r * 0.9) edible++; else big++; }
  for (; edible < EDIBLE_TARGET; edible++) spawnItem(false, true);
  for (; big < OBSTACLE_TARGET; big++) spawnItem(false, false);

  if (st.boss) { if (!G.bossSpawned && p.r >= S1 - 0.01) spawnBoss(); }
  else if (p.r >= S1 && !G.clearTimer) G.clearTimer = 0.5;
  if (G.clearTimer > 0) { G.clearTimer -= dt; if (G.clearTimer <= 0) startTransition(); }

  G.saveT -= dt; if (G.saveT <= 0) { G.saveT = 3; writeSave(); }
  updateCam(dt);
}
function updateCam(dt: number) {
  const p = G.pig, k = 1 - Math.exp(-dt * 8);
  G.cam.x += (p.x - G.cam.x) * k; G.cam.y += (p.y - G.cam.y) * k;
  G.cam.z += (targetZoom() - G.cam.z) * (1 - Math.exp(-dt * 2.2)); // 부드러운 줌아웃
}
export function updateFx(dt: number) {
  G.shake *= Math.exp(-dt * 9);
  if (G.parts.length > MAX_PARTS * 1.5) G.parts.splice(0, G.parts.length - MAX_PARTS * 1.5);
  const drag = Math.exp(-dt * 5);
  for (let i = G.parts.length - 1; i >= 0; i--) { const q = G.parts[i]; q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.kind !== 'steam') { q.vx *= drag; q.vy *= drag; } if (q.t > q.life) G.parts.splice(i, 1); }
  for (let i = G.rings.length - 1; i >= 0; i--) { const q = G.rings[i]; q.t += dt; if (q.t > q.life) G.rings.splice(i, 1); }
  for (let i = G.pops.length - 1; i >= 0; i--) { const q = G.pops[i]; q.t += dt; if (q.t > q.life) G.pops.splice(i, 1); }
  if (G.banner) { G.banner.t -= dt; if (G.banner.t <= 0) G.banner = null; }
}

// ---------- 단계 전환 / 엔딩 / 컷씬 ----------
export function startTransition() {
  const st = STAGES[G.stage], { W, H, U } = view;
  if (G.stage >= STAGES.length - 1) { startEnding(); return; }
  const cx = W / 2 + (G.pig.x - G.cam.x) * G.cam.z, cy = H / 2 + (G.pig.y - G.cam.y) * G.cam.z;
  const rays: [number, number][][] = [];
  for (let i = 0; i < 16; i++) { // 화면 깨짐 금
    let a = (i / 16) * TAU + rand(-0.15, 0.15), x = cx, y = cy; const pts: [number, number][] = [[x, y]];
    for (let k = 0; k < 14; k++) { a += rand(-0.35, 0.35); const l = rand(30, 90) * U; x += Math.cos(a) * l; y += Math.sin(a) * l; pts.push([x, y]); }
    rays.push(pts);
  }
  const news = [`[속보] 정체불명의 통돼지, ${G.stageBest?.name ?? '무언가'} 섭취`, ...st.news.map(n => '[속보] ' + n)].join('   ◆   ');
  G.tr = { t: 0, rays, caption: st.caption ?? '', title: `${G.stage + 1}단계 클리어!`, next: STAGES[G.stage + 1].name, news };
  G.state = 'tr'; G.shake = 30 * U; SND.crack(); setTimeout(() => SND.clear(), 350); emit();
}
export function endTransition() { G.tr = null; G.stage++; startStage(true); }
export function startEnding() {
  G.state = 'end'; G.items = []; G.boss = null;
  G.end = { t: 0, burped: false, total: Object.values(G.eaten).reduce((s, e) => s + e.n, 0) };
  writeSave(); emit();
}
function startCut(lines: [number, string][], done: () => void) { G.cut = { lines, i: 0, t: 0, done }; G.state = 'cut'; emit(); }
export const cutText = () => (G.cut ? G.cut.lines[G.cut.i][1] : '');
export const CUT_CPS = 28;
export const END_CPS = 20;

/** 클릭/스페이스: 컷씬 넘기기, 전환 스킵, 엔딩 진행 */
export function advance() {
  if (G.state === 'cut' && G.cut) {
    const c = G.cut, len = [...cutText()].length;
    if (c.t * CUT_CPS < len) { c.t = len / CUT_CPS + 0.01; return; } // 타이핑 중이면 먼저 완성
    c.i++; c.t = 0;
    if (c.i >= c.lines.length) { G.cut = null; c.done(); }
    emit();
  } else if (G.state === 'tr' && G.tr) { if (G.tr.t > 1.0) endTransition(); }
  else if (G.state === 'end' && G.end) {
    const e = G.end; if (e.t < 3.2) return;
    const len = [...ENDING_LINE].length;
    if ((e.t - 3.2) * END_CPS < len) { e.t = 3.2 + len / END_CPS + 0.01; return; }
    G.loop++; G.stage = 0; G.pig.r = S0; G.end = null; Object.assign(G, { skills: {}, lv: 1, xp: 0, pick: null, shieldT: 0 }); writeSave();
    startCut([[0, `${G.loop}회차. 다시 주방 웍 앞. 돼지가 조금 더 빨라졌다. 대신 스킬은 전부 까먹었다. 꿀.`]], () => startStage(true));
  }
}

// ---------- 메뉴 액션 (features 가 호출) ----------
export function newGame() {
  Object.assign(G, { stage: 0, loop: 1, eaten: {}, order: [], started: false, skills: {}, lv: 1, xp: 0, pick: null, shieldT: 0 }); G.pig.r = S0;
  removeKey(SAVE_KEY);
  startCut(OPENING, () => startStage(true));
}
export function continueGame() {
  const s = loadSave(); if (!s) { newGame(); return; }
  Object.assign(G, { stage: s.stage, loop: s.loop, eaten: s.eaten, order: s.order, skills: s.skills, lv: s.lv, xp: s.xp, pick: null, shieldT: 0 }); G.pig.r = s.r;
  startStage(false);
}
export function skipCut() { if (G.cut) { const d = G.cut.done; G.cut = null; d(); emit(); } }
export function toggleSound() { SND.unlock(); SND.on = !SND.on; writeSave(); emit(); }
export function initFromSave() { const s = loadSave(); if (s) SND.on = s.sound; emit(); }
