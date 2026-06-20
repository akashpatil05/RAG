import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AppLayout } from './components/AppLayout';
import { LandingPage } from './pages/LandingPage';
import { Auth } from './pages/Auth';
import { StudentDashboard } from './pages/StudentDashboard';
import { MockInterview } from './pages/MockInterview';
import { ChatInterface } from './pages/ChatInterface';
import { ResumeAnalyzer } from './pages/ResumeAnalyzer';
import { AdminAnalytics } from './pages/AdminAnalytics';

import './App.css';

// Protected Route Component
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const authToken = localStorage.getItem('authToken');
  
  if (!authToken) {
    return <Navigate to="/auth" replace />;
  }
  
  return <>{children}</>;
};

const App: React.FC = () => {
  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/auth" element={<Auth />} />

        {/* Application Protected Routes wrapped in AppLayout */}
        <Route 
          path="/dashboard" 
          element={
            <ProtectedRoute>
              <AppLayout>
                <StudentDashboard />
              </AppLayout>
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/mentorship" 
          element={
            <ProtectedRoute>
              <AppLayout>
                <ChatInterface />
              </AppLayout>
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/interview" 
          element={
            <ProtectedRoute>
              <AppLayout>
                <MockInterview />
              </AppLayout>
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/resume" 
          element={
            <ProtectedRoute>
              <AppLayout>
                <ResumeAnalyzer />
              </AppLayout>
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/analytics" 
          element={
            <ProtectedRoute>
              <AppLayout>
                <AdminAnalytics />
              </AppLayout>
            </ProtectedRoute>
          } 
        />

        {/* Catch-all redirect */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
};

export default App;
