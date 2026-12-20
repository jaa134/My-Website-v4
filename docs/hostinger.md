# Publishing to Hostinger

[Back to the README](../README.md) · [GitHub Actions](https://github.com/jaa134/My-Website-v4/actions/workflows/ci.yml) · [Live site](https://jacob-alspaw.com/)

The [CI workflow](../.github/workflows/ci.yml) tests the server build, generates a static site with `npm run generate` and checks the files in `.output/public/`. Main builds keep a downloadable site archive for seven days. Hostinger serves these files directly. No Node.js process runs on the host.

## First release

This setup targets the existing Hostinger Web or Cloud site under `~/domains/jacob-alspaw.com/public_html`. Keep a full Hostinger backup before switching from v3. Turn off any other deployment process that writes to this directory.

1. In [hPanel](https://hpanel.hostinger.com/websites), manage **jacob-alspaw.com** and [enable SSH Access](https://www.hostinger.com/support/1583645-how-to-enable-ssh-access-in-hostinger/). Keep the SSH details and server fingerprints visible.
2. On a trusted Mac or Linux computer with OpenSSH and [GitHub CLI](https://cli.github.com/), run `bash scripts/setup-hostinger.sh` from this repository. Enter the host, port and username from hPanel. Sign in as the repository owner when prompted.
3. [Add the public key](https://www.hostinger.com/support/5634532-how-to-generate-ssh-keys-and-add-them-to-hostinger-dashboard/) printed by the helper to SSH Access. Check the fingerprint in the terminal against the matching algorithm in hPanel before accepting the server key. Stop if they differ.
4. The helper checks the target directory, stores the connection details in GitHub, enables automatic publication and requests a release of `main`. Follow the **Hostinger** job in Actions. The setup helper removes its temporary key files on exit.

The helper creates a `production` environment restricted to the `main` branch. It sets five environment secrets, `HOSTINGER_HOST`, `HOSTINGER_PORT`, `HOSTINGER_USER`, `HOSTINGER_KEY` (a dedicated private key) and `HOSTINGER_KNOWN_HOSTS` (the verified server key). These are available only to the upload step. Keep keys out of the repository and logs. Hostinger SSH access can extend beyond this site, so review changes to the workflow and deployment scripts before merging.

## Normal releases

- Pushes to `main` publish after checks pass when the **repository variable** `HOSTINGER_AUTO_DEPLOY` equals `true`. Set it to `false` under Settings → Secrets and variables → Actions → Variables to pause future automatic releases.
- In Actions → CI → Run workflow, select `main`. Choose `checks-only` to build and test, `check-connection` to also preview an upload without changing the site, or `publish` to make a release even when automatic releases are paused.
- Pull requests, other branches and scheduled checks never publish. Only one deployment runs at a time. A job rejects a commit that has fallen behind `main` before upload.

The deploy job downloads the checked archive and uses [rsync over SSH](https://www.hostinger.com/support/how-to-use-rsync-to-sync-files-and-directories-at-hostinger/). It uploads assets before `index.html`. It leaves unrelated files and subdomains in place. It removes the known v3 fallback from `.htaccess` and sets `ErrorDocument 404 /404.html`. Conflicting rules stop publication for review.

## Connection failures

The Hostinger job allows 45 seconds per SSH connection attempt. For a timeout, refused or interrupted connection, unreachable network or temporary DNS failure, it waits 10 seconds before the second attempt and 20 seconds before the third. SSH and rsync reuse the authenticated connection during deployment. The job closes it on exit.

- **Connection failed after three attempts** means the upload never started. Check the SSH status, host and port in hPanel. If the same problem keeps happening, give Hostinger support the UTC timestamps from the job log so they can check for network restrictions.
- **Authentication failed** means the job stopped immediately. Check the username and confirm that hPanel has the public key corresponding to the deployment key.
- **Host key verification failed** means the job stopped before signing in. Verify the server fingerprint in hPanel before changing the known hosts entry.
- **Later failures** identify the stage, such as the upload preview, backup, asset upload, homepage upload or live verification. The job never retries a write.

Use `check-connection` on `main` to test access without publishing. Keep account details and keys out of logs and support messages.

## Recovery

If an upload or public check fails, the job attempts to restore the files it replaced. The checks require the exact Nuxt build on the homepage, matching résumé PDF and social JPEG, and the illustrated error document with HTTP 404. If Hostinger caching or image optimization changes these responses, check the cache and transformations before retrying.

For a routine rollback, revert the change on `main` and let CI publish a fresh build. If a connection drops during upload, inspect the job log for its backup path. Each release keeps replaced files under `~/domains/jacob-alspaw.com/.portfolio-backups/<run-id>-<attempt>/`. Restore those files into `public_html/` if needed. New files remain on disk, including hashed assets for visitors with older pages open. These backups hold only changed files. Keep a separate full backup and remove obsolete release backups when space is needed.

For key rotation, rerun the setup helper, confirm the new release succeeds, then remove the old public key in hPanel. If a server fingerprint changes, verify it in hPanel before reconnecting.
