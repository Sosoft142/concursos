import { app } from './state.js';
import { DEFAULT_ACCENT } from './appearance.js';

app.CFG = function () {
  app.S.ui = app.S.ui || {};
  if (!app.S.ui.cfg || typeof app.S.ui.cfg !== 'object') app.S.ui.cfg = {};
  if (!app.S.ui.cfg.acento) app.S.ui.cfg.acento = DEFAULT_ACCENT;
  if (!app.S.ui.cfg.oculto || typeof app.S.ui.cfg.oculto !== 'object') app.S.ui.cfg.oculto = {};
  return app.S.ui.cfg;
};
app.acentoDe = function (id) {
  for (var i = 0; i < app.ACENTOS.length; i++) if (app.ACENTOS[i].id === id) return app.ACENTOS[i];
  return app.ACENTOS.find(accent => accent.id === DEFAULT_ACCENT);
};
app.oculto = function (id) {
  return !!app.CFG().oculto[id];
};
/* pinta o acento escolhido nas variáveis que o CSS inteiro já usa */
app.aplicarAcento = function () {
  var a = app.acentoDe(app.CFG().acento),
    r = document.documentElement.style;
  r.setProperty('--primary', a.cor);
  r.setProperty('--primary-soft', a.soft);
  r.setProperty('--primary-ink', a.ink);
  r.setProperty('--primary-on', app.ACENTO_TEXTO);
  /* o topo da página fica fora do acento de propósito: o logo e a barra do
     navegador com a cor forte atrapalhavam a leitura do cabeçalho */
};
app.edConfig = function () {
  app.CG = JSON.parse(JSON.stringify(app.CFG()));
  app.edOpen = {
    cor: false,
    some: false,
    sync: false
  };
  app.cgRender();
};
app.cgFechar = function () {
  app.cgCancelar();
};
app.cgAcento = function (id) {
  app.CG.acento = id;
  app.cgRender();
  app.cgPrever();
};
app.cgToggle = function (id, on) {
  app.CG.oculto[id] = on ? 1 : 0;
};
/* deixa ver a cor antes de salvar */
app.cgPrever = function () {
  var a = app.acentoDe(app.CG.acento),
    r = document.documentElement.style;
  r.setProperty('--primary', a.cor);
  r.setProperty('--primary-soft', a.soft);
  r.setProperty('--primary-ink', a.ink);
  r.setProperty('--primary-on', app.ACENTO_TEXTO);
};
app.cgRender = function () {
  if (!app.CG) return;
  // Capture the native disclosure state before replacing the preview.
  document.querySelectorAll('.settings-body .suite-category').forEach(el=>{app.edOpen[el.dataset.suiteCategory]=el.open;});
  const category=(key,title,body,glyph)=>globalThis.RetomarSuite.settingsCategory(key,title,body,glyph,!!app.edOpen[key]).replace('data-suite-category="'+key+'"','id="eds-'+key+'" data-suite-category="'+key+'"');
  var h = app.modalHead('Configurações', 'i23', 'cgFechar()') + '<div class="modal-b settings-body suite-settings">';
  h += app.installPanel.html();
  h += app.edNota('A cor muda na prévia. Salve para aplicar as configurações e incluí-las na sincronização.');
  var c = '<p class="settings-field-label">Cor de destaque</p><div class="cor-grade">';
  app.ACENTOS.forEach(function (a) {
    c += '<button type="button" class="cor-op' + (app.CG.acento === a.id ? ' on' : '') + '" onclick="cgAcento(\'' + a.id + '\')"' + ' aria-pressed="' + (app.CG.acento === a.id ? 'true' : 'false') + '" title="' + app.ea(a.n) + '">' + '<span class="cor-bola" style="background:' + a.cor + '"></span><span class="cor-n">' + app.tx(a.n) + '</span></button>';
  });
  c += '</div>';
  h += category('cor','Aparência',c,'appearance');
  var o = '';
  o += '<p class="hint" style="margin:0 0 12px">Desmarque o que você não usa. A seção some da tela e do menu, e os dados continuam guardados — é só remarcar para ela voltar.</p>';
  app.OCULTAVEIS.forEach(function (s) {
    o += '<label class="chk cfg-l"><input type="checkbox" ' + (app.CG.oculto[s.id] ? '' : 'checked') + ' onchange="cgToggle(\'' + s.id + '\',!this.checked)"/> ' + '<span><b>' + app.tx(s.n) + '</b><span class="cfg-onde">' + app.tx(s.onde) + '</span></span></label>';
  });
  h += category('some','Seções exibidas',o,'preferences');
  h += category('sync','Dados e sincronização',globalThis.RetomarSuite.settingsSyncSummary()
    +'<button type="button" class="btn ghost" onclick="cgCancelar();abrirSync()">Gerenciar conexão</button>'
    +'<h3 class="suite-backup-heading">Cópia de segurança neste aparelho</h3><div class="suite-backup-actions"><button type="button" class="btn ghost" data-settings-backup="download">Baixar backup</button><button type="button" class="btn ghost" data-settings-backup="restore">Restaurar backup</button></div>'
    +'<details><summary>Onde meus dados ficam?</summary><p class="hint">Os dados são salvos neste aparelho. A conexão com o GitHub mantém uma cópia criptografada. O JSON baixado contém dados legíveis e não inclui o token.</p></details>'
    +'<details><summary>Mais opções de backup</summary><div class="suite-backup-actions"><button type="button" class="btn ghost" data-settings-backup="copy">Copiar backup</button><button type="button" class="btn ghost" data-settings-backup="paste">Colar backup</button></div></details>','sync');
  h += category('help','Ajuda','<details><summary>Como organizar os estudos?</summary><p class="hint">Abra o concurso para consultar o edital, o cronograma e as matérias. Use a lista de tópicos para registrar o avanço e os flashcards para revisar. Ocultar uma seção não apaga seu progresso.</p></details>','help');
  h += '<p class="suite-version">Concursos · Versão '+app.tx(app.APP_VERSAO)+'</p>';
  h += '</div><div class="modal-f"><span class="sp"></span>' + '<button class="btn ghost" onclick="cgCancelar()">Cancelar</button>' + '<button class="btn primary" onclick="cgSalvar()">' + app.ic('i32') + 'Salvar</button></div>';
  app.modalAbrir(h, false);
  app.renderPill();globalThis.RetomarSuite.updateSettingsSync();
  document.querySelectorAll('[data-settings-backup]').forEach(button=>button.addEventListener('click',()=>{const action=button.dataset.settingsBackup;app.cgCancelar();if(action==='download')app.bkDownload();else if(action==='restore')app.bkChooseFile();else if(action==='copy')app.bkExport();else app.bkImport();}));
};
app.cgCancelar = function () {
  app.CG = null;
  app.modalFechar();
  app.aplicarAcento();
};
app.cgSalvar = function () {
  app.S.ui.cfg = app.CG;
  app.CG = null;
  app.aplicarAcento();
  app.saveS();
  app.modalFechar();
  app.renderTudo();
};
