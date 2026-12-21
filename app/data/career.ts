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
