import type { PatternStyle } from '@/shared/ui/sprites';

export interface ItemType {
  /** 그림 키 (shared/ui/sprites ITEM_SPRITES). 없으면 emoji 로 그림 */
  id: string;
  name: string;
  emoji: string;
  /** 내부 크기 기준값 (S0=10 ~ S1=60 스케일) */
  size: number;
  color: string;
  /** 세는 단위: 개, 대, 마리… */
  unit: string;
  /** 먹을 때 대사 */
  msg?: string;
  /** 돌아다니는 속도 배수 */
  move?: number;
}
export type BossKind = 'flee' | 'burn' | 'gravity';
export interface BossType extends ItemType { hp: number; kind: BossKind }
export interface Stage {
  name: string;
  bg: string;
  line: string;
  pattern: PatternStyle['pattern'];
  /** 표시 크기 범위 (지름, m) */
  disp: [number, number];
  items: ItemType[];
  /** 있으면 최대 크기 도달 시 출현, 먹어야 클리어 */
  boss?: BossType;
  /** 클리어 자막. null 이면 마지막 단계(엔딩) */
  caption: string | null;
  news: string[];
}
