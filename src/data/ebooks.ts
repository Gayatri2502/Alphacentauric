export interface Ebook {
  id: string;
  title: string;
  cover: string;
  /** Rendered pages for the browser reader. Source PDFs stay outside public/. */
  pages: string[];
}

function ebook(id: string, title: string, pageCount: number): Ebook {
  const directory = `/images/ebooks/${id}`;
  return {
    id,
    title,
    cover: `${directory}/cover.webp`,
    pages: Array.from({ length: pageCount }, (_, index) => `${directory}/${index + 1}.webp`),
  };
}

export const ebooks = [
  ebook("ecommerce-on-autopilot", "Ecommerce on Autopilot", 22),
  ebook("student-and-job-seekers", "Student and Job Seekers AI Toolkit", 22),
  ebook("freelancers-ai-multiplier", "The Freelancer’s AI Multiplier", 22),
  ebook("creator-economy", "Creator Economy Starter Kit", 23),
  ebook("merchant-trader", "Merchant Trader Playbook", 24),
  ebook("ai-for-educators", "AI for Teachers, Coaches, and Course Creators", 22),
];
