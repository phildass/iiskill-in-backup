import { TriLevelLandingPage } from '@iiskills/ui';

export default function Home() {
  return (
    <TriLevelLandingPage
      appId="learn-management"
      appName="Lead, Manage & Succeed 💼"
      headline="Become the Leader Every Team Needs"
      subheadline="From leadership fundamentals to advanced strategy — build the management skills that drive real business results."
      features={[
        { emoji: '👑', title: 'Leadership & Influence', description: 'Develop authentic leadership style, motivate teams, and influence outcomes across your organisation' },
        { emoji: '⚙️', title: 'Operations Management', description: 'Optimise processes, manage supply chains, and drive operational excellence in any industry' },
        { emoji: '💰', title: 'Finance for Managers', description: 'Read financial statements, manage budgets, and make data-driven business decisions' },
        { emoji: '🗺️', title: 'Business Strategy', description: 'Create competitive strategies, analyse markets, and build sustainable business models' },
        { emoji: '👥', title: 'HR & People Management', description: 'Master recruitment, performance management, team development, and organisational culture' },
        { emoji: '🏢', title: 'Organisational Behaviour', description: 'Understand group dynamics, change management, and how organisations function at every level' },
      ]}
      isFree={false}
    />
  );
}
