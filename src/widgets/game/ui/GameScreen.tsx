'use client';

import { useEffect, useRef, useSyncExternalStore } from 'react';
import { SkipButton } from '@/features/skip-cutscene';
import { StartMenu } from '@/features/start-game';
import { SoundToggle } from '@/features/toggle-sound';
import { continueGame, newGame, skipCut, store, toggleSound } from '../model/engine';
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
      {s.state === 'play' && <Hud s={s} />}
      {s.canSkip && <SkipButton onSkip={skipCut} />}
      <SoundToggle on={s.sound} onToggle={toggleSound} />
    </main>
  );
}
