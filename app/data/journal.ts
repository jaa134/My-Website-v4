export const notes = [
  {
    img: "grandTetons",
    loc: "Grand Teton, Wyoming",
    alt: "Jacob looking back at snowy peaks from the rocky summit",
    text: "One summit I’m especially proud of. I’ve climbed routes over 1,500 feet tall, but I still stop for a summit selfie.",
  },

  {
    img: "capeTown",
    loc: "Cape Town, South Africa",
    alt: "Jacob on a ridge above the coast in Cape Town",
    text: "I spent seven months studying in Cape Town. My longest day hike in South Africa covered 35 miles along a ridge connecting three peaks.",
  },

  {
    img: "swimming",
    loc: "In the pool",
    alt: "Jacob holding a water polo ball above the water",
    text: "I swam competitively for 15 years, including in college. At my busiest I trained 22 hours a week and logged more than 10,000 miles in the pool over the years.",
  },

  {
    img: "elPotreroChico",
    loc: "El Potrero Chico, Mexico",
    alt: "Jacob clipped into the rock wall, high above the valley",
    text: "That’s me on the wall in Mexico in 2024. The view down to the valley is worth the climb.",
  },

  {
    img: "running",
    loc: "On foot",
    alt: "Jacob out running",
    text: "I run to clear my head. My fastest 5K was 17:50, and I once ran a marathon on my own in 3 hours and 10 minutes.",
  },

  {
    img: "skiing",
    loc: "Back on snow",
    alt: "Jacob and a friend in ski gear on a sunny day",
    text: "I tore my ACL skiing in 2023. Two seasons later, I was back on snow for 35 days and more than 600,000 vertical feet.",
  },
] as const;

export type PhotoId = (typeof notes)[number]["img"];

export const milestones = [
  { icon: "peak", name: "Grand Teton", detail: "Climbed to the summit", photo: "grandTetons" },
  { icon: "swim", name: "10,000+ miles", detail: "Swum in the pool", photo: "swimming" },
  { icon: "run", name: "17:50", detail: "My fastest 5K", photo: "running" },
  { icon: "ski", name: "600,000+ ft", detail: "Skied in one season", photo: "skiing" },
] satisfies { icon: string; name: string; detail: string; photo: PhotoId }[];
