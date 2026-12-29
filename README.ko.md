# Mulbit

[English](./README.md) | 한국어

뒤가 비치고 휘어 보이는 유리로 만든 React 디자인시스템 **Mulbit(물빛)** 의 저장소입니다. 패키지 소개와 사용법은 [`packages/mulbit/README.ko.md`](./packages/mulbit/README.ko.md)에, 문서는 [mulbit-kohl.vercel.app](https://mulbit-kohl.vercel.app)에 있습니다.

```
packages/mulbit   npm에 올리는 패키지 (토큰, 레시피, 유리 엔진, 컴포넌트)
skills/mulbit     AI 코딩 도구용 스킬. 패키지를 빌드할 때 그 안에도 복사됩니다
docs              문서 사이트
```

## AI 코딩 도구용 스킬

```sh
npx skills add kwn00/mulbit
```

쓰고 있는 도구에 Mulbit의 규칙과 컴포넌트를 고르는 방법을 넣어 줍니다. 자세한 방법은 [Working with AI](https://mulbit-kohl.vercel.app/#ai)에 있습니다.

## 개발

Node.js 22.18 이상과 pnpm 10이 필요합니다.

```sh
pnpm install
pnpm dev           # 문서 사이트를 띄웁니다. 패키지의 소스를 바로 씁니다
pnpm generate      # 토큰이나 레시피를 고친 뒤 CSS와 타입을 다시 만듭니다
pnpm check         # 빌드, 타입, 테스트, 패키지 검사
pnpm test:browser  # 실제 브라우저에서 모든 장면을 검사합니다
pnpm docs:build    # docs/dist에 정적 사이트를 만듭니다
```

구조와 규칙은 [`AGENTS.md`](./AGENTS.md)에 있습니다.

## 배포

1. `packages/mulbit/package.json`의 `version`을 올리고, `packages/mulbit/CHANGELOG.md`와 문서의 `changelog.mdx`에 바뀐 것을 적습니다.
2. `main`에 올립니다. 문서 사이트는 바로 바뀝니다.
3. [`release.yml`](./.github/workflows/release.yml)이 모든 검사를 다시 하고 패키지를 만든 뒤 승인을 기다립니다. GitHub의 Actions에서 Release를 열어 **Review deployments**를 누르고 승인하면 npm에 올라가고, 버전 태그와 릴리스가 생깁니다.

승인하기 전에 `main`에 다시 올리면 기다리던 것은 취소되고, 새 코드로 처음부터 다시 합니다. 승인은 30일 동안 기다립니다.

npm의 Trusted Publisher에는 이렇게 등록합니다.

| 항목 | 값 |
| --- | --- |
| Organization or user | `kwn00` |
| Repository | `mulbit` |
| Workflow filename | `release.yml` |
| Environment name | `npm` (선택 항목이지만 꼭 적습니다. 비우면 승인을 거치지 않은 배포도 받습니다) |
| Allowed actions | `npm publish` |

- 등록하고 2일 안에 첫 배포가 성공해야 합니다. 지나면 지우고 다시 등록하므로, 새 버전을 올리기 직전에 등록합니다.
- 값은 고칠 수 없습니다. `release.yml`의 이름을 바꾸면 지우고 다시 등록합니다.
