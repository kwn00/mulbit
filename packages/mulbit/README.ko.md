# Mulbit

[English](https://github.com/kwn00/mulbit/blob/main/packages/mulbit/README.md) | 한국어

**물빛.** 뒤가 비치고 휘어 보이는 유리로 만든 React 디자인시스템입니다. 모든 컴포넌트를 [문서 사이트](https://mulbit-kohl.vercel.app)에서 만져 볼 수 있습니다.

- **가장자리에서 접힙니다.** 둥글게 깎인 테두리가 안쪽 풍경을 끌어와 뒤집어 비춥니다. WebGL이나 배경 복사 없이 브라우저의 배경 필터만 씁니다.
- **뒤를 보고 바뀝니다.** 버튼과 바는 어두운 사진 위에서 스스로 어두운 유리가 됩니다. 누르면 빛이 번지고, 손잡이는 들리면 렌즈가 됩니다.
- **어떤 배경에서도 읽힙니다.** 유리에 쓰는 기본 글자색은 뒤가 순검정이거나 순백이어도 대비 4.5:1을 넘고, 테스트가 이를 지킵니다. 사진 위에 쓰는 투명한 `clear`만은 뒤를 어둡게 해야 합니다.
- **사용자가 정합니다.** 유리의 진하기를 슬라이더로 고르게 할 수 있습니다. 투명도 줄이기, 대비 높이기, 모션 줄이기를 따릅니다.
- **필요한 것이 다 있습니다.** 토큰, 라이트와 다크 테마, 51개 컴포넌트, Tailwind CSS 4 테마, AI용 문서와 스킬.

떠 있는 유리의 굴절은 Chromium 계열 브라우저에서 보입니다. Safari와 Firefox에서는 가장자리가 빛나는 흐린 유리로 보이고, 손잡이와 탭의 물방울은 Safari에서도 아래를 휘게 합니다.

## 설치

```sh
npm install @mulbit/react
```

React 18.2 이상이 필요합니다.

```tsx
import "@mulbit/react/styles.css"; // 앱에서 한 번만
import { ActionButton, Dialog } from "@mulbit/react";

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

닫기나 검색처럼 컴포넌트가 스스로 붙이는 말은 한국어입니다. 영어는 `LabelsProvider`에 `enLabels`를 넣어 바꿉니다.

글꼴은 Pretendard가 함께 들어 있습니다. 다른 글꼴을 쓰려면 `--mulbit-font-family-sans`를 바꾸세요. 바탕색은 토큰으로 직접 정합니다.

```css
body {
  color: var(--mulbit-color-fg-neutral);
  background: var(--mulbit-color-bg-layer-default);
}
#root { isolation: isolate; }
```

이전 버전에서 올린다면 [`CHANGELOG.md`](./CHANGELOG.md)의 "달라지는 동작"과 "호환되지 않는 변경"을 먼저 읽으세요.

## AI 코딩 도구와 쓰기

스킬을 설치하면 도구가 어디에 유리를 쓰고 어떤 컴포넌트를 고를지 알고 만듭니다.

```sh
npx skills add kwn00/mulbit
```

문서도 Markdown으로 패키지에 들어 있습니다. 자세한 방법은 [Working with AI](https://mulbit-kohl.vercel.app/#ai)에 있습니다.

## 들어 있는 것

| 경로 | 내용 |
| --- | --- |
| `@mulbit/react` | React 컴포넌트, `snackbar`, `useGlass`, `useGlassTinting`, `useColorMode`, `ThemeScope` |
| `@mulbit/react/styles.css` | 토큰과 모든 컴포넌트의 스타일. 줄인 `styles.min.css`와, 레이어를 쓰지 못하는 앱을 위한 `styles.unlayered.css`도 있습니다 |
| `@mulbit/react/base.css`, `@mulbit/react/recipes/*.css` | 필요한 것만 골라 쓸 때 |
| `@mulbit/react/vars` | 타입이 있는 토큰: `vars.color.fg.neutral` |
| `@mulbit/react/recipes` | 클래스 이름을 만드는 함수. React 없이 쓸 때 |
| `@mulbit/react/glass` | 유리 엔진: `attachLens`, `useGlass`, `refreshLenses`, `corners`, `concentric` |
| `@mulbit/react/theme` | `useColorMode`, `useGlassTinting`, `ThemeScope`, `<head>`에 넣는 `getThemeScript`와 `getGlassTintingScript` |
| `@mulbit/react/tailwind.css` | Tailwind CSS 4 테마 |
| `@mulbit/react/tokens.json` | 토큰 원본과 계산된 값 |
| `llms/*.md` | 문서 전체. AI 도구가 설치된 버전 그대로 읽을 수 있습니다 |
| `skills/mulbit` | AI 코딩 도구용 스킬. `npx skills sync`로 설치합니다 |

## 브라우저

| | 흐림, 색, 빛 | 뒤가 어두우면 어두워지기 | 물방울의 굴절 | 떠 있는 유리의 굴절 |
| --- | --- | --- | --- | --- |
| Chromium 109 이상 | 지원 | 지원 | 지원 | 지원 |
| Safari 18 이상 | 지원 | 지원 | 지원 | 그려 넣은 테두리로 대신 |
| Safari 16.4 이상 | 지원 | 페이지의 테마를 따름 | 지원 | 그려 넣은 테두리로 대신 |
| Firefox 121 이상 | 지원 | 지원 | 빛과 색만 | 그려 넣은 테두리로 대신 |

코드를 올릴 때마다 Chromium에서 모든 장면을, Firefox와 Safari의 엔진인 WebKit에서 기본 동작을 자동으로 검사합니다. 물방울의 굴절은 오래된 Safari에서 아직 확인하지 못했습니다.

## 라이선스

MIT. 함께 들어 있는 Pretendard는 SIL Open Font License 1.1을 따릅니다(`css/fonts/LICENSE.txt`). 구조와 API의 방식은 당근의 [SEED Design System](https://github.com/daangn/seed-design)을 참고했고, 동작은 [Base UI](https://base-ui.com)를 바탕으로 합니다. 자세한 내용은 `NOTICE`에 있습니다. Mulbit은 당근과 관련이 없습니다.
