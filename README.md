# Jacob Alspaw · From the ground up

[![Continuous integration](https://github.com/jaa134/My-Website-v4/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/jaa134/My-Website-v4/actions/workflows/ci.yml)

![Illustration of the opening scene with Jacob Alspaw’s name next to a mountain lookout at sunrise](docs/images/lookout.webp)

I’m a certified satellite pilot and I lead frontend development for ground control software at K2 Space. Scroll from a mountain lookout into orbit, try a shift in Mission Control, then head back down to the climbing wall and the lakeside campsite.

Built with **Nuxt 4, Vue 3, TypeScript and Three.js**. GSAP drives the opening scenes, and the globe uses D3 and Canvas. The artwork, fonts, audio and simulation data ship with the site. No API keys or accounts are needed to run it.

## Explore the site

- **Mission Control** — Open chapter 02, **On shift**, or the K2 Space entry under Experience. Use the power readings to keep a fictional satellite running during an eclipse.
- **The workbench** — Follow an orbit in NoradTrack, repeat a light pattern to silence PiClock, play a Synchrony track or find a quiet building in CWRUded.
- **Field Notes and Adventure Passport** — Browse six photos and spin the globe to collect stamps. The shield in the header shows progress toward nine trail patches, saved in the browser.

![Illustrated scenes from the portfolio showing a satellite above Earth, a climber and a tent beside a lake](docs/images/scenes.webp)

## Run locally

Use Node.js **22.22.0** from [`.nvmrc`](.nvmrc) and npm. If you use nvm, run `nvm install` in the project folder before installing dependencies.

```sh
git clone https://github.com/jaa134/My-Website-v4.git
cd My-Website-v4
npm ci
npm run dev
```

Open the local URL printed by Nuxt. The motion control in the footer lets you skip the scroll animation. Mission Control remains accessible through Experience.

## Check a change

Run `npm run check` to lint, check formatting and types, run unit tests and build the site. [GitHub Actions](.github/workflows/ci.yml) also tests the production build in real browsers.

| Command                | What it does                                                                    |
| ---------------------- | ------------------------------------------------------------------------------- |
| `npm run lint`         | Checks Vue, TypeScript and JavaScript with ESLint.                              |
| `npm run format:check` | Checks formatting without changing files.                                       |
| `npm run typecheck`    | Checks TypeScript and Vue templates.                                            |
| `npm test`             | Tests the eclipse simulation, globe pins, media, motion and clipboard controls. |
| `npm run build`        | Builds the server-rendered site in `.output/`.                                  |

To apply automatic fixes, run `npm run lint:fix`, then `npm run format`. Review the diff before committing. The [Prettier configuration](prettier.config.mjs) uses a 120-column print width, one attribute per line and indented Vue scripts and styles.

## Browser tests

After `npm run check`, install Chromium with `npx playwright install chromium` and run `npm run test:e2e`. Playwright checks desktop and mobile interactions, all nine achievements, keyboard navigation and accessibility.

Pushes and pull requests include visual comparisons against reviewed Linux screenshots. Weekly and manual runs also exercise Firefox and WebKit. The [browser testing guide](docs/browser-testing.md) covers setup, individual tests, failure reports and reviewing new screenshots.

## Deploy

Run `npm ci` first. Choose one build for your host. Both commands write to `.output/`, so deploy the result of the command you just ran.

| Host                | Build command      | What to publish                                                                                     |
| ------------------- | ------------------ | --------------------------------------------------------------------------------------------------- |
| Static file hosting | `npm run generate` | Serve the contents of `.output/public/` at the domain root, including `_nuxt/` and `_payload.json`. |
| Node.js server      | `npm run build`    | Copy the entire `.output/` directory and start `node .output/server/index.mjs` from its parent.     |

Use `npm run preview` after a server build to test it locally. The site references assets from the domain root. A host serving under a subdirectory needs those paths adjusted. The CI workflow validates changes and leaves deployment to the host.

## Edit the portfolio

| To edit                               | Start here                                                                                                                          |
| ------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Current role, experience and bio      | [Career](app/data/career.ts) and [profile and links](app/data/profile.ts)                                                           |
| Projects and photo captions           | [Projects](app/data/projects.ts) and [Field Notes](app/data/journal.ts)                                                             |
| Résumé                                | [PDF](public/documents/Alspaw-Jacob-Resume.pdf)                                                                                     |
| Opening chapters and layout           | [Lookout](app/components/sections/Lookout.vue), [scroll animation](app/scene/journey.ts) and [styles](app/assets/styles/flight.css) |
| Satellite model and power simulation  | [Three.js model](app/scene/orbiter.ts) and [mission logic](app/composables/useMission.ts)                                           |
| Destinations, photos and achievements | [Trip data](app/data/trips.ts), [photos](public/photos) and [trail patches](app/data/patches.ts)                                    |
| Shared styles and controls            | [Stylesheets](app/assets/styles/) and [Vue composables](app/composables/)                                                           |

The [maintenance guide](docs/maintenance.md) covers artwork, accessibility checks, project controls, local progress and how to regenerate the orbit data.
