/**
 * Planilha de leads — Black Friday 2026 (Empório das Cortinas)
 *
 * Recebe os dados enviados pela página /black-friday-2026 (nome, WhatsApp,
 * itens do carrinho e total) e grava uma linha por envio na aba "Leads".
 *
 * Como instalar: veja docs/black-friday-2026/LEIA-ME.md
 */

var ABA = "Leads";
var CABECALHO = ["Data/hora", "Nome", "WhatsApp", "Origem", "Itens", "Qtd. itens", "Total (R$)", "Página", "Navegador"];

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.tryLock(10000);
  try {
    var d = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    var aba = obterAba_();
    aba.appendRow([
      new Date(),
      limpar_(d.nome, 120),
      limpar_(d.telefone, 30),
      limpar_(d.origem, 30),
      limpar_(d.itens, 5000),
      Number(d.qtdItens) || 0,
      Number(d.total) || 0,
      limpar_(d.pagina, 300),
      limpar_(d.userAgent, 300)
    ]);
    return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ ok: false, erro: String(err) })).setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

// Permite testar abrindo a URL do Web App no navegador.
function doGet() {
  return ContentService.createTextOutput("Planilha de leads da Black Friday 2026 ativa.");
}

function obterAba_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var aba = ss.getSheetByName(ABA) || ss.insertSheet(ABA);
  if (aba.getLastRow() === 0) {
    aba.appendRow(CABECALHO);
    aba.setFrozenRows(1);
    aba.getRange(1, 1, 1, CABECALHO.length).setFontWeight("bold");
    aba.getRange("G:G").setNumberFormat("R$ #,##0.00");
    aba.getRange("A:A").setNumberFormat("dd/MM/yyyy HH:mm:ss");
  }
  return aba;
}

// Evita que um texto começando com = + - @ vire fórmula na planilha.
function limpar_(v, max) {
  var s = String(v == null ? "" : v).slice(0, max);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}
