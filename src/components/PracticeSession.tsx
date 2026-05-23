import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mission, ChatMessage, ThemeVibe } from '../types';
import { SteveMascot } from './SteveMascot';
import { chatWithSteve } from '../services/geminiService';
import { 
  Send, Mic, MicOff, ArrowLeft, RefreshCw, Sparkles, Volume2, Trophy 
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { cn } from '../lib/utils';

import confetti from 'canvas-confetti';

interface PracticeSessionProps {
  mission: Mission;
  onExit: () => void;
  onComplete: (xp: number, score?: number) => void;
  theme?: ThemeVibe;
}

export const PracticeSession: React.FC<PracticeSessionProps> = ({ 
  mission, 
  onExit, 
  onComplete,
  theme = 'classic'
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isSteveThinking, setIsSteveThinking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [steveMood, setSteveMood] = useState<'happy' | 'thinking' | 'proud' | 'neutral'>('happy');
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [turnCount, setTurnCount] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  
  // Quiz State
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [quizScore, setQuizScore] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [showAnswerFeedback, setShowAnswerFeedback] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const hasInitialized = useRef(false);

  const isQuizMode = mission.questions && mission.questions.length > 0;
  const currentQuestion = isQuizMode ? mission.questions![currentQuestionIdx] : null;

  const speakText = (text: string) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    if (!autoSpeak) return;
    const cleanText = text.replace(/#+ /g, '').replace(/\[.*?\]/g, '').replace(/\*+/g, '').trim();
    if (!cleanText) return;
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = 'en-US';
    utterance.rate = 0.9;
    utterance.pitch = 1.1;
    window.speechSynthesis.speak(utterance);
  };

  useEffect(() => {
    if (!isQuizMode && !hasInitialized.current) {
      hasInitialized.current = true;
      const welcome = async () => {
        setIsSteveThinking(true);
        setSteveMood('thinking');
        try {
          const response = await chatWithSteve(
            `Start mission: "${mission.title}". 
             SCENARIO: ${mission.description}.
             RULES: 
             1. You are Steve, a friendly English coach.
             2. Act as the other person in the scenario.
             3. After 5-6 turns, if the user does well, say "MISSION COMPLETE" and give a score.
             4. Start with a greeting.`,
            []
          );
          const cleanResponse = response.replace(/\[.*?\]/g, '').trim();
          setMessages([{ id: `steve-welcome-${Date.now()}`, role: 'model', text: cleanResponse }]);
          setIsSteveThinking(false);
          setSteveMood('happy');
          if (autoSpeak) speakText(cleanResponse);
        } catch (error) {
          console.error("Steve failed:", error);
          setIsSteveThinking(false);
        }
      };
      welcome();
    }
  }, [mission, isQuizMode]);

  const handleNextQuestion = () => {
    if (!isQuizMode) return;
    
    if (currentQuestionIdx < mission.questions!.length - 1) {
      setCurrentQuestionIdx(prev => prev + 1);
      setSelectedOption(null);
      setShowAnswerFeedback(false);
      setSteveMood('happy');
    } else {
      setIsFinished(true);
      setSteveMood('proud');
    }
  };

  const handleSelectOption = (option: string) => {
    if (showAnswerFeedback) return;
    setSelectedOption(option);
    const correct = option === currentQuestion?.correctAnswer;
    setIsCorrect(correct);
    setShowAnswerFeedback(true);
    
    if (correct) {
      setQuizScore(prev => prev + 1);
      setSteveMood('happy');
      speakText("Correct!");
    } else {
      setSteveMood('thinking');
      speakText("Not quite. The correct answer is " + currentQuestion?.correctAnswer);
    }
  };

  const resetQuiz = () => {
    setCurrentQuestionIdx(0);
    setQuizScore(0);
    setSelectedOption(null);
    setShowAnswerFeedback(false);
    setIsCorrect(false);
    setIsFinished(false);
    setSteveMood('happy');
  };

  const handleCompleteQuiz = () => {
    // XP based on quizScore out of 5
    // 5/5 = 100, 4/5 = 80, 3/5 = 60, 2/5 = 40, 1/5 = 20
    const pointsEarned = quizScore * 20;
    
    if (pointsEarned >= 80) {
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#2563eb', '#3b82f6', '#60a5fa', '#93c5fd']
      });
    }

    onComplete(pointsEarned, quizScore);
  };

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, isSteveThinking]);

  const handleSend = async (text: string) => {
    if (!text.trim() || isFinished) return;

    const userMsgId = `user-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
    const newMessages: ChatMessage[] = [...messages, { id: userMsgId, role: 'user', text }];
    setMessages(newMessages);
    setInputText('');
    setIsSteveThinking(true);
    setSteveMood('thinking');
    setTurnCount(prev => prev + 1);

    const history = messages.map(m => ({
      role: m.role,
      parts: [{ text: m.text }]
    }));

    const prompt = turnCount >= 5 
      ? `${text} (Steve, wrap up the scenario now. If they succeeded, say MISSION COMPLETE and give a score out of 100.)`
      : text;

    try {
      const response = await chatWithSteve(prompt, history);
      const moodMatch = response.match(/\[(HAPPY|THINKING|PROUD|NEUTRAL)\]/i);
      setSteveMood(moodMatch ? moodMatch[1].toLowerCase() as any : 'happy');

      const cleanResponse = response.replace(/\[.*?\]/g, '').trim();
      const modelMsgId = `steve-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
      setMessages([...newMessages, { id: modelMsgId, role: 'model', text: cleanResponse }]);
      if (autoSpeak) speakText(cleanResponse);

      if (cleanResponse.toUpperCase().includes("MISSION COMPLETE") || cleanResponse.toUpperCase().includes("WELL DONE")) {
         setSteveMood('proud');
         setIsFinished(true);
      }
    } catch (err) {
      console.error("Steve chat error: ", err);
      const errorMsgId = `error-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
      setMessages([...newMessages, { id: errorMsgId, role: 'model', text: "I'm having a hard time thinking right now. Could you please send that again or try in a moment? [THINKING]" }]);
      setSteveMood('thinking');
    } finally {
      setIsSteveThinking(false);
    }
  };

  const toggleListening = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      alert("Speech recognition is not supported in this browser.");
      return;
    }

    if (isListening) {
      setIsListening(false);
      // Logic to stop recognition
    } else {
      setIsListening(true);
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.lang = 'en-US';
      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        handleSend(transcript);
        setIsListening(false);
      };
      recognition.onerror = () => setIsListening(false);
      recognition.onend = () => setIsListening(false);
      recognition.start();
    }
  };

  return (
    <div className={cn(
      "fixed inset-0 z-50 flex flex-col md:flex-row transition-colors overflow-hidden",
      theme === 'midnight' ? "bg-slate-950" : "bg-slate-50"
    )}>
      {/* Left Sidebar - Steve & Mission Info */}
      <div className={cn(
        "w-full md:w-96 border-b md:border-b-0 md:border-r p-3 md:p-6 flex flex-col transition-all flex-shrink-0 md:h-full max-h-[18vh] md:max-h-full overflow-y-auto",
        theme === 'classic' && "bg-white border-slate-100",
        theme === 'brutalist' && "bg-white border-b-4 md:border-r-4 border-black",
        theme === 'midnight' && "bg-slate-900 border-slate-800"
      )}>
        <button 
          onClick={onExit}
          className={cn(
            "flex items-center gap-2 mb-2 md:mb-8 transition-colors text-[10px] md:text-sm font-bold",
            theme === 'midnight' ? "text-slate-500 hover:text-slate-300" : "text-slate-400 hover:text-slate-600"
          )}
        >
          <ArrowLeft size={16} /> <span className="md:inline">Exit</span><span className="hidden md:inline"> to Dashboard</span>
        </button>

        <div className="flex-1 flex flex-row md:flex-col items-center justify-between md:justify-center gap-2 md:gap-0">
          <div className="hidden md:block scale-[0.45] md:scale-100 flex-shrink-0 -ml-8 md:ml-0">
            <SteveMascot mood={steveMood} isListening={isListening} />
          </div>
          
          <div className="flex flex-1 md:flex-none flex-col items-start md:items-stretch gap-2">
            <div className={cn(
              "p-2 md:p-4 rounded-lg md:rounded-2xl border transition-all",
              theme === 'classic' && "bg-blue-50/50 border-blue-100",
              theme === 'midnight' && "bg-blue-900/20 border-blue-800"
            )}>
               <p className={cn(
                 "font-bold text-xs md:text-base truncate",
                 theme === 'midnight' ? "text-blue-100" : "text-blue-800"
               )}>{mission.title}</p>
            </div>
            
            <button 
              onClick={() => setAutoSpeak(!autoSpeak)}
              className={cn(
                "flex items-center justify-between gap-3 md:w-full px-3 py-1.5 md:p-4 rounded-lg md:rounded-2xl border transition-all",
                autoSpeak ? "bg-blue-600 text-white border-blue-500 shadow-lg shadow-blue-500/10" : "bg-slate-50 text-slate-400 border-slate-100"
              )}
            >
              <div className="flex items-center gap-1.5 md:gap-2">
                <Volume2 size={14} className="md:w-4 md:h-4" />
                <span className="text-[10px] md:text-xs font-bold uppercase tracking-wider">Voice</span>
              </div>
              <div className={cn(
                "w-7 md:w-10 h-3.5 md:h-5 rounded-full relative transition-colors",
                autoSpeak ? "bg-blue-400" : "bg-slate-200"
              )}>
                <motion.div 
                  animate={{ x: autoSpeak ? (window.innerWidth < 768 ? 14 : 20) : 2 }}
                  className="absolute top-0.5 md:top-1 w-2.5 md:h-3 md:w-3 h-2.5 bg-white rounded-full shadow-sm"
                />
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Main Area */}
      <div className={cn(
        "flex-1 flex flex-col min-h-0 relative transition-colors",
        theme === 'midnight' ? "bg-slate-950" : "bg-white"
      )}>
        <div 
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-2 md:p-8 space-y-3 md:space-y-6 scroll-smooth"
        >
          <AnimatePresence mode="wait">
            {!isQuizMode ? (
              <motion.div
                key="chat-mode"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-4 md:space-y-6"
              >
                {messages.map((msg, idx) => (
                  <motion.div
                    key={msg.id || `${msg.role}-${idx}`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={cn(
                      "flex",
                      msg.role === 'user' ? "justify-end" : "justify-start"
                    )}
                  >
                    <div className={cn(
                      "max-w-[95%] md:max-w-[70%] p-3 md:p-4 shadow-sm transition-all text-sm md:text-base",
                      msg.role === 'user' 
                        ? (theme === 'brutalist' ? "bg-blue-600 text-white border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]" : "bg-blue-600 text-white rounded-2xl rounded-tr-none") 
                        : (theme === 'midnight' 
                            ? "bg-slate-800 text-slate-100 rounded-2xl rounded-tl-none border border-slate-700" 
                            : (theme === 'brutalist' ? "bg-white text-black border-2 border-black rounded-none shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]" : "bg-slate-50 text-slate-800 rounded-2xl rounded-tl-none border border-slate-100"))
                    )}
                  >
                    {msg.role === 'model' ? (
                      <div className={cn(
                        "prose prose-sm",
                        theme === 'midnight' ? "prose-invert" : "prose-slate"
                      )}>
                        <ReactMarkdown>{msg.text}</ReactMarkdown>
                      </div>
                    ) : (
                      <p>{msg.text}</p>
                    )}
                    </div>
                  </motion.div>
                ))}

                {isSteveThinking && (
                  <motion.div
                    key="steve-typing-indicator"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex justify-start"
                  >
                    <div className={cn(
                      "p-4 flex gap-1",
                      theme === 'brutalist' ? "bg-white border-2 border-black" : "bg-slate-50 rounded-2xl rounded-tl-none"
                    )}>
                      <motion.div animate={{ opacity: [0.2, 1, 0.2] }} transition={{ repeat: Infinity, duration: 1 }} className="w-2 h-2 bg-blue-400 rounded-full" />
                      <motion.div animate={{ opacity: [0.2, 1, 0.2] }} transition={{ repeat: Infinity, duration: 1, delay: 0.2 }} className="w-2 h-2 bg-blue-400 rounded-full" />
                      <motion.div animate={{ opacity: [0.2, 1, 0.2] }} transition={{ repeat: Infinity, duration: 1, delay: 0.4 }} className="w-2 h-2 bg-blue-400 rounded-full" />
                    </div>
                  </motion.div>
                )}
              </motion.div>
            ) : (
              <motion.div 
                key={currentQuestionIdx}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="max-w-2xl mx-auto py-8 space-y-8"
              >
                <div className="flex items-center justify-between mb-8">
                   <div className="text-xs font-bold uppercase tracking-widest text-slate-400">
                     Question {currentQuestionIdx + 1} of {mission.questions?.length}
                   </div>
                   <div className="px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-xs font-black">
                     SCORE: {quizScore}
                   </div>
                </div>

                <div className="space-y-4">
                  <h2 className={cn(
                    "text-2xl md:text-4xl font-black leading-tight",
                    theme === 'midnight' ? "text-white" : "text-slate-900"
                  )}>
                    {currentQuestion?.text}
                  </h2>
                  {currentQuestion?.tamilHint && (
                    <p className="text-blue-600 font-bold bg-blue-50/50 p-3 rounded-xl border border-blue-100 italic">
                      {currentQuestion.tamilHint}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-3 pt-4">
                  {currentQuestion?.options?.map((option, choiceIdx) => {
                    const isSelected = selectedOption === option;
                    const isCorrectOption = option === currentQuestion.correctAnswer;
                    
                    let variantClass = theme === 'midnight' ? "bg-slate-900 border-slate-800 text-slate-300" : "bg-white border-slate-200 text-slate-700";
                    
                    if (showAnswerFeedback) {
                      if (isCorrectOption) variantClass = "bg-green-100 border-green-500 text-green-700 font-bold scale-[1.02]";
                      else if (isSelected && !isCorrectOption) variantClass = "bg-red-50 border-red-200 text-red-600 opacity-70";
                      else variantClass = "opacity-40 grayscale-[0.5]";
                    } else if (isSelected) {
                      variantClass = "bg-blue-600 border-blue-600 text-white scale-[1.02] shadow-xl shadow-blue-500/20";
                    }

                    return (
                      <motion.button
                        key={`${option}-${choiceIdx}`}
                        whileTap={{ scale: 0.98 }}
                        disabled={showAnswerFeedback}
                        onClick={() => handleSelectOption(option)}
                        className={cn(
                          "w-full p-5 text-left rounded-2xl border-2 transition-all font-bold text-lg flex items-center justify-between",
                          variantClass
                        )}
                      >
                        {option}
                        {showAnswerFeedback && isCorrectOption && <Sparkles size={20} className="text-green-600" />}
                      </motion.button>
                    );
                  })}
                </div>

                {showAnswerFeedback && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex flex-col items-center gap-4 pt-8"
                  >
                    <div className={cn(
                      "text-center p-4 rounded-2xl w-full font-bold",
                      isCorrect ? "text-green-600 bg-green-50" : "text-amber-600 bg-amber-50"
                    )}>
                      {isCorrect ? "Spot on! That's perfect." : `The correct answer was: ${currentQuestion?.correctAnswer}`}
                    </div>
                    <button
                      onClick={handleNextQuestion}
                      className="w-full py-4 bg-blue-600 text-white rounded-2xl font-black text-xl shadow-xl shadow-blue-500/30 hover:bg-blue-700"
                    >
                      {currentQuestionIdx < mission.questions!.length - 1 ? "Next Question" : "See Results"}
                    </button>
                  </motion.div>
                )}
              </motion.div>
            )}

            {isFinished && isQuizMode && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="max-w-xl mx-auto py-12 px-8 bg-white rounded-[3rem] shadow-2xl border border-slate-100 text-center space-y-8 relative overflow-hidden"
              >
                {quizScore >= 4 && (
                  <div className="absolute inset-0 bg-blue-500/5 -z-10 animate-pulse" />
                )}
                
                <div className="space-y-4">
                  <div className="text-6xl mx-auto">
                    {quizScore === 5 ? '🎉' : quizScore >= 3 ? '💪' : '📚'}
                  </div>
                  <h2 className={cn("text-4xl font-black", theme === 'midnight' ? "text-white" : "text-slate-900")}>
                    Test Completed
                  </h2>
                  <p className="text-slate-500 font-bold text-lg">
                    {quizScore === 5 ? "Excellent! You're a natural! 🚀" : 
                     quizScore >= 3 ? "Great job! Keep improving your English! 💪" : 
                     "Keep practicing! You'll get there. 📚"}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100">
                    <div className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">Score</div>
                    <div className="text-3xl font-black text-blue-600">{quizScore} / 5</div>
                  </div>
                  <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100">
                    <div className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">Percentage</div>
                    <div className="text-3xl font-black text-slate-800">{(quizScore/5)*100}%</div>
                  </div>
                </div>

                <div className="flex flex-col gap-2 p-6 bg-blue-50/50 rounded-3xl border border-blue-100">
                   <div className="text-[10px] font-black uppercase text-blue-400 tracking-widest">Points Earned</div>
                   <div className="text-4xl font-black text-blue-600">+{quizScore * 20} XP</div>
                </div>

                <div className="flex items-center justify-center gap-8 text-xs font-bold uppercase tracking-wider">
                  <div className="flex items-center gap-2 text-green-600">
                    <div className="w-2 h-2 bg-green-500 rounded-full" />
                    Correct: {quizScore}
                  </div>
                  <div className="flex items-center gap-2 text-red-500">
                    <div className="w-2 h-2 bg-red-500 rounded-full" />
                    Wrong: {5 - quizScore}
                  </div>
                </div>

                <div className="flex flex-col gap-3 pt-4">
                  <button
                    onClick={handleCompleteQuiz}
                    className="w-full py-5 bg-blue-600 text-white rounded-[1.5rem] font-black text-lg shadow-xl shadow-blue-500/20 hover:bg-blue-700 transition-all flex items-center justify-center gap-2"
                  >
                    Go Back
                  </button>
                  <button
                    onClick={resetQuiz}
                    className="w-full py-4 bg-slate-100 text-slate-600 rounded-[1.5rem] font-bold text-sm transition-all flex items-center justify-center gap-2 hover:bg-slate-200"
                  >
                    <RefreshCw size={16} />
                    Try Again
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Input Controls */}
        <div className={cn(
          "p-3 md:p-8 border-t transition-colors",
          theme === 'midnight' ? "bg-slate-900 border-slate-800" : "bg-white border-slate-100"
        )}>
          {!isFinished && (
            <div className="max-w-3xl mx-auto flex gap-2 md:gap-4 items-center">
              {!isQuizMode && (
                <>
                  <div className="relative flex-1">
                    <input 
                      type="text" 
                      value={inputText}
                      onChange={(e) => setInputText(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleSend(inputText)}
                      placeholder="Talk to Steve..."
                      className={cn(
                        "w-full px-4 md:px-6 py-3 md:py-4 focus:outline-none transition-all text-sm md:text-base",
                        theme === 'midnight' && "bg-slate-800 border-slate-700 text-white rounded-xl md:rounded-2xl focus:ring-blue-500/20",
                        theme === 'brutalist' && "bg-white border-4 border-black rounded-none shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] focus:translate-x-1 focus:-translate-y-1 focus:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]",
                        theme === 'classic' && "bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500/20"
                      )}
                    />
                    <button 
                      onClick={() => handleSend(inputText)}
                      className={cn(
                        "absolute right-4 top-1/2 -translate-y-1/2 p-2 text-white transition-all",
                        theme === 'brutalist' ? "bg-black border-2 border-black" : "bg-blue-600 rounded-xl hover:bg-blue-700"
                      )}
                    >
                      <Send size={18} />
                    </button>
                  </div>
                  
                  <motion.button 
                    whileTap={{ scale: 0.9 }}
                    onClick={toggleListening}
                    className={cn(
                      "p-3 md:p-4 transition-all",
                      isListening 
                        ? "bg-red-500 text-white shadow-xl shadow-red-500/20 animate-pulse" 
                        : (theme === 'midnight' ? "bg-slate-800 text-slate-300 hover:bg-slate-700 rounded-xl md:rounded-2xl" : (theme === 'brutalist' ? "bg-white border-4 border-black rounded-none" : "bg-slate-100 text-slate-600 hover:bg-slate-200 rounded-xl md:rounded-2xl"))
                    )}
                  >
                    {isListening ? <MicOff size={20} className="md:w-6 md:h-6" /> : <Mic size={20} className="md:w-6 md:h-6" />}
                  </motion.button>
                </>
              )}
            </div>
          )}
          
          <p className="hidden md:flex text-center text-[10px] text-slate-400 mt-4 uppercase tracking-widest font-bold items-center justify-center gap-1">
            <Sparkles size={10} /> Powered by Steve's Brain
          </p>
        </div>
      </div>
    </div>
  );
};
