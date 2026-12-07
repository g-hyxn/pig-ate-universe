/** 레벨업 때 고르는 강화. max 레벨을 찍으면 각성(효과 +2 레벨)하고 더 이상 선택지에 안 나옴. 효과 수치는 engine 이 lv 로 계산 (여기 desc 와 맞출 것) */
export type SkillId = 'magnet' | 'shield' | 'armor' | 'regen' | 'speed' | 'glutton' | 'combo';

export interface Skill { id: SkillId; name: string; emoji: string; max: number; desc: (lv: number) => string }

export const SKILLS: Record<SkillId, Skill> = {
  magnet: { id: 'magnet', name: '주변 흡입', emoji: '🌀', max: 5, desc: lv => `주변의 작은 것을 빨아들임 (범위 ${(1.5 + lv * 0.3).toFixed(1)}배)` },
  shield: { id: 'shield', name: '보호막', emoji: '🫧', max: 5, desc: lv => `피해 한 번 막기 · ${Math.max(3, 14 - lv * 2)}초마다 다시 생김` },
  armor: { id: 'armor', name: '바삭한 껍질', emoji: '🛡️', max: 5, desc: lv => `받는 피해 ${lv * 11}% 감소` },
  regen: { id: 'regen', name: '자가 회복', emoji: '💖', max: 5, desc: lv => `초당 체력 ${lv}씩 회복` },
  speed: { id: 'speed', name: '돼지 질주', emoji: '💨', max: 5, desc: lv => `이동 속도 +${lv * 6}%` },
  glutton: { id: 'glutton', name: '대식가', emoji: '🍽️', max: 5, desc: lv => `먹을 때 더 크게 자람 +${lv * 7}%` },
  combo: { id: 'combo', name: '먹방 장인', emoji: '⏱️', max: 5, desc: lv => `콤보 유지 시간 +${(lv * 0.35).toFixed(2)}초` },
};
export const SKILL_IDS = Object.keys(SKILLS) as SkillId[];
