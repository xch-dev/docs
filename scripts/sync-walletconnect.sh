#!/usr/bin/env bash
# Import the committed WalletConnect spec from a Sage release or a local checkout.
set -euo pipefail

root="$(cd "$(dirname "$0")/.." && pwd)"
path="docs/generated/walletconnect-openapi.json"
tag="${1:-}"
tmp="$(mktemp)"
trap 'rm -f "$tmp"' EXIT

if [[ -n "${SAGE_DIR:-}" ]]; then
  cp "$SAGE_DIR/$path" "$tmp"
else
  if [[ -z "$tag" ]]; then
    tag="$(git ls-remote --tags --refs --sort=-v:refname https://github.com/xch-dev/sage 'v*' \
      | sed -n '1s#.*refs/tags/##p')"
  fi
  echo "Fetching the WalletConnect reference from Sage $tag..."
  curl -fsSL "https://raw.githubusercontent.com/xch-dev/sage/refs/tags/$tag/$path" -o "$tmp"
fi

# Older releases have no spec. Never overwrite the working copy with an error page.
version="$(node -e '
  const spec = JSON.parse(require("node:fs").readFileSync(process.argv[1], "utf8"));
  if (!spec.info?.version || !spec.paths?.["/chip0002_chainId"]?.post) {
    throw new Error("Expected a Sage WalletConnect specification");
  }
  console.log(spec.info.version);
' "$tmp")"
cp "$tmp" "$root/src/walletconnect-openapi.json"
echo "Updated src/walletconnect-openapi.json to $version"
