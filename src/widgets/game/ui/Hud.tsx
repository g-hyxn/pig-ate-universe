import type { HudSnapshot } from '../model/engine';

const outline = 'text-outline';

/** 상단: 단계 이름, 진행 바, 크기/남은 양, 보스 체력. 왼쪽: 먹은 것 기록 */
export function Hud({ s }: { s: HudSnapshot }) {
  return (
    <>
      <div className="pointer-events-none fixed inset-x-0 top-2 z-10 flex flex-col items-center gap-1.5 px-16 text-center">
        <div className={`${outline} text-lg font-black text-yellow-300 sm:text-2xl`}>{s.stageLabel}</div>
        <div className="h-4 w-full max-w-md overflow-hidden rounded-full bg-black/55 p-0.5">
          <div
            className="h-full rounded-full bg-pig-pink transition-[width] duration-150"
            style={{ width: `${Math.max(2, s.progress * 100)}%` }}
          />
        </div>
        <div className={`${outline} text-sm font-black text-white sm:text-base`}>
          크기 {s.sizeText} · {s.remainText}
        </div>
        {s.boss && (
          <div className="flex flex-col items-center gap-1">
            <div className={`${outline} text-sm font-black text-red-400`}>BOSS {s.boss.name}</div>
            <div className="flex gap-1.5">
              {Array.from({ length: s.boss.max }, (_, i) => (
                <span key={i} className={`size-3.5 rounded-full border-2 border-black ${i < s.boss!.hp ? 'bg-red-500' : 'bg-black/40'}`} />
              ))}
            </div>
          </div>
        )}
      </div>
      <div className={`pointer-events-none fixed left-3 z-10 flex flex-col gap-0.5 text-xs font-black text-white sm:text-sm ${s.boss ? 'top-40' : 'top-28'}`}>
        <div className={outline}>🍽 먹은 것</div>
        {s.eaten.map((e, i) => (
          <div key={e.name} className={`${outline} ${i >= 4 ? 'hidden sm:block' : ''}`}>{e.text}</div>
        ))}
      </div>
    </>
  );
}
