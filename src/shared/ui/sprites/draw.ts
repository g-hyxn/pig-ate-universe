/**
 * 그림 코드는 전부 여기 한곳에.
 * 물체/돼지는 "반지름 50" 좌표계로 그린다 (호출부에서 scale).
 * 나중에 이미지로 바꾸려면 ITEM_SPRITES[id] 를 drawImage 하는 함수로 교체하면 끝.
 */
import { TAU, clamp, rand } from '@/shared/lib';
import { bakeDrawing, drawSticker, sticker } from './assets';
import { bindCanvas, blob, ctx, ell, emoji, font, outlined, rrect } from './canvas';
import { TEXTURE_SIZE, texture } from './textures';

/** 단계 데이터 외에 연출에서 쓰는 이모지 (미리 로드) */
export const EXTRA_EMOJI = ['🐖', '🔥', '💫', '🧊', '🥶', '❄️', '🥦', '🍦', '🐟', '🍗', '💨', '🌞', '🪐', '🍳', '✨', '💥', '🌶️', '🍊', '🐫', '🍰', '🧲', '💦', '⭐', '🌍', '👀', '🍕', '🪟', '🧱', '🛗', '☄️'];
/** 매 프레임 움직이는 그림 (스티커로 굽지 않음) */
const LIVE = new Set(['sun', 'blackhole']);
/** 구운 스티커를 천천히 돌려서 살아 있는 느낌만 (매 프레임 점 수백 개 찍는 대신) */
const SPIN = new Set(['galaxy', 'cluster']);

export interface SpriteItem { id: string; color: string; emoji: string; seed: number }
export interface PigPose { x: number; y: number; r: number; vx: number; vy: number; face: number; sq: number; stun: number; flash: number; rot?: number; alpha?: number }
export interface PatternStyle { pattern: 'tile' | 'wood' | 'road' | 'city' | 'waves' | 'stars'; line: string }
type ItemDrawer = (o: SpriteItem, t: number) => void;

function defaultItem(o: SpriteItem) {
  emoji(o.emoji || '❓', 0, 0, 80);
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

/** 구 입체감: 왼쪽 위 하이라이트 + 가장자리 그늘 (행성·너겟 등) */
function sphereShade(r: number, strength = 1) {
  const g = ctx.createRadialGradient(-r * 0.38, -r * 0.42, r * 0.04, 0, 0, r);
  g.addColorStop(0, `rgba(255,255,255,${0.55 * strength})`); g.addColorStop(0.38, 'rgba(255,255,255,0)');
  g.addColorStop(0.82, `rgba(0,0,0,${0.16 * strength})`); g.addColorStop(1, `rgba(0,0,0,${0.5 * strength})`);
  ell(0, 0, r, r, g);
}

export const ITEM_SPRITES: Record<string, ItemDrawer> = {
  nugget(o) {
    blob(o.seed, 16, 46, 0.11, '#9a5512');
    ctx.save(); ctx.scale(0.92, 0.9);
    const g = ctx.createRadialGradient(-14, -16, 3, 0, 0, 50); g.addColorStop(0, '#ffe39a'); g.addColorStop(0.55, '#eba640'); g.addColorStop(1, '#b8691a');
    blob(o.seed, 16, 46, 0.11, g); ctx.restore();
    // 튀김옷 알갱이
    for (let i = 0; i < 26; i++) {
      const a = i * 2.39 + o.seed, d = 6 + ((i * 13) % 34);
      ell(Math.cos(a) * d, Math.sin(a) * d * 0.88, 3.2, 2.4, i % 3 ? 'rgba(160,85,15,.45)' : 'rgba(255,240,190,.75)');
    }
  },
  oil() {
    // 노란 기름이 비치는 플라스틱 병
    const g = ctx.createLinearGradient(-22, 0, 22, 0); g.addColorStop(0, '#c98d12'); g.addColorStop(0.35, '#ffd95a'); g.addColorStop(0.6, '#f7c531'); g.addColorStop(1, '#b07a0c');
    ctx.beginPath(); ctx.moveTo(-10, -36); ctx.quadraticCurveTo(-24, -28, -24, -10); ctx.lineTo(-24, 40); ctx.quadraticCurveTo(-24, 48, -14, 48); ctx.lineTo(14, 48); ctx.quadraticCurveTo(24, 48, 24, 40); ctx.lineTo(24, -10); ctx.quadraticCurveTo(24, -28, 10, -36); ctx.closePath();
    ctx.fillStyle = g; ctx.fill();
    const cap = ctx.createLinearGradient(-10, 0, 10, 0); cap.addColorStop(0, '#a3161a'); cap.addColorStop(0.4, '#ff5a4f'); cap.addColorStop(1, '#8c1014');
    rrect(-10, -50, 20, 16, 4); ctx.fillStyle = cap; ctx.fill();
    rrect(-19, -2, 38, 28, 4, '#fff8ea'); rrect(-19, -2, 38, 7, 3, '#e23b2e');
    ctx.fillStyle = '#b3261e'; ctx.font = font(11); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('식용유', 0, 16);
    ctx.fillStyle = 'rgba(255,255,255,.55)'; rrect(-17, -24, 6, 64, 3); ctx.fill();
  },
  microwave() {
    const g = ctx.createLinearGradient(0, -34, 0, 34); g.addColorStop(0, '#f1f4f7'); g.addColorStop(1, '#b9c1c9');
    rrect(-50, -34, 100, 68, 10, '#5f6b77'); rrect(-47, -31, 94, 62, 8); ctx.fillStyle = g; ctx.fill();
    const w = ctx.createLinearGradient(-40, -24, 18, 24); w.addColorStop(0, '#3a4450'); w.addColorStop(1, '#14181d');
    rrect(-41, -24, 60, 48, 6); ctx.fillStyle = w; ctx.fill();
    ctx.globalAlpha = 0.5; ell(-11, 4, 16, 9, '#ffcf5c'); ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.beginPath(); ctx.moveTo(-36, -20); ctx.lineTo(-20, -20); ctx.lineTo(-34, 10); ctx.closePath(); ctx.fill();
    rrect(25, -24, 18, 14, 3, '#2a2f36'); ctx.fillStyle = '#5cff7a'; ctx.font = font(10); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('0:30', 34, -17);
    for (let i = 0; i < 2; i++) ell(34, 2 + i * 14, 5, 5, '#7b8590');
  },
  fridge() {
    const g = ctx.createLinearGradient(-30, 0, 30, 0); g.addColorStop(0, '#dfe7ee'); g.addColorStop(0.4, '#ffffff'); g.addColorStop(1, '#c3ced8');
    rrect(-32, -52, 64, 104, 9, '#5a6470'); rrect(-29, -49, 58, 98, 7); ctx.fillStyle = g; ctx.fill();
    ctx.fillStyle = '#8796a3'; ctx.fillRect(-29, -14, 58, 3);
    rrect(17, -42, 5, 22, 2, '#7d8b98'); rrect(17, -6, 5, 34, 2, '#7d8b98');
    emoji('🧲', -14, -34, 12); emoji('🍕', 0, 12, 12);
  },
  b63() {
    ctx.beginPath(); ctx.moveTo(-22, 50); ctx.lineTo(-14, -50); ctx.lineTo(14, -44); ctx.lineTo(22, 50); ctx.closePath();
    const g = ctx.createLinearGradient(-22, 0, 22, 0); g.addColorStop(0, '#a87a1a'); g.addColorStop(0.5, '#ffe28a'); g.addColorStop(1, '#a87a1a');
    ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 1.5;
    for (let y = -40; y < 50; y += 8) { ctx.beginPath(); ctx.moveTo(-20, y); ctx.lineTo(20, y); ctx.stroke(); }
  },
  lotte() {
    // 롯데월드타워: 아래가 넓고 위로 갈수록 부드럽게 좁아지는 은빛 유리 원뿔, 꼭대기가 둘로 갈라짐
    ell(0, 56, 40, 6, 'rgba(0,0,0,.28)');
    const pod = ctx.createLinearGradient(0, 40, 0, 56); pod.addColorStop(0, '#e6edf4'); pod.addColorStop(1, '#8794a3'); // 기단 (몰)
    rrect(-34, 42, 68, 13, 5); ctx.fillStyle = pod; ctx.fill();
    ctx.fillStyle = 'rgba(70,110,150,.55)'; for (let x = -30; x < 30; x += 6) ctx.fillRect(x, 46, 4, 5);
    const body = new Path2D();
    body.moveTo(-19, 44); body.bezierCurveTo(-17, 4, -10, -34, -4.5, -54); body.lineTo(4.5, -54); body.bezierCurveTo(10, -34, 17, 4, 19, 44); body.closePath();
    const glass = ctx.createLinearGradient(-19, 0, 19, 0);
    glass.addColorStop(0, '#4f6782'); glass.addColorStop(0.28, '#bcd3e8'); glass.addColorStop(0.45, '#f6fbff'); glass.addColorStop(0.62, '#a8c0d8'); glass.addColorStop(1, '#3e536b');
    ctx.fillStyle = glass; ctx.fill(body);
    ctx.save(); ctx.clip(body);
    const sky = ctx.createLinearGradient(0, -54, 0, 44); sky.addColorStop(0, 'rgba(255,255,255,.35)'); sky.addColorStop(0.5, 'rgba(255,255,255,0)'); sky.addColorStop(1, 'rgba(30,50,80,.25)');
    ctx.fillStyle = sky; ctx.fillRect(-20, -55, 40, 100);
    ctx.strokeStyle = 'rgba(40,65,95,.22)'; ctx.lineWidth = 0.7; // 층
    for (let y = -50; y < 44; y += 2.6) { ctx.beginPath(); ctx.moveTo(-20, y); ctx.lineTo(20, y); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(40,65,95,.3)'; ctx.lineWidth = 0.9; // 세로 모서리 (위로 모임)
    for (const k of [-0.66, -0.33, 0.33, 0.66]) { ctx.beginPath(); ctx.moveTo(k * 19, 44); ctx.quadraticCurveTo(k * 13, -10, k * 4.5, -54); ctx.stroke(); }
    ctx.strokeStyle = '#2b3d52'; ctx.lineWidth = 1.6; // 위쪽 갈라진 틈
    ctx.beginPath(); ctx.moveTo(0, -54); ctx.quadraticCurveTo(0.6, -30, 0, -12); ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = 'rgba(30,45,65,.55)'; ctx.lineWidth = 1.2; ctx.stroke(body);
    ctx.strokeStyle = '#7b8da0'; ctx.lineWidth = 0.9; // 꼭대기 격자 왕관
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-4.5 + i * 3, -54); ctx.lineTo(-3 + i * 2, -60); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(-3.5, -57); ctx.lineTo(3.5, -57); ctx.stroke();
    ell(0, -61, 1.8, 1.8, '#ff3b3b'); ell(0, -61, 4, 4, 'rgba(255,60,60,.25)');
    // 보스 표정: 화난 눈썹 + 노려보는 눈 + 이를 악문 입
    for (const sx of [-1, 1]) {
      ell(sx * 6, 2, 4.2, 3.2, '#fff'); ell(sx * 5.2, 2.6, 1.9, 2.1, '#1a2230'); ell(sx * 4.6, 1.8, 0.7, 0.7, '#fff');
      ctx.strokeStyle = '#1a2230'; ctx.lineWidth = 2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(sx * 10.5, -4.5); ctx.lineTo(sx * 2.5, -1.2); ctx.stroke();
    }
    rrect(-6, 9, 12, 5, 2, '#1a2230'); ctx.fillStyle = '#fff'; for (let i = 0; i < 4; i++) ctx.fillRect(-5 + i * 2.7, 9.6, 2, 1.8);
  },
  pyramid() {
    ell(0, 40, 54, 9, 'rgba(120,80,20,.25)');
    const lit = ctx.createLinearGradient(-48, 0, 0, 0); lit.addColorStop(0, '#f6dd9c'); lit.addColorStop(1, '#e2bf72');
    ctx.beginPath(); ctx.moveTo(-50, 38); ctx.lineTo(0, -44); ctx.lineTo(10, 38); ctx.closePath(); ctx.fillStyle = lit; ctx.fill();
    const dark = ctx.createLinearGradient(0, 0, 50, 0); dark.addColorStop(0, '#b98f45'); dark.addColorStop(1, '#8e6a2c');
    ctx.beginPath(); ctx.moveTo(0, -44); ctx.lineTo(50, 38); ctx.lineTo(10, 38); ctx.closePath(); ctx.fillStyle = dark; ctx.fill();
    ctx.strokeStyle = 'rgba(120,85,30,.35)'; ctx.lineWidth = 1.5; // 돌 층
    for (let y = -30; y < 38; y += 10) { const w = (y + 44) * 0.61; ctx.beginPath(); ctx.moveTo(-w, y); ctx.lineTo(w, y); ctx.stroke(); }
    emoji('🐫', -34, 32, 18);
  },
  korea() {
    const pts = [[-8, -50], [18, -42], [30, -30], [22, -12], [26, 8], [24, 28], [12, 46], [-10, 44], [-14, 30], [-6, 16], [-18, 4], [-12, -12], [-26, -22], [-20, -36]];
    const path = () => { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); };
    ctx.save(); ctx.translate(3, 4); path(); ctx.fillStyle = 'rgba(20,60,110,.35)'; ctx.fill(); ctx.restore(); // 바다 위 그림자
    const g = ctx.createLinearGradient(-20, -50, 20, 46); g.addColorStop(0, '#8fd16f'); g.addColorStop(0.5, '#4fa64a'); g.addColorStop(1, '#2f7a35');
    path(); ctx.fillStyle = g; ctx.fill(); ctx.lineJoin = 'round'; ctx.strokeStyle = '#f2e4b0'; ctx.lineWidth = 3; ctx.stroke(); // 모래 해안선
    ell(4, -26, 9, 6, 'rgba(255,255,255,.5)'); ell(-2, -22, 14, 7, 'rgba(110,90,60,.35)'); // 산맥
    ell(2, 44, 7, 3.5, '#4fa64a'); // 제주
    emoji('🌶️', 4, 10, 20);
  },
  mars() {
    ell(0, 0, 48, 48, '#d0562f');
    ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 48, 0, TAU); ctx.clip();
    ell(-6, 18, 40, 10, 'rgba(140,45,20,.45)'); ell(14, -14, 22, 7, 'rgba(240,130,80,.5)');
    for (const [x, y, r] of [[-18, -8, 8], [16, 16, 11], [6, -28, 5], [-28, 22, 6]]) { ell(x, y, r, r, 'rgba(120,40,15,.55)'); ell(x - r * 0.2, y - r * 0.2, r * 0.7, r * 0.7, 'rgba(225,110,70,.6)'); }
    ell(-4, -46, 18, 7, '#fff3ea'); // 극관
    ctx.restore(); sphereShade(48);
  },
  jupiter() {
    ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 48, 0, TAU); ctx.clip();
    const bands = ['#f3e0bd', '#d39a64', '#efd5aa', '#b8784a', '#f2dcb4', '#c98d5a', '#ead0a2'];
    bands.forEach((col, i) => { // 물결치는 띠
      ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-50, -50 + i * 14);
      for (let x = -50; x <= 50; x += 10) ctx.lineTo(x, -50 + i * 14 + Math.sin(x * 0.12 + i) * 2.5);
      ctx.lineTo(50, 60); ctx.lineTo(-50, 60); ctx.closePath(); ctx.fill();
    });
    ell(16, 14, 12, 7, '#b5402c'); ell(15, 13, 8, 4, '#d9644c');
    ctx.restore(); sphereShade(48);
  },
  nebula() {
    for (const [x, y, r, c] of [[0, 0, 50, '220,110,220'], [16, -12, 32, '110,170,255'], [-16, 12, 30, '255,120,170']] as const) {
      const g = ctx.createRadialGradient(x, y, 2, x, y, r); g.addColorStop(0, `rgba(${c},.85)`); g.addColorStop(0.5, `rgba(${c},.35)`); g.addColorStop(1, `rgba(${c},0)`);
      ell(x, y, r, r, g);
    }
    for (let i = 0; i < 12; i++) ell(Math.sin(i * 2.7) * 32, Math.cos(i * 1.9) * 26, 1.6, 1.6, '#fff');
  },
  galaxy,
  cluster(o, t) {
    for (let i = 0; i < 6; i++) {
      const a = i + o.seed;
      ctx.save(); ctx.translate(Math.cos(a) * 28, Math.sin(a * 1.3) * 28); ctx.scale(0.35, 0.35); galaxy(o, t); ctx.restore();
    }
  },
  quasar() {
    const jet = ctx.createLinearGradient(0, -56, 0, 56); jet.addColorStop(0, 'rgba(120,220,255,0)'); jet.addColorStop(0.5, 'rgba(200,255,255,.95)'); jet.addColorStop(1, 'rgba(120,220,255,0)');
    ctx.fillStyle = jet; ctx.beginPath(); ctx.moveTo(-3, 0); ctx.lineTo(0, -56); ctx.lineTo(3, 0); ctx.lineTo(0, 56); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.scale(1, 0.32); const disk = ctx.createRadialGradient(0, 0, 4, 0, 0, 46); disk.addColorStop(0, '#fff'); disk.addColorStop(0.3, '#ffd27a'); disk.addColorStop(0.7, 'rgba(255,110,60,.55)'); disk.addColorStop(1, 'rgba(255,60,60,0)'); ell(0, 0, 46, 46, disk); ctx.restore();
    const core = ctx.createRadialGradient(0, 0, 1, 0, 0, 18); core.addColorStop(0, '#fff'); core.addColorStop(1, 'rgba(160,240,255,0)'); ell(0, 0, 18, 18, core);
  },
  sun(_o, t) {
    ctx.save(); ctx.rotate(t * 0.6); ctx.fillStyle = '#ff7b00';
    for (let i = 0; i < 16; i++) {
      ctx.rotate(TAU / 16); ctx.beginPath(); ctx.moveTo(-8, -44); ctx.lineTo(0, -60 - 6 * Math.sin(t * 8 + i)); ctx.lineTo(8, -44); ctx.fill();
    }
    ctx.restore();
    const g = ctx.createRadialGradient(0, 0, 30, 0, 0, 62); g.addColorStop(0, 'rgba(255,200,0,.7)'); g.addColorStop(1, 'rgba(255,90,0,0)');
    ell(0, 0, 62, 62, g);
    if (!drawSticker(ctx, '🌞', 0, 0, 96)) ell(0, 0, 46, 46, '#ffd000');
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
/** danger: 0~1 빨간 경고 링 진하기, scale: 말랑 효과 배율 */
export function drawItem(o: SpriteItem & { x: number; y: number; r: number; rot: number; flip: boolean; hit: number }, danger: number, scale: number, t: number) {
  ctx.save(); ctx.translate(o.x, o.y); const s = (o.r / 50) * scale; ctx.scale(s, s);
  if (danger > 0.02) {
    ctx.setLineDash([10, 8]); ctx.lineDashOffset = -t * 30; ctx.strokeStyle = `rgba(235,40,40,${0.7 * danger})`; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(0, 0, 56, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
  }
  if (o.hit > 0) ctx.translate(rand(-4, 4), rand(-4, 4));
  ctx.rotate(o.rot + (SPIN.has(o.id) ? t * 0.3 + o.seed : 0)); if (o.flip) ctx.scale(-1, 1);
  const custom = ITEM_SPRITES[o.id];
  if (custom && LIVE.has(o.id)) custom(o, t);
  else if (custom) { if (!drawSticker(ctx, o.id, 0, 0, 80)) custom(o, t); }
  else defaultItem(o);
  ctx.restore();
}

/** 직접 그린 정적인 물체를 전부 미리 스티커로 굽기 (플레이 중 굽다가 멈칫하지 않게). 로딩 후 한 번 호출 */
export function prebakeItems() {
  const prev = ctx;
  for (const id of Object.keys(ITEM_SPRITES)) {
    if (LIVE.has(id) || sticker(id)) continue;
    bakeDrawing(id, c => { bindCanvas(c); ITEM_SPRITES[id]({ id, color: '', emoji: '', seed: 2 }, 0); });
  }
  bindCanvas(prev);
}

/** 통돼지 구이 (등에 불꽃). face: 1 오른쪽 / -1 왼쪽 */
export function drawPig(p: PigPose, t: number) {
  ctx.save(); ctx.translate(p.x, p.y); const s = p.r / 50; ctx.scale(s, s);
  if (p.rot) ctx.rotate(p.rot);
  if (p.alpha !== undefined) ctx.globalAlpha = p.alpha;
  const moving = Math.hypot(p.vx, p.vy) > p.r * 0.3;
  if (sticker('pig')) { // 🐖 그림을 구운 버전 (왼쪽을 봄 → face 로 뒤집기)
    ell(0, 42, 46, 8, 'rgba(0,0,0,.18)');
    ctx.translate(0, moving ? -Math.abs(Math.sin(t * 14)) * 5 : 0);
    ctx.rotate(moving ? Math.sin(t * 14) * 0.05 : 0);
    ctx.scale(-p.face * (1 + p.sq), 1 - p.sq);
    emoji('🔥', 8, -40 - Math.sin(t * 12) * 2, 30 + Math.sin(t * 17) * 3);
    drawSticker(ctx, 'pig', 0, 0, 118);
    if (p.flash > 0) { ctx.globalAlpha = Math.min(0.6, p.flash); ell(0, 0, 50, 34, '#ff2a00'); ctx.globalAlpha = 1; }
    if (p.stun > 0) for (let i = 0; i < 3; i++) { const a = t * 6 + (i * TAU) / 3; emoji('💫', -10 + Math.cos(a) * 30, -52 + Math.sin(a) * 8, 18); }
    ctx.restore();
    return;
  }
  ell(0, 44, 50, 9, 'rgba(0,0,0,.2)');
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
  // 코
  ell(50, 0, 10, 13, '#e08a52'); ell(53, -4, 2.2, 3, '#5a1f06'); ell(53, 4, 2.2, 3, '#5a1f06');
  // 불꽃
  emoji('🔥', -6, -46 - Math.sin(t * 12) * 2, 30 + Math.sin(t * 17) * 3);
  if (p.stun > 0) for (let i = 0; i < 3; i++) { const a = t * 6 + (i * TAU) / 3; emoji('💫', 10 + Math.cos(a) * 30, -60 + Math.sin(a) * 8, 16); }
  ctx.restore();
}

/**
 * 배경: 코드로 만든 텍스처를 월드에 깔기. 줌에 따라 두 배율(4배 차이)을 섞어서
 * 커질수록 바닥 무늬가 점점 작아지는 느낌을 이음새 없이 준다. 마지막에 화면 가장자리 비네팅.
 */
const patterns = new Map<string, CanvasPattern | null>();
/** createPattern 은 캔버스를 복사할 수 있어 비싸다: 종류별로 한 번만 */
function patternOf(p: PatternStyle['pattern']) {
  if (!patterns.has(p)) patterns.set(p, ctx.createPattern(texture(p), 'repeat'));
  return patterns.get(p) ?? null;
}
export function drawPattern(st: PatternStyle, cam: { x: number; y: number; z: number }, W: number, H: number, margin: number) {
  const ideal = 420 / cam.z, lv = Math.log(ideal) / Math.log(4), k = Math.floor(lv), f = lv - k;
  const pat = patternOf(st.pattern);
  // 화면에 보이는 영역 + 흔들림 여유만 채움
  const hw = W / 2 / cam.z + margin, hh = H / 2 / cam.z + margin;
  if (pat) {
    for (const [T, alpha] of [[Math.pow(4, k + 1), 1], [Math.pow(4, k), 1 - f]] as const) {
      if (alpha <= 0.03 || (alpha === 1 && f < 0.03)) continue; // 투명하거나, 위층에 완전히 가려짐
      pat.setTransform(new DOMMatrix().scaleSelf(T / TEXTURE_SIZE, T / TEXTURE_SIZE));
      ctx.globalAlpha = alpha; ctx.fillStyle = pat;
      ctx.fillRect(cam.x - hw, cam.y - hh, hw * 2, hh * 2);
    }
    ctx.globalAlpha = 1;
  }
  return !!pat;
}

/** 화면 가장자리 어둡게 (화면 좌표에서 호출) */
let vig: { key: string; c: HTMLCanvasElement } | null = null;
export function drawVignette(W: number, H: number, strength = 0.35) {
  const key = `${W}x${H}x${strength}`;
  if (!vig || vig.key !== key) { // 그라데이션은 부드러워서 1/4 해상도로 그려 늘려도 티가 안 남
    const c = document.createElement('canvas'); c.width = Math.ceil(W / 4); c.height = Math.ceil(H / 4);
    const x = c.getContext('2d')!, w = c.width, h = c.height;
    const g = x.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.hypot(w, h) * 0.6);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${strength})`);
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    vig = { key, c };
  }
  ctx.drawImage(vig.c, 0, 0, W, H);
}

// ---------- 컷씬 장면 (장면 좌표계 ±300) ----------
function texFill(p: PatternStyle['pattern'], x: number, y: number, w: number, h: number, scale: number) {
  const pat = patternOf(p);
  if (!pat) return;
  pat.setTransform(new DOMMatrix().scaleSelf(scale, scale));
  ctx.fillStyle = pat; ctx.fillRect(x, y, w, h);
}
function kitchen() {
  texFill('tile', -600, -400, 1200, 460, 0.5);
  texFill('wood', -600, 60, 1200, 400, 0.4);
  ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(-600, 60, 1200, 400);
  ctx.fillStyle = '#4a2c18'; ctx.fillRect(-600, 60, 1200, 14);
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
