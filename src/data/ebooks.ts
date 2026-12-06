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
  ebook("ecommerce-on-autopilot", "Ecommerce on Autopilot", 18),
  ebook("student-and-job-seekers", "Student and Job Seeker AI Toolkit", 17),
  ebook("freelancers-ai-multiplier", "The Freelancer’s AI Multiplier", 18),
  ebook("creator-economy", "Creator Economy Starter Kit", 16),
  ebook("merchant-trader", "The Merchant Trader’s Playbook", 15),
  ebook("ai-for-educators", "AI for Teachers, Coaches, and Course Creators", 12),
];
