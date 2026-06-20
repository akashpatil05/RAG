import React from 'react';
import { useNavigate, Link } from 'react-router-dom';

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();

  const handleStart = () => {
    navigate('/auth');
  };

  return (
    <div className="min-h-screen bg-[#020617] text-[#dae2fd] font-sans selection:bg-primary/30 selection:text-primary">
      {/* TopNavBar */}
      <nav className="sticky top-0 z-50 flex justify-between items-center w-full px-margin-desktop h-16 bg-surface/70 backdrop-blur-xl border-b border-outline-variant/30">
        <div className="flex items-center gap-8">
          <span className="font-display-lg text-2xl font-bold text-primary cursor-pointer" onClick={handleStart}>Aura Mentor</span>
          <div className="hidden md:flex items-center gap-6">
            <a className="text-primary font-bold border-b-2 border-primary pb-1 font-label-md text-xs" href="#home">Home</a>
            <a className="text-on-surface-variant font-medium hover:bg-surface-container-highest/50 transition-colors duration-200 px-3 py-1 rounded-md font-label-md text-xs" href="#features">Features</a>
            <a className="text-on-surface-variant font-medium hover:bg-surface-container-highest/50 transition-colors duration-200 px-3 py-1 rounded-md font-label-md text-xs" href="#pricing">Pricing</a>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-surface-container rounded-lg border border-outline-variant/30">
            <span className="material-symbols-outlined text-on-surface-variant scale-75">search</span>
            <input 
              className="bg-transparent border-none focus:ring-0 focus:outline-none text-body-sm text-xs w-32 lg:w-48 placeholder:text-outline" 
              placeholder="Search resources..." 
              type="text"
            />
          </div>
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-on-surface-variant cursor-pointer hover:text-primary transition-colors">notifications</span>
            <span className="material-symbols-outlined text-on-surface-variant cursor-pointer hover:text-primary transition-colors">settings</span>
            <div className="w-8 h-8 rounded-full overflow-hidden border border-primary/20 cursor-pointer" onClick={handleStart}>
              <img 
                alt="User profile" 
                className="w-full h-full object-cover" 
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuAZLQkZkFkrdKfyUox3_PhL2I7luHqQdHXJAFwp_w_KNJAltAg5LLCurw151cT5l1CEWoHTBN15xw2eAGLxn_Juc1EM_aoTVad0WBYrngiQxj9Pxqqpv-3Ri8-f3-XtOuCb71wabJGQqUeQTaSxb0YDsuGyeDXjaAXvHluFVqkNp7e-8iBZM3RXIExj0QklDPpehLlagLaRYuvcPr4rN84GYUuDBBxp7fyEJoUNqGryvtEZ6yXwAdyGIq_WZSEzL5vNB8_wJc0TH64"
              />
            </div>
          </div>
        </div>
      </nav>

      <main className="relative">
        {/* Hero Section */}
        <section id="home" className="relative pt-24 pb-32 overflow-hidden hero-mesh">
          <div className="max-w-container-max mx-auto px-margin-desktop grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="z-10">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 mb-6">
                <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
                <span className="font-label-md text-[11px] text-primary uppercase tracking-wider font-semibold">New: AI Mock Interviews v2.0</span>
              </div>
              <h1 className="font-display-lg text-4xl lg:text-5xl text-on-surface mb-6 leading-tight font-extrabold">
                Your <span className="text-primary italic font-serif">AI Path</span> to Big Tech
              </h1>
              <p className="font-body-lg text-lg text-on-surface-variant mb-10 max-w-lg leading-relaxed">
                The ultimate career accelerator. Master your coding skills, optimize your resume for ATS, and ace mock interviews with our advanced LLM mentors.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <button 
                  onClick={handleStart}
                  className="px-8 py-4 bg-primary text-on-primary-container rounded-lg font-bold hover:scale-95 transition-transform duration-200 primary-glow flex items-center justify-center gap-2 shadow-lg shadow-primary/20"
                >
                  Get Started Free
                  <span className="material-symbols-outlined">arrow_forward</span>
                </button>
                <button 
                  onClick={handleStart}
                  className="px-8 py-4 glass-card text-on-surface rounded-lg font-medium hover:bg-surface-container-highest/80 transition-all flex items-center justify-center gap-2"
                >
                  Watch Demo
                  <span className="material-symbols-outlined">play_circle</span>
                </button>
              </div>
            </div>

            <div className="relative">
              {/* Glassmorphic Illustration */}
              <div className="glass-card rounded-2xl p-6 aspect-video relative overflow-hidden group hover:border-primary/40 transition-colors duration-500 shadow-2xl">
                <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent"></div>
                <div className="relative z-10 flex flex-col h-full justify-between">
                  <div className="flex justify-between items-center">
                    <div className="flex gap-2">
                      <div className="w-3 h-3 rounded-full bg-error/50"></div>
                      <div className="w-3 h-3 rounded-full bg-secondary/50"></div>
                      <div className="w-3 h-3 rounded-full bg-primary/50"></div>
                    </div>
                    <span className="font-code text-xs text-on-surface-variant/60">interview_session.tsx</span>
                  </div>
                  <div className="flex flex-col gap-4 mt-8">
                    <div className="h-4 w-3/4 bg-surface-container-highest rounded-full overflow-hidden">
                      <div className="h-full bg-primary w-1/2 animate-pulse"></div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-surface-container-high border border-outline-variant/30 flex items-center justify-center">
                        <span className="material-symbols-outlined text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>psychology</span>
                      </div>
                      <div className="flex-1 p-3 rounded-xl bg-surface-container-low border border-outline-variant/25">
                        <p className="font-body-sm text-xs text-on-surface-variant leading-relaxed">"Describe a time you handled a complex technical challenge under pressure."</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 justify-end">
                      <div className="w-3/4 p-3 rounded-xl bg-primary/10 border border-primary/20">
                        <p className="font-body-sm text-xs text-primary leading-relaxed">"At my last internship, I identified a bottleneck in our database..."</p>
                      </div>
                      <div className="w-10 h-10 rounded-full bg-secondary/20 border border-secondary/30 flex items-center justify-center overflow-hidden">
                        <span className="material-symbols-outlined text-secondary text-sm">person</span>
                      </div>
                    </div>
                  </div>
                  <div className="mt-auto pt-6 flex justify-between items-end">
                    <div className="flex flex-col gap-1">
                      <span className="font-label-md text-xs text-on-surface-variant">AI Feedback Score</span>
                      <span className="font-headline-md text-xl text-on-surface font-extrabold">94%</span>
                    </div>
                    <div className="flex -space-x-2">
                      <div className="w-8 h-8 rounded-full border-2 border-surface overflow-hidden bg-primary-container flex items-center justify-center text-[10px]">C</div>
                      <div className="w-8 h-8 rounded-full border-2 border-surface overflow-hidden bg-secondary-container flex items-center justify-center text-[10px]">M</div>
                      <div className="w-8 h-8 rounded-full bg-primary-container text-on-primary-container font-label-md text-[10px] flex items-center justify-center border-2 border-surface font-bold">+12</div>
                    </div>
                  </div>
                </div>
              </div>
              {/* Ambient Glow */}
              <div className="absolute -top-12 -right-12 w-64 h-64 bg-primary/20 blur-[100px] -z-10"></div>
              <div className="absolute -bottom-12 -left-12 w-64 h-64 bg-secondary/20 blur-[100px] -z-10"></div>
            </div>
          </div>
        </section>

        {/* Feature Grid (Bento Style) */}
        <section id="features" className="py-24 bg-surface-container-lowest border-y border-outline-variant/10">
          <div className="max-w-container-max mx-auto px-margin-desktop">
            <div className="text-center mb-16">
              <h2 className="font-headline-lg text-3xl text-on-surface mb-4 font-bold">Precision Engineering for Your Career</h2>
              <p className="font-body-md text-sm text-on-surface-variant max-w-2xl mx-auto leading-relaxed">
                Everything you need to go from application to offer letter, powered by state-of-the-art career intelligence.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter">
              {/* Feature 1: AI Mock Interviews */}
              <div className="md:col-span-2 glass-card rounded-2xl p-8 group hover:border-primary transition-all duration-300">
                <div className="flex flex-col h-full">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center mb-6">
                    <span className="material-symbols-outlined text-primary">record_voice_over</span>
                  </div>
                  <h3 className="font-headline-md text-xl text-on-surface mb-3 font-semibold">AI Mock Interviews</h3>
                  <p className="font-body-md text-sm text-on-surface-variant mb-8 max-w-md leading-relaxed">
                    Real-time, voice-enabled interviews that adapt to your answers. Get instant sentiment analysis and technical accuracy scoring.
                  </p>
                  <div className="mt-auto grid grid-cols-2 gap-4">
                    <div className="bg-surface-container p-4 rounded-xl border border-outline-variant/20">
                      <span className="font-label-md text-xs text-primary mb-1 block font-semibold">Latency</span>
                      <span className="font-code text-sm text-on-surface font-semibold">&lt; 200ms</span>
                    </div>
                    <div className="bg-surface-container p-4 rounded-xl border border-outline-variant/20">
                      <span className="font-label-md text-xs text-secondary mb-1 block font-semibold">Context Window</span>
                      <span className="font-code text-sm text-on-surface font-semibold">128k Tokens</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Feature 2: ATS Resume Scan */}
              <div className="glass-card rounded-2xl p-8 border-l-4 border-l-secondary">
                <div className="w-12 h-12 rounded-xl bg-secondary/10 border border-secondary/20 flex items-center justify-center mb-6">
                  <span className="material-symbols-outlined text-secondary">description</span>
                </div>
                <h3 className="font-headline-md text-xl text-on-surface mb-3 font-semibold">ATS Resume Scan</h3>
                <p className="font-body-sm text-xs text-on-surface-variant mb-6 leading-relaxed">
                  Beat the bots. Our AI analyzes your resume against job descriptions and suggests critical keyword optimizations.
                </p>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-secondary text-[20px]">check_circle</span>
                    <span className="font-body-sm text-xs text-on-surface-variant font-medium">Keyword Matcher</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-secondary text-[20px]">check_circle</span>
                    <span className="font-body-sm text-xs text-on-surface-variant font-medium">Format Auditor</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-secondary text-[20px]">check_circle</span>
                    <span className="font-body-sm text-xs text-on-surface-variant font-medium">Action Verb Injector</span>
                  </div>
                </div>
              </div>

              {/* Feature 3: Coding Roadmap */}
              <div className="glass-card rounded-2xl p-8 border-l-4 border-l-tertiary">
                <div className="w-12 h-12 rounded-xl bg-tertiary/10 border border-tertiary/20 flex items-center justify-center mb-6">
                  <span className="material-symbols-outlined text-tertiary">terminal</span>
                </div>
                <h3 className="font-headline-md text-xl text-on-surface mb-3 font-semibold">Coding Roadmap</h3>
                <p className="font-body-sm text-xs text-on-surface-variant mb-6 leading-relaxed">
                  Personalized learning paths based on your dream company. From LeetCode patterns to System Design mastery.
                </p>
                <div className="bg-surface-container rounded-lg p-3 border border-outline-variant/10">
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-code text-xs text-tertiary font-bold">Progress</span>
                    <span className="font-code text-xs text-on-surface font-bold">65%</span>
                  </div>
                  <div className="h-2 w-full bg-surface-container-highest rounded-full">
                    <div className="h-full bg-tertiary w-2/3 rounded-full"></div>
                  </div>
                </div>
              </div>

              {/* Feature 4: Market Insights */}
              <div className="md:col-span-2 glass-card rounded-2xl p-8 flex flex-col md:flex-row gap-8 items-center">
                <div className="flex-1">
                  <div className="w-12 h-12 rounded-xl bg-primary-fixed-dim/20 border border-primary-fixed-dim/20 flex items-center justify-center mb-6">
                    <span className="material-symbols-outlined text-primary">insights</span>
                  </div>
                  <h3 className="font-headline-md text-xl text-on-surface mb-3 font-semibold">Placement Analytics</h3>
                  <p className="font-body-md text-sm text-on-surface-variant leading-relaxed">
                    Track salary trends, company hiring freezes, and interview question frequencies in real-time.
                  </p>
                </div>
                <div className="w-full md:w-64">
                  <img 
                    alt="Analytics Graph" 
                    className="w-full rounded-xl border border-outline-variant/20 object-cover" 
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuCi1BSbHbJiPQT24vjBlpBaEcJGEJOGooYU67cnQsgidOU_I3sDHPgtrBBtCcL4EDc6izHp1zPSoTsxnP6qPu_BMcyWNWHjAUiooNCErQRkNJ6qw8YgiZ0oimyJXmzErCVYLrqrvsFZQjX0KJyESLP3PMRo2xvnLQGcWrm9CaHk2WjmItrmUJozM2COcdDqaEjUGmSCDBHH1KqoKhZ6W2jc_0Pw3hv35hShzRDqXT3DoiIenn5aBR5Rvy0k0o-nE3CCyrXuj_nkRo8"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Pricing Section */}
        <section id="pricing" className="py-32 relative">
          <div className="max-w-container-max mx-auto px-margin-desktop">
            <div className="text-center mb-16">
              <h2 className="font-headline-lg text-3xl text-on-surface mb-4 font-bold">Choose Your Career Gear</h2>
              <p className="font-body-md text-sm text-on-surface-variant leading-relaxed">Simple, transparent pricing for every stage of your job hunt.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter items-stretch">
              {/* Free Tier */}
              <div className="glass-card rounded-2xl p-8 flex flex-col transition-all duration-300 hover:-translate-y-2 hover:border-primary/30 shadow-lg">
                <span className="font-label-md text-xs text-on-surface-variant uppercase tracking-widest mb-2 font-bold">Free</span>
                <div className="flex items-baseline gap-1 mb-6">
                  <span className="font-display-lg text-4xl font-extrabold text-on-surface">$0</span>
                  <span className="font-body-sm text-xs text-on-surface-variant font-medium">/forever</span>
                </div>
                <ul className="space-y-4 mb-10 flex-1">
                  <li className="flex items-center gap-3 font-body-sm text-xs text-on-surface-variant">
                    <span className="material-symbols-outlined text-primary scale-75">check</span>
                    2 AI Mock Interviews / mo
                  </li>
                  <li className="flex items-center gap-3 font-body-sm text-xs text-on-surface-variant">
                    <span className="material-symbols-outlined text-primary scale-75">check</span>
                    Basic Resume Scan
                  </li>
                  <li className="flex items-center gap-3 font-body-sm text-xs text-on-surface-variant">
                    <span className="material-symbols-outlined text-primary scale-75">check</span>
                    Public Roadmap Access
                  </li>
                </ul>
                <button 
                  onClick={handleStart}
                  className="w-full py-3 rounded-lg border border-outline-variant/30 text-on-surface font-bold hover:bg-surface-container-highest transition-colors"
                >
                  Start Free
                </button>
              </div>

              {/* Pro Tier */}
              <div className="glass-card rounded-2xl p-8 flex flex-col relative border-2 border-primary transition-all duration-300 hover:-translate-y-2 scale-105 z-10 shadow-2xl">
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-primary text-[#0b1326] px-4 py-1 rounded-full font-label-md text-[10px] font-extrabold tracking-wider">MOST POPULAR</div>
                <span className="font-label-md text-xs text-primary uppercase tracking-widest mb-2 font-bold">Pro</span>
                <div className="flex items-baseline gap-1 mb-6">
                  <span className="font-display-lg text-4xl font-extrabold text-on-surface">$29</span>
                  <span className="font-body-sm text-xs text-on-surface-variant font-medium">/month</span>
                </div>
                <ul className="space-y-4 mb-10 flex-1">
                  <li className="flex items-center gap-3 font-body-sm text-xs text-on-surface font-semibold">
                    <span className="material-symbols-outlined text-primary scale-75" style={{ fontVariationSettings: "'FILL' 1" }}>check</span>
                    Unlimited Mock Interviews
                  </li>
                  <li className="flex items-center gap-3 font-body-sm text-xs text-on-surface font-semibold">
                    <span className="material-symbols-outlined text-primary scale-75" style={{ fontVariationSettings: "'FILL' 1" }}>check</span>
                    Advanced ATS Optimization
                  </li>
                  <li className="flex items-center gap-3 font-body-sm text-xs text-on-surface font-semibold">
                    <span className="material-symbols-outlined text-primary scale-75" style={{ fontVariationSettings: "'FILL' 1" }}>check</span>
                    Custom Learning Roadmap
                  </li>
                  <li className="flex items-center gap-3 font-body-sm text-xs text-on-surface font-semibold">
                    <span className="material-symbols-outlined text-primary scale-75" style={{ fontVariationSettings: "'FILL' 1" }}>check</span>
                    Priority Mentor Chat
                  </li>
                </ul>
                <button 
                  onClick={handleStart}
                  className="w-full py-3 rounded-lg bg-primary text-on-primary-container font-bold hover:brightness-110 transition-all primary-glow"
                >
                  Upgrade to Pro
                </button>
              </div>

              {/* Enterprise Tier */}
              <div className="glass-card rounded-2xl p-8 flex flex-col transition-all duration-300 hover:-translate-y-2 hover:border-primary/30 shadow-lg">
                <span className="font-label-md text-xs text-on-surface-variant uppercase tracking-widest mb-2 font-bold">Enterprise</span>
                <div className="flex items-baseline gap-1 mb-6">
                  <span className="font-display-lg text-4xl font-extrabold text-on-surface">Custom</span>
                </div>
                <ul className="space-y-4 mb-10 flex-1">
                  <li className="flex items-center gap-3 font-body-sm text-xs text-on-surface-variant">
                    <span className="material-symbols-outlined text-secondary scale-75">check</span>
                    Team Analytics Dashboard
                  </li>
                  <li className="flex items-center gap-3 font-body-sm text-xs text-on-surface-variant">
                    <span className="material-symbols-outlined text-secondary scale-75">check</span>
                    Dedicated Success Manager
                  </li>
                  <li className="flex items-center gap-3 font-body-sm text-xs text-on-surface-variant">
                    <span className="material-symbols-outlined text-secondary scale-75">check</span>
                    Custom Integration APIs
                  </li>
                </ul>
                <button 
                  onClick={handleStart}
                  className="w-full py-3 rounded-lg border border-outline-variant/30 text-on-surface font-bold hover:bg-surface-container-highest transition-colors"
                >
                  Contact Sales
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="py-24 bg-primary-fixed-dim/5 relative overflow-hidden border-t border-outline-variant/10">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,_#2f2ebe_0%,_transparent_40%)] opacity-30"></div>
          <div className="max-w-container-max mx-auto px-margin-desktop text-center relative z-10">
            <h2 className="font-display-lg text-3xl lg:text-4xl text-on-surface mb-6 font-extrabold">Ready to land your dream role?</h2>
            <p className="font-body-lg text-base text-on-surface-variant mb-10 max-w-xl mx-auto leading-relaxed">
              Join over 10,000 candidates who used Aura Mentor to secure offers at Google, Meta, and Netflix.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button 
                onClick={handleStart}
                className="px-12 py-4 bg-primary text-on-primary-container rounded-lg font-bold hover:scale-105 transition-all text-sm primary-glow"
              >
                Create Free Account
              </button>
              <button 
                onClick={handleStart}
                className="px-12 py-4 glass-card text-on-surface rounded-lg font-medium hover:bg-surface-container-highest transition-all text-sm"
              >
                Schedule Team Demo
              </button>
            </div>
            <div className="mt-16 flex flex-wrap justify-center items-center gap-8 opacity-40 grayscale contrast-150">
              <div className="h-8 text-xl font-bold font-serif text-on-surface select-none">Google</div>
              <div className="h-8 text-xl font-bold font-sans text-on-surface select-none">META</div>
              <div className="h-8 text-xl font-bold font-sans text-on-surface select-none">NETFLIX</div>
              <div className="h-8 text-xl font-bold font-sans text-on-surface select-none">AMAZON</div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-surface-container-low py-16 border-t border-outline-variant/20">
        <div className="max-w-container-max mx-auto px-margin-desktop grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-12">
          <div className="col-span-2">
            <span className="font-display-lg text-xl font-bold text-primary mb-4 block">Aura Mentor</span>
            <p className="font-body-sm text-xs text-on-surface-variant mb-6 max-w-xs leading-relaxed">
              Accelerating technical careers through advanced AI mentorship and placement analytics. Built for the next generation of engineers.
            </p>
            <div className="flex gap-4">
              <span className="material-symbols-outlined text-on-surface-variant hover:text-primary cursor-pointer transition-colors">public</span>
              <span className="material-symbols-outlined text-on-surface-variant hover:text-primary cursor-pointer transition-colors">terminal</span>
              <span className="material-symbols-outlined text-on-surface-variant hover:text-primary cursor-pointer transition-colors">group</span>
            </div>
          </div>
          <div>
            <h4 className="font-label-md text-xs font-bold text-on-surface mb-6 uppercase tracking-wider">Product</h4>
            <ul className="space-y-4 text-xs">
              <li><Link className="text-on-surface-variant hover:text-primary transition-colors" to="/mentorship">AI Mentor</Link></li>
              <li><Link className="text-on-surface-variant hover:text-primary transition-colors" to="/resume">Resume Scan</Link></li>
              <li><Link className="text-on-surface-variant hover:text-primary transition-colors" to="/dashboard">Roadmaps</Link></li>
              <li><Link className="text-on-surface-variant hover:text-primary transition-colors" to="/dashboard">Pricing</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-label-md text-xs font-bold text-on-surface mb-6 uppercase tracking-wider">Resources</h4>
            <ul className="space-y-4 text-xs">
              <li><a className="text-on-surface-variant hover:text-primary transition-colors" href="#">Documentation</a></li>
              <li><a className="text-on-surface-variant hover:text-primary transition-colors" href="#">Blog</a></li>
              <li><a className="text-on-surface-variant hover:text-primary transition-colors" href="#">Job Board</a></li>
              <li><a className="text-on-surface-variant hover:text-primary transition-colors" href="#">Community</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-label-md text-xs font-bold text-on-surface mb-6 uppercase tracking-wider">Company</h4>
            <ul className="space-y-4 text-xs">
              <li><a className="text-on-surface-variant hover:text-primary transition-colors" href="#">About Us</a></li>
              <li><a className="text-on-surface-variant hover:text-primary transition-colors" href="#">Careers</a></li>
              <li><a className="text-on-surface-variant hover:text-primary transition-colors" href="#">Terms</a></li>
              <li><a className="text-on-surface-variant hover:text-primary transition-colors" href="#">Privacy</a></li>
            </ul>
          </div>
        </div>
        <div className="max-w-container-max mx-auto px-margin-desktop mt-16 pt-8 border-t border-outline-variant/10 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="font-body-sm text-xs text-outline">© 2024 Aura Mentor AI. All rights reserved.</p>
          <div className="flex items-center gap-2 px-3 py-1 bg-surface-container rounded-full border border-outline-variant/20">
            <span className="w-2 h-2 rounded-full bg-primary"></span>
            <span className="font-label-md text-xs text-on-surface-variant">System Status: Operational</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
