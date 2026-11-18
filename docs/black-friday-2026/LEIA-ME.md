# Black Friday 2026: página `/black-friday-2026`

Uma página estática em `public/black-friday-2026/`. Ela fica fora do React, como a `/bio`:

| Arquivo | O que é |
|---|---|
| `index.html` | Página com cards, filtros, ordenação, 3 modos de visualização, carrinho e envio pelo WhatsApp |
| `produtos.js` | Catálogo (182 itens). Foi gerado do PDF do Canva e pode ser editado à mão |
| `img/001.jpg` … `img/182.jpg` | Fotos dos produtos, numeradas pela página do Canva |

## Editar produtos

Abra `public/black-friday-2026/produtos.js`. Cada item tem estes campos:

```js
{ "id": 64, "cod": "BF064", "nome": "Poltrona", "qtd": "2 peças",
  "cat": "Sofás e Poltronas", "de": 12346.0, "por": 8642.2, "off": 30, "img": "img/064.jpg" }
```

- `de` é o preço original e `por` é o preço da Black Friday. `off` é o % que aparece no selo.
- Para tirar um item vendido, apague o bloco dele.
- Para mudar de categoria, troque o `cat`. Os filtros são montados a partir desse campo.
- O código `cod` (BF + número da página do Canva) vai na mensagem do WhatsApp para a equipe achar a peça.

## Ligar a planilha de leads (Google Sheets)

Faça isso uma vez. Até lá a página funciona normalmente, mas não grava os leads.

1. Crie uma planilha nova no Google Sheets, por exemplo "Leads Black Friday 2026".
2. Abra **Extensões → Apps Script**, apague o código de exemplo e cole o conteúdo de `docs/black-friday-2026/apps-script.gs`. Salve.
3. Clique em **Implantar → Nova implantação**. No tipo, escolha **App da Web** e configure:
   - Executar como: **Eu**
   - Quem pode acessar: **Qualquer pessoa**
4. Clique em Implantar e autorize o acesso à planilha. Depois copie a **URL do app da Web**, que termina em `/exec`.
5. Em `public/black-friday-2026/index.html`, cole essa URL na linha:
   ```js
   var SHEETS_URL = "";
   ```
6. Publique o site. Cada vez que alguém tocar em **Enviar no WhatsApp**, a aba **Leads** ganha uma linha com data, nome, WhatsApp, origem (`carrinho` ou `comprar-item`), itens, quantidade e total.

> Se você mudar o código do Apps Script depois, use **Implantar → Gerenciar implantações → Editar → Nova versão** para manter a mesma URL.

## Como funciona o fluxo

1. A pessoa toca em **Adicionar** (vai para o carrinho) ou em **Comprar** (só aquele item).
2. Antes de abrir o WhatsApp, a página pede **nome e WhatsApp**. Os dados vão para a planilha e ficam salvos no navegador da pessoa, para ela não precisar digitar de novo.
3. O WhatsApp `+55 45 3526-4647` abre com uma mensagem que chama a pessoa pelo nome e traz a lista de itens, os códigos, os preços, o total e o contato dela.
