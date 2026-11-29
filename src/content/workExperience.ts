import type { Project } from "@/content/projects";

// Facts and numbers come from the resume. Technologies the resume does not tie to a job
// (see notes per entry) are example picks from its skills list and need confirming.
export const workExperience: Project[] = [
  {
    id: "dummycodes",
    name: "DummyCodes",
    role: "Developer Advocate",
    period: "Jan 2019 – Present",
    detail: {
      paragraphs: [
        "DummyCodes is my tech channel. I break down programming concepts, tools and career questions for people early in their dev careers, and it's grown to 26,000 subscribers.",
        "I also started and moderate a 500 member Discord where developers show off projects and mentor each other. On top of that, I mentor developers from underrepresented backgrounds through career changes, portfolio projects and interview prep.",
      ],
      // DaVinci Resolve is an example pick.
      technologies: ["YouTube", "Discord", "DaVinci Resolve"],
    },
  },
  {
    id: "verizon",
    name: "Verizon",
    role: "Senior Software Engineer",
    period: "Aug 2025 – May 2026",
    detail: {
      paragraphs: [
        "I built a custom encryption and migration system that moves Salesforce data every day on its own. That took a recurring manual chore off the team's plate.",
        "I also built workflows that pulled scattered pipeline data into one place, so the sales team could see who had which deal and where it stood without chasing it down.",
      ],
      // Everything after Salesforce is an example pick.
      technologies: ["Salesforce", "TypeScript", "Node.js", "SQL"],
    },
  },
  {
    id: "clutch",
    name: "Clutch",
    role: "Senior Software Engineer",
    period: "Mar 2024 – Aug 2025",
    detail: {
      paragraphs: [
        "This was government contract work for state agencies. I led the effort to standardize the design system behind internal SharePoint newsletters, which got state workers engaging 45% more and missing less of the important stuff.",
        "I also led frontend work across agency platforms using modern JavaScript frameworks, and got 5 state agency websites to 100% ADA compliance. Those sites serve over 10,000 people a day.",
      ],
      // React is an example pick.
      technologies: ["SharePoint", "JavaScript", "React", "Accessibility"],
    },
  },
  {
    id: "yardzen",
    name: "Yardzen",
    role: "Software Engineer II",
    period: "Jan 2022 – Mar 2024",
    detail: {
      paragraphs: [
        "I made the 3D satellite mapping more accurate and easier to use, so landscape contractors could plan and quote projects right inside the platform.",
        "I also built internal automation tools that cleared 80% of the support team's blockers, and reworked the admin dashboard so clients and contractors spent half as long going back and forth.",
      ],
      // All example picks.
      technologies: ["React", "TypeScript", "Node.js", "PostgreSQL"],
    },
  },
  {
    id: "karat-financial",
    name: "Karat Financial",
    role: "Software Engineer",
    period: "Jul 2021 – Jan 2022",
    detail: {
      paragraphs: [
        "I led a full refactor of the codebase, which sped up deploys and paid down a lot of technical debt.",
        "I also designed and built the internal admin dashboards that let support manage creator accounts 3x more efficiently, and worked on outreach and financial tools for big content creators and influencers.",
      ],
      // All example picks.
      technologies: ["React", "TypeScript", "Node.js", "GraphQL"],
    },
  },
  {
    id: "oudi-mobi",
    name: "Oudi Mobi",
    role: "Mobile Developer",
    period: "Jan 2020 – Jan 2021",
    detail: {
      paragraphs: [
        "I took the iOS beta from architecture all the way to the App Store. Then I led the move from Swift to Flutter so we could build for iOS and Android at the same time.",
        "I also launched new onboarding that boosted first-week adoption by 75%.",
      ],
      // Firebase comes from the old site's Oudi write-up, not the resume.
      technologies: ["Swift", "Flutter", "Firebase"],
    },
  },
  {
    id: "self-employed",
    name: "Content Creator",
    period: "May 2015 – Jan 2020",
    detail: {
      paragraphs: [
        "I grew a YouTube channel to 250,000 subscribers and 40 million views, then sold it.",
        "I also built content release strategies for clients that grew their social media engagement by 35%.",
      ],
      // Premiere Pro is an example pick.
      technologies: ["YouTube", "Premiere Pro"],
    },
  },
];
