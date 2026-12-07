/** 캔버스 렌더링. 숫자 HUD 는 React(ui/Hud.tsx), 여기는 월드·연출·컷씬. */
import { ENDING_LINE, STAGES } from '@/entities/stage';
import { clamp, rand } from '@/shared/lib';
import { SCENES, ctx, drawItem, drawPattern, drawPig, drawVignette, ell, emoji, font, outlined, rrect, stillPig, wrap } from '@/shared/ui/sprites';
import { HP_MAX } from '@/shared/config';
import { CUT_CPS, END_CPS, G, cutText, magnetR, skillLv, view, viewR } from './engine';

/** 반짝이 (네 갈래 별) */
function star(x: number, y: number, r: number, color: string) {
  ctx.fillStyle = color; ctx.beginPath();
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, rr = i % 2 ? r * 0.3 : r; if (i) ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); else ctx.moveTo(x + rr, y); }
  ctx.closePath(); ctx.fill();
}

export function renderWorld() {
  const { W, H } = view, st = STAGES[G.stage], z = G.cam.z, vr = viewR(), sx = rand(-1, 1) * G.shake, sy = rand(-1, 1) * G.shake;
  ctx.save(); ctx.translate(W / 2 + sx, H / 2 + sy); ctx.scale(z, z); ctx.translate(-G.cam.x, -G.cam.y);
  const m = (G.shake + 4) / z, hw = W / 2 / z + m, hh = H / 2 / z + m;
  // 텍스처가 불투명하니 단색 바탕은 텍스처가 없을 때만 (전체 화면 채우기 한 번 절약)
  if (!drawPattern(st, G.cam, W, H, m)) { ctx.fillStyle = st.bg; ctx.fillRect(G.cam.x - hw, G.cam.y - hh, hw * 2, hh * 2); }
  const vis = G.items.filter(o => Math.abs(o.x - G.cam.x) < vr + o.r && Math.abs(o.y - G.cam.y) < vr + o.r).sort((a, b) => (a.boss ? 1 : 0) - (b.boss ? 1 : 0) || b.r - a.r); // 큰 것부터, 보스는 맨 위
  const p = G.pig;
  for (const o of vis) {
    // 못 먹는 건 돼지 가까이 올 때만 빨간 점선 (화면이 지저분하지 않게), 먹을 수 있는 건 숨 쉬듯 말랑
    const edible = !o.boss && o.r < p.r * 0.9;
    const gap = Math.hypot(o.x - p.x, o.y - p.y) - p.r - o.r;
    const danger = o.boss || edible ? 0 : clamp(1 - gap / (p.r * 2.5), 0, 1);
    if (o.boss) { // 보스 오라 + 공격 예고 (빨간 링이 조여들면 곧 발사)
      const R = o.r * (1.3 + 0.05 * Math.sin(G.t * 6)), g = ctx.createRadialGradient(o.x, o.y, o.r * 0.5, o.x, o.y, R);
      g.addColorStop(0, 'rgba(255,40,40,.28)'); g.addColorStop(1, 'rgba(255,40,40,0)'); ell(o.x, o.y, R, R, g);
      if (o.warn > 0) {
        const k = o.warn / 0.75;
        ctx.strokeStyle = `rgba(255,50,50,${0.9 - k * 0.5})`; ctx.lineWidth = o.r * 0.08;
        ctx.beginPath(); ctx.arc(o.x, o.y, o.r * (1.15 + k * 1.6), 0, Math.PI * 2); ctx.stroke();
      }
    }
    drawItem(o, danger, edible ? 1 + 0.045 * Math.sin(G.t * 5 + o.seed * 3) : 1, G.t);
    if (o.boss && o.warn > 0 && ((G.t * 10) | 0) % 2) { ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; outlined('!', o.x, o.y - o.r * 1.35, o.r * 0.7, '#ff3b3b', '#fff'); }
  }
  for (const q of G.shots) { // 보스 탄: 빨간 빛무리 위에 그림. 불·혜성은 날아가는 방향으로, 나머지는 빙글빙글
    ctx.globalAlpha = Math.min(1, (q.life - q.t) / 0.4, q.t / 0.12);
    const g = ctx.createRadialGradient(q.x, q.y, 0, q.x, q.y, q.r * 1.7);
    g.addColorStop(0, 'rgba(255,70,50,.6)'); g.addColorStop(1, 'rgba(255,70,50,0)'); ell(q.x, q.y, q.r * 1.7, q.r * 1.7, g);
    const a = Math.atan2(q.vy, q.vx);
    ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.e === '🔥' ? a + Math.PI * 1.5 : q.e === '☄️' ? a - Math.PI * 0.75 : q.t * 7);
    emoji(q.e, 0, 0, q.r * 2.3); ctx.restore();
  }
  ctx.globalAlpha = 1;
  for (const q of G.parts) {
    const k = q.t / q.life;
    if (q.kind === 'steam') { ctx.globalAlpha = 0.35 * (1 - k); ell(q.x, q.y, q.r * (1 + k * 1.5), q.r * (1 + k * 1.5), '#fff'); }
    else if (q.kind === 'spark') { ctx.globalAlpha = 1 - k; star(q.x, q.y, q.r * (1 - k * 0.5), q.color); }
    else { ctx.globalAlpha = 1 - k; ell(q.x, q.y, q.r, q.r, q.color); }
  }
  ctx.globalAlpha = 1;
  for (const q of G.rings) { // 충격파
    const k = q.t / q.life;
    ctx.globalAlpha = 1 - k; ctx.strokeStyle = q.color; ctx.lineWidth = (q.r * 0.12) * (1 - k) + 0.5 / z;
    ctx.beginPath(); ctx.arc(q.x, q.y, q.r * (0.3 + k * 0.9), 0, Math.PI * 2); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  const mr = magnetR() * p.r;
  if (mr) { // 흡입 범위: 천천히 도는 소용돌이 점선
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(-G.t * 1.5);
    ctx.setLineDash([p.r * 0.3, p.r * 0.4]); ctx.strokeStyle = 'rgba(190,235,255,.3)'; ctx.lineWidth = p.r * 0.06;
    ctx.beginPath(); ctx.arc(0, 0, mr, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
  }
  // 무적 시간엔 깜빡깜빡
  drawPig({ ...p, alpha: p.inv > 0 && !G.faint ? ((G.t * 14) | 0) % 2 ? 0.35 : 1 : 1 }, G.t);
  if (skillLv('shield') && G.shieldT <= 0) { // 보호막 방울
    const R = p.r * (1.45 + 0.03 * Math.sin(G.t * 4)), g = ctx.createRadialGradient(p.x - R * 0.35, p.y - R * 0.4, R * 0.04, p.x, p.y, R);
    g.addColorStop(0, 'rgba(255,255,255,.5)'); g.addColorStop(0.25, 'rgba(170,235,255,.06)'); g.addColorStop(0.85, 'rgba(120,210,255,.2)'); g.addColorStop(1, 'rgba(170,240,255,.65)');
    ell(p.x, p.y, R, R, g);
  }
  ctx.restore();
  drawVignette(W, H, st.pattern === 'stars' ? 0.55 : 0.3);
  // 체력 낮으면 화면 가장자리 빨갛게 두근두근
  const low = 1 - p.hp / (HP_MAX * 0.3);
  if (low > 0 && G.state === 'play') {
    const beat = 0.5 + 0.5 * Math.abs(Math.sin(G.t * 4.2));
    const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.hypot(W, H) * 0.6);
    g.addColorStop(0, 'rgba(255,0,0,0)'); g.addColorStop(1, `rgba(220,0,0,${0.45 * low * beat})`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  // 튀어나오는 효과 글씨 (화면 좌표)
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const q of G.pops) {
    const k = q.t / q.life, s = k < 0.15 ? 0.5 + (k / 0.15) * 0.8 : 1.3 - Math.min(0.3, (k - 0.15) * 2);
    const x = W / 2 + (q.x - G.cam.x) * z + q.dx * k, y = H / 2 + (q.y - G.cam.y) * z - k * 50 * view.U;
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1; outlined(q.text, x, y, q.px * s, q.color);
  }
  ctx.globalAlpha = 1;
}

/** 보스 화살표 + 단계/보스 배너 */
export function renderOverlay() {
  const { W, H, U } = view;
  if (G.boss) {
    const b = G.boss, sx = W / 2 + (b.x - G.cam.x) * G.cam.z, sy = H / 2 + (b.y - G.cam.y) * G.cam.z, m = 40 * U;
    if (sx < 0 || sx > W || sy < 0 || sy > H) {
      const a = Math.atan2(sy - H / 2, sx - W / 2), ex = clamp(sx, m, W - m), ey = clamp(sy, m + 90 * U, H - m);
      ctx.save(); ctx.translate(ex, ey); ctx.rotate(a); ctx.fillStyle = (G.t * 4 | 0) % 2 ? '#ff3b3b' : '#ffe14d';
      ctx.beginPath(); ctx.moveTo(18 * U, 0); ctx.lineTo(-10 * U, -12 * U); ctx.lineTo(-10 * U, 12 * U); ctx.fill(); ctx.restore();
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; outlined('BOSS', ex, ey + 22 * U, 13 * U, '#ff5050');
    }
  }
  if (G.banner) {
    const b = G.banner, h = 70 * U, y = H * 0.32;
    ctx.globalAlpha = clamp(Math.min(1, b.t * 2, (2.6 - b.t) * 4 + 0.2), 0, 1);
    ctx.fillStyle = b.boss ? ((G.t * 6 | 0) % 2 ? 'rgba(200,0,0,.8)' : 'rgba(40,0,0,.85)') : 'rgba(0,0,0,.55)';
    ctx.fillRect(0, y - h / 2, W, h);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; outlined(b.text, W / 2, y, Math.min(30 * U, W * 0.06), b.boss ? '#ffe14d' : '#fff');
    ctx.globalAlpha = 1;
  }
}

/** 화면 깨짐 + 병맛 자막 + 뉴스 속보 띠 */
export function renderTransition() {
  const tr = G.tr!, t = tr.t, { W, H, U } = view;
  renderWorld();
  const k = Math.min(1, t / 0.35);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const pts of tr.rays) {
    const n = Math.max(1, Math.floor(pts.length * k));
    for (const [w, c] of [[5 * U, 'rgba(0,0,0,.6)'], [2 * U, '#fff']] as const) {
      ctx.beginPath(); ctx.strokeStyle = c; ctx.lineWidth = w;
      pts.slice(0, n).forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
    }
  }
  for (let ring = 1; ring <= 4 && k >= 1; ring++) {
    ctx.beginPath(); ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 1.5 * U;
    tr.rays.forEach((pts, i) => { const q = pts[Math.min(ring * 3, pts.length - 1)]; if (i) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); });
    ctx.closePath(); ctx.stroke();
  }
  if (t < 0.15) { ctx.fillStyle = `rgba(255,255,255,${1 - t / 0.15})`; ctx.fillRect(0, 0, W, H); }
  if (t > 0.4) {
    ctx.fillStyle = `rgba(0,0,0,${Math.min(0.5, (t - 0.4) * 2)})`; ctx.fillRect(0, 0, W, H);
    const s = t < 0.65 ? 2.2 - ((t - 0.4) / 0.25) * 1.2 : 1; // 도장 쾅
    ctx.save(); ctx.translate(W / 2, H * 0.42); ctx.rotate(-0.05); ctx.scale(s, s); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    outlined(tr.title, 0, -56 * U, 24 * U);
    const px = Math.min(44 * U, W * 0.08); ctx.font = font(px); const lines = wrap(tr.caption, W * 0.86);
    lines.forEach((l, i) => outlined(l, 0, (i - (lines.length - 1) / 2) * px * 1.2, px, '#ffe14d'));
    outlined(`다음: ${tr.next}`, 0, (40 + lines.length * 26) * U, 18 * U);
    ctx.restore();
  }
  if (t > 0.6) {
    const h = 44 * U, y = H - h - 16 * U;
    ctx.fillStyle = '#0d1b3a'; ctx.fillRect(0, y, W, h);
    ctx.font = font(20 * U); ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
    const tw = ctx.measureText(tr.news).width, x = W - (((t - 0.6) * 190 * U) % (tw + W));
    ctx.fillStyle = '#fff'; ctx.fillText(tr.news, x, y + h / 2);
    ctx.fillStyle = '#d60000'; ctx.fillRect(0, y, 78 * U, h); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText('속보', 39 * U, y + h / 2);
  }
  if (t > 1.4 && (t * 2 | 0) % 2) { ctx.textAlign = 'center'; outlined('클릭해서 계속 ▶', W / 2, H - 90 * U, 16 * U); }
}

/** 블랙홀: 먹었는데 오히려 거꾸로 빨려 들어감 */
export function renderBH() {
  const b = G.bh!, t = b.t, { W, H, U } = view;
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  const sx = W / 2 + (b.x - G.cam.x) * G.cam.z, sy = H / 2 + (b.y - G.cam.y) * G.cam.z;
  ctx.save(); ctx.translate(sx, sy); ctx.rotate(t * t * 1.6);
  const s = Math.max(0.001, Math.pow(1 - Math.min(1, t / 2.6), 2)); ctx.scale(s, s); ctx.translate(-sx, -sy);
  renderWorld(); ctx.restore();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  if (t < 2.6) outlined('어...? 거꾸로 빨려 들어간다?!', W / 2 + rand(-3, 3), H * 0.2, Math.min(26 * U, W * 0.055));
  else { ctx.fillStyle = `rgba(255,255,255,${Math.max(0, 1 - (t - 2.6) / 0.6)})`; ctx.fillRect(0, 0, W, H); }
}

export function renderEnding() {
  const e = G.end!, t = e.t, { W, H, U } = view;
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  if (t > 1) {
    ctx.globalAlpha = Math.min(1, t - 1);
    const sh = t > 1.6 && t < 2.4 ? rand(-6, 6) * U : 0;
    drawPig(stillPig(W / 2 + sh, H * 0.42, 60 * U, t > 1.6 && t < 2.2 ? Math.sin(t * 40) * 0.15 : 0), t);
    ctx.globalAlpha = 1;
  }
  if (t > 1.6) {
    const k = Math.min(1, (t - 1.6) * 4);
    outlined('꺼억', W / 2 + 90 * U, H * 0.42 - 100 * U, 64 * U * (0.5 + k * 0.5), '#ffe14d');
    if (t < 3) emoji('💨', W / 2 + 90 * U + (t - 1.6) * 60 * U, H * 0.42 - 20 * U, 40 * U);
  }
  if (t > 3.2) outlined([...ENDING_LINE].slice(0, Math.floor((t - 3.2) * END_CPS)).join(''), W / 2, H * 0.68, Math.min(26 * U, W * 0.055));
  if (t > 5.2) {
    outlined(`${G.loop}회차 클리어 · 먹은 것 총 ${e.total}개 · 우주 1개`, W / 2, H * 0.78, Math.min(15 * U, W * 0.035), '#aaa');
    if ((t * 2 | 0) % 2) outlined('클릭하면 다시 주방으로 ▶', W / 2, H * 0.86, 17 * U);
  }
}

export function renderCut() {
  const c = G.cut!, [si] = c.lines[c.i], text = cutText(), { W, H, U } = view;
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  const k = Math.min(W, H * 0.78) / 640;
  ctx.save(); ctx.translate(W / 2, H * 0.4); ctx.scale(k, k);
  ctx.beginPath(); ctx.rect(-W / 2 / k, (-H * 0.4) / k, W / k, H / k); ctx.clip();
  SCENES[si](c.t); ctx.restore();
  // 대사창 (한 글자씩 타이핑)
  const bh = Math.max(100 * U, 90), by = H - bh - 14 * U, bx = 14 * U, bw = W - 28 * U;
  rrect(bx, by, bw, bh, 14 * U, 'rgba(0,0,0,.82)', '#fff');
  const px = clamp(22 * U, 15, 26); ctx.font = font(px, 700); ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
  const chars = [...text], shown = chars.slice(0, Math.floor(c.t * CUT_CPS)).join('');
  wrap(shown, bw - 40 * U).forEach((l, i) => ctx.fillText(l, bx + 20 * U, by + 18 * U + i * px * 1.4));
  if (shown.length >= text.length && (G.t * 2 | 0) % 2) { ctx.textAlign = 'right'; ctx.fillText('▶', bx + bw - 18 * U, by + bh - px - 12 * U); }
  ctx.textAlign = 'right'; ctx.font = font(13 * U, 700); ctx.fillStyle = '#888'; ctx.fillText(`${c.i + 1}/${c.lines.length}`, bx + bw - 18 * U, by + 10 * U);
}

export function renderTitle() {
  const { W, H, U } = view;
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#ffcf6b'); g.addColorStop(1, '#ff7a59');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.globalAlpha = 0.18;
  for (let i = 0; i < 14; i++) emoji(['🍗', '🏢', '🌍', '🪐', '⭐', '🗼', '🧅'][i % 7], ((i * 137 + G.t * 30) % (W + 100)) - 50, (i * 89) % H, 40 * U);
  ctx.restore();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const px = Math.min(64 * U, W * 0.095);
  ctx.save(); ctx.translate(W / 2, H * 0.17); ctx.rotate(Math.sin(G.t * 2) * 0.03);
  outlined('돼지가 우주를', 0, -px * 0.6, px); outlined('먹었다', 0, px * 0.6, px * 1.15, '#ffe14d'); ctx.restore();
  drawPig(stillPig(W / 2, H * 0.42 - Math.abs(Math.sin(G.t * 3)) * 20 * U, 70 * U, Math.sin(G.t * 6) * 0.05), G.t);
  // 하단 조작 안내·출처는 GameScreen 의 HTML (작은 글씨는 캔버스보다 선명)
}
