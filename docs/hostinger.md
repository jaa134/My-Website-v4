# Publishing to Hostinger

[Back to the README](../README.md) · [CI runs](https://github.com/jaa134/My-Website-v4/actions/workflows/ci.yml) · [Release history](https://github.com/jaa134/My-Website-v4/commits/production/) · [Live site](https://jacob-alspaw.com/)

The portfolio uses two branches. Develop on `main`. Hostinger follows `production`, which contains the generated site and two public server rules. Keep the branches separate. Merging the source into `production` would publish the repository itself.

## How a release works

1. The [workflow](../.github/workflows/ci.yml) runs the code and Nuxt server checks, generates the static site once and verifies the release files. Desktop Chromium and mobile WebKit then [test the generated files](browser-testing.md#test-the-static-release). Only a passing main build can upload that directory for deployment. GitHub keeps the archive for seven days.
2. The publish job downloads that same archive. [The publisher](../scripts/publish-production.sh) rejects stale builds, hidden files and symbolic links. It adds the 404 and manifest rules and appends the verified site to the existing `production` history with the source commit ID. An identical tree needs no new commit.
3. Hostinger pulls the selected branch through its GitHub integration. GitHub Actions uses its job token to update this repository. It needs no Hostinger SSH key, IP address or port.
4. [The live check](../scripts/verify-release.mjs) allows about three minutes for Hostinger to catch up. It checks the Nuxt build ID, web manifest and its content type, JavaScript, résumé, sharing image and illustrated 404. If verification fails, the workflow reports the failure and leaves the release history intact.

## Connect the website

Use [Hostinger’s Git integration](https://www.hostinger.com/support/1583302-how-to-deploy-a-git-repository-in-hostinger/) for the existing HTML website. Keep a backup of the website files before the initial connection. The branch history covers the portfolio files only. Use a dedicated target. Back up unrelated directories and host-managed rules separately because Hostinger can replace files in the target directory. If the dashboard requires an empty directory or warns about deleting files, stop and review the target before proceeding.

In [hPanel](https://hpanel.hostinger.com/websites), manage **jacob-alspaw.com** and open **Advanced → Git**. Connect GitHub, grant access to this repository, and use these settings.

| Setting              | Value                              |
| -------------------- | ---------------------------------- |
| Repository           | `jaa134/My-Website-v4`             |
| Branch               | `production`                       |
| Source directory     | `./`                               |
| Website root         | `public_html` for jacob-alspaw.com |
| Automatic deployment | On                                 |

Select **Deploy** and check the commit in **All deployments**. Each release generates `.htaccess` to serve the illustrated 404 page and [set the MIME type](https://www.hostinger.com/support/1583371-how-to-add-file-extension-to-mime-types-at-hostinger/) for `.webmanifest` files to `application/manifest+json`. Never copy private server configuration into this public repository.

## Release controls

- Pushes to `main` publish after checks pass when the repository variable `HOSTINGER_AUTO_DEPLOY` is `true`. Setting it to `false` pauses updates from those pushes. Hostinger still watches `production`.
- **Actions → CI → Run workflow** on `main` offers `checks-only` and `publish`. An explicit publish works even when automatic publication is paused.
- Pull requests, feature branches and scheduled checks never publish. Pushes to `production` skip CI. Only the publish job has write permission. Keep the GitHub `production` environment restricted to `main`.

## Verification and recovery

If the publish step succeeds but the live check fails, compare the latest [production commit](https://github.com/jaa134/My-Website-v4/commits/production/) with Hostinger’s deployment history. Check the branch, automatic deployment setting and directory before using **Redeploy**. If they match, check caching and the 404 rule. To repeat verification locally from the main checkout without publishing, run the following in Bash.

```bash
git fetch origin production
release=$(mktemp -d)
git archive origin/production | tar -x -C "$release"
node scripts/verify-release.mjs "$release" --live
```

For a routine rollback, revert the source change on `main` and let CI test and publish the fix. To restore the preceding generated files urgently, pause automatic publication from `main`, wait for active releases to finish and use a separate checkout of `production`. Review the last two commits, revert the latest release with `git revert --no-edit HEAD` and push normally. Confirm the result in hPanel and repeat the live check. Fix `main` before resuming automatic publication. Never force-push a release.
