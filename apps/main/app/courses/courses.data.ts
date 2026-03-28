/**
 * courses.data.ts
 *
 * Single source of truth for all course metadata on the Courses page.
 *
 * Kept in a separate module (not inside page.tsx) because Next.js App Router
 * pages may only export a default component plus a small set of recognised
 * Next.js fields (metadata, dynamic, revalidate, …). Exporting arbitrary
 * constants from a page module causes a build-time type error.
 *
 * Import from this file wherever course data is needed:
 *   import { LIVE_COURSES, UPCOMING_COURSES } from './courses.data';
 */

/**
 * LIVE_COURSES — all deployed apps.
 * Names match the endbackup reference: "Learn <Subject>" (exact capitalisation).
 * URL slugs match deploy-all.sh / healthcheck-routes.json.
 */
export const LIVE_COURSES = [
  {
    id: 'learn-ai',
    name: 'Learn AI',
    emoji: '🤖',
    tagline: 'Machine Learning, Deep Learning & Modern AI',
    url: 'https://learn-ai.iiskills.in',
    free: false,
    color: 'from-purple-600 to-indigo-700',
  },
  {
    id: 'learn-developer',
    name: 'Learn Developer',
    emoji: '💻',
    tagline: 'HTML, CSS, JavaScript, React & Full-Stack',
    url: 'https://learn-developer.iiskills.in',
    free: false,
    color: 'from-blue-600 to-cyan-700',
  },
  {
    id: 'learn-management',
    name: 'Learn Management',
    emoji: '💼',
    tagline: 'Leadership, Strategy & Operations',
    url: 'https://learn-management.iiskills.in',
    free: false,
    color: 'from-slate-700 to-gray-800',
  },
  {
    id: 'learn-pr',
    name: 'Learn PR',
    emoji: '📣',
    tagline: 'Communication, Branding & Media',
    url: 'https://learn-pr.iiskills.in',
    free: false,
    color: 'from-pink-600 to-rose-700',
  },
  {
    id: 'learn-physics',
    name: 'Learn Physics',
    emoji: '⚛️',
    tagline: 'Classical, Modern & Applied Physics',
    url: 'https://learn-physics.iiskills.in',
    free: true,
    color: 'from-orange-500 to-amber-600',
  },
  {
    id: 'learn-math',
    name: 'Learn Math',
    emoji: '📐',
    tagline: 'Algebra, Calculus, Statistics & Beyond',
    url: 'https://learn-math.iiskills.in',
    free: true,
    color: 'from-green-600 to-emerald-700',
  },
  {
    id: 'learn-chemistry',
    name: 'Learn Chemistry',
    emoji: '🧪',
    tagline: 'Organic, Inorganic & Physical Chemistry',
    url: 'https://learn-chemistry.iiskills.in',
    free: true,
    color: 'from-teal-600 to-cyan-700',
  },
  {
    id: 'learn-geography',
    name: 'Learn Geography',
    emoji: '🌍',
    tagline: 'Physical, Human & Political Geography',
    url: 'https://learn-geography.iiskills.in',
    free: true,
    color: 'from-lime-600 to-green-700',
  },
  {
    id: 'learn-apt',
    name: 'Learn Aptitude',
    emoji: '🧠',
    tagline: 'Quantitative, Logical & Verbal Skills',
    url: 'https://learn-apt.iiskills.in',
    free: true,
    color: 'from-violet-600 to-purple-700',
  },
] as const;

/** Upcoming courses — rendered as "Coming Soon", no live link. */
export const UPCOMING_COURSES = [
  { id: 'learn-english', name: 'Learn English', emoji: '📖', tagline: 'Grammar, Writing & Communication Skills' },
  { id: 'learn-finance', name: 'Learn Finance', emoji: '💰', tagline: 'Accounting, Investing & Financial Planning' },
  { id: 'learn-history', name: 'Learn History', emoji: '🏛️', tagline: 'World History, Civilisations & Events' },
  { id: 'learn-biology', name: 'Learn Biology', emoji: '🧬', tagline: 'Cell Biology, Genetics & Ecosystems' },
] as const;
