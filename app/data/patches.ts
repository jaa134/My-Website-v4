export const travelStamps = 5;
export const quietOccupancy = 25;

export const patches = [
  { id: "goat", name: "Summiteer", hint: "Find the mountain goat near the lookout.", icon: "peak" },

  {
    id: "flight",
    name: "Flight Director",
    hint: "Restore the power balance in Mission Control.",
    icon: "control",
  },

  {
    id: "orbit",
    name: "Satellite Operator",
    hint: "Follow an orbit to the end in NoradTrack.",
    icon: "space",
  },

  { id: "alarm", name: "Early Bird", hint: "Outsmart PiClock on any difficulty.", icon: "alarm" },

  { id: "music", name: "On Air", hint: "Play a track in Synchrony.", icon: "music" },

  {
    id: "campus",
    name: "Quiet Hours",
    hint: `Find a campus building below ${quietOccupancy}% occupancy.`,
    icon: "campus",
  },

  {
    id: "travel",
    name: "Globetrotter",
    hint: `Stamp ${travelStamps} different places in the passport.`,
    icon: "world",
  },

  { id: "shutterbug", name: "Shutterbug", hint: "View every photo in Field Notes.", icon: "camera" },

  { id: "rodeo", name: "Rodeo Champion", hint: "Find the dance floor in my bio.", icon: "boot" },
] as const;

export type PatchId = (typeof patches)[number]["id"];
