import { BibleLanguage } from '../types/bible';

export interface NeuralVoiceOption {
  id: string;
  label: string;
  language: BibleLanguage;
}

export const neuralVoicesByLanguage: Record<BibleLanguage, NeuralVoiceOption[]> = {
  es: [
    { id: 'es-ES-AlvaroNeural', label: 'Álvaro (España · Neural)', language: 'es' },
    { id: 'es-CO-SalomeNeural', label: 'Salomé (Colombia · Neural)', language: 'es' },
    { id: 'es-MX-DaliaNeural', label: 'Dalia (México · Neural)', language: 'es' },
  ],
  en: [
    { id: 'en-US-AriaNeural', label: 'Aria (US · Neural)', language: 'en' },
    { id: 'en-US-GuyNeural', label: 'Guy (US · Neural)', language: 'en' },
  ],
  pt: [
    { id: 'pt-BR-FranciscaNeural', label: 'Francisca (Brasil · Neural)', language: 'pt' },
    { id: 'pt-BR-AntonioNeural', label: 'Antônio (Brasil · Neural)', language: 'pt' },
  ],
  ar: [
    { id: 'ar-SA-ZariyahNeural', label: 'زاريا (Neural)', language: 'ar' },
    { id: 'ar-SA-HamedNeural', label: 'حامد (Neural)', language: 'ar' },
  ],
  zh: [
    { id: 'zh-CN-XiaoxiaoNeural', label: '晓晓 (Neural)', language: 'zh' },
    { id: 'zh-CN-YunxiNeural', label: '云希 (Neural)', language: 'zh' },
  ],
};

export function getDefaultNeuralVoice(language: BibleLanguage): NeuralVoiceOption {
  return neuralVoicesByLanguage[language][0];
}

export function resolveNeuralVoice(
  language: BibleLanguage,
  voiceId?: string
): NeuralVoiceOption | null {
  const options = neuralVoicesByLanguage[language];
  if (!voiceId) {
    return options[0];
  }
  return options.find((voice) => voice.id === voiceId) ?? null;
}
