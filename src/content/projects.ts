import { workExperience } from "@/content/workExperience";

export type ProjectDetail = {
  paragraphs: string[];
  technologies?: string[];
};

export type Project = {
  id: string;
  name: string;
  role?: string;
  period?: string;
  href?: string;
  githubHref?: string;
  detail?: ProjectDetail;
};

export type ProjectCategory = {
  id: string;
  label: string;
  projects: Project[];
};

export const projectCategories: ProjectCategory[] = [
  {
    id: "social",
    label: ".social",
    projects: [
      { id: "youtube", name: "YouTube", href: "https://www.youtube.com/@dummycodes" },
      { id: "linkedin", name: "LinkedIn", href: "https://www.linkedin.com/in/larrysimiyu/" },
      { id: "github", name: "GitHub", href: "https://github.com/LarrySimiyu" },
    ],
  },
  {
    id: "projects",
    label: ".projects",
    projects: [
      {
        id: "studymo",
        name: "StudyMo",
        href: "https://studymo.app/",
        githubHref: "https://github.com/LarrySimiyu/studymo-web",
        detail: {
          paragraphs: [
            "Was never a fan of the idea that all use of AI is inherently bad. I think it's a great learning tool that can be extremely customizable for your learning style. Everyone deserves to have a tutor that caters to their learning style, so I made one!",
          ],
          technologies: ["Next.js", "PostgreSQL", "Node.js"],
        },
      },
      {
        id: "habitbet",
        name: "HabitBet",
        href: "https://apps.apple.com/us/app/habitbet-goals-with-stakes/id6767022792",
        detail: {
          paragraphs: [
            "I knew nothing about betting markets when I made this. What I did know is that I become 10x more motivated when people doubt my ability to accomplish a task. So what if your friends could place simbets with paper money on your workouts, rooting for you or against you?",
          ],
          technologies: ["Expo", "PostgreSQL"],
        },
      },
      {
        id: "guudmind",
        name: "GuudMind",
        href: "https://apps.apple.com/us/app/guudmind-ai-health-journal/id6472091590",
        detail: {
          paragraphs: [
            "GuudMind is an AI journaling app I made after losing my little brother. I wanted to make a simple journal that gave you a deeper understanding of your feelings and empowered you to do something about it.",
          ],
          technologies: ["React Native", "Firebase", "Claude API"],
        },
      },
      {
        id: "remarkable-journal",
        name: "reMarkable Journal",
        githubHref: "https://github.com/LarrySimiyu/remarkable-journal",
        detail: {
          paragraphs: [
            "I turned my overpriced remarkable smart tablet into a smart AI journal. All my handwritten entries get analyzed and give me healthy feedback. Made this for people who love taking moments to reflect!",
          ],
          technologies: ["Python", "Claude API"],
        },
      },
    ],
  },
  {
    id: "work",
    label: ".work",
    projects: workExperience,
  },
];
