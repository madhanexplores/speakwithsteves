import React from 'react';
import { motion } from 'motion/react';
import { Achievement, ACHIEVEMENTS, ThemeVibe, UserProfile } from '../types';
import { Trophy, Lock, CheckCircle2, Star, Zap, Flame, Target, MessageSquare, Mic } from 'lucide-react';
import { cn } from '../lib/utils';
import confetti from 'canvas-confetti';

interface AchievementsPageProps {
  profile: UserProfile;
  theme?: ThemeVibe;
}

export const AchievementsPage: React.FC<AchievementsPageProps> = ({ profile, theme = 'classic' }) => {
  const unlockedIds = new Set(profile.achievements.map(a => a.id));
  const totalUnlocked = profile.achievements.length;
  const totalXP = profile.xp;

  const getProgress = (achievement: Achievement) => {
    const { type, value } = achievement.criteria;
    let current = 0;
    switch (type) {
      case 'xp': current = profile.xp; break;
      case 'tests': current = profile.testsCompletedCount || 0; break;
      case 'roleplays': current = profile.roleplaysCompleted || 0; break;
      case 'streak': current = profile.streak; break;
      case 'voice': current = profile.voiceMinutes || 0; break;
    }
    return Math.min(100, (current / value) * 100);
  };

  const getStatusLabel = (achievement: Achievement) => {
    const { type, value } = achievement.criteria;
    let current = 0;
    switch (type) {
      case 'xp': current = profile.xp; break;
      case 'tests': current = profile.testsCompletedCount || 0; break;
      case 'roleplays': current = profile.roleplaysCompleted || 0; break;
      case 'streak': current = profile.streak; break;
      case 'voice': current = profile.voiceMinutes || 0; break;
    }
    return `${current} / ${value}`;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-12">
      {/* Top Section / Header */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-[3rem] bg-gradient-to-br from-indigo-600 via-blue-600 to-cyan-500 p-8 md:p-16 text-white shadow-2xl"
      >
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 animate-pulse" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-cyan-400/20 rounded-full blur-2xl translate-y-1/2 -translate-x-1/2" />
        
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="text-center md:text-left space-y-4">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/20 backdrop-blur-md rounded-full text-[10px] font-black uppercase tracking-[0.2em]">
              <Trophy size={14} className="text-amber-300" />
              Hall of Fame
            </div>
            <h1 className="text-4xl md:text-6xl font-black tracking-tight">Achievements</h1>
            <p className="text-blue-100 font-medium max-w-md">
              Track your learning milestones and unlock rewards as you master English.
            </p>
          </div>

          <div className="flex gap-4">
            <motion.div 
              whileHover={{ y: -5 }}
              className="p-6 bg-white/10 backdrop-blur-xl border border-white/20 rounded-[2rem] text-center min-w-[140px]"
            >
              <div className="text-3xl font-black mb-1">{totalUnlocked}</div>
              <div className="text-[10px] font-black uppercase tracking-widest text-blue-200">Unlocked</div>
            </motion.div>
            <motion.div 
              whileHover={{ y: -5 }}
              className="p-6 bg-white/10 backdrop-blur-xl border border-white/20 rounded-[2rem] text-center min-w-[140px]"
            >
              <div className="text-3xl font-black mb-1">{totalXP}</div>
              <div className="text-[10px] font-black uppercase tracking-widest text-blue-200">Total XP</div>
            </motion.div>
          </div>
        </div>
      </motion.div>

      {/* Categories / Achievement Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-8">
        {ACHIEVEMENTS.map((achievement, idx) => {
          const isUnlocked = unlockedIds.has(achievement.id);
          const progress = getProgress(achievement);
          const status = getStatusLabel(achievement);

          return (
            <motion.div
              key={`${achievement.id}_${idx}`}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.03 }}
              whileHover={{ y: -5 }}
              className={cn(
                "relative p-6 rounded-[2.5rem] border transition-all flex flex-col items-center text-center gap-4 overflow-hidden group",
                isUnlocked 
                  ? (theme === 'midnight' ? "bg-slate-900 border-blue-500/50 shadow-2xl shadow-blue-500/10" : "bg-white border-blue-100 shadow-xl shadow-blue-500/5")
                  : (theme === 'midnight' ? "bg-slate-900/50 border-slate-800 grayscale opacity-60" : "bg-slate-50 border-slate-100 grayscale opacity-60")
              )}
            >
              {/* Unlocked Badge */}
              {isUnlocked && (
                <div className="absolute top-4 right-4">
                  <CheckCircle2 size={24} className="text-green-500" />
                </div>
              )}

              {/* Icon Container */}
              <div className={cn(
                "w-20 h-20 rounded-3xl flex items-center justify-center text-4xl mb-2 transition-transform group-hover:scale-110",
                isUnlocked ? "bg-blue-50 text-blue-600 shadow-inner" : "bg-slate-200 text-slate-400"
              )}>
                {isUnlocked ? achievement.icon : <Lock size={32} />}
              </div>

              {/* Content */}
              <div className="space-y-2 flex-grow">
                <h3 className={cn(
                  "font-black text-lg leading-tight",
                  theme === 'midnight' ? "text-white" : "text-slate-900"
                )}>
                  {achievement.title}
                </h3>
                <p className="text-xs text-slate-500 font-bold leading-relaxed px-2">
                  {achievement.description}
                </p>
              </div>

              {/* Progress & Reward */}
              <div className="w-full space-y-3 pt-4 border-t border-slate-100 mt-auto">
                <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-slate-400">
                  <span>Progress</span>
                  <span className={cn(isUnlocked ? "text-green-600" : "")}>{status}</span>
                </div>
                <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    className={cn(
                      "h-full rounded-full transition-all",
                      isUnlocked ? "bg-green-500" : "bg-blue-500"
                    )}
                  />
                </div>
                {isUnlocked ? (
                  <div className="flex items-center justify-center gap-1.5 text-amber-500 font-black text-xs uppercase tracking-widest">
                    <Zap size={12} fill="currentColor" />
                    +{achievement.xpReward} XP EARNED
                  </div>
                ) : (
                  <div className="flex items-center justify-center gap-1.5 text-slate-400 font-black text-[10px] uppercase tracking-widest">
                    <Zap size={10} />
                    +{achievement.xpReward} XP REWARD
                  </div>
                )}
              </div>

              {/* Glow effect for unlocked */}
              {isUnlocked && (
                <div className="absolute inset-0 bg-blue-500/5 pointer-events-none group-hover:bg-blue-500/10 transition-colors" />
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
