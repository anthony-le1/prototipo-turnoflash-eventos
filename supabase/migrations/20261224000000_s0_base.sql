-- S0 · Cimientos: migración base de TurnoFlash (plataforma de turnos para eventos)
-- Modelo por cuenta: los datos se separan por cuenta_id = auth.uid() (docs/BASE-DE-DATOS.md).
-- Adaptada de la migración base de GymOS. Cuentas, auditoría, consentimientos y límites.

-- ============================================================
-- cuentas (reemplaza a perfiles; id = auth.users.id)
-- ============================================================
create table cuentas (
  id uuid primary key references auth.users(id) on delete cascade,
  tipo text not null check (tipo in ('local', 'camarero', 'moderacion', 'admin')),
  nombre text not null check (length(btrim(nombre)) between 1 and 120),
  celular text check (celular ~ '^[0-9]{9,15}$'),
  celular_verificado_en timestamptz,
  estado text not null default 'en_revision'
    check (estado in ('activa', 'en_revision', 'suspendida')),
  creado_en timestamptz not null default now()
);
comment on table cuentas is 'Una fila por usuario. Tipo: local, camarero, moderacion, admin. El tipo y el estado solo cambian mediante funciones.';

-- ============================================================
-- intentos_login (bloqueo tras 3 intentos; lo usa el Auth Hook en S1)
-- ============================================================
create table intentos_login (
  correo text primary key,
  intentos int not null default 0,
  bloqueado_hasta timestamptz,
  actualizado_en timestamptz not null default now()
);

-- ============================================================
-- auditoria (solo insert, desde funciones)
-- ============================================================
create table auditoria (
  id uuid primary key default gen_random_uuid(),
  cuenta_id uuid references cuentas(id),
  accion text not null,
  tabla text not null,
  registro_id uuid,
  detalle jsonb,
  creado_en timestamptz not null default now()
);
create index auditoria_fecha_idx on auditoria (creado_en desc);
comment on table auditoria is 'Bitácora de operaciones sensibles. Solo la escribe registrar_auditoria(); sin update ni delete.';

-- ============================================================
-- limites_peticiones
-- ============================================================
create table limites_peticiones (
  clave text not null,
  ventana_inicio timestamptz not null,
  conteo int not null default 0,
  primary key (clave, ventana_inicio)
);

-- ============================================================
-- consentimientos (LOPDP: uno por finalidad, nunca premarcado)
-- ============================================================
create table consentimientos (
  id uuid primary key default gen_random_uuid(),
  cuenta_id uuid references cuentas(id),
  titular_tipo text not null,
  titular_id uuid not null,
  finalidad text not null,
  version_politica text not null,
  canal text not null check (canal in ('web', 'whatsapp')),
  aceptado_en timestamptz not null default now(),
  retirado_en timestamptz
);
create index consentimientos_titular_idx on consentimientos (titular_id);

-- ============================================================
-- Funciones de sesión (docs/SEGURIDAD.md §1)
-- ============================================================
create function mi_cuenta() returns uuid
language sql stable security definer set search_path = '' as $$
  select id from public.cuentas
  where id = (select auth.uid()) and estado = 'activa'
$$;

create function mi_tipo() returns text
language sql stable security definer set search_path = '' as $$
  select tipo from public.cuentas
  where id = (select auth.uid()) and estado = 'activa'
$$;

revoke execute on function mi_cuenta() from public, anon;
revoke execute on function mi_tipo() from public, anon;
grant execute on function mi_cuenta() to authenticated;
grant execute on function mi_tipo() to authenticated;

create function registrar_auditoria(
  p_accion text, p_tabla text, p_registro_id uuid, p_detalle jsonb default null
) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if public.mi_cuenta() is null then
    raise exception 'Sin sesión válida' using errcode = '42501';
  end if;
  insert into public.auditoria (cuenta_id, accion, tabla, registro_id, detalle)
  values ((select auth.uid()), p_accion, p_tabla, p_registro_id, p_detalle);
end;
$$;
revoke execute on function registrar_auditoria(text, text, uuid, jsonb) from public, anon, authenticated;

create function consumir_cuota(p_clave text, p_limite int, p_ventana_segundos int)
returns boolean
language plpgsql security definer set search_path = '' as $$
declare
  v_inicio timestamptz := to_timestamp(
    floor(extract(epoch from now()) / p_ventana_segundos) * p_ventana_segundos
  );
  v_conteo int;
begin
  insert into public.limites_peticiones (clave, ventana_inicio, conteo)
  values (p_clave, v_inicio, 1)
  on conflict (clave, ventana_inicio)
    do update set conteo = public.limites_peticiones.conteo + 1
  returning conteo into v_conteo;
  return v_conteo <= p_limite;
end;
$$;
revoke execute on function consumir_cuota(text, int, int) from public, anon, authenticated;

-- ============================================================
-- Row Level Security
-- ============================================================
-- Cada quien ve su cuenta; moderación y administración ven todas
alter table cuentas enable row level security;
create policy cuentas_lectura on cuentas for select to authenticated
  using (
    id = (select auth.uid())
    or (select mi_tipo()) in ('moderacion', 'admin')
  );

alter table intentos_login enable row level security;
alter table limites_peticiones enable row level security;

alter table auditoria enable row level security;
create policy auditoria_admin on auditoria for select to authenticated
  using ((select mi_tipo()) = 'admin');

alter table consentimientos enable row level security;
create policy consentimientos_propios on consentimientos for select to authenticated
  using (cuenta_id = (select mi_cuenta()));

-- ============================================================
-- Permisos: segunda barrera además de RLS (como GymOS)
-- ============================================================
-- anon no toca ninguna tabla: la web pública leerá solo vistas web_* (S2)
revoke all on all tables in schema public from anon;
revoke all on all sequences in schema public from anon;
alter default privileges in schema public revoke all on tables from anon;
alter default privileges in schema public revoke all on sequences from anon;

-- Nada se borra desde la API, y quien tiene sesión no crea llaves ni disparadores
revoke delete, truncate, references, trigger on all tables in schema public from authenticated;
alter default privileges in schema public
  revoke delete, truncate, references, trigger on tables from authenticated;

revoke insert, update on auditoria, consentimientos, cuentas from authenticated;
