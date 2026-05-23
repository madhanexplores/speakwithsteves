import { 
  doc, 
  getDoc, 
  setDoc, 
  updateDoc, 
  arrayUnion, 
  increment
} from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { UserProfile, UserLevel, UserStats, ACHIEVEMENTS } from '../types';
import { differenceInCalendarDays, parseISO } from 'date-fns';

const INITIAL_STATS: UserStats = {
  xp: 0,
  level: UserLevel.Beginner,
  streak: 0,
  longestStreak: 0,
  dailyProgress: [],
  vocabularyMastered: 0,
  roleplaysCompleted: 0,
  testsCompletedCount: 0,
  voiceMinutes: 0
};

export async function checkAchievements(profile: UserProfile): Promise<{ unlocked: any[], newProfile: UserProfile }> {
  const newlyUnlocked: any[] = [];
  
  // Deduplicate any pre-existing achievements to enforce strict uniqueness and prevent React unique key warnings
  const uniqueAchievements: { id: string; date: string }[] = [];
  const seenIds = new Set<string>();
  for (const ach of (profile.achievements || [])) {
    if (!seenIds.has(ach.id)) {
      seenIds.add(ach.id);
      uniqueAchievements.push(ach);
    }
  }
  profile.achievements = uniqueAchievements;

  const currentAchievementIds = new Set(profile.achievements.map(a => a.id));
  
  for (const achievement of ACHIEVEMENTS) {
    if (currentAchievementIds.has(achievement.id)) continue;
    
    let isEligible = false;
    const { type, value } = achievement.criteria;
    
    switch (type) {
      case 'xp': isEligible = profile.xp >= value; break;
      case 'tests': isEligible = profile.testsCompletedCount >= value; break;
      case 'roleplays': isEligible = profile.roleplaysCompleted >= value; break;
      case 'streak': isEligible = profile.streak >= value; break;
      case 'voice': isEligible = profile.voiceMinutes >= value; break;
    }
    
    if (isEligible) {
      const newUnlock = { id: achievement.id, date: new Date().toISOString() };
      newlyUnlocked.push(achievement);
      profile.achievements.push(newUnlock);
      profile.xp += achievement.xpReward; // Bonus XP for unlocking!
    }
  }
  
  if (newlyUnlocked.length > 0) {
    const userRef = doc(db, 'users', profile.uid);
    await updateDoc(userRef, {
      achievements: profile.achievements,
      xp: profile.xp
    });
  }
  
  return { unlocked: newlyUnlocked, newProfile: profile };
}

export async function completeRoleplay(xpReward: number): Promise<{ profile: UserProfile, newlyUnlocked: any[] } | null> {
  const user = auth.currentUser;
  if (!user) return null;

  try {
    const profile = await getUserProfile(user.uid);
    if (!profile) return null;

    const userRef = doc(db, 'users', user.uid);
    const nowISO = new Date().toISOString();
    
    const updatedProfile: UserProfile = {
      ...profile,
      xp: profile.xp + xpReward,
      roleplaysCompleted: (profile.roleplaysCompleted || 0) + 1,
      lastActive: nowISO
    };

    await updateDoc(userRef, {
      xp: updatedProfile.xp,
      roleplaysCompleted: updatedProfile.roleplaysCompleted,
      lastActive: nowISO
    });

    const { unlocked, newProfile } = await checkAchievements(updatedProfile);
    return { profile: newProfile, newlyUnlocked: unlocked };
  } catch (error) {
    console.error("Error completing roleplay:", error);
    return null;
  }
}

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  }
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const path = `users/${uid}`;
  try {
    const userDoc = await getDoc(doc(db, 'users', uid));
    if (userDoc.exists()) {
      return userDoc.data() as UserProfile;
    }
    return null;
  } catch (error: any) {
    if (error.code === 'unavailable' || !window.navigator.onLine) {
      console.warn("User is offline, profile data might be stale or unavailable.");
      return null;
    }
    handleFirestoreError(error, OperationType.GET, path);
    return null;
  }
}

/**
 * Advanced Streak Logic for RyzUp Labs / SpeakWithSteve
 * Handles: 
 * - Case A (Same Day): prevent double-counting.
 * - Case B (Consecutive Day): increment + 1.
 * - Case C (Broken Streak): Apply decay penalty for every missed calendar day.
 */
function calculateNewStreak(currentStreak: number, lastActive: string): { streak: number; streakUpdated: boolean } {
  const now = new Date();
  const lastDate = parseISO(lastActive);
  
  // differenceInCalendarDays is timezone-aware and handles "calendar day" logic vs "24 hour" logic
  const diff = differenceInCalendarDays(now, lastDate);

  if (diff <= 0) {
    // Already active today (Case A)
    return { streak: currentStreak, streakUpdated: false };
  }

  if (diff === 1) {
    // Perfect consecutive activity (Case B)
    return { streak: currentStreak + 1, streakUpdated: true };
  }

  // Broken Streak (Case C)
  // The user missed (diff - 1) full days.
  // We apply a "Decay Penalty" of [X] points per missed day.
  const PENALTY_PER_MISSED_DAY = 2; 
  const missedDays = diff - 1; 
  
  // Calculate decay: subtract penalty for each day they were idle
  const decay = missedDays * PENALTY_PER_MISSED_DAY;
  const decayedStreak = Math.max(0, currentStreak - decay);

  // Since they are active NOW, they start/resume with at least 1, 
  // or their decayed streak + 1 for today's new activity.
  return { streak: decayedStreak + 1, streakUpdated: true };
}

export async function ensureUserProfile(user: any): Promise<UserProfile | null> {
  const path = `users/${user.uid}`;
  try {
    const existing = await getUserProfile(user.uid);
    const nowISO = new Date().toISOString();

    if (existing) {
      const { streak, streakUpdated } = calculateNewStreak(existing.streak, existing.lastActive);
      
      if (streakUpdated) {
        const userRef = doc(db, 'users', user.uid);
        const newLongestStreak = Math.max(existing.longestStreak || 0, streak);
        
        const updates: any = {
          streak: streak,
          longestStreak: newLongestStreak,
          lastActive: nowISO
        };

        await updateDoc(userRef, updates);
        return { ...existing, ...updates };
      }
      return existing;
    }

    const newProfile: UserProfile = {
      uid: user.uid,
      displayName: user.displayName,
      email: user.email,
      photoURL: user.photoURL,
      ...INITIAL_STATS,
      streak: 1, // Start with 1 on creation
      longestStreak: 1,
      completedMissionIds: [],
      missionScores: {},
      achievements: [],
      lastActive: nowISO
    };

    await setDoc(doc(db, 'users', user.uid), newProfile);
    return newProfile;
  } catch (error: any) {
    handleFirestoreError(error, OperationType.WRITE, path);
    return null;
  }
}

export async function completeMission(missionId: string, score: number) {
  const user = auth.currentUser;
  if (!user) return null;

  try {
    const profile = await getUserProfile(user.uid);
    if (!profile) return null;

    const userRef = doc(db, 'users', user.uid);
    const nowISO = new Date().toISOString();
    
    const isNewTest = !profile.completedMissionIds.includes(missionId);
    const newMissionScores = {
      ...profile.missionScores,
      [missionId]: Math.max(profile.missionScores[missionId] || 0, score)
    };

    // XP = base test XP + score bonus
    const baseTestXP = Object.keys(newMissionScores).length * 100;
    const scoreBonusXP = Object.values(newMissionScores).reduce((a, b) => (a as number) + (b as number), 0) * 10;
    const newXp = baseTestXP + scoreBonusXP;

    const updatedProfile: UserProfile = {
      ...profile,
      xp: newXp,
      missionScores: newMissionScores,
      completedMissionIds: isNewTest ? [...profile.completedMissionIds, missionId] : profile.completedMissionIds,
      testsCompletedCount: isNewTest ? (profile.testsCompletedCount || 0) + 1 : (profile.testsCompletedCount || 0),
      lastActive: nowISO
    };

    // Leveling logic
    if (newXp >= 2000) updatedProfile.level = UserLevel.Expert;
    else if (newXp >= 1000) updatedProfile.level = UserLevel.Advanced;
    else if (newXp >= 400) updatedProfile.level = UserLevel.Intermediate;
    else updatedProfile.level = UserLevel.Beginner;

    await updateDoc(userRef, {
      xp: updatedProfile.xp,
      missionScores: updatedProfile.missionScores,
      completedMissionIds: updatedProfile.completedMissionIds,
      testsCompletedCount: updatedProfile.testsCompletedCount,
      level: updatedProfile.level,
      lastActive: nowISO
    });

    const { unlocked, newProfile } = await checkAchievements(updatedProfile);
    return { profile: newProfile, newlyUnlocked: unlocked };
  } catch (error) {
    console.error("Error completing mission:", error);
    return null;
  }
}
