-- Pruebas de permisos y RLS de TurnoFlash (S0). No dejan datos: terminan en rollback.
-- Ejecutar con: npm run test:bd
begin;

do $$
declare
  v_lista text;
  t record;
  v_filas bigint;
  v_local uuid := gen_random_uuid();
  v_camarero uuid := gen_random_uuid();
begin
  -- 1. RLS en todas las tablas (SEGURIDAD.md §1)
  select string_agg(relname, ', ') into v_lista from pg_class
  where relnamespace = 'public'::regnamespace and relkind in ('r', 'p') and not relrowsecurity;
  assert v_lista is null, 'Tablas sin RLS: ' || v_lista;

  -- 2. Nada se borra desde la API
  select string_agg(distinct table_name, ', ') into v_lista
  from information_schema.role_table_grants
  where table_schema = 'public' and grantee in ('anon', 'authenticated', 'PUBLIC')
    and privilege_type in ('DELETE', 'TRUNCATE');
  assert v_lista is null, 'Permiso de borrado en: ' || v_lista;

  -- 3. anon solo podrá leer vistas web_*
  select string_agg(distinct table_name || ' (' || privilege_type || ')', ', ') into v_lista
  from information_schema.role_table_grants
  where table_schema = 'public' and grantee in ('anon', 'PUBLIC')
    and not (privilege_type = 'SELECT' and table_name like 'web\_%');
  assert v_lista is null, 'Permisos de más para anon: ' || v_lista;

  -- 4. Ninguna función se puede llamar sin sesión (lista cerrada, vacía en S0)
  select string_agg(p.proname, ', ') into v_lista from pg_proc p
  where p.pronamespace = 'public'::regnamespace and p.prorettype <> 'trigger'::regtype
    and has_function_privilege('anon', p.oid, 'execute');
  assert v_lista is null, 'Funciones abiertas a anon: ' || v_lista;

  -- 5. Toda función con permisos elevados fija su search_path
  select string_agg(proname, ', ') into v_lista from pg_proc
  where pronamespace = 'public'::regnamespace and prosecdef
    and not coalesce(array_to_string(proconfig, ',') like '%search_path%', false);
  assert v_lista is null, 'Funciones sin search_path: ' || v_lista;

  -- 6. Funciones internas: el cliente con sesión no las llama
  assert not has_function_privilege('authenticated', 'registrar_auditoria(text,text,uuid,jsonb)', 'execute'),
    'authenticated puede escribir auditoría a mano';
  assert not has_function_privilege('authenticated', 'consumir_cuota(text,int,int)', 'execute'),
    'authenticated puede gastar cuotas a mano';

  -- 7. Una cuenta sin perfil no ve ninguna fila
  perform set_config('request.jwt.claims',
    json_build_object('sub', gen_random_uuid(), 'role', 'authenticated')::text, true);
  for t in
    select tablename from pg_tables where schemaname = 'public' and tablename <> 'modulos'
  loop
    set local role authenticated;
    begin
      execute format('select count(*) from public.%I', t.tablename) into v_filas;
    exception when insufficient_privilege then
      v_filas := 0;
    end;
    reset role;
    assert v_filas = 0, format('Una cuenta sin perfil ve %s filas de %s', v_filas, t.tablename);
  end loop;

  -- 8. Un camarero no ve la cuenta de otro ni la auditoría
  insert into auth.users (id, email) values (v_local, 'local@example.com'), (v_camarero, 'camarero@example.com');
  insert into cuentas (id, tipo, nombre, estado) values
    (v_local, 'local', 'Local de prueba', 'activa'),
    (v_camarero, 'camarero', 'Camarero de prueba', 'activa');
  insert into auditoria (cuenta_id, accion, tabla) values (v_local, 'prueba', 'cuentas');

  perform set_config('request.jwt.claims',
    json_build_object('sub', v_camarero, 'role', 'authenticated')::text, true);
  set local role authenticated;
  select count(*) into v_filas from cuentas;
  assert v_filas = 1, 'Un camarero ve otras cuentas';
  select count(*) into v_filas from auditoria;
  assert v_filas = 0, 'Un camarero ve la auditoría';
  begin
    update cuentas set tipo = 'admin' where id = v_camarero;
    assert false, 'Un camarero se cambia a admin';
  exception when insufficient_privilege then null;
  end;
  begin
    insert into auditoria (accion, tabla) values ('falsa', 'x');
    assert false, 'El cliente escribe auditoría directamente';
  exception when insufficient_privilege then null;
  end;
  reset role;

  -- 9. Una cuenta suspendida no pasa por mi_cuenta()
  update cuentas set estado = 'suspendida' where id = v_local;
  perform set_config('request.jwt.claims',
    json_build_object('sub', v_local, 'role', 'authenticated')::text, true);
  set local role authenticated;
  assert mi_cuenta() is null, 'Una cuenta suspendida conserva la sesión de datos';
  reset role;

  -- 10. anon no lee tablas
  perform set_config('request.jwt.claims', '{"role":"anon"}', true);
  set local role anon;
  begin
    perform 1 from cuentas;
    assert false, 'anon lee cuentas';
  exception when insufficient_privilege then null;
  end;
  reset role;
end;
$$;

select 'ok: seguridad';
rollback;
