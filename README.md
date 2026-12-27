# Mulbit

뒤가 비치고 휘어 보이는 유리로 만든 React 디자인시스템 **Mulbit(물빛)** 의 저장소입니다. 패키지 소개와 사용법은 [`packages/mulbit/README.md`](./packages/mulbit/README.md)에, 문서는 [mulbit-kohl.vercel.app](https://mulbit-kohl.vercel.app)에 있습니다.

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

```sh
cd packages/mulbit       # package.json의 version, CHANGELOG.md와 문서의 changelog.mdx를 먼저 고칩니다
pnpm -w run docs:build   # 패키지에 담을 문서(llms)를 새 버전으로 만듭니다
pnpm publish             # 올리기 전에 패키지를 다시 빌드합니다

# 같은 버전을 @mulbit/react로도 올립니다. 이름과 안내문만 다르고 코드는 같습니다
npm pack mulbit@<버전> --pack-destination ../../release
node scripts/scoped.ts ../../release/mulbit-<버전>.tgz ../../release
npm publish ../../release/mulbit-react-<버전>.tgz --access public
```
