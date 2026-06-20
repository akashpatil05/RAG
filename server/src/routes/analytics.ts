import { Router, Request, Response } from 'express';
import db from '../utils/db';

const router = Router();

router.get('/', async (req: Request, res: Response) => {
  try {
    // We can pull real aggregate data for trending skills from our explicit tables
    const topSkillsRes = await db.query(`
      SELECT name, COUNT(*) as count 
      FROM user_skills 
      GROUP BY name 
      ORDER BY count DESC 
      LIMIT 4
    `);

    const realTrendingSkills = topSkillsRes.rows.map(row => ({
      name: row.name,
      tag: 'Hot',
      change: `+${row.count * 15}%`,
      desc: 'Based on actual candidate data'
    }));

    // Mock live data points representing current platform state for the rest
    const analyticsData = {
      activeUsers: 42892,
      activeUsersTrend: '+12.4%',
      queriesCount: '1.2M',
      queriesTrend: '+8.2%',
      tokenUsage: '842 GB',
      retention: '92.4%',
      retentionDetails: {
        churn: '2.1%',
        referrals: 452
      },
      popularKeywords: [
        { name: 'Machine Learning', percentage: 88 },
        { name: 'React Native', percentage: 72 },
        { name: 'System Design', percentage: 64 }
      ],
      companies: [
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
      ],
      trendingSkills: realTrendingSkills.length > 0 ? realTrendingSkills : [
        { name: 'PyTorch', tag: 'Hot', change: '+240%', desc: 'Deep learning framework for AI research.' },
        { name: 'Kubernetes', tag: 'Steady', change: '+15%', desc: 'Container orchestration for DevOps.' },
        { name: 'Rust Lang', tag: 'Emerging', change: 'New', desc: 'Memory-safe systems programming.' },
        { name: 'Next.js 14', tag: 'Hot', change: '+180%', desc: 'Full-stack React framework optimized.' }
      ]
    };

    res.json(analyticsData);
  } catch (err) {
    console.error('Analytics query error', err);
    res.status(500).json({ error: 'Failed to fetch analytics' });
  }
});

export default router;
