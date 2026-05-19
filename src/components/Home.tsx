import React from 'react';
import { motion } from 'motion/react';
import { Bot, MessageCircle, Sparkles, Zap, ArrowRight, GraduationCap, LucideIcon } from 'lucide-react';
import { cn } from '../lib/utils';
import { ThemeVibe, Mission } from '../types';

interface HomeProps {
  theme: ThemeVibe;
  onStartFreeTalk: (mission: Mission) => void;
  onGoToDashboard: () => void;
}

export const Home: React.FC<HomeProps> = ({ theme, onStartFreeTalk, onGoToDashboard }) => {
  const freeTalkMission: Mission = {
    id: 'free-talk',
    title: 'Free Talk with Steve',
    tamilTitle: 'ஸ்டீவ் உடன் உரையாடுங்கள்',
    description: 'Talk about anything! Practice your sentences and get instant corrections.',
    xpReward: 0,
    icon: 'message',
    category: 'social',
  };

  const features = [
    {
      title: 'Chat with Steve',
      description: 'The world\'s most patient English coach for Tamil speakers.',
      icon: MessageCircle,
      iconColor: 'text-blue-500',
      color: 'bg-blue-50'
    },
    {
      title: 'Get Corrections',
      description: 'Steve fixes your grammar and explains the "Tamil Logic" behind rules.',
      icon: Sparkles,
      iconColor: 'text-amber-500',
      color: 'bg-amber-50'
    },
    {
      title: 'Talk Fluent',
      description: 'Build confidence for real-life conversations and interviews.',
      icon: Zap,
      iconColor: 'text-purple-500',
      color: 'bg-purple-50'
    }
  ];

  return (
    <div className="w-full max-w-6xl mx-auto px-4 py-8 space-y-16">
      {/* Hero Section */}
      <section className="text-center space-y-8 py-12 md:py-24">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="inline-block p-6 bg-blue-600 text-white rounded-[2.5rem] shadow-2xl shadow-blue-500/40 mb-4"
        >
          <Bot size={64} className="md:w-20 md:h-20" />
        </motion.div>

        <div className="space-y-4">
          <motion.h1
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className={cn(
              "text-5xl md:text-8xl font-display font-black tracking-tighter leading-[0.9]",
              theme === 'midnight' ? "text-white" : "text-slate-900"
            )}
          >
            Speak with <span className="text-blue-600 text-glow">Steve</span>
          </motion.h1>
          <motion.p
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
            className={cn(
              "text-lg md:text-2xl text-slate-500 max-w-2xl mx-auto font-medium",
              theme === 'midnight' && "text-slate-400"
            )}
          >
            The judgment-free coach for Tamil speakers. Master English without mental translation.
          </motion.p>
        </div>

        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4"
        >
          <button
            onClick={onGoToDashboard}
            className="w-full sm:w-auto px-8 py-4 bg-blue-600 text-white rounded-2xl font-black text-lg shadow-xl shadow-blue-500/30 hover:bg-blue-700 hover:scale-105 transition-all flex items-center justify-center gap-3 group"
          >
            <GraduationCap size={24} />
            Start Daily Tests
            <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
          </button>
          
          <button
            onClick={() => onStartFreeTalk(freeTalkMission)}
            className={cn(
              "w-full sm:w-auto px-8 py-4 rounded-2xl font-black text-lg border-2 transition-all hover:scale-105 flex items-center justify-center gap-3",
              theme === 'midnight' ? "border-slate-800 text-white hover:bg-slate-900" : "border-slate-200 text-slate-800 hover:bg-slate-50"
            )}
          >
            <MessageCircle size={24} />
            Free Chat
          </button>
        </motion.div>
      </section>

      {/* Features Grid */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-20">
        {features.map((feature, idx) => {
          const Icon = feature.icon;
          return (
            <motion.div
              key={feature.title}
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3 + idx * 0.1 }}
              className={cn(
                "p-8 rounded-[2rem] border transition-all",
                theme === 'midnight' ? "bg-slate-900 border-slate-800" : "bg-white border-slate-100 shadow-sm"
              )}
            >
              <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center mb-6", feature.color)}>
                <Icon size={32} className={feature.iconColor} />
              </div>
              <h3 className={cn("text-2xl font-black mb-3", theme === 'midnight' ? "text-white" : "text-slate-900")}>
                {feature.title}
              </h3>
              <p className={cn("text-slate-500 leading-relaxed", theme === 'midnight' && "text-slate-400")}>
                {feature.description}
              </p>
            </motion.div>
          );
        })}
      </section>
    </div>
  );
};
