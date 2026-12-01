import { after, before, describe, test } from "node:test";
import assert from "node:assert/strict";
import { como, criarBanco } from "../../scripts/db/ambiente.mjs";

const ADMIN = "00000000-0000-0000-0000-00000000000a";
const EDITOR = "00000000-0000-0000-0000-00000000000e";
const ESTRANHO = "00000000-0000-0000-0000-0000000000ff";

let db;

before(async () => {
  db = await criarBanco();
  await db.exec(`
    insert into auth.users (id, email) values
      ('${ADMIN}', 'admin@teste'), ('${EDITOR}', 'editor@teste'), ('${ESTRANHO}', 'x@teste');
    insert into public.admins (user_id, email, papel) values
      ('${ADMIN}', 'admin@teste', 'admin'), ('${EDITOR}', 'editor@teste', 'editor');

    -- uma peça vendida e uma inativa, com fotos
    insert into public.pecas (categoria_id, nome, slug, status, fornecedor_interno)
      select id, 'Sofá vendido', 'sofa-vendido', 'vendido', 'Fornecedor secreto' from public.categorias where slug = 'moveis';
    insert into public.pecas (categoria_id, nome, slug, ativo)
      select id, 'Peça inativa', 'peca-inativa', false from public.categorias where slug = 'moveis';
    insert into public.fotos (entidade_tipo, entidade_id, url, alt)
      select 'peca', id::text, 'https://x/vendido.jpg', 'Sofá' from public.pecas where slug = 'sofa-vendido';
    insert into public.fotos (entidade_tipo, entidade_id, url, alt)
      select 'peca', id::text, 'https://x/poltrona.jpg', 'Poltrona' from public.pecas where slug = 'poltrona-exemplo';

    -- um modelo inativo e um post rascunho
    insert into public.modelos (categoria_id, nome, slug, ativo)
      select id, 'Modelo oculto', 'modelo-oculto', false from public.categorias where slug = 'cortinas';
    insert into public.posts (titulo, slug, ativo, publicado_em) values
      ('Rascunho', 'rascunho', false, null),
      ('Publicado', 'publicado', true, now() - interval '1 day'),
      ('Agendado', 'agendado', true, now() + interval '1 day');
  `);
});

after(async () => db?.close());

describe("migrations e seed", () => {
  test("seed cria categorias, tecidos, acionamentos e 2 exemplos por categoria", async () => {
    const { rows } = await db.query(`
      select
        (select count(*)::int from public.categorias) as categorias,
        (select count(*)::int from public.tecidos) as tecidos,
        (select count(*)::int from public.acionamentos) as acionamentos,
        (select count(*)::int from public.modelos m join public.categorias c on c.id = m.categoria_id
          where c.slug = 'cortinas' and m.slug like 'cortina-%' and m.slug <> 'modelo-oculto') as cortinas,
        (select count(*)::int from public.modelos m join public.categorias c on c.id = m.categoria_id
          where c.slug = 'persianas') as persianas,
        (select count(*)::int from public.pecas p join public.categorias c on c.id = p.categoria_id
          where c.slug = 'decoracao') as decoracao,
        (select count(*)::int from public.pecas p join public.categorias c on c.id = p.categoria_id
          where c.slug = 'sob_medida') as sob_medida
    `);
    assert.deepEqual(rows[0], {
      categorias: 5, tecidos: 3, acionamentos: 2, cortinas: 2, persianas: 2, decoracao: 2, sob_medida: 2,
    });
  });

  test("updated_at muda sozinho no update", async () => {
    const antes = (await db.query(`select updated_at from public.tecidos where slug = 'blackout'`)).rows[0].updated_at;
    await new Promise((r) => setTimeout(r, 10));
    await db.exec(`update public.tecidos set ordem = ordem where slug = 'blackout'`);
    const depois = (await db.query(`select updated_at from public.tecidos where slug = 'blackout'`)).rows[0].updated_at;
    assert.ok(depois > antes);
  });
});

describe("visitante (anon)", () => {
  test("não lê a coluna fornecedor_interno", async () => {
    await assert.rejects(
      como(db, "anon", (tx) => tx.query(`select fornecedor_interno from public.pecas`)),
      /permission denied/,
    );
  });

  test("a view pecas_publicas não tem fornecedor_interno", async () => {
    const { fields } = await como(db, "anon", (tx) => tx.query(`select * from public.pecas_publicas limit 1`));
    assert.ok(!fields.some((f) => f.name === "fornecedor_interno"));
  });

  test("não vê peça vendida nem inativa (tabela e view)", async () => {
    const tabela = await como(db, "anon", (tx) => tx.query(`select slug from public.pecas`));
    const view = await como(db, "anon", (tx) => tx.query(`select slug from public.pecas_publicas`));
    for (const r of [tabela, view]) {
      const slugs = r.rows.map((x) => x.slug);
      assert.ok(slugs.includes("poltrona-exemplo"));
      assert.ok(!slugs.includes("sofa-vendido"));
      assert.ok(!slugs.includes("peca-inativa"));
    }
  });

  test("não vê fotos de peça vendida", async () => {
    const { rows } = await como(db, "anon", (tx) => tx.query(`select url from public.fotos where entidade_tipo = 'peca'`));
    assert.deepEqual(rows.map((r) => r.url), ["https://x/poltrona.jpg"]);
  });

  test("não vê modelo inativo nem post rascunho ou agendado", async () => {
    const modelos = await como(db, "anon", (tx) => tx.query(`select slug from public.modelos`));
    assert.ok(!modelos.rows.some((r) => r.slug === "modelo-oculto"));
    const posts = await como(db, "anon", (tx) => tx.query(`select slug from public.posts`));
    assert.deepEqual(posts.rows.map((r) => r.slug), ["publicado"]);
  });

  test("não lê nem grava leads direto na tabela", async () => {
    await assert.rejects(como(db, "anon", (tx) => tx.query(`select * from public.leads`)), /permission denied/);
    await assert.rejects(
      como(db, "anon", (tx) => tx.query(`insert into public.leads (nome) values ('x')`)),
      /permission denied/,
    );
  });

  test("grava lead pela função registrar_lead e marca o WhatsApp", async () => {
    const id = await como(db, "anon", async (tx) => {
      const { rows } = await tx.query(
        `select public.registrar_lead('Maria', 'Cortina', 'Blackout', null, '2,00x1,50', 'Foz do Iguaçu', '/cortinas/cortina-wave', 'teste', null, 'ip-1') as id`,
      );
      await tx.query(`select public.marcar_lead_whatsapp($1)`, [rows[0].id]);
      return rows[0].id;
    });
    const { rows } = await db.query(`select nome, cidade, medidas, origem_pagina, enviou_whatsapp, status from public.leads where id = $1`, [id]);
    assert.deepEqual(rows[0], {
      nome: "Maria", cidade: "Foz do Iguaçu", medidas: "2,00x1,50", origem_pagina: "/cortinas/cortina-wave",
      enviou_whatsapp: true, status: "novo",
    });
  });

  test("limita 5 leads por IP a cada 10 minutos", async () => {
    for (let i = 0; i < 5; i++) {
      await como(db, "anon", (tx) => tx.query(`select public.registrar_lead('Spam', null, null, null, null, null, '/', null, null, 'ip-spam')`));
    }
    await assert.rejects(
      como(db, "anon", (tx) => tx.query(`select public.registrar_lead('Spam', null, null, null, null, null, '/', null, null, 'ip-spam')`)),
      /muitos envios/,
    );
  });

  test("não consegue escrever em nenhuma tabela de conteúdo", async () => {
    await como(db, "anon", (tx) => tx.query(`update public.modelos set nome = 'hack'`));
    const { rows } = await db.query(`select count(*)::int as n from public.modelos where nome = 'hack'`);
    assert.equal(rows[0].n, 0);
    await assert.rejects(
      como(db, "anon", (tx) => tx.query(`insert into public.tecidos (nome, slug) values ('x', 'x')`)),
      /row-level security|permission denied/,
    );
  });
});

describe("peça indisponível", () => {
  test("categoria_da_peca_indisponivel devolve a categoria só de peça vendida ou inativa", async () => {
    const r = await como(db, "anon", (tx) =>
      tx.query(`select public.categoria_da_peca_indisponivel('sofa-vendido') as v,
                       public.categoria_da_peca_indisponivel('poltrona-exemplo') as d,
                       public.categoria_da_peca_indisponivel('nao-existe') as n`),
    );
    assert.deepEqual(r.rows[0], { v: "moveis", d: null, n: null });
  });
});

describe("equipe do painel", () => {
  test("admin vê fornecedor_interno e peças vendidas", async () => {
    const { rows } = await como(db, "authenticated", (tx) => tx.query(`select fornecedor_interno from public.pecas where slug = 'sofa-vendido'`), ADMIN);
    assert.equal(rows[0].fornecedor_interno, "Fornecedor secreto");
  });

  test("admin marca peça como vendida e ela some para o visitante", async () => {
    await como(db, "authenticated", (tx) => tx.query(`update public.pecas set status = 'vendido' where slug = 'mesa-lateral-exemplo'`), ADMIN);
    const { rows } = await como(db, "anon", (tx) => tx.query(`select slug from public.pecas_publicas where slug = 'mesa-lateral-exemplo'`));
    assert.equal(rows.length, 0);
  });

  test("admin lê os leads", async () => {
    const { rows } = await como(db, "authenticated", (tx) => tx.query(`select count(*)::int as n from public.leads`), ADMIN);
    assert.ok(rows[0].n >= 1);
  });

  test("editor só escreve no blog", async () => {
    await como(db, "authenticated", (tx) => tx.query(`insert into public.posts (titulo, slug) values ('Do editor', 'do-editor')`), EDITOR);
    await como(db, "authenticated", (tx) => tx.query(`update public.pecas set nome = 'hack'`), EDITOR);
    const { rows } = await db.query(`select count(*)::int as n from public.pecas where nome = 'hack'`);
    assert.equal(rows[0].n, 0);
    await assert.rejects(
      como(db, "authenticated", (tx) => tx.query(`select * from public.leads`), EDITOR).then(({ rows }) => {
        if (rows.length === 0) throw new Error("sem acesso");
      }),
    );
  });

  test("usuário logado que não é da equipe não escreve nada", async () => {
    await assert.rejects(
      como(db, "authenticated", (tx) => tx.query(`insert into public.tecidos (nome, slug) values ('x', 'y')`), ESTRANHO),
      /row-level security/,
    );
  });
});
