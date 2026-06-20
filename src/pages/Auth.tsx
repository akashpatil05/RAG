import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

type AuthMode = 'login' | 'signup';

export const Auth: React.FC = () => {
  const navigate = useNavigate();
  const [mode, setMode] = useState<AuthMode>('signup');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Signup form
  const [signupData, setSignupData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    targetRole: 'Software Engineer'
  });

  // Login form
  const [loginData, setLoginData] = useState({
    email: '',
    password: ''
  });

  const handleSignupChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setSignupData({
      ...signupData,
      [e.target.name]: e.target.value
    });
  };

  const handleLoginChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLoginData({
      ...loginData,
      [e.target.name]: e.target.value
    });
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (signupData.password !== signupData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (!signupData.email.includes('@')) {
      setError('Please enter a valid email');
      return;
    }

    if (signupData.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('http://localhost:3000/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: signupData.name, email: signupData.email, password: signupData.password, targetRole: signupData.targetRole })
      });
      const data = await res.json();
      if (!data.success) {
        setError(data.error || 'Signup failed');
        setLoading(false);
        return;
      }

      const userData = data.user;
      const token = data.token;
      localStorage.setItem('user', JSON.stringify(userData));
      localStorage.setItem('authToken', token);
      try {
        localStorage.setItem('currentUserId', userData.id);
        localStorage.setItem('sessionStartedAt', new Date().toISOString());
        const resumeKey = `activeResume_${userData.id}`;
        const messagesKey = `messages_${userData.id}`;
        if (!localStorage.getItem(resumeKey)) localStorage.setItem(resumeKey, JSON.stringify(null));
        if (!localStorage.getItem(messagesKey)) localStorage.setItem(messagesKey, JSON.stringify([]));
      } catch (e) {}

      navigate('/dashboard');
    } catch (err) {
      setError('Failed to create account. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!loginData.email.includes('@')) {
      setError('Please enter a valid email');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('http://localhost:3000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginData.email, password: loginData.password })
      });
      const data = await res.json();
      if (!data.success) {
        setError(data.error || 'Login failed');
        setLoading(false);
        return;
      }

      const userData = data.user;
      const token = data.token;
      localStorage.setItem('user', JSON.stringify(userData));
      localStorage.setItem('authToken', token);
      try {
        localStorage.setItem('currentUserId', userData.id);
        localStorage.setItem('sessionStartedAt', new Date().toISOString());
        const resumeKey = `activeResume_${userData.id}`;
        const messagesKey = `messages_${userData.id}`;
        if (!localStorage.getItem(resumeKey)) localStorage.setItem(resumeKey, JSON.stringify(null));
        if (!localStorage.getItem(messagesKey)) localStorage.setItem(messagesKey, JSON.stringify([]));
      } catch (e) {}

      navigate('/dashboard');
    } catch (err) {
      setError('Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#020617] text-[#dae2fd] font-sans flex items-center justify-center px-4">
      {/* Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute w-96 h-96 bg-primary/10 rounded-full blur-3xl -top-32 -left-32 animate-blob"></div>
        <div className="absolute w-96 h-96 bg-secondary/10 rounded-full blur-3xl top-1/2 -right-32 animate-blob animation-delay-2000"></div>
      </div>

      <div className="relative w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-primary mb-2">Aura Mentor</h1>
          <p className="text-on-surface-variant text-sm">AI-Powered Placement Mentorship</p>
        </div>

        {/* Auth Card */}
        <div className="glass-card rounded-2xl p-8 border border-outline-variant/30 shadow-2xl">
          {/* Mode Tabs */}
          <div className="flex gap-2 mb-8">
            <button
              onClick={() => { setMode('signup'); setError(''); }}
              className={`flex-1 py-3 rounded-lg font-semibold text-sm transition-all ${
                mode === 'signup'
                  ? 'bg-primary text-on-primary-container shadow-lg shadow-primary/30'
                  : 'bg-surface-container-highest/30 text-on-surface-variant hover:bg-surface-container-highest/50'
              }`}
            >
              Sign Up
            </button>
            <button
              onClick={() => { setMode('login'); setError(''); }}
              className={`flex-1 py-3 rounded-lg font-semibold text-sm transition-all ${
                mode === 'login'
                  ? 'bg-primary text-on-primary-container shadow-lg shadow-primary/30'
                  : 'bg-surface-container-highest/30 text-on-surface-variant hover:bg-surface-container-highest/50'
              }`}
            >
              Login
            </button>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-6 p-3 bg-error/10 border border-error/30 rounded-lg">
              <p className="text-sm text-error">{error}</p>
            </div>
          )}

          {/* Signup Form */}
          {mode === 'signup' && (
            <form onSubmit={handleSignup} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-on-surface-variant mb-2 uppercase tracking-wider">Full Name</label>
                <input
                  type="text"
                  name="name"
                  value={signupData.name}
                  onChange={handleSignupChange}
                  className="w-full px-4 py-3 bg-surface-container/50 border border-outline-variant/40 rounded-lg focus:border-primary/60 focus:ring-1 focus:ring-primary/30 outline-none transition-all text-on-surface placeholder:text-on-surface-variant/50"
                  placeholder="Alex Mercer"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-on-surface-variant mb-2 uppercase tracking-wider">Email</label>
                <input
                  type="email"
                  name="email"
                  value={signupData.email}
                  onChange={handleSignupChange}
                  className="w-full px-4 py-3 bg-surface-container/50 border border-outline-variant/40 rounded-lg focus:border-primary/60 focus:ring-1 focus:ring-primary/30 outline-none transition-all text-on-surface placeholder:text-on-surface-variant/50"
                  placeholder="alex@example.com"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-on-surface-variant mb-2 uppercase tracking-wider">Target Role</label>
                <select
                  name="targetRole"
                  value={signupData.targetRole}
                  onChange={handleSignupChange}
                  className="w-full px-4 py-3 bg-surface-container/50 border border-outline-variant/40 rounded-lg focus:border-primary/60 focus:ring-1 focus:ring-primary/30 outline-none transition-all text-on-surface"
                >
                  <option>Software Engineer</option>
                  <option>Senior Software Engineer</option>
                  <option>Product Manager</option>
                  <option>DevOps Engineer</option>
                  <option>Data Engineer</option>
                  <option>Machine Learning Engineer</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-on-surface-variant mb-2 uppercase tracking-wider">Password</label>
                <input
                  type="password"
                  name="password"
                  value={signupData.password}
                  onChange={handleSignupChange}
                  className="w-full px-4 py-3 bg-surface-container/50 border border-outline-variant/40 rounded-lg focus:border-primary/60 focus:ring-1 focus:ring-primary/30 outline-none transition-all text-on-surface placeholder:text-on-surface-variant/50"
                  placeholder="••••••••"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-on-surface-variant mb-2 uppercase tracking-wider">Confirm Password</label>
                <input
                  type="password"
                  name="confirmPassword"
                  value={signupData.confirmPassword}
                  onChange={handleSignupChange}
                  className="w-full px-4 py-3 bg-surface-container/50 border border-outline-variant/40 rounded-lg focus:border-primary/60 focus:ring-1 focus:ring-primary/30 outline-none transition-all text-on-surface placeholder:text-on-surface-variant/50"
                  placeholder="••••••••"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-gradient-to-r from-primary to-primary-container text-on-primary-container rounded-lg font-bold shadow-lg shadow-primary/30 hover:shadow-primary/50 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Creating Account...' : 'Create Free Account'}
              </button>

              <p className="text-center text-xs text-on-surface-variant">
                By signing up, you agree to our Terms of Service and Privacy Policy
              </p>
            </form>
          )}

          {/* Login Form */}
          {mode === 'login' && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-on-surface-variant mb-2 uppercase tracking-wider">Email</label>
                <input
                  type="email"
                  name="email"
                  value={loginData.email}
                  onChange={handleLoginChange}
                  className="w-full px-4 py-3 bg-surface-container/50 border border-outline-variant/40 rounded-lg focus:border-primary/60 focus:ring-1 focus:ring-primary/30 outline-none transition-all text-on-surface placeholder:text-on-surface-variant/50"
                  placeholder="alex@example.com"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-on-surface-variant mb-2 uppercase tracking-wider">Password</label>
                <input
                  type="password"
                  name="password"
                  value={loginData.password}
                  onChange={handleLoginChange}
                  className="w-full px-4 py-3 bg-surface-container/50 border border-outline-variant/40 rounded-lg focus:border-primary/60 focus:ring-1 focus:ring-primary/30 outline-none transition-all text-on-surface placeholder:text-on-surface-variant/50"
                  placeholder="••••••••"
                  required
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  className="text-xs text-primary hover:underline"
                >
                  Forgot password?
                </button>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-gradient-to-r from-primary to-primary-container text-on-primary-container rounded-lg font-bold shadow-lg shadow-primary/30 hover:shadow-primary/50 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Logging in...' : 'Login'}
              </button>

              <p className="text-center text-xs text-on-surface-variant">
                Don't have an account?{' '}
                <button
                  type="button"
                  onClick={() => { setMode('signup'); setError(''); }}
                  className="text-primary hover:underline font-semibold"
                >
                  Sign up
                </button>
              </p>
            </form>
          )}
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-on-surface-variant/60 mt-6">
          © 2024 Aura Mentor. All rights reserved.
        </p>
      </div>
    </div>
  );
};
