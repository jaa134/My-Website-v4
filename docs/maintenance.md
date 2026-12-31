# Portfolio maintenance

[Back to the README](../README.md)

All file paths below start at the repository root. The illustrations under `docs/images/` are previews for GitHub. The website uses the assets under `public/`.

## Component folders

Nuxt imports components by filename across `app/components/`. Keep filenames unique when adding or moving a component.

| Folder                                  | Contents                                                               |
| --------------------------------------- | ---------------------------------------------------------------------- |
| [layout](../app/components/layout/)     | Site header, navigation and contact footer                             |
| [sections](../app/components/sections/) | Page sections in the order set by `app/app.vue`                        |
| [scenery](../app/components/scenery/)   | The wilderness, mountain goat and campfire illustrations               |
| [projects](../app/components/projects/) | Interactive demos shown in the Workbench                               |
| [mission](../app/components/mission/)   | The on-demand Mission Control console and spacecraft                   |
| [shared](../app/components/shared/)     | The site-wide awards panel, patch icons and globe used across sections |

## Editing the site

- Update the current job and experience timeline in [career.ts](../app/data/career.ts). Experience expands `currentRole` when the page opens. Set `missionControl: true` on the job that should launch the simulation.
- Edit the contact address, links, headline, bio and page description in [profile.ts](../app/data/profile.ts). The profile reads the company name from `currentRole`. Replace the résumé PDF in `public/documents` when needed.
- Set the installed portfolio’s name and launch colors in [site.webmanifest](../public/site.webmanifest). Keep the theme color in sync with [nuxt.config.ts](../nuxt.config.ts). The [home screen icons](../public/icons/) use the [mountain logo](../public/art/mark.svg) with extra padding on the maskable version.
- Edit project descriptions in [projects.ts](../app/data/projects.ts), Field Notes captions and milestones in [journal.ts](../app/data/journal.ts) and passport entries in [trips.ts](../app/data/trips.ts). [The datasets folder](../app/data/datasets/) holds the globe outlines, music waveforms and orbit samples.
- Keep each project and destination `slug` unique within its section and stable across edits. [useSectionLink](../app/composables/useSectionLink.ts) uses these values in bookmarks such as `/#projects/noradtrack` and `/#passport/south-africa`. The internal IDs still identify demos and saved stamps.
- Edit the four opening chapters in `app/components/sections/Lookout.vue`. The scroll positions in `app/scene/journey/journey.ts` run from 0 to 3. The [choreography](../app/scene/journey/choreography.ts) controls the artwork, camera and captions. See [Touch scrolling](#touch-scrolling) before changing how the scene follows a swipe.
- The fourth chapter layers `public/art/ascent.svg` over `public/art/valley.svg`. Adjust the framing in the `.cliff` rules in `app/assets/styles/flight.css`.
- The [shared renderer](../app/scene/spacecraft/renderer.ts) manages WebGL loading, context loss and cleanup in both views. The Three.js satellite lives in `app/scene/spacecraft/orbiter.ts`. It uses procedurally constructed geometry, hinged solar arrays, and a generated solar-cell texture. The renderer loads on demand and redraws when scroll position or viewport size changes. A static satellite illustration takes over if WebGL 2 is unavailable.
- Global styles live in [app/assets/styles](../app/assets/styles/). Use `base.css` for shared typography, colors and motion rules, `navigation.css` for the header and menu, `contact.css` for the footer, `flight.css` for the opening scenes and `mission.css` for the launch buttons and dialog. Nuxt loads them in the order listed in `nuxt.config.ts`. Individual components keep their scoped styles. All photos, illustrations and fonts are local. Font licenses are in `public/fonts`.
- [useMotion](../app/composables/useMotion.ts) reads the device preference and saves changes from the footer under `portfolio-motion`. With reduced motion enabled the lookout leads directly to the regular portfolio. [useClipboard](../app/composables/useClipboard.ts) handles the email copy button and clears feedback after three seconds. There is no form service, tracking or remote API to configure.

The contact illustration uses `public/art/campsite.svg` and `app/components/scenery/Campfire.vue`. They share a 1000 × 800 drawing area. The flame, embers, reflected light, stars and satellite pause when the campsite leaves the screen. With motion off, the campfire stays lit in a still landscape.

## Touch scrolling

Safari on an iPhone 14 showed a stutter as the toolbar expanded or collapsed. Hiding the toolbar made scrolling feel smooth. In the first recording, the browser still called the animation loop about 59 times per second. The page position changed only 14.7 times per second near toolbar changes, compared with 41.5 at a steady height. The drawing code took at most 1 ms for 95% of draws in both cases. We focused on filling the gaps in reported scroll positions.

### What we tried

First we stabilized the layout. [The flight styles](../app/assets/styles/flight.css) use `100lvh` for the stage and reserve the difference between `100lvh` and `100svh` for the controls. [The journey](../app/scene/journey/journey.ts) caches dimensions with a resize observer. This kept the artwork and controls in place, but the motion still looked uneven.

A temporary on-device recorder compared ways to move the artwork while leaving page scrolling native. Each row summarizes a separate iPhone session and includes only samples within 150 ms before or after a visible height change.

| Approach                                              | Page changes/s | Scene draws/s | Largest scene step | Result                                |
| ----------------------------------------------------- | -------------: | ------------: | -----------------: | ------------------------------------- |
| Original followed the reported position directly      |           14.7 |           ≈14 |                  — | Long gaps between visible steps       |
| Smoothed used the most recent update interval         |           14.9 |          32.2 |                  — | Smoother, with some lingering stutter |
| Smoothed v2 used the longer of the last two intervals |           14.1 |          33.0 |             161 px | Quick bursts still felt much the same |
| **Velocity** used swipe speed                         |       **11.0** |      **42.7** |          **79 px** | Smoothest feel during toolbar changes |

The first two runs predated scene step measurements, which use equivalent scroll pixels. Swipes varied in speed and distance. Draw counts show how often the scene updated in code. Actual screen presentation was outside the scope of the recorder.

### What shipped

[Velocity](../app/scene/journey/velocityMotion.ts) estimates swipe speed from distance and time on devices with a coarse primary pointer. Each animation frame advances the artwork toward the last reported position without passing it. The scene aims to catch up within 90 ms after the last update. Reversals discard the previous speed, and large jumps or layout changes reset the scene immediately.

The tradeoff is a short delay between the page and the artwork. During toolbar changes in the Velocity run, 95% of draws were within 151 scroll pixels of the page position. Desktop wheel input still uses Lenis. Turning motion off skips the animated journey. We removed the recorder and earlier algorithms after selecting Velocity.

## Manual checks

Run the [automated browser tests](browser-testing.md) first. Use the following checks for visual review and physical devices.

Try the numbered chapter links and reverse the scroll. Expand the career entries, solve the PiClock challenge, and switch projects. The journal supports swipes, buttons and arrow keys while a gallery button has focus. Check the compact menu, keyboard navigation and the footer motion setting on a narrow screen.

Use the keyboard to open and exit Mission Control, then confirm the page returns to the same scroll position. On a small screen, switch between Telemetry, Systems and Command. Turn off motion and repeat from the K2 Space entry.

After changing media, run `npm test` to check the résumé, gallery, passport and music paths. Keep photo filenames case-sensitive and check the deployed site for broken images.

## Mission Control

Choose **Launch Mission Control** in the On shift scene (chapter 02) or in the K2 Space experience entry. The full-screen console loads on demand. Kestrel–01 is fictional. All telemetry and commands run locally, with no connection to flight hardware or an external service.

In sunlight, the arrays supply about 128 W. After six seconds, or when you select **Enter eclipse**, generation drops to zero. Use **Investigate** to compare the three loads, preview a shutdown and send the command. The simulator rejects requests that would leave the spacecraft above the 40 W limit. Pausing the camera reduces demand from 98 W to 34 W and earns Flight Director. **Replay** restarts the exercise. Escape or the close button returns to the launch point. Visitors who open or reload `/#mission-control` return to the K2 Space entry in Experience.

On small screens, use the Telemetry, Systems and Command buttons to switch panels. The mission log is inside Command. With motion turned off, the exercise advances on input, with a still spacecraft and immediate command feedback. The same still illustration appears when WebGL is unavailable.

Edit the simulation in `app/composables/useMission.ts`. In [the mission folder](../app/components/mission/), `MissionControl.vue` coordinates panel selection, keyboard focus and the flight lifecycle. `MissionTelemetry.vue` draws the chart, `MissionSystems.vue` handles load selection, and `MissionCommand.vue` shows the briefing, actions and log. `MissionOrbiter.vue` renders the spacecraft. The opening scene and simulator share the Three.js model in `app/scene/spacecraft/orbiter.ts`.

## NoradTrack simulation

The first Workbench project replays one modeled orbit of the ISS, Hubble or Aqua from 18 December 2026 at 20:00 UTC. Press Play for 240× playback or use the slider to inspect the ground track, time and altitude. The dashed path shows the rest of the orbit. This is an offline simulation. The full project opens separately.

The [CelesTrak GP](https://celestrak.org/NORAD/documentation/gp-data-formats.php) snapshot in `scripts/elements.json` uses catalog IDs 25544, 20580 and 27424. Run `npm run tracks` to regenerate `app/data/datasets/tracks.json` with satellite.js. To change the date, replace the three element sets and set the UTC start time in `scripts/build-tracks.mjs` near their epochs. The map uses the land outlines from the previous portfolio.

## Lookout and trail patches

[First Light](../app/components/scenery/FirstLight.vue) plays a 2.25-second sunrise on each visit or refresh at the top, including `/#top`. A tap, scroll or keystroke skips it immediately. Links to other sections, Back and Forward navigation, and reduced motion bypass the intro.

On refresh, the URL takes priority. For example, `/#projects` returns to Projects even if the visitor scrolled farther down, and `/#top` returns to the sunrise. The [startup script](../app/scene/journey/startup.js) saves the vertical position in the tab’s `portfolio-scroll-y` session storage entry on `pagehide`. A refresh without a hash restores that position. If storage is unavailable, the browser handles that scroll.

The startup script reserves the journey’s height using the same [CSS rule](../app/assets/styles/flight.css) as the animation. Sections below it can appear with a solid header before Vue loads. Project and passport bookmarks hide only the controls and content that depend on the selected entry. The static page becomes available after 1.5 seconds if the app stalls.

[Lookout](../app/components/sections/Lookout.vue) signals `portfolio:journey-ready` once the layout has settled and before drawing its first frame. The startup script then confirms the destination unless the visitor has already interacted with the page. The [refresh tests](../tests/e2e/refresh.spec.ts) pause the app bundle to check the first view and verify that scrolling and keyboard focus survive startup.

The [animation timing](../app/assets/styles/first-light.css) coordinates the existing night and day layers. Its sky clips to the ridge in the original 1000 × 600 drawing, with the sun ending at (770, 201). Keep these aligned when updating the artwork.

[LookoutLoader.vue](../app/components/scenery/LookoutLoader.vue) provides a fallback if the opening image is still loading 350 ms after the component mounts. During First Light, that fallback keeps the night landscape in place while the sky and text animate. A five-second limit releases the scene if the image stalls. The loader and preload share [the image selection rules](../app/data/lookout.ts) with the backgrounds in [flight.css](../app/assets/styles/flight.css). Keep their media queries in sync.

Viewports wider than 16:9 use `day-wide.webp` and `night-wide.webp`. Both 5:1 panoramas extend the original 5:3 composition around a point 71% across the frame. Keep that anchor and the full height of the original artwork when editing either panorama so the smoke and goat stay aligned with the lookout and trail.

The foreground pines, birds, clouds, smoke, night lights and occasional snow live in `Wilderness.vue`. The goat is a separate button so it stays reachable with a keyboard. All three layers share the same landscape coordinates and scroll transform. Motion can be disabled in the footer, and the site honors the device preference on first visit.

The shield in the header opens a collection of nine patches. Edit names, hints and icons in [patches.ts](../app/data/patches.ts). Keep IDs stable so [useExpedition](../app/composables/useExpedition.ts) can restore saved progress. The browser saves the IDs of earned patches, stamped destinations and viewed Field Notes photos under `ja-expedition-v1` in local storage. Visitors who block storage can still collect patches during a visit. There is no sign-in or server-side profile.

## Websites

Edit [websites.ts](../app/data/websites.ts) to change the order, links, screenshot descriptions or blurbs. NoradTrack shares its name, URL and bookmark slug with the Workbench.

Save three WebP images per site in [public/websites](../public/websites/). Use the same crop for each size. For example, NoradTrack uses `noradtrack-small.webp` at 768 × 448, `noradtrack-medium.webp` at 1152 × 672 and `noradtrack.webp` at 1500 × 875.

[WebsiteGallery.vue](../app/components/sections/websites/WebsiteGallery.vue) controls the columns and responsive image sizes. [WebsitePreview.vue](../app/components/sections/websites/WebsitePreview.vue) renders one link and reserves space for its screenshot while the image is offscreen.

## Interactive projects

Each demo lives in its own directory under [projects](../app/components/projects/). [Project composables](../app/composables/projects/) manage the orbit timeline, memory game, sound effects and music player.

Add each project to [projects.ts](../app/data/projects.ts) and register its demo by ID in [Workbench.vue](../app/components/sections/Workbench.vue). Type checking catches missing demos. PiClock has its own layout because its controls and clock sit in separate columns.

The page loads the code for all four demos up front. Only the selected demo mounts. The [Workbench tests](../tests/e2e/projects/workbench.spec.ts) check that visitors can switch demos without downloading more scripts or styles and that audio loads only when they open Synchrony.

- NoradTrack starts on a rotatable globe. Drag horizontally, use the arrow keys, or change the view to Map. Dragging the globe pauses playback. Both views use the same time, satellite selection and orbit data.
- PiClock plays a pattern of three, five or eight lights. Start the challenge, then repeat the sequence by tapping the numbered buttons or pressing 1 through 4 with the game in focus. Replay repeats the same sequence. Play again creates a new one. Sound effects are optional and start muted. A correct pattern turns the clock off and earns Early Bird.
- Synchrony plays three original demo clips in `public/music`. Its waveform comes from the volume samples in `app/data/datasets/music.json` and the record turns with the playhead. The player loads the selected clip as a local object URL so visitors can seek even when the server delivers the whole file. Changing tracks or leaving the demo releases the previous URL. No Spotify account or network session is involved.
- CWRUded uses a schematic campus with six buildings. The simulator interpolates between illustrative occupancy samples from 6 AM to 10 PM in `CampusDemo.vue`. No actual occupancy or Wi-Fi data is collected.

## Field notes and passport

Each milestone in `app/data/journal.ts` references the matching note's `img` ID. Keep this ID stable when reordering the gallery so photo shortcuts and saved progress still work. Browsing all six distinct photos earns the Shutterbug patch. Swipes, arrow keys, gallery buttons and milestone shortcuts all count. The rodeo story hides a second patch. The passport uses ten stops selected from the previous portfolio. Update the travel notes, approximate coordinates and country codes in `app/data/trips.ts`. Set optional `photoPosition` and `sealSide` values on a trip to adjust its postcard. Store each corresponding WebP photograph in `public/photos` with the destination ID as its filename.

The passport and NoradTrack share [GeoGlobe](../app/components/shared/GeoGlobe.vue). The component handles gestures and keyboard input. [Globe utilities](../app/scene/globe/) handle the geographic projection, Canvas rendering, pin placement and orbit interpolation. Select a pin or country to open a postcard and stamp it. Five different stamps earn the Globetrotter patch.
