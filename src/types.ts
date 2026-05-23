export enum UserLevel {
  Beginner = 'Beginner',
  Intermediate = 'Intermediate',
  Advanced = 'Advanced',
  Expert = 'Expert',
}

export type ThemeVibe = 'classic' | 'brutalist' | 'midnight';

export interface UserStats {
  xp: number;
  level: UserLevel;
  streak: number;
  longestStreak: number;
  dailyProgress: { date: string; xp: number }[];
  vocabularyMastered: number;
  roleplaysCompleted: number;
  testsCompletedCount: number;
  voiceMinutes: number;
}

export interface UserProfile extends UserStats {
  uid: string;
  displayName: string | null;
  email: string | null;
  photoURL: string | null;
  completedMissionIds: string[];
  missionScores: { [missionId: string]: number };
  achievements: { id: string; date: string }[];
  lastActive: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  xpReward: number;
  criteria: {
    type: 'xp' | 'tests' | 'roleplays' | 'streak' | 'voice';
    value: number;
  };
}

export const ACHIEVEMENTS: Achievement[] = [
  // Test Achievements
  { id: 'tests_1', title: 'First Step', description: 'Complete your first test', icon: '🏅', xpReward: 50, criteria: { type: 'tests', value: 1 } },
  { id: 'tests_5', title: 'Learner', description: 'Complete 5 different tests', icon: '📘', xpReward: 100, criteria: { type: 'tests', value: 5 } },
  { id: 'tests_10', title: 'Test Master', description: 'Complete 10 different tests', icon: '🔥', xpReward: 250, criteria: { type: 'tests', value: 10 } },
  { id: 'tests_25', title: 'English Warrior', description: 'Complete 25 different tests', icon: '⚡', xpReward: 500, criteria: { type: 'tests', value: 25 } },
  
  // XP Achievements
  { id: 'xp_100', title: 'Beginner Speaker', description: 'Earn 100 total XP', icon: '⭐', xpReward: 50, criteria: { type: 'xp', value: 100 } },
  { id: 'xp_500', title: 'Rising Speaker', description: 'Earn 500 total XP', icon: '🚀', xpReward: 150, criteria: { type: 'xp', value: 500 } },
  { id: 'xp_1000', title: 'English Master', description: 'Earn 1000 total XP', icon: '👑', xpReward: 500, criteria: { type: 'xp', value: 1000 } },
  
  // Roleplay Achievements
  { id: 'rp_1', title: 'Actor Beginner', description: 'Complete your first roleplay', icon: '🎭', xpReward: 100, criteria: { type: 'roleplays', value: 1 } },
  { id: 'rp_10', title: 'Conversation Expert', description: 'Complete 10 roleplay sessions', icon: '🎬', xpReward: 300, criteria: { type: 'roleplays', value: 10 } },
  
  // Streak Achievements
  { id: 'streak_3', title: 'Consistent Learner', description: 'Maintain a 3-day streak', icon: '🔥', xpReward: 100, criteria: { type: 'streak', value: 3 } },
  { id: 'streak_7', title: 'Discipline Master', description: 'Maintain a 7-day streak', icon: '💪', xpReward: 250, criteria: { type: 'streak', value: 7 } },
  { id: 'streak_30', title: 'Unstoppable', description: 'Maintain a 30-day streak', icon: '👑', xpReward: 1000, criteria: { type: 'streak', value: 30 } },
  
  // Voice Achievements
  { id: 'voice_10', title: 'Voice Starter', description: 'Practice speaking for 10 minutes', icon: '🎤', xpReward: 100, criteria: { type: 'voice', value: 10 } },
  { id: 'voice_60', title: 'Public Speaker', description: 'Practice speaking for 1 hour', icon: '🎙️', xpReward: 500, criteria: { type: 'voice', value: 60 } },
];

export interface Question {
  id: string;
  type: 'fill-in-the-blank' | 'multiple-choice' | 'chat';
  text: string;
  tamilHint?: string;
  options?: string[];
  correctAnswer?: string;
}

export interface Mission {
  id: string;
  title: string;
  tamilTitle: string;
  description: string;
  xpReward: number;
  icon: string;
  category: 'survival' | 'business' | 'social' | 'travel' | 'grammar';
  questions?: Question[];
}

export type ViewState = 'home' | 'dashboard' | 'practice' | 'profile' | 'roleplay' | 'achievements';

export interface RoleplayScenario {
  id: string;
  title: string;
  description: string;
  icon: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  xpReward: number;
  initialMessage: string;
}

export const ROLEPLAY_SCENARIOS: RoleplayScenario[] = [
  {
    id: 'job-interview',
    title: 'Job Interview',
    description: 'Practice answering common interview questions for a tech position.',
    icon: '💼',
    difficulty: 'Advanced',
    xpReward: 150,
    initialMessage: 'Welcome to the interview. Tell me about yourself and your background.'
  },
  {
    id: 'restaurant',
    title: 'Restaurant Ordering',
    description: 'Learn how to order food and interact with waiters naturally.',
    icon: '🍕',
    difficulty: 'Beginner',
    xpReward: 50,
    initialMessage: 'Good evening! Welcome to Steve\'s Bistro. What would you like to order today?'
  },
  {
    id: 'airport',
    title: 'Airport Conversation',
    description: 'Navigate through check-in and security with ease.',
    icon: '✈️',
    difficulty: 'Intermediate',
    xpReward: 100,
    initialMessage: 'Good morning. Passport and boarding pass, please. Are you checking any bags?'
  },
  {
    id: 'new-friend',
    title: 'Meeting New Friend',
    description: 'Small talk and introduction basics for making connections.',
    icon: '🤝',
    difficulty: 'Beginner',
    xpReward: 50,
    initialMessage: 'Hey! I\'m Steve. I think we\'re in the same English class. How are you doing?'
  },
  {
    id: 'crush',
    title: 'Talking to Crush',
    description: 'Keep it cool while practicing your conversational charm! 😂',
    icon: '💖',
    difficulty: 'Intermediate',
    xpReward: 120,
    initialMessage: 'Hey... I was wondering if you\'d like to grab a coffee sometime? I mean, if you\'re not busy!'
  },
  {
    id: 'hotel',
    title: 'Hotel Check-in',
    description: 'Manage reservations and room requests like a pro.',
    icon: '🏨',
    difficulty: 'Beginner',
    xpReward: 80,
    initialMessage: 'Welcome to the Grand Steve Hotel. Do you have a reservation with us?'
  }
];

export interface ChatMessage {
  id?: string;
  role: 'user' | 'model';
  text: string;
  tamilTranslation?: string;
}
