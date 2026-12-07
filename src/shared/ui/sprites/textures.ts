/** 단계별 배경 텍스처를 코드로 생성 (이음새 없는 1024px 타일). 패턴 종류별로 한 번만 만든다. */
import type { PatternStyle } from './draw';

const N = 1024;
const cache = new Map<string, HTMLCanvasElement>();

function rng(seed: number) {
  return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
}
/** 이음새 없게: 가장자리 걸친 도형은 반대편에도 그림 */
function wrapDraw(f: (ox: number, oy: number) => void) {
  for (const ox of [-N, 0, N]) for (const oy of [-N, 0, N]) f(ox, oy);
}
function noise(x: CanvasRenderingContext2D, amt: number) {
  const d = x.getImageData(0, 0, N, N), p = d.data, r = rng(7);
  for (let i = 0; i < p.length; i += 4) { const v = (r() - 0.5) * amt; p[i] += v; p[i + 1] += v; p[i + 2] += v; }
  x.putImageData(d, 0, 0);
}
function blobs(x: CanvasRenderingContext2D, r: () => number, n: number, minR: number, maxR: number, color: (a: number) => string) {
  for (let i = 0; i < n; i++) {
    const cx = r() * N, cy = r() * N, rad = minR + r() * (maxR - minR), a = r();
    wrapDraw((ox, oy) => {
      const g = x.createRadialGradient(cx + ox, cy + oy, 0, cx + ox, cy + oy, rad);
      g.addColorStop(0, color(a)); g.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = g; x.fillRect(cx + ox - rad, cy + oy - rad, rad * 2, rad * 2);
    });
  }
}

const GEN: Record<PatternStyle['pattern'], (x: CanvasRenderingContext2D, r: () => number) => void> = {
  // 주방: 크림색 타일 + 줄눈 + 기름 얼룩
  tile(x, r) {
    const n = 4, s = N / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      x.fillStyle = `hsl(38 45% ${89 + r() * 3}%)`; x.fillRect(i * s, j * s, s, s);
    }
    x.fillStyle = '#e3d2b4';
    for (let i = 0; i <= n; i++) { x.fillRect(i * s - 4, 0, 8, N); x.fillRect(0, i * s - 4, N, 8); }
    blobs(x, r, 4, 40, 110, a => `rgba(220,170,70,${0.08 + a * 0.08})`);
    noise(x, 10);
  },
  // 아파트: 원목 마루
  wood(x, r) {
    const rows = 10, h = N / rows;
    for (let j = 0; j < rows; j++) {
      let px = -r() * 400;
      while (px < N) {
        const w = 260 + r() * 260, l = 55 + r() * 12, hue = 28 + r() * 8;
        const seg = (ox: number) => {
          x.fillStyle = `hsl(${hue} 45% ${l}%)`; x.fillRect(px + ox, j * h, w, h);
          x.strokeStyle = `hsla(${hue} 50% 30% / .25)`; x.lineWidth = 1.5;
          for (let k = 0; k < 6; k++) {
            const y0 = j * h + 8 + k * (h - 16) / 5;
            x.beginPath(); x.moveTo(px + ox, y0);
            for (let t = 0; t <= w; t += 20) x.lineTo(px + ox + t, y0 + Math.sin(t * 0.02 + k + j) * 3);
            x.stroke();
          }
          x.fillStyle = 'rgba(60,30,10,.45)'; x.fillRect(px + ox, j * h, 3, h);
        };
        seg(0); if (px + w > N) seg(-N);
        px += w;
      }
      x.fillStyle = 'rgba(60,30,10,.5)'; x.fillRect(0, j * h, N, 3);
    }
    noise(x, 12);
  },
  // 도시: 위에서 본 동네 (도로 + 인도 + 건물 옥상)
  road(x, r) {
    x.fillStyle = '#5b6066'; x.fillRect(0, 0, N, N);
    noise(x, 18);
    const blockPad = 70;
    x.fillStyle = '#b9b4aa'; x.fillRect(blockPad, blockPad, N - blockPad * 2, N - blockPad * 2);
    const cells = 4, cs = (N - blockPad * 2 - 20) / cells;
    for (let i = 0; i < cells; i++) for (let j = 0; j < cells; j++) {
      const bx = blockPad + 10 + i * cs + 8, by = blockPad + 10 + j * cs + 8, w = cs - 16;
      if (r() < 0.18) { x.fillStyle = '#6fa55a'; x.fillRect(bx, by, w, w); continue; }
      const l = 60 + r() * 25;
      x.fillStyle = `hsl(${200 + r() * 40} 8% ${l}%)`; x.fillRect(bx, by, w, w);
      x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(bx + w - 10, by + 10, 10, w - 10); x.fillRect(bx + 10, by + w - 10, w - 10, 10);
      x.fillStyle = 'rgba(255,255,255,.25)'; x.fillRect(bx + w * 0.2, by + w * 0.2, w * 0.25, w * 0.15);
    }
    x.strokeStyle = 'rgba(235,235,225,.6)'; x.lineWidth = 5; x.setLineDash([40, 30]);
    for (const p of [0, N]) {
      x.beginPath(); x.moveTo(0, p); x.lineTo(N, p); x.stroke();
      x.beginPath(); x.moveTo(p, 0); x.lineTo(p, N); x.stroke();
    }
    x.setLineDash([]);
    x.fillStyle = 'rgba(235,235,225,.55)';
    for (let k = 0; k < 8; k++) { x.fillRect(blockPad + 20 + k * 18, 8, 10, 46); x.fillRect(8, blockPad + 20 + k * 18, 46, 10); }
  },
  // 서울: 지도 느낌 (초록 공원, 베이지 블록, 흰 도로)
  city(x, r) {
    x.fillStyle = '#e9e3d4'; x.fillRect(0, 0, N, N);
    blobs(x, r, 7, 90, 220, a => `rgba(120,180,100,${0.35 + a * 0.3})`);
    const cells = 6, cs = N / cells;
    for (let i = 0; i < cells; i++) for (let j = 0; j < cells; j++) {
      if (r() < 0.25) continue;
      x.fillStyle = `rgba(${200 + r() * 30},${190 + r() * 30},${170 + r() * 20},.75)`;
      x.fillRect(i * cs + 14, j * cs + 14, cs - 28, cs - 28);
    }
    x.strokeStyle = 'rgba(255,255,255,.7)'; x.lineWidth = 7;
    for (let i = 0; i <= cells; i++) { x.beginPath(); x.moveTo(i * cs, 0); x.lineTo(i * cs, N); x.stroke(); x.beginPath(); x.moveTo(0, i * cs); x.lineTo(N, i * cs); x.stroke(); }
    x.strokeStyle = '#f5c76a'; x.lineWidth = 16;
    x.beginPath(); x.moveTo(0, N / 2); x.lineTo(N, N / 2); x.stroke();
    noise(x, 8);
  },
  // 지구: 바다
  waves(x, r) {
    const g = x.createLinearGradient(0, 0, N, N); g.addColorStop(0, '#1f5f9e'); g.addColorStop(1, '#2a78bf');
    x.fillStyle = g; x.fillRect(0, 0, N, N);
    blobs(x, r, 14, 80, 220, a => `rgba(${a < 0.5 ? '20,60,120' : '90,170,230'},.3)`);
    x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 4; x.lineCap = 'round';
    for (let i = 0; i < 70; i++) {
      const cx = r() * N, cy = r() * N, w = 20 + r() * 30;
      wrapDraw((ox, oy) => { x.beginPath(); x.arc(cx + ox, cy + oy, w, Math.PI * 1.15, Math.PI * 1.85); x.stroke(); });
    }
    noise(x, 8);
  },
  // 우주: 성운 + 별
  stars(x, r) {
    x.fillStyle = '#060312'; x.fillRect(0, 0, N, N);
    blobs(x, r, 9, 150, 360, a => (a < 0.33 ? 'rgba(110,40,160,.35)' : a < 0.66 ? 'rgba(30,70,170,.35)' : 'rgba(170,40,90,.25)'));
    for (let i = 0; i < 900; i++) {
      const sx = r() * N, sy = r() * N, s = r();
      x.fillStyle = `rgba(255,255,255,${0.3 + s * 0.7})`;
      x.fillRect(sx, sy, s > 0.97 ? 3 : s > 0.8 ? 2 : 1, s > 0.97 ? 3 : s > 0.8 ? 2 : 1);
      if (s > 0.985) wrapDraw((ox, oy) => {
        const g = x.createRadialGradient(sx + ox, sy + oy, 0, sx + ox, sy + oy, 14);
        g.addColorStop(0, 'rgba(200,220,255,.8)'); g.addColorStop(1, 'rgba(200,220,255,0)');
        x.fillStyle = g; x.fillRect(sx + ox - 14, sy + oy - 14, 28, 28);
      });
    }
  },
};

/** [덮을 색, 진하기, 흐림 px]. 별은 또렷해야 해서 제외 */
const CALM: Partial<Record<PatternStyle['pattern'], [string, number, number]>> = {
  tile: ['#f3e3c6', 0.3, 2], wood: ['#c89a68', 0.3, 1.5], road: ['#7f858b', 0.38, 2.5], city: ['#e6dfcd', 0.32, 2.5], waves: ['#2a6fb0', 0.22, 2],
};
function calm(src: HTMLCanvasElement, [tint, amt, blur]: [string, number, number]) {
  const c = document.createElement('canvas'); c.width = c.height = N;
  const x = c.getContext('2d')!;
  x.filter = `blur(${blur}px)`; // 가장자리도 이어지게 주변 8칸까지 같이 그려서 흐림
  for (const ox of [-N, 0, N]) for (const oy of [-N, 0, N]) x.drawImage(src, ox, oy);
  x.filter = 'none'; x.globalAlpha = amt; x.fillStyle = tint; x.fillRect(0, 0, N, N);
  return c;
}

export function texture(pattern: PatternStyle['pattern']) {
  let c = cache.get(pattern);
  if (!c) {
    c = document.createElement('canvas'); c.width = c.height = N;
    GEN[pattern](c.getContext('2d', { willReadFrequently: true })!, rng(pattern.length * 977 + 13));
    const k = CALM[pattern];
    if (k) c = calm(c, k);
    cache.set(pattern, c);
  }
  return c;
}
export const TEXTURE_SIZE = N;
