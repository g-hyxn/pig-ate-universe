import { S1 } from '@/shared/config';
import type { Stage } from './types';

/** 단계 데이터. 단계를 추가하려면 여기에 객체 하나만 추가. */
export const STAGES: Stage[] = [
  {
    name: '주방', bg: '#f7e6c8', line: '#e2c79c', pattern: 'tile', disp: [0.3, 2],
    items: [
      { id: 'nugget', name: '치킨너겟', emoji: '', size: 4, color: '#e0a33a', unit: '개' },
      { id: 'chopsticks', name: '젓가락', emoji: '🥢', size: 5.5, color: '#c98a4b', unit: '벌' },
      { id: 'spoon', name: '숟가락', emoji: '🥄', size: 7.5, color: '#bfc7cf', unit: '개' },
      { id: 'onion', name: '양파', emoji: '🧅', size: 10, color: '#d9a066', unit: '개', msg: '눈물 난다' },
      { id: 'oil', name: '식용유 병', emoji: '', size: 14, color: '#f2c94c', unit: '병', msg: '느끼해!' },
      { id: 'pot', name: '냄비', emoji: '🍲', size: 20, color: '#9aa3ad', unit: '개' },
      { id: 'microwave', name: '전자레인지', emoji: '', size: 30, color: '#cfd4d9', unit: '대', msg: '띵!' },
      { id: 'fridge', name: '냉장고', emoji: '', size: 45, color: '#eef3f7', unit: '대', msg: '시원하다' },
    ],
    caption: '주방이 좁다.',
    news: ['주방 바닥엔 기름 자국과 너겟 부스러기만', '전문가 "냉장고는 원래 먹는 게 아니다"'],
  },
  {
    name: '아파트', bg: '#e8cfa6', line: '#cfae7f', pattern: 'wood', disp: [2, 60],
    items: [
      { id: 'cat', name: '고양이', emoji: '🐈', size: 4, color: '#f5b25c', unit: '마리', msg: '냥?!', move: 1.4 },
      { id: 'guard', name: '경비실 아저씨', emoji: '👮', size: 6, color: '#6b8fbf', unit: '명', msg: '아 안돼요', move: 0.8 },
      { id: 'tv', name: 'TV', emoji: '📺', size: 8, color: '#555', unit: '대' },
      { id: 'sofa', name: '소파', emoji: '🛋️', size: 12, color: '#8c6b4f', unit: '개', msg: '푹신' },
      { id: 'bed', name: '침대', emoji: '🛏️', size: 17, color: '#a7c4e0', unit: '개' },
      { id: 'elevator', name: '엘리베이터', emoji: '🛗', size: 24, color: '#b8bec5', unit: '대', msg: '위로 갑니다' },
      { id: 'apt', name: '아파트 한 동', emoji: '🏢', size: 40, color: '#e9dcc3', unit: '동' },
    ],
    caption: '관리비 안 내도 됨.',
    news: ['○○아파트 101동 통째로 실종… 주민들 "관리비는?"', '경비 아저씨 마지막 목격담 "아 안돼요"'],
  },
  {
    name: '동네/도시', bg: '#8e949a', line: '#6f757b', pattern: 'road', disp: [60, 800],
    items: [
      { id: 'car', name: '자동차', emoji: '🚗', size: 4, color: '#e23b3b', unit: '대', move: 1.6 },
      { id: 'bus', name: '버스', emoji: '🚌', size: 7, color: '#3b9b4a', unit: '대', move: 1.1, msg: '이번 정류장은 돼지 뱃속' },
      { id: 'store', name: '편의점', emoji: '🏪', size: 11, color: '#5ab0e0', unit: '곳', msg: '1+1 개이득' },
      { id: 'pcbang', name: 'PC방', emoji: '🖥️', size: 16, color: '#7a5ae0', unit: '곳', msg: '라면 추가요' },
      { id: 'school', name: '학교', emoji: '🏫', size: 24, color: '#e0c25a', unit: '곳', msg: '휴교 확정' },
      { id: 'subway', name: '지하철역', emoji: '🚇', size: 36, color: '#3c6fd1', unit: '곳', msg: '환승 완료' },
    ],
    caption: '서울 맛집 탐방 시작.',
    news: ['시내버스 전 노선 운휴… 사유: "돼지가 먹음"', 'PC방 사장님 "라면값은 받았어야 했는데"'],
  },
  {
    name: '서울', bg: '#5d7a63', line: '#4c6852', pattern: 'city', disp: [800, 12000],
    items: [
      { id: 'bridge', name: '한강 다리', emoji: '🌉', size: 5, color: '#7aa6c9', unit: '개' },
      { id: 'palace', name: '경복궁', emoji: '🏯', size: 8, color: '#c9483b', unit: '채', msg: '전하, 아니되옵니다' },
      { id: 'namsan', name: '남산타워', emoji: '🗼', size: 12, color: '#d9d9d9', unit: '개', msg: '자물쇠 씹힘' },
      { id: 'b63', name: '63빌딩', emoji: '', size: 18, color: '#e8c25a', unit: '채', msg: '금박 맛' },
      { id: 'complex', name: '아파트 단지', emoji: '🏙️', size: 27, color: '#a0a8b8', unit: '단지' },
      { id: 'mountain', name: '북한산', emoji: '⛰️', size: 40, color: '#5c8a4f', unit: '개', msg: '등산객 포함' },
    ],
    boss: { id: 'lotte', name: '롯데타워', emoji: '', size: S1 * 1.5, color: '#9fb4c8', unit: '개', msg: '바삭!!!', hp: 10, kind: 'flee' },
    caption: '롯데타워는 생각보다 바삭했다.',
    news: ['남산타워·63빌딩 연쇄 실종', '롯데타워 시식평 "생각보다 바삭"'],
  },
  {
    name: '한반도/지구', bg: '#2a6fb0', line: '#3b82c4', pattern: 'waves', disp: [12000, 1.3e7],
    items: [
      { id: 'jeju-island', name: '제주도', emoji: '🏝️', size: 4, color: '#4f9a4a', unit: '개', msg: '귤 맛!' },
      { id: 'fuji', name: '후지산', emoji: '🗻', size: 6, color: '#ffffff', unit: '개', msg: '빙수 맛' },
      { id: 'eiffel', name: '에펠탑', emoji: '🗼', size: 8, color: '#8a6d4b', unit: '개', msg: '봉쥬르~' },
      { id: 'liberty', name: '자유의 여신상', emoji: '🗽', size: 11, color: '#6fbfa5', unit: '개', msg: '프리덤!' },
      { id: 'pyramid', name: '피라미드', emoji: '', size: 15, color: '#e0c07a', unit: '개', msg: '모래 씹힘' },
      { id: 'korea', name: '한반도', emoji: '', size: 22, color: '#5fae5a', unit: '개', msg: '김치 맛' },
      { id: 'continent', name: '대륙', emoji: '🗺️', size: 34, color: '#7cae5a', unit: '개' },
      { id: 'earth', name: '지구', emoji: '🌍', size: 55, color: '#3b82c4', unit: '개', msg: '반찬 확보' },
    ],
    caption: '지구를 반찬으로 먹음.',
    news: ['정체불명의 통돼지, 에펠탑을 꼬치처럼 섭취', '지구 실종 신고 접수… 신고자도 실종'],
  },
  {
    name: '태양계', bg: '#0b1030', line: '#ffffff', pattern: 'stars', disp: [1.3e7, 1.5e13],
    items: [
      { id: 'asteroid', name: '소행성', emoji: '☄️', size: 4, color: '#9a8a7a', unit: '개', move: 1.2 },
      { id: 'moon', name: '달', emoji: '🌝', size: 6, color: '#ddd', unit: '개', msg: '떡방아 맛' },
      { id: 'mars', name: '화성', emoji: '', size: 9, color: '#d1532e', unit: '개', msg: '매콤' },
      { id: 'saturn', name: '토성', emoji: '🪐', size: 16, color: '#e3c58a', unit: '개', msg: '고리는 디저트' },
      { id: 'jupiter', name: '목성', emoji: '', size: 26, color: '#d9a066', unit: '개', msg: '가스 많음' },
    ],
    boss: { id: 'sun', name: '태양', emoji: '', size: S1 * 1.5, color: '#ffb300', unit: '개', msg: '앗뜨거!!!', hp: 10, kind: 'burn' },
    caption: '태양은 생각보다 매웠다.',
    news: ['태양 실종으로 전 우주 정전… 범인 "앗뜨거"', '토성 고리, 디저트로 소비된 것으로 확인'],
  },
  {
    name: '우주', bg: '#07020f', line: '#ffffff', pattern: 'stars', disp: [1.5e13, 9.46e25],
    items: [
      { id: 'star', name: '별', emoji: '⭐', size: 4, color: '#ffe066', unit: '개', msg: '반짝' },
      { id: 'nebula', name: '성운', emoji: '', size: 8, color: '#d26bd1', unit: '개', msg: '솜사탕 맛' },
      { id: 'galaxy', name: '은하', emoji: '', size: 15, color: '#8fa8ff', unit: '개', msg: '후루룩' },
      { id: 'cluster', name: '은하단', emoji: '', size: 25, color: '#b48fff', unit: '개' },
      { id: 'quasar', name: '퀘이사', emoji: '', size: 40, color: '#9ff', unit: '개', msg: '톡 쏜다' },
    ],
    boss: { id: 'blackhole', name: '블랙홀', emoji: '', size: S1 * 1.5, color: '#000', unit: '개', msg: '어...?', hp: 10, kind: 'gravity' },
    caption: null,
    news: ['우주 실종. 남은 건 트림 소리뿐'],
  },
];

export const EAT_WORDS = ['꿀!', '냠', '바삭', '쩝쩝', '꿀꺽', '오독', '츄릅', '냠냠', '와앙', '맛있다', '후루룩', '아삭'];
export const BUMP_WORDS = ['쿵!', '아야', '딱딱해', '안 들어가', '띠용'];
export const BOSS_BITE = ['와앙!', '콰직!', '우걱우걱', '바삭!!', '한 입 더!'];

/** 오프닝 컷씬: [장면 번호, 대사] */
export const OPENING: [number, string][] = [
  [0, '배고프다. 치킨너겟이나 튀겨 먹자.'],
  [1, '(웍에 식용유를 가득 붓고 불을 켰다.)'],
  [2, '아 맞다 너겟 어딨지? (냉동실 뒤적뒤적)'],
  [3, '...돌아오니 웍에 불이 활활 붙어 있다. ?????'],
  [4, '(불길 속에서 치킨너겟 하나가 꿈틀거린다.)'],
  [5, '너겟을 뚫고 작은 통돼지 구이가 튀어나왔다. "꿀."'],
  [6, '돼지는 배가 고팠다. 아주 많이.'],
];
export const ENDING_LINE = '...근데 치킨너겟은 어디 갔지?';
