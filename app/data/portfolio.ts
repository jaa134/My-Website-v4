export const address = "dev@jacob-alspaw.com";
export const links = {
  resume: "/documents/Alspaw-Jacob-Resume.pdf",
  social: {
    GitHub: "https://github.com/jaa134",
    LinkedIn: "https://www.linkedin.com/in/jacob-alspaw",
    Instagram: "https://www.instagram.com/jacobalspaw/",
  },
};

type Role = {
  company: string;
  period: string;
  role: string;
  details: string[];
  tools: string[];
  missionControl?: boolean;
};

export const currentRole: Role = {
  company: "K2 Space",
  period: "2026 — Present",
  role: "Frontend Lead, Ground Control Software",
  details: [
    "I built custom dashboards that stay responsive while streaming thousands of metrics per second. Operators choose what to monitor and how to arrange each view.",
    "I lead frontend development for our ground control software. I work directly with customers to understand what they need on shift, prioritize requests, and agree on what we’ll deliver and when.",
  ],
  tools: ["Frontend leadership", "Real-time telemetry", "Data visualization", "Customer collaboration"],
  missionControl: true,
};

export const profile = {
  headline: `Frontend lead at ${currentRole.company}`,
  bio: `I lead frontend development at ${currentRole.company} and fly satellites.`,
  description: `Jacob Alspaw leads frontend development for ground control software at ${currentRole.company}. His dashboards stream thousands of metrics per second.`,
};

export const career: Role[] = [
  currentRole,
  {
    company: "Loft Orbital",
    period: "Jan 2022 — Apr 2026",
    role: "Staff Frontend Developer & Satellite Operator",
    details: [
      "I set the frontend direction for multiple Vue applications and led the migration of more than 650 components from Vue 2 to Vue 3.",
      "I redesigned how our apps requested and cached data with GraphQL and Apollo. Some pages loaded up to 80% faster.",
      "I built a shared design system, mentored engineers, and became a certified satellite pilot. On shift, I helped the operations team monitor fleet health and respond to anomalies.",
    ],
    tools: ["Vue", "TypeScript", "GraphQL", "Apollo", "Web Components"],
  },
  {
    company: "IBM UrbanCode",
    period: "2019 — 2022",
    role: "Frontend Lead & Full-Stack Software Engineer",
    details: [
      "I led the frontend team for two enterprise DevOps products, from planning the roadmap to deciding when each release was ready.",
      "We cut the UI defect backlog by over 90% in ten months. I also tracked down rendering bottlenecks and worked directly with enterprise customers to resolve critical issues.",
    ],
    tools: ["React", "GraphQL", "Performance profiling", "Team leadership"],
  },
  {
    company: "Pointe Blank Solutions",
    period: "2016 — 2019",
    role: "Full-Stack Software Engineer",
    details: [
      "I built software that connected justice agencies across more than 50 Ohio counties. My work ranged from designing interfaces and writing tests to tuning database queries and APIs.",
    ],
    tools: ["React", "TypeScript", "C#", ".NET", "SQL Server"],
  },
  {
    company: "Case Western Reserve",
    period: "2016 — 2019",
    role: "Teaching Assistant & Peer Tutor",
    details: [
      "I led recitations and tutoring workshops in computer science and electrical engineering. Explaining a difficult idea several ways was my first lesson in mentoring.",
    ],
    tools: ["Teaching", "Computer science", "Electrical engineering"],
  },
];
export const projects = [
  {
    id: "orbit",
    name: "NoradTrack",
    kicker: "Visualization",
    headline: "What just flew overhead?",
    body: "One night I looked up and wanted to put a name to the moving dots. I used orbital data from CelesTrak to show satellite positions on a globe and a map, then optimized both for phones.",
    url: "https://noradtrack.jacob-alspaw.com/",
    action: "Open full tracker",
    tools: "Globe.gl · OpenLayers · CelesTrak",
  },
  {
    id: "alarm",
    name: "PiClock",
    kicker: "Hardware",
    headline: "A clock you have to outsmart.",
    body: "I wired a Raspberry Pi to a buzzer and wrote an alarm that makes you solve a puzzle to turn it off. In this version, you have to remember the pattern.",
    url: "https://github.com/jaa134/PiClock",
    action: "View source",
    tools: "Raspberry Pi · Hardware",
  },
  {
    id: "music",
    name: "Synchrony",
    kicker: "Music",
    headline: "One playlist, many rooms.",
    body: "I led development of a shared music player that keeps friends listening in sync. The project won our department’s capstone award at Case Western Reserve.",
    url: "https://github.com/jaa134/Synchrony",
    action: "View source",
    tools: "Django · Angular · Spotify API",
  },
  {
    id: "campus",
    name: "CWRUded",
    kicker: "Campus life",
    headline: "Is the gym packed?",
    body: "I started a campus service that estimated crowd levels using counts of connected Wi-Fi devices. We built an iOS app and a web service so students could check before leaving the dorm.",
    url: "https://github.com/jaa134/CWRUded-iOS_App",
    action: "View source",
    tools: "Swift · Node.js · MongoDB · React",
  },
] as const;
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
