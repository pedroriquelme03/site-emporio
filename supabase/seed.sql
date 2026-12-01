-- =====================================================================
-- Empório: dados iniciais
-- Pode rodar mais de uma vez sem duplicar.
-- Os modelos e peças marcados "(exemplo)" são só para testar o layout:
-- troque pelo conteúdo real ou desative no painel.
-- =====================================================================

-- Categorias ----------------------------------------------------------
insert into public.categorias (slug, nome, descricao, ordem) values
  ('cortinas',   'Cortinas',   'Cortinas sob medida confeccionadas no nosso ateliê.', 1),
  ('persianas',  'Persianas',  'Persianas com acionamento manual ou motorizado.', 2),
  ('moveis',     'Móveis',     'Móveis à pronta entrega no showroom.', 3),
  ('decoracao',  'Decoração',  'Objetos e peças de decoração para finalizar o ambiente.', 4),
  ('sob_medida', 'Sob medida', 'Fabricamos em tamanho especial e personalizado.', 5)
on conflict (slug) do update set nome = excluded.nome, ordem = excluded.ordem;

-- Tecidos -------------------------------------------------------------
insert into public.tecidos (slug, nome, explicacao, icone, ordem) values
  ('decorativo', 'Decorativo',
   'Prioriza a estética: textura, trama e caimento. Deixa passar parte da luz e traz privacidade sem escurecer o ambiente por completo.',
   'sparkles', 1),
  ('tela-solar', 'Tela solar',
   'Tecido técnico que filtra a luz e reduz o calor, mantendo a visão para o lado de fora. Indicado para salas, escritórios e varandas.',
   'sun', 2),
  ('blackout', 'Blackout',
   'Bloqueia a entrada de luz. Indicado para quartos, home theaters e ambientes que precisam de escurecimento.',
   'moon', 3)
on conflict (slug) do update set nome = excluded.nome, explicacao = excluded.explicacao, icone = excluded.icone, ordem = excluded.ordem;

-- Acionamentos --------------------------------------------------------
insert into public.acionamentos (slug, nome, explicacao, ordem) values
  ('manual', 'Manual',
   'Simples, prático e durável: corrente, cordão, bastão ou deslizamento direto no trilho.', 1),
  ('motorizado', 'Motorizado',
   'Motor silencioso acionado por controle remoto, interruptor ou aplicativo. Permite programar horários.', 2)
on conflict (slug) do update set nome = excluded.nome, explicacao = excluded.explicacao, ordem = excluded.ordem;

-- Modelos de exemplo (2 por categoria) --------------------------------
insert into public.modelos (categoria_id, nome, slug, descricao_curta, descricao, destaque, ordem)
select c.id, v.nome, v.slug, v.curta, v.descr, v.destaque, v.ordem
from (values
  ('cortinas', 'Cortina Wave (exemplo)', 'cortina-wave',
   'Ondas contínuas e uniformes no trilho.',
   'A cortina wave forma ondas uniformes de ponta a ponta, presas a um trilho próprio. O caimento fica leve e alinhado, aberta ou fechada.' || chr(10) || chr(10) || '[[PREENCHER: descrição do modelo pela loja]]',
   true, 1),
  ('cortinas', 'Cortina Prega Americana (exemplo)', 'cortina-prega-americana',
   'Pregas triplas no topo, caimento encorpado.',
   'A prega americana agrupa o tecido em pregas triplas costuradas, com volume e caimento clássico.' || chr(10) || chr(10) || '[[PREENCHER: descrição do modelo pela loja]]',
   false, 2),
  ('persianas', 'Persiana Rolô (exemplo)', 'persiana-rolo',
   'Linhas retas e discretas, com controle da luz.',
   'O tecido enrola em um tubo no topo da janela. Ocupa pouco espaço e pode ser feita em tecido decorativo, tela solar ou blackout.' || chr(10) || chr(10) || '[[PREENCHER: descrição do modelo pela loja]]',
   true, 1),
  ('persianas', 'Persiana Double Vision (exemplo)', 'persiana-double-vision',
   'Faixas alternadas que regulam a luz.',
   'Faixas translúcidas e opacas se sobrepõem: basta ajustar para deixar passar mais ou menos luz, mantendo a privacidade.' || chr(10) || chr(10) || '[[PREENCHER: descrição do modelo pela loja]]',
   false, 2)
) as v(cat, nome, slug, curta, descr, destaque, ordem)
join public.categorias c on c.slug = v.cat
on conflict (categoria_id, slug) do nothing;

-- Tecidos de cada modelo (observação = tipo de prega / detalhe)
insert into public.modelo_tecidos (modelo_id, tecido_id, observacao, ordem)
select m.id, t.id, v.obs, v.ordem
from (values
  ('cortina-wave', 'decorativo', 'Prega wave', 1),
  ('cortina-wave', 'blackout', 'Prega wave, forro blackout', 2),
  ('cortina-prega-americana', 'decorativo', 'Prega americana', 1),
  ('cortina-prega-americana', 'blackout', 'Prega americana', 2),
  ('persiana-rolo', 'decorativo', null, 1),
  ('persiana-rolo', 'tela-solar', null, 2),
  ('persiana-rolo', 'blackout', null, 3),
  ('persiana-double-vision', 'decorativo', null, 1),
  ('persiana-double-vision', 'blackout', null, 2)
) as v(modelo, tecido, obs, ordem)
join public.modelos m on m.slug = v.modelo
join public.tecidos t on t.slug = v.tecido
on conflict (modelo_id, tecido_id) do nothing;

insert into public.modelo_acionamentos (modelo_id, acionamento_id, ordem)
select m.id, a.id, a.ordem
from public.modelos m cross join public.acionamentos a
where m.slug in ('cortina-wave', 'cortina-prega-americana', 'persiana-rolo', 'persiana-double-vision')
on conflict (modelo_id, acionamento_id) do nothing;

-- Peças de exemplo (2 por categoria) ----------------------------------
insert into public.pecas (categoria_id, nome, slug, descricao, dimensoes, tipo, grupo, fornecedor_interno, destaque, ordem)
select c.id, v.nome, v.slug, v.descr, v.dim, v.tipo, v.grupo, v.forn, v.destaque, v.ordem
from (values
  ('moveis', 'Poltrona (exemplo)', 'poltrona-exemplo',
   '[[PREENCHER: descrição da peça]]', 'L 80 × P 85 × A 90 cm', 'pronta_entrega', 'Poltronas', 'Fornecedor A (exemplo)', true, 1),
  ('moveis', 'Mesa lateral (exemplo)', 'mesa-lateral-exemplo',
   '[[PREENCHER: descrição da peça]]', 'Ø 50 × A 55 cm', 'pronta_entrega', 'Mesas', 'Fornecedor B (exemplo)', false, 2),
  ('decoracao', 'Vaso (exemplo)', 'vaso-exemplo',
   '[[PREENCHER: descrição da peça]]', 'Ø 20 × A 35 cm', 'pronta_entrega', 'Vasos', 'Fornecedor C (exemplo)', true, 1),
  ('decoracao', 'Luminária de mesa (exemplo)', 'luminaria-exemplo',
   '[[PREENCHER: descrição da peça]]', 'A 60 cm', 'pronta_entrega', 'Luminárias', 'Fornecedor C (exemplo)', false, 2),
  ('sob_medida', 'Poltrona sob medida (exemplo)', 'poltrona-sob-medida-exemplo',
   'Fabricamos em tamanho especial e personalizado. [[PREENCHER: descrição]]', 'Medidas sob consulta', 'sob_medida', 'Poltronas', 'Fornecedor A (exemplo)', false, 1),
  ('sob_medida', 'Sofá sob medida (exemplo)', 'sofa-sob-medida-exemplo',
   'Fabricamos em tamanho especial e personalizado. [[PREENCHER: descrição]]', 'Medidas sob consulta', 'sob_medida', 'Sofás', 'Fornecedor B (exemplo)', false, 2)
) as v(cat, nome, slug, descr, dim, tipo, grupo, forn, destaque, ordem)
join public.categorias c on c.slug = v.cat
on conflict (slug) do nothing;

-- Serviços ------------------------------------------------------------
insert into public.servicos (nome, slug, descricao_curta, descricao, ordem) values
  ('Lavagem de cortinas', 'lavagem-de-cortinas',
   'Lavagem cuidadosa, respeitando o tecido e o caimento original.',
   'Retiramos, lavamos e reinstalamos suas cortinas. Cada tecido recebe o processo indicado para ele, preservando cor, textura e caimento.', 1),
  ('Higienização', 'higienizacao',
   'Remoção de poeira, ácaros e manchas de cortinas e persianas.',
   'Higienização para cortinas e persianas que não podem ou não precisam ser lavadas, devolvendo a aparência e a limpeza do produto.', 2),
  ('Manutenção de cortinas', 'manutencao-de-cortinas',
   'Ajustes e reparos em trilhos, ganchos, barras e costuras.',
   'Corrigimos trilhos travando, ganchos soltos, barras desalinhadas e costuras abertas, para a sua cortina voltar a funcionar e cair bem.', 3),
  ('Manutenção de persianas', 'manutencao-de-persianas',
   'Troca de cordões, correntes, mecanismos e ajustes.',
   'Reparo de mecanismos, troca de cordões e correntes, ajuste de tubos e lâminas e revisão de motores.', 4),
  ('Instalação', 'instalacao',
   'Feita pela nossa equipe própria e uniformizada.',
   'A instalação é feita pela nossa própria equipe, com cuidado com o seu ambiente, limpeza ao final e conferência de cada detalhe.', 5)
on conflict (slug) do nothing;

-- Textos editáveis ----------------------------------------------------
insert into public.config_site (chave, rotulo, formato, valor, ajuda, ordem) values
  ('endereco', 'Endereço', 'texto', 'Av. José Maria de Brito, 2094 · Jardim Princesa Diana · Foz do Iguaçu · PR', 'Aparece no rodapé, no Sobre e no Google.', 1),
  ('horario', 'Horário de atendimento', 'texto_longo', '[[PREENCHER: horário de atendimento]]', 'Uma linha por dia ou faixa. Ex.: Seg a sex · 9h às 18h', 2),
  ('whatsapp', 'WhatsApp (só números, com 55 e DDD)', 'texto', '554535264647', 'Número que recebe os orçamentos.', 3),
  ('telefone', 'Telefone exibido', 'texto', '(45) 3526-4647', null, 4),
  ('instagram', 'Instagram (@)', 'texto', '@emporiodascortinasemoveis', null, 5),
  ('ano_fundacao', 'Ano de fundação', 'texto', '[[PREENCHER: ano de fundação]]', 'Só o ano, ex.: 2005.', 6),
  ('sobre_resumo', 'Sobre nós: texto principal', 'markdown', '[[PREENCHER: texto institucional (quem somos, especialidades)]]', 'Primeiro bloco da página Sobre nós.', 7),
  ('historia', 'Nossa história', 'markdown', '[[PREENCHER: história da loja]]', null, 8),
  ('garantia', 'Termos da garantia', 'markdown', '[[PREENCHER: termos da garantia]]', 'Aparece em Serviços e na página Garantia.', 9)
on conflict (chave) do nothing;
