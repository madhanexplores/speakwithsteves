import React from 'react';
import { motion } from 'motion/react';
import { UserProfile, UserLevel, ACHIEVEMENTS, ThemeVibe } from '../types';
import { 
  Trophy, 
  Flame, 
  Target, 
  Zap, 
  LogOut, 
  ChevronRight, 
  Award,
  Settings,
  Trash2,
  CheckCircle2,
  Mail,
  Calendar
} from 'lucide-react';
import { cn } from '../lib/utils';

interface ProfilePageProps {
  profile: UserProfile | null;
  onLogout: () => void;
  onResetProgress: () => void;
  theme?: ThemeVibe;
}

export const ProfilePage: React.FC<ProfilePageProps> = ({ 
  profile, 
  onLogout, 
  onResetProgress,
  theme = 'classic'
}) => {
  if (!profile) return null;

  const getLevelColor = (level: UserLevel) => {
    switch (level) {
      case UserLevel.Beginner: return 'text-blue-500 bg-blue-50';
      case UserLevel.Intermediate: return 'text-purple-500 bg-purple-50';
      case UserLevel.Advanced: return 'text-amber-500 bg-amber-50';
      case UserLevel.Expert: return 'text-red-500 bg-red-50';
      default: return 'text-slate-500 bg-slate-50';
    }
  };

  const completedTestsCount = profile.completedMissionIds.length;
  
  // Calculate level progress (assumed 1000 XP per main level transition for simple visual)
  // Expert: 2000+, Advanced: 1000+, Inter: 400+, Beginner: 0
  const getLevelProgress = () => {
    if (profile.xp >= 2000) return 100;
    if (profile.xp >= 1000) return ((profile.xp - 1000) / 1000) * 100;
    if (profile.xp >= 400) return ((profile.xp - 400) / 600) * 100;
    return (profile.xp / 400) * 100;
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 md:py-12 space-y-8">
      {/* Header / Greeting */}
      <div className="flex flex-col md:flex-row items-center gap-6 pb-8 border-b border-slate-100">
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="relative"
        >
          <div className="w-24 h-24 md:w-32 md:h-32 rounded-full border-4 border-white shadow-xl overflow-hidden ring-4 ring-blue-50">
            <img 
              src={profile.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${profile.uid}`} 
              alt={profile.displayName || "User"} 
              className="w-full h-full object-cover"
            />
          </div>
          <div className="absolute -bottom-2 -right-2 bg-blue-600 text-white p-2 rounded-full shadow-lg border-2 border-white">
            <Zap size={16} fill="currentColor" />
          </div>
        </motion.div>

        <div className="text-center md:text-left space-y-2">
          <motion.h1 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className={cn(
              "text-3xl md:text-4xl font-black tracking-tight",
              theme === 'midnight' ? "text-white" : "text-slate-900"
            )}
          >
            Hello, <span className="text-blue-600">{profile.displayName || 'Learner'}</span>! 👋
          </motion.h1>
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
            <span className={cn(
              "px-3 py-1 rounded-full text-xs font-black uppercase tracking-widest",
              getLevelColor(profile.level)
            )}>
              {profile.level}
            </span>
            <div className="flex items-center gap-1.5 text-slate-400 text-sm font-bold">
              <Calendar size={14} />
              <span>Joined {new Date(profile.lastActive).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</span>
            </div>
            {profile.email && (
              <div className="flex items-center gap-1.5 text-slate-400 text-sm font-bold">
                <Mail size={14} />
                <span className="max-w-[200px] truncate">{profile.email}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Level Progress */}
      <div className={cn(
        "p-6 rounded-3xl border transition-all",
        theme === 'midnight' ? "bg-slate-900 border-slate-800" : "bg-white border-slate-100 shadow-sm"
      )}>
        <div className="flex justify-between items-end mb-4">
          <div className="space-y-1">
            <p className="text-slate-400 text-xs font-black uppercase tracking-widest">Level Progress</p>
            <h3 className="text-xl font-black">Next Milestone</h3>
          </div>
          <p className="text-blue-600 font-black text-lg">{Math.floor(getLevelProgress())}%</p>
        </div>
        <div className="h-4 bg-slate-100 rounded-full overflow-hidden">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${getLevelProgress()}%` }}
            transition={{ duration: 1, ease: 'easeOut' }}
            className="h-full bg-blue-600 shadow-[0_0_15px_rgba(37,99,235,0.4)]"
          />
        </div>
        <div className="flex justify-between mt-2 text-[10px] font-black uppercase tracking-widest text-slate-400">
          <span>{profile.xp} XP</span>
          <span>{profile.xp >= 2000 ? 'MAX' : profile.level === UserLevel.Beginner ? '400 XP' : profile.level === UserLevel.Intermediate ? '1000 XP' : '2000 XP'}</span>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <StatCard 
          icon="⭐" 
          value={profile.xp} 
          label="Total Points" 
          color="blue" 
          theme={theme}
        />
        <StatCard 
          icon="✅" 
          value={completedTestsCount} 
          label="Tests Done" 
          color="green" 
          theme={theme}
        />
        <StatCard 
          icon="🔥" 
          value={profile.streak} 
          label="Current Streak" 
          color="orange" 
          theme={theme}
        />
        <StatCard 
          icon="🏆" 
          value={profile.longestStreak || profile.streak} 
          label="Best Streak" 
          color="amber" 
          theme={theme}
        />
        <StatCard 
          icon="📚" 
          value={Object.keys(profile.missionScores).length} 
          label="Topics Done" 
          color="blue" 
          theme={theme}
        />
      </div>

      {/* Achievements */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-black tracking-tight">Achievements</h2>
          <span className="text-xs font-black text-blue-600 uppercase tracking-widest group cursor-pointer flex items-center gap-1">
            View All <ChevronRight size={14} className="transition-transform group-hover:translate-x-0.5" />
          </span>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {ACHIEVEMENTS.map((achievement, idx) => {
            const isUnlocked = profile.achievements.some(a => a.id === achievement.id);
            return (
              <motion.div
                key={`${achievement.id}_${idx}`}
                whileHover={{ scale: 1.02 }}
                className={cn(
                  "p-4 rounded-2xl border flex items-center gap-4 transition-all",
                  isUnlocked 
                    ? (theme === 'midnight' ? "bg-slate-900 border-blue-500/30" : "bg-white border-blue-100 shadow-sm shadow-blue-50")
                    : (theme === 'midnight' ? "bg-slate-950 border-slate-800 opacity-50" : "bg-slate-50 border-slate-100 opacity-50")
                )}
              >
                <div className={cn(
                  "w-12 h-12 rounded-xl flex items-center justify-center text-2xl shadow-sm",
                  isUnlocked ? "bg-blue-50 border border-blue-100" : "bg-slate-200"
                )}>
                  {achievement.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-black text-sm truncate">{achievement.title}</h4>
                  <p className="text-xs text-slate-500 font-medium line-clamp-1">{achievement.description}</p>
                </div>
                {isUnlocked && (
                  <div className="bg-green-100 text-green-600 p-1 rounded-full">
                    <CheckCircle2 size={14} />
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Danger Zone / Preferences */}
      <div className="pt-8 border-t border-slate-100 space-y-4">
        <h2 className="text-xl font-black tracking-tight flex items-center gap-2">
          <Settings size={20} className="text-slate-400" />
          Preferences & Account
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <button
            onClick={onLogout}
            className="flex items-center justify-between p-4 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-2xl font-bold text-sm transition-all"
          >
            <div className="flex items-center gap-3">
              <LogOut size={18} />
              <span>Log Out</span>
            </div>
            <ChevronRight size={16} className="text-slate-400" />
          </button>
          
          <button
            onClick={onResetProgress}
            className="flex items-center justify-between p-4 bg-red-50 hover:bg-red-100 text-red-600 rounded-2xl font-bold text-sm transition-all"
          >
            <div className="flex items-center gap-3">
              <Trash2 size={18} />
              <span>Reset All Progress</span>
            </div>
            <ChevronRight size={16} className="text-red-300" />
          </button>
        </div>
      </div>
    </div>
  );
};

interface StatCardProps {
  icon: string;
  value: number;
  label: string;
  color: 'amber' | 'green' | 'orange' | 'blue';
  theme: ThemeVibe;
}

const StatCard: React.FC<StatCardProps> = ({ icon, value, label, color, theme }) => {
  const getColors = () => {
    switch (color) {
      case 'amber': return 'from-amber-500/10 to-amber-500/5 text-amber-600 border-amber-100';
      case 'green': return 'from-green-500/10 to-green-500/5 text-green-600 border-green-100';
      case 'orange': return 'from-orange-500/10 to-orange-500/5 text-orange-600 border-orange-100';
      case 'blue': return 'from-blue-500/10 to-blue-500/5 text-blue-600 border-blue-100';
    }
  };

  return (
    <motion.div 
      whileHover={{ y: -4 }}
      className={cn(
        "p-4 rounded-2xl border bg-gradient-to-br transition-all h-full flex flex-col justify-between",
        theme === 'midnight' ? "bg-slate-900 border-slate-800" : getColors()
      )}
    >
      <div className="text-2xl mb-3">{icon}</div>
      <div>
        <div className="text-2xl md:text-3xl font-black leading-none mb-1">{value}</div>
        <div className="text-[10px] font-black uppercase tracking-widest opacity-60">{label}</div>
      </div>
    </motion.div>
  );
};
