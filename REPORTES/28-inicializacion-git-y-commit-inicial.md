# Reporte 28 — Inicialización de Git, auditoría de `git status` y commit inicial (Memories v1.5.0)

**Fecha:** 2026-11-30  
**Proyecto:** Memories — Diario y Álbum de Recuerdos de Viaje (`diario-viajes`)  
**Versión versionada:** `1.5.0` (Hito 28 — Repositorio Git listo para GitHub y Vercel)  
**Carpeta del repositorio:** `C:\Users\angela\.gemini\antigravity\scratch\diario-viajes`

---

## 1. Resumen de la tarea realizada

1. **Instalación de Git portable oficial (sin UAC):** al comprobar que el equipo no tenía Git instalado, se descargó e instaló **MinGit 2.56.1** oficial en `%LOCALAPPDATA%\Programs\MinGit\cmd` y se añadió al `PATH` de usuario para que el comando `git` funcione directamente al abrir una nueva ventana de PowerShell.
2. **Inicialización del repositorio:** ejecutado `git init` y fijada la rama principal `main` (`git branch -M main`).
3. **Auditoría estricta con `git status`:** verificado archivo a archivo que **no se incluye ningún archivo sensible ni carpeta generada**:
   - Excluidos correctamente por `.gitignore`: `.env`, `.env.local`, `.env.*`, `node_modules/`, `.next/`, `out/`, `next-env.d.ts`, `*.tsbuildinfo`, `/android/`, `/ios/`.
   - Incluido únicamente `.env.example` (plantilla sin secretos).
   - Incluidos el código fuente completo (`src/`), activos offline (`public/images/memories-logo.png` y las 11 ilustraciones SVG), configuración (`next.config.ts`, `capacitor.config.ts`, `tsconfig.json`, `eslint.config.mjs`, `postcss.config.mjs`, `package.json`, `package-lock.json`), `AGENTS.md`, `FICHA_TECNICA.md` y la serie completa de reportes en `REPORTES/`.
4. **Identidad Git local segura:** configurada únicamente en el repositorio local con correo `noreply` para no exponer correos personales en el historial de commits (puedes cambiarla cuando quieras con `git config user.name` / `git config user.email`).
5. **Commit inicial creado:** se confirmó el estado completo y verificado de **Memories v1.5.0** en la rama `main`, dejando el árbol de trabajo limpio (`working tree clean`).

---

## 2. Verificaciones obligatorias (`AGENTS.md`)

- **TypeScript estricto (`npx tsc --noEmit`):** `TSC_EXIT:0` (0 errores).
- **ESLint (`npx eslint src/ --quiet`):** `ESLINT_EXIT:0` (0 errores).
- **Build de producción (`npm run build`, validado en Hito 27 sin cambios posteriores en `src/`):** `BUILD_EXIT:0`.
- **Integridad de funcionalidades:** intactos el logotipo **Memories**, el acceso local con usuario y contraseña (`PBKDF2` a 0 €), los 4 tipos de cuaderno (`clasico`, `baby_trip`, `reto_personal`, `quedada`), la estética scrapbook vintage, cápsula del día, sellos de ambiente, modo lectura, cajón *Para la próxima*, epílogo, Wallet con PDFs y anclaje, recordatorios, transcripción local, gastos compartidos, cancionero de guitarra, copia local JSON, soporte bilingüe ES/EN y Álbum PDF.

---

## 3. Pasos finales para conectar GitHub y desplegar gratis en Vercel

### Paso 1 — Crear el repositorio vacío en GitHub
1. Entra en [github.com/new](https://github.com/new).
2. Nombre sugerido: `memories-diario-viajes`.
3. Visibilidad: **Private** (recomendado) o **Public**.
4. **No** marques *Add a README*, *Add .gitignore* ni *Choose a license* (ya existen en tu commit inicial).
5. Pulsa **Create repository** y copia la URL HTTPS (`https://github.com/TU_USUARIO/memories-diario-viajes.git`).

### Paso 2 — Conectar el remoto y subir tu commit inicial
Abre una ventana nueva de **PowerShell** y ejecuta únicamente estas tres líneas (sustituyendo `TU_USUARIO` por tu usuario de GitHub):

```powershell
Set-Location "C:\Users\angela\.gemini\antigravity\scratch\diario-viajes"
git remote add origin https://github.com/TU_USUARIO/memories-diario-viajes.git
git push -u origin main
```

*(Si prefieres que el autor del commit muestre tu nombre/correo de GitHub antes de subir, puedes ejecutar `git config user.name "Tu Nombre"` y `git config user.email "tu-correo@ejemplo.com"` y luego `git commit --amend --reset-author --no-edit` antes del `git push`.)*

### Paso 3 — Publicar gratis en Vercel (Plan Hobby · 0 €)
1. Inicia sesión en [vercel.com](https://vercel.com) con tu cuenta de GitHub (plan **Hobby**, gratuito).
2. Pulsa **Add New… → Project** y elige `memories-diario-viajes` → **Import**.
3. Comprueba los valores detectados:
   - **Framework Preset:** `Next.js`
   - **Build Command:** `npm run build`
   - **Output Directory:** `out` *(detectado automáticamente gracias a `output: "export"`)*
   - **Environment Variables:** vacío (no requiere ninguna clave).
4. Pulsa **Deploy**. En ~1 minuto tendrás tu enlace HTTPS gratuito (`https://memories-diario-viajes.vercel.app`) listo para abrir en ordenador, Android e iOS y compartir.
