import { currentRole } from "./career.ts";

export const address = "dev@jacob-alspaw.com";

export const links = {
  resume: "/documents/Alspaw-Jacob-Resume.pdf",
  social: {
    GitHub: "https://github.com/jaa134",
    LinkedIn: "https://www.linkedin.com/in/jacob-alspaw",
    Instagram: "https://www.instagram.com/jacobalspaw/",
  },
};

export const profile = {
  headline: `Frontend lead at ${currentRole.company}`,
  bio: `I lead frontend development at ${currentRole.company} and fly satellites.`,
  description: `Jacob Alspaw leads frontend development for ground control software at ${currentRole.company}. His dashboards stream thousands of metrics per second.`,
};
