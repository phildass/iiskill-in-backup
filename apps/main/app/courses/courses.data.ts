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

/**
 * UPCOMING_COURSES — courses "coming soon", no live subdomain yet.
 * Order and names are consistent with the endbackup reference
 * (phildass/iiskills-cloud /endbackup/apps/main/pages/courses.js).
 * Courses in the HIDDEN_COURSE_NAMES list in endbackup are excluded.
 */
export const UPCOMING_COURSES = [
  // Professional / Business
  { id: 'learn-data-science',     name: 'Learn Data Science',                         emoji: '📊', tagline: 'Statistics, Machine Learning & Data Visualisation' },
  { id: 'learn-leadership',       name: 'Learn Leadership',                            emoji: '👑', tagline: 'Vision, Strategy & Inspiring Teams' },
  { id: 'learn-english',          name: 'Learn English',                               emoji: '🗣️', tagline: 'Grammar, Writing & Communication Skills' },
  { id: 'learn-etiquette',        name: 'Learn Etiquette',                             emoji: '🤝', tagline: 'Professional Manners & Social Skills' },
  { id: 'learn-investments',      name: 'Learn Investments',                           emoji: '📈', tagline: 'Stock Market, Portfolios & Wealth Building' },
  { id: 'learn-journalism',       name: 'Learn Journalism',                            emoji: '📰', tagline: 'News Writing, Reporting & Media Storytelling' },
  { id: 'learn-marketing',        name: 'Learn Marketing',                             emoji: '📢', tagline: 'Branding, Campaigns & Consumer Behaviour' },
  { id: 'learn-sales',            name: 'Learn Sales',                                 emoji: '🛒', tagline: 'Techniques, Negotiation & Closing Deals' },
  { id: 'learn-stock-broking',    name: 'Learn Stock Broking',                         emoji: '💹', tagline: 'Trading, Technical Analysis & Securities' },
  // Personal Development / Books
  { id: 'learn-winning',          name: 'Learn Winning – From the book',               emoji: '🏆', tagline: "Winner's Mindset, Goal Setting & Resilience" },
  { id: 'learn-better-you',       name: 'Learn Becoming the Better You – From the book', emoji: '✨', tagline: 'Personal Growth, Habits & Self-Improvement' },
  // Competitive Exams
  { id: 'learn-jee',              name: 'Learn JEE',                                   emoji: '🔬', tagline: 'Engineering Entrance Exam Preparation' },
  { id: 'learn-neet',             name: 'Learn NEET',                                  emoji: '🩺', tagline: 'Medical Entrance Exam Preparation' },
  { id: 'learn-ias',              name: 'Learn IAS',                                   emoji: '🏛️', tagline: 'UPSC Civil Services Comprehensive Preparation' },
  { id: 'banking-exams',          name: 'Banking Exams',                               emoji: '🏦', tagline: 'IBPS, SBI & Banking Sector Preparation' },
  { id: 'railways-exam',          name: 'Railways Exam Preparation',                   emoji: '🚂', tagline: 'RRB & Railway Recruitment Exam Prep' },
  // Communication & Soft Skills
  { id: 'learn-public-speaking',  name: 'Learn Public Speaking',                       emoji: '🎤', tagline: 'Confidence, Delivery & Persuasion Skills' },
  { id: 'personality-development',name: 'Personality Development',                     emoji: '🌟', tagline: 'Confidence, Communication & Professional Image' },
  // Creative Design (UI/UX)
  { id: 'figma-adobe-xd',         name: 'Figma/Adobe XD',                              emoji: '🎨', tagline: 'UI Prototyping & Design Tools' },
  { id: 'ui-design',              name: 'UI Design',                                   emoji: '🖥️', tagline: 'Visual Design Principles & Interfaces' },
  { id: 'ux-research',            name: 'UX Research',                                 emoji: '🔍', tagline: 'User Research, Testing & Experience Design' },
  { id: 'graphic-design',         name: 'Graphic Design',                              emoji: '🖌️', tagline: 'Typography, Colour Theory & Visual Communication' },
  // Lifestyle & Hobbies
  { id: 'yoga-wellness',          name: 'Yoga and Wellness',                           emoji: '🧘', tagline: 'Mindfulness, Flexibility & Healthy Living' },
  // Coding for Kids
  { id: 'coding-basics',          name: 'Coding Basics (Scratch, Python)',             emoji: '👧', tagline: 'Fun Programming for Young Learners' },
  // Full Stack / Software Development
  { id: 'mern-stack',             name: 'MERN Stack Development',                      emoji: '⚡', tagline: 'MongoDB, Express, React & Node.js' },
  { id: 'java-development',       name: 'Java Development',                            emoji: '☕', tagline: 'OOP, Spring & Enterprise Java Programming' },
  { id: 'cloud-platforms',        name: 'Cloud Platforms (AWS, Azure, Google Cloud)',  emoji: '☁️', tagline: 'Cloud Architecture, Deployment & DevOps' },
  // Digital Marketing
  { id: 'seo',                    name: 'SEO (Search Engine Optimization)',             emoji: '🔎', tagline: 'Search Rankings, Keywords & Traffic Growth' },
  { id: 'social-media-marketing', name: 'Social Media Marketing',                      emoji: '📱', tagline: 'Instagram, LinkedIn & Digital Campaigns' },
  { id: 'email-marketing',        name: 'Email Marketing',                             emoji: '📧', tagline: 'Campaigns, Automation & Conversion Rates' },
  // Cybersecurity
  { id: 'network-security',       name: 'Network Security',                            emoji: '🛡️', tagline: 'Firewalls, VPNs & Cyber Defence' },
  // Financial Technologies (FinTech)
  { id: 'financial-modelling',    name: 'Financial Modelling',                         emoji: '💰', tagline: 'Excel, Valuation & Corporate Finance Models' },
  { id: 'blockchain',             name: 'Blockchain Technology',                       emoji: '⛓️', tagline: 'Distributed Ledger, Smart Contracts & DeFi' },
  { id: 'crypto',                 name: 'Cryptocurrency and Digital Assets',           emoji: '🪙', tagline: 'Bitcoin, Trading & Crypto Investment Strategies' },
  // Sports
  { id: 'cricket-know-all',       name: 'Cricket Know All',                            emoji: '🏏', tagline: 'Rules, Techniques, Strategy & Cricket History' },
] as const;
