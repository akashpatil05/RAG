import { api } from '../utils/api';
import { useNavigate } from 'react-router-dom';

export const StudentDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [activeMilestone, setActiveMilestone] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeResume, setActiveResume] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const userStr = typeof window !== 'undefined' ? localStorage.getItem('user') : null;
  const currentUser = userStr ? JSON.parse(userStr) : null;
  const userId = currentUser?.id;

  useEffect(() => {
    // Attempt to load per-user cached resume first
    const resumeKey = `activeResume_${userId}`;
    try {
      const cached = userId ? localStorage.getItem(resumeKey) : null;
      if (cached && cached !== 'null') {
        const parsed = JSON.parse(cached);
        setActiveResume(parsed);
        setActiveMilestone(parsed?.success ? 1 : 0);
        setLoading(false);
        return;
      }
    } catch (e) {
      // ignore parse errors
    }

    // Fallback: fetch from server then persist per-user
    api('/api/resume/active', {
      headers: { Authorization: `Bearer ${localStorage.getItem('authToken') || ''}` }
    })
      headers: {
        Authorization: `Bearer ${localStorage.getItem('authToken') || ''}`
      }
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setActiveResume(data);
          setActiveMilestone(1);
          try {
            if (userId) localStorage.setItem(resumeKey, JSON.stringify(data));
          } catch (e) {
            // ignore
          }
        } else {
          setActiveResume(null);
          setActiveMilestone(0);
        }
        setLoading(false);
      })
      .catch(err => {
        console.log('Error fetching active resume in dashboard:', err);
        setLoading(false);
      });
  }, []);

  const getFirstName = () => {
    if (!activeResume?.fileName) return '';
    const nameWithoutExt = activeResume.fileName.replace(/\.[^/.]+$/, "");
    const parts = nameWithoutExt.split(/[\s_-]+/);
    for (const part of parts) {
      if (part.toLowerCase() !== 'resume' && part.trim().length > 0) {
        return part.charAt(0).toUpperCase() + part.slice(1);
      }
    }
    return '';
  };

  const firstName = (currentUser?.name ? currentUser.name.split(' ')[0] : null) || getFirstName();
  const targetRole = activeResume?.targetRole || currentUser?.targetRole || 'Not Selected';
  const hasResume = !!activeResume;
  
  // Calculate dynamic stats
  const atsValue = activeResume?.atsScore || 0;
  
  // Count total parsed skills
  const skillsCount = activeResume?.skills 
    ? (activeResume.skills.languages?.length || 0) + 
      (activeResume.skills.frameworks?.length || 0) + 
      (activeResume.skills.tools?.length || 0)
    : 0;

  const projectsCount = activeResume?.projects?.length || 0;

  // Dynamic milestones
  const milestones = [
    {
      id: 0,
      title: 'Resume Optimization',
      status: hasResume ? 'COMPLETED' : 'IN PROGRESS',
      desc: 'Scan and optimize your resume compatibility for applicant tracking systems (ATS).',
      completed: hasResume,
      details: hasResume 
        ? `Successfully analyzed "${activeResume.fileName}" for the target role "${targetRole}". ATS compatibility score is ${atsValue}%. Readability score is ${activeResume.readability || 90}%. Keywords match is ${activeResume.keywords || 70}%.`
        : 'Optimize your profile keywords and format. Upload your PDF/Word resume to begin your placement analysis.'
    },
    {
      id: 1,
      title: 'AI Mentorship Chat',
      status: hasResume ? 'IN PROGRESS' : 'LOCKED',
      desc: 'Engage in interactive Q&A sessions focused on system architecture and coding pattern optimization.',
      completed: false,
      locked: !hasResume,
      progress: hasResume ? 55 : undefined,
      details: hasResume
        ? `Aura AI Mentor has indexed your technical projects (${activeResume.projects?.map((p: any) => p.title).join(', ')}) and is ready to test your knowledge in ${activeResume.skills?.languages?.slice(0, 3).join(', ') || 'your tech stack'}.`
        : 'This module unlocks after uploading your resume to target specific role prep.'
    },
    {
      id: 2,
      title: 'Dynamic Mock Interview',
      status: hasResume ? 'IN PROGRESS' : 'LOCKED',
      desc: 'Participate in structured, company-level roleplay simulations tailored to your target profession.',
      completed: false,
      locked: !hasResume,
      progress: hasResume ? 20 : undefined,
      details: hasResume
        ? `Interviewer simulation is configured for target role "${targetRole}". Aura will probe details about your projects and provide real-time coaching feedback.`
        : 'This module unlocks after completing your resume upload and target role selection.'
    }
  ];

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate('/mentorship', { state: { initialQuery: searchQuery } });
    }
  };

  const handleStartInterview = () => {
    navigate('/interview');
  };

  if (loading) {
    return (
      <div className="h-[calc(100vh-4rem)] flex items-center justify-center bg-[#020617] text-[#dae2fd]">
        <div className="flex flex-col items-center gap-4">
          <span className="material-symbols-outlined text-primary text-4xl animate-spin">sync</span>
          <p className="text-xs font-semibold tracking-wider font-mono">Loading Dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-margin-desktop max-w-container-max mx-auto space-y-stack-lg animate-in fade-in duration-500">
      {/* Welcome Banner */}
      <section className="relative overflow-hidden rounded-3xl p-10 bg-surface-container-high border border-outline-variant/20 shadow-2xl">
        <div className="absolute top-0 right-0 w-1/2 h-full opacity-10 pointer-events-none bg-gradient-to-l from-primary/30 to-transparent"></div>
        <div className="relative z-10 max-w-2xl">
          <span className="inline-block px-3 py-1 rounded-full bg-primary/10 text-primary font-label-md text-xs mb-4 border border-primary/20 font-bold uppercase tracking-wider">
            Active Journey
          </span>
          <h2 className="font-display-lg text-3xl lg:text-4xl text-on-surface mb-4 font-bold">
            Good morning{firstName ? `, ${firstName}` : ''}.
          </h2>
          <p className="font-body-lg text-base text-on-surface-variant mb-8 leading-relaxed">
            {hasResume ? (
              <>
                Your <span className="text-primary font-bold">{targetRole}</span> prep is <span className="text-primary font-bold">{atsValue}% optimized</span>. Your resume score matches top candidate benchmarks.
              </>
            ) : (
              <>
                Begin your career prep by <span className="text-primary font-bold">uploading your resume</span>. We'll build a custom ATS optimization and interview prep roadmap.
              </>
            )}
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <button 
              onClick={handleStartInterview}
              disabled={!hasResume}
              className={`px-6 py-3 rounded-xl font-label-md text-sm font-bold flex items-center justify-center gap-2 transition-all ${
                hasResume 
                  ? 'bg-primary text-on-primary-container hover:scale-[1.02] active:scale-95 shadow-lg shadow-primary/20' 
                  : 'bg-surface-container-highest/20 text-on-surface-variant/40 border border-outline-variant/10 cursor-not-allowed'
              }`}
            >
              Resume Mock Interview
              <span className="material-symbols-outlined">arrow_forward</span>
            </button>
            <button 
              onClick={() => navigate('/resume')}
              className="px-6 py-3 bg-surface-container-highest/50 text-on-surface border border-outline-variant/50 rounded-xl font-label-md text-sm font-semibold hover:bg-surface-container-highest transition-all"
            >
              {hasResume ? 'View Resume Analysis' : 'Optimize Resume'}
            </button>
          </div>
        </div>
      </section>

      {/* Stats Grid - only visible when the logged-in user has uploaded a resume */}
      {hasResume ? (
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter">
          {/* ATS Score */}
          <div className="glass-card p-6 rounded-2xl group hover:border-primary/50 transition-all cursor-pointer" onClick={() => navigate('/resume')}>
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 rounded-xl bg-primary/10 text-primary">
                <span className="material-symbols-outlined">troubleshoot</span>
              </div>
              {hasResume && <span className="text-tertiary font-label-md text-xs font-bold">Active</span>}
            </div>
            <p className="text-on-surface-variant font-label-md text-xs mb-1 font-semibold uppercase tracking-wider">Current ATS Score</p>
            <div className="flex items-end gap-2">
              <h3 className="font-headline-lg text-3xl text-on-surface font-bold">{atsValue}</h3>
              <span className="text-on-surface-variant text-sm mb-1.5 font-medium">/ 100</span>
            </div>
            <div className="mt-4 w-full bg-surface-container-highest h-1.5 rounded-full overflow-hidden">
              <div className="bg-primary h-full rounded-full transition-all duration-500" style={{ width: `${atsValue}%` }}></div>
            </div>
          </div>

          {/* Coding Problems / Chip List */}
          <div className="glass-card p-6 rounded-2xl group hover:border-secondary/50 transition-all cursor-default">
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 rounded-xl bg-secondary/10 text-secondary">
                <span className="material-symbols-outlined">code</span>
              </div>
              <span className="text-on-surface-variant font-label-md text-xs font-semibold">Skills Found</span>
            </div>
            <p className="text-on-surface-variant font-label-md text-xs mb-1 font-semibold uppercase tracking-wider">Recognized Skills</p>
            <div className="flex items-end gap-2">
              <h3 className="font-headline-lg text-3xl text-on-surface font-bold">{skillsCount}</h3>
              <span className="text-on-surface-variant text-sm mb-1.5 font-medium">Keywords</span>
            </div>
            <div className="mt-4 flex flex-wrap gap-1">
              {activeResume?.skills?.languages?.slice(0, 3).map((lang: string, idx: number) => (
                <span key={idx} className="bg-secondary/10 text-secondary border border-secondary/20 px-2 py-0.5 rounded text-[9px] font-bold">
                  {lang}
                </span>
              ))}
              {activeResume?.skills?.frameworks?.slice(0, 2).map((fw: string, idx: number) => (
                <span key={idx} className="bg-primary/10 text-primary border border-primary/20 px-2 py-0.5 rounded text-[9px] font-bold">
                  {fw}
                </span>
              ))}
            </div>
          </div>

          {/* Parsed Projects */}
          <div className="glass-card p-6 rounded-2xl group hover:border-tertiary/50 transition-all cursor-pointer" onClick={() => navigate('/resume')}>
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 rounded-xl bg-tertiary/10 text-tertiary">
                <span className="material-symbols-outlined">description</span>
              </div>
              {hasResume && <span className="text-primary font-label-md text-xs font-semibold">Parsed</span>}
            </div>
            <p className="text-on-surface-variant font-label-md text-xs mb-1 font-semibold uppercase tracking-wider">Extracted Projects</p>
            <div className="flex items-end gap-2">
              <h3 className="font-headline-lg text-3xl text-on-surface font-bold">{projectsCount}</h3>
              <span className="text-on-surface-variant text-sm mb-1.5 font-medium">Projects</span>
            </div>
            <p className="mt-3 text-xs text-on-surface-variant truncate">
              {activeResume?.projects?.[0] ? (
                <>First: <span className="text-on-surface font-semibold">{activeResume.projects[0].title}</span></>
              ) : (
                'Upload to extract'
              )}
            </p>
          </div>

          {/* Target Profession */}
          <div className="glass-card p-6 rounded-2xl border-l-4 border-l-primary bg-primary/5 cursor-pointer" onClick={() => navigate('/resume')}>
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 rounded-xl bg-primary/10 text-primary">
                <span className="material-symbols-outlined">work</span>
              </div>
            </div>
            <p className="text-on-surface-variant font-label-md text-xs mb-1 font-semibold uppercase tracking-wider">Target Profession</p>
            <div className="flex items-end gap-2 min-w-0">
              <h3 className="font-headline-lg text-base text-on-surface font-bold truncate max-w-full" title={targetRole}>
                {targetRole}
              </h3>
            </div>
            <p className="mt-3 text-xs text-on-surface-variant">Optimizing placement path</p>
          </div>
        </section>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter">
          <div className="glass-card p-6 rounded-2xl col-span-1 md:col-span-2 lg:col-span-4 text-center">
            <div className="mb-4">
              <h3 className="font-headline-md text-xl text-on-surface font-bold">Upload your resume to see personalized insights</h3>
              <p className="text-on-surface-variant text-sm mt-2">Sensitive resume analytics (ATS score, extracted projects, and recognized skills) are only visible to the account that uploaded the resume.</p>
            </div>
            <div className="flex items-center justify-center gap-4 mt-4">
              <button onClick={() => navigate('/resume')} className="px-6 py-3 bg-primary text-on-primary-container rounded-xl font-bold">Upload Resume</button>
              <button onClick={() => navigate('/logout')} className="px-6 py-3 bg-surface-container-highest border border-outline-variant/30 rounded-xl">Manage Account</button>
            </div>
          </div>
        </section>
      )}

      {/* Bento Layout Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter">
        {/* Roadmap (Left Column) */}
        <section className="lg:col-span-8 space-y-gutter">
          <div className="glass-card rounded-3xl p-8">
            <div className="flex justify-between items-center mb-8">
              <h4 className="font-headline-md text-xl text-on-surface font-bold">Learning Roadmap</h4>
              <div className="flex items-center gap-2 text-on-surface-variant text-xs bg-surface-container-highest/50 px-3 py-1.5 rounded-full border border-outline-variant/30 font-semibold">
                <span className="w-2 h-2 rounded-full bg-primary"></span>
                Currently Tracking: {targetRole}
              </div>
            </div>

            <div className="relative pl-8 space-y-10">
              {/* Vertical Line */}
              <div className="absolute left-[11px] top-2 bottom-2 w-0.5 bg-gradient-to-b from-primary via-primary/50 to-surface-container-highest"></div>

              {milestones.map((ms) => {
                const isActive = activeMilestone === ms.id;
                return (
                  <div key={ms.id} className={`relative flex items-start group ${ms.locked ? 'opacity-50' : ''}`}>
                    {/* Circle Indicator */}
                    {ms.completed ? (
                      <div className="absolute -left-[30px] w-6 h-6 rounded-full bg-primary border-4 border-background z-10 flex items-center justify-center cursor-pointer" onClick={() => setActiveMilestone(ms.id)}>
                        <span className="material-symbols-outlined text-[10px] text-on-primary-container font-bold">check</span>
                      </div>
                    ) : ms.locked ? (
                      <div className="absolute -left-[28px] w-4 h-4 rounded-full bg-surface-container-highest border-4 border-background z-10 mt-1" />
                    ) : (
                      <div className="absolute -left-[30px] w-6 h-6 rounded-full bg-primary border-4 border-background z-10 animate-pulse-subtle cursor-pointer" onClick={() => setActiveMilestone(ms.id)} />
                    )}

                    {/* Card */}
                    <div 
                      onClick={() => !ms.locked && setActiveMilestone(ms.id)}
                      className={`flex-1 glass-card p-5 rounded-2xl transition-all duration-300 cursor-pointer ${
                        ms.locked ? 'border-dashed border-outline-variant/40' : 'hover:border-primary/40'
                      } ${isActive ? 'border-primary/60 border-l-4 border-l-primary bg-primary/5 active-glow' : ''}`}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <h5 className="font-headline-md text-base font-bold text-on-surface">{ms.title}</h5>
                        <span className={`text-[10px] px-2 py-0.5 rounded font-code font-bold ${
                          ms.status === 'COMPLETED' ? 'bg-surface-container-highest text-on-surface-variant' :
                          ms.status === 'IN PROGRESS' ? 'bg-primary text-on-primary-container' : 'bg-surface-container-low text-on-surface-variant'
                        }`}>
                          {ms.status}
                        </span>
                      </div>
                      <p className="text-on-surface-variant text-xs mb-3 leading-relaxed">{ms.desc}</p>
                      
                      {/* Expanded Details */}
                      {isActive && (
                        <div className="mt-4 pt-4 border-t border-outline-variant/20 text-xs text-on-surface-variant leading-relaxed animate-in fade-in duration-300">
                          {ms.details}
                        </div>
                      )}

                      {/* Card Footer Actions/Metrics */}
                      {ms.progress && (
                        <div className="space-y-2 mt-4">
                          <div className="flex justify-between text-[11px] text-on-surface-variant font-semibold">
                            <span>Module Progress</span>
                            <span>{ms.progress}%</span>
                          </div>
                          <div className="w-full bg-surface-container-highest h-1 rounded-full overflow-hidden">
                            <div className="bg-primary h-full rounded-full" style={{ width: `${ms.progress}%` }}></div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Recent AI Activity (Right Column) */}
        <section className="lg:col-span-4 space-y-gutter">
          <div className="glass-card rounded-3xl p-6 h-full flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-6">
                <h4 className="font-headline-md text-base font-bold text-on-surface">Aura Mentor AI</h4>
                <button 
                  onClick={() => navigate('/mentorship')}
                  className="p-2 hover:bg-surface-container-highest rounded-full transition-colors text-on-surface-variant"
                >
                  <span className="material-symbols-outlined text-[20px]">history</span>
                </button>
              </div>

              <div className="space-y-4 pr-2">
                {/* Dynamic Query Card 1 */}
                <div 
                  onClick={() => navigate('/mentorship', { state: { initialQuery: hasResume ? `I want to practice technical questions for a ${targetRole} position.` : "Show Google L4 software engineering rubric" } })}
                  className="p-4 rounded-xl bg-surface-container/50 border border-outline-variant/30 hover:border-primary/40 transition-colors cursor-pointer group"
                >
                  <div className="flex items-center gap-2 mb-2 text-primary">
                    <span className="material-symbols-outlined text-[16px]">chat_bubble</span>
                    <span className="font-label-md text-[10px] font-semibold">Quick Action</span>
                  </div>
                  <p className="text-on-surface text-xs mb-2 line-clamp-2 leading-relaxed">
                    {hasResume ? `Practice technical interview questions for a ${targetRole}` : "Show Google L4 software engineering rubric"}
                  </p>
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 rounded bg-primary/20 flex items-center justify-center">
                      <span className="material-symbols-outlined text-[12px] text-primary">smart_toy</span>
                    </div>
                    <p className="text-on-surface-variant text-[10px] font-medium">Ask Aura Mentor</p>
                  </div>
                </div>

                {/* Dynamic Query Card 2 */}
                <div 
                  onClick={() => navigate('/mentorship', { state: { initialQuery: (hasResume && activeResume.projects?.[0]) ? `Can you help me design a scalable architecture for my project: "${activeResume.projects[0].title}"? Its description is: ${activeResume.projects[0].desc}` : "Explain the CAP theorem simply" } })}
                  className="p-4 rounded-xl bg-surface-container/50 border border-outline-variant/30 hover:border-primary/40 transition-colors cursor-pointer group"
                >
                  <div className="flex items-center gap-2 mb-2 text-secondary">
                    <span className="material-symbols-outlined text-[16px]">code_blocks</span>
                    <span className="font-label-md text-[10px] font-semibold">Quick Action</span>
                  </div>
                  <p className="text-on-surface text-xs mb-2 line-clamp-2 leading-relaxed">
                    {(hasResume && activeResume.projects?.[0]) ? `Explain how to scale my project: "${activeResume.projects[0].title}"` : "Explain the CAP theorem simply"}
                  </p>
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 rounded bg-secondary/20 flex items-center justify-center">
                      <span className="material-symbols-outlined text-[12px] text-secondary">insights</span>
                    </div>
                    <p className="text-on-surface-variant text-[10px] font-medium">Ask Aura Mentor</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Search Hint */}
            <div className="mt-8 flex flex-col items-center justify-center text-center px-4">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-3">
                <span className="material-symbols-outlined text-[24px] text-primary">psychology</span>
              </div>
              <h5 className="text-on-surface font-bold text-xs mb-1">Need instant help?</h5>
              <p className="text-on-surface-variant text-[11px] mb-4">Ask Aura anything about your prep or target companies.</p>
              
              <form onSubmit={handleQuickSearch} className="w-full relative">
                <input 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-surface-container-high border-none rounded-xl py-2.5 pl-4 pr-10 text-xs text-on-surface focus:ring-2 focus:ring-primary/50 focus:outline-none placeholder:text-outline" 
                  placeholder="Ask Aura..." 
                  type="text"
                />
                <button 
                  type="submit"
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 w-7 h-7 bg-primary text-on-primary-container rounded-lg flex items-center justify-center hover:scale-105 transition-transform"
                >
                  <span className="material-symbols-outlined text-[16px]">send</span>
                </button>
              </form>
            </div>
          </div>
        </section>
      </div>

      {/* FAB for quick mock interview */}
      {hasResume && (
        <div className="fixed bottom-10 right-10 z-50">
          <button 
            onClick={handleStartInterview}
            className="flex items-center gap-3 bg-primary text-on-primary-container px-6 py-4 rounded-2xl shadow-2xl shadow-primary/40 hover:scale-105 active:scale-95 transition-all group overflow-hidden relative"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 -translate-x-full group-hover:animate-[shimmer_2s_infinite]"></div>
            <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>video_call</span>
            <span className="font-bold text-xs uppercase tracking-wider">Start AI Mock Session</span>
          </button>
        </div>
      )}
    </div>
  );
};
