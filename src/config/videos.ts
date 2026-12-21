/**
 * Centralized video configuration system.
 * All cinematic video sources are defined here.
 * To swap a video, change its `src` — components stay untouched.
 *
 * Sources: Pexels (royalty-free, no attribution required for free tier).
 * HD mp4 direct links via Pexels CDN.
 */

export interface VideoConfig {
  /** Primary video source URL */
  src: string;
  /** Fallback image if video fails to load */
  poster: string;
  /** Accessible description */
  alt: string;
  /** Section this video belongs to */
  section: string;
}

export const VIDEOS = {
  /**
   * Hero section — full viewport cinematic backdrop.
   */
  hero: {
    src: "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260713_162101_0d7498c5-29bb-47bf-a99f-2773c0a880a9.mp4",
    poster: "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260713_140344_79e1296a-86d7-43fd-9b5f-63ffe560f291.png&w=1280&q=85",
    alt: "Cinematic pet care background",
    section: "hero",
  },

  /**
   * Pet profile section — close-up of a Border Collie.
   */
  petProfile: {
    src: "https://videos.pexels.com/video-files/4498198/4498198-hd_1920_1080_24fps.mp4",
    poster: "https://images.pexels.com/videos/4498198/free-video-4498198.jpg",
    alt: "Close-up of a dog looking at the camera",
    section: "pet-profile",
  },

  /**
   * Health / timeline section — veterinarian examining an animal.
   */
  health: {
    src: "https://videos.pexels.com/video-files/6235243/6235243-hd_1920_1080_24fps.mp4",
    poster: "https://images.pexels.com/videos/6235243/free-video-6235243.jpg",
    alt: "Veterinarian performing a health examination on a dog",
    section: "health",
  },

  /**
   * AI features section — cat close-up, cinematic.
   */
  aiFeatures: {
    src: "https://videos.pexels.com/video-files/4870158/4870158-hd_1920_1080_25fps.mp4",
    poster: "https://images.pexels.com/videos/4870158/free-video-4870158.jpg",
    alt: "Close-up cinematic shot of a cat",
    section: "ai-features",
  },

  /**
   * Adoption section — shelter animals waiting for a home.
   */
  adoption: {
    src: "https://videos.pexels.com/video-files/7210271/7210271-hd_1920_1080_25fps.mp4",
    poster: "https://images.pexels.com/videos/7210271/free-video-7210271.jpg",
    alt: "Dog at an animal shelter looking toward the camera",
    section: "adoption",
  },

  /**
   * Network / map section — pets interacting with owners outdoors.
   */
  network: {
    src: "https://videos.pexels.com/video-files/3195394/3195394-hd_1920_1080_25fps.mp4",
    poster: "https://images.pexels.com/videos/3195394/free-video-3195394.jpg",
    alt: "Person walking their dog on a city street",
    section: "network",
  },

  /**
   * Donations section — rescue animal being cared for.
   */
  donations: {
    src: "https://videos.pexels.com/video-files/4588027/4588027-hd_1920_1080_25fps.mp4",
    poster: "https://images.pexels.com/videos/4588027/free-video-4588027.jpg",
    alt: "Animal rescue worker caring for a dog",
    section: "donations",
  },

  /**
   * Food scanner section — pet eating, close-up.
   */
  foodScanner: {
    src: "https://videos.pexels.com/video-files/4587994/4587994-hd_1920_1080_25fps.mp4",
    poster: "https://images.pexels.com/videos/4587994/free-video-4587994.jpg",
    alt: "Dog eating from a bowl",
    section: "food-scanner",
  },
} satisfies Record<string, VideoConfig>;

export type VideoKey = keyof typeof VIDEOS;
