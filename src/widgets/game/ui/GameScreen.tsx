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
      {s.state === 'play' && <Hud s={s} />}
      {s.state === 'play' && s.pick && <SkillPicker lv={s.lv} options={s.pick} onPick={chooseSkill} />}
      {s.canSkip && <SkipButton onSkip={skipCut} />}
      <SoundToggle on={s.sound} onToggle={toggleSound} />
    </main>
  );
}
