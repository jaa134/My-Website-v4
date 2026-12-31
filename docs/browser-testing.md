# Browser tests

[Back to the README](../README.md)

Playwright serves the generated static website at `127.0.0.1:4173` for every browser project. Keep that port free. Each test has an isolated browser context. The suite inspects outgoing link destinations without visiting them.

## Run the tests

Install the project dependencies with `npm ci`. The first time you use Playwright, or after upgrading it, install the browsers. The following commands run the browser projects on the static site.

```sh
npx playwright install chromium firefox webkit
npm run check:site
```

`npm run check:site` builds the site, verifies the files and starts Playwright.
After editing only tests, rerun `npm run test:e2e` against the same build.
Linux machines may also need the browser system dependencies, which Playwright can install with `npx playwright install --with-deps`.

| Task                                | Command                                                      |
| ----------------------------------- | ------------------------------------------------------------ |
| Run just the Mission Control flow   | `npx playwright test mission-control --project=chromium`     |
| Watch the phone tests interactively | `npx playwright test --ui --project=mobile`                  |
| Check accessibility in Chromium     | `npx playwright test tests/accessibility --project=chromium` |
| Open the last HTML report           | `npx playwright show-report`                                 |

## Test the static release

Use `npm run build` followed by `npm run verify:release` to check the files without starting a browser.
For a manual check, `npm run preview` serves `.output/public/` at [127.0.0.1:4173](http://127.0.0.1:4173/).
The [preview server](../hosting/serve-release.mjs) mirrors the Hostinger error page rule.

Stop the preview before starting Playwright, or run it on a separate port with `PORT=4712 npm run preview`.

Use `npm run test:release` to focus on [static checks](../tests/release/static.spec.ts) in Chromium and WebKit.
They compare the homepage and payload with the generated files and verify HTTP 404 for missing scripts.
The full suite includes these checks.

## What is covered

- [Sharing and error pages](../tests/e2e/sharing.spec.ts) run with JavaScript disabled. They check the social preview, web manifest, favicon and home screen icon sizes, a missing URL’s 404 response and the link back to the lookout.
- [Visitor flows](../tests/e2e/) exercise chapter navigation, the compact menu, the résumé download, all four demos, Field Notes, the passport and Mission Control. Tests earn all nine patches across the different flows. One returning-visitor test starts with eight saved patches and earns the last one.
- [Refresh tests](../tests/e2e/refresh.spec.ts) check the visible section and header before and after the app loads. They also verify that the sunrise finishes at the top, a section link takes priority after scrolling away, and a URL without a hash restores the exact reading position. [Loading tests](../tests/e2e/loading.spec.ts) cover skipping the intro, slow artwork, motion preferences and browser history.
- [Layout tests](../tests/e2e/responsive.spec.ts) check the header, opening copy and website previews from small phones to ultrawide desktops. They cover the gallery's switch between one and two columns, including short landscape screens, and check that the web addresses fit on one line.
- The **View my work** link must move focus to Experience with motion on or off. Phone projects emulate touch and a mobile viewport. Keep testing on physical devices when changing gestures or mobile browser chrome.
- [Accessibility tests](../tests/accessibility/) check keyboard focus, the skip link, both dialogs and axe-core's automated WCAG A and AA rules through 2.2. Manual keyboard, screen reader and contrast checks on illustrated backgrounds are still valuable.
- [Visual tests](../tests/visual/) cover the opening lookout at two sizes, the orbit and climbing scenes, the PiClock and CWRUded artwork, and Mission Control in portrait and landscape. Screenshots freeze CSS animation, hide randomized snowfall and use the built-in illustrated spacecraft fallback. The journey interaction tests use the normal renderer.

The [fixture](../tests/fixtures/site.ts) fails a test on uncaught page errors and HTTP errors. Most flows use reduced motion so they can work directly with the page sections. Journey tests explicitly turn motion on. Clipboard checks simulate success and denial without touching your system clipboard. Synchrony plays local MP3s, and the PiClock test follows the random sequence exposed to screen readers.

## Checking touch scrolling

[Viewport tests](../tests/e2e/viewport.spec.ts) check that the stage and controls stay in place during toolbar changes, that only touch devices animate intermediate positions, and that the scene reaches the correct chapter after rotation. [Motion tests](../tests/unit/scroll-motion.test.mjs) cover uneven input, stops, reversals and large jumps at simulated frame rates.

On an iPhone, open the homepage in Safari with motion on. Swipe through the opening chapters until the toolbar hides, then scroll back until it expands. Stop abruptly and reverse direction. The controls should stay in place and the artwork should settle quickly at the page position. Repeat with the toolbar hidden to check for a difference in feel. See [Touch scrolling](maintenance.md#touch-scrolling) for the original measurements and design decision.

## Continuous integration

The [workflow](../.github/workflows/ci.yml) runs every browser project on the verified static build.
The [configuration](../playwright.config.ts) retries a failed CI test once. A persistent failure blocks publication.
Monday checks never publish.

To run the same set of browser projects locally, use `npm run test:ci` after building in the [Linux image](#review-a-visual-change).
Use `npm run test:browsers` for Chromium, mobile, Firefox and WebKit without screenshot comparisons.

Open the **playwright-report** artifact on the run page within seven days. Extract the folder and use `npx playwright show-report path/to/extracted-folder`. Open a failed test to inspect its screenshot, video and trace. A visual failure also shows the expected, actual and difference images.

## Review a visual change

Use the same Linux x86-64 Playwright image as CI so fonts and browser versions match the [reference images](../tests/visual/snapshots/). The example runs from the repository root with Docker. It keeps Linux dependencies and build output separate from local development files.

```sh
docker run --rm --platform linux/amd64 --shm-size=1g \
  -v "$PWD:/site" -v /site/node_modules -v /site/.nuxt -v /site/.output \
  -w /site mcr.microsoft.com/playwright:v1.66.1-noble \
  sh -c 'npm ci && npm run build && npm run test:visual'
```

For an intentional artwork or layout change, append ` -- --update-snapshots=changed` to the `npm run test:visual` command inside the quotes. Use `--update-snapshots=missing` for a new screenshot. Inspect the changed PNGs, repeat the comparison without the update flag and commit only the approved images. CI never updates references.

When updating Playwright, update the exact version in `package.json`, the lockfile, the workflow's image tag and digest, and this example together. Review the images again before accepting any browser rendering changes.
