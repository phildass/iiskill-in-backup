import { TriLevelLandingPage } from '@iiskills/ui';

export default function Home() {
  return (
    <TriLevelLandingPage
      appId="learn-developer"
      appName="Build the Web of Tomorrow 💻"
      headline="From Zero to Full-Stack Developer"
      subheadline="Learn modern web development with the tools used by professional developers at top companies worldwide."
      features={[
        { emoji: '🌐', title: 'HTML & CSS Mastery', description: 'Build semantic, accessible, responsive layouts with modern HTML5 and CSS3 techniques' },
        { emoji: '⚡', title: 'JavaScript & TypeScript', description: 'Master JS fundamentals, ES6+, async programming, and typed development with TypeScript' },
        { emoji: '⚛️', title: 'React & Next.js', description: 'Build fast, SEO-friendly web apps with the most popular frontend frameworks in the industry' },
        { emoji: '🖥️', title: 'Backend Development', description: 'Create APIs, handle authentication, and build server-side logic with Node.js and Express' },
        { emoji: '🗄️', title: 'Databases & SQL', description: 'Design schemas, write queries, and work with relational and non-relational databases' },
        { emoji: '🚀', title: 'DevOps & Deployment', description: 'Deploy apps to the cloud, manage CI/CD pipelines, and monitor production systems' },
      ]}
      isFree={false}
    />
  );
}
