/** 모든 단계는 같은 내부 크기(S0 → S1)로 진행. 표시 크기만 단계마다 다름. */
export const S0 = 10;
export const S1 = 60;
/** 먹은 물체 넓이 중 몸에 붙는 비율 */
export const GROW_K = 0.3;
/** 플레이어 주변에 유지할 먹이 / 장애물 수. 따로 세야 먹을수록 장애물만 남는 일이 없다 */
export const EDIBLE_TARGET = 38;
export const OBSTACLE_TARGET = 16;
/** 장애물 충돌 반지름 비율 (그림보다 살짝 작게 해야 억울하지 않음) */
export const BUMP_R = 0.65;
/** 돼지 체력. 큰 것에 부딪히면 깎이고 먹으면 회복, 0 이면 기절 */
export const HP_MAX = 100;
export const SAVE_KEY = 'pigAteUniverse.v1';
export const FONT = '"Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR",system-ui,sans-serif';
export const EMOJI_FONT = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
