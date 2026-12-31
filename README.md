# TurnoFlash

Plataforma web que conecta **organizadores** que buscan salón, **locales** que necesitan personal y **camareros** que buscan turnos en Quito, con **agente de WhatsApp**.

**Estado:** S0 · Cimientos en curso: Next.js y Supabase local listos, prototipo visual en `docs/prototipo/` · **Actualizado:** 2026-12-24

![Portada de TurnoFlash](docs/portada.jpg)

**Stack:** Next.js (App Router) · TypeScript · Tailwind · shadcn/ui · Supabase (PostgreSQL, RLS, Auth, Storage, Realtime, Edge Functions) · Vercel

## Contenido

[Qué resuelve](#qué-resuelve) · [Pilares](#pilares) · [Diseño](#diseño) · [Arquitectura](#arquitectura) · [Tecnologías](#tecnologías) · [Módulos](#módulos) · [Roles](#roles) · [Modelo de datos](#modelo-de-datos) · [Seguridad](#seguridad-y-datos-personales) · [Costos](#ambientes-y-costos) · [Plan](#plan-de-construcción)

**En archivos aparte**

- [Base de datos](docs/BASE-DE-DATOS.md): tablas, reglas, permisos y funciones
- [Decisiones](docs/DECISIONES.md): qué se propone, por qué y qué falta preguntar
- [Seguridad](docs/SEGURIDAD.md): aislamiento, auditoría, respaldos e incidentes
- [Cumplimiento](docs/CUMPLIMIENTO.md): datos personales, obligaciones y lista previa a la primera venta
- [IA](docs/IA.md): qué puede hacer un modelo, qué no y qué exige activarlo
- [Términos y privacidad, borrador](docs/legal/TERMINOS-BORRADOR.md): para revisar con un abogado
- [CLAUDE.md](CLAUDE.md): reglas para trabajar en este repositorio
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

## Diseño

> El prototipo es la referencia visual. Esta sección describe cómo es hoy y se actualiza cuando algo cambie. Si no coinciden, manda lo que diga el [registro de cambios](#registro-de-cambios-de-diseño); si el cambio no está anotado, manda el prototipo.

![Animación de la portada de TurnoFlash](docs/pantallas/animacion.gif)

El GIF va a 5 cuadros por segundo para que pese poco; en el prototipo el movimiento es fluido.

**Estilo:** Corporativo limpio, pensado primero para celular. Una herramienta que se usa de pie y con prisa: texto grande, botones altos y un solo color de alerta.

**Frase de portada:** Tu evento, sin **esperar.**

### Color

![Paleta de TurnoFlash](docs/pantallas/paleta.svg)

| Nombre | Valor | Dónde se usa |
|---|---|---|
| `fondo` | `#F6F5F1` | Fondo general |
| `tarjeta` | `#FFFFFF` | Tarjetas y campos |
| `tinta` | `#14181B` | Texto, pestaña y ficha activa |
| `tinta-suave` | `#4D5A61` | Texto secundario |
| `línea` | `#E4E2DB` | Separadores |
| `borde-control` | `#79858B` | Bordes de campos y botones |
| `alerta` | `#C2410C` | Botón principal, pin elegido y turno urgente |
| `alerta-oscura` | `#9A3412` | Botón principal bajo el cursor |
| `alerta-fondo` | `#FFF1E8` | Fondo de avisos |
| `éxito` | `#166534` | Verificado, aceptado |
| `éxito-fondo` | `#E8F4EC` | Fondo de confirmaciones |

Contraste calculado con la fórmula de WCAG 2.2:

| Uso | Colores | Contraste | Resultado |
|---|---|---|---|
| Texto | `#14181B` sobre `#F6F5F1` | 16,3:1 | Cumple para texto |
| Texto secundario | `#4D5A61` sobre `#F6F5F1` | 6,5:1 | Cumple para texto |
| Botón principal | `#FFFFFF` sobre `#C2410C` | 5,1:1 | Cumple para texto |
| Acento | `#C2410C` sobre `#F6F5F1` | 4,7:1 | Cumple para texto |
| Verde sobre su fondo | `#166534` sobre `#E8F4EC` | 6,3:1 | Cumple para texto |
| Borde de control | `#79858B` sobre `#F6F5F1` | 3,4:1 | Cumple para controles |

### Tipografía

| Uso | Familia | Peso | Medida |
|---|---|---|---|
| Título de portada | Inter | 300, con la palabra clave en 700 | `clamp(2.6rem, 7.4vw, 6.3rem)`, interlineado 1.02, espaciado −0.035em |
| Interfaz | Inter | 400 a 700 | 16 px, interlineado 1.5; títulos de tarjeta `1.0625rem` |
| Entrada | Playfair Display y Great Vibes | 400 | Línea de apoyo y frase manuscrita `clamp(3.6rem, 12vw, 7rem)` |

En el sistema se cargan con `next/font`, sin pedirlas a Google desde el navegador.

### Formas y espacios

| Elemento | Valor |
|---|---|
| Radio general | 8 px |
| Fichas | Píldora, `999px` |
| Alto mínimo de botones | 50 px; campos de 46 px |
| Ancho máximo | 1080 px |
| Barra superior | Fija, con pestañas Salones, Local y Camarero |
| Bordes | Línea de 1 px en tarjetas, sin sombras |
| Cortes de pantalla | 760, 860 y 980 px; 520 px para WhatsApp |

### Portada

Quinta iluminada al atardecer. Título a la izquierda y tarjeta de cristal **¿Qué necesitas hoy?** con tres entradas: busco un salón, tengo un local y soy camarero.

Tarjeta de cristal: degradado blanco de 20 % a 5 % sobre `rgba(14, 10, 7, 0.38)`, desenfoque de 22 px con saturación 1.6, borde blanco al 30 % y sombra `0 26px 60px`. Solo se usa sobre fotos.

### Pantallas

| | |
|---|---|
| ![Salones de TurnoFlash](docs/pantallas/02-salones.jpg)<br/>**Salones.** Filtros por sector, capacidad y tipo de evento | ![Local de TurnoFlash](docs/pantallas/03-local.jpg)<br/>**Local.** Mi propiedad y alertas de turno |
| ![Camarero de TurnoFlash](docs/pantallas/04-camarero.jpg)<br/>**Camarero.** Perfil, disponibilidad y turnos cerca |  |

### Componentes

| Componente | Cómo es |
|---|---|
| **Pestañas** | Tres, con icono y texto; la activa va en tinta oscura |
| **Mapa por sectores** | Quito dibujado de forma esquemática, con pines que se eligen |
| **Contador** | Menos, cifra y más, de 46 px de alto |
| **Fichas** | Opciones de filtro, con relleno al elegir |
| **Tarjeta de turno** | Local, sector, hora, pago por persona y un solo botón |
| **Interruptor de disponibilidad** | Grande y con texto, para usarlo con el pulgar |
| **Aviso legal** | Discreto, siempre junto a la publicación del turno |

### Movimiento

| Qué se mueve | Cuándo | Cómo | Técnica |
|---|---|---|---|
| **Entrada** | Al abrir | 4,1 s: la quinta al atardecer y la frase «Un lugar para decir que sí.» escrita a mano; se puede saltar | CSS · `js/app.js` |
| **Título y tarjeta** | Al terminar la entrada | Las líneas suben en 1,05 s; la tarjeta aparece en 1 s | CSS |
| **Foto de portada** | Al cargar | Acercamiento lento durante 22 s, una sola vez | CSS |
| **Punto de turno activo** | Siempre | Late cada 1,6 s | CSS |
| **Avisos** | Al completar una acción | Mensaje breve de 3,2 s | JS |

- **Curva:** `cubic-bezier(.22, 1, .36, 1)`: arranca rápido y frena suave.
- **Movimiento reducido:** la entrada se muestra fija durante 1,6 s y no hay más movimiento.
- **Rendimiento:** la animación de la portada se detiene cuando sale de la pantalla.

### Agente de WhatsApp

| | |
|---|---|
| ![TurnoFlash en celular](docs/pantallas/celular-portada.jpg) | ![Agente de WhatsApp de TurnoFlash en celular](docs/pantallas/celular-whatsapp.jpg) |

- **Posición:** abajo a la derecha. No oscurece ni tapa la página; el mismo botón abre y cierra.
- **Botón:** círculo de 54 px, verde `#25D366`.
- **Ventana:** 304 × 448 px como máximo, radio de 18 px; en celular, 276 px de ancho.
- **Verde de WhatsApp** `#008069` en la cabecera y en los mensajes de la persona, con texto blanco.
- **Colores de la marca** en el resto: fondo `#FFFFFF`, texto `#14181B`, mensajes del agente `#F3F1EB` y avisos urgentes `#14181B`.
- **Contenido:** menú con opciones y chat con respuestas por palabras clave.

### Celular y accesibilidad

- Se usa completo en celular: las columnas se apilan y los botones conservan su tamaño.
- Todo se maneja con teclado, con foco visible.
- Ningún estado depende solo del color: lleva texto o glifo.
- Las animaciones decorativas no se anuncian a los lectores de pantalla.

### Cómo pasa el diseño al sistema

Estos son los valores del prototipo con los nombres que usa shadcn/ui. Van en `src/app/globals.css`:

```css
:root {
  --background: #F6F5F1;
  --foreground: #14181B;
  --card: #FFFFFF;
  --card-foreground: #14181B;
  --popover: #FFFFFF;
  --popover-foreground: #14181B;
  --primary: #C2410C;
  --primary-foreground: #FFFFFF;
  --secondary: #F6F5F1;
  --secondary-foreground: #14181B;
  --muted: #E4E2DB;
  --muted-foreground: #4D5A61;
  --accent: #F6F5F1;
  --accent-foreground: #14181B;
  --border: #E4E2DB;
  --input: #79858B;
  --ring: #C2410C;
  --radius: 8px;

  /* propios de la marca */
  --marca-alerta-oscura: #9A3412;
  --marca-alerta-fondo: #FFF1E8;
  --marca-éxito: #166534;
  --marca-éxito-fondo: #E8F4EC;
}
```

- Cada componente usa estas variables; ningún color se escribe suelto. Así, cambiar un tono es cambiar una línea.
- Las animaciones en Canvas o WebGL se reutilizan como componentes de cliente que cargan después del texto. No hace falta otra librería.
- El panel no lleva animaciones de portada: ahí importa trabajar rápido.

### Qué se mantiene y qué puede cambiar

**Se mantiene**
- **La portada y su entrada no se modifican:** quedaron aprobadas tal como están.
- Un solo color de alerta; el verde solo confirma.
- Botones altos y una acción principal por tarjeta.
- El aviso legal visible, sin que estorbe.

**Puede cambiar**
- Textos, precios y datos de ejemplo: hoy son ficticios.
- Nombre, logotipo y color de acento, cuando exista una marca real.
- Orden de los filtros y de los campos al publicar un turno.
- El mapa esquemático: puede pasar a un mapa real.

### Registro de cambios de diseño

Cada cambio se anota aquí, con su captura actualizada en `docs/pantallas/`.

| Fecha | Cambio | Motivo |
|---|---|---|
| 2026-12-24 | Se documenta el diseño del prototipo | Punto de partida |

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
| Estilos | Tailwind CSS + shadcn/ui | Los valores del [diseño](#cómo-pasa-el-diseño-al-sistema) pasan a variables del tema |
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

**Inteligencia artificial:** apagada por defecto. Se activa por escrito, después de evaluar riesgos.

El detalle está en [Seguridad](docs/SEGURIDAD.md), [Cumplimiento](docs/CUMPLIMIENTO.md) e [IA](docs/IA.md). Es una guía técnica, no asesoría legal.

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
| **Antes de producción** 🔒 | [Lista obligatoria de seguridad](docs/ANTES-DE-PRODUCCION.md) | Todas las casillas están marcadas, con fecha |

**S0 empezó el 2026-12-24** por pedido de Anthony; el avance está en [Estado](docs/ESTADO.md). Las fases S1 en adelante esperan a que Anthony lo decida o un cliente confirme, y antes se revisan las preguntas de [Decisiones](docs/DECISIONES.md). Hasta entonces solo se usan datos ficticios.

**Fuera de la versión 1:** facturación electrónica, pagos en línea y aplicación móvil nativa.

## Ver el prototipo

```bash
cd docs/prototipo
python -m http.server 8000
```

Abre `http://localhost:8000`.

## Levantar el sistema en local

Necesita Node 24 y Docker Desktop abierto.

```bash
npm install
cp .env.example .env.local      # pega la anon key que muestra el paso siguiente
npx supabase start              # base local: API en :55621, Studio en :55623
npx supabase db reset           # migraciones y datos ficticios
npm run tipos:bd                # regenera src/types/database.ts
npm run dev                     # http://localhost:3007
npm run test:bd                 # pruebas de permisos y RLS
```

Cada prototipo usa puertos propios, así que pueden correr a la vez sin chocar con GymOS. El manual de uso está en [Prototipo](docs/PROTOTIPO.md).

---

Proyecto privado de Anthony L.
