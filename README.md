# 📖 ResuBiblia — Códice de Estudio Bíblico

<div align="center">

![ResuBiblia](https://img.shields.io/badge/📖-ResuBiblia-8B2626?style=for-the-badge)

[![React](https://img.shields.io/badge/React_18-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.org/)

_Un códice bíblico digital inmersivo para leer, escuchar, visualizar y comprender las Escrituras con claridad en múltiples idiomas._

[🌐 Ver Demo en vivo](https://resubiblia.netlify.app/) • [📝 Reportar Bug](https://github.com/JesusACD/ResuBiblia/issues) • [✨ Solicitar Función](https://github.com/JesusACD/ResuBiblia/issues)

</div>

---

## ✨ Características principales

### 📜 Experiencia de Libro Sagrado (Códice Iluminado)
- **Libro abierto a dos páginas:** encuadernación en cuero cosido con filete dorado, sombra realista del pliegue central (lomo), cinta marcapáginas carmesí interactiva y letra capital iluminada en versículos individuales.
- **Tipografía editorial clásica:** combinación de `Cinzel` para encabezados y capitulares con `EB Garamond` para una lectura pausada y legible.
- **Dos atmósferas de lectura:** modo **Pergamino de día** (papel cálido y tinta sepia/carmesí) y **Noche a la luz de vela** (pergamino oscuro con acentos dorados), persistente en `localStorage`.
- **Controles de comodidad y paso de hoja físico:** ajuste de tamaño de letra (`A- / A+`), animación 3D de doble cara al pasar hoja sobre el lomo central, atajos de teclado (`←` / `→`) y gestos táctiles para deslizar en móvil.
- **PWA instalable y lectura sin conexión:** instalable en móvil o escritorio como aplicación independiente (`manifest.webmanifest` + `sw.js`), con caché offline persistente para seguir leyendo versículos, capítulos, favoritos, notas y resúmenes guardados sin internet.

### 🔍 Lectura, Búsqueda, Voz y Estudio Personal
- **Búsqueda rápida por cita y rangos:** reconoce referencias naturales en 5 idiomas como `Juan 3:16`, `Salmos 23:1-4` o `Rom 8:28` (rangos de hasta 20 versículos).
- **Búsqueda por voz universal (Groq Whisper):** pulsa el icono de micrófono en cualquier buscador y di una cita natural (*"Juan capítulo tres versículo dieciséis"*, *"Salmos veintitrés del uno al cuatro"*) o un tema (*"tengo ansiedad"*, *"perdón"*). Funciona en Brave, Chrome, Firefox, Edge y Safari mediante `MediaRecorder` + `/api/transcribe` (`whisper-large-v3-turbo`), con medidor de volumen en vivo y detección automática de silencio.
- **Búsqueda por tema o situación de vida (sin saber la cita):** 12 temas curados con 48 pasajes en 5 idiomas (*Ansiedad y paz*, *Miedo y protección*, *Perdón y culpa*, *Fortaleza*, *Sabiduría*, *Esperanza*, *Amor y familia*, entre otros) con 0 consumo de tokens.
- **Planes de lectura guiados con marcapáginas:** 4 rutas cortas (*Salmos de paz en 7 días*, *Evangelio de Juan en 21 días*, *Sabiduría diaria en 7 días* y *Sermón del Monte y Esperanza en 10 días*) con marcapáginas persistente que recuerda tu capítulo actual y avanza automáticamente al marcar cada día leído.
- **Subrayado con tintas clásicas y Notas al margen:** marca versículos con 4 tintas de manuscrito (*Oro antiguo*, *Carmesí*, *Oliva*, *Zafiro*), escribe notas personales al margen visibles también al recorrer el capítulo completo y guarda/restaura respaldos en formato `.json` desde la pestaña **Notas** de la Biblioteca.
- **Lectura de capítulo completo sincronizada:** pestaña integrada con scroll compacto y controles fijos (`sticky`), sincronizando el versículo seleccionado o en reproducción continua con la **Guía de esa Era**.
- **Comparación paralela de versiones:** contrasta el mismo pasaje entre distintas traducciones del mismo idioma o entre idiomas diferentes (con soporte RTL automático para árabe).
- **Versículo del día, Biblioteca y compartir:** versículo diario en portada, cajón deslizable con **Favoritos**, **Notas** e **Historial reciente**, enlaces compartibles por URL y generador de **tarjetas PNG compartibles** en formato Cuadrado (`1:1`) e Historia (`9:16`).

### 🔊 Audio Neural HD y Escucha Continua
- **Motor híbrido de lectura en voz alta:** voces neurales en alta definición mediante `/api/tts` (`@andresaya/edge-tts`, con respaldo automático entre voces del mismo idioma y fallback a las mejores voces del navegador).
- **Lectura continua de capítulos completos:** avanza automáticamente versículo tras versículo con precarga en segundo plano del siguiente fragmento.
- **Control total:** selector de voz, velocidad (`0.85×`, `1×`, `1.2×`), pausa/reanudación e iconos dedicados para escuchar el **Resumen** y cada sección de la **Guía de esa Era**.

### 🎨 Láminas Visuales Bíblicas con IA (Bajo Demanda)
- **Enfoque híbrido (`Capítulo` | `Este pasaje`):**
  - **Lámina del capítulo (por defecto):** genera una ilustración maestra para todo el capítulo que permanece visible mientras recorres o escuchas cada versículo, ahorrando cuota y manteniendo la inmersión.
  - **Este pasaje:** permite ilustrar un versículo o rango específico cuando el capítulo contiene varios eventos.
- **4 estilos artísticos:** `Pintura clásica`, `Acuarela`, `Cinematográfico` y `Grabado clásico`, con opción de descarga.
- **Director de arte + generador gratuito:** Groq redacta una escena históricamente respetuosa y Cloudflare Workers AI (`FLUX.1-schnell`, capa gratuita diaria) —o Pollinations como alternativa— genera la imagen. **Nunca se ejecuta automáticamente**; solo al pulsar el botón.

### 🧠 Guía de esa Era con IA (Bajo Demanda y 0 Consumo Automático)
- **Ficha de Personajes, Lugares y Pasajes relacionados:** muestra en una tarjeta editorial quién habla, a quién, en qué época y lugar ocurre el pasaje, junto con 2 o 3 citas relacionadas clicables para conectar historias dentro del códice.
- **Dos niveles de explicación con caché independiente:**
  - **Fácil de entender (por defecto):** explica el pasaje con palabras cotidianas y claras para cualquier persona, sin tecnicismos.
  - **Estudio profundo:** profundiza en contexto histórico, trasfondo cultural y aplicación práctica.
- **Ahorro de tokens:** genera análisis únicamente bajo demanda y guarda resultados en `localStorage` para reutilizarlos al instante sin gastar cuota adicional (con botón discreto para actualizar un estudio cuando lo desees).

### 🌍 Soporte Multilingüe Completo
- Interfaz, los 66 libros bíblicos (códigos USFM estándar) y análisis disponibles en **Español, Inglés, Portugués, Árabe (`dir="rtl"`) y Chino**.

---

## 🚀 Inicio Rápido

1. **Clona el repositorio**
   ```bash
   git clone https://github.com/JesusACD/ResuBiblia.git
   cd ResuBiblia
   ```

2. **Instala las dependencias**
   ```bash
   npm install
   ```

3. **Configura las variables de entorno**
   ```bash
   cp .env.example .env
   ```
   Edita `.env` con tus claves del lado del servidor (nunca se exponen en el navegador):

   | Variable | Requerida | Descripción |
   | --- | :---: | --- |
   | `GROQ_API_KEY` | Sí (para IA y voz) | Clave de [Groq](https://console.groq.com/) para la Guía de esa Era, dirección de escenas y búsqueda por voz (`whisper-large-v3-turbo`). |
   | `GROQ_MODEL` | Opcional | Modelo de Groq (por defecto: `openai/gpt-oss-120b`). |
   | `CLOUDFLARE_ACCOUNT_ID` | Opcional | ID de cuenta de [Cloudflare Workers AI](https://developers.cloudflare.com/workers-ai/) para generar láminas (`FLUX.1-schnell`, capa gratuita diaria). |
   | `CLOUDFLARE_API_TOKEN` | Opcional | Token API con permiso de Workers AI para generar ilustraciones. |
   | `POLLINATIONS_API_KEY` | Opcional | Alternativa a Cloudflare para generación de imágenes. |

   > Los textos bíblicos usan **HelloAO Free Use Bible API** (100% gratis y sin necesidad de API key).

4. **Inicia el servidor de desarrollo**
   ```bash
   npm run dev
   ```

5. **Ejecuta validaciones y pruebas**
   ```bash
   npm run typecheck
   npm run lint
   npm test
   npm run build
   ```

---

## 🔌 Arquitectura y Endpoints Serverless

Todas las llamadas a APIs externas y claves privadas pasan por el servidor (middleware local en [vite.config.ts](vite.config.ts) y Netlify Functions en `netlify/functions/`):

| Endpoint | Método | Función |
| --- | :---: | --- |
| `/api/verse` | `GET` | Obtiene un versículo o rango (hasta 20 versículos) desde HelloAO Bible API. |
| `/api/chapter` | `GET` | Devuelve el capítulo completo para lectura expandida, audio continuo y contexto de láminas. |
| `/api/analyze` | `POST` | Genera el resumen y estudio estructurado en JSON con Groq (`simple` o `deep`). |
| `/api/tts` | `POST` | Sintetiza audio MP3 con voces neurales (`@andresaya/edge-tts`) y respaldo automático por idioma. |
| `/api/transcribe` | `POST` | Transcribe búsquedas por voz con Groq Whisper (`whisper-large-v3-turbo`) en cualquier navegador. |
| `/api/visualize` | `POST` | Genera láminas históricas (`chapter` o `passage`) con Groq + Cloudflare Workers AI / Pollinations. |

---

## 📱 Capturas de Pantalla

<div align="center">
<table>
<tr>
<td align="center">
<strong>Pergamino de día (Libro abierto + Guía de esa Era)</strong><br><br>
<img src="screenshots/codex-day.png" alt="ResuBiblia en modo Pergamino de día" width="480"/>
</td>
<td align="center">
<strong>Noche a la luz de vela (Modo oscuro)</strong><br><br>
<img src="screenshots/codex-night.png" alt="ResuBiblia en modo Noche a la luz de vela" width="480"/>
</td>
</tr>
</table>
</div>

---

## 🛠️ Tecnologías

- **Frontend:** React 18, TypeScript, Tailwind CSS, Vite, Lucide Icons
- **Backend / Serverless:** Netlify Functions (`netlify/functions/`) + middleware Vite (`server/`)
- **APIs y Servicios:**
  - [HelloAO Free Use Bible API](https://bible.helloao.org/) — Textos bíblicos abiertos en múltiples versiones e idiomas
  - [Groq API](https://groq.com/) — Estudio bíblico estructurado, dirección de escenas y transcripción de voz (`whisper-large-v3-turbo`)
  - [Cloudflare Workers AI (`FLUX.1-schnell`)](https://developers.cloudflare.com/workers-ai/) — Generación de láminas bíblicas
  - `@andresaya/edge-tts` — Síntesis de voz neural HD
- **PWA & Offline:** Web App Manifest (`public/manifest.webmanifest`), Service Worker (`public/sw.js`) y caché local persistente
- **Pruebas:** Vitest (17 suites, 67 pruebas unitarias)

---

## 🤝 Contribuir

¡Las contribuciones son bienvenidas! Por favor, lee nuestra [guía de contribución](CONTRIBUTING.md) antes de enviar un PR.

1. Haz un fork del proyecto
2. Crea tu rama (`git checkout -b feature/nueva-mejora`)
3. Haz commit de tus cambios (`git commit -m "feat: nueva mejora"`)
4. Sube tu rama (`git push origin feature/nueva-mejora`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia MIT.

## 🙏 Agradecimientos

- [HelloAO Free Use Bible API](https://bible.helloao.org/) por brindar acceso abierto y gratuito a las Escrituras
- [Groq](https://groq.com/) por la inferencia rápida para la Guía de esa Era
- [Cloudflare Workers AI](https://developers.cloudflare.com/workers-ai/) por el soporte de generación de ilustraciones

<div align="center">

Hecho con ❤️ por [JesusACD](https://github.com/JesusACD)

</div>
