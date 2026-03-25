import { TriLevelLandingPage } from '@iiskills/ui';

export default function Home() {
  return (
    <TriLevelLandingPage
      appId="learn-geography"
      appName="Discover Our World 🌍"
      headline="Explore the Earth and Its People"
      subheadline="From mountain ranges to monsoons, from cities to civilizations — understand the world we live in."
      features={[
        { emoji: '🏔️', title: 'Physical Geography', description: 'Understand landforms, rivers, glaciers, and the geological forces shaping our planet' },
        { emoji: '🌆', title: 'Human Geography', description: 'Explore population, urbanization, cultural patterns, and human settlement across the world' },
        { emoji: '🌿', title: 'Environmental Geography', description: 'Study ecosystems, biodiversity, environmental change, and sustainability challenges' },
        { emoji: '🗺️', title: 'Map Skills & GIS', description: 'Master map reading, projections, coordinates, and modern geographic information systems' },
        { emoji: '🌧️', title: 'Climate & Weather', description: 'Understand atmospheric systems, climate zones, monsoons, and global weather patterns' },
        { emoji: '🌐', title: 'Geopolitics', description: 'Analyse political boundaries, international relations, and geographic influences on world affairs' },
      ]}
      isFree={true}
    />
  );
}
