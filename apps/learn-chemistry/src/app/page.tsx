import { TriLevelLandingPage } from '@iiskills/ui';

export default function Home() {
  return (
    <TriLevelLandingPage
      appId="learn-chemistry"
      appName="Decode the Science of Matter 🧪"
      headline="Explore the Building Blocks of Reality"
      subheadline="From atoms and molecules to reactions and materials — chemistry shapes everything around us."
      features={[
        { emoji: '⚛️', title: 'Atomic Theory', description: 'Understand atomic structure, electron configuration, and the periodic table\'s deep patterns' },
        { emoji: '🔗', title: 'Chemical Bonding', description: 'Master ionic, covalent, and metallic bonds and how they determine material properties' },
        { emoji: '🧬', title: 'Organic Chemistry', description: 'Explore carbon compounds, functional groups, reactions, and the chemistry of life' },
        { emoji: '🏗️', title: 'Inorganic Chemistry', description: 'Study coordination compounds, transition metals, and non-organic chemical systems' },
        { emoji: '📈', title: 'Physical Chemistry', description: 'Connect thermodynamics, kinetics, and quantum mechanics to chemical phenomena' },
        { emoji: '🔬', title: 'Analytical Chemistry', description: 'Learn techniques for identifying and quantifying chemical substances in samples' },
      ]}
      isFree={true}
    />
  );
}
