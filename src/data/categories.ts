import { CategoryInfo } from '../types';

export const CATEGORIES: CategoryInfo[] = [
  {
    id: 'daily',
    name: 'Daily Needs',
    iconName: 'Sun',
    color: 'emerald',
    description: 'Essential everyday needs, comfort, and routines',
    badge: '14 Cards'
  },
  {
    id: 'emotions',
    name: 'Emotions',
    iconName: 'Heart',
    color: 'rose',
    description: 'Expressing feelings, moods, and emotional states',
    badge: '12 Cards'
  },
  {
    id: 'activities',
    name: 'Activities',
    iconName: 'Sparkles',
    color: 'violet',
    description: 'Games, school, hobbies, learning, and playtime',
    badge: '12 Cards'
  },
  {
    id: 'food',
    name: 'Food & Drink',
    iconName: 'Coffee',
    color: 'amber',
    description: 'Meals, snacks, drinks, and dietary requests',
    badge: '12 Cards'
  },
  {
    id: 'social',
    name: 'Social & Words',
    iconName: 'MessageCircle',
    color: 'indigo',
    description: 'Greetings, manners, questions, and polite replies',
    badge: '12 Cards'
  },
  {
    id: 'emergency',
    name: 'Emergency / Help',
    iconName: 'AlertTriangle',
    color: 'pink',
    description: 'Urgent help, pain relief, breaks, and sensory alerts',
    badge: '8 Cards'
  },
  {
    id: 'favorites',
    name: 'Favorites ⭐',
    iconName: 'Star',
    color: 'orange',
    description: 'Your most used cards and saved communication phrases',
    badge: 'Quick Access'
  },
  {
    id: 'custom',
    name: 'My Custom Cards',
    iconName: 'PlusCircle',
    color: 'cyan',
    description: 'User-created cards with custom icons and voice prompts',
    badge: 'Personalized'
  }
];
