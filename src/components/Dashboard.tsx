import React from 'react';
import { motion } from 'motion/react';
import { UserStats, Mission, ThemeVibe, UserProfile, ACHIEVEMENTS } from '../types';
import { 
  Coffee, Briefcase, Plane, Sparkles, MessageCircle, Bot, Layout, Target,
  CheckCircle2, Trophy, Award, TrendingUp, Zap, Flame
} from 'lucide-react';
import { cn } from '../lib/utils';
import { auth } from '../lib/firebase';

const MISSIONS: Mission[] = [
  {
    id: 'm1',
    title: 'Basic Grammar',
    tamilTitle: 'அடிப்படை இலக்கணம்',
    description: 'Master sentence structure and parts of speech.',
    xpReward: 100,
    icon: 'target',
    category: 'grammar',
    questions: [
      { id: 'q1_1', type: 'multiple-choice', text: 'Choose the correct sentence.', options: ["She don't like coffee.", "She doesn't like coffee.", "She not like coffee.", "She didn't likes coffee."], correctAnswer: "She doesn't like coffee." },
      { id: 'q1_2', type: 'fill-in-the-blank', text: 'I ___ to school yesterday.', options: ['go', 'gone', 'went', 'going'], correctAnswer: 'went' },
      { id: 'q1_3', type: 'multiple-choice', text: 'Choose the correct pronoun: ___ is my best friend.', options: ['He', 'Him', 'His', 'He is'], correctAnswer: 'He' },
      { id: 'q1_4', type: 'fill-in-the-blank', text: 'The cat is ___ the table.', options: ['on', 'to', 'at', 'with'], correctAnswer: 'on' },
      { id: 'q1_5', type: 'multiple-choice', text: 'What is the plural of "child"?', options: ['childs', 'children', 'childrens', 'childes'], correctAnswer: 'children' }
    ]
  },
  {
    id: 'm2',
    title: 'Verb Tenses',
    tamilTitle: 'வினைச் சொற்கள்',
    description: 'Understand past, present, and future timings.',
    xpReward: 100,
    icon: 'zap',
    category: 'grammar',
    questions: [
      { id: 'q2_1', type: 'fill-in-the-blank', text: 'They ___ playing football right now.', options: ['is', 'am', 'are', 'be'], correctAnswer: 'are' },
      { id: 'q2_2', type: 'multiple-choice', text: 'Which is future tense?', options: ['I eat', 'I ate', 'I will eat', 'I am eating'], correctAnswer: 'I will eat' },
      { id: 'q2_3', type: 'fill-in-the-blank', text: 'She ___ her homework already.', options: ['done', 'has done', 'do', 'did'], correctAnswer: 'has done' },
      { id: 'q2_4', type: 'multiple-choice', text: 'Past tense of "buy"?', options: ['buyed', 'buying', 'bought', 'boughts'], correctAnswer: 'bought' },
      { id: 'q2_5', type: 'fill-in-the-blank', text: 'We ___ to the beach last Sunday.', options: ['go', 'went', 'gone', 'goes'], correctAnswer: 'went' }
    ]
  },
  {
    id: 'm3',
    title: 'Daily Conversation',
    tamilTitle: 'தினசரி உரையாடல்',
    description: 'Learn common phrases for everyday life.',
    xpReward: 100,
    icon: 'message',
    category: 'social',
    questions: [
      { id: 'q3_1', type: 'multiple-choice', text: 'How do you respond to "How are you?"', options: ["I am a boy", "I am fine, thank you", "Good morning", "My name is John"], correctAnswer: "I am fine, thank you" },
      { id: 'q3_2', type: 'fill-in-the-blank', text: 'Could you please ___ the door?', options: ['open', 'opening', 'opened', 'opens'], correctAnswer: 'open' },
      { id: 'q3_3', type: 'multiple-choice', text: 'Where do you ask "How much is this?"', options: ['School', 'Shop', 'Park', 'Home'], correctAnswer: 'Shop' },
      { id: 'q3_4', type: 'fill-in-the-blank', text: 'Nice to ___ you.', options: ['meet', 'see', 'find', 'look'], correctAnswer: 'meet' },
      { id: 'q3_5', type: 'multiple-choice', text: 'How to ask for water?', options: ['Give water', 'Can I have some water?', 'Water want', 'Where water'], correctAnswer: 'Can I have some water?' }
    ]
  },
  {
    id: 'm4',
    title: 'Pronunciation Basics',
    tamilTitle: 'உச்சரிப்பு அடிப்படைகள்',
    description: 'Focus on sounds and common phonetic patterns.',
    xpReward: 100,
    icon: 'sparkles',
    category: 'social',
    questions: [
      { id: 'q4_1', type: 'multiple-choice', text: 'Which word starts with a vowel sound?', options: ['Cat', 'Dog', 'Apple', 'Pen'], correctAnswer: 'Apple' },
      { id: 'q4_2', type: 'fill-in-the-blank', text: 'The word "phone" sounds like ___ at the start.', options: ['p', 'f', 'h', 's'], correctAnswer: 'f' },
      { id: 'q4_3', type: 'multiple-choice', text: 'Which word rhymes with "Right"?', options: ['Late', 'Light', 'Wait', 'Rate'], correctAnswer: 'Light' },
      { id: 'q4_4', type: 'fill-in-the-blank', text: 'In "write", the letter "w" is ___.', options: ['loud', 'silent', 'hard', 'long'], correctAnswer: 'silent' },
      { id: 'q4_5', type: 'multiple-choice', text: 'Which has a long "a" sound?', options: ['Bat', 'Cake', 'Hat', 'Rat'], correctAnswer: 'Cake' }
    ]
  },
  {
    id: 'm5',
    title: 'Vocabulary Builder',
    tamilTitle: 'சொல்லகராதி மேம்பாடு',
    description: 'Expand your word knowledge for better expression.',
    xpReward: 100,
    icon: 'award',
    category: 'social',
    questions: [
      { id: 'q5_1', type: 'multiple-choice', text: 'Synonym of "Happy"?', options: ['Sad', 'Angry', 'Joyful', 'Tired'], correctAnswer: 'Joyful' },
      { id: 'q5_2', type: 'fill-in-the-blank', text: 'The opposite of "Hot" is ___.', options: ['Warm', 'Cold', 'Spicy', 'Wet'], correctAnswer: 'Cold' },
      { id: 'q5_3', type: 'multiple-choice', text: 'A person who cooks is a ___.', options: ['Doctor', 'Chef', 'Teacher', 'Pilot'], correctAnswer: 'Chef' },
      { id: 'q5_4', type: 'fill-in-the-blank', text: 'I use an ___ when it rains.', options: ['Umbrella', 'Hat', 'Coat', 'Bag'], correctAnswer: 'Umbrella' },
      { id: 'q5_5', type: 'multiple-choice', text: 'Which is a furniture?', options: ['Car', 'Table', 'Dog', 'Tree'], correctAnswer: 'Table' }
    ]
  },
  {
    id: 'm6',
    title: 'Sentence Correction',
    tamilTitle: 'வாக்கிய திருத்தம்',
    description: 'Identify and fix common errors in logic and grammar.',
    xpReward: 100,
    icon: 'trending-up',
    category: 'grammar',
    questions: [
      { id: 'q6_1', type: 'multiple-choice', text: 'Correct: "I seen him yesterday."', options: ['I see him yesterday', 'I saw him yesterday', 'I sawed him yesterday', 'I see him tomorrow'], correctAnswer: 'I saw him yesterday' },
      { id: 'q6_2', type: 'fill-in-the-blank', text: 'Correct: "He don\'t have a car." -> He ___ have a car.', options: ["does", "doesn't", "don't", "not"], correctAnswer: "doesn't" },
      { id: 'q6_3', type: 'multiple-choice', text: 'Correct: "They is happy."', options: ['They are happy', 'They am happy', 'They was happy', 'They be happy'], correctAnswer: 'They are happy' },
      { id: 'q6_4', type: 'fill-in-the-blank', text: 'Correct: "Me and him go." -> ___ and I go.', options: ['He', 'His', 'Him', 'He is'], correctAnswer: 'He' },
      { id: 'q6_5', type: 'multiple-choice', text: 'Correct: "I like apple."', options: ['I like apples', 'I am like apple', 'I likes apples', 'I liking apple'], correctAnswer: 'I like apples' }
    ]
  },
  {
    id: 'm7',
    title: 'Interview English',
    tamilTitle: 'நேர்காணல் ஆங்கிலம்',
    description: 'Showcase your skills professionally.',
    xpReward: 100,
    icon: 'briefcase',
    category: 'business',
    questions: [
      { id: 'q7_1', type: 'multiple-choice', text: 'Answer for "Why should we hire you?"', options: ["I need money", "I have the right skills and experience", "Because I am free", "I don't know"], correctAnswer: "I have the right skills and experience" },
      { id: 'q7_2', type: 'fill-in-the-blank', text: 'Tell me ___ yourself.', options: ['with', 'about', 'on', 'to'], correctAnswer: 'about' },
      { id: 'q7_3', type: 'multiple-choice', text: 'Professional way to ask about salary?', options: ['How much money?', 'What is the budget for this role?', 'Give me pay info', 'Money please'], correctAnswer: 'What is the budget for this role?' },
      { id: 'q7_4', type: 'fill-in-the-blank', text: 'My ___ is problem solving.', options: ['strongness', 'strength', 'strongs', 'best'], correctAnswer: 'strength' },
      { id: 'q7_5', type: 'multiple-choice', text: 'How to end an interview?', options: ['Bye', 'Thank you for the opportunity', 'See ya', 'I am done'], correctAnswer: 'Thank you for the opportunity' }
    ]
  },
  {
    id: 'm8',
    title: 'Common Mistakes',
    tamilTitle: 'பொதுவான தவறுகள்',
    description: 'Avoid the most frequent errors made by learners.',
    xpReward: 100,
    icon: 'zap',
    category: 'grammar',
    questions: [
      { id: 'q8_1', type: 'multiple-choice', text: 'Its vs It\'s: ___ a sunny day.', options: ["Its", "It's", "Is", "It is's"], correctAnswer: "It's" },
      { id: 'q8_2', type: 'fill-in-the-blank', text: 'Their vs There: The book is over ___.', options: ['their', 'there', 'theyre', 'theirs'], correctAnswer: 'there' },
      { id: 'q8_3', type: 'multiple-choice', text: 'Your vs You\'re: ___ my favorite person.', options: ["Your", "You're", "You", "Yours"], correctAnswer: "You're" },
      { id: 'q8_4', type: 'fill-in-the-blank', text: 'Lose vs Loose: These pants are too ___.', options: ['lose', 'loose', 'loosing', 'loses'], correctAnswer: 'loose' },
      { id: 'q8_5', type: 'multiple-choice', text: 'Which is correct?', options: ['He go home', 'He goes home', 'He going home', 'He is go home'], correctAnswer: 'He goes home' }
    ]
  }
];

interface DashboardProps {
  stats: UserStats;
  profile?: UserProfile | null;
  onSelectMission: (mission: Mission) => void;
  onResetProgress?: () => void;
  theme?: ThemeVibe;
}

export const Dashboard: React.FC<DashboardProps> = ({ stats, profile, onSelectMission, onResetProgress, theme = 'classic' }) => {
  const getIcon = (name: string) => {
    switch (name) {
      case 'coffee': return <Coffee className="text-amber-500" />;
      case 'briefcase': return <Briefcase className="text-blue-500" />;
      case 'plane': return <Plane className="text-indigo-500" />;
      case 'message': return <MessageCircle className="text-blue-500" />;
      case 'social': return <Sparkles className="text-pink-500" />;
      case 'zap': return <Zap className="text-orange-500" />;
      case 'award': return <Award className="text-purple-500" />;
      case 'trending-up': return <TrendingUp className="text-green-500" />;
      default: return <Target className="text-blue-500" />;
    }
  };

  const completedIds = profile?.completedMissionIds || [];
  const testsOnly = MISSIONS.filter(m => m.questions && m.questions.length > 0);
  const completionPercentage = Math.round((completedIds.length / testsOnly.length) * 100) || 0;

  return (
    <div className="w-full max-w-6xl mx-auto p-4 md:p-8 space-y-12 relative pb-20">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-4xl h-96 bg-blue-500/5 blur-[120px] -z-10 rounded-full" />
      
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pt-4 text-center md:text-left">
        <div className="space-y-2">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={cn(
              "text-4xl md:text-6xl font-display font-black tracking-tight",
              theme === 'midnight' ? "text-white" : "text-slate-900"
            )}
          >
            English <span className="text-blue-600">Practice Tests</span>
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-slate-500 font-medium text-lg"
          >
            Complete tests, earn points, and improve your English skills.
          </motion.p>
        </div>

        {auth.currentUser && (
          <div className="px-4 py-2 bg-blue-50 text-blue-600 rounded-2xl text-xs font-bold uppercase tracking-widest border border-blue-100 hidden md:flex items-center gap-2">
            <Bot size={14} />
            <span>Learning as {auth.currentUser.displayName?.split(' ')[0]}</span>
          </div>
        )}
      </div>

      {/* Progress Cards Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* BOX 1: Total Points */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className={cn(
            "p-6 rounded-[2.5rem] border shadow-2xl flex items-center justify-between overflow-hidden relative group h-full",
            theme === 'midnight' ? "bg-slate-900 border-slate-800" : "bg-white border-blue-100"
          )}
        >
          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-110 transition-transform duration-500">
            <Trophy size={80} className="text-amber-500" />
          </div>
          <div className="space-y-1 relative z-10">
            <div className="flex items-center gap-2 text-amber-500 font-black uppercase tracking-widest text-[10px]">
              <span className="text-sm">⭐</span>
              <span>Points</span>
            </div>
            <div className="flex flex-col">
              <span className={cn(
                "text-4xl font-black leading-none flex items-baseline gap-1",
                theme === 'midnight' ? "text-white" : "text-slate-900"
              )}>
                <motion.span
                  key={stats.xp}
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  {stats.xp}
                </motion.span>
                <span className="text-sm text-slate-400 font-bold uppercase tracking-widest">XP</span>
              </span>
            </div>
          </div>
          <div className="w-12 h-12 bg-amber-50 text-amber-500 rounded-2xl flex items-center justify-center relative z-10 shrink-0">
            <Trophy size={24} />
          </div>
        </motion.div>

        {/* BOX 2: Streak Box */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className={cn(
            "p-6 rounded-[2.5rem] border shadow-2xl flex items-center justify-between overflow-hidden relative group h-full",
            theme === 'midnight' ? "bg-slate-900 border-slate-800" : "bg-white border-orange-100"
          )}
        >
          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:rotate-12 transition-transform duration-500">
            <Flame size={80} className="text-orange-500" />
          </div>
          <div className="space-y-1 relative z-10">
            <div className="flex items-center gap-2 text-orange-600 font-black uppercase tracking-widest text-[10px]">
              <span className="text-sm">🔥</span>
              <span>Streak</span>
            </div>
            <div className="flex flex-col">
              <span className={cn(
                "text-4xl font-black leading-none flex items-baseline gap-1",
                theme === 'midnight' ? "text-white" : "text-slate-900"
              )}>
                {stats.streak}
                <span className="text-sm text-slate-400 font-bold uppercase tracking-widest">Days</span>
              </span>
              <div className="flex items-center gap-1 text-[8px] font-black text-slate-400 uppercase tracking-widest mt-1">
                <Trophy size={8} /> 
                Best: {stats.longestStreak || stats.streak}
              </div>
            </div>
          </div>
          <div className="w-12 h-12 bg-orange-50 text-orange-600 rounded-2xl flex items-center justify-center relative z-10 shrink-0">
            <Flame size={24} />
          </div>
        </motion.div>

        {/* BOX 3: Completed Tests */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className={cn(
            "p-6 rounded-[2.5rem] border shadow-2xl flex flex-col justify-between overflow-hidden relative group h-full",
            theme === 'midnight' ? "bg-slate-900 border-slate-800" : "bg-white border-green-100"
          )}
        >
          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-110 transition-transform duration-500">
            <CheckCircle2 size={80} className="text-green-500" />
          </div>
          <div className="space-y-2 relative z-10 w-full">
            <div className="flex items-center gap-2 text-green-600 font-black uppercase tracking-widest text-[10px]">
              <span className="text-sm">✅</span>
              <span>Done</span>
            </div>
            <div className="flex items-baseline gap-1">
              <span className={cn(
                "text-4xl font-black leading-none",
                theme === 'midnight' ? "text-white" : "text-slate-900"
              )}>{completedIds.length}</span>
              <span className="text-sm text-slate-300 font-black">/ {testsOnly.length}</span>
            </div>
            <div className="w-full h-2 bg-slate-100 rounded-full mt-2 overflow-hidden border border-slate-50">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${completionPercentage}%` }}
                className="h-full bg-green-500 rounded-full"
              />
            </div>
          </div>
        </motion.div>
      </div>

      {/* Test Topics Section */}
      <div className="space-y-8">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-blue-600 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/20">
              <Layout size={24} />
            </div>
            <div>
              <h3 className={cn("text-2xl md:text-3xl font-black", theme === 'midnight' ? "text-white" : "text-slate-800")}>Test Topics</h3>
              <p className="text-sm text-slate-400 font-bold">Pick a topic and start practicing</p>
            </div>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {testsOnly.map((mission, idx) => {
            const isCompleted = completedIds.includes(mission.id);
            const difficulty = idx < 3 ? 'Beginner' : idx < 6 ? 'Intermediate' : 'Advanced';
            const diffColor = difficulty === 'Beginner' ? 'text-green-500 bg-green-50' : difficulty === 'Intermediate' ? 'text-blue-500 bg-blue-50' : 'text-orange-500 bg-orange-50';

            return (
              <motion.div
                key={mission.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 * idx }}
                className={cn(
                  "p-6 rounded-[2rem] transition-all shadow-xl group border flex flex-col gap-5 justify-between relative overflow-hidden",
                  theme === 'classic' && "bg-white border-slate-100 hover:shadow-blue-500/10",
                  theme === 'midnight' && "bg-slate-900 border-slate-800",
                  isCompleted && "border-green-100 bg-green-50/10 ring-2 ring-green-500/5"
                )}
              >
                {isCompleted && (
                  <div className="absolute -right-8 -top-8 w-24 h-24 bg-green-500/10 rounded-full blur-2xl" />
                )}

                <div className="flex justify-between items-start">
                  <div className={cn(
                    "w-12 h-12 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-sm",
                    theme === 'classic' && "bg-slate-50",
                    theme === 'midnight' && "bg-slate-800",
                    isCompleted && "bg-green-100"
                  )}>
                    {isCompleted ? <CheckCircle2 className="text-green-600" size={24} /> : getIcon(mission.icon)}
                  </div>
                  <div className={cn("px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider shadow-sm border border-transparent", diffColor)}>
                    {difficulty}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <h4 className={cn(
                      "font-black text-xl leading-tight transition-all",
                      theme === 'midnight' ? "text-white" : "text-slate-800",
                      isCompleted && "line-through decoration-blue-500 decoration-[3px] opacity-40 italic"
                    )}>{mission.title}</h4>
                    {isCompleted && (
                      <span className="bg-green-100 text-green-600 text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider flex items-center gap-1">
                        <CheckCircle2 size={10} />
                        Completed
                      </span>
                    )}
                  </div>
                  <p className={cn(
                    "text-xs font-bold leading-relaxed",
                    theme === 'midnight' ? "text-slate-400" : "text-slate-500",
                    isCompleted && "opacity-30"
                  )}>{mission.description}</p>
                </div>

                <div className="flex items-center gap-4 text-[10px] font-black text-slate-400 uppercase tracking-widest pt-2">
                  <div className="flex items-center gap-1.5">
                    <Layout size={12} className="text-blue-500" />
                    <span>5 Questions</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Sparkles size={12} className="text-amber-500" />
                    <span>{isCompleted ? (profile?.missionScores?.[mission.id] || 0) * 20 : 100} XP</span>
                  </div>
                  {isCompleted && (
                    <div className="flex items-center gap-1.5 ml-auto">
                      <Target size={12} className="text-green-500" />
                      <span className="text-green-600">{profile?.missionScores?.[mission.id] || 0}/5 Score</span>
                    </div>
                  )}
                </div>

                <motion.button
                  whileHover={!isCompleted ? { scale: 1.02 } : {}}
                  whileTap={!isCompleted ? { scale: 0.98 } : {}}
                  onClick={() => onSelectMission(mission)}
                  disabled={isCompleted}
                  className={cn(
                    "w-full py-4 rounded-2xl font-black text-sm transition-all flex items-center justify-center gap-2 shadow-lg",
                    isCompleted 
                      ? "bg-green-100 text-green-600 border border-green-200 cursor-default shadow-transparent" 
                      : "bg-blue-600 text-white hover:bg-blue-700 shadow-blue-500/20 active:shadow-inner"
                  )}
                >
                  {isCompleted ? (
                    <>
                      <CheckCircle2 size={18} />
                      Completed
                    </>
                  ) : (
                    <>
                      Start Test
                      <TrendingUp size={18} className="group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </motion.button>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Achievements Section Snippet */}
      {profile && profile.achievements.length > 0 && (
         <div className="space-y-8 pt-12 border-t border-slate-100">
           <div className="flex items-center gap-3">
              <Trophy size={28} className="text-amber-500" />
              <h3 className={cn("text-2xl md:text-3xl font-black", theme === 'midnight' ? "text-white" : "text-slate-800")}>My Milestones</h3>
           </div>
           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
             {(() => {
               const uniqueAchs: typeof profile.achievements = [];
               const seen = new Set<string>();
               for (const a of profile.achievements) {
                 if (!seen.has(a.id)) {
                   seen.add(a.id);
                   uniqueAchs.push(a);
                 }
               }
               return uniqueAchs.map((ach, idx) => {
                 const details = ACHIEVEMENTS.find(a => a.id === ach.id);
                 return (
                   <motion.div
                     key={`${ach.id}_${idx}`}
                     whileHover={{ y: -4 }}
                     className={cn(
                       "p-6 rounded-[2rem] border flex items-center gap-4 transition-all shadow-sm",
                       theme === 'midnight' ? "bg-slate-900 border-slate-800" : "bg-white border-slate-100 hover:border-blue-100"
                     )}
                   >
                     <div className="text-4xl bg-slate-50 p-2 rounded-xl">{details?.icon || '🏆'}</div>
                     <div>
                       <h4 className="font-black text-sm text-slate-800">{details?.title}</h4>
                       <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">{details?.description}</p>
                     </div>
                   </motion.div>
                 );
               });
             })()}
           </div>
         </div>
       )}

      {/* Settings / Danger Zone */}
      <div className="pt-12 border-t border-slate-100 flex flex-col items-center gap-4">
        <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">Settings</p>
        <button
          onClick={onResetProgress}
          className="px-6 py-2 bg-red-50 text-red-500 rounded-full font-bold text-xs hover:bg-red-100 transition-colors"
        >
          Reset All Progress
        </button>
      </div>
    </div>
  );
};
