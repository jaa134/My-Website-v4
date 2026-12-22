# Publishing to Hostinger

[Back to the README](../README.md) · [CI runs](https://github.com/jaa134/My-Website-v4/actions/workflows/ci.yml) · [Release history](https://github.com/jaa134/My-Website-v4/commits/production/) · [Live site](https://jacob-alspaw.com/)

The portfolio uses two branches. Develop on `main`. Hostinger follows `production`, which contains the generated site and two public server rules. Keep the branches separate. Merging the source into `production` would publish the repository itself.

## How a release works

1. The [workflow](../.github/workflows/ci.yml) builds the site once, verifies the files and runs [all browser projects](browser-testing.md#test-the-static-release) against that build. GitHub keeps the tested main archive for seven days.
2. The [publisher](../hosting/publish-production.sh) downloads the archive and rejects stale builds, hidden files and symbolic links. It adds the 404 and manifest rules, then commits the files to `production` with the source commit ID. It skips identical trees.
3. Hostinger pulls `production` through its Git integration. GitHub Actions uses its job token and needs no Hostinger SSH key, IP address or port.
4. [Live verification](ci.md#strict-live-verification) checks the release marker, homepage, script, manifest, MIME types, résumé, sharing image and illustrated 404.

## Connect the website

Use [Hostinger’s Git integration](https://www.hostinger.com/support/1583302-how-to-deploy-a-git-repository-in-hostinger/) for the existing HTML website.
Back up the site before connecting it. The branch history covers the portfolio files only.

**Use a dedicated target.** Hostinger can replace files in the target directory.
Back up unrelated directories and host-managed rules separately. Check that a release cannot overwrite any subdomain.
If the dashboard requires an empty directory or warns about deleting files, review the target before proceeding.

In [hPanel](https://hpanel.hostinger.com/websites), manage **jacob-alspaw.com** and open **Advanced → Git**. Connect GitHub, grant access to this repository, and use these settings.

| Setting              | Value                              |
| -------------------- | ---------------------------------- |
| Repository           | `jaa134/My-Website-v4`             |
| Branch               | `production`                       |
| Source directory     | `./`                               |
| Website root         | `public_html` for jacob-alspaw.com |
| Automatic deployment | On                                 |

Select **Deploy** and check the commit in **All deployments**.

Each release generates `.htaccess` to serve the illustrated 404 page and [set the MIME type](https://www.hostinger.com/support/1583371-how-to-add-file-extension-to-mime-types-at-hostinger/) for `.webmanifest` files to `application/manifest+json`. Never copy private server configuration into this public repository.

## Release controls

- Every push to `main` automatically publishes the tested site to `production` when both checks pass. Hostinger follows `production`.
- [Run the workflow manually](ci.md#run-a-workflow-manually) on `main` with `checks-only`, `publish` and `verify-only`.
- Pull requests, feature branches and scheduled checks never publish. Pushes to `production` skip CI.
- Only the publish job has write permission. Keep the GitHub `production` environment restricted to `main`.

## Verification and recovery

1. Compare the [production commit](https://github.com/jaa134/My-Website-v4/commits/production/) in the job log with **All deployments** in hPanel.
2. Check the branch, website root, automatic deployment and caches. Use **Redeploy** if Hostinger needs to pull the same release again.
3. Check the 404 page and manifest type if those requests fail.
4. Run `npm run verify:live` or [choose `verify-only` on `main`](ci.md#run-a-workflow-manually) to repeat the live checks without publishing.

### Roll back a release

For a routine rollback, revert the source change on `main`. CI will test and publish the result.

If you need to restore the preceding generated files immediately, follow these steps.

1. Pause pushes to `main` and manual publications. Wait for active releases to finish.
2. In a separate checkout of `production`, review the last two commits. The branch history covers generated files only.
3. Revert the latest release with `git revert --no-edit HEAD` and push normally. Never force-push a release.
4. Confirm the deployment in hPanel and repeat the live check.
5. Fix the source on `main` before publishing other changes so the next release preserves the rollback.
