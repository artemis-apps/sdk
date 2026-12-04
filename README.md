# Ismou SDK

The packages every part of [Ismou](https://github.com/ismou-workspace) is built with, published on npm under `@ismou-workspace/*`, and the platform's documentation ([`docs/`](docs/README.md)).

| Package                      | For                                                                                                    |
| ---------------------------- | ------------------------------------------------------------------------------------------------------ |
| `@ismou-workspace/contracts`    | The platform's language: accounts, permissions, entity types, protocol paths and payloads.             |
| `@ismou-workspace/app-server`   | What makes a server an app of the platform: enrollment, sign-in, the relay, providers.                 |
| `@ismou-workspace/app-react`    | What makes a web client an app of the platform: session, sign-in, entities, sharing.                   |
| `@ismou-workspace/ui`           | The design system.                                                                                     |
| `@ismou-workspace/translations` | Texts shared by the web clients, in English and French.                                                |
| `@ismou-workspace/server-kit`   | Node plumbing: SQLite, errors, validation, cookies, logs, `ismou-bundle-server`, `ismou-pack-app`. |
| `@ismou-workspace/web-kit`      | Browser plumbing: typed fetch, query client.                                                           |
| `@ismou-workspace/test-kit`     | Test helpers: servers on ephemeral ports, a cookie-jar browser.                                        |
| `@ismou-workspace/tsconfig`     | The TypeScript configurations.                                                                         |

## Develop

Node 26 and pnpm 11.

```sh
pnpm install
pnpm lint && pnpm typecheck && pnpm test
pnpm build   # each package's dist/, what npm gets
```

## Release

The packages are released together, at one version:

```sh
pnpm version:set 0.2.0
git commit -am "Release 0.2.0" && git tag v0.2.0 && git push && git push --tags
```

The tag's workflow (`.github/workflows/release.yml`) checks, builds and publishes every package with npm trusted publishing.
