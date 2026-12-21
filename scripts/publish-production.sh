#!/usr/bin/env bash
# Run in the main checkout. Only the static artifact belongs on production.
set -euo pipefail

release="$PWD/.output/public"
source_commit=$(git rev-parse HEAD)
if [[ $source_commit != "${GITHUB_SHA:?Missing source commit}" ]]; then
  echo "::error::The checked out commit differs from the tested commit." >&2
  exit 1
fi
node scripts/verify-release.mjs "$release"
if [[ -n $(find "$release" -mindepth 1 \( -name '.*' -o -type l \) -print -quit) ]]; then
  echo "::error::The static artifact contains hidden files or symbolic links." >&2
  exit 1
fi

# A separate, empty index excludes tracked source and removes obsolete build assets.
work=$(mktemp -d)
trap 'rm -rf -- "$work"' EXIT
git_dir=$(git rev-parse --absolute-git-dir)
tree=$(
  export GIT_INDEX_FILE="$work/index" GIT_DIR="$git_dir" GIT_WORK_TREE="$release"
  cd "$release"
  git read-tree --empty
  git add --force --all -- .
  # Hostinger resets the directory on deployment and serves .webmanifest as plain text by default.
  rules=$(printf '%s\n' 'ErrorDocument 404 /404.html' 'AddType application/manifest+json webmanifest' | git hash-object -w --stdin)
  git update-index --add --cacheinfo 100644 "$rules" .htaccess
  git write-tree
)

# Retain release history. A normal push rejects concurrent updates to production.
git fetch --no-tags --depth=1 origin refs/heads/production
previous=$(git rev-parse FETCH_HEAD)
latest=$(git ls-remote --exit-code origin refs/heads/main | cut -f1)
if [[ $source_commit != "$latest" ]]; then
  echo "::error::A newer commit is on main. Publish its verified build instead." >&2
  exit 1
fi
if [[ $(git rev-parse "$previous^{tree}") == "$tree" ]]; then
  echo "The verified site is already on production."
  exit 0
fi

commit=$(git -c user.name='github-actions[bot]' -c user.email='41898282+github-actions[bot]@users.noreply.github.com' \
  commit-tree "$tree" -p "$previous" -m "Publish portfolio ${source_commit:0:7}" -m "Source: $source_commit")
git push origin "$commit:refs/heads/production"
echo "Published $commit to production. Previous release was $previous."
