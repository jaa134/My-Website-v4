#!/usr/bin/env bash
# Runs on the GitHub-hosted Linux runner. Never mirror or delete the hosting account.
set -euo pipefail
mode=${1:-check-connection}
[[ $mode == publish || $mode == check-connection ]] || exit 2
if ! [[ ${HOSTINGER_HOST:-} =~ ^[a-zA-Z0-9][a-zA-Z0-9.-]*$ &&
        ${HOSTINGER_USER:-} =~ ^[a-zA-Z0-9_][a-zA-Z0-9_-]*$ &&
        ${HOSTINGER_PORT:-} =~ ^[0-9]{1,5}$ &&
        -n ${HOSTINGER_KEY:-} && -n ${HOSTINGER_KNOWN_HOSTS:-} ]]; then
  echo "Check the five Hostinger secrets in the production environment." >&2
  exit 1
fi

work=$(mktemp -d)
trap 'rm -rf -- "$work"' EXIT
printf '%s\n' "$HOSTINGER_KEY" > "$work/key"
chmod 600 "$work/key"
printf '%s\n' "$HOSTINGER_KNOWN_HOSTS" > "$work/known_hosts"
unset HOSTINGER_KEY HOSTINGER_KNOWN_HOSTS
cat > "$work/config" <<EOF
Host portfolio
  HostName $HOSTINGER_HOST
  Port $HOSTINGER_PORT
  User $HOSTINGER_USER
  IdentityFile $work/key
  IdentitiesOnly yes
  BatchMode yes
  ConnectTimeout 15
  ServerAliveInterval 15
  StrictHostKeyChecking yes
  UserKnownHostsFile $work/known_hosts
  GlobalKnownHostsFile /dev/null
EOF
export RSYNC_RSH="ssh -F $work/config"
remote() { ssh -F "$work/config" portfolio "$@"; }

site=domains/jacob-alspaw.com
root=$site/public_html
dest=portfolio:$root/
release=.output/public
remote "set -e; command -v rsync >/dev/null; test -d $root; test -w $root; test -w $site; test ! -L $root; test ! -L $root/.htaccess"
mkdir "$work/configuration"
rsync -r --include='/.htaccess' --exclude='*' "$dest" "$work/configuration/"
node scripts/hostinger-config.mjs "$work/configuration/.htaccess" "$release/.htaccess"

# Run the same transfer in preview mode before writing anything.
sync=(rsync -rc --chmod="D755,F644" --delay-updates)
"${sync[@]}" --dry-run --stats "$release/" "$dest"
if [[ $mode == check-connection ]]; then
  echo "Hostinger connection verified. No public files changed."
  exit 0
fi

id=${GITHUB_RUN_ID:?}-${GITHUB_RUN_ATTEMPT:?}
[[ $id =~ ^[0-9]+-[0-9]+$ ]] || exit 2
backup=.portfolio-backups/$id
remote "umask 077; mkdir -p $site/.portfolio-backups && mkdir $site/$backup"
echo "Backup of replaced files: $site/$backup"
sync+=(--backup --backup-dir="../$backup")

# Restore overwritten files on failure. Never delete a subdomain or unrelated file.
rollback() {
  trap - ERR
  echo "::error::Release failed. Restoring the previous files from $backup."
  remote "cd $site && rsync -rc $backup/ public_html/" || echo "::error::Restore failed. Use the backup shown above."
  exit 1
}
trap rollback ERR
"${sync[@]}" --exclude=/index.html "$release/" "$dest"
"${sync[@]}" "$release/index.html" "$dest"
node scripts/verify-release.mjs "$release" --live
trap - ERR
