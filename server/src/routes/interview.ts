import { Router, Request, Response } from 'express';
import { generateGeminiContent, cleanAndParseJSON } from '../utils/gemini';
import { getActiveResumeForUser } from '../utils/storage';

const router = Router();

router.post('/start', async (req: Request, res: Response) => {
  const { company, role } = req.body;
  const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const targetCompany = company || 'Google';
  const targetRole = role || 'SDE 1';
  // Start with an Easy question
  const targetDiff = 'Easy';
  const auth = req.headers.authorization || '';
  let tenantId: string | null = null;
  let userId: string | null = null;
  if (auth.startsWith('Bearer token_')) {
    const parts = auth.replace('Bearer token_', '').split('_');
    if (parts.length === 2) {
      tenantId = parts[0];
      userId = parts[1];
    } else {
      userId = parts[0];
    }
  }

  let openingQuestion = `Welcome to your mock interview for ${targetCompany}. Let's start with a foundational question. Can you explain the difference between a process and a thread, and how that impacts a system's design?`;

  try {
    const activeResumeContext = await getActiveResumeForUser(tenantId, userId);
    let promptContext = '';
    if (activeResumeContext.trim()) {
      promptContext = `Candidate Resume Context (RAG):\n${activeResumeContext}\n\n`;
    }

    const systemInstruction = `You are roleplaying as a technical interviewer at ${targetCompany} conducting an ${targetDiff} interview for the position of ${targetRole}.
You have access to the candidate's parsed resume context if provided (RAG).
Your task is to introduce yourself, welcome them to the interview, and ask the FIRST technical question.
Make this first question an EASY, foundational question about one of their key skills or a basic principle for the ${targetRole} role.
Return only the interviewer's spoken words in plain text. Keep it professional, concise, and realistic. Do not give the answer away.`;

    const prompt = `${promptContext}Generate the opening welcome and the first interview question.`;
    const responseText = await generateGeminiContent(prompt, false, systemInstruction);

    if (responseText && responseText.trim()) {
      openingQuestion = responseText.trim();
    }
  } catch (err) {
    console.error('[Aura Backend] Failed to generate dynamic opening interview question:', err);
  }

  res.json({
    success: true,
    message: 'Interview simulation session started successfully.',
    session: {
      company: targetCompany,
      role: targetRole,
      difficulty: targetDiff,
      startTime: new Date().toISOString()
    },
    initialQuestion: {
      sender: 'AURA',
      time: now,
      text: openingQuestion
    }
  });
});

router.post('/message', async (req: Request, res: Response) => {
  const { text, history, company, role } = req.body;
  const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const auth = req.headers.authorization || '';
  let tenantId: string | null = null;
  let userId: string | null = null;
  if (auth.startsWith('Bearer token_')) {
    const parts = auth.replace('Bearer token_', '').split('_');
    if (parts.length === 2) {
      tenantId = parts[0];
      userId = parts[1];
    } else {
      userId = parts[0];
    }
  }

  // Calculate difficulty based on history length (number of YOU messages)
  const userMessagesCount = history ? history.filter((m: any) => m.sender === 'YOU').length : 0;
  let targetDiff = 'Easy';
  if (userMessagesCount === 0) targetDiff = 'Medium'; // This shouldn't happen usually because first message is via /start
  else if (userMessagesCount === 1) targetDiff = 'Medium';
  else targetDiff = 'Hard';

  // Default simulated responses
  const auraReply = `That is an interesting approach to the SDE role. Designing systems for ${company || 'Google'} requires handling extreme edge-cases under ${targetDiff} parameters. Can you expand on how you would configure fallback clusters and replication logic?`;
  const aiFeedback = `AI Insight: You addressed latency scaling properly, but try naming specific tools (like Envoy, Anycast, or Redis Sentinel replication topologies) to increase depth.`;
  const idealAnswerFallback = `The ideal answer involves configuring multi-region read replicas with a synchronous quorum write strategy...`;

  try {
    const activeResumeContext = await getActiveResumeForUser(tenantId, userId);
    if (!activeResumeContext.trim()) {
      return res.json({
        reply: {
          sender: 'AURA',
          time: now,
          text: 'Please upload your resume in the Resume Analyzer tab first to start interview simulation!'
        },
        feedback: {
          sender: 'FEEDBACK',
          time: now,
          text: 'AI Insight: Resume context is required to simulate custom interviews.'
        },
        idealAnswer: null
      });
    }

    let conversationStr = '';
    if (history && history.length > 0) {
      conversationStr = history.map((m: any) => `${m.sender}: ${m.text}`).join('\n');
    }

    const promptContext = `Candidate Resume Context (RAG):\n${activeResumeContext}\n\nConversation History:\n${conversationStr}\n\n`;

    const systemInstruction = `You are roleplaying as an elite technical interviewer at ${company || 'Google'} conducting an interview for the position of ${role || 'SDE 1'}.
You are currently asking a ${targetDiff} difficulty question.
You have access to the candidate's parsed resume context and the conversation history.

Your task is to analyze the candidate's latest response and output a JSON object containing three parts:
1. "reply": The interviewer's spoken follow-up. Acknowledge their answer briefly, then ask the NEXT question at a ${targetDiff} difficulty level based on their resume. DO NOT reveal the correct answer to the previous question in this reply.
2. "feedback": Real-time coaching feedback (max 2 sentences) on how they communicated. E.g. "Good structure, but missed edge cases." DO NOT reveal the full correct answer here.
3. "idealAnswer": The actual perfect, detailed technical answer to the PREVIOUS question you had asked them. This will be stored and shown to the candidate after the interview is over.

Return JSON in this format:
{
  "reply": {
    "text": "<interviewer next question>"
  },
  "feedback": {
    "text": "AI Insight: <brief communication feedback>"
  },
  "idealAnswer": "<the comprehensive correct answer to the previous question>"
}`;

    const prompt = `${promptContext}Candidate Latest Response: "${text}"`;
    const responseText = await generateGeminiContent(prompt, true, systemInstruction);

    if (responseText) {
      const result = cleanAndParseJSON(responseText);
      return res.json({
        reply: {
          sender: 'AURA',
          time: now,
          text: result.reply?.text || auraReply
        },
        feedback: {
          sender: 'FEEDBACK',
          time: now,
          text: result.feedback?.text || aiFeedback
        },
        idealAnswer: result.idealAnswer || idealAnswerFallback
      });
    }
  } catch (err) {
    console.error('[Aura Backend] Gemini interview integration failed, falling back to simulator:', err);
  }

  // Fallback response
  res.json({
    reply: {
      sender: 'AURA',
      time: now,
      text: auraReply
    },
    feedback: {
      sender: 'FEEDBACK',
      time: now,
      text: aiFeedback
    },
    idealAnswer: idealAnswerFallback
  });
});

export default router;
