# Jacob Alspaw · From the ground up

**[Live site · jacob-alspaw.com](https://jacob-alspaw.com/)** · [Run v4 locally](#run-locally)

[![Continuous integration](https://github.com/jaa134/My-Website-v4/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/jaa134/My-Website-v4/actions/workflows/ci.yml)
[![Nuxt 4](docs/images/badges/nuxt.svg)](nuxt.config.ts)
[![Vue 3](docs/images/badges/vue.svg)](app/app.vue)
[![TypeScript](docs/images/badges/typescript.svg)](tsconfig.json)
[![Three.js](docs/images/badges/three.svg)](app/scene/spacecraft/orbiter.ts)
[![Playwright](docs/images/badges/playwright.svg)](playwright.config.ts)

I’m a certified satellite pilot and I lead frontend development for ground control software at K2 Space. Scroll from a mountain lookout into orbit, try a shift in Mission Control, then head back down to the climbing wall and the lakeside campsite.

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="docs/images/lookout.webp">
  <img src="docs/images/journey.webp" alt="The v4 opening moves from a mountain lookout to a satellite in orbit, then back to a climber above the valley.">
</picture>

**v4 preview** · [12-second loop](docs/images/journey.webp) · [Still](docs/images/lookout.webp)

## Explore the site

- **Mission Control** — Open chapter 02, **On shift**, or the K2 Space entry under Experience. Use the power readings to keep a fictional satellite running during an eclipse.
- **Websites** — Open NoradTrack, CWRUded, Botcade or Staylit from the [screenshot gallery](https://jacob-alspaw.com/#websites).
- **The workbench** — Follow an orbit in NoradTrack, repeat a light pattern to silence PiClock, play a Synchrony track or find a quiet building in CWRUded.
- **Field Notes and Adventure Passport** — Browse six photos and spin the globe to collect stamps. The shield in the header shows progress toward nine trail patches, saved in the browser.

To share a demo, open Mission Control or choose a project and copy the address from your browser. The same works for a destination on the globe. Try `/#mission-control`, `/#projects/piclock` or `/#passport/south-africa`. The links open the selected experience without sharing personal progress.

![Illustrated scenes from the portfolio showing a satellite above Earth, a climber and a tent beside a lake](docs/images/scenes.webp)

## Run locally

Use Node.js **22.22.0** from [`.nvmrc`](.nvmrc) and npm. If you use nvm, run `nvm install` in the project folder before installing dependencies. The assets and simulation data ship with the site, so you won’t need API keys or accounts.

```sh
git clone https://github.com/jaa134/My-Website-v4.git
cd My-Website-v4
npm ci
npm run dev
```

Open the local URL printed by Nuxt. The motion control in the footer lets you skip the scroll animation. Mission Control remains accessible through Experience.

## Check a change

Run `npm run check` to lint, check formatting and types, run unit tests and build the site. [GitHub Actions](.github/workflows/ci.yml) tests both the Nuxt server and the static files that go to Hostinger in real browsers.

| Command                | What it does                                                                                |
| ---------------------- | ------------------------------------------------------------------------------------------- |
| `npm run lint`         | Checks Vue, TypeScript and JavaScript with ESLint.                                          |
| `npm run format:check` | Checks formatting without changing files.                                                   |
| `npm run typecheck`    | Checks TypeScript and Vue templates.                                                        |
| `npm test`             | Runs the [unit tests](tests/unit/) for demos, motion, saved progress, content and releases. |
| `npm run build`        | Builds the server-rendered site in `.output/`.                                              |

Keep related declarations together. Leave a blank line when the purpose changes, such as between reactive state and timer handles, or between interactions in a browser test.

Run `npm run lint:fix` to add spacing after imports, around function declarations and between Vue blocks. Then run `npm run format` and review the diff before committing. The [Prettier configuration](prettier.config.mjs) uses a 120-column print width, one attribute per line and indented Vue scripts and styles.

## Browser tests

After `npm run check`, install Chromium with `npx playwright install chromium` and run `npm run test:e2e`. Playwright starts the production build for you.

| Coverage                                     | What Playwright checks                                                                                                                      |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| [Visitor flows](tests/e2e/)                  | Navigation, website previews, shared links, demos, Mission Control and all nine patches. Layout checks span phones through desktop screens. |
| [Accessibility](tests/accessibility/)        | Keyboard focus, the skip link, both dialogs and automated WCAG A and AA checks with axe-core.                                               |
| [Visual regression](tests/visual/snapshots/) | Eight Linux screenshots cover the opening scenes, PiClock, CWRUded and Mission Control in portrait and landscape.                           |

Pull requests and pushes to feature branches run desktop and mobile Chromium plus the visual comparisons. Pushes to `main`, Monday runs and manual runs also check desktop Firefox and mobile WebKit. See the [browser testing guide](docs/browser-testing.md) to run individual tests, inspect reports or update screenshots.

To test the static release locally, install both browsers with `npx playwright install chromium webkit`, then run `npm run generate` followed by `npm run test:release`. The [release checks](playwright.release.config.ts) exercise the files in `.output/public/` before GitHub saves them for deployment.

## Deploy

GitHub Actions tests `main` and publishes the verified static files to the [production branch](https://github.com/jaa134/My-Website-v4/tree/production). Hostinger follows that branch through its Git integration. CI then checks the live site. See the [deployment guide](docs/hostinger.md) for connection settings, release controls and rollback steps.

### Other hosts

Run `npm ci` first. Choose one build for your host. Both commands write to `.output/`, so deploy the result of the command you just ran.

| Host                | Build command      | What to publish                                                                                     |
| ------------------- | ------------------ | --------------------------------------------------------------------------------------------------- |
| Static file hosting | `npm run generate` | Serve the contents of `.output/public/` at the domain root, including `_nuxt/` and `_payload.json`. |
| Node.js server      | `npm run build`    | Copy the entire `.output/` directory and start `node .output/server/index.mjs` from its parent.     |

On a static host, set the error document to `404.html` and return HTTP 404 for missing paths. The Node.js build handles this automatically.

Use `npm run preview` after a server build to test it locally. The site references assets from the domain root. A host serving under a subdirectory needs those paths adjusted.

## Project structure

```text
app/
├── app.vue          Page composition and shared motion preference
├── assets/styles/   Global styles and chapter layouts
├── components/      Layout, sections, scenery, projects, Mission Control and shared UI
├── composables/     Progress, mission logic, motion and clipboard controls
├── data/            Portfolio content and local datasets
└── scene/           Scroll animation, Three.js satellite and globe pins
docs/                Guides and README artwork
public/              Illustrations, fonts, photos, audio and résumé
scripts/             Orbit data generator and release tools
tests/               Unit tests, browser tests, fixtures and reference screenshots
```

[Lookout.vue](app/components/sections/Lookout.vue) connects the opening chapters to [the scroll animation](app/scene/journey/journey.ts). On touch screens, the [scene animation](app/scene/journey/velocityMotion.ts) uses swipe speed to fill gaps between native scroll updates. The [touch scrolling notes](docs/maintenance.md#touch-scrolling) explain the Safari behavior and the approaches tested on an iPhone. Lenis smooths desktop scrolling, and GSAP animates the chapter captions. The opening and Mission Control share [one Three.js satellite](app/scene/spacecraft/orbiter.ts). The passport globe uses D3 and Canvas.

## Edit the portfolio

| To edit                               | Start here                                                                                                                                  |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Current role, experience and bio      | [Career](app/data/career.ts) and [profile and links](app/data/profile.ts)                                                                   |
| Featured websites                     | [Names, descriptions and links](app/data/websites.ts) and [screenshots](public/websites)                                                    |
| Projects and photo captions           | [Projects](app/data/projects.ts) and [Field Notes](app/data/journal.ts)                                                                     |
| Résumé                                | [PDF](public/documents/Alspaw-Jacob-Resume.pdf)                                                                                             |
| Opening chapters and layout           | [Lookout](app/components/sections/Lookout.vue), [scroll animation](app/scene/journey/journey.ts) and [styles](app/assets/styles/flight.css) |
| Satellite model and power simulation  | [Three.js model](app/scene/spacecraft/orbiter.ts) and [mission logic](app/composables/useMission.ts)                                        |
| Destinations, photos and achievements | [Trip data](app/data/trips.ts), [photos](public/photos) and [trail patches](app/data/patches.ts)                                            |
| Shared styles and controls            | [Stylesheets](app/assets/styles/) and [Vue composables](app/composables/)                                                                   |

The [maintenance guide](docs/maintenance.md) covers artwork, accessibility checks, project controls, local progress and how to regenerate the orbit data.
