import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

interface Message {
  sender: 'AURA' | 'YOU' | 'FEEDBACK';
  time: string;
  text: string;
}

declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

const speakText = (text: string) => {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel(); // Stop any ongoing speech
    const utterance = new SpeechSynthesisUtterance(text);
    
    // Attempt to find a natural English voice
    const voices = window.speechSynthesis.getVoices();
    const preferredVoice = voices.find(v => 
      v.name.includes('Google') || 
      v.name.includes('Natural') ||
      v.name.includes('Zira')
    );
    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }
    
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    window.speechSynthesis.speak(utterance);
  }
};

export const MockInterview: React.FC = () => {
  const navigate = useNavigate();
  const [inSimulation, setInSimulation] = useState(false);
  const [company, setCompany] = useState('Google');
  const [role, setRole] = useState('SDE 1');
  const [isRecording, setIsRecording] = useState(false);
  const [cameraActive, setCameraActive] = useState(true);
  const [activeResume, setActiveResume] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [sessionCompleted, setSessionCompleted] = useState(false);
  const [postInterviewReview, setPostInterviewReview] = useState<Array<{ question: string, userResponse: string, idealAnswer: string }>>([]);

  const userStr = typeof window !== 'undefined' ? localStorage.getItem('user') : null;
  const currentUser = userStr ? JSON.parse(userStr) : null;
  const userId = currentUser?.id;

  // Cleanup speech on unmount
  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      if (recognitionRef.current && isRecording) {
        recognitionRef.current.stop();
      }
    };
  }, [isRecording]);

  useEffect(() => {
    const resumeKey = userId ? `activeResume_${userId}` : null;
    try {
      const cached = resumeKey ? localStorage.getItem(resumeKey) : null;
      if (cached && cached !== 'null') {
        const data = JSON.parse(cached);
        setActiveResume(data);
        if (data.targetRole) setRole(data.targetRole);
        setLoading(false);
        return;
      }
    } catch (e) {
      // ignore
    }

    fetch('http://localhost:3000/api/resume/active', {
      headers: {
        Authorization: `Bearer ${localStorage.getItem('authToken') || ''}`
      }
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setActiveResume(data);
          if (data.targetRole) {
            setRole(data.targetRole);
          }
          try {
            if (userId) localStorage.setItem(`activeResume_${userId}`, JSON.stringify(data));
          } catch (e) {}
        } else {
          setActiveResume(null);
        }
        setLoading(false);
      })
      .catch(err => {
        console.log('Error fetching active resume in interview page:', err);
        setActiveResume(null);
        setLoading(false);
      });
  }, []);
  
  // Timer State
  const [timerSeconds, setTimerSeconds] = useState(0);
  
  // Conversation Messages
  const [messages, setMessages] = useState<Message[]>([]);
  
  const [inputValue, setInputValue] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll chat log
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isAnalyzing]);

  // Speech Recognition Setup
  const recognitionRef = useRef<any>(null);
  const baselineTextRef = useRef('');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SpeechRecognition) {
        recognitionRef.current = new SpeechRecognition();
        recognitionRef.current.continuous = true;
        recognitionRef.current.interimResults = true;

        recognitionRef.current.onresult = (event: any) => {
          let sessionTranscript = '';
          for (let i = 0; i < event.results.length; ++i) {
            sessionTranscript += event.results[i][0].transcript;
          }
          setInputValue(baselineTextRef.current + sessionTranscript);
        };

        recognitionRef.current.onerror = (event: any) => {
          console.error("Speech recognition error", event.error);
          setIsRecording(false);
        };

        recognitionRef.current.onend = () => {
          setIsRecording(false);
        };
      }
    }
  }, []);

  // Simulation timer ticking
  useEffect(() => {
    let interval: any;
    if (inSimulation) {
      interval = setInterval(() => {
        setTimerSeconds(prev => prev + 1);
      }, 1000);
    } else {
      setTimerSeconds(0);
    }
    return () => clearInterval(interval);
  }, [inSimulation]);

  const formatTimer = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleStart = () => {
    fetch('http://localhost:3000/api/interview/start', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('authToken') || ''}` },
      body: JSON.stringify({ company, role })
    })
      .then(res => res.json())
      .then(data => {
        setInSimulation(true);
        if (data.initialQuestion) {
          setMessages([data.initialQuestion]);
          speakText(data.initialQuestion.text);
        } else {
          const fallbackText = `Excellent. Let's dive into a technical scenario. Suppose you're designing a rate limiter for ${company}'s public APIs. How would you handle distributed consistency across different regions?`;
          setMessages([
            {
              sender: 'AURA',
              time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              text: fallbackText
            }
          ]);
          speakText(fallbackText);
        }
      })
      .catch(err => {
        console.log('Backend offline, starting offline simulation:', err);
        setInSimulation(true);
        const fallbackText = `Excellent. Let's dive into a technical scenario. Suppose you're designing a rate limiter for ${company}'s public APIs. How would you handle distributed consistency across different regions?`;
        setMessages([
          {
            sender: 'AURA',
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            text: fallbackText
          }
        ]);
        speakText(fallbackText);
      });
  };

  const handleSendMessage = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputValue.trim()) return;

    const userText = inputValue;
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    // Identify the question being answered
    const lastQuestionMsg = [...messages].reverse().find(m => m.sender === 'AURA');
    const lastQuestion = lastQuestionMsg ? lastQuestionMsg.text : 'Unknown Question';

    // 1. Add User message
    const newMessages = [...messages, { sender: 'YOU' as const, time: now, text: userText }];
    setMessages(newMessages);
    setInputValue('');
    setIsAnalyzing(true);

    // 2. Query backend for real response and feedback
    fetch('http://localhost:3000/api/interview/message', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('authToken') || ''}` },
      body: JSON.stringify({ text: userText, history: newMessages, company, role })
    })
      .then(res => res.json())
      .then(data => {
        setIsAnalyzing(false);
        setMessages(prev => [
          ...prev,
          { sender: 'AURA', time: data.reply.time, text: data.reply.text },
          { sender: 'FEEDBACK', time: data.feedback.time, text: data.feedback.text }
        ]);
        speakText(data.reply.text);
        if (data.idealAnswer) {
          setPostInterviewReview(prev => [...prev, {
            question: lastQuestion,
            userResponse: userText,
            idealAnswer: data.idealAnswer
          }]);
        }
      })
      .catch(err => {
        console.log('Backend offline, running fallback mock response:', err);
        setTimeout(() => {
          setIsAnalyzing(false);
          const auraReply = `That is an interesting approach to ${role}. Designing for ${company} requires managing strict edge-cases. Can you expand on how you would configure fallback clusters and replication logic?`;
          const aiFeedback = `AI Insight: You addressed latency scaling properly, but try naming specific tools (like Envoy, Anycast, or Redis Sentinel replication topologies) to increase depth.`;
          setMessages(prev => [
            ...prev,
            { sender: 'AURA', time: now, text: auraReply },
            { sender: 'FEEDBACK', time: now, text: aiFeedback }
          ]);
          speakText(auraReply);
          setPostInterviewReview(prev => [...prev, {
            question: lastQuestion,
            userResponse: userText,
            idealAnswer: 'The ideal answer involves configuring multi-region read replicas with a synchronous quorum write strategy...'
          }]);
        }, 1500);
      });
  };

  const handleMicToggle = () => {
    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
    } else {
      baselineTextRef.current = inputValue ? inputValue + ' ' : '';
      try {
        recognitionRef.current?.start();
        setIsRecording(true);
      } catch (e) {
        console.error("Recognition already started");
      }
    }
  };

  const handleCameraToggle = () => {
    setCameraActive(!cameraActive);
  };

  const handleEndSession = () => {
    setInSimulation(false);
    setSessionCompleted(true);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    if (isRecording && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsRecording(false);
    }
  };

  if (loading) {
    return (
      <div className="h-[calc(100vh-4rem)] flex items-center justify-center bg-[#020617] text-[#dae2fd]">
        <div className="flex flex-col items-center gap-4">
          <span className="material-symbols-outlined text-primary text-4xl animate-spin">sync</span>
          <p className="text-xs font-semibold tracking-wider font-mono">Loading Interview prep...</p>
        </div>
      </div>
    );
  }

  if (!activeResume) {
    return (
      <div className="h-[calc(100vh-4rem)] flex items-center justify-center bg-[#020617] text-[#dae2fd] p-6">
        <div className="glass-panel max-w-md w-full p-8 rounded-2xl border border-outline-variant/30 text-center space-y-6 shadow-2xl animate-in fade-in zoom-in duration-300">
          <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto border border-primary/20">
            <span className="material-symbols-outlined text-primary text-3xl">lock</span>
          </div>
          <div className="space-y-2">
            <h3 className="font-headline-md text-lg font-bold text-on-surface">Resume Upload Required</h3>
            <p className="font-body-md text-xs text-on-surface-variant leading-relaxed">
              Aura's mock interview simulations probe the projects and technologies stated on your resume. Please upload your resume first to unlock AI-powered roleplay sessions.
            </p>
          </div>
          <button 
            onClick={() => navigate('/resume')}
            className="w-full bg-primary text-on-primary-container py-3 rounded-lg font-label-md text-xs font-bold shadow-lg shadow-primary/10 hover:scale-[1.02] active:scale-95 transition-all"
          >
            Go to Resume Analyzer
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-4rem)] flex flex-col relative overflow-hidden bg-[#020617] text-[#dae2fd]">
      {/* Setup State Modal */}
      {!inSimulation && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-background/90 backdrop-blur-md px-4">
          <div className="glass-panel w-full max-w-xl p-8 rounded-2xl shadow-2xl flex flex-col gap-6 transform transition-all duration-300">
            <div className="space-y-2">
              <h1 className="font-headline-lg text-2xl text-primary font-bold">Interview Configuration</h1>
              <p className="text-on-surface-variant text-sm">Customize your AI-led simulation to match your target role.</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="font-label-md text-xs text-on-surface-variant font-semibold px-1">Target Company</label>
                <select 
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  className="w-full bg-surface-container-low border border-outline-variant/50 rounded-lg px-4 py-3 text-on-surface focus:border-primary focus:outline-none transition-all"
                >
                  <option>Google</option>
                  <option>Meta</option>
                  <option>Amazon</option>
                  <option>Netflix</option>
                  <option>Stripe</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="font-label-md text-xs text-on-surface-variant font-semibold px-1">Role Type</label>
                <select 
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full bg-surface-container-low border border-outline-variant/50 rounded-lg px-4 py-3 text-on-surface focus:border-primary focus:outline-none transition-all"
                >
                  <option>SDE 1</option>
                  <option>SDE 2 / Senior</option>
                  <option>Product Manager</option>
                  <option>Data Scientist</option>
                </select>
              </div>
            </div>

            <div className="pt-4">
              <button 
                onClick={handleStart}
                className="w-full py-4 bg-primary text-on-primary-container font-bold rounded-lg hover:shadow-[0_0_20px_rgba(192,193,255,0.4)] active:scale-95 transition-all flex items-center justify-center gap-2"
              >
                <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>play_arrow</span>
                Begin Simulation
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Active State Layout */}
      <div className={`w-full flex-grow flex flex-col md:flex-row h-full transition-opacity duration-500 ${inSimulation ? 'opacity-100' : 'opacity-20'}`}>
        {/* Left: AI Interviewer Video representation */}
        <div className="flex-grow flex flex-col items-center justify-center p-8 bg-surface-container-lowest relative border-r border-outline-variant/20">
          <div className="relative w-full max-w-2xl aspect-video rounded-2xl overflow-hidden glass-panel border border-primary/20 shadow-2xl flex items-center justify-center bg-black/40">
            {/* Background glowing rings */}
            <div className="absolute inset-0 flex flex-col items-center justify-center z-10">
              <div className="w-32 h-32 rounded-full bg-primary/10 flex items-center justify-center relative">
                <div className="absolute inset-0 rounded-full border-2 border-primary animate-pulse-ring"></div>
                <div className="w-24 h-24 rounded-full bg-primary/20 backdrop-blur-xl flex items-center justify-center border border-primary/30">
                  <span className="material-symbols-outlined text-primary scale-[2.5]" style={{ fontVariationSettings: "'FILL' 1" }}>psychology</span>
                </div>
              </div>
              <div className="mt-6 space-y-1 text-center">
                <h3 className="font-headline-md text-base text-primary font-bold">Aura Interviewer</h3>
                <div className="flex items-center justify-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
                  <span className="text-on-surface-variant font-label-md text-[10px] font-bold uppercase tracking-widest">
                    {isAnalyzing ? 'Analyzing Response' : 'Streaming Responses'}
                  </span>
                </div>
              </div>
            </div>

            {/* HUD Overlays */}
            <div className="absolute bottom-6 left-6 flex items-center gap-4 z-20">
              <div className="bg-black/60 backdrop-blur px-3 py-1 rounded text-[10px] font-mono text-primary/80 border border-primary/20">
                LATENCY: 42ms
              </div>
              <div className="bg-black/60 backdrop-blur px-3 py-1 rounded text-[10px] font-mono text-primary/80 border border-primary/20 uppercase font-semibold">
                {company} • {role}
              </div>
            </div>
          </div>

          {/* User Camera Preview (Small PIP Overlay) */}
          <div className="absolute bottom-8 right-8 w-40 aspect-video rounded-lg overflow-hidden border border-outline-variant/40 bg-surface shadow-xl flex items-center justify-center bg-zinc-950">
            {cameraActive ? (
              <img 
                alt="User camera" 
                className="w-full h-full object-cover grayscale-[0.2]" 
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuDLeACiDaRDxF3pHi9Tbpe6uNSkWi0OEMWHf9pSIQWha5MtpDxTiZ1g7EX35U8oswo-HeJ7Wu08j44fZhScxFvc--seii6cFxjKrUNEVtIe-FYBHGbcQCihmVtM7hw7bAz5aY4dLhECR0Y2HRDw_4zBYz_qlNNOaGPEYrFcYCsk1Ug3Wj6qTyv-ZkCYjwPLcmZwaMLj44FRMLq_xgDwUeCiwRW0Z-855UvTQ71nc3JoxKQJgF3zuttdwqj-5aedxhqmM6DSMeKzoBs"
              />
            ) : (
              <div className="flex flex-col items-center gap-1 text-on-surface-variant">
                <span className="material-symbols-outlined text-lg">videocam_off</span>
                <span className="text-[9px] font-bold uppercase tracking-wider">Feed Off</span>
              </div>
            )}
            <div className="absolute top-2 right-2 flex gap-1">
              <div className={`w-1.5 h-1.5 rounded-full animate-pulse ${cameraActive ? 'bg-error' : 'bg-zinc-600'}`}></div>
            </div>
          </div>
        </div>

        {/* Right Panel: Transcript & AI Feedback */}
        <div className="w-full md:w-[450px] bg-surface flex flex-col border-l border-outline-variant/30 h-full">
          <div className="p-6 border-b border-outline-variant/20 flex justify-between items-center bg-surface-container/30">
            <h2 className="font-headline-md text-base font-bold">Session Log</h2>
            <span className="text-on-surface-variant text-xs font-semibold font-mono">{formatTimer(timerSeconds)}</span>
          </div>

          {/* Transcript Log Container */}
          <div 
            ref={scrollRef}
            className="flex-grow overflow-y-auto p-6 space-y-6 mask-fade-bottom custom-scrollbar"
          >
            {messages.map((msg, idx) => {
              if (msg.sender === 'FEEDBACK') {
                return (
                  <div key={idx} className="ai-feedback-gradient p-4 rounded-xl border border-primary/20 space-y-2 animate-in fade-in duration-500">
                    <div className="flex items-center gap-2 text-primary">
                      <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>auto_awesome</span>
                      <span className="font-bold text-[10px] uppercase tracking-wider">AI Real-time Feedback</span>
                    </div>
                    <p className="text-primary-fixed-dim text-xs italic leading-relaxed">
                      "{msg.text}"
                    </p>
                  </div>
                );
              }

              const isUser = msg.sender === 'YOU';
              return (
                <div key={idx} className={`space-y-2 animate-in slide-in-from-right duration-300`}>
                  <div className="flex items-center gap-2">
                    <span className={`font-bold text-[10px] tracking-wider ${isUser ? 'text-secondary' : 'text-primary'}`}>
                      {msg.sender}
                    </span>
                    <span className="text-outline text-[9px]">{msg.time}</span>
                  </div>
                  <p className={`text-xs leading-relaxed ${
                    isUser 
                      ? 'text-on-surface border-l-2 border-outline-variant/40 pl-4 py-0.5 italic' 
                      : 'text-on-surface-variant'
                  }`}>
                    {isUser ? `"${msg.text}"` : msg.text}
                  </p>
                </div>
              );
            })}

            {isAnalyzing && (
              <div className="flex items-center gap-2 text-on-surface-variant/50 italic text-xs" id="liveStream">
                <span className="material-symbols-outlined text-sm animate-spin">sync</span>
                Analyzing response...
              </div>
            )}
          </div>

          {/* Bottom input area */}
          <div className="p-6 bg-surface-container-low border-t border-outline-variant/30 space-y-4">
            <form onSubmit={handleSendMessage} className="relative">
              <textarea 
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
                className="w-full bg-background border border-outline-variant/50 rounded-xl p-4 pr-12 text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none transition-all resize-none h-24 text-xs leading-relaxed font-body-md" 
                placeholder="Type your response or use voice..."
              />
              <button 
                type="submit"
                className="absolute right-4 bottom-4 text-primary hover:scale-110 transition-transform focus:outline-none"
              >
                <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>send</span>
              </button>
            </form>

            <div className="flex items-center justify-between">
              <div className="flex gap-2">
                {/* Microphone Toggle */}
                <button 
                  type="button"
                  onClick={handleMicToggle}
                  className={`w-12 h-12 rounded-full flex items-center justify-center border transition-all ${
                    isRecording 
                      ? 'bg-error/20 text-error border-error/40 hover:bg-error/30 animate-pulse shadow-[0_0_15px_rgba(255,0,0,0.2)]'
                      : 'bg-surface-container-highest border-outline-variant hover:border-primary hover:text-primary text-on-surface-variant' 
                  }`}
                  title={isRecording ? 'Stop Recording' : 'Start Voice Input'}
                >
                  <span className="material-symbols-outlined">{isRecording ? 'mic' : 'mic_none'}</span>
                </button>
                {/* Camera Toggle */}
                <button 
                  onClick={handleCameraToggle}
                  className={`w-12 h-12 rounded-full flex items-center justify-center border transition-all ${
                    cameraActive 
                      ? 'bg-surface-container-highest border-outline-variant hover:border-secondary hover:text-secondary text-on-surface-variant' 
                      : 'bg-error/20 text-error border-error/40 hover:bg-error/30'
                  }`}
                  title={cameraActive ? 'Disable Camera' : 'Enable Camera'}
                >
                  <span className="material-symbols-outlined">{cameraActive ? 'videocam' : 'videocam_off'}</span>
                </button>
              </div>
              <button 
                onClick={handleEndSession}
                className="px-6 py-2.5 rounded-lg border border-error/35 text-error hover:bg-error/10 transition-all font-bold text-xs uppercase tracking-wider"
              >
                End Session
              </button>
            </div>
          </div>
        </div>
      </div>
      {/* Session Completed Review Screen */}
      {sessionCompleted && (
        <div className="absolute inset-0 z-30 bg-[#020617] overflow-y-auto custom-scrollbar p-8 animate-in fade-in zoom-in duration-500">
          <div className="max-w-4xl mx-auto space-y-8">
            <div className="flex justify-between items-end border-b border-outline-variant/20 pb-6">
              <div>
                <h1 className="font-headline-lg text-3xl text-primary font-bold">Interview Review</h1>
                <p className="text-on-surface-variant text-sm mt-2">Here is a detailed breakdown of your performance and the AI's suggested ideal answers.</p>
              </div>
              <button 
                onClick={() => navigate('/')}
                className="px-6 py-2.5 rounded-lg border border-primary text-primary hover:bg-primary/10 transition-all font-bold text-xs uppercase tracking-wider"
              >
                Return to Dashboard
              </button>
            </div>
            
            <div className="space-y-6">
              {postInterviewReview.length === 0 ? (
                <div className="glass-panel p-8 rounded-2xl text-center text-on-surface-variant italic">
                  You didn't answer any questions during this session.
                </div>
              ) : (
                postInterviewReview.map((item, idx) => (
                  <div key={idx} className="glass-panel p-6 rounded-2xl space-y-4 border border-outline-variant/20 hover:border-primary/30 transition-all">
                    <div>
                      <span className="text-[10px] font-bold text-primary uppercase tracking-widest">Question {idx + 1}</span>
                      <p className="text-on-surface font-body-md mt-1 font-semibold">{item.question}</p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="bg-surface-container-low p-4 rounded-xl border border-outline-variant/10">
                        <span className="text-[10px] font-bold text-secondary uppercase tracking-widest flex items-center gap-1 mb-2">
                          <span className="material-symbols-outlined text-[14px]">person</span> Your Answer
                        </span>
                        <p className="text-on-surface-variant text-xs italic">"{item.userResponse}"</p>
                      </div>
                      <div className="bg-primary/5 p-4 rounded-xl border border-primary/20 relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-16 h-16 bg-primary/10 rounded-bl-full -z-10 group-hover:scale-110 transition-transform"></div>
                        <span className="text-[10px] font-bold text-primary uppercase tracking-widest flex items-center gap-1 mb-2">
                          <span className="material-symbols-outlined text-[14px]" style={{ fontVariationSettings: "'FILL' 1" }}>auto_awesome</span> Ideal Answer
                        </span>
                        <p className="text-on-surface-variant text-xs">{item.idealAnswer}</p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
