import React, { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

interface Message {
  sender: 'AURA' | 'YOU';
  time: string;
  text: string;
  code?: string;
  docs?: string[];
}

interface UploadedDocument {
  name: string;
  type: string;
  color: string;
  updated: string;
}

export const ChatInterface: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const initialQuery = (location.state as any)?.initialQuery || '';

  const [messages, setMessages] = useState<Message[]>([]);
  const [activeResume, setActiveResume] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [uploadedDocuments, setUploadedDocuments] = useState<UploadedDocument[]>([]);

  // Per-user session scoping
  const userStr = typeof window !== 'undefined' ? localStorage.getItem('user') : null;
  const currentUser = userStr ? JSON.parse(userStr) : null;
  const userId = currentUser?.id;

  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const handleSendQuery = (textToSend: string, overrideHistory?: Message[]) => {
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setMessages(prev => [...prev, { sender: 'YOU', time: now, text: textToSend }]);
    setIsTyping(true);

    fetch('http://localhost:3000/api/chat/message', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('authToken') || ''}`
      },
      body: JSON.stringify({ text: textToSend, history: overrideHistory || messages })
    })
      .then(res => res.json())
      .then(data => {
        setIsTyping(false);
        setMessages(prev => [...prev, {
          sender: 'AURA',
          time: data.time || now,
          text: data.text,
          code: data.code,
          docs: data.docs
        }]);
      })
      .catch(err => {
        console.error('Error connecting to Aura backend:', err);
        setIsTyping(false);
        setMessages(prev => [...prev, {
          sender: 'AURA',
          time: now,
          text: 'I apologize, but I\'m currently unable to process your request. Please ensure the backend server is running and try again.'
        }]);
      });
  };

  // Load initial query and dynamic welcome greeting
  useEffect(() => {
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    // Try to load per-user cached resume and messages first
    const resumeKey = userId ? `activeResume_${userId}` : null;
    const messagesKey = userId ? `messages_${userId}` : null;

    try {
      if (messagesKey) {
        const cachedMsgs = localStorage.getItem(messagesKey);
        if (cachedMsgs) {
          const parsedMsgs = JSON.parse(cachedMsgs);
          if (Array.isArray(parsedMsgs) && parsedMsgs.length > 0) {
            setMessages(parsedMsgs);
          }
        }
      }
    } catch (e) {
      // ignore
    }

    try {
      if (resumeKey) {
        const cached = localStorage.getItem(resumeKey);
        if (cached && cached !== 'null') {
          const data = JSON.parse(cached);
          setActiveResume(data);
          const docs: UploadedDocument[] = [
            {
              name: data.fileName || 'Uploaded_Resume.pdf',
              type: 'pdf',
              color: 'bg-blue-500/10 text-blue-400',
              updated: 'Active Resume'
            }
          ];
          setUploadedDocuments(docs);
          setLoading(false);
          // If there's an initial query, send it
          if (initialQuery) {
            const role = data.targetRole || 'Software Engineer';
            const langs = data.skills?.languages?.slice(0, 3).join(', ') || '';
            const projStr = data.projects?.slice(0, 2).map((p: any) => p.title).join(', ') || '';
            const welcomeText = `Hello! I'm Aura, your placement mentor. I've analyzed your resume for the **${role}** role.\n\nI see you have solid experience with technologies like **${langs}** and have built impressive projects including **${projStr}**.\n\nLet's dive into some company-specific prep or deep-dive system architecture questions. What would you like to practice today?`;
            const initialWelcomeMessage: Message = { sender: 'AURA', time: now, text: welcomeText, docs: [data.fileName || 'Uploaded_Resume.pdf'] };
            if (!messages.length) setMessages([initialWelcomeMessage]);
            handleSendQuery(initialQuery, [initialWelcomeMessage]);
          }
          return;
        }
      }
    } catch (e) {
      // ignore
    }

    // Fallback: fetch from server and persist per-user
    fetch('http://localhost:3000/api/resume/active', {
      headers: {
        Authorization: `Bearer ${localStorage.getItem('authToken') || ''}`
      }
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setActiveResume(data);
          const role = data.targetRole || 'Software Engineer';
          const langs = data.skills?.languages?.slice(0, 3).join(', ') || '';
          const projStr = data.projects?.slice(0, 2).map((p: any) => p.title).join(', ') || '';

          const welcomeText = `Hello! I'm Aura, your placement mentor. I've analyzed your resume for the **${role}** role.\n\nI see you have solid experience with technologies like **${langs}** and have built impressive projects including **${projStr}**.\n\nLet's dive into some company-specific prep or deep-dive system architecture questions. What would you like to practice today?`;

          const initialWelcomeMessage: Message = {
            sender: 'AURA',
            time: now,
            text: welcomeText,
            docs: [data.fileName || 'Uploaded_Resume.pdf']
          };

          if (!messages.length) setMessages([initialWelcomeMessage]);

          // Build uploaded documents list - ONLY from actual user data
          const docs: UploadedDocument[] = [
            {
              name: data.fileName || 'Uploaded_Resume.pdf',
              type: 'pdf',
              color: 'bg-blue-500/10 text-blue-400',
              updated: 'Active Resume'
            }
          ];
          setUploadedDocuments(docs);

          // Persist per-user copy
          try {
            if (userId) localStorage.setItem(`activeResume_${userId}`, JSON.stringify(data));
          } catch (e) {
            // ignore
          }

          if (initialQuery) {
            handleSendQuery(initialQuery, [initialWelcomeMessage]);
          }
        } else {
          setActiveResume(null);
          setUploadedDocuments([]);
        }
        setLoading(false);
      })
      .catch(err => {
        console.log('Error fetching active resume in chat:', err);
        setActiveResume(null);
        setUploadedDocuments([]);
        setLoading(false);
      });
  }, [initialQuery]);

  // Persist messages per-user whenever they change
  useEffect(() => {
    try {
      if (userId) localStorage.setItem(`messages_${userId}`, JSON.stringify(messages));
    } catch (e) {
      // ignore
    }
  }, [messages, userId]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  // Helper function to parse and render markdown-style text
  const renderMarkdownText = (text: string) => {
    // Regex patterns for markdown
    const patterns = [
      { regex: /\*\*(.*?)\*\*/g, type: 'bold' },
      { regex: /\*(.*?)\*/g, type: 'italic' },
      { regex: /`(.*?)`/g, type: 'code' },
      { regex: /~~(.*?)~~/g, type: 'strikethrough' }
    ];

    const replacements: Array<{ start: number; end: number; type: string; content: string }> = [];

    // Find all matches
    patterns.forEach(({ regex, type }) => {
      let match;
      while ((match = regex.exec(text)) !== null) {
        replacements.push({
          start: match.index,
          end: match.index + match[0].length,
          type,
          content: match[1]
        });
      }
    });

    // Sort replacements by position
    replacements.sort((a, b) => a.start - b.start);

    // Render with proper formatting
    let result: any[] = [];
    let currentIndex = 0;

    replacements.forEach((replacement, idx) => {
      if (replacement.start > currentIndex) {
        result.push(text.substring(currentIndex, replacement.start));
      }

      switch (replacement.type) {
        case 'bold':
          result.push(<strong key={idx} className="font-bold text-on-surface">{replacement.content}</strong>);
          break;
        case 'italic':
          result.push(<em key={idx} className="italic text-on-surface">{replacement.content}</em>);
          break;
        case 'code':
          result.push(
            <code key={idx} className="bg-surface-container-high/80 px-1.5 py-0.5 rounded text-[10px] font-mono text-tertiary">
              {replacement.content}
            </code>
          );
          break;
        case 'strikethrough':
          result.push(<del key={idx} className="line-through text-on-surface-variant">{replacement.content}</del>);
          break;
      }

      currentIndex = replacement.end;
    });

    if (currentIndex < text.length) {
      result.push(text.substring(currentIndex));
    }

    return result.length > 0 ? result : text;
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;
    handleSendQuery(inputValue);
    setInputValue('');
  };

  // Generate dynamic suggestions based on user's actual data
  const generateSuggestions = (): string[] => {
    if (!activeResume?.success) return [];
    
    const suggestions: string[] = [];
    
    // Suggestion 1: Based on target role
    if (activeResume.targetRole) {
      suggestions.push(`How can I better prepare for a ${activeResume.targetRole} interview?`);
    }
    
    // Suggestion 2: Based on first project
    if (activeResume.projects?.length > 0) {
      const firstProject = activeResume.projects[0];
      suggestions.push(`Help me explain the architecture of my "${firstProject.title}" project`);
    }
    
    // Suggestion 3: Based on languages/skills
    if (activeResume.skills?.languages?.length > 0) {
      const topLang = activeResume.skills.languages[0];
      suggestions.push(`What advanced design patterns should I know for ${topLang}?`);
    }
    
    return suggestions.slice(0, 3);
  };

  // Generate dynamic Deep Dive Topics based on user's actual data  
  const generateDeepDiveTopics = (): string[] => {
    if (!activeResume?.success) return [];
    
    const topics: string[] = [];
    
    // Topic 1: Based on target role
    if (activeResume.targetRole) {
      topics.push(`Mock interview questions for ${activeResume.targetRole}`);
    }
    
    // Topic 2: Based on missing skills
    if (activeResume.missingSkills?.length > 0) {
      const criticalSkill = activeResume.missingSkills.find((s: any) => s.type === 'critical');
      if (criticalSkill) {
        topics.push(`How to learn ${criticalSkill.name} quickly?`);
      }
    }
    
    // Topic 3: Based on frameworks
    if (activeResume.skills?.frameworks?.length > 0) {
      const framework = activeResume.skills.frameworks[0];
      topics.push(`Best practices and optimization techniques in ${framework}`);
    }
    
    // Topic 4: Based on projects
    if (activeResume.projects?.length > 0) {
      topics.push(`How to scale my existing projects for enterprise use?`);
    }
    
    return topics.slice(0, 4);
  };

  if (loading) {
    return (
      <div className="h-[calc(100vh-4rem)] flex items-center justify-center bg-[#020617] text-[#dae2fd]">
        <div className="flex flex-col items-center gap-4">
          <span className="material-symbols-outlined text-primary text-4xl animate-spin">sync</span>
          <p className="text-xs font-semibold tracking-wider font-mono">Loading Mentorship...</p>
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
              Aura's placement mentorship is custom-tailored to your engineering qualifications. Please upload your resume first to unlock AI-powered chat mentorship.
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
    <div className="h-[calc(100vh-4rem)] flex overflow-hidden bg-[#020617] text-[#dae2fd]">
      {/* Center Chat Content */}
      <main className="flex-1 flex flex-col h-full bg-background relative border-r border-outline-variant/20">
        {/* Header */}
        <header className="sticky top-0 z-10 bg-surface/40 backdrop-blur-xl border-b border-outline-variant/10 px-8 h-16 flex items-center justify-between shadow-lg shadow-primary/5">
          <div className="flex flex-col">
            <h2 className="font-headline-md text-sm lg:text-base text-primary font-bold leading-none">
              {activeResume?.success 
                ? `${activeResume.targetRole} Placement Prep` 
                : 'Aura AI Placement Mentorship'
              }
            </h2>
            <div className="flex items-center gap-2 mt-1">
              <span className="w-1.5 h-1.5 rounded-full bg-secondary animate-pulse"></span>
              <span className="text-[10px] text-on-surface-variant font-semibold">Aura AI Active</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button className="p-2 hover:bg-primary/10 rounded-lg transition-all text-on-surface-variant hover:text-primary">
              <span className="material-symbols-outlined text-sm">share</span>
            </button>
            <button className="p-2 hover:bg-primary/10 rounded-lg transition-all text-on-surface-variant hover:text-primary">
              <span className="material-symbols-outlined text-sm">more_vert</span>
            </button>
          </div>
        </header>

        {/* Message Log */}
        <div 
          ref={scrollRef}
          className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-8 pb-36 mask-fade-bottom"
        >
          {messages.map((msg, idx) => {
            const isUser = msg.sender === 'YOU';
            return (
              <div key={idx} className={`flex gap-4 max-w-3xl mx-auto ${isUser ? 'justify-end' : ''} group`}>
                {!isUser && (
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 rounded-lg bg-primary-container flex items-center justify-center text-on-primary-container shadow-inner">
                      <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>bolt</span>
                    </div>
                  </div>
                )}
                
                <div className={`space-y-3 max-w-[85%] ${isUser ? 'order-1' : ''}`}>
                  {/* Name and time */}
                  <div className={`flex items-center gap-2 ${isUser ? 'justify-end' : ''}`}>
                    <span className={`font-bold text-[10px] tracking-wider ${isUser ? 'text-secondary' : 'text-primary'}`}>
                      {msg.sender}
                    </span>
                    <span className="text-outline text-[9px]">{msg.time}</span>
                  </div>

                  {/* Body Text */}
                  <div className={`p-4 rounded-2xl text-xs leading-relaxed backdrop-blur-md border transition-all ${
                    isUser 
                      ? 'bg-secondary/10 border-secondary/30 text-on-surface shadow-lg shadow-secondary/10 hover:shadow-secondary/20' 
                      : 'bg-primary/5 border-primary/20 text-on-surface shadow-lg shadow-primary/10 hover:shadow-primary/20'
                  }`}>
                    {msg.text.split('\n').map((line, i) => (
                      <p key={i} className={i > 0 ? 'mt-2' : ''}>
                        {renderMarkdownText(line)}
                      </p>
                    ))}
                  </div>

                  {/* Code block attachment */}
                  {msg.code && (
                    <div className="bg-surface-container-high/40 backdrop-blur-md border border-outline-variant/40 rounded-xl p-4 font-code text-[11px] text-secondary-fixed-dim overflow-x-auto max-w-full shadow-lg shadow-primary/5 hover:shadow-primary/10 transition-all">
                      <pre><code>{msg.code}</code></pre>
                    </div>
                  )}

                  {/* Document tags */}
                  {msg.docs && (
                    <div className="flex flex-wrap gap-2">
                      {msg.docs.map((doc, dIdx) => (
                        <div key={dIdx} className="flex items-center gap-1.5 px-3 py-1.5 bg-tertiary/10 backdrop-blur-md border border-tertiary/30 rounded-full text-[10px] font-semibold text-tertiary shadow-md shadow-tertiary/10 hover:shadow-tertiary/20 hover:border-tertiary/50 transition-all">
                          <span className="material-symbols-outlined text-xs">source</span>
                          <span>{doc}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {isUser && (
                  <div className="flex-shrink-0 order-2">
                    <div className="w-8 h-8 rounded-full overflow-hidden border border-primary/20 bg-surface-container flex items-center justify-center text-xs font-semibold">
                      AM
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          {isTyping && (
            <div className="flex gap-4 max-w-3xl mx-auto">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 rounded-lg bg-primary-container flex items-center justify-center text-on-primary-container">
                  <span className="material-symbols-outlined text-sm animate-spin">sync</span>
                </div>
              </div>
              <div className="space-y-3 max-w-[85%]">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-[10px] tracking-wider text-primary">AURA</span>
                  <span className="text-outline text-[9px]">thinking...</span>
                </div>
                <div className="p-4 rounded-2xl bg-primary/5 border border-primary/20 backdrop-blur-md text-on-surface-variant/60 text-xs italic shadow-lg shadow-primary/5">
                  <div className="flex gap-2 items-center">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse"></div>
                    <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" style={{ animationDelay: '0.2s' }}></div>
                    <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" style={{ animationDelay: '0.4s' }}></div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Input Bar */}
        <div className="absolute bottom-0 left-0 w-full p-6 pointer-events-none">
          <div className="max-w-3xl mx-auto pointer-events-auto">
            {/* Prompt Suggestions - Only show if user has uploaded resume */}
            {activeResume?.success && generateSuggestions().length > 0 && (
              <div className="flex gap-2 mb-3 overflow-x-auto pb-1 no-scrollbar">
                {generateSuggestions().map((sug, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSendQuery(sug)}
                    className="whitespace-nowrap px-3.5 py-1.5 bg-surface-container/40 backdrop-blur-md border border-outline-variant/40 hover:border-primary/60 text-on-surface-variant hover:text-primary rounded-full text-xs font-semibold transition-all hover:bg-primary/10 shadow-md shadow-outline/5 hover:shadow-primary/15"
                  >
                    {sug}
                  </button>
                ))}
              </div>
            )}

            {/* Form Input */}
            <form onSubmit={handleFormSubmit} className="bg-surface-container/30 backdrop-blur-xl border border-outline-variant/20 rounded-2xl shadow-2xl shadow-primary/5 overflow-hidden focus-within:border-primary/50 focus-within:shadow-primary/20 transition-all">
              <div className="flex items-end p-2 gap-2">
                <button 
                  type="button"
                  className="p-2.5 text-on-surface-variant hover:text-primary hover:bg-primary/10 transition-all rounded-xl"
                  title="Attach File"
                >
                  <span className="material-symbols-outlined text-lg">attach_file</span>
                </button>
                <textarea
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleFormSubmit(e);
                    }
                  }}
                  rows={1}
                  className="flex-1 bg-transparent border-none focus:ring-0 focus:outline-none text-on-surface py-2.5 resize-none text-xs leading-relaxed text-body-md"
                  placeholder="Ask Aura Mentor anything about your placement..."
                />
                <button 
                  type="submit"
                  className="p-2.5 bg-gradient-to-br from-primary to-primary-container text-on-primary-container rounded-xl shadow-lg shadow-primary/30 hover:shadow-primary/50 hover:scale-105 active:scale-95 transition-all"
                >
                  <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>send</span>
                </button>
              </div>
            </form>
            <div className="text-center mt-2">
              <p className="text-[10px] text-on-surface-variant opacity-40">AI can make mistakes. Verify important information with your career lead.</p>
            </div>
          </div>
        </div>
      </main>

      {/* Right Sidebar: Context Panel */}
      <aside className="w-[300px] bg-surface-container border-l border-outline-variant/20 hidden lg:flex flex-col p-5 space-y-6 overflow-y-auto custom-scrollbar">
        {/* Referenced Documents - Only show uploaded documents */}
        {uploadedDocuments.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-label-md text-xs font-bold text-on-surface uppercase tracking-wider">Uploaded Documents</h3>
              <span className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded font-bold">
                {uploadedDocuments.length} {uploadedDocuments.length === 1 ? 'File' : 'Files'}
              </span>
            </div>
            <div className="space-y-2.5">
              {uploadedDocuments.map((doc, idx) => (
                <div 
                  key={idx}
                  className="p-2.5 bg-surface-container-high/40 backdrop-blur-md rounded-xl border border-outline-variant/40 flex items-start gap-3 hover:bg-surface-container-high/60 hover:border-primary/40 transition-all cursor-pointer group shadow-md shadow-outline/5"
                >
                  <div className={`w-8 h-8 rounded flex items-center justify-center flex-shrink-0 ${doc.color}`}>
                    <span className="material-symbols-outlined text-[18px]">
                      {doc.type === 'pdf' ? 'picture_as_pdf' : doc.type === 'json' ? 'table_chart' : 'description'}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-body-sm text-xs text-on-surface truncate font-semibold">{doc.name}</p>
                    <p className="text-[9px] text-on-surface-variant font-medium mt-0.5">{doc.updated}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* AI Insight Card */}
        <section className="bg-primary/10 backdrop-blur-md border border-primary/30 rounded-2xl p-5 relative overflow-hidden group shadow-lg shadow-primary/10 hover:shadow-primary/20 transition-all hover:border-primary/50">
          <div className="absolute -right-4 -top-4 w-20 h-20 bg-primary/20 rounded-full blur-2xl group-hover:bg-primary/30 transition-all duration-500"></div>
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-3">
              <span className="material-symbols-outlined text-primary text-[18px]" style={{ fontVariationSettings: "'FILL' 1" }}>auto_awesome</span>
              <h4 className="font-label-md text-xs text-primary font-bold uppercase tracking-wider">AI Placement Score</h4>
            </div>
            <div className="flex items-end gap-2 mb-4">
              <span className="font-display-lg text-3xl font-extrabold leading-none text-on-surface">
                {activeResume?.success ? activeResume.atsScore || 84 : 0}
              </span>
              <span className="font-label-md text-xs text-on-surface-variant font-medium">/100</span>
            </div>
            <div className="w-full bg-surface-container-highest/40 h-1.5 rounded-full mb-4 backdrop-blur-sm">
              <div className="bg-gradient-to-r from-primary to-primary-container h-full rounded-full transition-all duration-500 shadow-lg shadow-primary/50" style={{ width: `${activeResume?.success ? activeResume.atsScore || 84 : 0}%` }}></div>
            </div>
            <p className="font-body-sm text-[11px] text-on-surface-variant leading-relaxed">
              {activeResume?.success 
                ? `You're in a great candidate tier for target role "${activeResume.targetRole}". Practice system architecture to reach 95+.`
                : "Please upload your resume in the Resume Analyzer tab to calculate your target placement score."
              }
            </p>
          </div>
        </section>

        {/* Suggested Topics - Based on actual user data */}
        {activeResume?.success && generateDeepDiveTopics().length > 0 && (
          <section className="space-y-4">
            <h3 className="font-label-md text-xs font-bold text-on-surface uppercase tracking-wider">Suggested Topics</h3>
            <div className="space-y-2">
              {generateDeepDiveTopics().map((topic, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSendQuery(topic)}
                  className="w-full text-left p-3 rounded-xl border border-outline-variant/30 hover:bg-primary/10 hover:border-primary/50 transition-all flex items-center justify-between group text-xs text-on-surface-variant hover:text-primary bg-surface-container-high/30 backdrop-blur-sm shadow-md shadow-outline/5 hover:shadow-primary/15"
                >
                  <span>{topic}</span>
                  <span className="material-symbols-outlined text-[16px] opacity-0 group-hover:opacity-100 transition-opacity">chevron_right</span>
                </button>
              ))}
            </div>
          </section>
        )}
      </aside>
    </div>
  );
};
