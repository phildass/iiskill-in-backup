import { TriLevelLandingPage } from '@iiskills/ui';

export default function Home() {
  return (
    <TriLevelLandingPage
      appId="learn-apt"
      appName="Sharpen Your Aptitude 🧠"
      headline="Ace Every Competitive Exam"
      subheadline="Build razor-sharp reasoning, quantitative, and verbal skills to excel in any competitive or placement test."
      features={[
        { emoji: '🔢', title: 'Quantitative Aptitude', description: 'Master arithmetic, algebra, percentages, ratios, time-and-work, and number systems' },
        { emoji: '🧩', title: 'Logical Reasoning', description: 'Develop critical thinking with syllogisms, analogies, series completion, and puzzles' },
        { emoji: '📖', title: 'Verbal Ability', description: 'Strengthen reading comprehension, vocabulary, grammar, and verbal reasoning skills' },
        { emoji: '📊', title: 'Data Interpretation', description: 'Analyse tables, charts, graphs, and data sets quickly and accurately under exam conditions' },
        { emoji: '🔍', title: 'Pattern Recognition', description: 'Spot sequences, visual patterns, and abstract relationships to solve non-verbal questions' },
        { emoji: '⏱️', title: 'Timed Mock Tests', description: 'Practice with full-length timed tests simulating real exam pressure and conditions' },
      ]}
      isFree={true}
    />
  );
}
