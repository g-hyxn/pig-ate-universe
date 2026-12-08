import { emojiFile } from '@/shared/ui/sprites';
import type { HudSnapshot } from '../model/engine';

const ICON_BASE = `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/sprites/fluent/`;
const panel = 'rounded-2xl border border-white/15 bg-black/55 shadow-[0_6px_24px_rgba(0,0,0,.35)]';

function Icon({ emoji }: { emoji: string }) {
  if (!emoji) return <span className="grid size-6 place-items-center rounded-full bg-amber-400/80 text-xs">🍽</span>;
  // eslint-disable-next-line @next/next/no-img-element -- 정적 export 라 next/image 최적화 불가
  return <img src={ICON_BASE + emojiFile(emoji)} alt="" className="size-6 drop-shadow" draggable={false} />;
}

/** 상단: 단계·진행·크기 카드, 체력, 보스. 왼쪽: 먹은 것. 오른쪽: 콤보 */
export function Hud({ s }: { s: HudSnapshot }) {
  const hpRatio = s.hp / s.hpMax, low = hpRatio < 0.3;
  return (
    <div className="pointer-events-none fixed inset-0 z-10 text-white select-none">
      {/* 단계 + 진행 */}
      <div className="absolute inset-x-0 top-2 flex flex-col items-center gap-1.5 px-[64px]">
        <div className={`${panel} w-full max-w-md px-3.5 py-2.5`}>
          <div className="flex items-center gap-2">
            <span className="rounded-lg bg-pig-yellow px-2 py-0.5 font-display text-sm text-black">{s.stageNo}단계</span>
            <span className="font-display text-lg tracking-tight sm:text-xl">{s.stageName}</span>
            {s.loop > 1 && <span className="ml-auto rounded-md bg-fuchsia-500/80 px-1.5 text-xs">{s.loop}회차</span>}
          </div>
          <div className="relative mt-2 h-3 overflow-hidden rounded-full bg-white/15">
            <div
              className="h-full rounded-full bg-gradient-to-r from-pig-pink via-orange-400 to-yellow-300 transition-[width] duration-200"
              style={{ width: `${Math.max(3, s.progress * 100)}%` }}
            />
            <div className="absolute inset-x-0 top-0 h-1/2 rounded-full bg-white/25" />
          </div>
          <div className="mt-1.5 flex justify-between text-xs sm:text-sm">
            <span>크기 <b className="font-display text-yellow-200">{s.sizeText}</b></span>
            <span className="text-white/80">{s.remainText}</span>
          </div>
        </div>

        {/* 체력 */}
        <div className={`${panel} flex w-full max-w-md items-center gap-2 px-3 py-1.5 ${low ? 'animate-shake border-red-500/70' : ''}`}>
          <span className={`text-base ${low ? 'animate-pulse' : ''}`}>❤️</span>
          <div className="relative h-2.5 flex-1 overflow-hidden rounded-full bg-white/15">
            <div
              className={`h-full rounded-full transition-[width] duration-200 ${low ? 'bg-red-500' : 'bg-gradient-to-r from-rose-500 to-pink-400'}`}
              style={{ width: `${hpRatio * 100}%` }}
            />
          </div>
          <span className="w-12 text-right font-display text-sm tabular-nums">{s.fainted ? '기절' : s.hp}</span>
        </div>

        {/* 레벨 + 스킬 */}
        <div className={`${panel} flex w-full max-w-md items-center gap-2 px-3 py-1.5`}>
          <span className="font-display text-sm text-pig-yellow">Lv.{s.lv}</span>
          <div className="relative h-1.5 w-16 shrink-0 overflow-hidden rounded-full bg-white/15 sm:w-24">
            <div className="h-full rounded-full bg-pig-yellow transition-[width] duration-200" style={{ width: `${s.xp * 100}%` }} />
          </div>
          <div className="ml-auto flex gap-1.5">
            {s.skills.map(k => (
              <span key={k.id} title={k.name} className={`relative ${k.id === 'shield' && s.shield === 'charging' ? 'opacity-35 grayscale' : ''}`}>
                <Icon emoji={k.emoji} />
                <b className="absolute -right-1 -bottom-1 rounded bg-black/70 px-0.5 font-display text-[10px] leading-tight">{k.lv >= 5 ? <span className="text-fuchsia-300">★</span> : k.lv}</b>
              </span>
            ))}
          </div>
        </div>

        {/* 보스 */}
        {s.boss && (
          <div className={`${panel} flex w-full max-w-md items-center gap-2 border-red-500/60 bg-red-950/60 px-3 py-1.5`}>
            <span className="font-display text-sm text-red-300">BOSS</span>
            <span className="font-display text-sm">{s.boss.name}</span>
            {s.boss.hp <= s.boss.max / 2 && <span className="animate-pulse rounded bg-red-600 px-1 font-display text-[10px]">광폭화</span>}
            <div className="relative ml-1 h-3 flex-1 overflow-hidden rounded-full bg-white/15">
              <div className="h-full rounded-full bg-gradient-to-r from-red-600 to-orange-400 shadow-[0_0_8px_rgba(255,60,60,.8)] transition-[width] duration-300" style={{ width: `${(s.boss.hp / s.boss.max) * 100}%` }} />
              <div className="absolute inset-0 flex">{Array.from({ length: s.boss.max - 1 }, (_, i) => <span key={i} className="flex-1 border-r border-black/40" />)}<span className="flex-1" /></div>
            </div>
          </div>
        )}
      </div>

      {/* 먹은 것 */}
      {s.eaten.length > 0 && (
        <div className={`${panel} absolute bottom-3 left-3 w-44 px-3 py-2 sm:top-[232px] sm:bottom-auto`}>
          <div className="mb-1 font-display text-sm text-yellow-200">먹은 것</div>
          <ul className="flex flex-col gap-1">
            {s.eaten.map((e, i) => (
              <li key={e.name} className={`flex items-center gap-2 text-sm ${i >= 3 ? 'hidden sm:flex' : ''}`}>
                <Icon emoji={e.emoji} />
                <span className="truncate">{e.name}</span>
                <span className="ml-auto font-display tabular-nums text-yellow-200">{e.n}<span className="ml-0.5 text-xs text-white/70">{e.unit}</span></span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* 콤보 */}
      {s.combo >= 2 && (
        <div className="absolute top-[190px] right-3 flex flex-col items-end sm:top-20">
          <div key={s.combo} className="animate-pop font-display text-5xl leading-none text-cyan-300 [text-shadow:0_3px_0_#000,0_0_18px_rgba(125,249,255,.6)]">
            {s.combo}
          </div>
          <div className="font-display text-sm text-white [text-shadow:0_2px_0_#000]">콤보{s.combo >= 10 ? '!! 미쳤다' : '!'}</div>
          <div className="mt-1 h-1.5 w-20 overflow-hidden rounded-full bg-black/40">
            <div className="h-full bg-cyan-300" style={{ width: `${s.comboLeft * 100}%` }} />
          </div>
        </div>
      )}
    </div>
  );
}
