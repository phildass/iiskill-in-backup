import { TriLevelLandingPage } from '@iiskills/ui';

export default function Home() {
  return (
    <TriLevelLandingPage
      appId="learn-ai"
      appName="Master Artificial Intelligence 🤖"
      headline="Master Artificial Intelligence. Build the Future."
      subheadline="From foundational concepts to production-ready systems — become the AI professional every organisation is hiring for."
      features={[
        { emoji: '🤖', title: 'AI Foundations',             description: 'Understand how AI works — from machine learning basics to neural networks and deep learning concepts' },
        { emoji: '📊', title: 'Data & Analytics',           description: 'Master data preprocessing, feature engineering, and statistical analysis for real-world AI projects' },
        { emoji: '🧠', title: 'Machine Learning',           description: 'Build supervised and unsupervised models, tune hyperparameters, and evaluate performance rigorously' },
        { emoji: '🗣️', title: 'Natural Language Processing', description: 'Work with text data, build chatbots, and apply transformer-based models like GPT and BERT' },
        { emoji: '👁️', title: 'Computer Vision',            description: 'Process images and video — object detection, segmentation, and real-time visual AI pipelines' },
        { emoji: '🚀', title: 'AI in Production',           description: 'Deploy models to the cloud, monitor drift, and maintain reliable AI systems at scale' },
      ]}
      isFree={false}
      sampleUrl="/sample"
    />
  );
}

