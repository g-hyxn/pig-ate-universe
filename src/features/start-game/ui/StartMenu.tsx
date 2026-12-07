import { Button } from '@/shared/ui/button';

interface Props {
  save: { stage: number; loop: number } | null;
  onStart: () => void;
  onContinue: () => void;
}

/** 타이틀 메뉴: 저장이 있으면 이어하기/처음부터, 없으면 시작하기 */
export function StartMenu({ save, onStart, onContinue }: Props) {
  return (
    <div className="fixed top-[66%] left-1/2 z-10 flex min-w-52 -translate-x-1/2 -translate-y-1/2 flex-col gap-3.5">
      {save ? (
        <>
          <Button onClick={onContinue}>
            이어하기 ({save.stage + 1}단계{save.loop > 1 ? `, ${save.loop}회차` : ''})
          </Button>
          <Button variant="plain" onClick={onStart}>처음부터</Button>
        </>
      ) : (
        <Button onClick={onStart}>시작하기</Button>
      )}
    </div>
  );
}
