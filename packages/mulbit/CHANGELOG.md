# Changelog

## 0.7.2

앱에 써 보며 나온 급한 문제 다섯 가지를 고쳤습니다. 사용법은 그대로입니다.

### 달라지는 동작

- Dialog, Bottom Sheet, Popover, 좁은 화면의 Sidebar: 안에서 달력이나 목록, 팝오버를 펼쳐 둔 채 바깥을 누르면 펼친 것만 닫힙니다. 한 번 더 눌러야 창이 닫힙니다.
- Quantity Picker: 손가락과 펜으로는 버튼에서 뗄 때 값이 바뀝니다. 0.4초 넘게 누르고 있으면 이어서 바뀌고, `onValueCommitted`는 그동안의 변화를 끝에 한 번만 알립니다. 마우스와 키보드는 그대로입니다.

### 고친 것

- Menu: 마우스로 메뉴를 연 다음 항목을 누르면 두 번 실행되던 것을 고쳤습니다. `Menu.CheckboxItem`은 켜졌다가 바로 꺼졌고, 새 탭으로 여는 `Menu.LinkItem`은 탭을 둘 열었습니다.
- Dialog, Bottom Sheet, Popover, Sidebar: 안에서 펼친 Date Field, Combobox, Popover를 닫으려고 바깥을 누르면 창까지 닫혀 적던 글이 사라지던 것을 고쳤습니다.
- Quantity Picker: 페이지를 넘기려던 손가락이 버튼에 닿아도 값이 바뀌지 않습니다. 누른 채 버튼 밖으로 미끄러져도 `onValueCommitted`가 옵니다.
- 사진 위에 `::after`나 `::before`로 그린 막을 유리와 Top Navigation의 제목이 다시 알아봅니다. 사진에 `pointer-events: none`이 있으면 0.7.1에서 막을 놓쳐, 어두운 화면에 어두운 제목이 놓였습니다.
- Top Navigation: 키보드로 버튼이나 링크를 눌러 `scroll-margin-top`을 준 제목으로 가면 그만큼 더 아래에 멈추던 것을 고쳤습니다. 0.7.1에서 생긴 문제입니다.

## 0.7.1

0.7.0을 앱에 써 보며 나온 문제들을 고쳤습니다. 사용법은 그대로입니다.

### 달라지는 동작

- Top Navigation: 페이지에 `scroll-padding-top`을 직접 적어 두었다면 지우세요. 키보드로 거슬러 올라갈 때 초점을 받은 요소는 이제 상단 바 아래에서 스스로 멈춥니다. 그 줄이 남아 있으면 바 안의 버튼으로 초점이 가거나 바 안의 입력 칸에 글자를 쓸 때마다 페이지가 움직입니다. 제목으로 가는 링크를 위해 적은 것이라면 제목에 `scroll-margin-top`을 주세요.
- Slider: 손잡이를 잡고 있는 동안 화면에 닿은 다른 손가락을 무시합니다. 두 손가락으로 구간을 벌릴 수는 없습니다.
- 유리의 `data-calm`은 뒤가 1.5초 동안 고르게 유지되어야 돌아옵니다. 사라질 때는 전처럼 바로 사라집니다.
- 유리의 `data-coloured`가 사진의 색도 셉니다. 읽을 수 없는 그림은 색이 진한 것으로 봅니다.

### 고친 것: 컴포넌트

- Slider: 구간의 두 손잡이가 가까울 때, 마지막에 어느 쪽을 썼든 짚은 쪽 손잡이가 움직입니다. 0.7.0에서는 아래 손잡이를 한 번 쓰고 나면 위 손잡이를 잡아도 둘이 함께 밀렸고, 마우스로 누르기만 해도 값이 바뀔 수 있었습니다. 두 손잡이가 한자리에 있으면 미는 쪽의 손잡이만 움직입니다.
- Slider: 다른 손가락이 화면에 닿았다 떨어져도 밀기가 끊기지 않고, 화면에 보이는 값과 `onValueCommitted`로 받는 값이 늘 같습니다.
- Toolbar: 묶음 안의 버튼에서 메뉴나 팝오버를 열어도 묶음의 끝이 흐려지거나 배지가 잘리지 않고, 아이콘의 너비도 그대로입니다. 묶음 안에 숨은 요소가 있을 때도 같습니다.
- Button Group: 아이콘 하나짜리 묶음이 메뉴를 여는 동안에도 둥근 모양을 지킵니다.
- Bottom Navigation: 독이 작아져 있거나 작아지고 펼쳐지는 동안 화면이 바뀌어도 고른 항목의 렌즈가 글 위로 날아가지 않습니다.
- Bottom Navigation: 작아진 독 옆의 버튼에서 메뉴를 열어도 `accessory`의 너비가 줄지 않습니다.
- Bottom Navigation: 어두운 사진이 섞인 목록을 내리는 동안 고른 항목의 색이 켜졌다 꺼지지 않습니다.
- Quantity Picker: 시, 분, 초처럼 셋을 한 줄에 놓아도 너비가 360px인 휴대폰 화면을 넘지 않습니다. 자리가 모자라면 셋이 고르게 줄어들고, 적힌 숫자는 잘리지 않습니다. 더 좁은 화면까지 맞추거나 `large`에 두 자리 수를 넣는다면 `small`을 쓰세요.
- `pill` Tabs, Top Navigation, Segmented Control: 화면에 나타날 때 고른 칸이 잠깐 다른 색으로 보이던 것을 고쳤습니다.
- Sidebar: 어두운 테마에서 고른 항목의 이름이 가장 나쁜 배경에서도 3.5:1로 읽힙니다. `color.bg.on-glass-selected`의 어두운 값이 아주 조금 옅어졌습니다.

### 고친 것: 유리가 뒤를 보는 법

- 유리가 뒤의 배경을 CSS가 그리는 순서대로 봅니다. `will-change`, `contain`, `mask`, `mix-blend-mode`, `position: sticky` 안에 `z-index`가 있어도 어두운 배경을 알아보고, 카드 밑에 깔린 장식을 카드 위 유리의 배경으로 잘못 세지 않습니다.
- 높이나 폭이 0으로 접힌 상자, 닫힌 `<details>`, `clip-path`로 가린 요소를 유리의 배경으로 세지 않습니다. 흰 페이지에서 유리가 어두워지던 문제입니다.
- 카드에 올리면 나타나는 버튼처럼 `visibility`나 `clip-path`로 숨겨 둔 유리가 나타나는 순간부터 뒤에 맞는 모습입니다. 어두운 사진 위에서 밝은 유리에 검은 글자로 남던 것을 고쳤습니다. 어두운 막과 함께 나타나는 유리는 처음 한 번만 나타난 뒤에 맞춥니다.
- `overflow: clip`, `contain: paint`, `clip-path`, `content-visibility`로 자른 상자 안의 목록을 빠르게 넘겨도, 새로 들어오는 유리가 첫 프레임부터 굴절과 테마를 갖추고 보입니다.
- 스크롤하다가 `position: sticky`인 배경 위로 올라온 유리가 곧바로 밝기를 맞춥니다.
- 페이지를 전체 화면으로 띄워도 `body` 배경 위의 유리가 밝기를 그대로 맞춥니다.
- `document.startViewTransition()`으로 테마를 바꿀 때 Scroll Edge 위의 제목이 전환이 끝날 때까지 이전 색으로 남지 않습니다.
- `data-mulbit-ground`를 단 배경, 캔버스, 글자가 놓인 사진 위에서 Sidebar 둘레의 빛이 형광색으로 번지지 않습니다. 밝기는 알려 준 대로, 색은 그 요소의 CSS 배경에서 봅니다.
- `data-mulbit-ground`를 단 배경은 형제가 아무리 많아도 찾습니다.
- 유리 버튼이나 링크 위로 포인터를 옮길 때마다, 또는 `aria-current` 같은 표시가 줄을 옮겨 다닐 때마다 화면의 모든 유리가 뒤를 다시 재지 않습니다. 뒤에 있던 것의 색이나 자리가 달라진 유리만 다시 봅니다.
- 유리 뒤에서 무언가 계속 움직일 때, 유리가 뒤를 한 번 재고 나면 다음에 잴 때까지 다시 잠깐씩 쉽니다. 느린 기기에서 드는 시간이 3분의 1쯤 줄었습니다.

### 문서

- npm과 GitHub의 README를 영어로 쓰고 한국어판을 따로 두었습니다.

## 0.7.0

고른 칸과 Slider, Toolbar를 휴대폰의 기본 화면에 더 가깝게 맞췄습니다.

### 달라지는 동작

- `pill` Tabs, `glass` Segmented Control, Top Navigation, Bottom Navigation, Sidebar: 고른 칸의 테두리를 없앴습니다. 밝은 유리에서는 유리보다 조금 어둡게, 어두운 유리에서는 조금 밝게만 보입니다. 고른 칸의 글자는 가장 나쁜 배경에서 대비가 4.5:1이 아니라 3.5:1까지 내려갑니다.
- Chromium에서는 막대에서 고른 칸의 안쪽을 한 번 더 흐려서 복잡한 사진 위에서도 옆과 구별됩니다. Sidebar와 옆으로 스크롤되는 `pill` Tabs에서는 흐리지 않습니다.
- Bottom Navigation: 고른 항목의 이름이 사진 위에서도 아이콘과 같은 브랜드 색입니다. 대비는 0.6.0보다 낮아집니다. 이름이 꼭 또렷해야 하면 `tone="neutral"`을 쓰세요.
- Slider: 손가락과 펜으로는 손잡이를 잡아야만 값이 바뀝니다. 막대의 다른 곳은 눌러도 값이 그대로이고, 거기서 손가락을 움직이면 화면이 스크롤됩니다. 마우스와 키보드는 전과 같습니다. 중요한 값이라면 끌기 어려운 사람도 바꿀 수 있게 버튼이나 Quantity Picker를 옆에 함께 두세요.
- Slider: 빠르게 밀다가 놓으면 손잡이가 조금 더 나아가 멈춥니다. 멈출 자리의 값은 놓는 순간 `onValueChange`와 `onValueCommitted`로 전달됩니다.
- Toolbar: 자리가 모자라면 라벨보다 아이콘 묶음이 먼저 줄어듭니다. 아이콘 버튼이 28px까지 좁아진 다음에는 Button Group이 짧아지고 버튼이 유리 안에서 옆으로 스크롤됩니다. "취소"나 "완료"처럼 두 글자인 라벨은 잘리지 않고, 긴 라벨은 그다음에 잘립니다.
- Toolbar 안의 Button Group은 버튼을 `mulbit-button-group__items` 상자에 한 번 더 감쌉니다. `[role=group] > button`처럼 바로 아래 버튼을 고르는 스타일은 `[role=group] button`으로 바꾸세요.
- 0.6.0에서 더한 `data-against` 속성과 `material.drop.mark-edge`, `color.stroke.on-glass-selected` 토큰을 뺐습니다.

### 고친 것

- Slider: 손가락으로 빠르게 밀 때 손잡이가 한참 뒤처지지 않습니다. 밀고 있는 동안 `onValueChange`가 같은 값으로 두 번씩 불리지 않습니다.
- Slider: 손잡이를 0.15초쯤 누르고 있으면 그 뒤로는 화면이나 Bottom Sheet가 함께 움직이지 않습니다. 두 번째 손가락이 닿아도 밀던 값이 그대로 확정됩니다.
- 물방울이 옮겨 가기도 전에 도착할 자리에 한 프레임 먼저 나타나던 것을 고쳤습니다.
- 옆으로 스크롤되는 `pill` Tabs의 유리가 손가락을 따라 끌려오지 않습니다.

## 0.6.0

앱 하나를 Mulbit으로 처음부터 만들며 나온 문제들을 고쳤습니다.

### 달라지는 동작

- Slider: 트랙을 손가락이나 펜으로 누르면 닿을 때가 아니라 뗄 때 값이 바뀝니다. 슬라이더 위를 지나며 화면을 스크롤해도 값이 바뀌거나 확정되지 않습니다. 마우스는 그대로입니다.
- `Card`나 `HStack`처럼 유리를 담기만 하는 것에 준 `data-mulbit-theme`은 안에 든 유리를 고정하지 않습니다. 유리는 뒤에 맞춥니다. 고정하려면 유리 컴포넌트에 직접 붙이세요.
- Bottom Navigation: 고른 항목의 이름은 뒤가 고르게 밝거나 어두울 때만 브랜드 색으로 보입니다. 사진처럼 밝기가 섞인 배경 위에서는 흰색이나 검은색이 되어, 어두운 사진 속 불빛 위에서도 4.5:1로 읽힙니다.
- `pill` Tabs, `glass` Segmented Control, Top Navigation, Bottom Navigation, Sidebar: 고른 칸의 그늘이 회색이 되었고, 사진 위에서는 대개 가는 테두리가 함께 보입니다. 밝은 카드나 어두운 사진이 뒤로 지나가도 고른 칸이 묻히지 않습니다. 흰 페이지나 어두운 페이지처럼 바탕이 단색이면 테두리가 없습니다.
- Bottom Navigation: 고정된 독은 페이지에 `scroll-padding-bottom`을 더합니다. 키보드로 내려갈 때 초점을 받은 요소가 독 아래에 가려지지 않습니다. `scroll-snap-type`으로 화면만 한 구역마다 멈추는 페이지라면 레이어 밖에 `html { scroll-padding-bottom: 0 }`을 적어 되돌리세요.
- `useGlass`로 다른 요소의 뒤에 까는 유리 층을 직접 만들었다면 `aria-hidden`과 함께 `data-mulbit-layer`를 붙이세요. 붙이지 않으면 유리만 어두워지고 그 위의 글자는 검은색으로 남아 읽기 어렵습니다.
- Button Group: 그리드나 세로로 쌓는 상자에 혼자 있으면 늘어나지 않고 버튼만큼만 넓습니다. 늘리려면 `style={{ width: "100%" }}`를 주세요.

### 유리가 뒤를 보는 법

- 화면 전체의 유리가 뒤를 다시 재는 일이 줄었습니다. 유리와 상관없는 요소가 `style`로 계속 움직여도 그 요소와 겹치는 유리만 바로 보고, 나머지는 2초에 한 번쯤만 확인합니다. `document.title`이 바뀔 때는 보지 않습니다. 캔버스나 영상도 그 위에 있는 유리만 1초마다 봅니다.
- `document.startViewTransition()`으로 화면이나 테마를 바꾼 뒤에도 유리가 새 배경에 맞춥니다.
- 안쪽 스크롤 영역이나 가로로 스크롤되는 줄에서 유리가 화면에 들어올 때 틀린 테마나 렌즈 없는 모습으로 번쩍이지 않습니다. 줄 끝에 걸친 유리가 줄 바깥을 배경으로 세지 않습니다.
- 전에는 알아채지 못하던 배경도 봅니다: `pointer-events: none`인 배경, `<picture>`, 사진 위에 겹친 막, SVG의 `<image>`와 `fill-opacity`, 네이티브 모달의 `::backdrop`, `data-*`나 `aria-*` 속성으로 바뀌는 배경.
- 잘못 읽던 배경을 바르게 읽습니다: WebGL 캔버스를 검정으로 읽던 것, `color-scheme: light dark`인 페이지를 어둡다고 보던 것, `inert`인 요소의 `data-mulbit-ground`를 따르지 않던 것, 유리 위에 덮인 막을 배경으로 세던 것.
- 유리 컴포넌트에 `aria-hidden`을 주어도 부모 요소의 테마가 바뀌지 않습니다.
- `render`에 준 요소에 인라인 `ref`가 있어도 렌더할 때마다 유리가 떼어졌다 붙지 않습니다.
- TextField, TextArea, SearchField, Combobox와 `Tabs.List`에 준 `data-mulbit-theme`이 글자에만 걸리지 않고 유리에도 걸립니다.
- 유리가 스스로 붙이는 속성에 `data-against`와 `data-coloured`(`little`, `some`, `strong`)가 생겼습니다.

### 컴포넌트

- Sidebar: 항목을 아이콘만으로 만들 수 있습니다. `--mulbit-sidebar-width`를 `64px`로 줄이면 좁은 레일이 됩니다. 항목에는 `aria-label`이 필요하고, `suffix`에 넣은 Notification Badge는 아이콘의 모서리에 놓입니다.
- Tabs, Menu 등: `render`에 준 요소에 인라인 `ref`가 있어도 고른 표시와 메뉴의 움직임이 중간에 끊기지 않고, 손으로 끌어 옮기는 중에 화면이 다시 그려져도 고른 표시를 놓치지 않습니다.
- Sidebar와 `ambient`를 켠 Glass Surface가 밝은 테마의 색 있는 페이지 위에서 형광색으로 빛나지 않습니다. 페이지의 색이 진할수록 둘레의 빛이 덜 선명해집니다.
- Top Navigation: 사이드바 옆에 있을 때 스크롤 가장자리가 사이드바의 유리 아래까지 이어집니다. 제목 없이 버튼만 있으면 스크롤하기 전까지 사진을 덮거나 어둡게 하지 않습니다.
- Bottom Navigation: CSS로 숨기면 `--mulbit-dock-space`를 남기지 않습니다.
- Bottom Sheet: 시트 안의 Slider, Segmented Control, Switch, `pill` Tabs를 옆으로 끌 때 시트가 함께 내려가지 않습니다.
- Snackbar: 알림에서 Esc를 누르면 알림만 닫히고 뒤에 열린 Dialog와 Bottom Sheet는 그대로 남습니다.
- Menu, Popover, Select, Date Field: 화면 가운데의 유리 버튼에서 열 때 좌우로 튀지 않습니다.
- Date Field: 낮은 화면에서 열어도 연도와 월, 화살표, 요일이 그대로 보이고 주만 스크롤됩니다.
- Quantity Picker, Button Group, Toolbar: 긴 글과 한 줄에 놓거나 글자를 크게 키워도 숫자가 사라지거나 버튼이 유리 밖으로 나가지 않습니다. Toolbar는 자리가 모자라면 아이콘 사이를 먼저 좁히고, 그래도 모자라면 글자 버튼의 라벨을 자릅니다.
- 화면을 `visibility: hidden`으로 숨기면 Tabs, Segmented Control, Top Navigation, Bottom Navigation, Sidebar의 고른 표시도 함께 숨습니다.

### 접근성

- 대비 높이기를 켜면 Switch와 Slider의 트랙과 손잡이에 또렷한 테두리가 생깁니다.
- 강제 색상 모드에서 Calendar와 Date Field의 고른 날짜가 포인터를 올려도 또렷하게 읽히고, 오늘은 밑줄로 표시됩니다.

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
