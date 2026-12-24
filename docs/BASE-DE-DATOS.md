# Base de datos de TurnoFlash

Diseño propuesto para PostgreSQL en Supabase. Todavía no hay migraciones. Vuelve al [README](../README.md).

## Convenciones

- Llave primaria `uuid default gen_random_uuid()`.
- Los datos se separan por `cuenta_id`, que es el usuario autenticado.
- Dinero en `numeric(10,2)`; momentos en `timestamptz`; días en `date`. Zona horaria del negocio: `America/Guayaquil`.
- Nombres en español y `snake_case`.
- Los catálogos usan `activo`; los movimientos usan `anulado`, `motivo_anulacion`, `anulado_por` y `anulado_en`.
- El precio se copia al registrar la operación, para que un cambio de tarifa no altere el historial.

## Tablas comunes

| Tabla | Contenido |
|---|---|
| **cuentas** | Ver la tabla propia más abajo: reemplaza a `perfiles` |
| **consentimientos** | titular, finalidad, version_politica, aceptado_en, retirado_en |
| **auditoria** | cuenta_id, accion, tabla, registro_id, detalle jsonb, creado_en — **solo insert, desde funciones**; definición en Seguridad §4 |
| **limites_peticiones** | clave, contador, ventana_inicio |
| **avisos** | tipo, canal, destinatario, datos, clave_unica, estado, intentos, enviado_en |
| **conversaciones / mensajes** | Historial del agente y estado `bot` o `humano`; `wa_message_id` único |

## Tablas propias

| Tabla | Campos principales |
|---|---|
| **cuentas** | id (= auth.users.id), tipo (`local` / `camarero` / `moderacion` / `admin`), nombre, celular, celular_verificado_en, estado (`activa` / `en_revision` / `suspendida`) |
| **sectores** | nombre, zona, latitud, longitud |
| **camareros** | cuenta_id (llave primaria), sector_id, anios_experiencia, disponible, mayor_de_edad_declarado_en |
| **camarero_zonas** | camarero_id, sector_id |
| **hojas_vida** | camarero_id, archivo (bucket privado), subido_en |
| **propiedades** | cuenta_id, nombre, tipo, sector_id, capacidad, precio_desde, descripcion, estado_revision |
| **propiedad_fotos** | propiedad_id, url, orden |
| **alertas** | propiedad_id, periodo tstzrange, cupo, aceptados, tarifa, requisitos text[], estado (`abierta` / `completa` / `cerrada` / `cancelada`) |
| **postulaciones** | alerta_id, camarero_id, periodo tstzrange, estado (`enviada` / `aceptada` / `rechazada` / `retirada` / `cumplida` / `no_asistio`) |
| **contactos_salon** | propiedad_id, nombre, celular, fecha_evento, mensaje, consentimiento_id |
| **reportes** | reportante_id, reportado_id, motivo, estado |
| **notificaciones** | cuenta_id, alerta_id, canal, estado, enviada_en |

## Relaciones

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

## La regla principal, en la base

> Un turno nunca acepta más camareros que los requeridos, y un camarero no acepta dos turnos que se cruzan.

Las restricciones de abajo necesitan la extensión `btree_gist`:

```sql
create extension if not exists btree_gist;

-- Un camarero no acepta dos turnos que se cruzan
alter table postulaciones add constraint camarero_sin_cruce
  exclude using gist (camarero_id with =, periodo with &&)
  where (estado = 'aceptada');

create function aceptar_postulacion(p_postulacion uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare v_alerta uuid;
begin
  select po.alerta_id into v_alerta
  from public.postulaciones po
  join public.alertas al on al.id = po.alerta_id
  join public.propiedades pr on pr.id = al.propiedad_id
  where po.id = p_postulacion and po.estado = 'enviada'
    and pr.cuenta_id = (select auth.uid())
  for update of po;
  if v_alerta is null then raise exception 'Postulación no disponible'; end if;

  update public.alertas
  set aceptados = aceptados + 1,
      estado = case when aceptados + 1 = cupo then 'completa' else estado end
  where id = v_alerta and estado = 'abierta' and aceptados < cupo;
  if not found then raise exception 'El turno ya está completo'; end if;

  update public.postulaciones set estado = 'aceptada' where id = p_postulacion;
end $$;
```

Solo el dueño del local puede aceptar, el cupo no se pasa y los turnos cruzados se rechazan. Si algo falla, no se guarda nada.

## Funciones

El dinero, el stock y los cupos solo cambian mediante funciones. Cada una valida el rol, aplica la regla y escribe en `auditoria`.

| Función | Qué hace |
|---|---|
| `publicar_alerta(datos)` | Valida la propiedad y encola avisos a la zona |
| `postular(alerta)` | Una postulación por camarero y alerta |
| `aceptar_postulacion(postulacion)` | Toma un cupo de forma segura |
| `retirar_postulacion(postulacion)` | Libera el cupo y vuelve a abrir la alerta |
| `cerrar_alertas_vencidas()` | Tarea cada 15 minutos |
| `suspender_cuenta(cuenta, motivo)` | Solo moderación; queda en auditoría |

## Permisos (RLS)

RLS va activado en todas las tablas desde su creación. Ejemplo del patrón:

```sql
alter table postulaciones enable row level security;

-- El camarero ve las suyas
create policy postulaciones_camarero on postulaciones for select
  using (camarero_id = (select auth.uid()));

-- El local ve las que llegan a sus alertas
create policy postulaciones_local on postulaciones for select
  using (exists (
    select 1 from alertas a join propiedades p on p.id = a.propiedad_id
    where a.id = postulaciones.alerta_id and p.cuenta_id = (select auth.uid())
  ));

-- Sin políticas de insert, update ni delete: solo cambian mediante funciones
```

`camareros.cuenta_id` es también su llave primaria, por eso `camarero_id` coincide con `auth.uid()`.

- Las vistas públicas `web_*` exponen solo columnas elegidas, sin costos ni datos personales.
- El usuario `anon` no lee ninguna tabla directamente.
- Toda función `security definer` fija su `search_path` y revoca `execute` a `public`.

## Tareas programadas

| Cuándo | Qué hace |
|---|---|
| Cada minuto | `enviar-avisos` toma los avisos pendientes; `clave_unica` evita duplicados |
| Cada día, 03:00 | Respaldo cifrado con `pg_dump` fuera de Supabase |
| Cada día, 04:00 | Limpieza: vencimientos, direcciones IP y datos que ya cumplieron su plazo |

## Pruebas mínimas

- Dos operaciones simultáneas no rompen la regla principal.
- Una cuenta no lee ni modifica datos de otra.
- Cada rol accede solo a lo que indica la tabla de roles del README.
- Una función pública con token vencido o usado no devuelve datos.
