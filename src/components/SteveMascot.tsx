import React from 'react';
import { motion } from 'motion/react';
import { Bot, Sparkles, Smile, MessageCircle } from 'lucide-react';
import { ThemeVibe } from '../types';
import { cn } from '../lib/utils';

interface SteveMascotProps {
  mood?: 'happy' | 'thinking' | 'proud' | 'neutral';
  isListening?: boolean;
  theme?: ThemeVibe;
}

export const SteveMascot: React.FC<SteveMascotProps> = ({ 
  mood = 'neutral', 
  isListening = false,
  theme = 'classic'
}) => {
  return (
    <div className="relative flex flex-col items-center justify-center p-8">
      {/* Glow Effect - Static per user request */}
      <div
        className={cn(
          "absolute w-48 h-48 rounded-full blur-3xl -z-10 opacity-10",
          theme === 'midnight' ? "bg-blue-600" : "bg-blue-400"
        )}
      />

      {/* Main Body - Removed floating animation per user request */}
      <div
        className={cn(
          "relative p-6 transition-all",
          theme === 'classic' && "bg-white rounded-3xl shadow-2xl border-4 border-blue-50",
          theme === 'brutalist' && "bg-white border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] rounded-none",
          theme === 'midnight' && "bg-slate-800 rounded-3xl shadow-2xl border-4 border-slate-700"
        )}
      >
        <div className="relative">
          <Bot size={80} className={cn(
            "transition-colors",
            theme === 'midnight' ? "text-blue-400" : "text-blue-600",
            theme === 'brutalist' && "text-black"
          )} />
          
          {/* Eyes/Mood Face */}
          <div className="absolute inset-x-0 bottom-4 flex justify-center items-center gap-1">
             {mood === 'happy' && (
               <motion.div 
                 initial={{ scale: 0 }} 
                 animate={{ scale: 1 }}
                 className="flex gap-2"
               >
                 <Smile size={24} className={cn(
                   "transition-colors",
                   theme === 'midnight' ? "text-blue-300" : "text-blue-500",
                   theme === 'brutalist' && "text-black"
                 )} />
               </motion.div>
             )}
             {mood === 'thinking' && (
               <motion.div 
                 initial={{ scale: 0 }} 
                 animate={{ scale: 1 }}
               >
                 <Sparkles size={24} className="text-amber-500" />
               </motion.div>
             )}
          </div>
        </div>

        {/* Listening Indicator */}
        {isListening && (
          <div className="absolute -top-4 -right-4 bg-red-500 text-white text-[10px] px-2 py-1 rounded-full font-bold animate-pulse">
            REC
          </div>
        )}
      </div>

      {/* Speech Bubble Stem (optional) - Hidden on mobile per user request */}
      <div className="mt-4 text-center hidden md:block">
        <h3 className={cn(
          "font-bold text-lg",
          theme === 'midnight' ? "text-white" : "text-blue-900",
          theme === 'brutalist' && "text-black font-display uppercase tracking-wider"
        )}>Hi, I'm Steve!</h3>
        <p className={cn(
          "text-sm font-medium",
          theme === 'midnight' ? "text-blue-400" : "text-blue-500",
          theme === 'brutalist' && "text-black/60"
        )}>Your Tamil-English Coach</p>
      </div>
    </div>
  );
};
