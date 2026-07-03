export type LetterTheme = 
  | 'parchment' 
  | 'midnight-rose' 
  | 'cherry-blossom' 
  | 'starlit-garden'
  | 'vintage-memoir'
  | 'ethereal-fog'
  | 'lavender-mist'
  | 'autumn-amber';

export type SealType = 'rose' | 'heart' | 'star' | 'feather' | 'bloom';

export type SealColor = 
  | '#9f1239' // Crimson
  | '#0f766e' // Forest
  | '#5b21b6' // Lavender
  | '#1e3a8a' // Sapphire
  | '#7c2d12' // Amber
  | '#065f46' // Emerald Green
  | '#1c1917' // Midnight Black
  | '#db2777' // Rose Gold
  | '#ca8a04' // Sunshine Yellow
  | '#4c1d95'; // Royal Purple

export type KeepsakeType = 'library' | 'coffee' | 'rain' | 'stars' | 'walk';

export type StationeryAccent = 'none' | 'pressed-lavender' | 'gold-foil' | 'tea-stain';

export interface LetterData {
  recipient: string;
  sender: string;
  text: string;
  theme: LetterTheme;
  seal: SealType;
  sealColor: SealColor;
  font: 'serif' | 'script' | 'cursive';
  musicEnabled: boolean;
  keepsake: KeepsakeType;
  accent: StationeryAccent;
  waterCount: number;
}

// User Profile interface
export interface User {
  id: string;
  name: string;
  gender: string;
  zodiac: string;
  mbti: string;
  interested: string;
  birthdate: string;
  bio: string;
  avatar: string;
  createdAt: string;
}

// Comment and Reply interfaces
export interface Reply {
  id: string;
  authorId: string;
  authorName: string;
  text: string;
  createdAt: string;
  likes: string[]; // List of user IDs who liked
}

export interface Comment {
  id: string;
  authorId: string;
  authorName: string;
  text: string;
  createdAt: string;
  likes: string[]; // List of user IDs who liked
  replies: Reply[];
}

// Social Media-enabled Love Letter interface
export interface SocialLetter {
  id: string;
  recipient: string;
  sender: string;
  authorId: string;
  authorName: string;
  letterText: string;
  theme: LetterTheme;
  seal: SealType;
  sealColor: SealColor;
  font: 'serif' | 'script' | 'cursive';
  keepsake: KeepsakeType;
  accent: StationeryAccent;
  waterCount: number;
  fertilizerCount: number;
  images: string[]; // Base64 encoded images (up to 3)
  imageSizes?: { width: number; height: number }[]; // Image custom sizes (optional)
  audioUrl?: string; // Custom uploaded audio or empty
  likes: string[]; // list of user IDs
  sharesCount: number;
  createdAt: string;
  comments: Comment[];
}

export interface ToneOption {
  id: string;
  label: string;
  description: string;
  emoji: string;
}

export const TONE_OPTIONS: ToneOption[] = [
  {
    id: 'soft',
    label: 'Soft & Sincere',
    description: 'Delicate, pure appreciation focusing on genuine warmth and comfort.',
    emoji: '🌸'
  },
  {
    id: 'poetic',
    label: 'Poetic & Metaphorical',
    description: 'Filled with nature metaphors, celestial imagery, and graceful words.',
    emoji: '🍃'
  },
  {
    id: 'playful',
    label: 'Cozy & Playful',
    description: 'Sweet, charming, and cozy thoughts that bring a warm smile.',
    emoji: '🧸'
  },
  {
    id: 'admiration',
    label: 'Humble & Admirational',
    description: 'Sincere appreciation for who they are, their unique qualities, and their presence.',
    emoji: '✨'
  },
  {
    id: 'mysterious',
    label: 'Secret Admirer',
    description: 'Intriguing, thrilling confessions filled with playful whispers and sweet suspense.',
    emoji: '🎭'
  },
  {
    id: 'nostalgic',
    label: 'Nostalgic & Warm',
    description: 'Looking back at beautiful memories, shared jokes, and treasured times together.',
    emoji: '🎞️'
  },
  {
    id: 'teasing',
    label: 'Witty & Teasing',
    description: 'Sparkling banter, lighthearted chemistry, and adorable teasing expressions.',
    emoji: '🧩'
  },
  {
    id: 'devoted',
    label: 'Deep Devotion',
    description: 'Quiet reverence, profound respect, and soft pledges of gentle friendship and care.',
    emoji: '🕯️'
  }
];

export interface KeepsakeOption {
  id: KeepsakeType;
  label: string;
  emoji: string;
  color: string;
}

export const KEEPSAKE_OPTIONS: KeepsakeOption[] = [
  { id: 'library', label: 'Library Corner', emoji: '📚', color: '#b45309' },
  { id: 'coffee', label: 'Warm Coffee', emoji: '☕', color: '#78350f' },
  { id: 'rain', label: 'Rainy Tuesday', emoji: '🌧️', color: '#0369a1' },
  { id: 'stars', label: 'Starlit Path', emoji: '✨', color: '#4338ca' },
  { id: 'walk', label: 'Garden Stroll', emoji: '🌿', color: '#15803d' }
];

export interface AccentOption {
  id: StationeryAccent;
  label: string;
  description: string;
}

export const ACCENT_OPTIONS: AccentOption[] = [
  { id: 'none', label: 'Clean Paper', description: 'Classic, unadorned stationery' },
  { id: 'pressed-lavender', label: 'Dried Lavender', description: 'Delicate pressed purple flowers' },
  { id: 'gold-foil', label: 'Gold Foil Trim', description: 'Metallic framing around the edges' },
  { id: 'tea-stain', label: 'Tea-stained Edge', description: 'Cozy aged vintage paper texture' }
];

export interface SealColorOption {
  color: SealColor;
  name: string;
}

export const SEAL_COLOR_OPTIONS: SealColorOption[] = [
  { color: '#9f1239', name: 'Crimson' },
  { color: '#0f766e', name: 'Forest' },
  { color: '#5b21b6', name: 'Lavender' },
  { color: '#1e3a8a', name: 'Sapphire' },
  { color: '#7c2d12', name: 'Amber' },
  { color: '#065f46', name: 'Emerald Green' },
  { color: '#1c1917', name: 'Midnight Black' },
  { color: '#db2777', name: 'Rose Gold' },
  { color: '#ca8a04', name: 'Sunshine Yellow' },
  { color: '#4c1d95', name: 'Royal Purple' }
];
