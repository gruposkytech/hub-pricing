(function () {
  "use strict";
  const API = "https://www.googleapis.com/drive/v3/";
  const ESCOPO = "https://www.googleapis.com/auth/drive.readonly";
  const MOTIVO_LEITURA = "este site é só de leitura";
  const ESPERAS = [1500, 4000];
  const PRAZO_LEITURA = 45000;
  let token = null, venceEm = 0, cliente = null, aoVencer = null, avisado = false, outraConta = false;
  function falha(code, message) { const e = new Error(message || code); e.code = code; return e; }
  function vencer() {
    token = null;
    if (!avisado && aoVencer) { avisado = true; aoVencer(); }
    return falha("login_vencido");
  }
  function configurar(clientId, avisarVencido) {
    aoVencer = avisarVencido || null;
    cliente = null;
    if (!clientId) throw falha("sem_client_id");
    if (!window.google || !window.google.accounts || !window.google.accounts.oauth2) throw falha("sem_gis");
    cliente = window.google.accounts.oauth2;
    configurar.id = clientId;
  }
  function entrar() {
    return new Promise((ok, nao) => {
      if (!cliente) { nao(falha("sem_gis")); return; }
      cliente.initTokenClient({
        client_id: configurar.id, scope: ESCOPO, include_granted_scopes: false,
        callback: (r) => {
          if (!r || r.error || !r.access_token) { nao(falha("login_recusado")); return; }
          if (!cliente.hasGrantedAllScopes(r, ESCOPO)) { nao(falha("sem_escopo")); return; }
          token = r.access_token;
          venceEm = Date.now() + (Number(r.expires_in) || 0) * 1000 - 60000;
          avisado = false;
          outraConta = false;
          ok();
        },
        error_callback: (e) => nao(falha(e && e.type === "popup_failed_to_open" ? "popup_bloqueado" : "login_fechado")),
      }).requestAccessToken({ prompt: outraConta ? "select_account" : "" });
    });
  }
  function sair() { token = null; outraConta = true; }
  async function umaVez(caminho, params, comoTexto) {
    if (!token || Date.now() > venceEm) throw vencer();
    const corte = new AbortController();
    const relogio = setTimeout(() => corte.abort(), PRAZO_LEITURA);
    try {
      let r;
      try {
        r = await fetch(API + caminho + "?" + new URLSearchParams(params), { method: "GET", signal: corte.signal,
          cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer", headers: { Authorization: "Bearer " + token } });
        if (r.ok) return comoTexto ? await r.text() : await r.json();
      } catch (e) {
        throw falha(corte.signal.aborted ? "sem_resposta" : "sem_rede");
      }
      if (r.status === 401) throw vencer();
      let motivo = "";
      try { motivo = ((((await r.json()).error || {}).errors || [])[0] || {}).reason || ""; } catch (e) { motivo = ""; }
      if (r.status === 429 || motivo === "rateLimitExceeded" || motivo === "userRateLimitExceeded") throw falha("muitas_leituras");
      if (r.status === 403) throw falha(motivo === "accessNotConfigured" ? "api_desligada" : "sem_permissao");
      if (r.status === 404) throw falha("nao_achado");
      throw falha(r.status >= 500 ? "drive_fora" : "recusado", "HTTP " + r.status);
    } finally { clearTimeout(relogio); }
  }
  const PASSAGEIRO = { sem_resposta: 1, sem_rede: 1, drive_fora: 1, muitas_leituras: 1 };
  async function ler(caminho, params, comoTexto) {
    for (let tentativa = 0; ; tentativa++) {
      try { return await umaVez(caminho, params, comoTexto); }
      catch (e) {
        if (!PASSAGEIRO[e && e.code] || tentativa >= ESPERAS.length) throw e;
        await new Promise((ok) => setTimeout(ok, ESPERAS[tentativa]));
      }
    }
  }
  function aspas(s) { return String(s).split("\\").join("\\\\").split("'").join("\\'"); }
  function traduzir(q) {
    const s = String(q), partes = [];
    let i = 0;
    for (;;) {
      const campo = ["parentId", "title", "mimeType"].find((c) => s.startsWith(c + " = '", i));
      if (!campo) throw falha("busca_desconhecida", s);
      const ini = i + campo.length + 4;
      let j = ini;
      while (j < s.length && s[j] !== "'") j += s[j] === "\\" ? 2 : 1;
      if (j >= s.length) throw falha("busca_desconhecida", s);
      const v = "'" + s.slice(ini, j) + "'";
      partes.push(campo === "parentId" ? v + " in parents" : (campo === "title" ? "name" : campo) + " = " + v);
      i = j + 1;
      if (i === s.length) break;
      if (!s.startsWith(" and ", i)) throw falha("busca_desconhecida", s);
      i += 5;
    }
    return partes.concat("trashed = false").join(" and ");
  }
  async function procurar(q, campos) {
    let todos = [], pagina = null;
    do {
      const p = { q: q, pageSize: "100", fields: "nextPageToken,files(" + campos + ")", supportsAllDrives: "true", includeItemsFromAllDrives: "true" };
      if (pagina) p.pageToken = pagina;
      const r = await ler("files", p, false);
      todos = todos.concat(r.files || []);
      pagina = r.nextPageToken || null;
    } while (pagina);
    return todos;
  }
  async function buscar(q) {
    return (await procurar(traduzir(q), "id,name,modifiedTime")).map((f) => ({ id: f.id, titulo: f.name, modificado: f.modifiedTime || "" }));
  }
  async function listar(pastaId, titulo) {
    return buscar("parentId = '" + aspas(pastaId) + "'" + (titulo ? " and title = '" + aspas(titulo) + "'" : ""));
  }
  function lerTexto(id) { return ler("files/" + encodeURIComponent(id), { alt: "media", supportsAllDrives: "true" }, true); }
  async function lerJson(id) { return JSON.parse(await lerTexto(id)); }
  async function acharEstado(nome) {
    const achados = (await procurar("name = '" + aspas(nome) + "' and trashed = false", "id,name,parents,ownedByMe"))
      .filter((f) => f.name === nome && (f.parents || []).length);
    const pastas = Array.from(new Set(achados.map((f) => f.parents[0])));
    if (!pastas.length) return null;
    if (pastas.length > 1) throw falha("estado_repetido");
    return { pasta: pastas[0], dono: achados.every((f) => f.ownedByMe === true) };
  }
  const TEXTOS = {
    sem_client_id: "o acesso com o Google ainda não foi configurado neste site",
    sem_gis: "o login do Google não carregou: confira a internet ou o bloqueador e recarregue a página",
    popup_bloqueado: "o navegador bloqueou a janela do Google: libere pop-ups para este site e tente de novo",
    login_fechado: "a janela do Google foi fechada antes do fim",
    login_recusado: "o Google não liberou o acesso a esta conta",
    sem_escopo: "faltou marcar a permissão de ver os arquivos do Drive: entre de novo e marque a caixa",
    login_vencido: "a sua sessão do Google venceu: entre de novo",
    sem_resposta: "o Google Drive não respondeu: tente de novo em instantes",
    sem_rede: "sem conexão com o Google Drive: confira a internet",
    drive_fora: "o Google Drive não respondeu direito: tente de novo em instantes",
    muitas_leituras: "o Google Drive pediu para esperar: tente de novo em instantes",
    sem_permissao: "a sua conta não tem permissão para este arquivo no Drive",
    api_desligada: "a API do Google Drive está desligada no projeto deste site",
    nao_achado: "o arquivo não está mais no Drive, ou a sua conta não o vê",
    estado_repetido: "há mais de uma pasta com o estado do Hub visível para a sua conta: a página não escolhe sozinha",
    so_leitura: MOTIVO_LEITURA + ": pedidos, aprovações e comandos continuam no Hub atual",
  };
  function explicar(e) {
    const code = e && e.code;
    if (code && TEXTOS[code]) return TEXTOS[code];
    if (code === "recusado") return "o Google Drive recusou a leitura (" + e.message + ")";
    return (e && e.message) || String(e);
  }
  async function recusarEscrita() { throw falha("so_leitura"); }
  window.DriveInv = { chamar: recusarEscrita, criarJson: recusarEscrita, buscar, aspas, explicar, listar, lerTexto, lerJson,
    _traduzir: traduzir, _acharEstado: acharEstado };
  window.LoginGoogle = { configurar, entrar, sair, MOTIVO_LEITURA };
})();
