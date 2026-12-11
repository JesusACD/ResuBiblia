import { bibleBooksById } from '../data/books';
import { ParsedReference, parseBibleReference } from './parseReference';

function stripAccents(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

const SINGLE_NUMBER_WORDS: Record<string, number> = {
  // Spanish
  cero: 0,
  uno: 1,
  un: 1,
  una: 1,
  dos: 2,
  tres: 3,
  cuatro: 4,
  cinco: 5,
  seis: 6,
  siete: 7,
  ocho: 8,
  nueve: 9,
  diez: 10,
  once: 11,
  doce: 12,
  trece: 13,
  catorce: 14,
  quince: 15,
  dieciseis: 16,
  diecisiete: 17,
  dieciocho: 18,
  diecinueve: 19,
  veinte: 20,
  veintiuno: 21,
  veintiun: 21,
  veintidos: 22,
  veintitres: 23,
  veinticuatro: 24,
  veinticinco: 25,
  veintiseis: 26,
  veintisiete: 27,
  veintiocho: 28,
  veintinueve: 29,
  treinta: 30,
  cuarenta: 40,
  cincuenta: 50,
  sesenta: 60,
  setenta: 70,
  ochenta: 80,
  noventa: 90,
  cien: 100,
  ciento: 100,
  // English
  zero: 0,
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  eleven: 11,
  twelve: 12,
  thirteen: 13,
  fourteen: 14,
  fifteen: 15,
  sixteen: 16,
  seventeen: 17,
  eighteen: 18,
  nineteen: 19,
  twenty: 20,
  thirty: 30,
  forty: 40,
  fifty: 50,
  sixty: 60,
  seventy: 70,
  eighty: 80,
  ninety: 90,
  hundred: 100,
  // Portuguese
  um: 1,
  uma: 1,
  dois: 2,
  duas: 2,
  quatro: 4,
  sete: 7,
  oito: 8,
  nove: 9,
  dez: 10,
  onze: 11,
  doze: 12,
  treze: 13,
  quatorze: 14,
  catorze: 14,
  quinze: 15,
  dezesseis: 16,
  dezessete: 17,
  dezoito: 18,
  dezenove: 19,
  vinte: 20,
  trinta: 30,
  quarenta: 40,
  cinquenta: 50,
  sessenta: 60,
  oitenta: 80,
  cem: 100,
  cento: 100,
};

const TENS_WORDS = new Set([
  'treinta',
  'cuarenta',
  'cincuenta',
  'sesenta',
  'setenta',
  'ochenta',
  'noventa',
  'twenty',
  'thirty',
  'forty',
  'fifty',
  'sixty',
  'seventy',
  'eighty',
  'ninety',
  'vinte',
  'trinta',
  'quarenta',
  'cinquenta',
  'sessenta',
  'setenta',
  'oitenta',
  'noventa',
]);

const HUNDRED_WORDS = new Set(['cien', 'ciento', 'hundred', 'cem', 'cento']);
const CONJUNCTION_WORDS = new Set(['y', 'e', 'and']);

function convertSpokenNumbersToDigits(text: string): string {
  const tokens = text.split(/\s+/).filter(Boolean);
  const out: string[] = [];

  let i = 0;
  while (i < tokens.length) {
    const raw = tokens[i];
    const norm = stripAccents(raw);

    // Handle "one hundred [and] <n>" or "ciento <n>"
    if (
      (norm === 'one' || norm === 'a') &&
      i + 1 < tokens.length &&
      stripAccents(tokens[i + 1]) === 'hundred'
    ) {
      let total = 100;
      i += 2;
      if (i < tokens.length && CONJUNCTION_WORDS.has(stripAccents(tokens[i]))) {
        i += 1;
      }
      if (i < tokens.length) {
        const nextNorm = stripAccents(tokens[i]);
        const nextVal = SINGLE_NUMBER_WORDS[nextNorm];
        if (nextVal !== undefined && nextVal < 100) {
          total += nextVal;
          i += 1;
          if (
            TENS_WORDS.has(nextNorm) &&
            i < tokens.length &&
            SINGLE_NUMBER_WORDS[stripAccents(tokens[i])] !== undefined &&
            SINGLE_NUMBER_WORDS[stripAccents(tokens[i])] < 10
          ) {
            total += SINGLE_NUMBER_WORDS[stripAccents(tokens[i])];
            i += 1;
          }
        }
      }
      out.push(String(total));
      continue;
    }

    if (HUNDRED_WORDS.has(norm) && norm !== 'hundred') {
      let total = 100;
      i += 1;
      if (i < tokens.length && CONJUNCTION_WORDS.has(stripAccents(tokens[i]))) {
        i += 1;
      }
      if (i < tokens.length) {
        const nextNorm = stripAccents(tokens[i]);
        const nextVal = SINGLE_NUMBER_WORDS[nextNorm];
        if (nextVal !== undefined && nextVal < 100) {
          total += nextVal;
          i += 1;
          if (
            TENS_WORDS.has(nextNorm) &&
            i < tokens.length &&
            CONJUNCTION_WORDS.has(stripAccents(tokens[i])) &&
            i + 1 < tokens.length
          ) {
            const unitVal = SINGLE_NUMBER_WORDS[stripAccents(tokens[i + 1])];
            if (unitVal !== undefined && unitVal < 10) {
              total += unitVal;
              i += 2;
            }
          }
        }
      }
      out.push(String(total));
      continue;
    }

    // Handle "<tens> [y/e] <unit>" (e.g. "treinta y uno", "twenty three", "vinte e tres")
    if (TENS_WORDS.has(norm)) {
      const tensVal = SINGLE_NUMBER_WORDS[norm];
      let nextIdx = i + 1;
      let consumedConjunction = false;
      if (nextIdx < tokens.length && CONJUNCTION_WORDS.has(stripAccents(tokens[nextIdx]))) {
        nextIdx += 1;
        consumedConjunction = true;
      }
      if (nextIdx < tokens.length) {
        const unitVal = SINGLE_NUMBER_WORDS[stripAccents(tokens[nextIdx])];
        if (unitVal !== undefined && unitVal >= 1 && unitVal <= 9) {
          out.push(String(tensVal + unitVal));
          i = nextIdx + 1;
          continue;
        }
      }
      if (!consumedConjunction) {
        out.push(String(tensVal));
        i += 1;
        continue;
      }
    }

    // Keep "un"/"una"/"a" untouched if it's an article before a non-number word (e.g. "un pasaje")
    if (
      (norm === 'un' || norm === 'una' || norm === 'um' || norm === 'uma') &&
      i === 0
    ) {
      out.push(raw);
      i += 1;
      continue;
    }

    if (SINGLE_NUMBER_WORDS[norm] !== undefined) {
      out.push(String(SINGLE_NUMBER_WORDS[norm]));
      i += 1;
      continue;
    }

    out.push(raw);
    i += 1;
  }

  return out.join(' ');
}

/**
 * Strips common conversational voice command prefixes like "buscar", "léeme", "open", etc.
 */
export function cleanSpokenCommandPrefix(transcript: string): string {
  return transcript
    .trim()
    .replace(/[¿?¡!]+/g, '')
    .replace(/^[.,;:]+|[.,;:]+$/g, '')
    .replace(
      /^(?:por favor\s+)?(?:busca(?:r|me)?|lee(?:r|me)?|l[eé]eme|abre|abrir|ir a|mu[eé]strame|quiero leer|quiero ver|ver|search(?: for)?|find|read(?: me)?|open|go to|show me|procurar?|ler|abrir)\s+/i,
      ''
    )
    .replace(/^(?:el libro de|libro de|the book of|o livro de)\s+/i, '')
    .trim();
}

/**
 * Parses natural spoken Bible references such as:
 * - "Juan capítulo tres versículo dieciséis"
 * - "Salmos 23 del 1 al 4"
 * - "Primera de Corintios 13 versículo 4 al 7"
 * - "John chapter 3 verse 16 to 18"
 * - "Salmo 23" (defaults to verse 1 when only chapter is spoken)
 */
export function parseSpokenBibleReference(transcript: string): ParsedReference | null {
  const direct = parseBibleReference(transcript);
  if (direct) return direct;

  let cleaned = cleanSpokenCommandPrefix(transcript);
  if (!cleaned) return null;

  // Normalize spoken book ordinals at the start ("Primera de Corintios" -> "1 Corintios")
  cleaned = cleaned
    .replace(/^(?:primera|primero|primer|1ra|1a|first|1st|primeira|primeiro)\s+(?:de\s+|carta\s+(?:de\s+|a\s+)?)?/i, '1 ')
    .replace(/^(?:segunda|segundo|2da|2a|second|2nd)\s+(?:de\s+|carta\s+(?:de\s+|a\s+)?)?/i, '2 ')
    .replace(/^(?:tercera|tercero|tercer|3ra|3a|third|3rd|terceira|terceiro)\s+(?:de\s+|carta\s+(?:de\s+|a\s+)?)?/i, '3 ');

  // Convert number words to digits ("tres dieciséis" -> "3 16")
  cleaned = convertSpokenNumbersToDigits(cleaned);

  // Normalize spoken chapter/verse/range connectors
  cleaned = cleaned
    .replace(/\b(?:cap[ií]tulo|cap\.?|chapter)\b/gi, ' ')
    .replace(/\b(?:vers[ií]culos?|versos?|verses?)\b/gi, ':')
    .replace(/\b(?:del|from|do)\s+(?=\d)/gi, ':')
    .replace(/(\d+)\s*(?:al|hasta(?:\s+el)?|a|to|through|thru|ao|at[eé])\s*(\d+)/gi, '$1-$2')
    .replace(/\s*:\s*/g, ':')
    .replace(/\s*-\s*/g, '-')
    .replace(/(\d+):(\d+)/g, '$1:$2')
    .replace(/\s+/g, ' ')
    .trim();

  // Fix cases like "Juan :3:16" or "Salmos 23 :1-4"
  cleaned = cleaned.replace(/\s+:/g, ':').replace(/^([^0-9]+?):(\d)/, '$1 $2');

  const parsed = parseBibleReference(cleaned);
  if (parsed) return parsed;

  // Fallback: user spoke ONLY book + chapter (e.g. "Salmo 23" or "Mateo capítulo 5")
  const chapterOnly = cleaned.match(/^(.+?)\s+(\d+)$/);
  if (chapterOnly) {
    const candidate = parseBibleReference(`${chapterOnly[1]} ${chapterOnly[2]}:1`);
    if (candidate && bibleBooksById[candidate.bookId]) {
      return candidate;
    }
  }

  return null;
}
