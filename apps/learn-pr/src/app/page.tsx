import { TriLevelLandingPage } from '@iiskills/ui';

export default function Home() {
  return (
    <TriLevelLandingPage
      appId="learn-pr"
      appName="Master Public Relations 📣"
      headline="Build Brands. Shape Narratives. Drive Impact."
      subheadline="From media strategy to crisis management — become the communications professional every organisation needs."
      features={[
        { emoji: '📢', title: 'PR Strategy', description: 'Design and execute comprehensive PR campaigns aligned to organisational goals and audiences' },
        { emoji: '📰', title: 'Media Relations', description: 'Build journalist relationships, craft press releases, and secure impactful media coverage' },
        { emoji: '🚨', title: 'Crisis Management', description: 'Protect reputation during crises with rapid-response planning and stakeholder communication' },
        { emoji: '🏷️', title: 'Brand Building', description: 'Develop brand voice, positioning, and storytelling that resonates with target audiences' },
        { emoji: '💻', title: 'Digital PR', description: 'Leverage social media, influencers, and online platforms for modern public relations campaigns' },
        { emoji: '🎯', title: 'Campaign Management', description: 'Plan, execute, and measure integrated communications campaigns for measurable results' },
      ]}
      isFree={false}
    />
  );
}
