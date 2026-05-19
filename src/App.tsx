import React, { useState, useEffect } from 'react';
import { Dashboard } from './components/Dashboard';
import { Home } from './components/Home';
import { PracticeSession } from './components/PracticeSession';
import { ProfilePage } from './components/ProfilePage';
import { RoleplayMode } from './components/RoleplayMode';
import { AchievementsPage } from './components/AchievementsPage';
import { UserStats, UserLevel, Mission, ThemeVibe, UserProfile, ViewState, Achievement } from './types';
import { motion, AnimatePresence } from 'motion/react';
import { GraduationCap, LogIn, LogOut, MessageCircle, Home as HomeIcon, Layout, User as UserIcon, Bot, Theater, Trophy as TrophyIcon, Sparkles } from 'lucide-react';
import { cn } from './lib/utils';
import { auth, googleProvider } from './lib/firebase';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { ensureUserProfile, completeMission, completeRoleplay } from './services/progressService';
import confetti from 'canvas-confetti';

const FREE_TALK_MISSION: Mission = {
  id: 'free-talk',
  title: 'Free Talk with Steve',
  tamilTitle: 'ஸ்டீவ் உடன் உரையாடுங்கள்',
  description: 'Talk about anything! Practice your sentences and get instant corrections.',
  xpReward: 0,
  icon: 'message',
  category: 'social',
};

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [profileLoading, setProfileLoading] = useState(false);
  const [activeMission, setActiveMission] = useState<Mission | null>(null);
  const [view, setView] = useState<ViewState>('home');
  const [theme, setTheme] = useState<ThemeVibe>('classic');
  const [newAchievements, setNewAchievements] = useState<Achievement[]>([]);

  useEffect(() => {
    if (newAchievements.length > 0) {
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 }
      });
      const timer = setTimeout(() => {
        setNewAchievements(prev => prev.slice(1));
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [newAchievements]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
      
      if (u) {
        // Try to load cached profile from localStorage for instant UI
        const local = localStorage.getItem(`guest_progress_${u.uid}`);
        if (local) setProfile(JSON.parse(local));

        setProfileLoading(true);
        ensureUserProfile(u)
          .then((newProfile) => {
            if (newProfile) {
              setProfile(newProfile);
              localStorage.setItem(`guest_progress_${u.uid}`, JSON.stringify(newProfile));
            }
          })
          .catch(error => {
            console.error("Profile load sync error:", error);
          })
          .finally(() => setProfileLoading(false));
      } else {
        const guest = localStorage.getItem('speak_steve_guest_profile');
        if (guest) {
          setProfile(JSON.parse(guest));
        } else {
          setProfile(null);
        }
        setProfileLoading(false);
      }
    });
    return () => unsubscribe();
  }, []);

  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error("Login failed:", error);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setView('home');
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const handleSelectMission = (mission: Mission) => {
    setActiveMission(mission);
    setView('practice');
  };

  const handleCompleteMission = (xpAward: number, score?: number) => {
    if (!activeMission) return;

    const missionId = activeMission.id;
    console.log("Completing mission:", missionId, "XP:", xpAward, "Score:", score);

    // 1. Immediate UI Transition
    setView('dashboard');
    setActiveMission(null);

    // 2. Perform optimistic state update for both Guest and Logged-in users
    setProfile(prev => {
      const currentProfile: UserProfile = prev || {
        uid: user?.uid || 'guest',
        displayName: user?.displayName || 'Guest',
        email: user?.email || 'guest@example.com',
        photoURL: user?.photoURL || '',
        xp: 0,
        level: UserLevel.Beginner,
        streak: 1,
        longestStreak: 1,
        dailyProgress: [],
        vocabularyMastered: 0,
        roleplaysCompleted: 0,
        testsCompletedCount: 0,
        voiceMinutes: 0,
        completedMissionIds: [],
        missionScores: {},
        achievements: [],
        lastActive: new Date().toISOString()
      };

      const isNewCompletion = !currentProfile.completedMissionIds.includes(missionId);
      
      const newMissionScores = {
        ...currentProfile.missionScores,
        ...(score !== undefined ? { [missionId]: Math.max(currentProfile.missionScores[missionId] || 0, score) } : {})
      };

      // Calculate total XP based on best mission scores
      const totalXp = Object.values(newMissionScores).reduce((sum, s) => sum + (s * 20), 0);

      const updatedProfile: UserProfile = {
        ...currentProfile,
        xp: totalXp,
        lastActive: new Date().toISOString(),
        completedMissionIds: isNewCompletion 
          ? [...currentProfile.completedMissionIds, missionId]
          : currentProfile.completedMissionIds,
        missionScores: newMissionScores
      };

      // Persist to local storage immediately
      const storageKey = user ? `guest_progress_${user.uid}` : 'speak_steve_guest_profile';
      localStorage.setItem(storageKey, JSON.stringify(updatedProfile));

      return updatedProfile;
    });

    // 3. Sync with Firestore in background if logged in
    if (user) {
      completeMission(missionId, score || 0)
        .then(result => {
          if (result) {
            setProfile(result.profile);
            localStorage.setItem(`guest_progress_${user.uid}`, JSON.stringify(result.profile));
            if (result.newlyUnlocked.length > 0) {
              setNewAchievements(prev => [...prev, ...result.newlyUnlocked]);
            }
          }
        })
        .catch(error => {
          console.error("Failed to sync mission completion with Firestore:", error);
        });
    }
  };

  const handleResetProgress = () => {
    if (window.confirm("Are you sure you want to reset all your progress? This cannot be undone.")) {
      if (user) {
        localStorage.removeItem(`guest_progress_${user.uid}`);
      } else {
        localStorage.removeItem('speak_steve_guest_profile');
      }
      setProfile(null);
      window.location.reload(); // Refresh to ensure clean state
    }
  };

  const handleRoleplayComplete = (xp: number) => {
    if (user) {
      completeRoleplay(xp).then(result => {
        if (result) {
          setProfile(result.profile);
          localStorage.setItem(`guest_progress_${user.uid}`, JSON.stringify(result.profile));
          if (result.newlyUnlocked.length > 0) {
            setNewAchievements(prev => [...prev, ...result.newlyUnlocked]);
          }
        }
      });
    } else {
      setProfile(prev => {
        if (!prev) return null;
        const updated = {
          ...prev,
          xp: prev.xp + xp,
          roleplaysCompleted: (prev.roleplaysCompleted || 0) + 1,
          lastActive: new Date().toISOString()
        };
        const storageKey = 'speak_steve_guest_profile';
        localStorage.setItem(storageKey, JSON.stringify(updated));
        return updated;
      });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
          className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full"
        />
      </div>
    );
  }

  const displayStats: UserStats = profile || {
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

  const NavButton = ({ icon: Icon, label, active, onClick }: { icon: any, label: string, active: boolean, onClick: () => void }) => (
    <button 
      onClick={onClick}
      className={cn(
        "flex flex-col items-center gap-0.5 transition-all",
        active ? "text-blue-600" : "text-slate-400 hover:text-slate-600"
      )}
    >
      <div className={cn(
        "p-1.5 rounded-xl transition-all",
        active && "bg-blue-50"
      )}>
        <Icon size={20} />
      </div>
      <span className="text-[9px] font-bold uppercase tracking-widest">{label}</span>
    </button>
  );

  return (
    <div className={cn(
      "min-h-screen transition-colors duration-500 font-sans text-slate-900 pb-20 md:pb-0 overflow-x-hidden",
      theme === 'midnight' ? "bg-slate-950 text-white" : "bg-slate-50 text-slate-900"
    )}>
      {/* Top Navbar - Desktop */}
      <nav className={cn(
        "bg-white/80 backdrop-blur-md border-b border-slate-100 sticky top-0 z-40 transition-all",
        theme === 'midnight' && "bg-slate-900/80 border-slate-800"
      )}>
        <div className="max-w-6xl mx-auto px-4 h-14 md:h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => setView('home')}>
            <div className="bg-blue-600 p-1.5 md:p-2 rounded-lg md:rounded-xl text-white">
              <Bot size={20} className="md:w-6 md:h-6" />
            </div>
            <span className={cn(
              "font-display text-lg md:text-xl font-bold tracking-tight transition-colors",
              theme === 'midnight' ? "text-white" : "text-slate-800"
            )}>
              SpeakWith<span className="text-blue-600">Steve</span>
            </span>
          </div>
          
          <div className="flex items-center gap-4 md:gap-8">
            <div className="hidden md:flex items-center gap-8">
              <button onClick={() => setView('home')} className={cn("font-bold text-sm", view === 'home' ? "text-blue-600" : "text-slate-500 hover:text-slate-800")}>Home</button>
              <button onClick={() => setView('dashboard')} className={cn("font-bold text-sm", view === 'dashboard' ? "text-blue-600" : "text-slate-500 hover:text-slate-800")}>Tests</button>
              <button onClick={() => setView('roleplay')} className={cn("font-bold text-sm flex items-center gap-1.5", view === 'roleplay' ? "text-blue-600" : "text-slate-500 hover:text-slate-800")}>
                <span>Roleplay</span>
              </button>
              <button onClick={() => setView('achievements' as ViewState)} className={cn("font-bold text-sm flex items-center gap-1.5", view === 'achievements' ? "text-blue-600" : "text-slate-500 hover:text-slate-800")}>
                <TrophyIcon size={16} />
                <span>Achievements</span>
              </button>
              {user && (
                <button onClick={() => setView('profile')} className={cn("font-bold text-sm", view === 'profile' ? "text-blue-600" : "text-slate-500 hover:text-slate-800")}>Profile</button>
              )}
            </div>
            
            <div className="hidden md:block h-6 w-[1px] bg-slate-200" />
            
            {user ? (
              <div className="flex items-center gap-2 md:gap-4">
                <button 
                  onClick={handleLogout}
                  className="p-2 text-slate-400 hover:text-red-500 transition-colors"
                >
                  <LogOut size={18} />
                </button>
                <div 
                  onClick={() => setView('profile')}
                  className="w-8 h-8 md:w-9 md:h-9 bg-slate-200 rounded-full border-2 border-white shadow-sm overflow-hidden cursor-pointer hover:ring-2 hover:ring-blue-400 transition-all"
                >
                  <img 
                    src={user.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.uid}`} 
                    alt={user.displayName || "User"} 
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            ) : (
              <button
                onClick={handleLogin}
                className="flex items-center gap-1.5 md:gap-2 px-4 md:px-6 py-1.5 md:py-2 bg-blue-600 text-white rounded-full font-bold text-xs md:text-sm shadow-lg shadow-blue-500/20 hover:bg-blue-700 transition-all"
              >
                <LogIn size={16} className="md:w-4 md:h-4" />
                <span>Login</span>
              </button>
            )}
          </div>
        </div>
      </nav>

      <main className="min-h-[calc(100vh-64px)]">
        <AnimatePresence mode="wait">
          {view === 'practice' && activeMission ? (
            <motion.div
              key="practice"
              initial={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 overflow-hidden"
            >
              <PracticeSession 
                mission={activeMission} 
                onExit={() => {
                  setActiveMission(null);
                  setView('dashboard');
                }}
                onComplete={handleCompleteMission}
                theme={theme}
              />
            </motion.div>
            ) : view === 'dashboard' ? (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                {profileLoading && !profile ? (
                  <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
                    <motion.div 
                      animate={{ rotate: 360 }}
                      transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                      className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full shadow-lg shadow-blue-200"
                    />
                    <p className="text-slate-400 font-bold animate-pulse">Syncing your progress...</p>
                  </div>
                ) : (
                  <Dashboard 
                    stats={displayStats} 
                    profile={profile}
                    onSelectMission={handleSelectMission} 
                    onResetProgress={handleResetProgress}
                    theme={theme}
                  />
                )}
              </motion.div>
            ) : view === 'profile' ? (
              <motion.div
                key="profile"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.05 }}
              >
                <ProfilePage 
                  profile={profile}
                  onLogout={handleLogout}
                  onResetProgress={handleResetProgress}
                  theme={theme}
                />
              </motion.div>
            ) : view === 'roleplay' ? (
              <motion.div
                key="roleplay"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <RoleplayMode 
                  onExit={() => setView('home')}
                  onComplete={handleRoleplayComplete}
                  theme={theme}
                />
              </motion.div>
            ) : view === ('achievements' as any) ? (
              <motion.div
                key="achievements"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <AchievementsPage 
                  profile={profile!}
                  theme={theme}
                />
              </motion.div>
          ) : (
            <motion.div
              key="home"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
            >
              <Home 
                theme={theme}
                onStartFreeTalk={handleSelectMission}
                onGoToDashboard={() => setView('dashboard')}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Achievement Unlocked Notification */}
      <AnimatePresence>
        {newAchievements.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 100, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="fixed bottom-24 left-4 right-4 md:bottom-8 md:right-8 md:left-auto z-[100] max-w-sm mx-auto"
          >
            <div className="bg-slate-900 text-white p-6 rounded-[2rem] shadow-2xl border border-white/10 flex items-center gap-4 relative overflow-hidden">
               {/* Shine effect */}
               <motion.div 
                animate={{ x: ['100%', '-100%'] }} 
                transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent skew-x-12"
               />

               <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center text-3xl shadow-lg">
                 {newAchievements[0].icon}
               </div>
               <div className="flex-1">
                 <h4 className="text-xs font-black uppercase tracking-widest text-blue-400 mb-1 flex items-center gap-1">
                    <Sparkles size={12} />
                    Achievement Unlocked!
                 </h4>
                 <div className="text-xl font-black">{newAchievements[0].title}</div>
                 <div className="text-xs font-bold text-slate-400 mt-1">+{newAchievements[0].xpReward} XP Reward Added</div>
               </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Bottom Navigation */}
      {view !== 'practice' && (
        <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-xl border-t border-slate-100 px-4 py-2 shadow-[0_-8px_30px_rgb(0,0,0,0.04)] ring-1 ring-slate-900/5">
          <div className="flex items-center justify-between max-w-md mx-auto">
            <NavButton 
              icon={HomeIcon} 
              label="Home" 
              active={view === 'home'} 
              onClick={() => setView('home')} 
            />
            <NavButton 
              icon={Layout} 
              label="Tests" 
              active={view === 'dashboard'} 
              onClick={() => setView('dashboard')} 
            />
            <NavButton 
              icon={Theater} 
              label="Roleplay" 
              active={view === 'roleplay'} 
              onClick={() => setView('roleplay')} 
            />
            <NavButton 
              icon={TrophyIcon} 
              label="Goals" 
              active={view === 'achievements'} 
              onClick={() => setView('achievements' as any)} 
            />
            {!user ? (
               <NavButton 
                icon={LogIn} 
                label="Login" 
                active={false} 
                onClick={handleLogin} 
              />
            ) : (
              <NavButton 
                icon={UserIcon} 
                label="Profile" 
                active={view === 'profile'} 
                onClick={() => setView('profile')} 
              />
            )}
          </div>
        </div>
      )}

      {view !== 'practice' && ( view === 'home' ) && (
        <footer className="max-w-6xl mx-auto px-4 py-12 text-center pb-24 md:pb-12">
          <p className={cn(
            "text-slate-400 text-xs font-medium tracking-widest uppercase",
            theme === 'midnight' && "text-slate-600"
          )}>
            Designed for Tamil Speakers • Made with Love
          </p>
        </footer>
      )}
    </div>
  );
}



