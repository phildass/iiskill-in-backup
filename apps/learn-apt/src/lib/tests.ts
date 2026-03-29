/**
 * Aptitude test question bank.
 *
 * Each test has a unique id, display metadata, and an array of questions.
 * Questions use 0-based `answer` index into the `options` array.
 */

export interface Question {
  q: string;
  options: [string, string, string, string];
  answer: 0 | 1 | 2 | 3;
}

export interface AptitudeTest {
  id: string;
  emoji: string;
  title: string;
  desc: string;
  careerTag: string;
  minutes: number;
  questions: Question[];
}

// ── 1. Quantitative Aptitude ─────────────────────────────────────────────────

const QUANT: Question[] = [
  {
    q: 'If 15% of a number is 45, what is 30% of the same number?',
    options: ['60', '90', '75', '120'],
    answer: 1,
  },
  {
    q: 'A train travels 240 km in 4 hours. What is its speed in km/h?',
    options: ['50', '60', '55', '65'],
    answer: 1,
  },
  {
    q: 'What is 12.5% of 400?',
    options: ['40', '50', '45', '55'],
    answer: 1,
  },
  {
    q: 'The ratio of two numbers is 3:5. If their sum is 96, find the larger number.',
    options: ['36', '60', '48', '54'],
    answer: 1,
  },
  {
    q: 'If 8 workers complete a job in 12 days, how many days will 16 workers take?',
    options: ['6', '8', '4', '10'],
    answer: 0,
  },
  {
    q: 'Find the LCM of 12, 15, and 20.',
    options: ['60', '120', '180', '240'],
    answer: 0,
  },
  {
    q: 'A shopkeeper buys an item for ₹800 and sells it for ₹960. What is the profit %?',
    options: ['15%', '18%', '20%', '25%'],
    answer: 2,
  },
  {
    q: 'If x + y = 10 and x − y = 4, what is xy?',
    options: ['18', '21', '24', '28'],
    answer: 1,
  },
  {
    q: 'Simplify: (2/3) × (9/4) ÷ (3/2)',
    options: ['1', '3/4', '4/3', '2'],
    answer: 0,
  },
  {
    q: 'The average of 5 consecutive integers starting from n is 13. What is n?',
    options: ['9', '10', '11', '12'],
    answer: 2,
  },
];

// ── 2. Logical Reasoning ─────────────────────────────────────────────────────

const LOGICAL: Question[] = [
  {
    q: 'All pens are pencils. Some pencils are erasers. Which conclusion follows? I: Some pens are erasers. II: Some erasers are pencils.',
    options: ['Only I', 'Only II', 'Both I and II', 'Neither'],
    answer: 1,
  },
  {
    q: 'Ravi is taller than Sam. Sam is shorter than Tom. Who is definitely the shortest?',
    options: ['Ravi', 'Sam', 'Tom', 'Cannot determine'],
    answer: 1,
  },
  {
    q: 'Find the odd one out: Apple, Mango, Potato, Banana',
    options: ['Apple', 'Mango', 'Potato', 'Banana'],
    answer: 2,
  },
  {
    q: 'Complete the series: 2, 6, 12, 20, 30, ?',
    options: ['40', '42', '44', '46'],
    answer: 1,
  },
  {
    q: 'A is the father of B. B is the sister of C. C is the brother of D. How is D related to A?',
    options: ['Son', 'Grandson', 'Child', 'Nephew'],
    answer: 2,
  },
  {
    q: 'In a code language, FISH is written as EHRG. How is BIRD coded?',
    options: ['AHQC', 'CJSD', 'AJQC', 'AJSC'],
    answer: 0,
  },
  {
    q: 'Choose the correct analogy: Book : Library :: Star : ?',
    options: ['Moon', 'Galaxy', 'Night', 'Sky'],
    answer: 1,
  },
  {
    q: 'Rearrange the letters "PAINS" to form a country name.',
    options: ['SPAIN', 'IRAN', 'IRAQ', 'INDIA'],
    answer: 0,
  },
  {
    q: 'A clock shows 4:20. What angle (in degrees) does the hour hand make with the minute hand?',
    options: ['5°', '10°', '15°', '20°'],
    answer: 1,
  },
  {
    q: 'Complete the series: BDF, CEG, DFH, ?',
    options: ['EGI', 'EHI', 'EFG', 'EHJ'],
    answer: 0,
  },
];

// ── 3. Verbal Ability ────────────────────────────────────────────────────────

const VERBAL: Question[] = [
  {
    q: 'Choose the correct synonym for BENEVOLENT.',
    options: ['Cruel', 'Generous', 'Angry', 'Timid'],
    answer: 1,
  },
  {
    q: 'Choose the correct antonym for VERBOSE.',
    options: ['Talkative', 'Eloquent', 'Concise', 'Loud'],
    answer: 2,
  },
  {
    q: 'Fill in the blank: She ______ been working here for five years.',
    options: ['has', 'have', 'had', 'is'],
    answer: 0,
  },
  {
    q: 'Identify the correctly spelled word:',
    options: ['Accomodation', 'Accommodation', 'Acomodation', 'Acommodation'],
    answer: 1,
  },
  {
    q: 'The professor\'s lecture was so ______ that students struggled to understand.',
    options: ['clear', 'abstruse', 'simple', 'boring'],
    answer: 1,
  },
  {
    q: 'Identify the grammatically correct sentence:',
    options: [
      "She don't want to go",
      "She doesn't wants to go",
      "She doesn't want to go",
      'She not want to go',
    ],
    answer: 2,
  },
  {
    q: 'Choose the correct meaning of the idiom "Bite the bullet".',
    options: ['To eat quickly', 'To face a difficult situation bravely', 'To avoid danger', 'To shoot'],
    answer: 1,
  },
  {
    q: 'Which of the following is the NOUN form of "Decide"?',
    options: ['Decisive', 'Decision', 'Decisively', 'Decided'],
    answer: 1,
  },
  {
    q: '"Despite the heavy rain, the team completed the marathon." What does "despite" indicate?',
    options: ['Reason', 'Contrast', 'Addition', 'Purpose'],
    answer: 1,
  },
  {
    q: 'Choose the word closest in meaning to CANDID.',
    options: ['Dishonest', 'Frank', 'Polite', 'Reserved'],
    answer: 1,
  },
];

// ── 4. Data Interpretation ───────────────────────────────────────────────────

const DATA: Question[] = [
  {
    q: 'A class of 50 students scored: 5 got A, 15 got B, 20 got C, 10 got D. What % scored B or above?',
    options: ['30%', '40%', '50%', '60%'],
    answer: 1,
  },
  {
    q: 'Sales in Jan=200, Feb=250, Mar=300, Apr=275. What is the average monthly sales?',
    options: ['250', '255', '256.25', '260'],
    answer: 2,
  },
  {
    q: 'A schedule shows: Work=40%, Sleep=30%, Entertainment=20%. For a 24-hr day, how many hours for entertainment?',
    options: ['4', '4.8', '5', '5.2'],
    answer: 1,
  },
  {
    q: 'Prices: Item A=₹120, B=₹85, C=₹200. Buy 2 of A, 3 of B, 1 of C. Total cost?',
    options: ['₹650', '₹680', '₹695', '₹720'],
    answer: 2,
  },
  {
    q: 'Profits: 2020=₹5L, 2021=₹7L, 2022=₹6L, 2023=₹9L. % increase from 2020 to 2023?',
    options: ['60%', '70%', '75%', '80%'],
    answer: 3,
  },
  {
    q: 'Monthly visitors: Jan=1200, Feb=900, Mar=1500, Apr=1800. Which month had the highest growth?',
    options: ['January', 'February', 'March', 'April'],
    answer: 2,
  },
  {
    q: 'Ratio of male to female employees is 3:2 and total = 250. How many female employees?',
    options: ['80', '90', '100', '110'],
    answer: 2,
  },
  {
    q: 'Test scores: 45, 60, 55, 70, 80, 65, 75. What is the median score?',
    options: ['60', '65', '70', '67'],
    answer: 1,
  },
  {
    q: 'A survey of 500 people: 60% prefer tea. How many prefer tea?',
    options: ['250', '275', '300', '325'],
    answer: 2,
  },
  {
    q: 'Sales grew from ₹40,000 to ₹52,000. What is the percentage growth?',
    options: ['25%', '28%', '30%', '32%'],
    answer: 2,
  },
];

// ── 5. Number Series ─────────────────────────────────────────────────────────

const NUMBER: Question[] = [
  {
    q: 'Complete the series: 3, 6, 11, 18, 27, ?',
    options: ['36', '38', '40', '42'],
    answer: 1,
  },
  {
    q: 'Complete the series: 144, 121, 100, 81, 64, ?',
    options: ['46', '47', '48', '49'],
    answer: 3,
  },
  {
    q: 'Complete the series: 2, 3, 5, 8, 13, 21, ?',
    options: ['30', '32', '34', '36'],
    answer: 2,
  },
  {
    q: 'Complete the series: 1, 4, 9, 16, 25, ?',
    options: ['32', '36', '35', '30'],
    answer: 1,
  },
  {
    q: 'Complete the series: 5, 10, 20, 40, 80, ?',
    options: ['100', '120', '150', '160'],
    answer: 3,
  },
  {
    q: 'Complete the series: 1, 1, 2, 6, 24, ?',
    options: ['48', '100', '120', '144'],
    answer: 2,
  },
  {
    q: 'Complete the series: 100, 90, 81, 73, 66, ?',
    options: ['58', '59', '60', '61'],
    answer: 2,
  },
  {
    q: 'Complete the series: 7, 14, 28, 56, ?',
    options: ['84', '98', '102', '112'],
    answer: 3,
  },
  {
    q: 'Complete the series: 3, 9, 27, 81, ?',
    options: ['162', '197', '243', '256'],
    answer: 2,
  },
  {
    q: 'Complete the series: 0, 2, 6, 12, 20, 30, ?',
    options: ['38', '40', '42', '44'],
    answer: 2,
  },
];

// ── 6. Abstract Reasoning ────────────────────────────────────────────────────

const ABSTRACT: Question[] = [
  {
    q: 'Complete the letter series: Z, X, V, T, R, ?',
    options: ['P', 'Q', 'O', 'S'],
    answer: 0,
  },
  {
    q: 'Complete the pair series: AZ, BY, CX, DW, ?',
    options: ['EV', 'EW', 'FU', 'FV'],
    answer: 0,
  },
  {
    q: 'Complete the pattern: 1A, 2B, 3C, 4D, ?',
    options: ['5E', '5F', '6E', '6F'],
    answer: 0,
  },
  {
    q: 'If \'b\' is the mirror image of \'d\', what is the mirror image of \'p\'?',
    options: ['q', 'b', 'd', 'p'],
    answer: 0,
  },
  {
    q: 'Complete the series: 2, 4, 3, 9, 4, 16, 5, ?',
    options: ['20', '25', '24', '30'],
    answer: 1,
  },
  {
    q: 'What comes next in the pattern: circle, triangle, square, circle, triangle, ?',
    options: ['Circle', 'Triangle', 'Square', 'Rectangle'],
    answer: 2,
  },
  {
    q: 'If WHITE is coded as 23-8-9-20-5, what is the code for BLACK? (A=1, B=2...)',
    options: ['2-12-1-3-10', '2-12-1-3-11', '3-12-1-3-11', '2-11-1-3-11'],
    answer: 1,
  },
  {
    q: 'Complete the series: 1, 8, 27, 64, 125, ?',
    options: ['196', '200', '216', '225'],
    answer: 2,
  },
  {
    q: 'Complete the series: CMM, DNN, EOO, FPP, ?',
    options: ['GQQ', 'GRR', 'HQQ', 'HRR'],
    answer: 0,
  },
  {
    q: 'If ROAD is coded as URDG, how is SWAN coded? (each letter +3)',
    options: ['VZDQ', 'VXDQ', 'VZCQ', 'VZDP'],
    answer: 0,
  },
];

// ── 7. Time & Work ───────────────────────────────────────────────────────────

const TIME_WORK: Question[] = [
  {
    q: 'A can do a job in 10 days, B in 15 days. How many days will they take together?',
    options: ['5', '6', '7', '8'],
    answer: 1,
  },
  {
    q: '6 workers complete a task in 8 days. How many workers are needed to finish it in 4 days?',
    options: ['10', '11', '12', '14'],
    answer: 2,
  },
  {
    q: 'A train 150 m long passes a pole in 15 seconds. What is its speed in m/s?',
    options: ['8', '10', '12', '15'],
    answer: 1,
  },
  {
    q: 'A fill pipe fills a tank in 20 min; a drain pipe empties it in 30 min. Both open — how long to fill?',
    options: ['40 min', '50 min', '60 min', '75 min'],
    answer: 2,
  },
  {
    q: 'A car covers a distance at 60 km/h in 3 hours. At 90 km/h, how long does it take?',
    options: ['1.5 h', '2 h', '2.5 h', '3 h'],
    answer: 1,
  },
  {
    q: 'A, B, C can finish work in 6, 8, 12 days. They work together for 2 days, then A leaves. How long for B and C to finish the rest? (to 1 decimal)',
    options: ['1 day', '1.2 days', '1.5 days', '2 days'],
    answer: 1,
  },
  {
    q: 'Two trains 300 km apart move toward each other at 50 km/h and 100 km/h. When do they meet?',
    options: ['1.5 h', '2 h', '2.5 h', '3 h'],
    answer: 1,
  },
  {
    q: 'Mohan does a job in 20 days. After 5 days Ramesh joins; they finish in 3 more days. How long for Ramesh alone?',
    options: ['4', '5', '6', '8'],
    answer: 1,
  },
  {
    q: 'Worker paid ₹60/hr worked 8 h/day for 5 weekdays and 4 h/day for 2 weekend days. Total earning?',
    options: ['₹2,400', '₹2,600', '₹2,880', '₹3,000'],
    answer: 2,
  },
  {
    q: '15 men complete a project in 24 days working 8 h/day. How many h/day must 18 men work to finish in 20 days?',
    options: ['6', '8', '9', '10'],
    answer: 1,
  },
];

// ── 8. Full Mock Test (20 questions — mixed) ─────────────────────────────────

const MOCK: Question[] = [
  // Quant
  {
    q: 'Find the simple interest on ₹5,000 at 8% per annum for 3 years.',
    options: ['₹1,000', '₹1,200', '₹1,500', '₹1,800'],
    answer: 1,
  },
  {
    q: 'What is the HCF of 36 and 48?',
    options: ['6', '8', '12', '16'],
    answer: 2,
  },
  // Logical
  {
    q: 'Complete the series: 1, 2, 4, 7, 11, 16, ?',
    options: ['20', '22', '23', '24'],
    answer: 1,
  },
  {
    q: 'If all roses are flowers and all flowers need water, what must be true?',
    options: ['All water is flowers', 'All roses need water', 'Some flowers are roses', 'B and C'],
    answer: 3,
  },
  // Verbal
  {
    q: 'Choose the synonym for EPHEMERAL.',
    options: ['Permanent', 'Transient', 'Ancient', 'Strong'],
    answer: 1,
  },
  {
    q: 'Identify the error: "He don\'t know the answer."',
    options: ['He', "don't", 'know', 'the answer'],
    answer: 1,
  },
  // Data
  {
    q: 'A student scored 72, 85, 90, 68 in four tests. What is his average score?',
    options: ['77.5', '78.75', '79.5', '80'],
    answer: 1,
  },
  {
    q: 'Revenue doubled from ₹2L to ₹4L over 2 years. What is the CAGR? (approx)',
    options: ['25%', '30%', '41%', '50%'],
    answer: 2,
  },
  // Number Series
  {
    q: 'Complete: 2, 5, 10, 17, 26, ?',
    options: ['35', '37', '39', '41'],
    answer: 1,
  },
  {
    q: 'Complete: 1000, 100, 10, 1, ?',
    options: ['0.01', '0.1', '0.001', '10'],
    answer: 1,
  },
  // Abstract
  {
    q: 'Complete the letter series: A, C, F, J, O, ?',
    options: ['T', 'U', 'V', 'W'],
    answer: 1,
  },
  {
    q: 'If MANGO = 13+1+14+7+15 = 50, what is GRAPE?',
    options: ['52', '56', '58', '60'],
    answer: 1,
  },
  // Time & Work
  {
    q: 'A pipe fills a tank in 12 hours. How much of the tank is filled in 4 hours?',
    options: ['1/4', '1/3', '1/2', '2/3'],
    answer: 1,
  },
  {
    q: 'Speed of a boat in still water is 15 km/h; river current is 3 km/h. Speed downstream?',
    options: ['12 km/h', '15 km/h', '18 km/h', '21 km/h'],
    answer: 2,
  },
  // Quant
  {
    q: 'A circle has radius 7 cm. What is its circumference? (π ≈ 22/7)',
    options: ['22 cm', '44 cm', '66 cm', '88 cm'],
    answer: 1,
  },
  {
    q: 'If 3x + 5 = 20, what is x?',
    options: ['3', '5', '6', '4'],
    answer: 1,
  },
  // Logical
  {
    q: 'Statement: No cats are dogs. Some dogs are animals. Conclusion: No cats are animals.',
    options: ['Definitely true', 'Definitely false', 'Possibly true', 'Cannot determine'],
    answer: 3,
  },
  {
    q: 'Find the odd one out: 121, 144, 169, 196, 225, 256, 289',
    options: ['196', '225', '256', 'None — all are perfect squares'],
    answer: 3,
  },
  // Verbal
  {
    q: 'Choose the correct preposition: She is good ______ mathematics.',
    options: ['in', 'at', 'on', 'with'],
    answer: 1,
  },
  // Mixed
  {
    q: 'A shopkeeper gives 20% discount on ₹1,500. What is the selling price?',
    options: ['₹1,100', '₹1,200', '₹1,300', '₹1,400'],
    answer: 1,
  },
];

// ── Exported test registry ───────────────────────────────────────────────────

export const TESTS: AptitudeTest[] = [
  {
    id: 'quant',
    emoji: '🔢',
    title: 'Quantitative Aptitude',
    desc: 'Master arithmetic, percentages, ratios, and algebra — the foundation of every competitive exam.',
    careerTag: 'Best for Finance & Banking',
    minutes: 12,
    questions: QUANT,
  },
  {
    id: 'logical',
    emoji: '🧩',
    title: 'Logical Reasoning',
    desc: 'Sharpen deductive thinking with syllogisms, analogies, series completion, and lateral puzzles.',
    careerTag: 'Best for Consulting & Law',
    minutes: 12,
    questions: LOGICAL,
  },
  {
    id: 'verbal',
    emoji: '📖',
    title: 'Verbal Ability & English',
    desc: 'Build reading comprehension, vocabulary, grammar, and verbal reasoning for CAT/GATE/SSC.',
    careerTag: 'Best for MBA & Communications',
    minutes: 12,
    questions: VERBAL,
  },
  {
    id: 'data',
    emoji: '📊',
    title: 'Data Interpretation',
    desc: 'Decode tables, bar charts, and pie charts quickly — critical for placements and CAT DI section.',
    careerTag: 'Best for Analytics & Tech',
    minutes: 15,
    questions: DATA,
  },
  {
    id: 'number',
    emoji: '🔣',
    title: 'Number Series & Patterns',
    desc: 'Identify hidden patterns, arithmetic progressions, and geometric sequences under time pressure.',
    careerTag: 'Best for Engineering Exams',
    minutes: 10,
    questions: NUMBER,
  },
  {
    id: 'abstract',
    emoji: '🔍',
    title: 'Abstract & Spatial Reasoning',
    desc: 'Decode visual patterns, symbol codes, and abstract relationships — tested in UPSC, GMAT, and IQ assessments.',
    careerTag: 'Best for Government & Research',
    minutes: 12,
    questions: ABSTRACT,
  },
  {
    id: 'time-work',
    emoji: '⏱️',
    title: 'Time, Speed & Work',
    desc: 'Solve complex time-distance-speed and work-rate problems that appear in every major placement test.',
    careerTag: 'Best for Core Engineering',
    minutes: 12,
    questions: TIME_WORK,
  },
  {
    id: 'mock',
    emoji: '🏆',
    title: 'Full Competitive Mock',
    desc: 'A 20-question mixed battery that simulates the pressure and breadth of real placement and exam conditions.',
    careerTag: 'Complete Exam Simulation',
    minutes: 25,
    questions: MOCK,
  },
];
