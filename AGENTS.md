# AGENTS.md — Reglas de trabajo del proyecto

Este archivo define las reglas operativas obligatorias para cualquier agente o colaborador que trabaje en este repositorio (**Diario y Álbum de Recuerdos de Viaje** — arquitectura de código único con Next.js + React + TypeScript + Tailwind CSS, preparada para Capacitor en Android e iOS).

---

## Reglas fijas obligatorias

1. **Radiografía previa (SOLO LECTURA) antes de cambios complejos o transversales.**
   - Antes de modificar múltiples módulos, flujos compartidos, tipos base, estado global o configuración de build/nativo, realizar una fase de inspección en modo solo lectura (revisión de archivos, dependencias, tipos e impactos) y definir el plan antes de editar.

2. **Respeto a zonas protegidas definidas en cada tanda.**
   - Toda tanda de trabajo puede declarar archivos, carpetas o contratos como zonas protegidas.
   - No modificar, refactorizar ni formatear archivos fuera del alcance autorizado de la tanda actual sin aprobación explícita.

3. **Control de costes y sin llamadas extra a servicios de pago sin aprobación previa.**
   - No integrar APIs externas de pago, servicios cloud con facturación, modelos de IA externos ni llamadas de red innecesarias sin aprobación previa y explícita.
   - Priorizar soluciones locales, almacenamiento en dispositivo y recursos sin coste durante las fases base.

4. **No inventar secretos ni subir archivos `.env*`; usar `.env.example`.**
   - Nunca introducir claves API, tokens, contraseñas ni credenciales reales o inventadas en el código fuente o en documentación.
   - Los archivos `.env`, `.env.local`, `.env.*.local` deben permanecer ignorados en Git; documentar únicamente nombres de variables y valores de ejemplo seguros en `.env.example`.

5. **Verificación obligatoria antes de cerrar cada tarea: `npx tsc --noEmit` y `npx eslint src/ --quiet` con 0 errores.**
   - Ninguna tarea se considera cerrada hasta ejecutar ambos comandos y obtener **0 errores** en los dos.
   - Registrar el resultado real de la verificación en el reporte correspondiente.

6. **Registrar hitos en `REPORTES/` y mantener `FICHA_TECNICA.md` al día.**
   - Cada hito o tanda significativa debe documentarse en un archivo numerado dentro de `REPORTES/` (por ejemplo, `REPORTES/01-arranque-base.md`).
   - Actualizar `FICHA_TECNICA.md` cada vez que cambie la arquitectura, el stack, el modelo de datos, los comandos o las capacidades del proyecto.

7. **Reporte completo en Escritorio y respuesta breve en el chat (regla permanente).**
   - Guardar siempre un reporte completo en Markdown dentro de `C:\Users\angela\Desktop\Reportes` (numerado correlativamente a partir de `02-vista-previa.md`), además de actualizar `REPORTES/` dentro del proyecto y `FICHA_TECNICA.md`.
   - En el chat, responder únicamente con una frase breve confirmando que la tarea y el reporte en `C:\Users\angela\Desktop\Reportes` están listos.

---

## Espacio de trabajo y convenciones técnicas del repositorio

- **Carpeta activa del proyecto:** `C:\Users\angela\.gemini\antigravity\scratch\diario-viajes`

- **Arquitectura de código único:** Web responsive táctil (móvil, tablet y escritorio) con exportación estática (`out/`) lista para empaquetar con Capacitor en Android e iOS.
- **Compatibilidad móvil/táctil:** Diseñar controles con objetivos táctiles cómodos (mínimo ~44px), respeto a `safe-area-inset-*` y layouts fluidos sin desbordamientos horizontales.
- **Calidad de código:** TypeScript estricto (`strict: true`), sin `any` implícitos ni supresiones injustificadas de ESLint.
