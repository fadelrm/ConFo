

import { Persona, ContentPillar } from './types';

export const DEFAULT_PERSONAS: Persona[] = [
  { id: 'p1', name: 'Expert Analyst', description: 'A formal, data-driven, and analytical expert. Provides deep insights and backs up claims with logic.', avatar: 'https://i.pravatar.cc/150?u=p1' },
  { id: 'p2', name: 'Casual Motivator', description: 'An upbeat, friendly, and encouraging voice. Uses simple language, emojis, and a conversational tone.', avatar: 'https://i.pravatar.cc/150?u=p2' },
  { id: 'p3', name: 'Witty Commentator', description: 'Sarcastic, humorous, and clever. Uses wit and pop culture references to make points.', avatar: 'https://i.pravatar.cc/150?u=p3' },
  { id: 'p4', name: 'Minimalist Sage', description: 'Direct, concise, and profound. Delivers powerful messages with few words, like a zen master.', avatar: 'https://i.pravatar.cc/150?u=p4' },
];

export const ALL_PILLARS: ContentPillar[] = [
  ContentPillar.ENTERTAINMENT,
  ContentPillar.MINDSET,
  ContentPillar.INTERACTIVE,
  ContentPillar.EDUCATIONAL,
  ContentPillar.PROMOTIONAL,
];