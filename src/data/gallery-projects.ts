/**
 * Home-page MacBook showcase.
 * `concept: true` marks design concepts (not client work); the showcase shows a
 * "Concept" label for them. Only mark real client work as non-concept.
 */
export const galleryProjects = [
  { id: "aurora-dental", alt: "Aurora Dental Studio website", featured: true, concept: true },
  { id: "aurora-booking", alt: "Aurora Dental appointment booking", concept: true },
  { id: "madhav-offset", alt: "Madhav Offset Printers website", featured: true },
  { id: "coldspace-home", alt: "ColdSpace marketplace website", featured: true, concept: true },
  { id: "coldspace-marketplace", alt: "ColdSpace storage listings", concept: true },
  { id: "farmorigins", alt: "FarmOrigins product catalog", featured: true, concept: true },
  { id: "f1-scenes", alt: "Formula 1 history video scenes", featured: true, concept: true },
  { id: "solar-sales", alt: "Solar Sales Desk CRM dashboard", featured: true },
].map((project) => ({
  concept: false,
  ...project,
  image: `/images/projects/${project.id}.jpg`,
}));
