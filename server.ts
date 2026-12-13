import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = 3000;

function hasValidGeminiKey(): boolean {
  const key = process.env.GEMINI_API_KEY?.trim();
  return Boolean(key && key !== 'MY_GEMINI_API_KEY' && key.length > 10);
}

let cachedAi: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (!hasValidGeminiKey()) return null;
  if (!cachedAi) {
    cachedAi = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return cachedAi;
}

const MODE_INSTRUCTIONS: Record<string, string> = {
  explain: 'Explain the concept clearly using intuitive analogies and structured sections.',
  steps: 'Provide a numbered, step-by-step worked solution or derivation showing every intermediate step.',
  examples: 'Provide 2 to 3 concrete, worked educational examples with real numbers or scenarios.',
  summarize: 'Provide a concise bulleted study summary highlighting core definitions, formulas, and key takeaways.',
  revision: 'Generate 4 practice revision questions with brief answer keys hidden or clearly separated at the bottom.',
  chat: 'Answer the student question directly, encouragingly, and accurately.',
};

const LEVEL_INSTRUCTIONS: Record<string, string> = {
  beginner: 'Target audience: beginner student learning the topic for the first time. Use plain everyday language and avoid dense jargon.',
  intermediate: 'Target audience: high-school or early-undergraduate student. Include standard terminology, formulas, and clear reasoning.',
  advanced: 'Target audience: advanced university or exam-prep student. Include rigorous derivations, edge cases, and formal notation.',
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/tutor/status', (_req, res) => {
    res.json({
      geminiConnected: hasValidGeminiKey(),
      model: 'gemini-4-hydrogen',
      tierNote: hasValidGeminiKey()
        ? 'Connected to Gemini free-tier text model via server environment.'
        : 'No server GEMINI_API_KEY detected. Nova AI Tutor is running in clearly labeled Offline Demo Mode.',
    });
  });

  app.post('/api/tutor', async (req, res) => {
    const body = req.body as {
      message?: unknown;
      level?: unknown;
      mode?: unknown;
      subject?: unknown;
    };

    const rawMessage = typeof body.message === 'string' ? body.message.trim() : '';
    if (!rawMessage) {
      res.status(400).json({ error: 'Please enter a question or topic before sending.' });
      return;
    }

    if (rawMessage.length > 2000) {
      res.status(400).json({ error: 'Question is too long. Please keep it under 2,000 characters.' });
      return;
    }

    const level = typeof body.level === 'string' && LEVEL_INSTRUCTIONS[body.level] ? body.level : 'intermediate';
    const mode = typeof body.mode === 'string' && MODE_INSTRUCTIONS[body.mode] ? body.mode : 'explain';
    const subject = typeof body.subject === 'string' && body.subject.trim() ? body.subject.trim() : 'General Studies';

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        connected: false,
        error: 'Gemini API key is not configured on this server. Use Offline Demo Mode below.',
      });
      return;
    }

    try {
      const systemInstruction = [
        'You are Nova, a patient and precise academic tutor on the EDUNOVA AI learning platform.',
        `Subject context: ${subject}.`,
        LEVEL_INSTRUCTIONS[level],
        MODE_INSTRUCTIONS[mode],
        'Keep formatting clean with short paragraphs, numbered steps where helpful, and plain text math notation.',
      ].join(' ');

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: rawMessage,
        config: {
          systemInstruction,
        },
      });

      const replyText = response.text?.trim();
      if (!replyText) {
        res.status(502).json({
          connected: true,
          error: 'The AI model returned an empty response. Please try rephrasing your question.',
        });
        return;
      }

      res.json({
        connected: true,
        source: 'gemini',
        reply: replyText,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unable to reach Gemini API.';
      const status = msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED') ? 429 : 502;
      res.status(status).json({
        connected: false,
        error:
          status === 429
            ? 'Free-tier API quota reached for now. You can continue using Offline Demo Mode.'
            : `Gemini API unavailable (${msg}). You can continue using Offline Demo Mode.`,
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Application build not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`EDUNOVA AI server listening on http://localhost:${PORT}`);
  });
}

startServer();
