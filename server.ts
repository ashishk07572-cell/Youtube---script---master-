import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  classifyGeminiError,
  generateYouTubeScript,
  refineYouTubeScript,
  testGeminiConnection,
} from './server/geminiService.ts';
import {
  getActiveApiKey,
  getApiKeyStatus,
  resetOwnerSessionKey,
  setAllowEnvFallback,
  setOwnerSessionKey,
} from './server/keyStore.ts';
import type {
  GeneratedScript,
  RefineAction,
  ScriptRequest,
} from './src/types/script.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ ok: true, status: getApiKeyStatus() });
});

app.get('/api/settings/status', (_req: Request, res: Response) => {
  res.json(getApiKeyStatus());
});

app.post('/api/settings/api-key', (req: Request, res: Response) => {
  try {
    const apiKey = typeof req.body?.apiKey === 'string' ? req.body.apiKey : '';
    const status = setOwnerSessionKey(apiKey);
    res.json({
      ok: true,
      message: 'API key saved securely on the server for this instance.',
      status,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Invalid API key.';
    res.status(400).json({ ok: false, message: msg });
  }
});

app.delete('/api/settings/api-key', (_req: Request, res: Response) => {
  const status = resetOwnerSessionKey();
  res.json({
    ok: true,
    message: status.configured
      ? 'Custom session key cleared. Server environment key remains active.'
      : 'Custom API key cleared. No active API key is currently configured.',
    status,
  });
});

app.post('/api/settings/env-mode', (req: Request, res: Response) => {
  const allow = Boolean(req.body?.allowEnvFallback);
  const status = setAllowEnvFallback(allow);
  res.json({ ok: true, status });
});

app.post('/api/settings/test-connection', async (req: Request, res: Response) => {
  try {
    const candidateKey =
      typeof req.body?.apiKey === 'string' && req.body.apiKey.trim().length > 0
        ? req.body.apiKey.trim()
        : getActiveApiKey();

    if (!candidateKey) {
      res.status(400).json({
        ok: false,
        code: 'API_KEY_MISSING',
        message:
          'No Gemini API key is configured. Paste your Gemini API key above or set GEMINI_API_KEY in your server environment.',
      });
      return;
    }

    const result = await testGeminiConnection(candidateKey);
    res.json({
      ok: true,
      model: result.model,
      latencyMs: result.latencyMs,
      message: `Connected successfully to ${result.model} (${result.latencyMs}ms).`,
    });
  } catch (err) {
    const classified = classifyGeminiError(err);
    res.status(classified.status).json({
      ok: false,
      code: classified.code,
      message: classified.message,
    });
  }
});

app.post('/api/scripts/generate', async (req: Request, res: Response) => {
  try {
    const apiKey = getActiveApiKey();
    if (!apiKey) {
      res.status(400).json({
        ok: false,
        code: 'API_KEY_MISSING',
        message:
          'Gemini API key is missing. Go to Settings to add your own Gemini API key before generating scripts.',
      });
      return;
    }

    const body = req.body as Partial<ScriptRequest> | undefined;
    if (!body || typeof body.topic !== 'string' || body.topic.trim().length < 2) {
      res.status(400).json({
        ok: false,
        code: 'INVALID_INPUT',
        message: 'Please enter a Video Topic (at least 2 characters).',
      });
      return;
    }

    const requestPayload: ScriptRequest = {
      topic: body.topic.trim(),
      format: body.format ?? 'Long-Form Video',
      category: body.category ?? 'Educational & Explainer',
      language: body.language ?? 'English',
      duration: body.duration ?? '8–12 Minutes',
      targetAudience:
        typeof body.targetAudience === 'string' && body.targetAudience.trim()
          ? body.targetAudience.trim()
          : 'YouTube creators and engaged viewers',
      videoStyle:
        typeof body.videoStyle === 'string' && body.videoStyle.trim()
          ? body.videoStyle.trim()
          : 'High-retention storytelling',
      tone: body.tone ?? 'High-Energy & Punchy',
      includeVisualNotes: body.includeVisualNotes !== false,
    };

    const script = await generateYouTubeScript(requestPayload, apiKey);
    res.json({ ok: true, script });
  } catch (err) {
    const classified = classifyGeminiError(err);
    res.status(classified.status).json({
      ok: false,
      code: classified.code,
      message: classified.message,
    });
  }
});

app.post('/api/scripts/refine', async (req: Request, res: Response) => {
  try {
    const apiKey = getActiveApiKey();
    if (!apiKey) {
      res.status(400).json({
        ok: false,
        code: 'API_KEY_MISSING',
        message:
          'Gemini API key is missing. Go to Settings to add your own Gemini API key.',
      });
      return;
    }

    const script = req.body?.script as GeneratedScript | undefined;
    const action = req.body?.action as RefineAction | undefined;

    if (!script || !script.request || !action) {
      res.status(400).json({
        ok: false,
        code: 'INVALID_INPUT',
        message: 'Missing script payload or refinement action.',
      });
      return;
    }

    const refined = await refineYouTubeScript(script, action, apiKey);
    res.json({ ok: true, script: refined });
  } catch (err) {
    const classified = classifyGeminiError(err);
    res.status(classified.status).json({
      ok: false,
      code: classified.code,
      message: classified.message,
    });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
