import { SceneArtStyle } from '../types/bible';

export interface SceneStyleMeta {
  id: SceneArtStyle;
  promptSuffix: string;
}

export const SCENE_ART_STYLES: SceneStyleMeta[] = [
  {
    id: 'painting',
    promptSuffix:
      'classical oil painting, warm golden chiaroscuro lighting, rich brushwork, historically faithful ancient Near East attire and stone architecture, museum-quality sacred art',
  },
  {
    id: 'watercolor',
    promptSuffix:
      'warm storybook watercolor illustration, soft natural daylight, gentle hand-painted textures, expressive and welcoming atmosphere, historically grounded ancient biblical world',
  },
  {
    id: 'cinematic',
    promptSuffix:
      'cinematic historical film still, realistic ancient Middle East landscape and architecture, authentic woven fabrics, natural golden hour lighting, 35mm photography, atmospheric depth',
  },
  {
    id: 'engraving',
    promptSuffix:
      'classic 19th-century biblical copperplate engraving in the style of Gustave Doré, dramatic shafts of light, intricate fine crosshatching, warm sepia ink on aged parchment',
  },
];

const VALID_STYLES = new Set<SceneArtStyle>(SCENE_ART_STYLES.map((s) => s.id));

export function isValidSceneStyle(value: unknown): value is SceneArtStyle {
  return typeof value === 'string' && VALID_STYLES.has(value as SceneArtStyle);
}

export function getSceneStylePromptSuffix(style: SceneArtStyle): string {
  return (
    SCENE_ART_STYLES.find((s) => s.id === style)?.promptSuffix ??
    SCENE_ART_STYLES[0].promptSuffix
  );
}
