-- Dados SÓ para o modo demonstração (next dev sem Supabase configurado).
-- Fotos: as do catálogo da Black Friday que já estão em public/. Não vai para o banco de verdade.

insert into public.pecas (categoria_id, nome, slug, descricao, dimensoes, tipo, grupo, fornecedor_interno, destaque, ordem)
select c.id, v.nome, v.slug, 'Peça de demonstração.', v.dim, v.tipo, v.grupo, 'Fornecedor demo', v.destaque, v.ordem
from (values
  ('moveis', 'Sofá três lugares (demo)', 'sofa-demo', 'L 220 × P 95 × A 85 cm', 'pronta_entrega', 'Sofás', true, 3),
  ('moveis', 'Poltrona de leitura (demo)', 'poltrona-leitura-demo', 'L 75 × P 80 × A 95 cm', 'pronta_entrega', 'Poltronas', false, 4),
  ('moveis', 'Aparador (demo)', 'aparador-demo', 'L 160 × P 40 × A 80 cm', 'pronta_entrega', 'Aparadores', false, 5),
  ('moveis', 'Banqueta (demo)', 'banqueta-demo', 'Ø 40 × A 75 cm', 'pronta_entrega', 'Banquetas', false, 6),
  ('moveis', 'Sofá vendido (demo)', 'sofa-vendido-demo', 'L 200 cm', 'pronta_entrega', 'Sofás', false, 7),
  ('decoracao', 'Vaso de cerâmica (demo)', 'vaso-ceramica-demo', 'Ø 25 × A 40 cm', 'pronta_entrega', 'Vasos', false, 3),
  ('decoracao', 'Abajur (demo)', 'abajur-demo', 'A 55 cm', 'pronta_entrega', 'Luminárias', false, 4),
  ('sob_medida', 'Poltrona com braço (demo)', 'poltrona-braco-sob-medida-demo', 'Medidas sob consulta', 'sob_medida', 'Poltronas', false, 3),
  ('sob_medida', 'Aparador sob medida (demo)', 'aparador-sob-medida-demo', 'Medidas sob consulta', 'sob_medida', 'Aparadores', false, 4)
) as v(cat, nome, slug, dim, tipo, grupo, destaque, ordem)
join public.categorias c on c.slug = v.cat
on conflict (slug) do nothing;

update public.pecas set status = 'vendido' where slug = 'sofa-vendido-demo';

insert into public.fotos (entidade_tipo, entidade_id, url, tipo, alt, ordem)
select 'peca', p.id::text, '/black-friday-2026/img/' || v.img || '.jpg', 'produto', p.nome, v.ordem
from (values
  ('poltrona-exemplo', '011', 0), ('poltrona-exemplo', '016', 1),
  ('mesa-lateral-exemplo', '123', 0),
  ('vaso-exemplo', '031', 0),
  ('luminaria-exemplo', '057', 0),
  ('poltrona-sob-medida-exemplo', '036', 0),
  ('sofa-sob-medida-exemplo', '032', 0),
  ('sofa-demo', '010', 0), ('sofa-demo', '012', 1),
  ('poltrona-leitura-demo', '037', 0),
  ('aparador-demo', '005', 0),
  ('banqueta-demo', '096', 0),
  ('sofa-vendido-demo', '033', 0),
  ('vaso-ceramica-demo', '112', 0),
  ('abajur-demo', '106', 0),
  ('poltrona-braco-sob-medida-demo', '016', 0),
  ('aparador-sob-medida-demo', '044', 0)
) as v(slug, img, ordem)
join public.pecas p on p.slug = v.slug;

-- Fotos dos modelos (sem fotos reais de cortina ainda: usa peças só para testar galeria e filtros)
insert into public.fotos (entidade_tipo, entidade_id, url, tipo, alt, legenda, tecido_utilizado, ordem)
select 'modelo', m.id::text, '/black-friday-2026/img/' || v.img || '.jpg', v.tipo, m.nome || ' (foto de teste)', v.legenda, v.tecido, v.ordem
from (values
  ('cortina-wave', '010', 'ambientado', 'Sala de estar (foto de teste)', 'Decorativo', 0),
  ('cortina-wave', '012', 'ambientado', 'Quarto (foto de teste)', 'Blackout', 1),
  ('cortina-wave', '005', 'produto', 'Detalhe da prega (foto de teste)', 'Decorativo', 2),
  ('persiana-rolo', '044', 'ambientado', 'Escritório (foto de teste)', 'Tela solar', 0),
  ('persiana-rolo', '094', 'produto', 'Detalhe do tubo (foto de teste)', 'Tela solar', 1)
) as v(slug, img, tipo, legenda, tecido, ordem)
join public.modelos m on m.slug = v.slug;

update public.modelos set acabamentos = 'Bandô em tecido ou alumínio. [[PREENCHER: acabamentos reais]]' where slug = 'persiana-rolo';

-- Publica os posts de exemplo só na demonstração
update public.posts set ativo = true, publicado_em = now() - interval '1 day', autor = 'Equipe Empório (demo)';
