import type { IncomingMessage, ServerResponse } from 'node:http';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import {
  fetchAnalysisFromGroq,
  fetchChapterFromApi,
  fetchVerseFromApi,
  isValidAnalysisMode,
  isValidLanguage,
} from './server/bibleHandlers';
import { synthesizeSpeech } from './server/ttsHandler';
import { transcribeAudio } from './server/transcribeHandler';
import { generateVerseScene, isValidSceneScope } from './server/visualizeHandler';
import { isValidSceneStyle } from './src/data/sceneStyles';

function readRequestBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on('data', (chunk: Buffer) => chunks.push(chunk));
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function sendJson(res: ServerResponse, status: number, body: unknown) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(body));
}

function apiDevMiddleware(env: Record<string, string>): Plugin {
  const register = (middlewares: {
    use: (
      handler: (
        req: IncomingMessage,
        res: ServerResponse,
        next: () => void
      ) => void
    ) => void;
  }) => {
    middlewares.use(async (req, res, next) => {
      if (!req.url) return next();

      const parsedUrl = new URL(req.url, 'http://localhost');

      if (parsedUrl.pathname === '/api/verse') {
        if (req.method !== 'GET') {
          sendJson(res, 405, { error: 'Method not allowed' });
          return;
        }

        const languageParam = parsedUrl.searchParams.get('language') ?? 'es';
        if (!isValidLanguage(languageParam)) {
          sendJson(res, 400, { error: 'Unsupported language', code: 'BAD_REQUEST' });
          return;
        }

        const endVerseParam = parsedUrl.searchParams.get('endVerse');
        const result = await fetchVerseFromApi({
          bookId: parsedUrl.searchParams.get('bookId') ?? '',
          chapter: Number(parsedUrl.searchParams.get('chapter')),
          verse: Number(parsedUrl.searchParams.get('verse')),
          endVerse: endVerseParam ? Number(endVerseParam) : undefined,
          language: languageParam,
          translationId: parsedUrl.searchParams.get('translationId') ?? undefined,
        });

        sendJson(
          res,
          result.status,
          result.status === 200
            ? result.data
            : { error: result.error, code: result.code }
        );
        return;
      }

      if (parsedUrl.pathname === '/api/chapter') {
        if (req.method !== 'GET') {
          sendJson(res, 405, { error: 'Method not allowed' });
          return;
        }

        const languageParam = parsedUrl.searchParams.get('language') ?? 'es';
        if (!isValidLanguage(languageParam)) {
          sendJson(res, 400, { error: 'Unsupported language', code: 'BAD_REQUEST' });
          return;
        }

        const result = await fetchChapterFromApi({
          bookId: parsedUrl.searchParams.get('bookId') ?? '',
          chapter: Number(parsedUrl.searchParams.get('chapter')),
          language: languageParam,
          translationId: parsedUrl.searchParams.get('translationId') ?? undefined,
        });

        sendJson(
          res,
          result.status,
          result.status === 200
            ? result.data
            : { error: result.error, code: result.code }
        );
        return;
      }

      if (parsedUrl.pathname === '/api/tts') {
        if (req.method !== 'POST') {
          sendJson(res, 405, { error: 'Method not allowed' });
          return;
        }

        let body: Record<string, unknown>;
        try {
          const raw = await readRequestBody(req);
          body = JSON.parse(raw) as Record<string, unknown>;
        } catch {
          sendJson(res, 400, { error: 'Invalid JSON body' });
          return;
        }

        if (!isValidLanguage(body.language)) {
          sendJson(res, 400, { error: 'Unsupported language' });
          return;
        }

        const result = await synthesizeSpeech({
          text: String(body.text ?? ''),
          language: body.language,
          voiceId: typeof body.voiceId === 'string' ? body.voiceId : undefined,
        });

        if (result.status === 200 && result.audio) {
          res.statusCode = 200;
          res.setHeader('Content-Type', result.contentType ?? 'audio/mpeg');
          res.setHeader('Cache-Control', 'public, max-age=86400');
          res.end(result.audio);
          return;
        }

        sendJson(res, result.status, { error: result.error });
        return;
      }

      if (parsedUrl.pathname === '/api/transcribe') {
        if (req.method !== 'POST') {
          sendJson(res, 405, { error: 'Method not allowed' });
          return;
        }

        let body: Record<string, unknown>;
        try {
          const raw = await readRequestBody(req);
          body = JSON.parse(raw) as Record<string, unknown>;
        } catch {
          sendJson(res, 400, { error: 'Invalid JSON body', code: 'BAD_REQUEST' });
          return;
        }

        if (!isValidLanguage(body.language)) {
          sendJson(res, 400, { error: 'Unsupported language', code: 'BAD_REQUEST' });
          return;
        }

        const result = await transcribeAudio({
          audioBase64: String(body.audioBase64 ?? ''),
          mimeType: typeof body.mimeType === 'string' ? body.mimeType : undefined,
          language: body.language,
          apiKey: env.GROQ_API_KEY || env.VITE_GROQ_API_KEY,
        });

        sendJson(
          res,
          result.status,
          result.status === 200
            ? result.data
            : { error: result.error, code: result.code }
        );
        return;
      }

      if (parsedUrl.pathname === '/api/visualize') {
        if (req.method !== 'POST') {
          sendJson(res, 405, { error: 'Method not allowed' });
          return;
        }

        let body: Record<string, unknown>;
        try {
          const raw = await readRequestBody(req);
          body = JSON.parse(raw) as Record<string, unknown>;
        } catch {
          sendJson(res, 400, { error: 'Invalid JSON body', code: 'BAD_REQUEST' });
          return;
        }

        if (!isValidLanguage(body.language)) {
          sendJson(res, 400, { error: 'Unsupported language', code: 'BAD_REQUEST' });
          return;
        }

        const rawStyle = body.style === undefined ? 'painting' : body.style;
        if (!isValidSceneStyle(rawStyle)) {
          sendJson(res, 400, { error: 'Unsupported art style', code: 'BAD_REQUEST' });
          return;
        }

        const rawScope = body.scope === undefined ? 'chapter' : body.scope;
        if (!isValidSceneScope(rawScope)) {
          sendJson(res, 400, { error: 'Unsupported scene scope', code: 'BAD_REQUEST' });
          return;
        }

        const result = await generateVerseScene({
          bookId: String(body.bookId ?? ''),
          book: typeof body.book === 'string' ? body.book : undefined,
          chapter: Number(body.chapter),
          verse:
            body.verse !== undefined && body.verse !== null
              ? Number(body.verse)
              : undefined,
          endVerse:
            body.endVerse !== undefined && body.endVerse !== null
              ? Number(body.endVerse)
              : undefined,
          text: String(body.text ?? ''),
          language: body.language,
          style: rawStyle,
          scope: rawScope,
          groqApiKey: env.GROQ_API_KEY || env.VITE_GROQ_API_KEY,
          groqModel: env.GROQ_MODEL,
          cloudflareAccountId: env.CLOUDFLARE_ACCOUNT_ID,
          cloudflareApiToken: env.CLOUDFLARE_API_TOKEN,
          pollinationsApiKey: env.POLLINATIONS_API_KEY,
        });

        sendJson(
          res,
          result.status,
          result.status === 200
            ? result.data
            : { error: result.error, code: result.code }
        );
        return;
      }

      if (parsedUrl.pathname === '/api/analyze') {
        if (req.method !== 'POST') {
          sendJson(res, 405, { error: 'Method not allowed' });
          return;
        }

        let body: Record<string, unknown>;
        try {
          const raw = await readRequestBody(req);
          body = JSON.parse(raw) as Record<string, unknown>;
        } catch {
          sendJson(res, 400, { error: 'Invalid JSON body', code: 'BAD_REQUEST' });
          return;
        }

        if (!isValidLanguage(body.language)) {
          sendJson(res, 400, { error: 'Unsupported language', code: 'BAD_REQUEST' });
          return;
        }

        const rawMode = body.mode;
        const mode = rawMode === undefined ? 'simple' : rawMode;
        if (!isValidAnalysisMode(mode)) {
          sendJson(res, 400, { error: 'Unsupported analysis mode', code: 'BAD_REQUEST' });
          return;
        }

        const result = await fetchAnalysisFromGroq({
          bookId: String(body.bookId ?? ''),
          book: typeof body.book === 'string' ? body.book : undefined,
          chapter: Number(body.chapter),
          verse: Number(body.verse),
          endVerse: body.endVerse !== undefined ? Number(body.endVerse) : undefined,
          text: String(body.text ?? ''),
          language: body.language,
          mode,
          apiKey: env.GROQ_API_KEY || env.VITE_GROQ_API_KEY,
          model: env.GROQ_MODEL,
        });

        sendJson(
          res,
          result.status,
          result.status === 200
            ? result.data
            : { error: result.error, code: result.code }
        );
        return;
      }

      next();
    });
  };

  return {
    name: 'resubiblia-api-proxy',
    configureServer(server) {
      register(server.middlewares);
    },
    configurePreviewServer(server) {
      register(server.middlewares);
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [react(), apiDevMiddleware(env)],
  };
});
