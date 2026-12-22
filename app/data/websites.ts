export const noradTrack = {
  slug: "noradtrack",
  name: "NoradTrack",
  url: "https://noradtrack.jacob-alspaw.com/",
} as const;

const featured = [
  {
    ...noradTrack,
    alt: "The ISS above city lights at sunrise in Chase view.",
    description: "Watch the sun rise from the ISS, then find out when the station will fly over your backyard.",
  },

  {
    slug: "cwruded",
    name: "CWRUded",
    url: "https://cwruded.jacob-alspaw.com/",
    alt: "A 3D campus map with color-coded crowd levels and a timeline set to 12:30 PM.",
    description:
      "Find a quiet place to study at Case Western Reserve. Explore a week of simulated crowds at 70 spots on campus.",
  },

  {
    slug: "botcade",
    name: "Botcade",
    url: "https://botcade.jacob-alspaw.com/",
    alt: "An illustrated game library with Checkers, Four in a Row, Tic-Tac-Toe and Chess.",
    description:
      "Take on six bots with distinct playing styles across 21 games. Challenge Ace to chess or team up for Euchre.",
  },

  {
    slug: "staylit",
    name: "Staylit",
    url: "https://staylit.jacob-alspaw.com/",
    alt: "A 30-minute timer above a pixel-art sunset with a cat fishing off the dock.",
    description:
      "Keep your screen awake with a lakeside timer. While it runs, cast a line and try to catch the golden koi.",
  },
] as const;

export const websites = featured.map((site) => {
  const image = `/websites/${site.slug}`;

  return {
    ...site,
    host: new URL(site.url).hostname,
    src: `${image}.webp`,
    srcset: `${image}-small.webp 768w, ${image}-medium.webp 1152w, ${image}.webp 1500w`,
  };
});

export type Website = (typeof websites)[number];
