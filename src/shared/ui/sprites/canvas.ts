import { EMOJI_FONT, FONT } from '@/shared/config';
import { TAU } from '@/shared/lib';
import { drawSticker } from './assets';

/** 모든 그리기 함수가 공유하는 컨텍스트. 게임 시작 시 bindCanvas()로 한 번 연결. */
export let ctx!: CanvasRenderingContext2D;
export function bindCanvas(c: CanvasRenderingContext2D) { ctx = c; }

/** 캔버스 글꼴. setWebFonts() 로 페이지의 웹폰트(CSS 변수)를 연결하기 전엔 시스템 글꼴 */
const fonts = { display: FONT, body: FONT, web: false };
export function setWebFonts(display: string, body: string) {
  if (display) fonts.display = `${display}, ${FONT}`;
  if (body) fonts.body = `${body}, ${FONT}`;
  fonts.web = !!(display || body);
}
/** w >= 900 이면 굵은 제목 글꼴, 아니면 본문 글꼴 */
export const font = (px: number, w = 900) =>
  w >= 900 ? `${fonts.web ? 400 : 900} ${px}px ${fonts.display}` : `${fonts.web ? 400 : w} ${px}px ${fonts.body}`;

export function emoji(ch: string, x: number, y: number, px: number) {
  if (drawSticker(ctx, ch, x, y, px)) return; // 이모지 그림 스티커가 있으면 그걸로
  ctx.font = `${px}px ${EMOJI_FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(ch, x, y);
}
export function ell(x: number, y: number, rx: number, ry: number, fill: string | CanvasGradient) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
  ctx.fillStyle = fill;
  ctx.fill();
}
export function rrect(x: number, y: number, w: number, h: number, r: number, fill?: string, stroke?: string) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 3; ctx.stroke(); }
}
export function outlined(text: string, x: number, y: number, px: number, fill = '#fff', stroke = '#000') {
  ctx.font = font(px);
  ctx.lineJoin = 'round';
  ctx.lineWidth = px * 0.18;
  ctx.strokeStyle = stroke;
  ctx.strokeText(text, x, y);
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
}
/** 한글은 글자 단위로 줄바꿈 */
export function wrap(text: string, maxW: number) {
  const out: string[] = [];
  let line = '';
  for (const ch of text) {
    if (ctx.measureText(line + ch).width > maxW && line) { out.push(line); line = ch === ' ' ? '' : ch; }
    else line += ch;
  }
  if (line) out.push(line);
  return out;
}
export function blob(seed: number, n: number, rr: number, jit: number, fill: string | CanvasGradient) {
  ctx.beginPath();
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * TAU, k = rr * (1 + jit * Math.sin(seed * 7.1 + i * 2.3) * Math.cos(seed * 3.7 + i * 1.3));
    if (i) ctx.lineTo(Math.cos(a) * k, Math.sin(a) * k); else ctx.moveTo(Math.cos(a) * k, Math.sin(a) * k);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}
export function windows(x: number, y: number, w: number, h: number, cols: number, rows: number, col: string) {
  ctx.fillStyle = col;
  for (let i = 0; i < cols; i++)
    for (let j = 0; j < rows; j++) ctx.fillRect(x + ((i + 0.25) * w) / cols, y + ((j + 0.25) * h) / rows, (w / cols) * 0.5, (h / rows) * 0.5);
}
