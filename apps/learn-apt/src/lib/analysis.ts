/**
 * getAIAnalysis — pre-written career insights keyed by test + score bracket.
 *
 * Returns a professional, personalised analysis under 200 words.
 * Bracket thresholds: High ≥ 70 %, Medium 40–69 %, Low < 40 %.
 *
 * Designed as a drop-in for a future real AI call — replace the return value
 * with an API response once the LLM integration is live.
 */

type Bracket = 'high' | 'medium' | 'low';

function bracket(score: number, total: number): Bracket {
  const pct = (score / total) * 100;
  if (pct >= 70) return 'high';
  if (pct >= 40) return 'medium';
  return 'low';
}

const INSIGHTS: Record<string, Record<Bracket, string>> = {
  quant: {
    high: `Outstanding quantitative performance! You demonstrate strong numerical intuition — a critical edge for roles in investment banking, financial analysis, and data science. Your ability to work with ratios, percentages, and algebraic relationships places you in the top tier of placement candidates. Next step: tackle advanced CAT QA mocks to push your percentile above 95. Roles at Goldman Sachs, TCS, and Deloitte actively screen for this exact skillset.`,
    medium: `Solid foundation in quantitative reasoning. You handle straightforward calculations well but may slow on multi-step problems under exam pressure. Focus on strengthening percentage-ratio chains and LCM/HCF shortcuts. A targeted 2-week sprint on Arun Sharma's QA module should push you into the high bracket. Finance and analytics roles remain well within reach — consistency is the final step.`,
    low: `Your quantitative skills need focused attention before competitive exams. The good news: this is the most improvable section with structured practice. Start with basic arithmetic drills, then build to percentages and ratios. Dedicate 30 minutes daily for 3 weeks and retake this test — most students see a 30–40 point jump. Every top scorer started exactly where you are now.`,
  },
  logical: {
    high: `Exceptional logical reasoning! You excel at deductive analysis, pattern recognition, and structured problem-solving — the exact cognitive profile sought by management consulting firms (McKinsey, BCG, Bain) and top law schools. Your syllogism and analogy accuracy suggests strong GMAT Verbal and LSAT readiness. Consider channelling this strength toward case interview preparation.`,
    medium: `Good logical instincts with room for precision. You navigate analogies and odd-one-out questions confidently but may hesitate on multi-statement syllogisms. Practice Venn diagram-based logic problems and clock/direction puzzles to sharpen your edge. Consulting and product management roles look specifically for this reasoning style — you are closer than you think.`,
    low: `Logical reasoning is a learnable skill, not an innate talent. Begin with simple statement-conclusion problems and build to multi-premise syllogisms over 2 weeks. Use flashcard drilling for analogy patterns (Quora → Library : Books). Many UPSC and SSC toppers found this to be their initial weak spot. Consistent daily practice of 20 questions will create a visible shift within a month.`,
  },
  verbal: {
    high: `Excellent verbal command! Your vocabulary depth and grammatical precision set you apart for MBA programs, content strategy, and communications leadership. CAT Verbal Ability, GMAT Verbal, and GRE scores in your demographic are typically 90th percentile+. Leverage this by targeting reading-heavy roles: product marketing, policy writing, or journalism at major publications.`,
    medium: `Competent verbal skills with a clear path forward. You handle grammar rules well but may misfire on advanced vocabulary (abstruse, ephemeral) under time pressure. Read one editorial from The Hindu or The Economist daily — this single habit accounts for most verbal score improvements in 6 weeks. MBA and communications roles are a strong fit once you sharpen this edge.`,
    low: `Verbal ability is the most transferable professional skill. Start with a daily word list (10 new words with context sentences), then move to reading comprehension timed drills. Focus on identifying contrast keywords (despite, however, yet) which carry most RC question answers. Your score will improve significantly with 4 weeks of structured practice — English fluency unlocks every career door.`,
  },
  data: {
    high: `Top-tier data interpretation! You can extract insights from complex datasets rapidly and accurately — the defining skill for data analytics, business intelligence, and product management. FAANG companies, consulting firms, and fintech startups prioritise exactly this capability in technical interviews. Consider building a portfolio of data projects (Kaggle, GitHub) to complement this quantitative edge.`,
    medium: `Good data reading skills with speed as the area to improve. You identify trends correctly but may take slightly longer than optimal on chart-based questions. Practice reading pie charts and bar graphs for patterns within 90 seconds — the time constraint is often the differentiator at top companies. Analytics and BI roles at mid-size firms are an excellent immediate fit.`,
    low: `Data interpretation is a high-demand, high-reward skill to develop. Begin by practising simple percentage extraction from bar charts, then progress to multi-table comparisons. The key insight: always identify the question before looking at the data. Two weeks of daily practice with Economic Survey data tables will give you both skill and real-world context employers love.`,
  },
  number: {
    high: `Superb number pattern recognition! This skill underlies algorithmic thinking, competitive programming, and quantitative research. If you enjoy sequences and series, consider exploring combinatorics and probability — the natural next level. Software engineering and data science interview rounds at Google and Amazon include number pattern problems at exactly this difficulty.`,
    medium: `Solid series recognition with occasional hesitation on multi-rule patterns (Fibonacci + offset combinations). Focus on identifying the second-order difference technique — it unlocks 80% of difficult series problems. Engineering entrance exams (JEE, GATE) and software placement rounds rely heavily on this exact pattern. A focused 1-week drill will consolidate your skills.`,
    low: `Number series mastery is achievable through pattern catalogue building. Study and memorise: arithmetic series, geometric series, squares, cubes, primes, and Fibonacci. Once you can identify the family of a series within 5 seconds, the answer follows naturally. Start with 10 easy examples daily and graduate to mixed difficulty by week 2. Engineering and tech careers reward this precision.`,
  },
  abstract: {
    high: `Outstanding abstract reasoning — you think in systems and symbols, not just words or numbers. This rare cognitive profile is actively sought in UX research, product design, and quantitative roles at tech companies. GMAT Integrated Reasoning and IQ-based hiring assessments (used by Google, Jane Street) align closely with your demonstrated strengths. Explore roles where structural thinking drives decisions.`,
    medium: `Good abstract thinking with scope to systematise your approach. You identify most letter and symbol patterns but may slow on multi-layer encodings. Build a mental toolkit: always check +1/−1 shifts, alternating patterns, and positional rules first. Roles in software architecture, UX design, and data modelling are excellent fits for this evolving strength.`,
    low: `Abstract reasoning improves rapidly with deliberate pattern exposure. Start with simple letter shift series (A→C→E), then try dual-rule patterns (letter + number combined). The key is building a mental "pattern library" — once you have ~10 pattern types memorised, most test questions map to one of them. Government exam candidates who focus here see consistent score jumps within 3 weeks.`,
  },
  'time-work': {
    high: `Excellent command of time, speed, and work problems — the backbone of core engineering and operations analysis. Your approach to multi-agent work problems and pipe/cistern scenarios reflects the systematic thinking valued in mechanical, civil, and industrial engineering roles. GATE exam and PSU recruitment specifically weight these skills. You are well-positioned for production planning and operations management.`,
    medium: `Solid grasp of individual time-work scenarios with room to improve on combined-agent and multi-step problems. Master the "LCM method" for work problems — it reduces 3-step calculations to a single step. Once internalised, your accuracy on the hard bracket should match your current performance on the medium level. Core engineering and operations roles are a clear strength area.`,
    low: `Time and work problems have a powerful shortcut system that makes them tractable once learnt. Focus first on the "efficiency = 1/days" framework, then practice combining two workers before tackling three-agent problems. Speed-distance problems follow once you are comfortable with proportional reasoning. A structured 2-week focus will make this your most improved section — guaranteed.`,
  },
  mock: {
    high: `Exceptional full-spectrum aptitude! Scoring this high on a mixed mock indicates strong cross-domain readiness for placement season. You demonstrate consistency across quant, verbal, logical, and data — the exact profile that IIMs, top MNCs, and Tier-1 product companies look for. Your priority now is mock interview practice and group discussion preparation to complete your placement readiness.`,
    medium: `Strong mixed performance — you have domain competence across most areas with 1–2 areas of inconsistency. Identify your lowest-scoring question types from this mock and target them with 1 week of focused drills. Placement-ready students typically reach 75%+ on mixed mocks before interview season. You are on track — a few targeted sessions will push you across that threshold.`,
    low: `A mixed mock is the best diagnostic tool — it shows exactly where to invest your preparation time. Review every wrong answer carefully: was it a knowledge gap, a calculation error, or a time management issue? Each has a different fix. Prioritise your two weakest domains for the next 2 weeks. Most students improve 20–30 points on their second full mock after this targeted approach.`,
  },
};

/** Fallback insight for any test ID not in the registry. */
const DEFAULT_INSIGHT: Record<Bracket, string> = {
  high: `Excellent score! You have demonstrated strong aptitude in this domain. Continue building on this foundation with advanced practice to maximise your performance in competitive exams and placements.`,
  medium: `Good effort! You have a solid base to build on. Identify the question types you found most challenging and target them with focused practice over the next two weeks. Consistent effort will move you into the high bracket.`,
  low: `Every expert was once a beginner. Focus on the fundamentals of this topic first, then build to timed practice. Regular daily drills of 20–30 questions will show measurable improvement within 3 weeks. Keep going!`,
};

/**
 * Returns a pre-written career analysis paragraph based on the test result.
 *
 * @param score   Raw score (number of correct answers)
 * @param total   Total number of questions in the test
 * @param testId  The test's id string (e.g. 'quant', 'logical')
 */
export function getAIAnalysis(score: number, total: number, testId: string): string {
  const b = bracket(score, total);
  const insights = INSIGHTS[testId] ?? DEFAULT_INSIGHT;
  return insights[b];
}
