/** 캔버스 연결, 입력, 메인 루프. mountGame() 은 정리 함수를 돌려준다 (React useEffect 용). */
import { STAGES } from '@/entities/stage';
import { S1 } from '@/shared/config';
import { SND, clamp } from '@/shared/lib';
import { EXTRA_EMOJI, afterLoad, bindCanvas, loadSprites, prebakeItems, texture, setWebFonts } from '@/shared/ui/sprites';
import { CUT_CPS, DEBUG, G, advance, chooseSkill, cutText, emit, endTransition, initFromSave, input, startEnding, startTransition, updateFx, updatePlay, view, writeSave } from './engine';
import { renderBH, renderCut, renderEnding, renderOverlay, renderTitle, renderTransition, renderWorld } from './render';

const MAX_PIXELS = 1_600_000;
const KEYMAP: Record<string, keyof typeof input.keys> = {
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down',
};

export function mountGame(cv: HTMLCanvasElement) {
  const ctx = cv.getContext('2d')!;
  bindCanvas(ctx);
  // layout 의 next/font 가 심어둔 CSS 변수에서 실제 글꼴 이름을 읽어 캔버스에도 사용
  const css = getComputedStyle(document.documentElement);
  const display = css.getPropertyValue('--font-black-han').trim(), body = css.getPropertyValue('--font-jua').trim();
  setWebFonts(display, body);
  if (document.fonts) [display, body].filter(Boolean).forEach(f => void document.fonts.load(`40px ${f}`, '돼지가 우주를 먹었다 꿀냠바삭 0123456789').catch(() => {}));
  afterLoad(() => {
    prebakeItems();
    // 배경 텍스처도 타이틀 화면에서 미리 하나씩 (단계 시작 때 멈칫 방지)
    STAGES.forEach((s, i) => setTimeout(() => texture(s.pattern), 200 * (i + 1)));
  });
  void loadSprites([...EXTRA_EMOJI, ...STAGES.flatMap(s => [...s.items, ...(s.boss ? [s.boss] : [])].map(i => i.emoji).filter(Boolean))]);
  /** 해상도 배율. 프레임이 계속 느리면 자동으로 낮춤 (끊김 < 살짝 흐림) */
  let quality = 1, slow = 0;
  const resize = () => {
    view.W = window.innerWidth; view.H = window.innerHeight;
    // DPR 은 2 까지, 캔버스 총 픽셀은 MAX_PIXELS 까지 (채울 픽셀 수가 곧 비용)
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5, Math.sqrt(MAX_PIXELS / (view.W * view.H)));
    view.DPR = Math.max(0.5, dpr * quality);
    cv.width = Math.round(view.W * view.DPR); cv.height = Math.round(view.H * view.DPR);
    cv.style.width = view.W + 'px'; cv.style.height = view.H + 'px';
    view.U = clamp(Math.min(view.W, view.H) / 700, 0.55, 1.3);
  };
  resize();

  const { ptr, keys } = input;
  const setPtr = (e: PointerEvent) => { ptr.x = e.clientX; ptr.y = e.clientY; };
  const onDown = (e: PointerEvent) => { e.preventDefault(); setPtr(e); ptr.active = true; if (G.state !== 'play' && G.state !== 'title') advance(); };
  const onMove = (e: PointerEvent) => { setPtr(e); if (e.pointerType === 'mouse') ptr.active = true; };
  const onUp = (e: PointerEvent) => { if (e.pointerType !== 'mouse') ptr.active = false; };
  const onCancel = () => { ptr.active = false; };
  const unlock = () => SND.unlock(); // AudioContext 는 첫 입력 때 생성
  const onKey = (e: KeyboardEvent) => {
    if (KEYMAP[e.code]) { keys[KEYMAP[e.code]] = true; ptr.active = false; e.preventDefault(); }
    if (G.pick && /^Digit[1-3]$/.test(e.code)) { const id = G.pick[+e.code.slice(5) - 1]; if (id) chooseSkill(id); return; }
    if ((e.code === 'Space' || e.code === 'Enter') && G.state !== 'title') { advance(); e.preventDefault(); }
    if (DEBUG && G.state === 'play') { // ?debug: G 성장, N 다음 단계, K 보스 마무리
      if (e.code === 'KeyG') G.pig.r = Math.min(STAGES[G.stage].boss ? S1 : Infinity, G.pig.r * 1.25);
      if (e.code === 'KeyN') startTransition();
      if (e.code === 'KeyL') G.xp += 100;
      if (e.code === 'KeyK' && G.boss) { G.boss.hp = 1; G.boss.inv = 0; G.pig.x = G.boss.x - G.boss.r; G.pig.y = G.boss.y; }
    }
  };
  const onKeyUp = (e: KeyboardEvent) => { if (KEYMAP[e.code]) keys[KEYMAP[e.code]] = false; };
  const onHide = () => { if (document.hidden && G.state === 'play') writeSave(); };

  window.addEventListener('resize', resize);
  window.addEventListener('pointerdown', unlock, true);
  window.addEventListener('keydown', unlock, true);
  window.addEventListener('keydown', onKey);
  window.addEventListener('keyup', onKeyUp);
  cv.addEventListener('pointerdown', onDown);
  cv.addEventListener('pointermove', onMove);
  cv.addEventListener('pointerup', onUp);
  cv.addEventListener('pointercancel', onCancel);
  document.addEventListener('mouseleave', onCancel);
  document.addEventListener('visibilitychange', onHide);
  if (DEBUG) (window as unknown as Record<string, unknown>).__pig = { G, advance, startTransition, startEnding };

  initFromSave();
  let last = performance.now(), hudT = 0, raf = 0;
  const frame = (now: number) => {
    const raw = (now - last) / 1000, dt = Math.min(0.05, raw); last = now; G.t += dt;
    // 플레이 중 45fps 아래가 0.6초 쌓이면 해상도 20% 낮춤 (타이틀의 그림 굽기·탭 전환 공백은 무시)
    if (raw < 1 && G.state === 'play') slow = raw > 0.022 ? slow + raw : Math.max(0, slow - raw * 0.5);
    if (slow > 0.6 && quality > 0.45) { quality -= 0.2; slow = 0; resize(); }
    ctx.setTransform(view.DPR, 0, 0, view.DPR, 0, 0);
    if (G.state === 'title') renderTitle();
    else if (G.state === 'cut' && G.cut) {
      const c = G.cut, before = Math.floor(c.t * CUT_CPS); c.t += dt;
      if (Math.floor(c.t * CUT_CPS) > before && before < [...cutText()].length && before % 2 === 0) SND.type();
      renderCut();
    } else if (G.state === 'play') {
      if (!G.pick) { updatePlay(dt); updateFx(dt); } // 스킬 고르는 동안 멈춤
      renderWorld();
      if (G.state === 'play') renderOverlay();
    } else if (G.state === 'tr' && G.tr) { G.tr.t += dt; updateFx(dt); renderTransition(); if (G.tr.t > 6) endTransition(); }
    else if (G.state === 'bh' && G.bh) { G.bh.t += dt; updateFx(dt); renderBH(); if (G.bh.t > 3.2) startEnding(); }
    else if (G.state === 'end' && G.end) {
      const e = G.end; e.t += dt;
      if (!e.burped && e.t > 1.6) { e.burped = true; SND.burp(); }
      renderEnding();
    }
    hudT -= dt; if (hudT <= 0 && G.state === 'play' && !G.pick) { hudT = 0.1; emit(); } // HUD 10Hz
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);

  return () => {
    cancelAnimationFrame(raf);
    window.removeEventListener('resize', resize);
    window.removeEventListener('pointerdown', unlock, true);
    window.removeEventListener('keydown', unlock, true);
    window.removeEventListener('keydown', onKey);
    window.removeEventListener('keyup', onKeyUp);
    cv.removeEventListener('pointerdown', onDown);
    cv.removeEventListener('pointermove', onMove);
    cv.removeEventListener('pointerup', onUp);
    cv.removeEventListener('pointercancel', onCancel);
    document.removeEventListener('mouseleave', onCancel);
    document.removeEventListener('visibilitychange', onHide);
  };
}
