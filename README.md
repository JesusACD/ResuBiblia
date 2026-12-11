# 📖 ResuBiblia

<div align="center">

![ResuBiblia Logo](https://img.shields.io/badge/📖-ResuBiblia-7952B3?style=for-the-badge)

[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)

_Una aplicación moderna para explorar y comprender versículos bíblicos en múltiples idiomas_

[🌐 Ver Demo](https://warm-piroshki-8a584b.netlify.app/) • [📝 Reportar Bug](https://github.com/JesusACD/resubiblia/issues) • [✨ Solicitar Función](https://github.com/JesusACD/resubiblia/issues)

</div>

## ✨ Características

🌍 **Soporte Multilingüe**
- Interfaz y los 66 libros bíblicos traducidos en 5 idiomas: Español, Inglés, Portugués, Árabe y Chino
- Consulta directa por código USFM estándar
- Soporte RTL automático para árabe (`dir="rtl"`)

🔍 **Búsqueda Inteligente**
- Búsqueda por libro, capítulo (con límite validado por libro) y versículo
- Caché en memoria para respuestas instantáneas
- Recarga automática del versículo y análisis al cambiar de idioma

🤖 **Análisis con IA**
- Respuestas estructuradas en JSON usando Groq (`openai/gpt-oss-120b`)
- Resumen conciso del versículo
- Contexto histórico detallado, aspectos culturales y aplicaciones prácticas modernas
- Proxy serverless en `/api/verse` y `/api/analyze` (las claves API nunca se exponen en el navegador)

💫 **Experiencia de Usuario**
- Diseño responsivo con modo claro y modo oscuro persistente
- Botón para copiar la cita bíblica y reintento en caso de error

## 🚀 Inicio Rápido

1. **Clona el repositorio**
   ```bash
   git clone https://github.com/JesusACD/resubiblia.git
   cd resubiblia
   ```

2. **Instala las dependencias**
   ```bash
   npm install
   ```

3. **Configura las variables de entorno**
   ```bash
   cp .env.example .env
   # Edita .env con tu clave de servidor: GROQ_API_KEY
   # (Los versículos bíblicos usan HelloAO Free Use Bible API sin API key)
   ```

4. **Inicia el servidor de desarrollo**
   ```bash
   npm run dev
   ```

5. **Ejecuta pruebas y validaciones**
   ```bash
   npm run typecheck
   npm run lint
   npm test
   npm run build
   ```

## 🛠️ Tecnologías

- **Frontend**: React + TypeScript + Tailwind CSS + Vite
- **Backend / Serverless**: Netlify Functions (`netlify/functions/`) + middleware local en `vite.config.ts`
- **APIs**:
  - [HelloAO Free Use Bible API](https://bible.helloao.org/) (versículos, 100% gratis y sin API key)
  - [GROQ API](https://groq.com/) (análisis IA estructurado)
- **Pruebas**: Vitest

## 📱 Capturas de Pantalla

<div align="center">
<table>
<tr>
<td>
<strong>Búsqueda de Versículos</strong><br>
<img src="screenshots/search.png" alt="Búsqueda" width="300"/>
</td>
<td>
<strong>Análisis Detallado</strong><br>
<img src="screenshots/analysis.png" alt="Análisis" width="300"/>
</td>
</tr>
</table>
</div>

## 🤝 Contribuir

¡Las contribuciones son bienvenidas! Por favor, lee nuestra [guía de contribución](CONTRIBUTING.md) antes de enviar un PR.

1. Fork el proyecto
2. Crea tu rama de función (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add: Amazing Feature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia MIT

## 🙏 Agradecimientos

- [HelloAO Free Use Bible API](https://bible.helloao.org/) por proporcionar acceso abierto y gratuito a los versículos
- [GROQ](https://groq.com/) por el análisis de IA

<div align="center">

Hecho con ❤️ por [JesusACD](https://github.com/JesusACD)

</div>
