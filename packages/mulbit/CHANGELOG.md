# Changelog

## 0.5.1

- Combobox: Safari에서 한글을 이어 적으면 첫 번째 보기의 강조가 사라져 Enter로 고를 수 없던 문제를 고쳤습니다.
- Combobox, Select, Menu: 맥의 Safari에서 목록 아래에 가로 스크롤바가 나타날 수 있던 것을 막았습니다.

## 0.5.0

- Combobox가 생겼습니다. 글자를 적어 긴 목록을 좁혀 가며 고릅니다. 한글은 음절을 다 적기 전에도, 초성으로도 찾습니다. 여러 개를 골라 칩으로 담을 수 있고, 서버에서 찾는 목록에도 씁니다.
- Date Field와 Calendar가 생겼습니다. 날짜 하나나 기간을 고릅니다. 연도와 월은 돌려서 고르고, 손가락으로 밀어 달을 넘깁니다. 값은 `"2026-05-14"` 모양의 글자라 시간대 때문에 하루가 밀리지 않습니다.
- Menu와 Select의 목록 모서리가 40px에서 31px이 되었습니다. 강조된 줄의 둥근 끝과 중심이 같아 사이가 고릅니다.
- `Labels`에 `locale`과 달력에 쓰는 말이 더해졌습니다. `Labels`를 처음부터 끝까지 직접 적었다면 새로 생긴 것을 채워주세요.

## 0.4.1

- Accordion의 `glass`가 `thick` 유리가 되었습니다. 펼친 글과 작은 설명이 어떤 사진 위에서도 4.5:1을 넘습니다.
- 유리 뒤의 폼에 이름이 `children`인 입력이 있으면 유리가 뒤를 살피다가 오류를 내던 문제를 고쳤습니다.

## 0.4.0

- Safari와 iPhone의 모든 브라우저: Switch, Slider, Segmented Control, `pill` Tabs, Top Navigation, Bottom Navigation의 물방울이 아래의 글자와 트랙을 휘게 합니다. 크롬처럼 가장자리에서 접히고 색이 갈라집니다. Chromium에서 보이는 모습은 그대로이고, 이 스크립트는 Safari만 받습니다.
- `attachLens`에 `copy`를 더했습니다. 뒤에 무엇이 있는지 정해진 유리를 Safari에서도 휘게 합니다.

## 0.3.0

- 패키지 이름이 `mulbit`에서 `@mulbit/react`로 바뀌었습니다. 이전 이름으로는 더 올리지 않습니다.
- Top Navigation: `TopNavigation.Tabs`와 `TopNavigation.Tab`이 생겼습니다. 넓은 화면의 위쪽에 앱이나 사이트의 갈래를 두는 유리 탭입니다. 고른 표시가 물방울이 되어 다음 탭으로 흘러가고, 집어서 끌 수도 있습니다.
- AI 코딩 도구용 스킬을 `npx skills add kwn00/mulbit`으로 설치합니다. 패키지에 들어 있는 스킬은 `npx skills sync`로 이어 둘 수 있습니다.
- `pill` Tabs: 자리가 모자라 스크롤되는 줄에서 키보드로 옮겨 간 탭이 보이는 자리로 옵니다. 물방울은 줄 밖으로 나가지 않습니다.
- Tabs, Segmented Control, Bottom Navigation: 물방울이 움직이는 동안 막힌 항목이 진해지지 않습니다. 고대비 모드에서 스크립트가 오기 전에도 고른 항목이 읽힙니다.

## 0.2.0

유리를 처음부터 다시 만들었습니다. 0.1.0에서 올린다면 호환되지 않는 변경을 먼저 읽으세요.

### 유리

- 테두리가 안쪽 풍경을 접어 뒤집어 비춥니다. 테두리의 빛도 굴절과 함께 그립니다.
- 흰색을 덮는 대신 뒤의 밝기에 따라 밝히거나 어둡게 합니다. 뒤의 색이 훨씬 또렷하게 남습니다.
- 작은 유리가 뒤의 밝기를 보고 스스로 어두워지거나 밝아집니다. 글자 위에서는 그림자가 짙어집니다.
- 유리가 클수록 두꺼워집니다. 더 흐리고, 더 많이 휘고, 그림자가 깊어집니다.
- 누른 자리에서 빛이 번지고, 유리가 부풀어 손가락을 따라 늘어납니다. 옆에 있는 유리도 그 빛을 받습니다.
- 나타날 때 서서히 비치는 대신 굴절이 0에서부터 자랍니다.
- 사용자가 유리의 진하기를 고를 수 있습니다. `useGlassTinting`, `getGlassTintingScript`, `data-mulbit-glass`, `--mulbit-glass-tinting`.
- 큰 유리의 모서리가 옆면으로 부드럽게 이어집니다. 직접 만든 상자에는 `corners`와 `concentric`을 씁니다.
- 창이 뒤로 물러나면 유리도 그림자와 빛을 거둡니다.
- 유리가 하는 일이 많아져 스크립트가 커졌습니다. 버튼 하나만 쓸 때 처음 받는 양은 약 7KB에서 12KB가 됩니다(gzip). 뒤를 살피고 손길에 답하는 부분은 첫 화면 뒤에 따로 받습니다.

### 새 컴포넌트

- Glass Group: 가까이 있으면 이어지고 떨어지면 갈라지는 유리
- Toolbar: 여러 유리 묶음을 한 줄에 놓는 도구 모음. `Toolbar`, `ToolbarButton`, `ToolbarSpacer`
- Sidebar: 옆에 있는 색이 번지는 사이드바. 좁은 화면에서는 밀어서 닫는 서랍이 됩니다. 고른 항목의 물방울이 다음 항목으로 옮겨 가고, 집어서 끌 수도 있습니다
- Scroll Edge: 바 아래로 지나가는 내용을 서서히 묻습니다
- `BottomNavigation.Search`: 둥근 버튼이 검색창으로 펼쳐집니다

### 달라진 동작

- Switch, Slider, Segmented Control, `pill` Tabs, Bottom Navigation의 손잡이를 누르거나 옮기면 렌즈가 됩니다. Switch도 끌 수 있습니다.
- 메뉴, 셀렉트 목록, Popover, Dialog가 자기를 연 유리에서 자라나고 그리로 돌아갑니다.
- Bottom Navigation: `minimizeOnScroll`, `minimized`, `accessory`, `scroller`, `scrollEdge`를 더했습니다.
- Alert Dialog: `anchored`를 쓰면 버튼 자리에서 답을 고릅니다.
- Bottom Sheet: `snapPoints`의 중간 높이에서는 떠 있는 유리이고, 끝까지 올리면 불투명한 면이 됩니다.
- Action Button: `variant`에 `brandWeak`와 `criticalWeak`를 더했습니다. 아이콘만 있는 버튼의 아이콘이 커졌습니다.
- Glass Surface: `ambient`와 `materialize`를 더했습니다. `useGlass`에는 `adaptive`와 `materialize`가 있습니다.
- Top Navigation: `scrollEdge="hard"`는 선이 있는 고른 띠를 깝니다. 제목이 어두운 사진 위에서 밝아집니다.
- 하단 바와 상단 바는 놓인 유리가 모두 함께 어두워지고 함께 밝아집니다. 다른 유리도 둘레에 `data-mulbit-together`를 붙이면 같이 바뀝니다.
- Menu와 Select에서 고른 항목의 체크 표시가 글자 앞에 옵니다.
- `attachLens`에 `share`, `bend`, `light`, `crisp`, `materialize`를 더했습니다.
- 뒤의 밝기를 읽을 수 없는 이미지에는 `data-mulbit-ground="dark"`처럼 알려 줄 수 있습니다.
- `data-mulbit-contrast="more"`로 앱에서도 대비를 높일 수 있습니다.

### 호환되지 않는 변경

유리와 동작

- `attachLens`의 `depth`가 없어졌습니다. 휘는 정도는 `bend`, 테두리의 몫은 `share`로 정합니다. `bezel`의 기본값은 20에서 16이 되었습니다.
- 메뉴가 트리거 자리에 겹쳐 열립니다. 트리거 옆에 두려면 `sideOffset={8}`을 넘기세요. 유리로 된 트리거에서 여는 Popover도 같습니다.
- `Menu.SubContent`의 `sideOffset`은 12에서 14로, `alignOffset`은 -8에서 -10으로 바뀌었습니다.
- 투명도 줄이기와 `data-mulbit-transparency="reduced"`는 불투명한 면이 아니라 서리 낀 유리입니다. 불투명한 면은 `"none"`입니다.
- 작은 유리는 `data-mulbit-theme`이 붙은 바깥 요소가 아니라 뒤를 따릅니다. 고정하려면 속성을 컴포넌트에 직접 붙이세요.
- Popover의 `material`, 유리로 된 Card, 색이 있는 유리 Badge가 `thick`이 되었습니다.
- Bottom Navigation의 `tone` 기본값이 `neutral`에서 `brand`가 되었습니다. `trailing`은 줄의 끝에 섭니다.
- Switch는 58 × 32에서 64 × 28로, Bottom Navigation의 높이는 64에서 62로 바뀌었습니다. 다른 손잡이와 메뉴의 크기도 조금씩 다릅니다.

토큰

- 없어진 토큰: `material.lens.clear.depth`, `material.lens.thin.depth`, `material.lens.regular.depth`. 대신 `share`와 `bend`가 있습니다.
- `color.fg.on-glass`는 순검정과 순백입니다. `material.blur.*`, `material.tint.*`, `material.brightness.*`, `shadow.glass-*`의 값이 모두 바뀌었습니다. 값을 덮어썼다면 다시 맞춰 보세요.
- `material.tint.*`와 `material.brightness.*`는 굴절을 그리지 못하는 브라우저에서만 쓰입니다. Chromium에서 색유리의 색은 `color.bg.brand-solid`를 따릅니다.
- `material.shade.over-plain`, `material.dissolve.*`, `material.ambience.*`, `material.drop.*`, `easing.settle`, `corner.*`, `color.fg.on-glass-brand`, `color.bg.on-glass-selected`를 더했습니다.

마크업과 타입

- Popover, Dialog, Alert Dialog의 내용은 `mulbit-…__content` 안에 있습니다. 바로 아래 요소를 고르던 선택자는 고쳐야 합니다.
- `pill` Tabs의 유리는 `mulbit-tabs__pane`에, `snapPoints`를 쓰는 Bottom Sheet의 유리는 `mulbit-bottom-sheet__pane`에 있습니다. `className`으로 준 배경은 유리를 바꾸지 않습니다.
- `topNavigation` 레시피의 `scrollEdge` 값과 키프레임 `mulbit-scroll-edge`가 없어졌습니다.
- `Labels`에 `sidebar`가 생겼습니다. 전체를 직접 만들었다면 넣어 주세요.
- 파일을 나누어 불러온다면 Bottom Navigation과 Top Navigation에 `scroll-edge.css`가 더 필요합니다.
- IIFE나 UMD로 묶는다면 동적 `import()`를 합쳐 넣어야 합니다.

## 0.1.0

첫 공개 버전.

- 디자인 토큰: 색상(라이트·다크), 간격, 둥글기, 글자, 그림자, 모션, 유리 재질
- 유리 엔진: 배경 필터와 변위 맵으로 뒤 배경을 실제로 굴절. 지원하지 않는 브라우저에서는 흐린 유리로 표시
- 글꼴: Pretendard를 함께 담아 기본으로 사용
- 컴포넌트: 버튼, 입력, 내비게이션, 오버레이, 표시, 피드백
- 접근성: 투명도 줄이기, 대비 높이기, 모션 줄이기, 강제 색상 모드 지원
- Tailwind CSS 4 테마, React 없이 쓰는 CSS와 레시피, AI용 문서와 스킬
