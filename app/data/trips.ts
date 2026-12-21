export type Place = { id: string; label: string; lon: number; lat: number };

type Trip = Place & {
  slug: string;
  code: string;
  country: string;
  date: string;
  alt: string;
  note: string;
  photoPosition?: string;
  sealSide?: "left" | "right";
};

// Each stop links to a local photograph. Coordinates are approximate.
export const trips: [Trip, ...Trip[]] = [
  {
    id: "chobe",
    slug: "botswana",
    code: "BWA",
    label: "Chobe National Park",
    country: "Botswana",
    date: "Spring 2017",
    lon: 24.71,
    lat: -18.42,
    alt: "Elephants walking down a dirt road together",
    note: "A safari in Chobe. The best traffic jam I’ve ever been in.",
  },

  {
    id: "stoneTown",
    slug: "tanzania",
    code: "TZA",
    label: "Stone Town",
    country: "Tanzania",
    date: "Spring 2017",
    lon: 39.19,
    lat: -6.16,
    alt: "A piggyback ride in the shade of a tree in Zanzibar",
    note: "Zanzibar, where I briefly added “starfish whisperer” to my list of skills.",
  },

  {
    id: "capeTown",
    slug: "south-africa",
    code: "ZAF",
    label: "Cape Town",
    country: "South Africa",
    date: "Spring 2017",
    lon: 18.42,
    lat: -33.92,
    alt: "Jacob above the coastline near Cape Town",
    note: "I spent seven months studying here. I also jumped out of a plane.",
  },

  {
    id: "grandTetons",
    slug: "united-states",
    code: "USA",
    label: "Grand Teton",
    country: "United States",
    date: "Summer 2020",
    lon: -110.8,
    lat: 43.74,
    alt: "A selfie on the rocky summit of Grand Teton",
    note: "My favorite souvenir from the climb up Grand Teton is this summit selfie.",
  },

  {
    id: "whistler",
    slug: "canada",
    code: "CAN",
    label: "Whistler",
    country: "Canada",
    date: "Winter 2023",
    lon: -122.96,
    lat: 50.12,
    alt: "Two skiers bundled up on a snowy chairlift",
    note: "A day on the slopes in British Columbia, seen through two pairs of ski goggles.",
  },

  {
    id: "rome",
    photoPosition: "center 80%",
    sealSide: "left",
    slug: "italy",
    code: "ITA",
    label: "Rome",
    country: "Italy",
    date: "Fall 2023",
    lon: 12.49,
    lat: 41.89,
    alt: "A selfie overlooking the inside of the Colosseum",
    note: "A little perspective on the size of the Colosseum. We’re the two in the corner.",
  },

  {
    id: "elPotreroChico",
    slug: "mexico",
    code: "MEX",
    label: "El Potrero Chico",
    country: "Mexico",
    date: "Spring 2024",
    lon: -100.48,
    lat: 25.95,
    alt: "Jacob climbing above the valley in El Potrero Chico",
    note: "A climbing trip to Mexico. The trick to this photo was getting both hands in the air.",
  },

  {
    id: "tamarindo",
    slug: "costa-rica",
    code: "CRI",
    label: "Tamarindo",
    country: "Costa Rica",
    date: "Fall 2024",
    lon: -85.67,
    lat: 10.27,
    alt: "Three people smiling on the deck of a boat",
    note: "A day on the water during our honeymoon in Costa Rica.",
  },

  {
    id: "lisbon",
    photoPosition: "center 32%",
    slug: "portugal",
    code: "PRT",
    label: "Lisbon",
    country: "Portugal",
    date: "Spring 2025",
    lon: -9.14,
    lat: 38.71,
    alt: "A surprised expression at a table in Lisbon",
    note: "The food in Lisbon earned a spot in the photo album. So did this reaction.",
  },

  {
    id: "split",
    slug: "croatia",
    code: "HRV",
    label: "Split",
    country: "Croatia",
    date: "Summer 2025",
    lon: 16.44,
    lat: 43.51,
    alt: "An outdoor company dinner under string lights near the water",
    note: "A company retreat on the Adriatic. A pretty good spot to get the team around one table.",
  },
];
