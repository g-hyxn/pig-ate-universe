import type { ButtonHTMLAttributes } from 'react';

type Variant = 'primary' | 'plain';

const VARIANTS: Record<Variant, string> = {
  primary: 'bg-pig-yellow',
  plain: 'bg-white',
};

/** 두꺼운 테두리 + 눌리는 그림자 병맛 버튼 */
export function Button({ variant = 'primary', className = '', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      type="button"
      className={`cursor-pointer rounded-2xl border-[3px] border-black px-5 py-2.5 font-display text-lg text-black shadow-[0_5px_0_#000] active:translate-y-[3px] active:shadow-[0_2px_0_#000] ${VARIANTS[variant]} ${className}`}
      {...props}
    />
  );
}
