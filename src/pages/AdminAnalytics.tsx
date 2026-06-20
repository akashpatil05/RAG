import React, { useState, useEffect } from 'react';

export const AdminAnalytics: React.FC = () => {
  // Live telemetries that update periodically
  const [activeUsers, setActiveUsers] = useState(42892);
  const [activeUsersTrend, setActiveUsersTrend] = useState('+12.4%');
  const [queriesCountText, setQueriesCountText] = useState('1.2M');
  const [queriesTrend, setQueriesTrend] = useState('+8.2%');
  const [tokenUsage, setTokenUsage] = useState('842 GB');
  const [retention, setRetention] = useState('92.4%');
  const [churn, setChurn] = useState('2.1%');
  const [referrals, setReferrals] = useState(452);
  const [barHeights, setBarHeights] = useState([20, 45, 30, 60, 80, 65, 95, 70]);

  const [popularKeywords, setPopularKeywords] = useState([
    { name: 'Machine Learning', percentage: 88 },
    { name: 'React Native', percentage: 72 },
    { name: 'System Design', percentage: 64 }
  ]);

  const [companies, setCompanies] = useState([
    {
      name: 'NVIDIA',
      sub: 'Hardware & AI',
      rate: 92,
      salary: '$180k - $240k',
      logo: 'https://images.unsplash.com/photo-1599305445671-ac291c95aba9?w=80&auto=format&fit=crop&q=60'
    },
    {
      name: 'Meta',
      sub: 'Social Media & VR',
      rate: 88,
      salary: '$165k - $220k',
      logo: 'https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?w=80&auto=format&fit=crop&q=60'
    },
    {
      name: 'Databricks',
      sub: 'Data Platform',
      rate: 85,
      salary: '$150k - $200k',
      logo: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=80&auto=format&fit=crop&q=60'
    }
  ]);

  const [trendingSkills, setTrendingSkills] = useState([
    { name: 'PyTorch', tag: 'Hot', change: '+240%', desc: 'Deep learning framework for AI research.', color: 'bg-primary/20 text-primary border border-primary/30' },
    { name: 'Kubernetes', tag: 'Steady', change: '+15%', desc: 'Container orchestration for DevOps.', color: 'bg-secondary/20 text-secondary border border-secondary/30' },
    { name: 'Rust Lang', tag: 'Emerging', change: 'New', desc: 'Memory-safe systems programming.', color: 'bg-tertiary/20 text-tertiary border border-tertiary/30' },
    { name: 'Next.js 14', tag: 'Hot', change: '+180%', desc: 'Full-stack React framework optimized.', color: 'bg-primary/20 text-primary border border-primary/30' }
  ]);

  useEffect(() => {
    // 1. Fetch baseline analytics from backend
    fetch('http://localhost:3000/api/analytics')
      .then(res => res.json())
      .then(data => {
        if (data.activeUsers) {
          setActiveUsers(data.activeUsers);
          setActiveUsersTrend(data.activeUsersTrend || '+12.4%');
          setQueriesCountText(data.queriesCount || '1.2M');
          setQueriesTrend(data.queriesTrend || '+8.2%');
          setTokenUsage(data.tokenUsage || '842 GB');
          setRetention(data.retention || '92.4%');
          if (data.retentionDetails) {
            setChurn(data.retentionDetails.churn || '2.1%');
            setReferrals(data.retentionDetails.referrals || 452);
          }
          if (data.popularKeywords) {
            setPopularKeywords(data.popularKeywords);
          }
          if (data.companies) {
            setCompanies(data.companies);
          }
          if (data.trendingSkills) {
            setTrendingSkills(data.trendingSkills);
          }
        }
      })
      .catch(err => console.log('Backend offline, using local analytics baseline:', err));

    // 2. Traffic fluctuations interval
    const interval = setInterval(() => {
      // Fluctuate users
      setActiveUsers((prev) => prev + Math.floor(Math.random() * 21) - 10);
      
      // Randomize bar heights for the AI queries chart
      setBarHeights((prev) => prev.map(() => Math.floor(Math.random() * 80) + 15));
    }, 2500);

    return () => clearInterval(interval);
  }, []);

  const getSkillColor = (tag: string, index: number) => {
    if (tag === 'Hot') return 'bg-primary/20 text-primary border border-primary/30';
    if (tag === 'Steady') return 'bg-secondary/20 text-secondary border border-secondary/30';
    if (tag === 'Emerging') return 'bg-tertiary/20 text-tertiary border border-tertiary/30';
    const colors = [
      'bg-primary/20 text-primary border border-primary/30',
      'bg-secondary/20 text-secondary border border-secondary/30',
      'bg-tertiary/20 text-tertiary border border-tertiary/30'
    ];
    return colors[index % colors.length];
  };

  return (
    <div className="p-margin-desktop max-w-container-max mx-auto space-y-stack-lg animate-in fade-in duration-500">
      {/* Top Row: Title and Filters */}
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-stack-lg">
        <div>
          <h2 className="font-headline-lg text-2xl lg:text-3xl text-on-surface font-bold">Analytics Engine</h2>
          <p className="font-body-md text-sm text-on-surface-variant">Real-time performance metrics across the placement ecosystem.</p>
        </div>
        <div className="flex gap-stack-sm w-full md:w-auto">
          <button className="px-4 py-2 bg-surface-container-high border border-outline-variant/30 rounded-lg flex items-center gap-2 font-label-md text-xs font-semibold text-on-surface-variant">
            <span className="material-symbols-outlined text-[16px]">calendar_today</span>
            Last 30 Days
          </button>
          <button className="px-4 py-2 bg-primary text-on-primary-container rounded-lg flex items-center gap-2 font-label-md text-xs font-bold shadow-lg shadow-primary/10">
            <span className="material-symbols-outlined text-[16px]">download</span>
            Export Report
          </button>
        </div>
      </header>

      {/* Stats Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter">
        {/* Chart 1: Active Users */}
        <div className="glass-card p-6 rounded-xl flex flex-col gap-4 shadow-lg border border-outline-variant/20">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="font-label-md text-xs text-on-surface-variant uppercase tracking-wider font-bold">Active Users</h3>
              <p className="font-headline-md text-2xl font-bold mt-1 text-on-surface">{activeUsers.toLocaleString()}</p>
            </div>
            <span className="text-secondary font-bold text-xs">{activeUsersTrend}</span>
          </div>
          <div className="h-[200px] flex items-end gap-1.5 px-2">
            <div className="bg-primary/20 w-full h-[40%] rounded-t-sm"></div>
            <div className="bg-primary/30 w-full h-[55%] rounded-t-sm"></div>
            <div className="bg-primary/40 w-full h-[45%] rounded-t-sm"></div>
            <div className="bg-primary/50 w-full h-[70%] rounded-t-sm"></div>
            <div className="bg-primary/65 w-full h-[60%] rounded-t-sm"></div>
            <div className="bg-primary/80 w-full h-[85%] rounded-t-sm"></div>
            <div className="bg-primary w-full h-[75%] rounded-t-sm"></div>
          </div>
        </div>

        {/* Chart 2: AI Queries */}
        <div className="glass-card p-6 rounded-xl flex flex-col gap-4 shadow-lg border border-outline-variant/20">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="font-label-md text-xs text-on-surface-variant uppercase tracking-wider font-bold">AI Queries</h3>
              <p className="font-headline-md text-2xl font-bold mt-1 text-on-surface">{queriesCountText}</p>
            </div>
            <span className="text-tertiary font-bold text-xs">{queriesTrend}</span>
          </div>
          <div className="h-[200px] flex items-end justify-between px-2 gap-2">
            {barHeights.map((h, idx) => (
              <div 
                key={idx} 
                className="w-2.5 bg-secondary rounded-full transition-all duration-1000 ease-out" 
                style={{ height: `${h}%`, opacity: 0.3 + (idx * 0.1) }} 
              />
            ))}
          </div>
        </div>

        {/* Chart 3: Token Usage */}
        <div className="glass-card p-6 rounded-xl flex flex-col gap-4 overflow-hidden relative shadow-lg border border-outline-variant/20">
          <div className="z-10">
            <h3 className="font-label-md text-xs text-on-surface-variant uppercase tracking-wider font-bold">Token Usage</h3>
            <p className="font-headline-md text-2xl font-bold mt-1 text-on-surface">{tokenUsage}</p>
          </div>
          <div className="absolute bottom-0 left-0 w-full h-32 opacity-25">
            <svg className="w-full h-full" preserveAspectRatio="none" viewBox="0 0 400 100">
              <path d="M0,80 C50,60 100,90 150,50 C200,10 250,40 300,20 C350,0 400,30 400,30 L400,100 L0,100 Z" fill="url(#grad1)"></path>
              <defs>
                <linearGradient id="grad1" x1="0%" x2="0%" y1="0%" y2="100%">
                  <stop offset="0%" style={{ stopColor: '#c0c1ff', stopOpacity: 1 }}></stop>
                  <stop offset="100%" style={{ stopColor: '#0b1326', stopOpacity: 1 }}></stop>
                </linearGradient>
              </defs>
            </svg>
          </div>
          <div className="flex justify-between items-center mt-auto z-10 text-[10px] text-on-surface-variant font-bold">
            <span>MON</span><span>WED</span><span>FRI</span><span>SUN</span>
          </div>
        </div>

        {/* Chart 4: Upload Stats */}
        <div className="glass-card p-6 rounded-xl flex items-center justify-between shadow-lg border border-outline-variant/20">
          <div>
            <h3 className="font-label-md text-xs text-on-surface-variant uppercase tracking-wider font-bold">Upload Distribution</h3>
            <p className="font-headline-md text-2xl font-bold mt-1">15.4k</p>
            <div className="mt-4 space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-primary"></div>
                <span className="text-xs text-on-surface-variant font-semibold">Resumes (65%)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-secondary"></div>
                <span className="text-xs text-on-surface-variant font-semibold">Portfolios (25%)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-tertiary"></div>
                <span className="text-xs text-on-surface-variant font-semibold">Other (10%)</span>
              </div>
            </div>
          </div>
          <div className="relative w-28 h-28">
            <svg className="w-full h-full transform -rotate-95" viewBox="0 0 36 36">
              <path className="text-surface-container-highest" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="transparent" stroke="currentColor" strokeWidth="4"></path>
              <path className="text-primary" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="transparent" stroke="currentColor" strokeDasharray="65, 100" strokeWidth="4"></path>
              <path className="text-secondary" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="transparent" stroke="currentColor" strokeDasharray="25, 100" strokeDashoffset="-65" strokeWidth="4"></path>
            </svg>
            <div className="absolute inset-0 flex items-center justify-center font-bold text-sm text-on-surface">+2k</div>
          </div>
        </div>

        {/* Chart 5: User Retention */}
        <div className="glass-card p-6 rounded-xl flex flex-col gap-4 shadow-lg border border-outline-variant/20">
          <div>
            <h3 className="font-label-md text-xs text-on-surface-variant uppercase tracking-wider font-bold">User Retention</h3>
            <div className="flex items-baseline gap-2 mt-1">
              <p className="font-headline-md text-2xl font-bold text-on-surface">{retention}</p>
              <span className="text-xs text-secondary font-semibold">Optimal</span>
            </div>
          </div>
          <div className="h-16 flex items-center">
            <svg className="w-full h-full overflow-visible" viewBox="0 0 300 80">
              <path d="M0,40 Q30,10 60,30 T120,20 T180,50 T240,15 T300,30" fill="none" stroke="#89ceff" strokeLinecap="round" strokeWidth="3"></path>
              <circle cx="300" cy="30" fill="#89ceff" r="4"></circle>
            </svg>
          </div>
          <div className="flex justify-between border-t border-outline-variant/10 pt-4 text-xs font-semibold">
            <div className="text-center">
              <p className="text-[10px] text-on-surface-variant uppercase">Churn</p>
              <p className="text-sm font-bold text-on-surface mt-0.5">{churn}</p>
            </div>
            <div className="text-center">
              <p className="text-[10px] text-on-surface-variant uppercase">Referrals</p>
              <p className="text-sm font-bold text-on-surface mt-0.5">{referrals}</p>
            </div>
          </div>
        </div>

        {/* Chart 6: Search Analytics */}
        <div className="glass-card p-6 rounded-xl flex flex-col gap-4 shadow-lg border border-outline-variant/20">
          <h3 className="font-label-md text-xs text-on-surface-variant uppercase tracking-wider font-bold">Popular Keywords</h3>
          <div className="space-y-4">
            {popularKeywords.map((keyword, idx) => (
              <div key={idx} className="flex items-center gap-3">
                <span className="text-[10px] font-code w-20 text-on-surface-variant truncate">"{keyword.name}"</span>
                <div className="flex-1 h-2 bg-surface-container-highest rounded-full overflow-hidden">
                  <div className="bg-primary h-full" style={{ width: `${keyword.percentage}%` }}></div>
                </div>
                <span className="text-[10px] font-bold">{keyword.percentage}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tables Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter">
        {/* Top Performing Companies */}
        <div className="glass-card rounded-xl overflow-hidden shadow-lg border border-outline-variant/20">
          <div className="p-6 border-b border-outline-variant/20 flex justify-between items-center bg-surface-container/30">
            <h3 className="font-headline-md text-base font-bold text-on-surface">Top Performing Companies</h3>
            <button className="text-primary font-label-md text-xs font-bold">View All</button>
          </div>
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-container-low/50 text-on-surface-variant font-label-md text-[10px] uppercase tracking-wider">
              <tr>
                <th className="px-6 py-3 font-semibold">Company</th>
                <th className="px-6 py-3 font-semibold">Hiring Rate</th>
                <th className="px-6 py-3 font-semibold">Salary Range</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/10 text-xs">
              {companies.map((c, idx) => (
                <tr key={idx} className="hover:bg-surface-container-highest/20 transition-colors">
                  <td className="px-6 py-4 flex items-center gap-3">
                    <div className="w-8 h-8 bg-surface-bright rounded flex items-center justify-center overflow-hidden border border-outline-variant/20 flex-shrink-0">
                      {c.logo ? (
                        <img src={c.logo} alt={c.name} className="w-full h-full object-cover" />
                      ) : (
                        <span className="material-symbols-outlined text-outline text-lg">domain</span>
                      )}
                    </div>
                    <div>
                      <p className="font-label-md text-xs font-bold text-on-surface">{c.name}</p>
                      <p className="text-[10px] text-on-surface-variant">{c.sub}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-xs">{c.rate}%</span>
                      <div className="w-16 h-1 bg-surface-container-highest rounded-full overflow-hidden">
                        <div className="bg-secondary h-full" style={{ width: `${c.rate}%` }}></div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 font-mono font-bold text-[10px] text-secondary">{c.salary}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Trending Skills */}
        <div className="glass-card rounded-xl overflow-hidden flex flex-col shadow-lg border border-outline-variant/20">
          <div className="p-6 border-b border-outline-variant/20 bg-surface-container/30">
            <h3 className="font-headline-md text-base font-bold text-on-surface">Trending Skills</h3>
          </div>
          <div className="p-6 flex-grow flex items-center">
            <div className="grid grid-cols-2 gap-4 w-full">
              {trendingSkills.map((s, idx) => (
                <div key={idx} className="p-4 rounded-lg bg-surface-container-high border border-outline-variant/15 flex flex-col gap-2 hover:border-primary/30 transition-all cursor-default">
                  <div className="flex justify-between items-center">
                    <span className={`px-2 py-0.5 rounded text-[9px] font-extrabold uppercase tracking-wide ${s.color || getSkillColor(s.tag, idx)}`}>
                      {s.tag}
                    </span>
                    <span className="text-[10px] text-secondary font-bold">{s.change}</span>
                  </div>
                  <h4 className="font-bold text-xs text-on-surface mt-1">{s.name}</h4>
                  <p className="text-[10px] text-on-surface-variant leading-relaxed">{s.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Atmospheric Element Banner */}
      <div className="p-stack-lg glass-card rounded-2xl flex flex-col sm:flex-row items-center justify-between border-primary/20 gap-6 relative overflow-hidden shadow-xl">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-transparent pointer-events-none"></div>
        <div className="relative z-10 flex items-center gap-4">
          <div className="p-3 bg-primary/20 rounded-full border border-primary/30 flex-shrink-0 text-primary">
            <span className="material-symbols-outlined text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>auto_awesome</span>
          </div>
          <div>
            <h4 className="font-headline-md text-base font-bold text-on-surface">AI Optimization Active</h4>
            <p className="font-body-md text-xs text-on-surface-variant max-w-md mt-0.5 leading-relaxed">
              The predictive matching engine is currently analyzing user trends to suggest high-value interview paths.
            </p>
          </div>
        </div>
        <div className="relative z-10 w-full sm:w-auto">
          <button className="w-full sm:w-auto px-6 py-3 bg-white/5 hover:bg-white/10 border border-outline-variant/30 text-on-surface font-bold rounded-xl text-xs transition-all uppercase tracking-wider">
            View Insights
          </button>
        </div>
      </div>
    </div>
  );
};
