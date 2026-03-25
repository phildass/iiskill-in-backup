import { TriLevelLandingPage } from '@iiskills/ui';

export default function Home() {
  return (
    <TriLevelLandingPage
      appId="learn-physics"
      appName="Master the Laws of the Universe ⚛️"
      headline="Understand How the Universe Works"
      subheadline="From classical mechanics to quantum physics — build deep, intuitive understanding of the physical world."
      features={[
        { emoji: '🔩', title: 'Classical Mechanics', description: 'Master Newton\'s laws, forces, motion, energy, and the foundations of physical analysis' },
        { emoji: '🌡️', title: 'Thermodynamics', description: 'Understand heat, energy transfer, entropy, and the laws governing all physical processes' },
        { emoji: '⚡', title: 'Electromagnetism', description: 'Explore electric fields, magnetic forces, circuits, and Maxwell\'s equations' },
        { emoji: '🌊', title: 'Waves & Optics', description: 'Study wave phenomena, sound, light, reflection, refraction, and optical systems' },
        { emoji: '⚛️', title: 'Quantum Physics', description: 'Discover the bizarre world of quantum mechanics, uncertainty, and particle-wave duality' },
        { emoji: '🌌', title: 'Modern Physics', description: 'Explore special relativity, nuclear physics, and the cutting edge of physical science' },
      ]}
      isFree={true}
    />
  );
}
