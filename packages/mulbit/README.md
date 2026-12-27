# Mulbit

**물빛.** 뒤가 비치고 휘어 보이는 유리로 만든 React 디자인시스템입니다. 모든 컴포넌트를 [문서 사이트](https://mulbit-kohl.vercel.app)에서 만져 볼 수 있습니다.

- **진짜로 굴절합니다.** 둥글게 깎인 테두리에서 빛이 꺾이는 길을 계산해 뒤 배경을 휘게 합니다. WebGL이나 배경 복사 없이 브라우저의 배경 필터만 씁니다.
- **어떤 배경에서도 읽힙니다.** 유리 위의 글자는 뒤가 순검정이거나 순백이어도 대비 4.5:1을 넘고, 테스트가 이를 지킵니다. 사진 위에 쓰는 투명한 `clear`만은 뒤를 어둡게 해야 합니다.
- **못 그리면 못 그리는 대로 유리입니다.** Safari와 Firefox에서는 흐린 유리로, 투명도를 줄인 사용자에게는 불투명한 면으로 보입니다.
- **필요한 것이 다 있습니다.** 토큰, 라이트와 다크 테마, 40개가 넘는 컴포넌트, Tailwind CSS 4 테마, AI용 문서와 스킬.

## 설치

```sh
npm install mulbit
```

React 18.2 이상이 필요합니다.

```tsx
import "mulbit/styles.css"; // 앱에서 한 번만
import { ActionButton, Dialog } from "mulbit";

export function Example() {
  return (
    <Dialog.Root>
      <Dialog.Trigger render={<ActionButton>예약하기</ActionButton>} />
      <Dialog.Content title="두 명으로 예약할까요?" description="오후 7시, 창가 자리예요.">
        <Dialog.Footer>
          <Dialog.Close render={<ActionButton variant="neutralWeak">돌아가기</ActionButton>} />
          <Dialog.Close render={<ActionButton>예약하기</ActionButton>} />
        </Dialog.Footer>
      </Dialog.Content>
    </Dialog.Root>
  );
}
```

글꼴은 Pretendard가 함께 들어 있습니다. 다른 글꼴을 쓰려면 `--mulbit-font-family-sans`를 바꾸세요. 바탕색은 토큰으로 직접 정합니다.

```css
body {
  color: var(--mulbit-color-fg-neutral);
  background: var(--mulbit-color-bg-layer-default);
}
#root { isolation: isolate; }
```

## 들어 있는 것

| 경로 | 내용 |
| --- | --- |
| `mulbit` | React 컴포넌트, `snackbar`, `useGlass`, `useColorMode`, `ThemeScope` |
| `mulbit/styles.css` | 토큰과 모든 컴포넌트의 스타일. 줄인 `styles.min.css`와, 레이어를 쓰지 못하는 앱을 위한 `styles.unlayered.css`도 있습니다 |
| `mulbit/base.css`, `mulbit/recipes/*.css` | 필요한 것만 골라 쓸 때 |
| `mulbit/vars` | 타입이 있는 토큰: `vars.color.fg.neutral` |
| `mulbit/recipes` | 클래스 이름을 만드는 함수. React 없이 쓸 때 |
| `mulbit/glass` | 유리 엔진: `attachLens`, `useGlass` |
| `mulbit/theme` | `getThemeScript`, `useColorMode`, `ThemeScope` |
| `mulbit/tailwind.css` | Tailwind CSS 4 테마 |
| `mulbit/tokens.json` | 토큰 원본과 계산된 값 |
| `llms/*.md` | 문서 전체. AI 도구가 설치된 버전 그대로 읽을 수 있습니다 |
| `skills/mulbit` | AI 코딩 도구용 스킬 |

## 브라우저

| | 흐림, 색, 빛 | 굴절 |
| --- | --- | --- |
| Chromium 109 이상 | 지원 | 지원 |
| Safari 16.4 이상, Firefox 121 이상 | 지원 | 흐린 유리로 대신 |

자동 테스트는 Chromium에서 돌아갑니다. Safari와 Firefox의 실제 기기에서는 아직 확인하지 않았습니다.

## 라이선스

MIT. 함께 들어 있는 Pretendard는 SIL Open Font License 1.1을 따릅니다(`css/fonts/LICENSE.txt`). 구조와 API의 방식은 당근의 [SEED Design System](https://github.com/daangn/seed-design)을 참고했고, 동작은 [Base UI](https://base-ui.com)를 바탕으로 합니다. 자세한 내용은 `NOTICE`에 있습니다. Mulbit은 당근과 관련이 없습니다.
