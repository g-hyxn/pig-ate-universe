/**
 * 그림 코드는 전부 여기 한곳에.
 * 물체/돼지는 "반지름 50" 좌표계로 그린다 (호출부에서 scale).
 * 나중에 이미지로 바꾸려면 ITEM_SPRITES[id] 를 drawImage 하는 함수로 교체하면 끝.
 */
import { TAU, clamp, rand } from '@/shared/lib';
import { blob, ctx, ell, emoji, font, outlined, rrect, windows } from './canvas';

export interface SpriteItem { id: string; color: string; emoji: string; seed: number }
export interface PigPose { x: number; y: number; r: number; vx: number; vy: number; face: number; sq: number; stun: number; flash: number }
export interface PatternStyle { pattern: 'tile' | 'wood' | 'road' | 'city' | 'waves' | 'stars'; line: string }
type ItemDrawer = (o: SpriteItem, t: number) => void;

function defaultItem(o: SpriteItem) {
  ell(0, 6, 46, 46, 'rgba(0,0,0,.12)');
  ctx.globalAlpha = 0.45; ell(0, 0, 46, 46, o.color); ctx.globalAlpha = 1;
  emoji(o.emoji || '❓', 0, 4, 72);
}

const galaxy: ItemDrawer = (o, t) => {
  ctx.save(); ctx.rotate(t * 0.3 + o.seed);
  for (let i = 0; i < 120; i++) {
    const arm = i % 2, k = i / 120, a = k * 9 + arm * Math.PI, d = k * 48;
    ctx.fillStyle = arm ? 'rgba(180,200,255,.85)' : 'rgba(255,220,255,.85)';
    ctx.fillRect(Math.cos(a) * d - 1.5, Math.sin(a) * d * 0.6 - 1.5, 3, 3);
  }
  ell(0, 0, 9, 6, '#fff6d0'); ctx.restore();
};

export const ITEM_SPRITES: Record<string, ItemDrawer> = {
  nugget(o) {
    blob(o.seed, 14, 44, 0.12, '#9c5d17');
    ctx.save(); ctx.scale(0.92, 0.9); blob(o.seed, 14, 44, 0.12, '#e4a43c'); ctx.restore();
    for (let i = 0; i < 7; i++) ell(Math.sin(i * 2.1 + o.seed) * 25, Math.cos(i * 1.7) * 22, 4, 3, '#b8761f');
  },
  oil() {
    rrect(-20, -30, 40, 76, 10, '#f2c94c', '#8a6d1a'); rrect(-9, -48, 18, 20, 4, '#e33', '#000');
    rrect(-16, -5, 32, 24, 3, '#fff');
    ctx.fillStyle = '#c00'; ctx.font = font(12); ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillText('식용유', 0, 11);
  },
  microwave() {
    rrect(-48, -32, 96, 64, 8, '#d4d9de', '#333'); rrect(-40, -24, 58, 48, 5, '#2a2f36');
    ctx.globalAlpha = 0.35; ell(-11, 0, 14, 10, '#ffd36b'); ctx.globalAlpha = 1;
    for (let i = 0; i < 3; i++) ell(32, -14 + i * 14, 4, 4, '#555');
  },
  fridge() {
    rrect(-30, -50, 60, 100, 8, '#f3f6f9', '#5a6470');
    ctx.fillStyle = '#5a6470'; ctx.fillRect(-30, -14, 60, 3); ctx.fillRect(18, -40, 4, 20); ctx.fillRect(18, -4, 4, 30);
    emoji('🧲', -12, -32, 14);
  },
  elevator() {
    rrect(-34, -48, 68, 96, 4, '#b8bec5', '#333');
    ctx.fillStyle = '#8d949c'; ctx.fillRect(-28, -34, 27, 78); ctx.fillRect(1, -34, 27, 78);
    ctx.fillStyle = '#f33'; ctx.font = font(16); ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillText('▲▼', 0, -38);
  },
  apt() {
    rrect(-28, -50, 56, 100, 3, '#eadfca', '#6b5a44'); windows(-28, -44, 56, 92, 4, 9, '#6e8bb0');
    ctx.fillStyle = '#4b9a5a'; ctx.font = font(13); ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillText('101', 0, -40);
  },
  b63() {
    ctx.beginPath(); ctx.moveTo(-22, 50); ctx.lineTo(-14, -50); ctx.lineTo(14, -44); ctx.lineTo(22, 50); ctx.closePath();
    const g = ctx.createLinearGradient(-22, 0, 22, 0); g.addColorStop(0, '#a87a1a'); g.addColorStop(0.5, '#ffe28a'); g.addColorStop(1, '#a87a1a');
    ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 1.5;
    for (let y = -40; y < 50; y += 8) { ctx.beginPath(); ctx.moveTo(-20, y); ctx.lineTo(20, y); ctx.stroke(); }
  },
  lotte(_o, t) {
    ell(0, 0, 50, 50, 'rgba(255,40,40,.18)');
    ctx.beginPath(); ctx.moveTo(-20, 50); ctx.quadraticCurveTo(-14, -10, -3, -50); ctx.lineTo(3, -50); ctx.quadraticCurveTo(14, -10, 20, 50); ctx.closePath();
    const g = ctx.createLinearGradient(-20, 0, 20, 0); g.addColorStop(0, '#5f7a94'); g.addColorStop(0.5, '#e4f0ff'); g.addColorStop(1, '#5f7a94');
    ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#2b3b4c'; ctx.lineWidth = 2; ctx.stroke();
    ctx.strokeStyle = 'rgba(40,60,90,.35)';
    for (let y = -40; y < 50; y += 6) { const w = 3 + (y + 50) * 0.17; ctx.beginPath(); ctx.moveTo(-w, y); ctx.lineTo(w, y); ctx.stroke(); }
    ell(0, -52, 3, 3, (t * 4 | 0) % 2 ? '#f33' : '#600');
    ell(-5, -18, 2, 2.5, '#000'); ell(5, -18, 2, 2.5, '#000');
    ctx.beginPath(); ctx.arc(0, -10, 4, 0.1, Math.PI - 0.1); ctx.strokeStyle = '#000'; ctx.lineWidth = 1.5; ctx.stroke();
  },
  pyramid() {
    ctx.beginPath(); ctx.moveTo(-48, 38); ctx.lineTo(0, -42); ctx.lineTo(48, 38); ctx.closePath(); ctx.fillStyle = '#e0c07a'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, -42); ctx.lineTo(48, 38); ctx.lineTo(10, 38); ctx.closePath(); ctx.fillStyle = '#b8964f'; ctx.fill();
    emoji('🐫', -30, 34, 16);
  },
  jeju(o) {
    blob(o.seed, 16, 44, 0.18, '#e8d9a0');
    ctx.save(); ctx.scale(0.85, 0.8); blob(o.seed, 16, 44, 0.18, '#4f9a4a'); ctx.restore();
    emoji('🍊', 0, 0, 36);
  },
  korea() {
    const pts = [[-8, -50], [18, -42], [30, -30], [22, -12], [26, 8], [24, 28], [12, 46], [-10, 44], [-14, 30], [-6, 16], [-18, 4], [-12, -12], [-26, -22], [-20, -36]];
    ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath();
    ctx.fillStyle = '#5fae5a'; ctx.fill(); ctx.strokeStyle = '#2e6b2c'; ctx.lineWidth = 3; ctx.stroke();
    emoji('🌶️', 2, 10, 22);
  },
  continent(o) {
    blob(o.seed, 18, 46, 0.28, '#4f8a3a');
    ctx.save(); ctx.scale(0.7, 0.65); blob(o.seed + 1, 12, 40, 0.3, '#a08a4f'); ctx.restore();
  },
  mars() { ell(0, 0, 48, 48, '#c9472a'); ell(-14, -10, 9, 7, '#a1351d'); ell(16, 14, 12, 9, '#a1351d'); ell(10, -24, 5, 4, '#a1351d'); },
  jupiter() {
    ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 48, 0, TAU); ctx.clip();
    ['#e8cfa0', '#c98f5a', '#f0dcb8', '#b9784a', '#e8cfa0', '#c98f5a', '#f0dcb8'].forEach((col, i) => { ctx.fillStyle = col; ctx.fillRect(-50, -50 + i * 15, 100, 15); });
    ell(16, 14, 12, 7, '#c0442e'); ctx.restore();
  },
  saturn() {
    ctx.lineWidth = 7; ctx.strokeStyle = '#c9a96e'; ctx.beginPath(); ctx.ellipse(0, 0, 50, 14, -0.3, Math.PI, TAU); ctx.stroke();
    ell(0, 0, 30, 30, '#e3c58a'); ctx.fillStyle = 'rgba(160,120,60,.4)'; ctx.fillRect(-30, -6, 60, 5);
    ctx.strokeStyle = '#ffde9e'; ctx.beginPath(); ctx.ellipse(0, 0, 50, 14, -0.3, 0, Math.PI); ctx.stroke();
    emoji('🍰', 40, -20, 16);
  },
  sun(_o, t) {
    ctx.save(); ctx.rotate(t * 0.6); ctx.fillStyle = '#ff7b00';
    for (let i = 0; i < 16; i++) {
      ctx.rotate(TAU / 16); ctx.beginPath(); ctx.moveTo(-8, -44); ctx.lineTo(0, -60 - 6 * Math.sin(t * 8 + i)); ctx.lineTo(8, -44); ctx.fill();
    }
    ctx.restore();
    const g = ctx.createRadialGradient(-10, -10, 4, 0, 0, 48); g.addColorStop(0, '#fff7b0'); g.addColorStop(0.5, '#ffd000'); g.addColorStop(1, '#ff8a00');
    ell(0, 0, 48, 48, g);
    ctx.strokeStyle = '#7a2a00'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-22, -16); ctx.lineTo(-8, -10); ctx.moveTo(22, -16); ctx.lineTo(8, -10); ctx.stroke();
    ell(-14, -2, 4, 5, '#7a2a00'); ell(14, -2, 4, 5, '#7a2a00');
    ctx.beginPath(); ctx.arc(0, 22, 10, Math.PI + 0.3, TAU - 0.3); ctx.stroke();
  },
  nebula() {
    const g = ctx.createRadialGradient(0, 0, 4, 0, 0, 50); g.addColorStop(0, 'rgba(255,200,255,.9)'); g.addColorStop(0.6, 'rgba(200,80,200,.45)'); g.addColorStop(1, 'rgba(120,40,180,0)');
    ell(0, 0, 50, 50, g); ell(14, -10, 20, 14, 'rgba(120,200,255,.35)');
  },
  galaxy,
  cluster(o, t) {
    for (let i = 0; i < 6; i++) {
      const a = i + o.seed;
      ctx.save(); ctx.translate(Math.cos(a) * 28, Math.sin(a * 1.3) * 28); ctx.scale(0.35, 0.35); galaxy(o, t); ctx.restore();
    }
  },
  quasar() {
    const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 44); g.addColorStop(0, '#fff'); g.addColorStop(0.3, '#9ff'); g.addColorStop(1, 'rgba(0,120,255,0)');
    ell(0, 0, 44, 44, g); ctx.strokeStyle = 'rgba(180,255,255,.8)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, -50); ctx.lineTo(0, 50); ctx.stroke();
  },
  blackhole(_o, t) {
    const g = ctx.createRadialGradient(0, 0, 20, 0, 0, 50);
    g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.55, 'rgba(255,140,40,.9)'); g.addColorStop(0.75, 'rgba(255,60,120,.4)'); g.addColorStop(1, 'rgba(80,0,120,0)');
    ell(0, 0, 50, 50, g);
    ctx.save(); ctx.rotate(t * 2); ctx.strokeStyle = 'rgba(255,220,150,.8)'; ctx.lineWidth = 3;
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(0, 0, 40 - i * 4, 14 - i * 3, i, 0, Math.PI * 1.2); ctx.stroke(); }
    ctx.restore(); ell(0, 0, 22, 22, '#000'); ell(-7, -4, 3, 3, '#fff'); ell(7, -4, 3, 3, '#fff');
  },
};

/** 월드 좌표에 물체 하나 그리기. danger=true 면 "못 먹음" 빨간 점선 */
export function drawItem(o: SpriteItem & { x: number; y: number; r: number; rot: number; flip: boolean; hit: number }, danger: boolean, t: number) {
  ctx.save(); ctx.translate(o.x, o.y); const s = o.r / 50; ctx.scale(s, s);
  if (danger) {
    ctx.setLineDash([8, 8]); ctx.strokeStyle = 'rgba(220,30,30,.45)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, 0, 54, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
  }
  if (o.hit > 0) ctx.translate(rand(-4, 4), rand(-4, 4));
  ctx.rotate(o.rot); if (o.flip) ctx.scale(-1, 1);
  (ITEM_SPRITES[o.id] || defaultItem)(o, t);
  ctx.restore();
}

/** 통돼지 구이 (입에 사과, 등에 불꽃). face: 1 오른쪽 / -1 왼쪽 */
export function drawPig(p: PigPose, t: number) {
  ctx.save(); ctx.translate(p.x, p.y); const s = p.r / 50; ctx.scale(s, s);
  ell(0, 44, 50, 9, 'rgba(0,0,0,.2)');
  const moving = Math.hypot(p.vx, p.vy) > p.r * 0.3;
  ctx.translate(0, moving ? -Math.abs(Math.sin(t * 14)) * 4 : 0);
  ctx.scale(p.face * (1 + p.sq), 1 - p.sq);
  // 꼬리
  ctx.strokeStyle = '#8a3b12'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath();
  for (let i = 0; i < 20; i++) {
    const a = i * 0.6, rr = 9 - i * 0.35, x = -54 + Math.cos(a) * rr - i * 0.4, y = -8 + Math.sin(a) * rr;
    if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
  }
  ctx.stroke();
  // 다리
  const lw = moving ? Math.sin(t * 18) * 5 : 0;
  ([[-30, lw], [-14, -lw], [14, lw], [28, -lw]] as const).forEach(([x, d]) => rrect(x - 5 + d, 22, 11, 22, 4, '#7a3210'));
  // 몸
  const g = ctx.createRadialGradient(-10, -18, 4, 0, 0, 60); g.addColorStop(0, '#f6b56a'); g.addColorStop(0.55, '#cd6a2c'); g.addColorStop(1, '#8a3b12');
  ell(0, 0, 52, 38, g);
  ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, 52, 38, 0, 0, TAU); ctx.clip();
  ctx.strokeStyle = 'rgba(90,30,5,.45)'; ctx.lineWidth = 3;
  for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(-40 + i * 14, -40); ctx.lineTo(-50 + i * 14, 40); ctx.stroke(); }
  if (p.flash > 0) { ctx.fillStyle = `rgba(255,30,0,${Math.min(0.7, p.flash)})`; ctx.fillRect(-60, -50, 120, 100); }
  ctx.restore();
  ell(-10, -24, 22, 6, 'rgba(255,255,255,.35)');
  // 귀
  ctx.beginPath(); ctx.moveTo(20, -30); ctx.lineTo(30, -52); ctx.lineTo(40, -26); ctx.closePath(); ctx.fillStyle = '#b3531f'; ctx.fill();
  // 눈
  ctx.strokeStyle = '#3a1404'; ctx.lineWidth = 3.5;
  if (p.stun > 0) { ctx.font = font(16); ctx.fillStyle = '#3a1404'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('@', 32, -12); }
  else { ctx.beginPath(); ctx.arc(32, -10, 6, Math.PI + 0.3, TAU - 0.3); ctx.stroke(); }
  ell(36, 4, 7, 5, 'rgba(255,90,90,.35)');
  // 코 + 사과
  ell(50, 0, 10, 13, '#e08a52'); ell(53, -4, 2.2, 3, '#5a1f06'); ell(53, 4, 2.2, 3, '#5a1f06');
  ell(54, 20, 12, 11, '#e3262f'); ell(50, 16, 4, 3, 'rgba(255,255,255,.5)');
  ctx.beginPath(); ctx.moveTo(56, 9); ctx.quadraticCurveTo(64, 2, 66, 8); ctx.fillStyle = '#3c9a2f'; ctx.fill();
  // 불꽃
  emoji('🔥', -6, -46 - Math.sin(t * 12) * 2, 30 + Math.sin(t * 17) * 3);
  if (p.stun > 0) for (let i = 0; i < 3; i++) { const a = t * 6 + (i * TAU) / 3; emoji('💫', 10 + Math.cos(a) * 30, -60 + Math.sin(a) * 8, 16); }
  ctx.restore();
}

/** 배경 패턴: 여러 배율 격자를 겹쳐서 줌아웃할 때 바닥이 작아지는 느낌 */
export function drawPattern(st: PatternStyle, cam: { x: number; y: number; z: number }, vr: number, W: number, H: number) {
  const z = cam.z;
  for (const L of [5, 20, 80, 320, 1280]) {
    const sp = L * z, minSp = st.pattern === 'stars' ? 36 : 14;
    if (sp < minSp || sp > Math.max(W, H) * 2) continue;
    const a = clamp((sp - minSp) / minSp, 0, 1) * (sp > Math.max(W, H) ? 0.3 : 1);
    const x0 = Math.floor((cam.x - vr) / L) * L, x1 = cam.x + vr, y0 = Math.floor((cam.y - vr) / L) * L, y1 = cam.y + vr;
    ctx.globalAlpha = a; ctx.strokeStyle = st.line; ctx.fillStyle = st.line; ctx.lineWidth = (st.pattern === 'road' ? 3 : 1.5) / z;
    if (st.pattern === 'stars' || st.pattern === 'waves') {
      for (let x = x0; x < x1; x += L) for (let y = y0; y < y1; y += L) {
        const h = Math.sin(x * 12.9898 + y * 78.233 + L) * 43758.5453, f = h - Math.floor(h), f2 = (f * 7.13) % 1;
        if (st.pattern === 'stars') { ctx.globalAlpha = a * (0.4 + f2 * 0.6); const d = (1 + f2 * 1.5) / z; ctx.fillRect(x + f * L, y + f2 * L, d, d); }
        else { ctx.beginPath(); ctx.arc(x + f * L, y + f2 * L, L * 0.08, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }
      }
    } else {
      const wood = st.pattern === 'wood';
      ctx.beginPath();
      if (!wood) for (let x = x0; x < x1; x += L) { ctx.moveTo(x, y0); ctx.lineTo(x, y1); }
      for (let y = y0; y < y1; y += L * (wood ? 0.5 : 1)) { ctx.moveTo(x0, y); ctx.lineTo(x1, y); }
      if (wood) for (let x = x0; x < x1; x += L) for (let y = y0, k = 0; y < y1; y += L * 0.5, k++) { const xx = x + (k % 2) * L * 0.5; ctx.moveTo(xx, y); ctx.lineTo(xx, y + L * 0.5); }
      ctx.stroke();
      if (st.pattern === 'city') {
        ctx.globalAlpha = a * 0.35; ctx.fillStyle = '#c8ccd0';
        for (let x = x0; x < x1; x += L) for (let y = y0; y < y1; y += L) if (Math.sin(x * 3.1 + y * 1.7) > 0.3) ctx.fillRect(x + L * 0.15, y + L * 0.15, L * 0.7, L * 0.7);
      }
    }
  }
  ctx.globalAlpha = 1;
}

// ---------- 컷씬 장면 (장면 좌표계 ±300) ----------
function kitchen() {
  ctx.fillStyle = '#fbe9c9'; ctx.fillRect(-600, -400, 1200, 800);
  ctx.strokeStyle = '#ead2a8'; ctx.lineWidth = 2;
  for (let x = -600; x < 600; x += 50) { ctx.beginPath(); ctx.moveTo(x, -400); ctx.lineTo(x, 60); ctx.stroke(); }
  for (let y = -400; y < 60; y += 50) { ctx.beginPath(); ctx.moveTo(-600, y); ctx.lineTo(600, y); ctx.stroke(); }
  ctx.fillStyle = '#8b5a3c'; ctx.fillRect(-600, 60, 1200, 400); ctx.fillStyle = '#6e4329'; ctx.fillRect(-600, 60, 1200, 14);
  rrect(-150, 40, 300, 26, 6, '#333');
}
function wok(oil: boolean, flame: number) {
  if (flame) for (let i = -2; i <= 2; i++) {
    ctx.fillStyle = flame > 1 ? '#ff9a1a' : '#3a7bff';
    ctx.beginPath(); ctx.moveTo(i * 22 - 8, 42); ctx.lineTo(i * 22, 22 - Math.random() * 8); ctx.lineTo(i * 22 + 8, 42); ctx.fill();
  }
  ctx.fillStyle = '#222'; ctx.beginPath(); ctx.moveTo(-130, -30); ctx.quadraticCurveTo(0, 90, 130, -30); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#111'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(128, -28); ctx.lineTo(220, -50); ctx.stroke();
  if (oil) { ell(0, -28, 124, 12, '#f2c94c'); ell(-30, -30, 30, 4, 'rgba(255,255,255,.5)'); }
}
function fire(t: number, big: boolean) {
  const n = big ? 14 : 7;
  for (let i = 0; i < n; i++) {
    const x = -110 + (i / (n - 1)) * 220, h = (big ? 140 : 70) + Math.sin(t * 13 + i * 2) * 25;
    emoji('🔥', x + Math.sin(t * 7 + i) * 6, -30 - h * 0.45, h * 0.7);
  }
}
function bubble(text: string, x: number, y: number, px = 36) {
  ctx.font = font(px); const w = ctx.measureText(text).width + px;
  rrect(x - w / 2, y - px, w, px * 1.8, px * 0.6, '#fff', '#000');
  ctx.fillStyle = '#000'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, x, y - px * 0.1);
}
const still = (x: number, y: number, r: number, sq: number): PigPose => ({ x, y, r, vx: 0, vy: 0, face: 1, sq, stun: 0, flash: 0 });

/** 오프닝 장면들. 인덱스는 컷씬 대사의 장면 번호 */
export const SCENES: ((t: number) => void)[] = [
  (t) => { kitchen(); ctx.save(); ctx.translate(0, 30); wok(false, 0); ctx.restore(); bubble('🍗 너겟…', 120, -150 + Math.sin(t * 3) * 6); },
  () => {
    kitchen(); ctx.save(); ctx.translate(0, 30); wok(true, 1); ctx.restore();
    ctx.save(); ctx.translate(-70, -170); ctx.rotate(2.2); ITEM_SPRITES.oil({ id: 'oil', color: '', emoji: '', seed: 1 }, 0); ctx.restore();
    ctx.strokeStyle = '#f2c94c'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-40, -150); ctx.quadraticCurveTo(-30, -60, -20, -4); ctx.stroke();
    bubble('콸콸콸', 150, -140, 28);
  },
  (t) => {
    ctx.fillStyle = '#cfe6f2'; ctx.fillRect(-600, -400, 1200, 800);
    rrect(-130, -260, 260, 500, 16, '#f3f6f9', '#5a6470'); rrect(-110, -240, 220, 200, 8, '#bfe3ff', '#5a6470');
    ['🧊', '🥶', '❄️', '🥦', '🍦', '🐟', '🧊'].forEach((e, i) => {
      const k = (t * 1.4 + i / 7) % 1; emoji(e, Math.sin(i * 2.3) * 260 * k, -140 - 200 * k + 300 * k * k, 44);
    });
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; outlined('뒤적뒤적', 0, 120, 54, '#3a7bff');
  },
  (t) => {
    kitchen(); ctx.save(); ctx.translate(0, 30); wok(true, 2); fire(t, true); ctx.restore();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; outlined('?????', Math.sin(t * 20) * 4, -230, 80);
  },
  (t) => {
    kitchen(); ctx.save(); ctx.translate(0, 30); wok(true, 2); fire(t, false);
    ctx.translate(0, -70); ctx.rotate(Math.sin(t * 22) * 0.35); ctx.scale(1.1 + Math.sin(t * 9) * 0.08, 1.1 - Math.sin(t * 9) * 0.08);
    ITEM_SPRITES.nugget({ id: 'nugget', color: '', emoji: '', seed: 3 }, t); ctx.restore();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; outlined('꿈틀', 130, -150, 40, '#ffd23f');
  },
  (t) => {
    kitchen(); ctx.save(); ctx.translate(0, 30); wok(true, 2); fire(t, false); ctx.restore();
    const k = Math.min(1, t * 1.6), y = -40 - Math.sin(k * Math.PI * 0.5) * 160;
    for (let i = 0; i < 10; i++) { const a = i * 0.63; ell(Math.cos(a) * 160 * k, y + 40 + Math.sin(a) * 90 * k + 120 * k * k, 9, 7, '#e0a33a'); }
    drawPig(still(0, y, 70, Math.sin(t * 10) * 0.1 * (1 - k)), t);
    if (k >= 1) bubble('꿀.', 120, y - 90, 40);
  },
  (t) => {
    ctx.fillStyle = '#000'; ctx.fillRect(-600, -400, 1200, 800);
    const g = ctx.createRadialGradient(0, 0, 10, 0, 0, 260); g.addColorStop(0, 'rgba(255,230,160,.35)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(-300, -300, 600, 600);
    drawPig(still(0, 0, 90, Math.sin(t * 3) * 0.04), t);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; outlined('꼬르륵~', Math.sin(t * 6) * 10, 150, 44, '#ffd23f');
  },
];

export { still as stillPig };
