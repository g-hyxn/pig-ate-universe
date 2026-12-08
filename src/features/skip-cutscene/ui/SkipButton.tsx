import { Button } from '@/shared/ui/button';

export function SkipButton({ onSkip }: { onSkip: () => void }) {
  return (
    <Button variant="plain" className="fixed top-2.5 left-2.5 z-20 !px-3 !py-1.5 !text-sm" onClick={onSkip}>
      건너뛰기 ▶▶
    </Button>
  );
}
