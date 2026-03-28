/**
 * Canonical course data used across the iiskills.in platform.
 *
 * - id:          course/app identifier (matches subdomain slug)
 * - name:        display name ("Learn X" format — must match endbackup)
 * - free:        true = no payment required for any logged-in user
 * - appUrl:      root URL of the course's subdomain app
 * - curriculum:  URL of the full lesson listing
 * - sampleUrl:   URL of the free-preview sample lesson (always accessible,
 *                no AccessGuard paywall on the destination page)
 */
export const APP_LINKS_DATA = [
  {
    id: 'learn-ai',
    name: 'Learn AI',
    emoji: '🤖',
    free: false,
    appUrl: 'https://learn-ai.iiskills.in',
    curriculum: 'https://learn-ai.iiskills.in',           // home page IS the lesson list
    sampleUrl: 'https://learn-ai.iiskills.in/sample',
  },
  {
    id: 'learn-developer',
    name: 'Learn Developer',
    emoji: '💻',
    free: false,
    appUrl: 'https://learn-developer.iiskills.in',
    curriculum: 'https://learn-developer.iiskills.in/curriculum',
    sampleUrl: 'https://learn-developer.iiskills.in/sample',
  },
  {
    id: 'learn-management',
    name: 'Learn Management',
    emoji: '💼',
    free: false,
    appUrl: 'https://learn-management.iiskills.in',
    curriculum: 'https://learn-management.iiskills.in/curriculum',
    sampleUrl: 'https://learn-management.iiskills.in/sample',
  },
  {
    id: 'learn-pr',
    name: 'Learn PR',
    emoji: '📣',
    free: false,
    appUrl: 'https://learn-pr.iiskills.in',
    curriculum: 'https://learn-pr.iiskills.in/curriculum',
    sampleUrl: 'https://learn-pr.iiskills.in/sample',
  },
  {
    id: 'learn-physics',
    name: 'Learn Physics',
    emoji: '⚛️',
    free: true,
    appUrl: 'https://learn-physics.iiskills.in',
    curriculum: 'https://learn-physics.iiskills.in/curriculum',
    sampleUrl: 'https://learn-physics.iiskills.in/sample',
  },
  {
    id: 'learn-math',
    name: 'Learn Math',
    emoji: '📐',
    free: true,
    appUrl: 'https://learn-math.iiskills.in',
    curriculum: 'https://learn-math.iiskills.in/curriculum',
    sampleUrl: 'https://learn-math.iiskills.in/sample',
  },
  {
    id: 'learn-chemistry',
    name: 'Learn Chemistry',
    emoji: '🧪',
    free: true,
    appUrl: 'https://learn-chemistry.iiskills.in',
    curriculum: 'https://learn-chemistry.iiskills.in/curriculum',
    sampleUrl: 'https://learn-chemistry.iiskills.in/sample',
  },
  {
    id: 'learn-geography',
    name: 'Learn Geography',
    emoji: '🌍',
    free: true,
    appUrl: 'https://learn-geography.iiskills.in',
    curriculum: 'https://learn-geography.iiskills.in/curriculum',
    sampleUrl: 'https://learn-geography.iiskills.in/sample',
  },
  {
    id: 'learn-apt',
    name: 'Learn Aptitude',
    emoji: '🧠',
    free: true,
    appUrl: 'https://learn-apt.iiskills.in',
    curriculum: 'https://learn-apt.iiskills.in',           // no curriculum page yet
    sampleUrl: 'https://learn-apt.iiskills.in',            // no lesson data yet
  },
] as const;
