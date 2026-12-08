# 돼지가 우주를 먹었다

병맛 성장형 웹 게임. 치킨너겟을 튀기다 웍에서 튀어나온 통돼지 구이가 주방부터 우주까지 먹어치운다.

## 실행

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # out/ 에 정적 파일 생성 (GitHub Pages 배포용)
```

`main` 에 푸시하면 GitHub Actions 가 GitHub Pages 로 배포합니다 (저장소 Settings → Pages → Source: GitHub Actions).

## 조작

- PC: 방향키 / WASD, 또는 마우스 따라가기
- 모바일: 화면 드래그
- 컷씬: 클릭 / 스페이스로 넘기기
- 나보다 작은 건 먹고, 큰 건(빨간 점선)에 부딪히면 체력 ❤️ 이 깎임. 0 이 되면 기절하고 쪼그라듦
- 먹으면 체력 조금 회복, 10 콤보마다 크게 회복
- 먹을수록 경험치가 차고, 레벨업하면 강화 3개 중 하나 선택 (클릭 또는 숫자키 1~3): 주변 흡입, 보호막, 바삭한 껍질(피해 감소), 자가 회복, 돼지 질주, 대식가, 먹방 장인(콤보 시간). 각각 최대 5레벨

## 구조 (Next.js App Router + FSD + Tailwind CSS v4)

```
app/                    Next 라우팅만 (FSD pages 레이어를 re-export)
pages/                  빈 폴더: src/pages 가 Pages Router 로 잡히지 않게
src/
  app/styles/           Tailwind 글로벌 스타일, 테마 토큰
  pages/game/           게임 페이지
  widgets/game/
    model/engine.ts     게임 상태·규칙·저장, HUD 스냅샷 store
    model/render.ts     캔버스 렌더 (월드, 화면 깨짐 전환, 블랙홀, 엔딩, 컷씬)
    model/loop.ts       입력, 리사이즈(DPR), rAF 루프
    ui/                 GameScreen(캔버스 + 오버레이), Hud(Tailwind)
  features/             start-game, toggle-sound, skip-cutscene, choose-skill
  entities/stage/       단계 데이터 배열 + 크기 표시 포맷
  entities/skill/       레벨업 강화 목록
  shared/
    lib/                수학, Web Audio 효과음, localStorage 래퍼
    ui/sprites/         그림 코드 전부 (돼지, 물체, 배경, 오프닝 장면)
    ui/button/          공용 버튼
```

- **단계 추가**: `src/entities/stage/model/stages.ts` 의 `STAGES` 배열에 객체 하나 추가.
- **그림을 이미지로 교체**: `src/shared/ui/sprites/draw.ts` 의 `ITEM_SPRITES[id]` / `drawPig` 만 바꾸면 됨.

## 디버그

`?debug` 를 붙이면: `G` 빠르게 성장, `N` 다음 단계, `K` 보스 마무리, `L` 경험치 100 (다음에 먹을 때 레벨업).

## 그림 출처

- 물체·돼지·스킬 아이콘 그림: [Fluent Emoji](https://github.com/microsoft/fluentui-emoji) 3D © Microsoft Corporation, [MIT License](public/sprites/fluent/LICENSE.txt) (`public/sprites/fluent/`). 게임 안에서 테두리·그림자를 입히고, 돼지는 구운 색으로 물들여 사용.
- 배경 텍스처와 그 밖의 그림은 코드로 직접 생성.
