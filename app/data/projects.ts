export const projects = [
  {
    id: "orbit",
    slug: "noradtrack",
    name: "NoradTrack",
    headline: "What just flew overhead?",
    body: "One night I looked up and wanted to put a name to the moving dots. I used orbital data from CelesTrak to show satellite positions on a globe and a map, then optimized both for phones.",
    url: "https://noradtrack.jacob-alspaw.com/",
    action: "Open full tracker",
    tools: "Globe.gl · OpenLayers · CelesTrak",
  },

  {
    id: "alarm",
    slug: "piclock",
    name: "PiClock",
    headline: "A clock you have to outsmart.",
    body: "I wired a Raspberry Pi to a buzzer and wrote an alarm that makes you solve a puzzle to turn it off. In this version, you have to remember the pattern.",
    url: "https://github.com/jaa134/PiClock",
    action: "View source",
    tools: "Raspberry Pi · Hardware",
  },

  {
    id: "music",
    slug: "synchrony",
    name: "Synchrony",
    headline: "One playlist, many rooms.",
    body: "I led development of a shared music player that keeps friends listening in sync. The project won our department’s capstone award at Case Western Reserve.",
    url: "https://github.com/jaa134/Synchrony",
    action: "View source",
    tools: "Django · Angular · Spotify API",
  },

  {
    id: "campus",
    slug: "cwruded",
    name: "CWRUded",
    headline: "Is the gym packed?",
    body: "I started a campus service that estimated crowd levels using counts of connected Wi-Fi devices. We built an iOS app and a web service so students could check before leaving the dorm.",
    url: "https://github.com/jaa134/CWRUded-iOS_App",
    action: "View source",
    tools: "Swift · Node.js · MongoDB · React",
  },
] as const;
