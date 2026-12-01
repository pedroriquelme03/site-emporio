-- =====================================================================
-- Dar acesso ao painel para alguém da equipe
-- 1. Convide a pessoa em Authentication > Users > Invite user
-- 2. Troque o e-mail, o nome e o papel abaixo e rode no SQL Editor
--    papel: 'admin' (tudo) ou 'editor' (só o blog)
-- =====================================================================

insert into public.admins (user_id, email, nome, papel)
select id, email, 'Nome da pessoa', 'admin'
from auth.users
where email = 'troque@pelo-email.com'
on conflict (user_id) do update set papel = excluded.papel, nome = excluded.nome;
