import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

interface AppLayoutProps {
  children: React.ReactNode;
}

export const AppLayout: React.FC<AppLayoutProps> = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const tokensRemaining = 85;

  // Get user data from localStorage
  const userStr = localStorage.getItem('user');
  const user = userStr ? JSON.parse(userStr) : { name: 'User', email: 'user@example.com' };

  const handleLogout = () => {
    try {
      const userId = JSON.parse(localStorage.getItem('user') || 'null')?.id;
      if (userId) {
        localStorage.setItem(`sessionEndedAt_${userId}`, new Date().toISOString());
      }
    } catch (e) {
      // ignore
    }
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
    localStorage.removeItem('currentUserId');
    // Start a new anonymous session marker
    localStorage.setItem('sessionStartedAt', new Date().toISOString());
    setShowUserMenu(false);
    navigate('/');
  };

  const getPageTitle = () => {
    switch (location.pathname) {
      case '/dashboard':
        return 'Dashboard';
      case '/mentorship':
        return 'Mentorship';
      case '/interview':
        return 'AI Mock Interview';
      case '/resume':
        return 'Resume AI';
      case '/analytics':
        return 'Analytics';
      default:
        return 'Dashboard';
    }
  };

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: 'dashboard' },
    { name: 'Mentorship', path: '/mentorship', icon: 'psychology' },
    { name: 'Resume AI', path: '/resume', icon: 'description' },
    { name: 'Analytics', path: '/analytics', icon: 'analytics' },
  ];

  return (
    <div className="min-h-screen bg-background text-on-background font-body-md">
      {/* Mobile Header */}
      <header className="lg:hidden flex items-center justify-between px-6 h-16 bg-surface-container border-b border-outline-variant/20 fixed top-0 left-0 w-full z-50">
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-2 text-on-surface-variant hover:bg-surface-container-highest/50 rounded-lg transition-colors"
          >
            <span className="material-symbols-outlined">menu</span>
          </button>
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-[24px]">auto_awesome</span>
            <span className="font-headline-md text-lg font-extrabold text-primary">Placement Hub</span>
          </div>
        </div>
        <div className="w-8 h-8 rounded-full overflow-hidden border border-primary/20">
          <img 
            alt="User profile" 
            className="w-full h-full object-cover" 
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuDKxUXqVsypgFW5aUgWBFguQM-csFrha5Ke0kutmH28qJBbfthb7jsIUoTInaIBXeV5kXgKVjBV38_E-BlJBreKOJ0i9E3nNtq-i1H2Ux3oK04jQPspe9fu1kNyHve7ioi-QZB53Finn47t-IpLWkXr4fvryED0znf-DfHYK_FCcEYgcukj95SZ79ycvoqsk4Fp68Bx1bvPHQbqHCiXZCzi53aEXpwE-dV7jDxqvfQ3RM6FPLMYm2cHdMn7mD3XtTmQ6uX3LNQhugs"
          />
        </div>
      </header>

      {/* Sidebar */}
      <aside 
        className={`fixed left-0 top-0 h-full flex flex-col z-40 py-stack-md bg-surface-container border-r border-outline-variant/20 w-[280px] transition-transform duration-300 lg:translate-x-0 ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="px-6 mb-8 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-on-primary">
              <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>auto_awesome</span>
            </div>
            <div>
              <h1 className="font-headline-md text-md font-extrabold text-primary leading-tight">Placement Hub</h1>
              <p className="font-label-md text-xs text-on-surface-variant opacity-70">Premium Tier</p>
            </div>
          </Link>
          <button 
            onClick={() => setIsSidebarOpen(false)}
            className="lg:hidden p-1.5 text-on-surface-variant hover:bg-surface-container-highest/50 rounded-lg"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <nav className="flex-1 space-y-1">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path || (item.path === '/mentorship' && location.pathname === '/interview');
            return (
              <Link
                key={item.name}
                to={item.path}
                onClick={() => setIsSidebarOpen(false)}
                className={`flex items-center gap-3 rounded-lg px-4 py-3 mx-2 transition-all duration-200 ${
                  isActive 
                    ? 'bg-primary-container text-on-primary-container translate-x-1 font-bold active-glow' 
                    : 'text-on-surface-variant hover:bg-surface-container-highest'
                }`}
              >
                <span className="material-symbols-outlined" style={{ fontVariationSettings: isActive ? "'FILL' 1" : undefined }}>{item.icon}</span>
                <span className="font-label-md text-label-md">{item.name}</span>
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto px-4 space-y-4">
          <div className="p-4 rounded-xl bg-surface-container-high border border-outline-variant/30">
            <p className="font-label-md text-xs text-on-surface mb-2 flex justify-between">
              <span>AI tokens remaining</span>
              <span className="text-primary font-bold">{tokensRemaining}%</span>
            </p>
            <div className="w-full bg-surface-container-highest rounded-full h-1.5 mb-3">
              <div className="bg-primary h-1.5 rounded-full" style={{ width: `${tokensRemaining}%` }}></div>
            </div>
            <button className="w-full py-2 bg-primary text-on-primary-container font-bold rounded-lg font-label-md text-xs hover:brightness-110 transition-all">
              Upgrade Plan
            </button>
          </div>
          <div className="space-y-1">
            <Link to="/dashboard" className="flex items-center gap-3 text-on-surface-variant px-4 py-2 hover:text-primary transition-colors text-sm">
              <span className="material-symbols-outlined text-[20px]">settings</span>
              <span className="font-label-md">Settings</span>
            </Link>
            <Link to="/dashboard" className="flex items-center gap-3 text-on-surface-variant px-4 py-2 hover:text-primary transition-colors text-sm">
              <span className="material-symbols-outlined text-[20px]">contact_support</span>
              <span className="font-label-md">Support</span>
            </Link>
          </div>
        </div>
      </aside>

      {/* Overlay for mobile sidebar */}
      {isSidebarOpen && (
        <div 
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
        />
      )}

      {/* Main Content Area */}
      <div className="lg:ml-[280px] min-h-screen flex flex-col pt-16 lg:pt-0">
        {/* TopNavBar */}
        <header className="sticky top-0 z-30 flex justify-between items-center w-full px-margin-desktop h-16 bg-surface/70 backdrop-blur-xl border-b border-outline-variant/30 hidden lg:flex">
          <div className="flex items-center gap-4">
            <div className="flex items-center text-on-surface-variant font-label-md text-xs gap-2">
              <span>Pages</span>
              <span className="material-symbols-outlined text-[14px]">chevron_right</span>
              <span className="text-primary font-bold">{getPageTitle()}</span>
            </div>
          </div>
          <div className="flex items-center gap-6">
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 material-symbols-outlined text-outline text-[20px]">search</span>
              <input 
                className="bg-surface-container-low border border-outline-variant/50 rounded-full pl-10 pr-4 py-1.5 text-sm w-64 focus:ring-2 focus:ring-primary/50 focus:border-primary focus:outline-none transition-all text-on-surface" 
                placeholder="Search resources..." 
                type="text"
              />
            </div>
            <div className="flex items-center gap-3">
              <button className="p-2 text-on-surface-variant hover:bg-surface-container-highest/50 rounded-full transition-colors relative">
                <span className="material-symbols-outlined">notifications</span>
                <span className="absolute top-2 right-2 w-2 h-2 bg-error rounded-full border-2 border-surface"></span>
              </button>
              <button className="p-2 text-on-surface-variant hover:bg-surface-container-highest/50 rounded-full transition-colors">
                <span className="material-symbols-outlined">settings</span>
              </button>
              <button className="p-2 text-on-surface-variant hover:bg-surface-container-highest/50 rounded-full transition-colors">
                <span className="material-symbols-outlined">help</span>
              </button>
              <div className="h-8 w-[1px] bg-outline-variant/30 mx-2"></div>
              <div className="flex items-center gap-3 pl-2 relative">
                <button 
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex items-center gap-3 hover:bg-surface-container-highest/50 px-3 py-2 rounded-lg transition-all"
                >
                  <div className="text-right hidden xl:block">
                    <p className="font-label-md text-xs font-bold text-on-surface">{user.name}</p>
                    <p className="text-[11px] text-on-surface-variant">Premium Tier</p>
                  </div>
                  <img 
                    alt="User profile" 
                    className="w-10 h-10 rounded-full border border-primary/20 object-cover" 
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuDKxUXqVsypgFW5aUgWBFguQM-csFrha5Ke0kutmH28qJBbfthb7jsIUoTInaIBXeV5kXgKVjBV38_E-BlJBreKOJ0i9E3nNtq-i1H2Ux3oK04jQPspe9fu1kNyHve7ioi-QZB53Finn47t-IpLWkXr4fvryED0znf-DfHYK_FCcEYgcukj95SZ79ycvoqsk4Fp68Bx1bvPHQbqHCiXZCzi53aEXpwE-dV7jDxqvfQ3RM6FPLMYm2cHdMn7mD3XtTmQ6uX3LNQhugs"
                  />
                </button>

                {/* User Menu Dropdown */}
                {showUserMenu && (
                  <div className="absolute top-full right-0 mt-2 w-56 bg-surface-container-high border border-outline-variant/40 rounded-xl shadow-lg z-50 overflow-hidden">
                    <div className="px-4 py-4 border-b border-outline-variant/20">
                      <p className="font-semibold text-sm text-on-surface">{user.name}</p>
                      <p className="text-xs text-on-surface-variant mt-1">{user.email}</p>
                      {user.targetRole && (
                        <p className="text-xs text-primary font-semibold mt-2">Target: {user.targetRole}</p>
                      )}
                    </div>
                    <button 
                      onClick={() => {
                        setShowUserMenu(false);
                        // Navigate to settings
                      }}
                      className="w-full flex items-center gap-3 px-4 py-3 text-on-surface-variant hover:text-primary hover:bg-surface-container-highest/50 transition-all text-sm"
                    >
                      <span className="material-symbols-outlined text-[18px]">settings</span>
                      <span>Settings</span>
                    </button>
                    <button 
                      onClick={() => {
                        setShowUserMenu(false);
                        // Navigate to support
                      }}
                      className="w-full flex items-center gap-3 px-4 py-3 text-on-surface-variant hover:text-primary hover:bg-surface-container-highest/50 transition-all text-sm"
                    >
                      <span className="material-symbols-outlined text-[18px]">help_center</span>
                      <span>Help & Support</span>
                    </button>
                    <div className="border-t border-outline-variant/20">
                      <button 
                        onClick={() => {
                          setShowUserMenu(false);
                          handleLogout();
                        }}
                        className="w-full flex items-center gap-3 px-4 py-3 text-error hover:bg-error/10 transition-all text-sm font-semibold"
                      >
                        <span className="material-symbols-outlined text-[18px]">logout</span>
                        <span>Logout</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Content Render Outlet */}
        <main className="flex-grow">
          {children}
        </main>
      </div>
    </div>
  );
};
