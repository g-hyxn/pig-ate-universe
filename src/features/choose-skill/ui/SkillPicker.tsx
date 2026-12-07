import type { SkillId } from '@/entities/skill';
import { emojiFile } from '@/shared/ui/sprites';

const ICON_BASE = `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/sprites/fluent/`;

interface Props {
  lv: number;
  options: { id: SkillId; name: string; emoji: string; desc: string; lv: number }[];
  onPick: (id: SkillId) => void;
}

/** 레벨업: 강화 카드 셋 중 하나 고르기 (숫자키 1~3 도 가능) */
export function SkillPicker({ lv, options, onPick }: Props) {
  return (
    <div className="fixed inset-0 z-20 flex flex-col items-center justify-center gap-4 bg-black/55 px-4 backdrop-blur-[2px]">
      <div className="animate-pop text-center">
        <div className="text-outline font-display text-4xl text-pig-yellow sm:text-5xl">레벨 업!</div>
        <div className="mt-1 text-sm text-white/85">Lv.{lv} · 강화할 능력을 하나 고르세요</div>
      </div>
      <div className="flex w-full max-w-3xl flex-col gap-3 sm:flex-row">
        {options.map((o, i) => (
          <button
            key={o.id}
            onClick={() => onPick(o.id)}
            className="group flex flex-1 items-center gap-3 rounded-2xl border-2 border-white/20 bg-gradient-to-b from-slate-800/95 to-slate-950/95 p-3 text-left text-white shadow-[0_8px_0_rgba(0,0,0,.45)] transition hover:-translate-y-1 hover:border-pig-yellow active:translate-y-0.5 sm:flex-col sm:p-5 sm:text-center"
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- 정적 export */}
            <img src={ICON_BASE + emojiFile(o.emoji)} alt="" draggable={false} className="size-14 drop-shadow-lg transition group-hover:scale-110 sm:size-20" />
            <div className="flex-1">
              <div className="font-display text-lg sm:text-xl">{o.name}</div>
              <div className="mt-0.5 flex gap-1 sm:justify-center">
                {Array.from({ length: 5 }, (_, k) => (
                  <span key={k} className={`h-1.5 w-4 rounded-full ${k < o.lv ? 'bg-pig-yellow' : 'bg-white/20'}`} />
                ))}
              </div>
              <div className="mt-1.5 text-sm leading-snug text-white/85">{o.desc}</div>
            </div>
            <span className="hidden rounded-md bg-white/10 px-2 py-0.5 font-display text-xs text-white/60 sm:inline">{i + 1}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
