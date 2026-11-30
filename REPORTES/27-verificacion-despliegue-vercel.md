# Reporte 27 — Verificación de despliegue gratuito en Vercel (Memories v1.5.0)

**Fecha:** 2026-11-30  
**Proyecto:** Memories — Diario y Álbum de Recuerdos de Viaje (`diario-viajes`)  
**Versión verificada:** `1.5.0` (Hito 27 — Listo para despliegue en Vercel Hobby · 0 €)  
**Ámbito:** Web, tablet y móvil (HTTPS gratuito en Vercel + base lista para Capacitor Android/iOS)

---

## 1. Veredicto de preparación para Vercel (Plan gratuito Hobby)

**APTO PARA DESPLIEGUE INMEDIATO EN VERCEL (0 €).**

El proyecto compila y exporta sin errores como sitio estático de Next.js 15 (`out/`), no requiere servidor backend ni variables de entorno secretas, mantiene intactas todas las funcionalidades de la versión `1.5.0` y cumple todas las reglas de `AGENTS.md`.

---

## 2. Resultados reales de la auditoría y verificaciones

| Comprobación | Resultado | Detalle |
| --- | --- | --- |
| `npx tsc --noEmit` | **0 errores (`TSC_EXIT:0`)** | Tipado TypeScript estricto limpio en todo `src/`. |
| `npx eslint src/ --quiet` | **0 errores (`ESLINT_EXIT:0`)** | Código limpio según configuración ESLint 9 Flat Config. |
| `npm run build` | **0 errores (`BUILD_EXIT:0`)** | Next.js `15.5.29` compilado en `10.6s`, 4/4 páginas estáticas generadas y exportación 2/2 en `out/` (`/` = `155 kB`, First Load JS = `258 kB`). |
| Contenido exportado en `out/` | **Verificado** | Incluye `index.html`, `404.html`, `_next/`, `images/memories-logo.png` y las 11 ilustraciones SVG offline. |
| Configuración `next.config.ts` | **Compatible con Vercel y Capacitor** | `output: "export"`, `trailingSlash: true`, `images: { unoptimized: true }`. |
| Scripts `package.json` | **Verificados** | `"build": "next build"`, `"typecheck"`, `"lint"`, `"verify"`, `"cap:sync"`. |
| Archivos `.env*` y secretos | **Limpio (0 secretos expuestos)** | Solo existe `.env.example`; `.gitignore` excluye `.env`, `.env.*`, `/node_modules`, `/.next/`, `/out/`, `/android/` y `/ios/`. Escaneo en `src/` confirma **0 claves API, 0 tokens y 0 contraseñas en código**. |
| Estado Git actual | **Pendiente de inicializar (`GIT_REPO:NO`)** | La carpeta aún no tiene `.git`; abajo se incluyen los comandos exactos para inicializar y subir a GitHub. |

> **Nota informativa (no bloqueante):** Durante `npm run build` aparecieron 3 avisos informativos de `react-hooks/exhaustive-deps` en `src/components/PrintableAlbumView.tsx` (0 errores; build finalizado con éxito `BUILD_EXIT:0`).  
> **Ventaja extra de HTTPS en Vercel:** Vercel sirve automáticamente el sitio bajo `https://`, lo cual garantiza el funcionamiento nativo de **Web Crypto API (`PBKDF2`)** para el acceso local con usuario y contraseña en todos los navegadores de ordenador, Android e iOS.

---

## 3. Funcionalidades verificadas e intactas en la versión `1.5.0`

- Logotipo oficial **«Memories»** (`public/images/memories-logo.png`) en pantalla de acceso, cabecera, modal de cuenta e iconos del navegador.
- Acceso local con usuario y contraseña (`PBKDF2-SHA256` a 0 €, sin contraseñas en texto plano, bloqueo rápido y ocultación total del contenido incluso al imprimir).
- Los 4 tipos de cuaderno: **Viaje clásico** (mapa visual, imprescindibles, enlaces *Cómo llegar* y gastos compartidos tipo Tricount), **Baby trip** (primeras veces, medidas orientativas, cartas para el futuro, vacunación y enfermedades), **Retos personales** (medidor de progreso por etapas y sensaciones antes/después) y **Quedadas o encuentros** (lista de compras, cancionero de guitarra, transcripción local y gastos compartidos).
- Estética scrapbook vintage, cápsula del día, sellos de ambiente/emoción, modo lectura, cajón *Para la próxima*, epílogo, copia de seguridad local JSON, anclaje de pases/avisos, PDFs en Wallet, recordatorios, soporte bilingüe **ES | EN** y Álbum PDF imprimible con modo regalo.

---

## 4. Guía paso a paso: subir a GitHub y publicar gratis en Vercel

### Paso A — Subir el proyecto a GitHub (5 minutos)

1. Crea una cuenta o inicia sesión en [github.com](https://github.com).
2. Pulsa **New** (Nuevo repositorio), ponle nombre (por ejemplo, `memories-diario-viajes`), elige **Private** (recomendado) o **Public**, y **no** marques README ni `.gitignore` (el proyecto ya tiene los suyos). Pulsa **Create repository**.
3. Abre **PowerShell** en tu equipo y ejecuta estos comandos dentro de la carpeta del proyecto (sustituye `TU_USUARIO` por tu usuario real de GitHub):

```powershell
Set-Location "C:\Users\angela\.gemini\antigravity\scratch\diario-viajes"
git init
git branch -M main
git status
git add .
git commit -m "Memories v1.5.0 listo para Vercel"
git remote add origin https://github.com/TU_USUARIO/memories-diario-viajes.git
git push -u origin main
```

> **Comprobación de seguridad antes del `push`:** en `git status` verifica que **no** aparecen `.env`, `.env.local`, `node_modules/`, `.next/` ni `out/` (todos están ya bloqueados en `.gitignore`).

### Paso B — Conectar GitHub con Vercel en el plan gratuito Hobby (0 €)

1. Entra en [vercel.com](https://vercel.com) y elige **Sign Up / Log In → Continue with GitHub** seleccionando el plan **Hobby (Free / Personal)**.
2. En el panel principal pulsa **Add New… → Project**.
3. En la lista **Import Git Repository**, busca `memories-diario-viajes` y pulsa **Import**.
4. Verifica los ajustes del proyecto (Vercel los detecta automáticamente):
   - **Framework Preset:** `Next.js`
   - **Root Directory:** `./`
   - **Build Command:** `npm run build`
   - **Output Directory:** `out` *(normalmente se detecta solo gracias a `output: "export"`; si el campo pide valor, indica `out`)*
   - **Environment Variables:** déjalo vacío (la app funciona 100 % local a 0 €).
5. Pulsa **Deploy** y espera ~1 minuto mientras Vercel ejecuta `npm run build`.
6. ¡Listo! Vercel te entregará tu enlace gratuito HTTPS, por ejemplo:
   `https://memories-diario-viajes.vercel.app`

### Paso C — Compartir y usar en móvil / tablet

- **Compartir la URL:** puedes enviar el enlace `https://...vercel.app` por WhatsApp o correo. Cada persona que abra la URL en su teléfono u ordenador tendrá su **propio espacio local y privado** (`localStorage`) y creará su propio usuario y contraseña en ese dispositivo (sus datos no se mezclan ni se suben a ningún servidor).
- **Usar como app en móvil:**
  - En **iPhone / iPad (Safari):** botón *Compartir* → **Añadir a pantalla de inicio**.
  - En **Android (Chrome):** menú `⋮` → **Añadir a pantalla de inicio / Instalar**.
- **Actualizaciones futuras:** cada vez que hagas un nuevo `git push` a `main`, Vercel volverá a publicar automáticamente la versión actualizada sin coste.

---

## 5. Checklist rápido tras abrir la URL de Vercel

- [ ] Se ve el logotipo **Memories** en la pantalla de bienvenida y en la pestaña del navegador.
- [ ] El selector **ES | EN** traduce en vivo la pantalla de bienvenida y toda la app.
- [ ] Al crear usuario y contraseña locales en HTTPS, se guardan los cuadernos y el botón de candado/escudo de la cabecera bloquea y desbloquea al instante.
- [ ] Al pulsar **Copia local** se descarga el archivo `.json` limpio (sin contraseñas).
- [ ] Al abrir **Álbum PDF** funciona la vista previa e impresión limpia en los 3 estilos.
