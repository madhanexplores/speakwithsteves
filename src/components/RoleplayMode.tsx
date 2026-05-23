import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  RoleplayScenario, 
  ROLEPLAY_SCENARIOS, 
  ChatMessage, 
  ThemeVibe 
} from '../types';
import { 
  Theater, 
  Send, 
  Mic, 
  ArrowLeft, 
  User, 
  Bot, 
  Sparkles, 
  Smile, 
  CheckCircle2,
  Trash2,
  ChevronRight,
  Zap,
  Clock,
  LayoutGrid
} from 'lucide-react';
import { cn } from '../lib/utils';
import { chatWithSteve } from '../services/geminiService';

interface RoleplayModeProps {
  onExit: () => void;
  onComplete: (xp: number) => void;
  theme?: ThemeVibe;
}

export const RoleplayMode: React.FC<RoleplayModeProps> = ({ onExit, onComplete, theme = 'classic' }) => {
  const [activeScenario, setActiveScenario] = useState<RoleplayScenario | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [funnyMode, setFunnyMode] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleStartRoleplay = (scenario: RoleplayScenario) => {
    setActiveScenario(scenario);
    setMessages([
      { id: `rp-init-${Date.now()}`, role: 'model', text: scenario.initialMessage }
    ]);
  };

  const handleSendMessage = async () => {
    if (!input.trim() || !activeScenario) return;

    const userMessage = input.trim();
    setInput('');
    const userMsgId = `rp-user-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
    setMessages(prev => [...prev, { id: userMsgId, role: 'user', text: userMessage }]);
    setIsTyping(true);

    // Prepare roleplay prompt context
    const roleplayContext = `
      Scenario: ${activeScenario.title}
      Context: ${activeScenario.description}
      Funny Mode: ${funnyMode ? 'ON (Give playful, funny grammar reactions)' : 'OFF'}
      
      Steve's Role: You are roleplaying the other character in this scenario.
      Instruction:
      1. No emojis allowed in any part of your response.
      2. Focus strictly on correcting wording and verb flow. Do not focus on capitalization or minor punctuation.
      3. If the user's sentence is correct, briefly appreciate them and continue the conversation.
      4. If there is a mistake, provide a brief, clear correction (e.g. "Correction: ...") first, then continue the conversation naturally.
      5. Keep the conversation flowing based on the scenario.
    `;

    // Format history for Gemini service
    const history = messages.map(msg => ({
      role: msg.role,
      parts: [{ text: msg.text }]
    }));

    // We add the specific roleplay context to the system instructions by appending it if we were modifying the service,
    // but here we just send it as part of the conversation or we can slightly tweak how we call it.
    // For now, I'll just pass a modified message or rely on a new service function if needed.
    // Let's just use the existing service for simplicity, but maybe I should add a specialized one.
    
    try {
      const response = await chatWithSteve(`${roleplayContext}\nUser says: ${userMessage}`, history);
      const modelMsgId = `rp-steve-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
      setMessages(prev => [...prev, { id: modelMsgId, role: 'model', text: response }]);
    } catch (error) {
      console.error(error);
    } finally {
      setIsTyping(false);
    }
  };

  const finishRoleplay = () => {
    if (activeScenario) {
      onComplete(activeScenario.xpReward);
    }
    onExit();
  };

  if (!activeScenario) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-8 md:py-16 space-y-12">
        {/* Header Section */}
        <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-700 p-8 md:p-16 text-white shadow-2xl shadow-blue-200">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-blue-400/20 rounded-full blur-2xl translate-y-1/2 -translate-x-1/2" />
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative z-10 text-center space-y-6"
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/20 backdrop-blur-md rounded-full text-xs font-black uppercase tracking-[0.2em]">
              <Sparkles size={14} className="text-amber-300" />
              New Feature
            </div>
            <h1 className="text-4xl md:text-6xl font-black tracking-tight drop-shadow-sm">
              Roleplay Mode 🎭
            </h1>
            <p className="text-lg md:text-xl text-blue-50 font-medium max-w-2xl mx-auto leading-relaxed">
              Practice real-life English conversations with Steve. Face interviews, order food, and make friends in a safe AI-powered environment.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
              <div className="flex items-center gap-2 px-4 py-2 bg-black/20 rounded-2xl">
                <Smile size={18} className="text-pink-300" />
                <span className="text-sm font-bold">Funny Mode</span>
                <button 
                  onClick={() => setFunnyMode(!funnyMode)}
                  className={cn(
                    "w-10 h-5 rounded-full transition-all relative ml-2",
                    funnyMode ? "bg-pink-500" : "bg-white/20"
                  )}
                >
                  <motion.div 
                    animate={{ x: funnyMode ? 22 : 2 }}
                    className="absolute top-0.5 w-4 h-4 bg-white rounded-full shadow-sm"
                  />
                </button>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Scenarios Grid */}
        <div className="space-y-8">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-black flex items-center gap-2">
              <LayoutGrid size={24} className="text-blue-600" />
              Choose Your Scenario
            </h2>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-8">
            {ROLEPLAY_SCENARIOS.map((scenario, idx) => (
              <ScenarioCard 
                key={scenario.id} 
                scenario={scenario} 
                index={idx}
                onStart={() => handleStartRoleplay(scenario)}
                theme={theme}
              />
            ))}
          </div>
        </div>

        {/* Footer actions */}
        <div className="flex justify-center pt-8">
          <button 
            onClick={onExit}
            className="flex items-center gap-2 px-8 py-3 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-full font-black text-sm transition-all"
          >
            <ArrowLeft size={18} />
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  // Chat Interface
  return (
    <div className="fixed inset-0 z-50 bg-white flex flex-col md:p-4 h-screen">
      <div className="max-w-4xl mx-auto w-full flex-1 flex flex-col bg-white md:rounded-[2rem] md:shadow-2xl overflow-hidden border border-slate-100">
        {/* Chat Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-white sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
              <Bot size={24} />
            </div>
            <div>
              <h3 className="font-black text-sm">{activeScenario.title}</h3>
              <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                Live Practice
                {funnyMode && <span className="ml-2 text-pink-500">😂 Funny Mode ON</span>}
              </div>
            </div>
          </div>
          <button 
            onClick={() => setActiveScenario(null)}
            className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-400"
          >
            <ArrowLeft size={20} />
          </button>
        </div>

        {/* Messages */}
        <div 
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-6 space-y-6 scroll-smooth bg-slate-50/50"
        >
          <AnimatePresence>
            {messages.map((msg, idx) => (
              <motion.div
                key={msg.id || `${msg.role}-${idx}`}
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                className={cn(
                  "flex items-start gap-3",
                  msg.role === 'user' ? "flex-row-reverse" : "flex-row"
                )}
              >
                <div className={cn(
                  "w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-white shadow-sm",
                  msg.role === 'user' ? "bg-slate-800" : "bg-blue-600"
                )}>
                  {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
                </div>
                <div className={cn(
                  "max-w-[85%] px-4 py-3 rounded-2xl text-sm font-medium leading-relaxed shadow-sm",
                  msg.role === 'user' 
                    ? "bg-slate-800 text-white rounded-tr-none" 
                    : "bg-white border border-slate-100 rounded-tl-none text-slate-800"
                )}>
                  {msg.text}
                </div>
              </motion.div>
            ))}
            {isTyping && (
              <motion.div 
                key="steve-rp-typing"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-center gap-2 text-slate-400 font-black text-[10px] uppercase tracking-widest"
              >
                <div className="flex gap-1">
                  <motion.div animate={{ opacity: [0, 1, 0] }} transition={{ repeat: Infinity, duration: 1 }} className="w-1 h-1 bg-blue-600 rounded-full" />
                  <motion.div animate={{ opacity: [0, 1, 0] }} transition={{ repeat: Infinity, duration: 1, delay: 0.2 }} className="w-1 h-1 bg-blue-600 rounded-full" />
                  <motion.div animate={{ opacity: [0, 1, 0] }} transition={{ repeat: Infinity, duration: 1, delay: 0.4 }} className="w-1 h-1 bg-blue-600 rounded-full" />
                </div>
                Steve is thinking
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer Area with Buttons */}
        <div className="p-6 bg-white border-t border-slate-100 space-y-6">
          <AnimatePresence>
            {messages.length > 5 && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col sm:flex-row justify-center gap-3"
              >
                <button 
                  onClick={finishRoleplay}
                  className="flex items-center justify-center gap-2 px-8 py-3 bg-green-500 text-white rounded-2xl font-black text-xs shadow-lg shadow-green-200 hover:bg-green-600 transition-all uppercase tracking-widest min-w-[200px]"
                >
                  <CheckCircle2 size={16} />
                  Complete Roleplay (+{activeScenario.xpReward} XP)
                </button>
                <button 
                  onClick={() => setMessages(prev => [...prev, { id: `rp-steve-continue-${Date.now()}`, role: 'model', text: "Keep going! You're doing great. What else would you like to discuss in this scenario?" }])}
                  className="flex items-center justify-center gap-2 px-8 py-3 bg-blue-50 text-blue-600 rounded-2xl font-black text-xs hover:bg-blue-100 transition-all uppercase tracking-widest min-w-[200px]"
                >
                  <Zap size={16} />
                  Continue
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex items-center gap-3">
            <button className="p-4 bg-slate-100 text-slate-500 rounded-[1.25rem] hover:bg-slate-200 transition-all">
              <Mic size={24} />
            </button>
            <div className="flex-1 relative">
              <input 
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                placeholder="Type your response..."
                className="w-full bg-slate-100 border-none rounded-[1.25rem] px-6 py-4 text-sm font-medium focus:ring-2 focus:ring-blue-500/20 transition-all outline-none"
              />
              <button 
                onClick={handleSendMessage}
                disabled={!input.trim() || isTyping}
                className="absolute right-2 top-2 p-2.5 bg-blue-600 text-white rounded-xl shadow-lg shadow-blue-200 hover:bg-blue-700 transition-all disabled:opacity-50"
              >
                <Send size={20} />
              </button>
            </div>
            <button 
              onClick={() => {
                if(window.confirm("Abandon this roleplay session?")) setActiveScenario(null);
              }}
              className="p-4 bg-red-50 text-red-500 rounded-[1.25rem] hover:bg-red-100 transition-all"
            >
              <Trash2 size={24} />
            </button>
          </div>
          
          <div className="flex items-center justify-between gap-4 px-2">
             <button 
              onClick={() => setActiveScenario(null)}
              className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 hover:text-slate-600 transition-all flex items-center gap-1.5 py-2"
            >
              <ArrowLeft size={14} />
              Exit Roleplay
            </button>
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
              Session: {activeScenario.difficulty} Level
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

interface ScenarioCardProps {
  scenario: RoleplayScenario;
  index: number;
  onStart: () => void;
  theme: ThemeVibe;
}

const ScenarioCard: React.FC<ScenarioCardProps> = ({ scenario, index, onStart, theme }) => {
  const diffColors = {
    Beginner: 'text-green-600 bg-green-50',
    Intermediate: 'text-blue-600 bg-blue-50',
    Advanced: 'text-purple-600 bg-purple-50'
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      whileHover={{ y: -8, scale: 1.02 }}
      className={cn(
        "group relative flex flex-col rounded-3xl border transition-all p-4 md:p-6 h-full",
        theme === 'midnight' 
          ? "bg-slate-900 border-slate-800 hover:border-blue-500/50" 
          : "bg-white border-slate-100 shadow-xl shadow-slate-200/50 hover:shadow-blue-200/50 hover:border-blue-200"
      )}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="w-12 h-12 md:w-14 md:h-14 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl flex items-center justify-center text-3xl md:text-4xl shadow-sm border border-blue-100/50 transition-transform group-hover:scale-110 group-hover:rotate-6">
          {scenario.icon}
        </div>
        <div className="flex flex-col items-end gap-1">
          <span className={cn(
            "text-[8px] md:text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full",
            diffColors[scenario.difficulty]
          )}>
            {scenario.difficulty}
          </span>
          <div className="flex items-center gap-1 text-[10px] font-black text-amber-500 opacity-80">
            <Zap size={10} fill="currentColor" />
            {scenario.xpReward} XP
          </div>
        </div>
      </div>

      <div className="space-y-2 flex-grow mb-6">
        <h3 className="text-base md:text-lg font-black leading-tight group-hover:text-blue-600 transition-colors">
          {scenario.title}
        </h3>
        <p className="text-[11px] md:text-xs text-slate-500 font-bold leading-relaxed line-clamp-2">
          {scenario.description}
        </p>
      </div>

      <button 
        onClick={onStart}
        className="w-full flex items-center justify-center gap-2 py-3 bg-slate-900 text-white rounded-2xl font-black text-[10px] md:text-xs uppercase tracking-widest transition-all group-hover:bg-blue-600 group-hover:shadow-lg group-hover:shadow-blue-200 active:scale-95"
      >
        <span>Start Roleplay</span>
        <ChevronRight size={14} className="transition-transform group-hover:translate-x-1" />
      </button>
    </motion.div>
  );
};
