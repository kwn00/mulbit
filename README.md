# Mulbit

English | [한국어](./README.ko.md)

The repository of **Mulbit** (물빛, the light on water), a liquid glass design system for React. What it is and how to use it is in [`packages/mulbit/README.md`](./packages/mulbit/README.md); the docs, in Korean for now, are at [mulbit-kohl.vercel.app](https://mulbit-kohl.vercel.app).

```sh
npm install @mulbit/react
```

```
packages/mulbit   the npm package (tokens, recipes, glass engine, components)
skills/mulbit     the skill for AI coding tools, copied into the package when it is built
docs              the docs site
```

## Skill for AI coding tools

```sh
npx skills add kwn00/mulbit
```

It teaches your tool the rules of Mulbit and how to choose a component. [Working with AI](https://mulbit-kohl.vercel.app/#ai) tells more.

## Development

Node.js 22.18 or later and pnpm 10 are required.

```sh
pnpm install
pnpm dev           # starts the docs site on the source of the package
pnpm generate      # makes the CSS and the types again after a change of tokens or recipes
pnpm check         # build, types, tests, package
pnpm test:browser  # checks all scenes in a real browser
pnpm docs:build    # makes a static site in docs/dist
```

How it is built and the rules are in [`AGENTS.md`](./AGENTS.md).

## Release

1. Raise the `version` in `packages/mulbit/package.json`, and write what changed into `packages/mulbit/CHANGELOG.md` and `docs/content/updates/changelog.mdx`.
2. Push to `main`. The docs site changes at once.
3. [`release.yml`](./.github/workflows/release.yml) checks everything again, packs, and waits for an approval. Open the Release run under Actions, choose **Review deployments** and approve: the package goes to npm, and the version gets a tag and a release.

A push to `main` before the approval ends what is waiting and starts again with the new code. An approval can wait for 30 days.

The Trusted Publisher on npm has these values:

| Field | Value |
| --- | --- |
| Organization or user | `kwn00` |
| Repository | `mulbit` |
| Workflow filename | `release.yml` |
| Environment name | `npm` (npm calls it optional, but do not leave it out: without it npm also takes a release nobody has approved) |
| Allowed actions | `npm publish` |

- The first release has to succeed within 2 days, or the entry expires and has to be made again. So make it right before a new version goes out.
- The values cannot be changed. If `release.yml` gets another name, delete the entry and make a new one.
