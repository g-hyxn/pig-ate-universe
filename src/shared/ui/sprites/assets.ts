/**
 * 이미지 에셋: Microsoft Fluent Emoji 3D PNG(MIT)를 불러와 얇은 테두리 + 부드러운 그림자로 미리 구워 캐시.
 * 직접 그린 물체(bakeDrawing)도 같은 스티커로 구워서 그림체를 통일한다.
 * 로딩 전/실패 시엔 시스템 이모지 글꼴로 대체되므로 게임은 항상 돌아간다.
 */
const BASE = `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/sprites/fluent/`;
/** 스티커 캔버스 한 변(px). 내용은 가운데 CONTENT 비율 영역에 그려짐 */
const SIZE = 384;
const CONTENT = 0.8;
const OUTLINE = 4;

const images = new Map<string, HTMLImageElement>();
/** 스티커: [원본, 1/2, 1/4, 1/8] 크기 */
const stickers = new Map<string, HTMLCanvasElement[]>();
function store(key: string, c: HTMLCanvasElement) {
  const l = [c];
  while (l.length < 4) { const p = l[l.length - 1], h = canvas(p.width >> 1); h.getContext('2d')!.drawImage(p, 0, 0, h.width, h.height); l.push(h); }
  stickers.set(key, l);
}

export const emojiFile = (e: string) => [...e.replace(/️/g, '')].map(c => c.codePointAt(0)!.toString(16)).join('-') + '.png';

function loadImage(e: string) {
  return new Promise<void>(res => {
    const img = new Image();
    img.onload = () => { images.set(e, img); res(); };
    img.onerror = () => res();
    img.src = BASE + emojiFile(e);
  });
}

function canvas(w: number, h = w) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}

/** 내용 캔버스 → 얇은 밝은 테두리 + 아래로 떨어지는 부드러운 그림자 (배경과 분리되게) */
function stickerize(src: HTMLCanvasElement, outline = OUTLINE) {
  const sil = canvas(src.width, src.height), s = sil.getContext('2d')!;
  s.drawImage(src, 0, 0);
  s.globalCompositeOperation = 'source-in';
  s.fillStyle = 'rgba(255,255,255,.75)';
  s.fillRect(0, 0, sil.width, sil.height);
  const rim = canvas(src.width, src.height), r = rim.getContext('2d')!;
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    r.drawImage(sil, Math.cos(a) * outline, Math.sin(a) * outline);
  }
  // shadowBlur 는 비싸서 합친 테두리에 한 번만
  const out = canvas(src.width, src.height), o = out.getContext('2d')!;
  o.shadowColor = 'rgba(20,10,0,.4)';
  o.shadowBlur = 18;
  o.shadowOffsetY = 10;
  o.drawImage(rim, 0, 0);
  o.shadowColor = 'transparent';
  o.drawImage(src, 0, 0);
  return out;
}

/** 반지름 50 좌표계(±60 영역)에 그리는 함수를 스티커로 굽기 */
export function bakeDrawing(key: string, draw: (c: CanvasRenderingContext2D) => void) {
  if (typeof document === 'undefined' || stickers.has(key)) return;
  const c = canvas(SIZE), x = c.getContext('2d')!;
  x.translate(SIZE / 2, SIZE / 2);
  x.scale((SIZE * CONTENT) / 120, (SIZE * CONTENT) / 120);
  draw(x);
  // 3D 이모지와 그림체 맞추기: 왼쪽 위 빛, 오른쪽 아래 그늘
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-atop';
  const g = x.createLinearGradient(SIZE * 0.2, SIZE * 0.15, SIZE * 0.8, SIZE * 0.85);
  g.addColorStop(0, 'rgba(255,255,255,.28)'); g.addColorStop(0.45, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,.25)');
  x.fillStyle = g; x.fillRect(0, 0, SIZE, SIZE);
  store(key, stickerize(c));
}

function bakeEmoji(e: string) {
  const img = images.get(e);
  if (!img) return;
  const c = canvas(SIZE), x = c.getContext('2d')!, w = SIZE * CONTENT * (80 / 120); // 이모지는 ±40 영역
  x.drawImage(img, (SIZE - w) / 2, (SIZE - w) / 2, w, w);
  store(e, stickerize(c));
}

/** 통돼지 구이: 🐖 를 구운 색으로 물들이고 윤기 + 그릴 자국 */
function bakePig() {
  const img = images.get('🐖');
  if (!img) return;
  const S = 512, c = canvas(S), x = c.getContext('2d')!, w = S * CONTENT;
  const draw = () => x.drawImage(img, (S - w) / 2, (S - w) / 2, w, w);
  draw();
  // 분홍 돼지 → 밝기는 두고 색만 노릇한 갈색으로, 그다음 아래쪽을 살짝 더 굽기
  x.globalCompositeOperation = 'color';
  x.fillStyle = '#c98a3e'; x.fillRect(0, 0, S, S);
  x.globalCompositeOperation = 'multiply';
  const g = x.createLinearGradient(0, S * 0.25, 0, S * 0.75);
  g.addColorStop(0, '#fff2d6'); g.addColorStop(1, '#c98a4e');
  x.fillStyle = g; x.fillRect(0, 0, S, S);
  x.globalCompositeOperation = 'destination-in'; draw();
  x.globalCompositeOperation = 'source-atop';
  x.strokeStyle = 'rgba(90,35,5,.32)'; x.lineWidth = 7; x.lineCap = 'round';
  for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(S * 0.36 + i * 46, S * 0.3); x.lineTo(S * 0.3 + i * 46, S * 0.62); x.stroke(); }
  const hl = x.createRadialGradient(S * 0.55, S * 0.32, 4, S * 0.55, S * 0.36, S * 0.3);
  hl.addColorStop(0, 'rgba(255,250,220,.9)'); hl.addColorStop(1, 'rgba(255,240,200,0)');
  x.fillStyle = hl; x.fillRect(0, 0, S, S);
  store('pig', stickerize(c, 12));
}

let ready: Promise<void> | null = null;
const onLoaded: (() => void)[] = [];
/** 로딩 끝나고 할 일 (미리 굽기 등) 등록 */
export function afterLoad(f: () => void) { onLoaded.push(f); }
/** 필요한 이모지 전부 로드 + 굽기. 여러 번 불러도 한 번만 */
export function loadSprites(list: string[]) {
  if (!ready) ready = Promise.all([...new Set(list)].map(loadImage)).then(() => {
    images.forEach((_, e) => bakeEmoji(e));
    bakePig();
    onLoaded.forEach(f => f());
  });
  return ready;
}

export const sticker = (key: string) => stickers.get(key)?.[0];

/** 스티커를 (x,y) 중심, 내용 폭 size 로 그림. 반환값: 그렸는지 */
export function drawSticker(c: CanvasRenderingContext2D, key: string, x: number, y: number, size: number) {
  const l = stickers.get(key);
  if (!l) return false;
  const full = size / (key === 'pig' ? CONTENT : CONTENT * (80 / 120));
  const m = c.getTransform(), px = full * Math.hypot(m.a, m.b); // 실제 화면 픽셀 크기
  let s = l[0];
  for (const k of l) if (k.width >= px) s = k; // 화면 크기 이상인 것 중 가장 작은 것
  c.drawImage(s, x - full / 2, y - full / 2, full, full);
  return true;
}
