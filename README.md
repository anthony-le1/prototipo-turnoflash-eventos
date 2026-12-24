# TurnoFlash

Plataforma web que conecta **organizadores** que buscan salón, **locales** que necesitan personal y **camareros** que buscan turnos en Quito, con **agente de WhatsApp**.

**Estado:** prototipo visual terminado · sistema en diseño, todavía sin construir · **Actualizado:** 2026-12-24

![Portada de TurnoFlash](docs/portada.jpg)

**Stack:** Next.js (App Router) · TypeScript · Tailwind · shadcn/ui · Supabase (PostgreSQL, RLS, Auth, Storage, Realtime, Edge Functions) · Vercel

## Documentación

- [Base de datos](docs/BASE-DE-DATOS.md): tablas, reglas, permisos y funciones
- [Decisiones](docs/DECISIONES.md): qué se propone, por qué y qué falta preguntar
- [Prototipo](docs/PROTOTIPO.md): cómo abrirlo, manual de uso y créditos

## Qué resuelve

Cuando falta personal a última hora, el local escribe uno por uno en grupos de WhatsApp y no sabe quién confirmó.

**La regla que no se puede romper:** un turno nunca acepta más camareros que los requeridos, y un camarero no acepta dos turnos que se cruzan.

## Pilares

1. **Es un medio de contacto.** No contrata, no cobra ni garantiza contrataciones; el diseño y los textos deben sostenerlo.
2. **La confianza es el producto.** Perfiles verificados, reportes y moderación.
3. **La alerta llega a quien le sirve.** Zona, fecha y disponibilidad antes de avisar.
4. **Aislamiento por cuenta.** Los datos se separan **por cuenta**: cada local y cada camarero solo accede a lo suyo.
5. **Nada se borra.** Los registros se desactivan o se anulan con motivo. La excepción es el derecho de eliminación de datos personales, que se anonimizan.

## Arquitectura

```mermaid
flowchart LR
  subgraph Personas
    P0["Organizador"]
    U0["Local"]
    U1["Camarero"]
    U2["Moderación"]
    U3["Administración"]
    W["Usuario de WhatsApp"]
  end
  subgraph Vercel["Vercel · Next.js"]
    SITIO["Sitio público<br/>Server Components"]
    PROXY["proxy.ts<br/>sesión y CSP"]
    PANEL["Panel privado<br/>TanStack Query"]
  end
  subgraph Supabase
    AUTH["Auth<br/>sesión y dos pasos"]
    DB[("PostgreSQL<br/>RLS, vistas web_*, funciones")]
    ST["Storage"]
    RTM["Realtime"]
    EFC["Edge Function<br/>solicitudes-web"]
    EFW["Edge Function<br/>whatsapp-webhook"]
    EFN["Edge Function<br/>enviar-avisos"]
    CRON["pg_cron"]
  end
  subgraph Terceros
    META["WhatsApp Cloud API"]
    RES["Resend"]
    TS["Turnstile"]
  end
  P0 --> SITIO
  U0 --> PROXY
  U1 --> PROXY
  U2 --> PROXY
  U3 --> PROXY
  W --> META --> EFW --> DB
  EFW --> META
  SITIO -->|solo vistas web_*| DB
  SITIO --> EFC --> DB
  EFC -->|verifica| TS
  PROXY --> PANEL
  PANEL --> AUTH
  PANEL -->|RLS y funciones| DB
  PANEL --> ST
  DB --> RTM --> PANEL
  CRON --> EFN
  DB --> EFN
  EFN --> META
  EFN --> RES
```

### Cómo se conecta cada pieza

| De | A | Por dónde | Protección |
|---|---|---|---|
| Sitio público | PostgreSQL | Vistas `web_*`, solo lectura | Sin costos ni datos personales |
| Sitio público | Edge Function `solicitudes-web` | Server Action: contactos y consultas de salones | Turnstile, límite por IP y tokens que vencen |
| Panel | PostgreSQL | `supabase-js` con la sesión del usuario | RLS por cuenta y por rol |
| Panel | Funciones SQL | `rpc()` | Validan rol, reglas y dejan auditoría |
| PostgreSQL | Panel | Realtime | Respeta las mismas políticas RLS |
| WhatsApp | Edge Function `whatsapp-webhook` | Webhook de Meta | Firma HMAC verificada |
| PostgreSQL | Edge Function `enviar-avisos` | Cola en tabla y `pg_cron` | Secreto en Vault; un aviso no se envía dos veces |
| GitHub | Vercel y Supabase | Integración continua | Migraciones versionadas; nada a mano en producción |

La lista de postulantes y el cupo usan **Supabase Realtime**, filtrado por el dueño de la alerta.

### Flujo principal

```mermaid
sequenceDiagram
  actor A as Local
  participant N as Next.js
  participant B as PostgreSQL
  participant E as enviar-avisos
  participant C as WhatsApp o correo
  A->>N: publica una alerta
  N->>N: valida los datos con Zod
  N->>B: publicar_alerta()
  B->>B: revisa permisos y reglas
  alt No cumple la regla
    B-->>N: error controlado
    N-->>A: explica qué pasó y ofrece otra opción
  else Todo correcto
    B-->>N: resultado
    Note over B: guarda y audita
    B->>E: aviso pendiente en la cola
    E->>C: envía una sola vez
  end
  Note over A,C: reciben el aviso los camareros disponibles de la zona · postulan y el local acepta
```

## Tecnologías

| Necesidad | Herramienta | Por qué |
|---|---|---|
| Sitio y panel | Next.js + TypeScript | Un solo lenguaje, buen SEO y vista previa al compartir por WhatsApp |
| Estilos | Tailwind CSS + shadcn/ui | Los colores del prototipo pasan a variables del tema |
| Datos en el panel | supabase-js + TanStack Query | Caché, reintentos y estados de carga |
| Formularios | React Hook Form + Zod | La misma validación en el navegador y en el servidor |
| Base de datos | PostgreSQL en Supabase | Permisos por fila y restricciones que impiden cruces |
| Archivos | Supabase Storage | Buckets públicos y privados con enlaces temporales |
| Tareas | pg_cron + Edge Functions | Avisos y limpieza sin un servidor propio |
| Correo | Resend | Avisos y recuperación de contraseña |
| WhatsApp | WhatsApp Business Cloud API | Canal oficial; menú y palabras clave, sin IA al inicio |
| Pruebas | Node test, pgTAP y Playwright | Cálculos, permisos y flujos completos |

Se usan las mismas versiones mayores que GymOS para compartir código y no mantener dos formas de hacer lo mismo.

### Qué se reutiliza de GymOS

- Auditoría, consentimientos y límites de peticiones. Los permisos cambian: aquí se separa por cuenta y no por negocio.
- `src/proxy.ts`: sesión, cabeceras y CSP con nonce.
- Acceso: bloqueo tras 3 intentos, dos pasos (TOTP) y recuperación de contraseña.
- Formulario de contacto con Turnstile y consentimiento.
- Agente de WhatsApp: `supabase/functions/_shared/agente.ts` y el webhook con firma verificada.
- Integración continua: lint, formato, tipos, build y auditoría de dependencias.

## Módulos

| Módulo | Qué hace | Fase |
|---|---|---|
| Cuentas y perfiles | Registro, verificación de celular y perfil | MVP |
| Salones | Publicación, filtros y contacto | MVP |
| Alertas de turno | Fecha, zona, cupo, tarifa y requisitos | MVP |
| Postulaciones | Postular, aceptar y confirmar asistencia | MVP |
| Notificaciones | Avisos por zona, con límites | MVP |
| Moderación y reportes | Revisión y bloqueo | MVP |
| Calificaciones | Mutuas, solo tras un turno cumplido | Fase 2 |
| Planes para locales | Cobro por publicar o destacar | Futuro |

## Roles

| Rol | Alcance |
|---|---|
| **Organizador** | Busca salones y contacta, sin cuenta. |
| **Local** | Cuenta propia: propiedades, alertas y postulantes. |
| **Camarero** | Cuenta propia, mayor de edad: perfil, zonas, hoja de vida y postulaciones. |
| **Moderación** | Revisa perfiles, propiedades y reportes. |
| **Administración** | Todo lo anterior, más configuración y métricas. |

## Modelo de datos

```mermaid
erDiagram
  cuentas ||--o| camareros : perfila
  cuentas ||--o{ propiedades : publica
  sectores ||--o{ propiedades : ubica
  sectores ||--o{ camarero_zonas : cubre
  camareros ||--o{ camarero_zonas : elige
  camareros ||--o| hojas_vida : adjunta
  propiedades ||--o{ propiedad_fotos : muestra
  propiedades ||--o{ alertas : solicita
  alertas ||--o{ postulaciones : recibe
  camareros ||--o{ postulaciones : envia
  propiedades ||--o{ contactos_salon : recibe
  cuentas ||--o{ reportes : reporta
  alertas ||--o{ notificaciones : avisa
```

Las tablas comunes (auditoría, consentimientos y conversaciones) y el detalle de campos están en [Base de datos](docs/BASE-DE-DATOS.md).

### Estados de `alertas`

```mermaid
stateDiagram-v2
  [*] --> abierta
  abierta --> completa : se llena el cupo
  completa --> abierta : alguien se retira
  abierta --> cerrada : pasa la hora
  completa --> cerrada : termina el turno
  abierta --> cancelada
  completa --> cancelada
  cerrada --> [*]
```

## Seguridad y datos personales

**Acceso**
- Tres capas: `proxy.ts`, verificación en el servidor y RLS.
- Registro público con correo verificado y Turnstile; moderación y administración entran solo por invitación. Bloqueo de 15 minutos tras 3 intentos y dos pasos para moderación y administración.
- Los secretos viven en Vercel y en Supabase, nunca en el repositorio ni en el navegador.

**Datos personales**
- La hoja de vida va en un bucket **privado**: solo la ve el local al que el camarero postuló, con un enlace temporal.
- El celular del camarero se muestra al local **después** de aceptarlo.
- Registro solo para mayores de 18 años.
- No se pide cédula, estado civil, religión ni foto obligatoria: evita discriminación y datos innecesarios.
- **Consulta legal obligatoria antes de publicar:** hay que revisar si intermediar turnos exige registro o permisos laborales, y quién responde por la afiliación del personal.
- Consentimiento separado por finalidad y sin marcar por defecto, según la Ley Orgánica de Protección de Datos Personales.

Esto es una guía técnica, no asesoría legal.

## Ambientes y costos

| Servicio | Al inicio | Con cliente |
|---|---|---|
| Vercel | Hobby, solo para demostraciones | Pro, porque Hobby no admite uso comercial |
| Supabase | Local con Docker; nube gratis para la demo | Pro, desde $25 al mes |
| Resend | Plan gratuito | Según volumen |
| WhatsApp | Número de prueba de Meta | Meta cobra por mensaje; lo paga la plataforma |
| Dominio | Subdominio de Vercel | A nombre de la plataforma |

- **Supabase gratis permite 2 proyectos activos por cuenta y pausa los que pasan una semana sin uso.** Por eso se desarrolla en local y solo se sube a la nube el que se va a mostrar o vender. [Precios](https://supabase.com/pricing)
- **Desde el 1 de octubre de 2026, Meta también cobra las respuestas dentro de la ventana de 24 horas.** El agente debe responder en pocos mensajes y hay que incluir ese costo en la propuesta. [Precios de WhatsApp](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing)

Precios revisados el 2026-12-24; confírmalos antes de cotizar.

## Estructura prevista

```text
src/
  app/(sitio)/            Sitio público
  app/panel/(privado)/    Panel, una carpeta por módulo
  components/             Interfaz compartida
  lib/                    Validaciones, fechas, dinero y clientes de Supabase
  proxy.ts                Sesión y cabeceras
supabase/
  migrations/             Cambios de la base, versionados
  functions/              solicitudes-web · whatsapp-webhook · enviar-avisos
  tests/                  Pruebas de permisos y reglas
docs/                     Esta documentación
```

Hoy la raíz contiene el prototipo. En la S0 se mueve a `docs/prototipo/` y queda como guía visual, igual que en GymOS.

## Plan de construcción

| Fase | Entrega | Se da por terminada cuando |
|---|---|---|
| S0 · Cimientos | Next.js, Supabase local, migración base, CI y cabeceras de seguridad | El proyecto compila y las políticas RLS pasan sus pruebas |
| S1 · Acceso | Registro con correo verificado, dos pasos para el equipo interno, tipos de cuenta y auditoría | Un rol sin permiso no entra ni por la API |
| S2 · Cuentas y perfiles | Registro, verificación de celular, tipos de cuenta | Un camarero no puede leer datos de otro |
| S3 · Salones | Publicación con revisión, filtros y contacto | Nada se publica sin pasar por revisión |
| S4 · Alertas y postulaciones | Cupo, cruces y confirmación | Dos aceptaciones a la vez no pasan el cupo |
| S5 · Notificaciones y moderación | Avisos por zona, reportes y bloqueos | Nadie recibe más avisos que su límite diario |
| S6 · WhatsApp | Agente para dudas y verificación | El agente no revela datos de camareros |
| S7 · Cierre | Pruebas completas, OWASP ZAP, accesibilidad, respaldo y manuales | Restaurar un respaldo funciona |

Las fechas se definen cuando un cliente confirme. Hasta entonces solo se usan datos ficticios.

**Fuera de la versión 1:** facturación electrónica, pagos en línea y aplicación móvil nativa.

## Ver el prototipo

```bash
python -m http.server 8000
```

Abre `http://localhost:8000`. El manual de uso está en [Prototipo](docs/PROTOTIPO.md).

---

Proyecto privado de Anthony L.
