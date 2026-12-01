-- =====================================================================
-- Empório das Cortinas — 04: dados iniciais
-- Categorias, opções técnicas, modelos de cortinas e persianas e serviços.
-- Tudo pode ser editado ou apagado depois pelo painel (/admin).
-- Pode rodar mais de uma vez: não duplica.
-- Móveis e decoração NÃO são criados aqui: serão cadastrados com o estoque.
-- =====================================================================

-- ---------------- Categorias ----------------
insert into public.categorias (tipo, nome, slug, ordem) values
  ('movel', 'Sofás', 'sofas', 1),
  ('movel', 'Poltronas', 'poltronas', 2),
  ('movel', 'Mesas de jantar', 'mesas-de-jantar', 3),
  ('movel', 'Mesas de centro e laterais', 'mesas-de-centro-e-laterais', 4),
  ('movel', 'Cadeiras', 'cadeiras', 5),
  ('movel', 'Banquetas', 'banquetas', 6),
  ('movel', 'Aparadores e buffets', 'aparadores-e-buffets', 7),
  ('movel', 'Racks e estantes', 'racks-e-estantes', 8),
  ('movel', 'Camas e cabeceiras', 'camas-e-cabeceiras', 9),
  ('movel', 'Espelhos', 'espelhos', 10),
  ('decoracao', 'Vasos e cachepôs', 'vasos-e-cachepos', 1),
  ('decoracao', 'Esculturas e objetos', 'esculturas-e-objetos', 2),
  ('decoracao', 'Luminárias', 'luminarias', 3),
  ('decoracao', 'Tapetes', 'tapetes', 4),
  ('decoracao', 'Almofadas e mantas', 'almofadas-e-mantas', 5),
  ('decoracao', 'Quadros', 'quadros', 6),
  ('decoracao', 'Bandejas e centros de mesa', 'bandejas-e-centros-de-mesa', 7),
  ('decoracao', 'Plantas permanentes', 'plantas-permanentes', 8),
  ('cortina', 'Cortinas de tecido', 'cortinas-de-tecido', 1),
  ('persiana', 'Persianas de enrolar', 'persianas-de-enrolar', 1),
  ('persiana', 'Persianas de lâminas', 'persianas-de-laminas', 2),
  ('persiana', 'Persianas especiais', 'persianas-especiais', 3)
on conflict (tipo, slug) do nothing;

-- ---------------- Opções técnicas ----------------
insert into public.opcoes (grupo, subtipo, nome, descricao, ordem) values
  ('tecido', 'decorativo', 'Tecido decorativo',
   'Tecidos com textura, trama e caimento pensados para compor o ambiente. Filtram parte da luz e trazem privacidade sem escurecer totalmente.', 1),
  ('tecido', 'decorativo', 'Voil',
   'Tecido leve e translúcido. Suaviza a luz natural e é muito usado em conjunto com uma segunda camada de blackout.', 2),
  ('tecido', 'decorativo', 'Linho',
   'Fibra de aspecto natural e textura marcante. Deixa o ambiente acolhedor e sofisticado, com leve passagem de luz.', 3),
  ('tecido', 'tela_solar', 'Tela solar',
   'Tecido técnico que bloqueia parte dos raios solares e do calor sem tirar a visão para o lado de fora. Disponível em diferentes aberturas (ex.: 1%, 3% e 5%): quanto menor, maior o bloqueio.', 4),
  ('tecido', 'blackout', 'Blackout',
   'Tecido que bloqueia a passagem de luz. Indicado para quartos, home theaters e ambientes que precisam de escurecimento total.', 5),
  ('material', null, 'Alumínio', 'Lâminas leves, resistentes à umidade e fáceis de limpar.', 1),
  ('material', null, 'Madeira', 'Lâminas de madeira que trazem calor e textura natural ao ambiente.', 2),
  ('material', null, 'PVC', 'Lâminas resistentes à umidade, boas para cozinhas e áreas de serviço.', 3),
  ('acionamento', 'manual', 'Manual por corrente ou cordão',
   'Acionamento simples e durável, com corrente ou cordão lateral para subir, descer ou girar.', 1),
  ('acionamento', 'manual', 'Manual por bastão ou trilho',
   'Abertura e fechamento deslizando o tecido no trilho, com ou sem bastão de apoio.', 2),
  ('acionamento', 'motorizado', 'Motorizado',
   'Motor elétrico silencioso, acionado por controle remoto, interruptor, aplicativo ou assistente de voz. Permite programar horários.', 3),
  ('prega', null, 'Prega americana', 'Pregas triplas costuradas no topo. Caimento clássico e encorpado.', 1),
  ('prega', null, 'Prega macho', 'Pregas largas e planas, com visual limpo e alinhado.', 2),
  ('prega', null, 'Prega wave', 'Ondas contínuas e uniformes no trilho. Visual contemporâneo e muito elegante.', 3),
  ('prega', null, 'Ilhós', 'Argolas embutidas no tecido que deslizam no varão. Visual moderno e despojado.', 4),
  ('prega', null, 'Franzida', 'Tecido franzido em toda a largura, com aspecto leve e romântico.', 5)
on conflict (grupo, nome) do nothing;

-- ---------------- Modelos de cortinas e persianas ----------------
-- Todos entram como "encomenda" (sob medida). Revise a lista no painel:
-- apague o que a loja não vende e acrescente o que faltar.
insert into public.produtos (tipo, categoria_id, nome, slug, resumo, descricao, caracteristicas, personalizacao, disponibilidade, ordem)
select v.tipo, c.id, v.nome, v.slug, v.resumo, v.descricao, v.caract, v.pers, 'encomenda', v.ordem
from (values
  ('cortina', 'cortinas-de-tecido', 'Cortina Wave', 'cortina-wave',
   'Ondas contínuas e perfeitas, para ambientes contemporâneos.',
   'A cortina wave forma ondas uniformes de ponta a ponta, presas a um trilho próprio. O resultado é um caimento leve, moderno e sempre alinhado, aberta ou fechada.',
   array['Caimento uniforme em ondas', 'Trilho suíço ou motorizado', 'Combina com voil, linho e blackout'],
   'Produzida sob medida no nosso ateliê. Você escolhe o tecido, a cor, a profundidade da onda e o tipo de acionamento.', 1),
  ('cortina', 'cortinas-de-tecido', 'Cortina Prega Americana', 'cortina-prega-americana',
   'O clássico encorpado, com pregas triplas no topo.',
   'A prega americana agrupa o tecido em pregas triplas costuradas, dando volume e um caimento nobre. É a escolha certa para salas e quartos de estilo clássico ou atemporal.',
   array['Pregas triplas costuradas', 'Visual encorpado e clássico', 'Trilho ou varão'],
   'Tecido, cor, forro, altura e acabamento definidos no projeto.', 2),
  ('cortina', 'cortinas-de-tecido', 'Cortina Prega Macho', 'cortina-prega-macho',
   'Pregas largas e planas, de visual limpo.',
   'Na prega macho o tecido forma dobras largas e retas, com linhas bem definidas. Fica elegante em ambientes sóbrios e com pé-direito alto.',
   array['Pregas planas e largas', 'Linhas retas e alinhadas', 'Ótima com tecidos encorpados'],
   'Feita sob medida, com escolha de tecido, forro e acionamento.', 3),
  ('cortina', 'cortinas-de-tecido', 'Cortina com Ilhós', 'cortina-com-ilhos',
   'Argolas no tecido e caimento descontraído.',
   'As argolas embutidas no tecido deslizam direto no varão. É um modelo moderno, fácil de abrir e fechar, que funciona bem em salas, quartos e varandas fechadas.',
   array['Argolas embutidas', 'Desliza no varão', 'Visual moderno'],
   'Cor e acabamento das argolas, tecido e medidas sob encomenda.', 4),
  ('cortina', 'cortinas-de-tecido', 'Cortina Blackout', 'cortina-blackout',
   'Escurecimento total para quartos e home theaters.',
   'Cortina confeccionada com tecido ou forro blackout, que bloqueia a entrada de luz. Pode ser usada sozinha ou em conjunto com uma camada de voil ou linho.',
   array['Bloqueio de luz', 'Ajuda no conforto térmico', 'Pode ter camada dupla'],
   'Escolha entre tecido blackout ou forro blackout atrás de um tecido decorativo.', 5),
  ('persiana', 'persianas-de-enrolar', 'Persiana Rolô', 'persiana-rolo',
   'Linhas retas e discretas, com controle preciso da luz.',
   'O tecido enrola em um tubo no topo da janela. É prática, ocupa pouco espaço e pode ser feita em tecido decorativo, tela solar ou blackout.',
   array['Ocupa pouco espaço', 'Tela solar, blackout ou decorativo', 'Acionamento manual ou motorizado'],
   'Tecido, cor, bandô e acionamento escolhidos no projeto.', 1),
  ('persiana', 'persianas-de-enrolar', 'Persiana Double Vision', 'persiana-double-vision',
   'Faixas alternadas que regulam a luz sem enrolar tudo.',
   'Também chamada de rolô duplo, tem faixas translúcidas e opacas que se sobrepõem. Basta ajustar para deixar passar mais ou menos luz, mantendo a privacidade.',
   array['Faixas translúcidas e opacas', 'Regula a luz com precisão', 'Visual leve'],
   'Cores, largura das faixas e acionamento sob encomenda.', 2),
  ('persiana', 'persianas-de-enrolar', 'Persiana Romana', 'persiana-romana',
   'Gomos de tecido que se recolhem em dobras elegantes.',
   'Ao subir, o tecido se recolhe em gomos horizontais. Une o aconchego da cortina com a praticidade da persiana.',
   array['Recolhe em gomos', 'Visual de cortina', 'Tecido decorativo ou blackout'],
   'Tecido, número de gomos e acionamento definidos no projeto.', 3),
  ('persiana', 'persianas-especiais', 'Persiana Painel', 'persiana-painel',
   'Painéis que deslizam lado a lado, ideais para grandes vãos.',
   'Painéis de tecido correm em trilhos paralelos. Indicada para portas de vidro, janelas amplas e divisão de ambientes.',
   array['Ideal para grandes vãos', 'Painéis deslizantes', 'Também divide ambientes'],
   'Número de painéis, tecido e cor sob encomenda.', 4),
  ('persiana', 'persianas-de-laminas', 'Persiana Horizontal', 'persiana-horizontal',
   'Lâminas horizontais que giram para regular a luz.',
   'As lâminas giram para direcionar a entrada de luz e sobem por completo quando necessário. Disponível em alumínio, madeira e PVC.',
   array['Lâminas reguláveis', 'Alumínio, madeira ou PVC', 'Fácil de limpar'],
   'Material, cor e largura das lâminas escolhidos no projeto.', 5),
  ('persiana', 'persianas-de-laminas', 'Persiana Vertical', 'persiana-vertical',
   'Lâminas verticais para janelas largas e portas.',
   'Lâminas verticais giram e se recolhem para a lateral. Uma solução prática para vãos largos e escritórios.',
   array['Lâminas verticais', 'Recolhe para a lateral', 'Boa para vãos largos'],
   'Tecido ou PVC, cor e lado de recolhimento sob encomenda.', 6),
  ('persiana', 'persianas-especiais', 'Persiana Celular', 'persiana-celular',
   'Estrutura em colmeia que ajuda no isolamento térmico.',
   'O tecido em formato de colmeia cria bolsões de ar que ajudam a manter a temperatura do ambiente. Leve e silenciosa.',
   array['Estrutura em colmeia', 'Ajuda no conforto térmico', 'Translúcida ou blackout'],
   'Cor, opacidade e acionamento sob encomenda.', 7),
  ('persiana', 'persianas-especiais', 'Persiana Plissada', 'persiana-plissada',
   'Tecido plissado, ótimo para janelas de formatos especiais.',
   'O tecido em pregas finas sobe e desce com leveza. Atende janelas pequenas, basculantes e formatos fora do padrão.',
   array['Tecido plissado', 'Atende formatos especiais', 'Compacta quando recolhida'],
   'Cor, opacidade e formato sob encomenda.', 8)
) as v(tipo, cat_slug, nome, slug, resumo, descricao, caract, pers, ordem)
left join public.categorias c on c.tipo = v.tipo and c.slug = v.cat_slug
on conflict (tipo, slug) do nothing;

-- Liga cada modelo às opções que ele aceita
insert into public.produto_opcoes (produto_id, opcao_id)
select p.id, o.id
from public.produtos p
join public.opcoes o on
  (p.tipo = 'cortina' and o.grupo in ('acionamento', 'tecido') and o.nome <> 'Manual por corrente ou cordão')
  or (p.tipo = 'cortina' and o.grupo = 'prega' and (
        (p.slug = 'cortina-wave' and o.nome = 'Prega wave') or
        (p.slug = 'cortina-prega-americana' and o.nome = 'Prega americana') or
        (p.slug = 'cortina-prega-macho' and o.nome = 'Prega macho') or
        (p.slug = 'cortina-com-ilhos' and o.nome = 'Ilhós') or
        (p.slug = 'cortina-blackout')))
  or (p.tipo = 'persiana' and o.grupo = 'acionamento' and o.nome <> 'Manual por bastão ou trilho')
  or (p.tipo = 'persiana' and p.slug in ('persiana-rolo', 'persiana-romana', 'persiana-painel')
        and o.grupo = 'tecido' and o.subtipo in ('decorativo', 'tela_solar', 'blackout') and o.nome not in ('Voil'))
  or (p.tipo = 'persiana' and p.slug in ('persiana-double-vision', 'persiana-celular', 'persiana-plissada')
        and o.grupo = 'tecido' and o.nome in ('Tecido decorativo', 'Blackout'))
  or (p.tipo = 'persiana' and p.slug in ('persiana-horizontal', 'persiana-vertical') and o.grupo = 'material')
on conflict do nothing;

-- ---------------- Serviços ----------------
insert into public.servicos (nome, slug, resumo, descricao, ordem) values
  ('Lavagem de cortinas', 'lavagem-de-cortinas',
   'Lavagem cuidadosa, respeitando o tecido e o caimento original.',
   'Retiramos, lavamos e reinstalamos suas cortinas. Cada tecido recebe o processo indicado para ele, preservando cor, textura e caimento.', 1),
  ('Higienização de cortinas e persianas', 'higienizacao',
   'Remoção de poeira, ácaros e manchas sem danificar o produto.',
   'Higienização para cortinas e persianas que não podem ou não precisam ser lavadas, devolvendo a aparência e a limpeza do produto.', 2),
  ('Manutenção de cortinas', 'manutencao-de-cortinas',
   'Ajustes, reparos em trilhos, ganchos, barras e costuras.',
   'Corrigimos trilhos travando, ganchos soltos, barras desalinhadas e costuras abertas, para a sua cortina voltar a funcionar e cair bem.', 3),
  ('Manutenção de persianas', 'manutencao-de-persianas',
   'Troca de cordões, correntes, mecanismos e ajustes.',
   'Reparo de mecanismos, troca de cordões e correntes, ajuste de tubos e lâminas e revisão de motores.', 4),
  ('Instalação', 'instalacao',
   'Equipe própria, uniformizada e treinada para instalar com acabamento impecável.',
   'A instalação é feita pela nossa própria equipe, com cuidado com o seu ambiente, limpeza ao final e conferência de cada detalhe.', 5),
  ('Visita técnica e medição', 'visita-tecnica',
   'Medição precisa e orientação no próprio ambiente.',
   'Vamos até você para medir, avaliar a parede, o forro e a incidência de luz, e indicar a melhor solução para cada janela.', 6),
  ('Motorização', 'motorizacao',
   'Automação de cortinas e persianas com controle, app ou voz.',
   'Instalamos motores em cortinas e persianas novas ou existentes, com controle remoto, interruptor, aplicativo ou assistente de voz.', 7)
on conflict (slug) do nothing;
