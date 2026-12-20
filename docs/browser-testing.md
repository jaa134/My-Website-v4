# Browser tests

[Back to the README](../README.md)

Playwright tests the production build with a new browser context for each test. The test server listens on `127.0.0.1:4173` and shuts down after the run. Keep that port free. The suite checks the site locally and inspects outgoing link destinations without visiting them.

## Run the tests

Install the project dependencies with `npm ci`. The first time you use Playwright, or after upgrading it, install the browsers. The following commands run the desktop and phone checks in Chromium.

```sh
npx playwright install chromium
npm run build
npm run test:e2e
```

Rebuild after changing the app. Changes to test files take effect on the next test run. For the Firefox and WebKit projects, run `npx playwright install firefox webkit`, then `npm run test:browsers`. Linux machines may also need the browser system dependencies, which Playwright can install with `npx playwright install --with-deps`.

| Task                                | Command                                                      |
| ----------------------------------- | ------------------------------------------------------------ |
| Run just the Mission Control flow   | `npx playwright test mission-control --project=chromium`     |
| Watch the phone tests interactively | `npx playwright test --ui --project=mobile`                  |
| Check accessibility in Chromium     | `npx playwright test tests/accessibility --project=chromium` |
| Open the last HTML report           | `npx playwright show-report`                                 |

## What is covered

- [Sharing and error pages](../tests/e2e/sharing.spec.ts) run with JavaScript disabled. They check the social preview, icon sizes, a missing URL’s 404 response and the link back to the lookout.
- [Visitor flows](../tests/e2e/) exercise chapter navigation, the compact menu, the résumé download, all four demos, Field Notes, the passport and Mission Control. Tests earn all nine patches across the different flows. One returning-visitor test starts with eight saved patches and earns the last one.
- Each run checks the header and opening copy at 1920 × 1080, 1440 × 900, 1280 × 720, 768 × 1024, 390 × 844, 320 × 568 and 844 × 390. Phone projects emulate touch and a mobile viewport. Keep testing on physical devices when changing gestures or mobile browser chrome.
- [Accessibility tests](../tests/accessibility/) check keyboard focus, the skip link, both dialogs and axe-core's automated WCAG A and AA rules through 2.2. Manual keyboard, screen reader and contrast checks on illustrated backgrounds are still valuable.
- [Visual tests](../tests/visual/) cover the opening lookout at two sizes, the orbit and climbing scenes, the PiClock and CWRUded artwork, and Mission Control in portrait and landscape. Screenshots freeze CSS animation, hide randomized snowfall and use the built-in illustrated spacecraft fallback. The journey interaction tests use the normal renderer.

The [fixture](../tests/fixtures/site.ts) fails a test on uncaught page errors and HTTP errors. Most flows use reduced motion so they can work directly with the page sections. Journey tests explicitly turn motion on. Clipboard checks simulate success and denial without touching your system clipboard. Synchrony plays local MP3s, and the PiClock test follows the random sequence exposed to screen readers.

## Measuring scroll performance on a phone

Open [the scroll test](https://jacob-alspaw.com/?debug=scroll) in Safari on your phone. The recorder keeps measurements on the device and clears them on reload.

1. Choose **Original** and tap **Start recording**. Swipe through the opening scenes in both directions. Let the toolbar hide and reappear several times.
2. Tap **Stop & review** or wait 15 seconds. Tap **Copy report** and save the result before starting another run.
3. Choose **Smoothed v2** and tap **Record again**. Repeat the same swipes with the same toolbar settings.
4. Repeat with **Velocity**. Try a sudden stop and a quick reversal in each mode. Compare how closely the scene follows your finger while the toolbar moves.

**Smoothed v2** is the default on touch devices. [Velocity](https://jacob-alspaw.com/?debug=scroll&mode=velocity) estimates swipe speed between page updates and stops at the last reported position. Only the recorder offers this experiment. When a recording ends, the regular page resumes its default behavior. All three modes use native touch scrolling. The controls appear when the primary pointer is coarse and motion is on.

The table compares active scrolling within 150 ms of a visible height change with the rest of the swipe. A height change is a proxy for toolbar movement. Safari may only report the final height. Idle gaps longer than 150 ms are omitted, and rotating the phone, zooming, hiding the tab or passing the journey ends the recording.

- Compare browser callback rate and the percentage of gaps over 25 ms with scroll events and position changes per second. An event can arrive without a new position, and several events can arrive in one frame.
- Compare **Largest scroll step** with **Largest scene step**. Both use scroll pixels. The first measures the largest page movement between browser callbacks. The second measures the largest change in the position used to draw the scene. Their peaks can occur at different times.
- Check **Scene lag (p95)** alongside scene step size. At least 95% of draws were within this many scroll pixels of the page position. Smaller steps can come at the cost of a scene that trails your finger.
- Compare **Scene draws/s** with **Position changes/s**. The scene can redraw between changes in the native scroll position. A higher drawing rate alone does not establish that the display looks smoother.
- Compare the 95th percentile and peak JavaScript time spent drawing the scene. GPU work and final presentation can continue after the draw call returns. The test cannot count physical display refreshes or establish a cause on its own.

## Continuous integration

The [workflow](../.github/workflows/ci.yml) runs `npm run test:ci` for desktop and mobile Chromium and visual comparisons on pull requests and pushes to feature branches. Pushes to `main`, manual runs and the Monday 07:27 UTC schedule run `npx playwright test` across all projects. Firefox and WebKit must pass before the workflow can update the [production branch](hostinger.md). Pushes to that branch skip CI. The [configuration](../playwright.config.ts) retries a failed CI test once.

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
