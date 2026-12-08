import { Button } from '@/shared/ui/button';

export function SoundToggle({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  return (
    <Button
      aria-label={on ? '소리 끄기' : '소리 켜기'}
      className="fixed top-2.5 right-2.5 z-20 !px-2.5 !py-1.5 text-xl"
      onClick={onToggle}
    >
      {on ? '🔊' : '🔇'}
    </Button>
  );
}
