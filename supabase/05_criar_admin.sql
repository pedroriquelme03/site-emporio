-- =====================================================================
-- Empório das Cortinas — 05: dar acesso ao painel
--
-- 1. No Supabase, vá em Authentication > Users > Add user > Create new user.
--    Informe e-mail e senha e marque "Auto Confirm User".
-- 2. Troque o e-mail abaixo e rode este arquivo.
--    papel 'admin'  = acesso total
--    papel 'editor' = só o blog (ex.: Júlia)
-- =====================================================================

insert into public.admins (user_id, email, nome, papel)
select id, email, 'Administrador', 'admin'
  from auth.users
 where email = 'TROQUE-PELO-EMAIL@exemplo.com'
on conflict (user_id) do update set papel = excluded.papel, nome = excluded.nome;

-- Exemplo para a Júlia (editora do blog):
-- insert into public.admins (user_id, email, nome, papel)
-- select id, email, 'Júlia', 'editor' from auth.users where email = 'email-da-julia@exemplo.com'
-- on conflict (user_id) do update set papel = excluded.papel, nome = excluded.nome;

-- Conferir quem tem acesso:
select a.email, a.nome, a.papel from public.admins a order by a.papel, a.email;
