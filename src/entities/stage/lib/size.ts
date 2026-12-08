import type { Stage } from '../model/types';

/** 진행도 p(0~1)를 단계별 표시 크기(m)로. 로그 보간이라 단계 경계에서 이어짐 */
export const dispSize = (st: Stage, p: number) => st.disp[0] * Math.pow(st.disp[1] / st.disp[0], p);

function fmtNum(n: number) {
  if (n < 10) return n.toFixed(1);
  if (n < 1e4) return Math.round(n).toLocaleString('ko-KR');
  if (n < 1e8) return (n / 1e4).toFixed(n < 1e5 ? 1 : 0) + '만';
  if (n < 1e12) return (n / 1e8).toFixed(n < 1e9 ? 1 : 0) + '억';
  return (n / 1e12).toFixed(1) + '조';
}
export function fmtSize(m: number) {
  if (m < 1) return Math.round(m * 100) + 'cm';
  if (m < 1000) return (m < 10 ? m.toFixed(1) : Math.round(m)) + 'm';
  if (m < 1e10) return fmtNum(m / 1000) + 'km';
  if (m < 9.46e14) return fmtNum(m / 1.496e11) + 'AU';
  return fmtNum(m / 9.46e15) + '광년';
}
