'use client';

import Image from 'next/image';
import { useState, useEffect } from 'react';

/**
 * Image assignments for each app.
 * First image is the hero image; remaining are secondary images.
 *
 * Main app: iiskills-main-hero.jpg is the hero + secondary variety images.
 * Learn-* apps: hero.jpg is always the hero image.
 */
const APP_IMAGE_ASSIGNMENTS: Record<string, string[]> = {
  main: [
    'iiskills-main-hero.jpg',
    'iiskills-main1.jpg',
    'iiskills-main2.jpg',
    'iiskills-main3.jpg',
    'iiskills-main4.jpg',
    'iiskills-main5.jpg',
    'iiskills-main6.jpg',
    'iiskills-main7.jpg',
    'iiskills-main8.jpg',
    'iiskills-main9.jpg',
    'iiskills-main10.jpg',
    'iiskills-main-wm2.jpg',
    'cover-main-hero.jpg',
    'main-hero.jpg',
  ],
  'learn-developer': ['hero.jpg', 'iiskills-dev-cman.jpg', 'iiskills-dev-couple.jpg'],
  'learn-management': ['hero.jpg', 'iiskills-mgmt-mgrs.jpg', 'iiskills-mgmt-mgrs2.jpg'],
  'learn-ai': [
    'hero.jpg',
    'iiskills-ai-cafe.jpg',
    'iiskills-ai-sar.png',
    'iiskills-ai-fl.jpg',
    'iiskills-ai-h.jpg',
    'iiskills-ai-wm.jpg',
    'iiskills-ai-wm4.jpg',
    'iiskills-ai-wm5.jpg',
  ],
  'learn-math': ['hero.jpg', 'iiskills-math-egirl.jpg', 'iiskills-math-mgirl.jpg'],
  'learn-physics': ['hero.jpg', 'iiskills-physics-eman.jpg', 'iiskills-physics-girls.jpg'],
  'learn-chemistry': ['hero.jpg', 'iiskills-chem-labman.jpg', 'iiskills-chem-lwoman.jpg'],
  'learn-geography': ['hero.jpg', 'iiskills-geo-road.jpg', 'iiskills-geo-tour.jpg'],
  'learn-pr': ['hero.jpg', 'iiskills-pr-girl.jpg', 'iiskills-pr-media.jpg'],
  'learn-apt': ['hero.jpg', 'iiskills-apt-boyu.jpg', 'iiskills-apt-girl.jpg'],
};

/**
 * Returns the ordered list of image filenames for the given app.
 * The first entry is always the hero image.
 */
export function getHeroImagesForApp(appId: string): string[] {
  const images = APP_IMAGE_ASSIGNMENTS[appId] ?? ['hero1.jpg', 'hero2.jpg', 'hero3.jpg'];
  const heroJpgIndex = images.findIndex((img) => img.toLowerCase() === 'hero.jpg');
  if (heroJpgIndex > 0) {
    return [
      images[heroJpgIndex],
      ...images.slice(0, heroJpgIndex),
      ...images.slice(heroJpgIndex + 1),
    ];
  }
  return images;
}

/** Returns a random secondary (non-hero) image filename for the given app. */
export function getRandomSecondaryImage(appId: string): string {
  const images = getHeroImagesForApp(appId);
  const secondary = images.slice(1);
  if (secondary.length === 0) return images[0];
  return secondary[Math.floor(Math.random() * secondary.length)];
}

export interface HeroProps {
  appId: string;
  children?: React.ReactNode;
  className?: string;
  heroHeight?: string;
  noOverlay?: boolean;
  overlayOpacity?: string;
}

/**
 * Hero component – renders a full-viewport-height section with a background
 * photo loaded from the app's own `public/images/` folder.
 *
 * Children are bottom-aligned over the image.
 *
 * **Setup requirement**: The consuming app must place its hero images in
 * `public/images/` and its `appId` must be listed in `APP_IMAGE_ASSIGNMENTS`
 * above. Images are served via Next.js's static file serving.
 */
export default function Hero({
  appId,
  children,
  className = '',
  heroHeight = '70vh',
  noOverlay = false,
  overlayOpacity = 'bg-black/40',
}: HeroProps) {
  const [heroImage, setHeroImage] = useState<string | null>(null);

  useEffect(() => {
    const images = getHeroImagesForApp(appId);
    setHeroImage(images[0]);
  }, [appId]);

  return (
    <section
      className={`relative w-full overflow-hidden ${className}`}
      style={{ height: heroHeight, minHeight: '500px' }}
    >
      {heroImage && (
        <div className="absolute inset-0 z-0">
          <Image
            src={`/images/${heroImage}`}
            alt="Hero background"
            fill
            className="object-cover"
            style={{ objectPosition: '50% 30%' }}
            sizes="100vw"
            priority
          />
        </div>
      )}

      {!noOverlay && (
        <div className={`absolute inset-0 ${overlayOpacity} z-10`} aria-hidden="true" />
      )}

      <div className="relative z-20 h-full flex items-end pb-12 md:pb-16 lg:pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">{children}</div>
      </div>
    </section>
  );
}

export interface SecondaryImageProps {
  appId: string;
  alt?: string;
  className?: string;
}

/**
 * SecondaryImage – renders a randomly selected non-hero image for the given app.
 * Useful for content sections below the hero.
 */
export function SecondaryImage({ appId, alt, className = '' }: SecondaryImageProps) {
  const [secondImage, setSecondImage] = useState<string | null>(null);

  useEffect(() => {
    setSecondImage(getRandomSecondaryImage(appId));
  }, [appId]);

  if (!secondImage) return null;

  return (
    <div className={`relative rounded-xl overflow-hidden shadow-2xl ${className}`}>
      <Image
        src={`/images/${secondImage}`}
        alt={alt ?? 'Learning platform illustration'}
        fill
        className="object-cover"
        sizes="(max-width: 768px) 100vw, 50vw"
      />
    </div>
  );
}
