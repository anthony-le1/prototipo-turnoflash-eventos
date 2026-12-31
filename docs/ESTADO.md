# Estado de TurnoFlash

> Léelo al iniciar y actualízalo al terminar cada tarea. Lo marcado como hecho **existe y funciona**.

**Última actualización:** 2026-12-24
**Fase actual:** S0 · Cimientos (ver el plan en el [README](../README.md#plan-de-construcción))

## Hecho ✅

- Decisiones D-01 a D-13 aprobadas por Anthony el 2026-12-24 (`docs/DECISIONES.md`).
- Prototipo visual movido a `docs/prototipo/` (referencia de diseño; se abre con `python -m http.server`).
- Proyecto Next.js 16 (App Router, TypeScript, Tailwind 4) con las mismas versiones mayores que GymOS.
- Variables de color del README pasadas a `src/app/globals.css`; tipografías con `next/font`.
- Cabeceras de seguridad en `next.config.ts` y CSP con nonce en `src/proxy.ts` (copiados de GymOS).
- `src/proxy.ts` protege `/panel`: sin sesión redirige a `/panel/acceso` (la pantalla llega en S1).
- Cliente de Supabase en el servidor con cookies `HttpOnly` (`src/lib/supabase/`).
- shadcn/ui configurado (`components.json`); todavía sin componentes instalados.
- Supabase local con puertos propios (API :55621, Studio :55623).
- Migración base `supabase/migrations/20261224000000_s0_base.sql`: cuentas, intentos_login, auditoria, limites_peticiones y consentimientos, con RLS en todas, `mi_cuenta()/mi_tipo()`, `registrar_auditoria()` y `consumir_cuota()`.
- Roles: `local`, `camarero`, `moderacion`, `admin`.
- `supabase/seed.sql` con datos ficticios y un usuario de administración (contraseña `Demo12345!`).
- Pruebas de permisos en `supabase/tests/seguridad.sql` (`npm run test:bd`): RLS en todo, nada se borra, anon sin tablas ni funciones, aislamiento entre cuentas y rol sin permisos de más.
- CI en `.github/workflows/ci.yml`: lint, Prettier, build, `npm audit` y pruebas de la base.

## En curso 🔄

- Cierre de S0: confirmar la CI en verde en GitHub después del primer push.

## Antes de producción 🔒

- [ ] Completar la [lista obligatoria de seguridad](ANTES-DE-PRODUCCION.md), incluido activar Dependabot. Sin ella no se cargan datos reales.

## Siguiente ⏭️

- **S1 · Acceso** (cuando Anthony lo pida): login, bloqueo tras 3 intentos, dos pasos (TOTP) con `aal2` en `mi_cuenta()`, recuperación de contraseña, invitación de usuarios y auditoría desde funciones. Se reutiliza de GymOS.
- Antes de S2: responder las preguntas para el primer cliente de `docs/DECISIONES.md`.
