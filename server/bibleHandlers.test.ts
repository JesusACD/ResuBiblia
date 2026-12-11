import { describe, expect, it, vi } from 'vitest';
import {
  DEFAULT_GROQ_MODEL,
  extractHelloAoVerseText,
  fetchAnalysisFromGroq,
  fetchChapterFromApi,
  fetchVerseFromApi,
  parseVerseAnalysisJson,
} from './bibleHandlers';

describe('extractHelloAoVerseText', () => {
  it('joins plain strings and poem/text objects while ignoring footnotes', () => {
    const content = [
      { text: 'The LORD is my shepherd;', poem: 1 },
      { noteId: 50 },
      { text: 'I shall not want.', poem: 2 },
    ];
    expect(extractHelloAoVerseText(content)).toBe(
      'The LORD is my shepherd; I shall not want.'
    );
  });

  it('normalizes whitespace and punctuation spacing', () => {
    expect(
      extractHelloAoVerseText(['En el principio', { lineBreak: true }, 'creó Dios los cielos .'])
    ).toBe('En el principio creó Dios los cielos.');
  });
});

describe('parseVerseAnalysisJson', () => {
  it('parses standard structured JSON response', () => {
    const raw = JSON.stringify({
      summary: 'Resumen breve.',
      explanation: {
        historical: 'Contexto histórico.',
        cultural: 'Contexto cultural.',
        practical: 'Aplicación práctica.',
      },
    });

    expect(parseVerseAnalysisJson(raw)).toEqual({
      summary: 'Resumen breve.',
      explanation: {
        historical: 'Contexto histórico.',
        cultural: 'Contexto cultural.',
        practical: 'Aplicación práctica.',
      },
    });
  });

  it('handles fenced JSON and flat fallback shapes', () => {
    const raw = [
      '```json',
      JSON.stringify({
        summary: 'Summary',
        historical: 'Historical',
        cultural: 'Cultural',
        practical: 'Practical',
      }),
      '```',
    ].join('\n');

    expect(parseVerseAnalysisJson(raw)).toEqual({
      summary: 'Summary',
      explanation: {
        historical: 'Historical',
        cultural: 'Cultural',
        practical: 'Practical',
      },
    });
  });

  it('parses and validates eraCard with speaker, audience, era, location, and relatedPassages', () => {
    const raw = JSON.stringify({
      summary: 'Dios envió a su Hijo por amor.',
      explanation: {
        historical: 'Encuentro nocturno con Nicodemo.',
        cultural: 'Conversación rabínica en Jerusalén.',
        practical: 'Confiar en el amor de Dios hoy.',
      },
      eraCard: {
        speaker: 'Jesús de Nazaret',
        audience: 'Nicodemo, maestro fariseo',
        era: 'Siglo I d. C. (hacia el año 30)',
        location: 'Jerusalén, Judea',
        relatedPassages: [
          {
            bookId: 'JHN',
            chapter: 3,
            verse: 16,
            reason: 'Self-reference should be filtered out',
          },
          {
            bookId: 'NUM',
            chapter: 21,
            verse: 8,
            endVerse: 9,
            reason: 'La serpiente levantada en el desierto que Jesús acaba de citar.',
          },
          {
            bookId: 'Romanos',
            chapter: 5,
            verse: 8,
            reason: 'Confirma cómo Dios demostró su amor por nosotros.',
          },
          {
            bookId: 'JUD',
            chapter: 99,
            verse: 1,
            reason: 'Invalid chapter beyond book limit should be skipped.',
          },
          {
            bookId: '1JN',
            chapter: 4,
            verse: 9,
            reason: 'Explica el mismo envío del Hijo único para darnos vida.',
          },
        ],
      },
    });

    const parsed = parseVerseAnalysisJson(raw, {
      bookId: 'JHN',
      chapter: 3,
      verse: 16,
    });

    expect(parsed.eraCard).toEqual({
      speaker: 'Jesús de Nazaret',
      audience: 'Nicodemo, maestro fariseo',
      era: 'Siglo I d. C. (hacia el año 30)',
      location: 'Jerusalén, Judea',
      relatedPassages: [
        {
          bookId: 'NUM',
          chapter: 21,
          verse: 8,
          endVerse: 9,
          reason: 'La serpiente levantada en el desierto que Jesús acaba de citar.',
        },
        {
          bookId: 'ROM',
          chapter: 5,
          verse: 8,
          reason: 'Confirma cómo Dios demostró su amor por nosotros.',
        },
        {
          bookId: '1JN',
          chapter: 4,
          verse: 9,
          reason: 'Explica el mismo envío del Hijo único para darnos vida.',
        },
      ],
    });
  });

  it('throws when required fields are missing or invalid JSON', () => {
    expect(() => parseVerseAnalysisJson('not json')).toThrow();
    expect(() =>
      parseVerseAnalysisJson(JSON.stringify({ summary: 'Only summary' }))
    ).toThrow();
  });
});

describe('fetchVerseFromApi (HelloAO)', () => {
  it('rejects chapters beyond the book limit without calling upstream', async () => {
    const fetchMock = vi.fn();
    const result = await fetchVerseFromApi({
      bookId: 'JUD',
      chapter: 5,
      verse: 1,
      language: 'es',
      fetchFn: fetchMock as unknown as typeof fetch,
    });

    expect(result.status).toBe(400);
    expect(result.code).toBe('BAD_REQUEST');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('rejects unsupported translation IDs for the given language', async () => {
    const fetchMock = vi.fn();
    const result = await fetchVerseFromApi({
      bookId: 'JHN',
      chapter: 3,
      verse: 16,
      language: 'es',
      translationId: 'BSB',
      fetchFn: fetchMock as unknown as typeof fetch,
    });

    expect(result.status).toBe(400);
    expect(result.code).toBe('BAD_REQUEST');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('fetches chapter from HelloAO without API key and returns requested verse and totalVerses', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          chapter: {
            number: 3,
            content: [
              { type: 'heading', content: ['Jesus Teaches Nicodemus'] },
              { type: 'verse', number: 15, content: ['Versículo 15.'] },
              {
                type: 'verse',
                number: 16,
                content: ['Porque Deus amou o mundo de tal maneira...'],
              },
              { type: 'verse', number: 17, content: ['Versículo 17.'] },
            ],
          },
        }),
        { status: 200 }
      )
    );

    const result = await fetchVerseFromApi({
      bookId: 'jhn',
      chapter: 3,
      verse: 16,
      language: 'pt',
      translationId: 'por_blj',
      fetchFn: fetchMock as unknown as typeof fetch,
    });

    expect(result.status).toBe(200);
    expect(result.data).toEqual({
      bookId: 'JHN',
      book: 'João',
      chapter: 3,
      verse: 16,
      endVerse: undefined,
      totalVerses: 17,
      text: 'Porque Deus amou o mundo de tal maneira...',
      verses: [{ number: 16, text: 'Porque Deus amou o mundo de tal maneira...' }],
      language: 'pt',
      translationId: 'por_blj',
      translationName: 'Bíblia Livre',
    });

    const [calledUrl] = fetchMock.mock.calls[0] as [string];
    expect(calledUrl).toBe('https://bible.helloao.org/api/por_blj/JHN/3.json');
  });

  it('returns 404 NOT_FOUND when verse number does not exist in chapter', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          chapter: {
            number: 3,
            content: [{ type: 'verse', number: 1, content: ['Verse 1.'] }],
          },
        }),
        { status: 200 }
      )
    );

    const result = await fetchVerseFromApi({
      bookId: 'JHN',
      chapter: 3,
      verse: 99,
      language: 'en',
      fetchFn: fetchMock as unknown as typeof fetch,
    });

    expect(result.status).toBe(404);
    expect(result.code).toBe('NOT_FOUND');
  });

  it('supports fetching a verse range and rejects ranges over 20 verses', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          chapter: {
            number: 3,
            content: [
              { type: 'verse', number: 16, content: ['Verso 16.'] },
              { type: 'verse', number: 17, content: ['Verso 17.'] },
              { type: 'verse', number: 18, content: ['Verso 18.'] },
            ],
          },
        }),
        { status: 200 }
      )
    );

    const rangeResult = await fetchVerseFromApi({
      bookId: 'JHN',
      chapter: 3,
      verse: 16,
      endVerse: 18,
      language: 'es',
      fetchFn: fetchMock as unknown as typeof fetch,
    });

    expect(rangeResult.status).toBe(200);
    expect(rangeResult.data?.endVerse).toBe(18);
    expect(rangeResult.data?.verses).toHaveLength(3);
    expect(rangeResult.data?.text).toBe('Verso 16. Verso 17. Verso 18.');

    const oversized = await fetchVerseFromApi({
      bookId: 'PSA',
      chapter: 119,
      verse: 1,
      endVerse: 25,
      language: 'es',
      fetchFn: fetchMock as unknown as typeof fetch,
    });

    expect(oversized.status).toBe(400);
    expect(oversized.code).toBe('BAD_REQUEST');
  });

  it('fetches full ordered chapter via fetchChapterFromApi', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          chapter: {
            number: 23,
            content: [
              { type: 'verse', number: 2, content: ['En lugares de delicados pastos.'] },
              { type: 'verse', number: 1, content: ['Jehová es mi pastor.'] },
            ],
          },
        }),
        { status: 200 }
      )
    );

    const result = await fetchChapterFromApi({
      bookId: 'PSA',
      chapter: 23,
      language: 'es',
      fetchFn: fetchMock as unknown as typeof fetch,
    });

    expect(result.status).toBe(200);
    expect(result.data?.totalVerses).toBe(2);
    expect(result.data?.verses.map((v) => v.number)).toEqual([1, 2]);
  });
});

describe('fetchAnalysisFromGroq', () => {
  it('calls Groq with JSON mode and active default model', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          choices: [
            {
              message: {
                content: JSON.stringify({
                  summary: 'Resumen.',
                  explanation: {
                    historical: 'Histórico.',
                    cultural: 'Cultural.',
                    practical: 'Práctico.',
                  },
                }),
              },
            },
          ],
        }),
        { status: 200 }
      )
    );

    const result = await fetchAnalysisFromGroq({
      bookId: 'JHN',
      book: 'Juan',
      chapter: 3,
      verse: 16,
      text: 'Porque de tal manera amó Dios al mundo...',
      language: 'es',
      apiKey: 'test-groq-key',
      fetchFn: fetchMock as unknown as typeof fetch,
    });

    expect(result.status).toBe(200);
    expect(result.data?.summary).toBe('Resumen.');

    const [, options] = fetchMock.mock.calls[0] as [string, RequestInit];
    const parsedBody = JSON.parse(String(options.body)) as {
      model: string;
      response_format: { type: string };
    };
    expect(parsedBody.model).toBe(DEFAULT_GROQ_MODEL);
    expect(parsedBody.response_format).toEqual({ type: 'json_object' });
  });

  it('uses plain everyday prompt for simple mode and rejects invalid modes', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          choices: [
            {
              message: {
                content: JSON.stringify({
                  summary: 'Dios te ama mucho.',
                  explanation: {
                    historical: 'Jesús hablaba de noche con un líder.',
                    cultural: 'En esa época la gente esperaba un salvador.',
                    practical: 'Confía en Dios cada día.',
                  },
                }),
              },
            },
          ],
        }),
        { status: 200 }
      )
    );

    const result = await fetchAnalysisFromGroq({
      bookId: 'JHN',
      book: 'Juan',
      chapter: 3,
      verse: 16,
      text: 'Porque de tal manera amó Dios al mundo...',
      language: 'es',
      mode: 'simple',
      apiKey: 'test-groq-key',
      fetchFn: fetchMock as unknown as typeof fetch,
    });

    expect(result.status).toBe(200);
    const [, options] = fetchMock.mock.calls[0] as [string, RequestInit];
    const parsedBody = JSON.parse(String(options.body)) as {
      messages: Array<{ role: string; content: string }>;
    };
    expect(parsedBody.messages[0].content).toContain('everyday words');
    expect(parsedBody.messages[0].content).toContain('Avoid academic, theological, or technical terms');

    const badMode = await fetchAnalysisFromGroq({
      bookId: 'JHN',
      book: 'Juan',
      chapter: 3,
      verse: 16,
      text: 'Test',
      language: 'es',
      mode: 'invalid' as 'simple',
      apiKey: 'test-groq-key',
      fetchFn: fetchMock as unknown as typeof fetch,
    });

    expect(badMode.status).toBe(400);
    expect(badMode.code).toBe('BAD_REQUEST');
  });

  it('maps 401/403 from Groq to CONFIG_ERROR', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response('', { status: 401 }));

    const result = await fetchAnalysisFromGroq({
      bookId: 'GEN',
      book: 'Génesis',
      chapter: 1,
      verse: 1,
      text: 'En el principio...',
      language: 'es',
      apiKey: 'bad-key',
      fetchFn: fetchMock as unknown as typeof fetch,
    });

    expect(result.status).toBe(503);
    expect(result.code).toBe('CONFIG_ERROR');
  });
});
