'use client';

import { useEffect, useRef, useSyncExternalStore } from 'react';
import { SkillPicker } from '@/features/choose-skill';
import { SkipButton } from '@/features/skip-cutscene';
import { StartMenu } from '@/features/start-game';
import { SoundToggle } from '@/features/toggle-sound';
import { chooseSkill, continueGame, newGame, skipCut, store, toggleSound } from '../model/engine';
import { mountGame } from '../model/loop';
import { Hud } from './Hud';

/** 캔버스(월드·연출) + React 오버레이(HUD·메뉴·버튼) */
export function GameScreen() {
  const ref = useRef<HTMLCanvasElement>(null);
  const s = useSyncExternalStore(store.subscribe, store.get, store.getServer);

  useEffect(() => mountGame(ref.current!), []);

  return (
    <main className="fixed inset-0">
      <canvas ref={ref} className="fixed top-0 left-0 block touch-none" />
      {s.state === 'title' && <StartMenu save={s.save} onStart={newGame} onContinue={continueGame} />}
      {s.state === 'title' && (
        <footer className="pointer-events-none fixed inset-x-0 bottom-3 px-4 text-center">
          <p className="text-outline font-display text-sm text-white sm:text-base">PC: 방향키/WASD 또는 마우스 · 모바일: 드래그</p>
          <p className="mt-1 text-[11px] text-black/55 sm:text-xs">그림: Fluent Emoji © Microsoft, MIT License</p>
        </footer>
      )}
      {/* 가장자리 어둡게 + 저체력 빨갛게 두근두근: CSS 층이라 캔버스 그리기 비용 0 */}
      {(s.state === 'play' || s.state === 'tr' || s.state === 'bh') && (
        <div className="pointer-events-none fixed inset-0" style={{ background: `radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,${s.stageNo >= 6 ? 0.55 : 0.3}) 100%)` }} />
      )}
      {s.state === 'play' && s.hp < s.hpMax * 0.3 && (
        <div className="pointer-events-none fixed inset-0 animate-pulse" style={{ background: `radial-gradient(ellipse at center, transparent 45%, rgba(220,0,0,${0.5 * (1 - s.hp / (s.hpMax * 0.3))}) 100%)` }} />
      )}
      {s.state === 'play' && <Hud s={s} />}
      {s.state === 'play' && s.pick && <SkillPicker lv={s.lv} options={s.pick} onPick={chooseSkill} />}
      {s.canSkip && <SkipButton onSkip={skipCut} />}
      <SoundToggle on={s.sound} onToggle={toggleSound} />
    </main>
  );
}
