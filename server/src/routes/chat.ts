import { Router, Request, Response } from 'express';
import { generateGeminiContent, cleanAndParseJSON } from '../utils/gemini';
import { getActiveResumeForUser } from '../utils/storage';

const router = Router();

router.post('/message', async (req: Request, res: Response) => {
  const { text, history } = req.body;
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

  try {
    const historyText = Array.isArray(history)
      ? history
          .map((msg: any) => `${msg.sender === 'YOU' ? 'Candidate' : 'Mentor (AURA)'}: ${msg.text}`)
          .join('\n')
      : '';

    const activeResumeContext = await getActiveResumeForUser(tenantId, userId);
    if (!activeResumeContext.trim()) {
      return res.json({
        sender: 'AURA',
        time: now,
        text: 'Please upload your resume in the Resume Analyzer tab first to start placement prep!',
        docs: []
      });
    }
    const promptContext = `Candidate Resume Context (RAG):\n${activeResumeContext}\n\n`;

    const systemInstruction = `You are "Aura", the elite AI technical placement mentor for software engineers preparing for top-tier tech companies (like Google, Meta, Amazon).
Your personality is highly encouraging, extremely knowledgeable, and technically precise.
You have access to the candidate's parsed resume context if provided (RAG). Use this context to answer queries about their experience, projects, skills, or target roles. If they ask questions outside their resume context, act as their placement mentor.
Your task is to analyze the candidate's message in the context of their study progress, answer their questions, explain algorithms/system design trade-offs, and challenge them to think deeper.
You must return a JSON response containing three fields:
1. "text": Your conversational response. Keep it structured (using markdown) and concise. Do NOT include large code blocks in the text field; put code snippets in the "code" field.
2. "code": Optional. A clean, syntax-highlighted code snippet (without markdown backticks) related to the topic if requested or helpful.
3. "docs": Optional. An array of strings representing names of recommended reference documents or guide files that the user has actually uploaded (do NOT suggest demo or non-existent documents).

Return JSON in this format:
{
  "text": "<conversational text response>",
  "code": "<optional code string or null>",
  "docs": ["<doc1>", "<doc2>"]
}`;

    const prompt = `${promptContext}Conversation History:\n${historyText}\n\nCandidate's Latest Message: ${text}`;
    
    const responseText = await generateGeminiContent(prompt, true, systemInstruction);
    
    if (responseText) {
      const result = cleanAndParseJSON(responseText);
      return res.json({
        sender: 'AURA',
        time: now,
        text: result.text || 'I apologize, I could not generate a proper response. Please try again.',
        code: result.code || undefined,
        docs: result.docs || []
      });
    }
  } catch (err) {
    console.error('[Aura Backend] Gemini chat integration failed:', err);
  }

  // Return error response if Gemini fails
  return res.status(500).json({
    error: 'Unable to process your request. Please ensure the backend server is properly configured.',
    sender: 'AURA',
    time: now,
    text: 'I encountered an issue processing your request. Please try again or ensure your resume is uploaded.'
  });
});

export default router;
