-- Seed de DESARROLLO con datos ficticios. Nunca cargar datos reales aquí.
-- Se ejecuta con `npx supabase db reset`. Contraseña de todas las cuentas: Demo12345!

insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change, email_change_token_new
) values (
  '00000000-0000-0000-0000-000000000000', '22222222-2222-2222-2222-222222222222',
  'authenticated', 'authenticated', 'admin@turnoflash.test',
  crypt('Demo12345!', gen_salt('bf')), now(),
  '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', ''
);
insert into auth.identities (
  id, user_id, provider_id, identity_data, provider, created_at, updated_at, last_sign_in_at
) values (
  gen_random_uuid(), '22222222-2222-2222-2222-222222222222', '22222222-2222-2222-2222-222222222222',
  '{"sub":"22222222-2222-2222-2222-222222222222","email":"admin@turnoflash.test","email_verified":true}',
  'email', now(), now(), now()
);
insert into cuentas (id, tipo, nombre, estado) values ('22222222-2222-2222-2222-222222222222', 'admin', 'Administración Demo', 'activa');
