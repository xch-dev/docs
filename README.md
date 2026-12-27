# xch.dev

Source for [xch.dev](https://xch.dev), the documentation for Sage and the Chia Wallet SDK. It's built with [Docusaurus](https://docusaurus.io/).

## Requirements

- Node.js 24 (see `.nvmrc`; 20 or newer works)
- pnpm, at the version pinned in `package.json`'s `packageManager` field. Running `corepack enable` picks it up automatically.

## Development

```sh
pnpm install
pnpm start
```

`pnpm start` and `pnpm build` generate the RPC and WalletConnect references from the checked-in specs. The generated pages in `docs/sage/rpc` and `docs/sage/walletconnect` are gitignored. To regenerate both references on their own, run `pnpm gen-api-docs`.

Before opening a PR, run:

```sh
pnpm format:check   # or `pnpm format` to fix
pnpm typecheck
pnpm build
```

CI runs the same checks on every pull request.

## Wallet SDK examples

Every Rust example in `docs/sdk` is compiled and run against the Wallet SDK. The SDK commit the docs are written against is the `rev` in `sdk-examples/Cargo.toml`. To check the examples (this needs a Rust toolchain):

```sh
pnpm check:sdk-examples                             # every page
pnpm check:sdk-examples docs/sdk/primitives/cat.md  # specific pages
pnpm check:sdk-examples --sdk /path/to/wallet-sdk   # against a local SDK checkout
```

Each ` ```rust ` block is compiled as its own module, so it needs its own `use` lines. Mark a block ` ```rust ignore ` to skip it, which is only meant for excerpts like struct definitions. CI doesn't run this check yet.

To update the docs for a new SDK release with Claude Code, run `/update-sdk-docs <tag>`.

## RPC reference

The RPC pages are generated from `src/openapi.json`, which comes from Sage. To update it to a Sage release (this needs git and a Rust toolchain):

```sh
pnpm sync-openapi v0.13.1   # omit the tag to use the latest release
```

To use a local Sage checkout instead, set `SAGE_DIR=/path/to/sage`.

## WalletConnect reference

The guide and method pages use the templates in `src/templates` and the generator in `src/walletconnect.ts`. To refresh `src/walletconnect-openapi.json` from `docs/generated/walletconnect-openapi.json` in Sage, run one of the following commands.

```sh
pnpm sync-walletconnect              # latest Sage tag
pnpm sync-walletconnect <tag>        # a specific release
SAGE_DIR=/path/to/sage pnpm sync-walletconnect
```

The initial preview uses the [spec from Sage PR #1134](https://github.com/xch-dev/sage/blob/e4df204b2f318fb702906fa00325af18919249bf/docs/generated/walletconnect-openapi.json). Sage v0.14.0 predates the spec. Syncing a tag without it leaves the checked-in copy intact. Once a release includes the spec, sync that tag and remove the preview notice from `src/templates/walletconnect-intro.mustache`.

## Deployment

Every push to `main` builds the site and deploys it to GitHub Pages through `.github/workflows/ci.yml`.
