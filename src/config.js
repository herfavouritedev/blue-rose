/**
 * Central personal configuration for Arushi's Blue Garden.
 * Edit names, dates, messages, lily palette, gallery photos, audio, or password hash here.
 */
export const CONFIG = {
  herName: 'Arushi',
  signature: '— Kishan',

  // ISO date of when it all began (YYYY-MM-DD)
  anniversaryDate: '2024-03-19',

  // SHA-256 hex digest of normalized password (default: "19032024", i.e. 19 March 2024).
  passwordHash: '55794be0f543e8138c175b81b680cf15d7f56e75acb2fac0ba05a762ef853b3d',

  // Lily colour option: 'white' (ice-blue shaded white with golden stamens) | 'pink'
  lilyColor: 'white',

  gate: {
    eyebrow: 'A Private Royal Garden',
    title: 'For my Queen.',
    subtitle: 'Enter our date.',
    placeholder: 'DDMMYYYY',
    buttonText: 'Unlock the Garden',
    wrongHint: 'Hint: the day it all began 💙',
  },

  introLine: 'Arushi, this is for you...',

  // Heartfelt letter lines (exact intended meaning & warmth)
  heartfeltLines: [
    'Thank you for showing me all your love and for trusting me to be your partner.',
    'You are so beautiful, Arushi, and I never want to lose you, in any condition.',
    'This was made specially for you, because you love blue roses and lilies.',
    'Forever yours. 💙',
  ],

  closingLine: 'A special gift for you, my honey',

  // Revealed when tapping the royal crown 3 times
  crownSecret: 'You are my forever, my Queen Arushi. Every heartbeat belongs to you. 💙',

  // Artist spotlight & links
  artist: {
    message: 'I love my artist.. you are the best.. 🎨💙',
    instagramHandle: '@arushiandart',
    instagramUrl: 'https://www.instagram.com/arushiandart/',
    websiteLabel: 'arushikharra.store',
    websiteUrl: 'https://arushikharra.store/',
  },

  // Photos placed in public/ (gracefully hides gallery if folder/images are absent)
  photos: [
    { src: './img1.jpg', alt: 'Arushi portrait 1' },
    { src: './img2.jpg', alt: 'Arushi portrait 2' },
    { src: './img3.jpg', alt: 'Arushi portrait 3' },
    { src: './img4.jpg', alt: 'Arushi portrait 4' },
    { src: './img5.jpg', alt: 'Arushi portrait 5' },
    { src: './img6.jpg', alt: 'Arushi portrait 6' },
    { src: './img7.jpg', alt: 'Arushi portrait 7' },
  ],

  // User-supplied music file in public/audio/music.mp3 (plays on repeat when toggled on)
  customAudioPath: './audio/music.mp3',
};
