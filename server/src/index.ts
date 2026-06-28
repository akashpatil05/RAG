import express from 'express';
import cors from 'cors';
import analyticsRouter from './routes/analytics';
import resumeRouter from './routes/resume';
import chatRouter from './routes/chat';
import interviewRouter from './routes/interview';
import authRouter from './routes/auth';

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors({
  origin: 'http://localhost:5173', // Allow frontend Vite dev server
  credentials: true
}));
app.use(express.json());

// Routes
app.use('/api/analytics', analyticsRouter);
app.use('/api/resume', resumeRouter);
app.use('/api/chat', chatRouter);
app.use('/api/interview', interviewRouter);
app.use('/api/auth', authRouter);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Start server
app.listen(PORT, () => {
  console.log(`[Aura Backend] Server running on http://localhost:${PORT}`);
  console.log('Backend is now running');
});
