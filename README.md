# Mulbit

뒤가 비치고 휘어 보이는 유리로 만든 React 디자인시스템 **Mulbit(물빛)** 의 저장소입니다. 패키지 소개와 사용법은 [`packages/mulbit/README.md`](./packages/mulbit/README.md)에, 문서는 [mulbit-kohl.vercel.app](https://mulbit-kohl.vercel.app)에 있습니다.

```
packages/mulbit   npm에 올리는 패키지 (토큰, 레시피, 유리 엔진, 컴포넌트)
docs              문서 사이트
```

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

```sh
cd packages/mulbit       # package.json의 version, CHANGELOG.md와 문서의 changelog.mdx를 먼저 고칩니다
pnpm -w run docs:build   # 패키지에 담을 문서(llms)를 새 버전으로 만듭니다
pnpm publish             # 올리기 전에 패키지를 다시 빌드합니다
```
