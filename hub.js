(function () {
  "use strict";
  const PASTAS = HubSite.pastas;
  const VERSAO_ESTADO = HubSite.t("t1818");
  const ARQUIVO_ESTADO = HubSite.t("t11");
  const TIPO_VIGIA = "VIGIA_LOTE";
  const MIME_PASTA = HubSite.t("t12");
  const RELER_MS = HubSite.t("t1821") * HubSite.t("t1829");
  const CICLOS_ATE_PC_SEM_RESPONDER = HubSite.t("t1834");
  const ABAS = [
    { id: "visao", rotulo: "Visão geral", soDono: false },
    { id: "operacao", rotulo: "Operação", soDono: false },
    { id: "mercado", rotulo: "Mercado", soDono: false },
    { id: "projeto", rotulo: "Índice", soDono: false },
    { id: "lotes", rotulo: "Lotes", soDono: false },
    { id: "negociacao", rotulo: "Negociação", soDono: false },
    { id: "compra", rotulo: "Compras Skytech", soDono: false },
    { id: "fornecedores", rotulo: "Fornecedores", soDono: false },
    { id: "aparelho", rotulo: "Aparelho", soDono: false },
    { id: "trava", rotulo: "Compras · Trava", soDono: false },
    { id: "inventario", rotulo: "Preços", soDono: false },
    { id: "top40", rotulo: "Mais vendidos", soDono: false },
    { id: "reparo", rotulo: "Reparo", soDono: false },
    { id: "execucoes", rotulo: "Execuções", soDono: false },
    { id: "sala", rotulo: "Sala Skyline", soDono: false },
  ];
  const GRUPO_DA_ABA = { visao: "Diretoria", lotes: HubSite.t("t13") };
  const ALIAS_DE_ABA = { indice: "projeto" };
  const ABA_SO_ICONE = { sala: "sala" };
  const ROTULO_VEREDITO = { "OK": "Validado", "COM RESSALVA": "Com ressalva", "REPROVADO": "Reprovado", "PENDENTE": "Pendente" };
  const CLASSE_VEREDITO = { "OK": "", "COM RESSALVA": "sinal", "REPROVADO": "erro", "PENDENTE": "sinal" };
  const ROTULO_EXECUCAO = { [HubSite.t("t1517")]: "Na fila", rodando: "Rodando", concluido: "Concluído", [HubSite.t("t1599")]: "Com ressalva",
                            erro: "Erro", recusado: "Recusado", [HubSite.t("t1600")]: HubSite.t("t14"), retirado: "Retirado" };
  const CLASSE_EXECUCAO = { [HubSite.t("t1517")]: "", rodando: "marca", concluido: "certo", [HubSite.t("t1599")]: "sinal",
                            erro: "erro", recusado: "erro", [HubSite.t("t1600")]: "sinal", retirado: "" };
  const ROTULO_PROCESSO = { rodando: "Rodando", ok: "Em dia", [HubSite.t("t1792")]: "Com aviso", falhou: "Falhou",
                            interrompido: HubSite.t("t15"), parado: HubSite.t("t16"), [HubSite.t("t1670")]: "Sem registro" };
  const ROTULO_EXECUCAO_CURTO = { ok: "OK", [HubSite.t("t1792")]: "com aviso", falhou: "falhou", interrompido: HubSite.t("t17"),
                                  parado: HubSite.t("t18") };
  const ANTERIOR_AO_REGISTRO = { [HubSite.t("t1855")]: (est) => (est.top40 || {})[HubSite.t("t1856")] || null };
  const CLASSE_PROCESSO = { rodando: "marca", ok: "certo", [HubSite.t("t1792")]: "sinal", falhou: "erro", interrompido: "erro",
                            parado: "", [HubSite.t("t1670")]: "" };
  const ROTULO_TAREFA = { ativa: "agendada", desativada: HubSite.t("t19"),
                          [HubSite.t("t1734")]: HubSite.t("t20"), desconhecido: HubSite.t("t21"),
                          [HubSite.t("t28")]: HubSite.t("t22"), app: HubSite.t("t23"),
                          servico: HubSite.t("t24"), [HubSite.t("t1857")]: HubSite.t("t25") };
  const ROTULO_ONDE = { servidor: "Servidor", notebook: HubSite.t("t26"), [HubSite.t("t1723")]: HubSite.t("t27") };
  function rotuloTarefa(p) {
    if (p[HubSite.t("t1858")] === HubSite.t("t28") && p.onde) return "roda no " + p.onde + HubSite.t("t29");
    return ROTULO_TAREFA[p[HubSite.t("t1858")]] || p[HubSite.t("t1858")];
  }
  const ROTULO_FASE = { processando: "Processando", [HubSite.t("t1859")]: "IA resolvendo", pedido: HubSite.t("t30"), pausada: "Pausada" };
  const CLASSE_FASE = { processando: "marca", [HubSite.t("t1859")]: "marca", pedido: "marca", pausada: "sinal" };
  const ARQUIVO_SITUACAO = HubSite.t("t31");
  const ZZ1 = [[HubSite.t("t32"), HubSite.t("t33")], [HubSite.t("t34"), HubSite.t("t35")],
                          ["OK", "OK"], [HubSite.t("t36"), HubSite.t("t37")], [HubSite.t("t38"), HubSite.t("t39")],
                          ["NÃO VERIFICADO", "Não verificado"]];
  const SITUACAO_MERCADO = [[HubSite.t("t40"), HubSite.t("t41")], [HubSite.t("t42"), HubSite.t("t43")],
                            [HubSite.t("t44"), HubSite.t("t45")], ["NAO VERIFICADO", "Não verificado"]];
  const SITUACAO_ESCADA = [["INVERTIDA", "Invertida"], ["OK", "OK"], ["NAO VERIFICADA", "Não verificada"]];
  const SITUACAO_GRUPOS = [[HubSite.t("t46"), HubSite.t("t47"), ZZ1], ["mercado", "Mercado", SITUACAO_MERCADO],
                           ["escada", "Escada", SITUACAO_ESCADA]];
  const STATUS_ALARME = [HubSite.t("t32"), HubSite.t("t34"), HubSite.t("t44"), "INVERTIDA"];
  const ZZ2 = [HubSite.t("t32"), HubSite.t("t34")];
  const ETAPAS_FUNIL = [[HubSite.t("t48"), "Para decidir"], [HubSite.t("t49"), HubSite.t("t50")],
                        [HubSite.t("t51"), HubSite.t("t52")], [HubSite.t("t53"), HubSite.t("t54")],
                        ["conferidos", "Conferidos"]];
  const ROTULO_CAUSA = { mercado: "mercado", [HubSite.t("t55")]: HubSite.t("t55"), escada: "escada" };
  const TIPOS_COMANDO = ["PROCESSO_FORCAR", "PROCESSO_PARAR"];
  const ROTULO_COMANDO = { PROCESSO_FORCAR: "Forçar processo", PROCESSO_PARAR: "Parar processo" };
  const ROTULO_TIPO = { VIGIA_LOTE: HubSite.t("t56"), LOTE_COMPLETO: "Lote completo", LOTE_RAPIDO: "Lote rápido",
                        BUSCAR_PRECO_LOTE: HubSite.t("t57"), BUSCAR_PRECO_INVENTARIO: HubSite.t("t58"),
                        REMONTAR_FILA: HubSite.t("t59"),
                        ABRIR_FILA_SISTEMA: HubSite.t("t60"), SINCRONIZAR_TUDO: HubSite.t("t61"),
                        APLICAR_TOP40: HubSite.t("t62"),
                        RECUSAR_TOP40: HubSite.t("t63"),
                        APROVAR_CATALOGO_INDICE: HubSite.t("t64"),
                        RECUSAR_CATALOGO_INDICE: HubSite.t("t65"),
                        DESCONSIDERAR_ANUNCIO: HubSite.t("t66"),
                        MANTER_ANUNCIO: HubSite.t("t67"),
                        DESFAZER_ANUNCIO: HubSite.t("t68"),
                        VOLTAR_A_COMPRA: HubSite.t("t69"),
                        MANTER_FORA_DA_COMPRA: HubSite.t("t70") };
  const TEXTO_TENTATIVA = { publicada: "publicada", parcial: HubSite.t("t71"), [HubSite.t("t1860")]: HubSite.t("t72"),
                            falhou: HubSite.t("t73"), outra: HubSite.t("t74"),
                            ilegivel: HubSite.t("t75") };
  const VERSAO_PEDIDO = HubSite.t("t1821");
  const TIPOS_DO_FORNECEDOR = ["LOTE_COMPLETO", "LOTE_RAPIDO", HubSite.t("t76")];
  const EXPLICA_PEDIDO = {
    LOTE_COMPLETO: HubSite.t("t77"),
    LOTE_RAPIDO: HubSite.t("t78"),
    BUSCAR_PRECO_LOTE: HubSite.t("t79") };
  const TIPOS_DO_INVENTARIO = [HubSite.t("t80"), "REMONTAR_FILA", HubSite.t("t81")];
  const TIPOS_GERAIS = ["SINCRONIZAR_TUDO"];
  const TIPOS_TOP40 = ["APLICAR_TOP40", "RECUSAR_TOP40"];
  const TIPOS_INDICE = [HubSite.t("t82"), HubSite.t("t83")];
  const TIPOS_ANUNCIO = ["DESCONSIDERAR_ANUNCIO", "MANTER_ANUNCIO", "DESFAZER_ANUNCIO"];
  const TIPOS_DECIDIR_ANUNCIO = ["DESCONSIDERAR_ANUNCIO", "MANTER_ANUNCIO"];
  const TIPOS_FORA = [HubSite.t("t84"), HubSite.t("t85")];
  const ZZ3 = HubSite.t("t1832");
  const ZZ4 = HubSite.t("t1826");
  const ROTULO_TENDENCIA = { sobe: "↑ subindo", desce: "↓ caindo", estavel: "→ estável", [HubSite.t("t1568")]: "sem histórico" };
  const ROTULO_FONTE_TOP40 = { [HubSite.t("t1835")]: HubSite.t("t86"), [HubSite.t("t1836")]: HubSite.t("t87"),
    [HubSite.t("t1837")]: HubSite.t("t88"), [HubSite.t("t1838")]: HubSite.t("t89"),
    [HubSite.t("t1839")]: HubSite.t("t90"), [HubSite.t("t1840")]: HubSite.t("t91"),
    [HubSite.t("t1861")]: HubSite.t("t92"), [HubSite.t("t1862")]: HubSite.t("t93") };
  const ROTULO_IA_TOP40 = { concluida: "concluída", [HubSite.t("t1863")]: HubSite.t("t94"),
    indisponivel: "indisponível", [HubSite.t("t1864")]: HubSite.t("t95"), falhou: "falhou" };
  const TEXTO_MOTIVO_IA_TOP40 = { desligada: HubSite.t("t96"),
    [HubSite.t("t1865")]: HubSite.t("t97"), [HubSite.t("t1866")]: HubSite.t("t98"),
    orcamento: HubSite.t("t99"), outro: HubSite.t("t100") };
  const LINHAS_CATALOGO_TOP40 = HubSite.t("t1827");
  const LINHAS_TABELA_PRECOS = HubSite.t("t1824");
  const ESTILO_CAMPO = HubSite.t("t101") +
    HubSite.t("t102");
  const ROTULO_BOTAO = { LOTE_COMPLETO: "Completo", LOTE_RAPIDO: "Rápido", BUSCAR_PRECO_LOTE: "Buscar preço",
                         BUSCAR_PRECO_INVENTARIO: HubSite.t("t103"),
                         REMONTAR_FILA: HubSite.t("t104"),
                         ABRIR_FILA_SISTEMA: HubSite.t("t105"), SINCRONIZAR_TUDO: "Sincronizar tudo", APLICAR_TOP40: "Aprovar",
                         RECUSAR_TOP40: "Recusar", APROVAR_CATALOGO_INDICE: "Aprovar", RECUSAR_CATALOGO_INDICE: "Recusar",
                         DESCONSIDERAR_ANUNCIO: "Desconsiderar", MANTER_ANUNCIO: "Manter", DESFAZER_ANUNCIO: "Desfazer",
                         VOLTAR_A_COMPRA: HubSite.t("t106"), MANTER_FORA_DA_COMPRA: "Manter fora" };
  const ALFABETO_CODIGO = "abcdefghijklmnopqrstuvwxyz0123456789";
  const TAMANHO_CODIGO = HubSite.t("t1816");
  const E = { est: null, erro: null, lidoEm: null, carregando: false, dono: false, meuId: null, aba: abaDoEndereco() || "visao",
              abrindo: {}, links: {}, enviados: [], enviando: {}, confirmando: null, avisos: {}, logs: {}, retiradas: {},
              motivosTop40: {}, operacao: null, processoAberto: null, legendaAberta: {},
              top40: { busca: "", marca: "", todos: false, medicao: false },
              tabelaPrecos: { busca: "", marca: "", todos: false, visao: "precos", canal: "", [HubSite.t("t1867")]: false,
                              filtroMl: "todos", faixaCofre: HubSite.t("t107"), soManuais7d: false },
              filtroProcesso: "todas",
              logAgenteImAberto: false };
  let aprovacao = null;
  let aprovacaoApi = null;
  let hostOperacao = null;
  let hostSala = null;
  const SIT = { linhas: null, semPreco: null, [HubSite.t("t1868")]: null, [HubSite.t("t1869")]: null, [HubSite.t("t1870")]: null,
                [HubSite.t("t1871")]: null, id: null, pedido: null, erro: null, carregando: false, aberto: null };
  const $ = (id) => document.getElementById(id);
  function zz5(v) {
    return typeof v === "string" && /^https:\/\//i.test(v) ? v : null;
  }
  function el(tag, attrs, ...filhos) {
    const e = document.createElement(tag);
    for (const [k, v0] of Object.entries(attrs || {})) {
      const v = k === "href" ? zz5(v0) : v0;
      if (v === null || v === undefined || v === false) continue;
      if (k === "class") e.className = v;
      else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? "" : v);
    }
    for (const f of filhos.flat()) {
      if (f !== null && f !== undefined && f !== false) e.append(f instanceof Node ? f : document.createTextNode(String(f)));
    }
    return e;
  }
  function numero(v) { return typeof v === "number" && Number.isFinite(v) ? v : null; }
  function brl(v) {
    const n = numero(v);
    return n === null ? "—" : "R$ " + n.toLocaleString("pt-BR", { [HubSite.t("t1872")]: 2, [HubSite.t("t1873")]: 2 });
  }
  function brlRedondo(v) { const n = numero(v); return n === null ? "—" : "R$ " + n.toLocaleString("pt-BR", { [HubSite.t("t1873")]: 0 }); }
  function inteiro(v) { const n = numero(v); return n === null ? "—" : n.toLocaleString("pt-BR", { [HubSite.t("t1873")]: 0 }); }
  function pct(fracao) {
    const n = numero(fracao);
    return n === null ? "—" : (n * 100).toLocaleString("pt-BR", { [HubSite.t("t1872")]: 1, [HubSite.t("t1873")]: 1 }) + "%";
  }
  function data(iso) { if (!iso) return null; const d = new Date(iso); return isNaN(d) ? null : d; }
  function dataHora(iso) {
    const d = data(iso);
    return d ? d.toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }) : (iso || "—");
  }
  function hora(iso) { const d = data(iso); return d ? d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }) : "—"; }
  function quandoFoi(iso) {
    const d = data(iso);
    return !d ? "hora desconhecida" : d.toDateString() === new Date().toDateString() ? hora(iso) : dataHora(iso);
  }
  function dataCurta(iso) {
    const p = String(iso || "").slice(0, 10).split("-");
    return p.length === 3 ? p[2] + "/" + p[1] + "/" + p[0] : (iso || "—");
  }
  function plural(n, um, varios) { return inteiro(n) + " " + (n === 1 ? um : varios); }
  function maisNovoPrimeiro(a, b) { return String(b.modificado || "").localeCompare(String(a.modificado || "")); }
  const PASTAS_LEMBRADAS = new Map();
  function pastasDaBusca(q, nova) {
    if (nova || !PASTAS_LEMBRADAS.has(q)) {
      const p = DriveInv.buscar(q).then((r) => r.sort(maisNovoPrimeiro));
      p.catch(() => { if (PASTAS_LEMBRADAS.get(q) === p) PASTAS_LEMBRADAS.delete(q); });
      PASTAS_LEMBRADAS.set(q, p);
    }
    return PASTAS_LEMBRADAS.get(q);
  }
  async function noDrivePorPasta(q, achar) {
    for (const nova of [false, true]) {
      const lembrada = !nova && PASTAS_LEMBRADAS.has(q);
      const r = await achar(await pastasDaBusca(q, nova));
      if (r || !lembrada) return r;
    }
    return null;
  }
  function vazio(...filhos) { return el("div", { class: "h-cartao" }, el("p", { class: "h-nota" }, ...filhos)); }
  function par(rotulo, valor) { return [el("dt", {}, rotulo), el("dd", {}, valor)]; }
  function ausente(v) { return v === null || v === undefined; }
  function diaMes(iso) { const d = dataCurta(iso); return d.length === 10 ? d.slice(0, 5) : d; }
  const NS_SVG = HubSite.t("t108");
  const ICONES = {
    caixa: [HubSite.t("t109"), HubSite.t("t110"), "M12 13v8"],
    relogio: [HubSite.t("t111"), HubSite.t("t112")],
    [HubSite.t("t187")]: [HubSite.t("t111"), HubSite.t("t113"), HubSite.t("t114")],
    etiqueta: [HubSite.t("t115"), "M7.5 7.5h.01"],
    conferido: [HubSite.t("t111"), "M8 12l3 3 5-6"],
    tendencia: ["M3 17l6-6 4 4 8-8", HubSite.t("t116")],
    sala: [HubSite.t("t117"), HubSite.t("t118"), "M7 12h2", "M15 12h2"],
  };
  function svg(tag, attrs, ...filhos) {
    const e = document.createElementNS(NS_SVG, tag);
    for (const [k, v] of Object.entries(attrs || {})) e.setAttribute(k, String(v));
    for (const f of filhos.flat()) if (f) e.append(f);
    return e;
  }
  function icone(nome) {
    return el("span", { class: "h-icone", "aria-hidden": "true" },
      svg("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": 2, "stroke-linecap": "round",
        "stroke-linejoin": "round" }, ...(ICONES[nome] || []).map((d) => svg("path", { d: d }))));
  }
  function barras(itens) {
    const maior = Math.max(1, ...itens.map((i) => numero(i.n) || 0));
    return el("span", { class: HubSite.t("t119"), "aria-hidden": "true" }, ...itens.map((i) =>
      el("i", { class: i.classe, style: "height:" + Math.round(4 + 42 * (numero(i.n) || 0) / maior) + "px" })));
  }
  function anel(fracao) {
    const r = 18, volta = 2 * Math.PI * r, f = Math.min(1, Math.max(0, numero(fracao) || 0));
    return el("span", { class: "h-grafico", "aria-hidden": "true" },
      svg("svg", { width: 48, height: 48, viewBox: "0 0 48 48" },
        svg("circle", { cx: 24, cy: 24, r: r, fill: "none", stroke: "var(--trilha)", "stroke-width": 6 }),
        svg("circle", { cx: 24, cy: 24, r: r, fill: "none", stroke: "currentColor", "stroke-width": 6, "stroke-linecap": "butt",
          "stroke-dasharray": (volta * f) + " " + volta, transform: HubSite.t("t120") })));
  }
  function nomeDaMaquina(est) {
    const maquina = est && est.pc && est.pc.maquina;
    return maquina === "servidor" ? "Servidor" : maquina === "notebook" ? "Notebook" : "PC";
  }
  function aMaquina(inicio) {
    const n = nomeDaMaquina(E.est);
    return (inicio ? "O " : "o ") + (n === "PC" ? n : n.toLowerCase());
  }
  function pcSemResponder(est) {
    const d = data(est && est[HubSite.t("t1856")]);
    const ciclo = numero(est && est.pc && est.pc[HubSite.t("t1874")]);
    if (!d || !ciclo) return true;
    return Date.now() - d.getTime() > CICLOS_ATE_PC_SEM_RESPONDER * ciclo * 60000;
  }
  async function lerEstado() {
    const q = HubSite.t("t121") + DriveInv.aspas(PASTAS.estado) + HubSite.t("t122") + DriveInv.aspas(ARQUIVO_ESTADO) + "'";
    const achados = (await DriveInv.buscar(q)).sort(maisNovoPrimeiro);
    if (!achados.length) {
      return { est: null, erro: HubSite.t("t123") + ARQUIVO_ESTADO + HubSite.t("t124") };
    }
    let est;
    try {
      est = JSON.parse(await DriveInv.lerTexto(achados[0].id));
    } catch (e) {
      if (e instanceof SyntaxError) return { est: null, erro: "estado ilegível (" + e.message + ")" };
      throw e;
    }
    if (!est || typeof est !== "object" || est.versao !== VERSAO_ESTADO) {
      return { est: null, erro: HubSite.t("t125") + String(est && est.versao) + HubSite.t("t126") + VERSAO_ESTADO + ")" };
    }
    return { est, erro: null };
  }
  async function carregar(manual) {
    if (manual === true && E.aba === "inventario" && aprovacaoApi && typeof aprovacaoApi.recarregar === "function") {
      try { aprovacaoApi.recarregar(); } catch (e) {   }
    }
    if (manual === true) relerLogsPendentes();
    if (E.carregando) return;
    E.carregando = true;
    desenharFaixa();
    const operacao = lerOperacao();
    try {
      const r = await lerEstado();
      E.est = HubSite.semPedidos(r.est);
      E.erro = r.erro;
      if (r.est) { E.lidoEm = new Date(); reconciliarEnviados(); }
    } catch (e) {
      E.erro = HubSite.t("t127") + DriveInv.explicar(e);
    } finally {
      E.carregando = false;
      render();
      operacao.then(() => { if (E.aba === "visao") desenharConteudo(); });
    }
  }
  async function lerOperacao() {
    if (!window.Operacao || typeof window.Operacao.resumo !== "function") {
      E.operacao = { estado: HubSite.t("t128") };
    } else {
      try {
        E.operacao = await window.Operacao.resumo();
      } catch (e) {
        E.operacao = { estado: "erro", motivo: String((e && e.message) || e) };
      }
    }
    if (E.aba === "visao") desenharConteudo();
  }
  async function descobrirDono() {
    let u = null;
    try {
      u = window.claude && window.claude.use ? await window.claude.use("user") : null;
      E.dono = u ? (await u.isOwner()) === true : false;
    } catch (e) {
      E.dono = false;
    }
    try {
      E.meuId = u ? await u.id() : null;
    } catch (e) {
      E.meuId = null;
    }
    render();
    agendarWmsCiclo();
  }
  function render() { desenharFaixa(); desenharAbas(); desenharConteudo(); desenharSincronizar(); }
  function desenharFaixa() {
    const f = $("hub-faixa");
    f.textContent = "";
    const velho = !!E.est && pcSemResponder(E.est);
    f.className = "h-faixa" + (velho || (!E.est && E.erro) ? " ambar" : "");
    const relogio = $("hub-hora");
    if (relogio) { relogio.textContent = ""; relogio.removeAttribute("title"); }
    if (E.est) {
      const maquina = nomeDaMaquina(E.est);
      if (velho) f.append(el("span", { class: "h-forte" }, maquina + HubSite.t("t129") + dataHora(E.est[HubSite.t("t1856")]) + HubSite.t("t130")));
      else if (relogio) {
        relogio.textContent = E.carregando ? "atualizando…" : "Atualizado às " + hora(E.est[HubSite.t("t1856")]);
        relogio.title = maquina + " respondendo";
      } else f.append(el("span", { "data-passa": "" }, "Atualizado às " + hora(E.est[HubSite.t("t1856")]) + " · " + maquina + " respondendo"));
      const s = resumoSistema(E.est.sistema);
      f.append(el("span", { class: s.classe }, s.texto));
      const ileg = E.est[HubSite.t("t1875")] || [];
      if (ileg.length) {
        f.append(el("span", { class: "t-sinal" }, plural(ileg.length, "fonte ilegível", "fontes ilegíveis") + ": " +
          ileg.map((i) => i.fonte + " (" + i.motivo + ")").join("; ")));
      }
    } else if (!E.erro) {
      f.append(el("span", { "data-passa": "" }, HubSite.t("t131")));
    }
    faixaDaSincronia(f);
    if (E.erro) f.append(el("span", { class: "t-erro" }, E.erro.charAt(0).toUpperCase() + E.erro.slice(1)));
    if (E.carregando && E.est && !relogio) f.append(el("span", { class: "h-fraco", "data-passa": "" }, "atualizando…"));
    const fala = Array.from(f.children).filter((c) => !c.hasAttribute("data-passa")).map((c) => c.textContent).join(". ");
    const anuncio = $("hub-anuncio");
    if (anuncio && E.anuncioFaixa !== undefined && fala && fala !== E.anuncioFaixa) anuncio.textContent = fala;
    E.anuncioFaixa = fala;
  }
  function resumoSistema(sis) {
    const s = sis || {};
    if (s.estado === HubSite.t("t132")) return { classe: "t-sinal", texto: HubSite.t("t133") };
    if (s.estado !== "ok") return { classe: "t-sinal", texto: HubSite.t("t134") };
    const n = (s[HubSite.t("t1876")] || []).length;
    if (s.codigo !== 0) {
      return { classe: "t-erro", texto: HubSite.t("t135") + dataHora(s.quando) +
        (n ? " (" + plural(n, HubSite.t("t136"), HubSite.t("t137")) + ")" : "") + (s.vencida ? " · atrasada" : "") };
    }
    if (s.vencida) return { classe: "t-sinal", texto: HubSite.t("t138") + dataHora(s.quando) + ")" };
    return { classe: "", texto: HubSite.t("t139") + dataHora(s.quando) };
  }
  function podeVerPrecos() {
    if (E.dono) return true;
    const est = E.est;
    if (!est) return true;
    if ((est[HubSite.t("t1875")] || []).some((i) => (i || {}).fonte === HubSite.t("t140"))) return false;
    const lista = est[HubSite.t("t140")];
    return !Array.isArray(lista) || (!!E.meuId && lista.includes(E.meuId));
  }
  function abasVisiveis() { return ABAS.filter((a) => (!a.soDono || E.dono) && (a.id !== "inventario" || podeVerPrecos())); }
  function abaVisivel(id) { return abasVisiveis().some((a) => a.id === id); }
  const HORAS_LOTE_ATRASADO = HubSite.t("t1822");
  function seloDaAba(id) {
    const v = (E.est || {})[HubSite.t("t1877")] || {};
    if (v.estado === "ilegivel") return null;
    let n = 0, texto = "", atrasado = false;
    if (id === "inventario") {
      const inv = v.inventario || {};
      const cx = inv.caixa;
      if (E.dono && inv.estado === "ok" && cx && typeof cx[HubSite.t("t1878")] === "number" && typeof cx.mercado === "number") {
        n = cx[HubSite.t("t1878")] + cx.mercado;
        texto = HubSite.t("t141");
      } else {
        n = inv.estado === "ok" ? (inv[HubSite.t("t1517")] || 0) : 0;
        texto = " para decidir";
      }
    } else if (id === "lotes") {
      n = ((v.aguardando || {}).total || 0) + ((v[HubSite.t("t1879")] || {}).total || 0);
      texto = HubSite.t("t142");
      const antigo = data((v.aguardando || {})[HubSite.t("t1880")]);
      atrasado = !!antigo && Date.now() - antigo.getTime() > HORAS_LOTE_ATRASADO * 3600000;
    } else if (id === "execucoes") {
      const im = (E.est || {})[HubSite.t("t1712")] || {};
      n = im.estado === "ok" ? (im.alertas || []).filter((a) => a.nivel === "erro").length : 0;
      texto = HubSite.t("t143");
      atrasado = true;
    }
    if (!(n > 0)) return null;
    return { n: n, rotulo: inteiro(n) + texto + (atrasado ? ", atrasado" : ""), atrasado: atrasado };
  }
  function marcarRolagemDasAbas(nav) {
    const esq = nav.scrollLeft > 2, dir = nav.scrollLeft + nav.clientWidth < nav.scrollWidth - 2;
    if (esq || dir) nav.dataset.rola = esq && dir ? "ambos" : esq ? "esq" : "dir";
    else delete nav.dataset.rola;
  }
  function irParaAba(id, foco) {
    E.aba = id;
    if (id !== "sala" && window.Sala && typeof window.Sala.pausar === "function") window.Sala.pausar();
    try { history.replaceState(null, "", "#" + id); } catch (_) {   }
    render();
    const m = $("hub-conteudo"), topo = document.querySelector(".h-topo");
    const zz6 = m ? m.getBoundingClientRect().top - (topo ? topo.getBoundingClientRect().height : 0) : 0;
    if (zz6 < 0) window.scrollBy(0, zz6);
    if (id === "visao" && hostOperacao) lerOperacao();
    if (foco) { const b = $("aba-" + id); if (b) b.focus(); }
  }
  function abaDoEndereco() {
    const h0 = String(location.hash || "").replace(/^#/, "");
    const h = ALIAS_DE_ABA[h0] || h0;
    if (ALIAS_DE_ABA[h0]) try { history.replaceState(null, "", "#" + h); } catch (_) {   }
    return ABAS.some((a) => a.id === h) ? h : null;
  }
  let abasOuvemTela = false;
  function desenharAbas() {
    const nav = $("hub-abas");
    nav.textContent = "";
    const visiveis = abasVisiveis();
    if (!visiveis.some((a) => a.id === E.aba)) E.aba = visiveis[0].id;
    const pagina = document.querySelector(".h-pagina");
    if (pagina) pagina.dataset.aba = E.aba;
    for (const a of visiveis) {
      const selo = seloDaAba(a.id);
      const ativa = a.id === E.aba;
      if (GRUPO_DA_ABA[a.id]) nav.append(el("span", { class: HubSite.t("t144"), "aria-hidden": "true" }, GRUPO_DA_ABA[a.id]));
      const soIcone = ABA_SO_ICONE[a.id];
      nav.append(el("button", { type: "button", role: "tab", class: "h-aba" + (soIcone ? HubSite.t("t145") : ""), id: "aba-" + a.id,
        "aria-selected": String(ativa), "aria-controls": "hub-conteudo", tabindex: ativa ? "0" : "-1",
        "aria-label": selo ? a.rotulo + ", " + selo.rotulo : (soIcone ? a.rotulo : null),
        title: selo ? selo.rotulo : (soIcone ? a.rotulo : null),
        onclick: () => irParaAba(a.id) },
        soIcone ? [icone(soIcone), el("span", { class: HubSite.t("t146") }, a.rotulo)] : a.rotulo,
        selo ? el("span", { class: HubSite.t("t147") + (selo.atrasado ? " sinal" : ""), "aria-hidden": "true" }, inteiro(selo.n)) : null));
    }
    nav.onkeydown = (ev) => {
      const i = visiveis.findIndex((a) => a.id === E.aba);
      const zz6 = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: visiveis.length - 1 }[ev.key];
      if (zz6 === undefined) return;
      ev.preventDefault();
      irParaAba(visiveis[(zz6 + visiveis.length) % visiveis.length].id, true);
    };
    const conteudo = $("hub-conteudo");
    if (conteudo) { conteudo.setAttribute("role", "tabpanel"); conteudo.setAttribute("aria-labelledby", "aba-" + E.aba); }
    const atual = $("aba-" + E.aba);
    if (atual && atual.scrollIntoView && nav.scrollWidth > nav.clientWidth) atual.scrollIntoView({ block: "nearest", inline: "nearest" });
    nav.onscroll = () => marcarRolagemDasAbas(nav);
    if (!abasOuvemTela) { abasOuvemTela = true; window.addEventListener("resize", () => marcarRolagemDasAbas(nav)); }
    marcarRolagemDasAbas(nav);
  }
  function desenharConteudo() {
    const m = $("hub-conteudo");
    if (E.est && E.aba === "inventario" && aprovacao && m.contains(aprovacao)) {
      const r = $(HubSite.t("t148"));
      if (r) {
        const t = $(HubSite.t("t149"));
        if (t) trocarGuardandoBusca(t, blocoTabelaPrecos());
        r.replaceWith(blocoResumoInventario());
        return;
      }
    }
    if (E.aba === "operacao") {
      if (!(hostOperacao && m.contains(hostOperacao))) m.replaceChildren(abaOperacao());
      return;
    }
    if (E.aba === "sala" && E.est) {
      if (!(hostSala && m.contains(hostSala))) m.replaceChildren(abaSala());
      window.Sala && window.Sala.atualizar(E.est);
      return;
    }
    const ativo = document.activeElement;
    const focoTop40 = ativo && m.contains(ativo) && ativo.getAttribute && ativo.getAttribute(HubSite.t("t150")) !== null
      ? { id: ativo.getAttribute(HubSite.t("t150")), ini: ativo.selectionStart, fim: ativo.selectionEnd } : null;
    const atributoBusca = ativo && m.contains(ativo) && ativo.hasAttribute
      ? [HubSite.t("t151"), HubSite.t("t152"), HubSite.t("t153"), HubSite.t("t154")].find((a) => ativo.hasAttribute(a)) : null;
    const focoBusca = atributoBusca ? { atributo: atributoBusca, ini: ativo.selectionStart, fim: ativo.selectionEnd } : null;
    const pedido = E.focar;
    E.focar = null;
    const chave = pedido || (ativo && ativo !== document.body && m.contains(ativo) ? chaveFoco(ativo) : null);
    const iguais = (raiz) => Array.from(raiz.querySelectorAll(SELETOR_FOCO)).filter((c) => chaveFoco(c) === chave);
    const ordem = chave && !pedido ? Math.max(iguais(m).indexOf(ativo), 0) : 0;
    m.style.minHeight = m.offsetHeight + "px";
    m.textContent = "";
    try {
      if (!E.est) {
        m.append(vazio(E.carregando ? HubSite.t("t155") : HubSite.t("t156") + (E.erro ? HubSite.t("t157") : ".")));
        if (E.aba === "visao") m.append(el("div", { class: "h-kpis" }, cartaoOperacao(E.operacao)));
        return;
      }
      const desenho = { visao: abaVisao, lotes: abaLotes, negociacao: abaNegociacao, compra: abaCompraAjustada, fornecedores: abaFornecedores, inventario: abaInventario, mercado: abaMercado,
                        operacao: abaOperacao, top40: abaTop40, projeto: abaProjeto, execucoes: abaExecucoes,
                        reparo: abaReparo, aparelho: () => HubSite.aviso("Aparelho"), trava: abaTrava }[E.aba] || abaVisao;
      m.append(desenho());
    } finally {
      m.style.minHeight = "";
    }
    if (chave && !focoTop40 && !focoBusca) {
      const zz6 = iguais(m)[ordem];
      if (zz6) zz6.focus(pedido ? undefined : { preventScroll: true });
    }
    if (focoTop40) {
      const campo = Array.from(m.querySelectorAll(HubSite.t("t158"))).find((c) => c.getAttribute(HubSite.t("t150")) === focoTop40.id);
      if (campo) { campo.focus(); try { campo.setSelectionRange(focoTop40.ini, focoTop40.fim); } catch (_) {   } }
    }
    if (focoBusca) {
      const campo = m.querySelector("[" + focoBusca.atributo + "]");
      if (campo) { campo.focus(); try { campo.setSelectionRange(focoBusca.ini, focoBusca.fim); } catch (_) {   } }
    }
  }
  function trocarGuardandoBusca(velho, novo) {
    const ativo = document.activeElement;
    const tinha = ativo && velho.contains(ativo) && ativo.hasAttribute(HubSite.t("t152"))
      ? { ini: ativo.selectionStart, fim: ativo.selectionEnd } : null;
    velho.replaceWith(novo);
    const campo = tinha && novo.querySelector(HubSite.t("t159"));
    if (campo) { campo.focus({ preventScroll: true }); try { campo.setSelectionRange(tinha.ini, tinha.fim); } catch (_) {   } }
  }
  function tabelaOuFrase(no, frase) {
    const corpo = no.querySelector("tbody");
    return corpo && !corpo.children.length ? el("p", { class: "h-nota" }, frase) : no;
  }
  const SEM_LEITURA = "Sem leitura";
  function cartaoNumero(rotulo, valor, legenda, classe, nomeIcone, grafico) {
    return el("article", { class: "h-kpi" + (classe ? " " + classe : "") },
      el("div", { class: HubSite.t("t160") }, icone(nomeIcone), el("p", { class: HubSite.t("t161") }, rotulo)),
      el("p", { class: HubSite.t("t162") + (valor === SEM_LEITURA ? HubSite.t("t163") : "") }, valor),
      el("div", { class: HubSite.t("t164") }, legendaKpi(rotulo, legenda), grafico || null));
  }
  const GRAVE = "!!";
  const LEGENDA_INTEIRA = new Set([HubSite.t("t165")]);
  const LEGENDA_FIXAS = { [HubSite.t("t166")]: HubSite.t("t1813"), [HubSite.t("t167")]: HubSite.t("t1813"), [HubSite.t("t168")]: HubSite.t("t1813"), [HubSite.t("t169")]: HubSite.t("t1813") };
  function legendaKpi(rotulo, legenda) {
    const todas = String(legenda || "").split(" · ");
    const graves = todas.filter((p) => p.startsWith(GRAVE)).map((p) => p.slice(GRAVE.length));
    const resto = todas.filter((p) => !p.startsWith(GRAVE));
    const alerta = graves.length ? el("p", { class: HubSite.t("t170") }, el("strong", {}, "Atenção: "), graves.join(" · ")) : null;
    const fixasN = LEGENDA_INTEIRA.has(rotulo) ? resto.length : LEGENDA_FIXAS[rotulo] || 2;
    const fixas = el("p", { class: HubSite.t("t171") }, resto.slice(0, fixasN).map((p) => el("span", {}, p)));
    if (resto.length <= fixasN) return alerta ? el("div", { class: HubSite.t("t172") }, alerta, fixas) : fixas;
    const mais = el("details", { class: HubSite.t("t173"), open: E.legendaAberta[rotulo] === true,
      ontoggle: (ev) => { E.legendaAberta[rotulo] = ev.target.open; } },
      el("summary", {}, "Ver mais"), el("p", { class: HubSite.t("t171") }, resto.slice(fixasN).map((p) => el("span", {}, p))));
    mais.addEventListener("click", (ev) => ev.stopPropagation());
    mais.addEventListener("keydown", (ev) => ev.stopPropagation());
    return el("div", { class: HubSite.t("t172") }, alerta, fixas, mais);
  }
  function brlCompacto(v) {
    const n = numero(v);
    if (n === null) return "—";
    if (Math.abs(n) >= 1e6) return "R$ " + (n / 1e6).toLocaleString("pt-BR", { [HubSite.t("t1873")]: 2 }) + " mi";
    if (Math.abs(n) >= 1e3) return "R$ " + Math.round(n / 1e3).toLocaleString("pt-BR") + " mil";
    return brlRedondo(n);
  }
  function variacao(agora, antes) {
    const a = numero(agora), b = numero(antes);
    if (a === null || b === null || b <= 0) return null;
    const f = a / b - 1;
    return (f < 0 ? "−" : "+") + Math.abs(f * 100).toLocaleString("pt-BR", { [HubSite.t("t1872")]: 1, [HubSite.t("t1873")]: 1 }) + "%";
  }
  const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
  function mesAno(aaaamm) {
    const p = String(aaaamm || "").split("-");
    return p.length === 2 && MESES[Number(p[1]) - 1] ? MESES[Number(p[1]) - 1] + "/" + p[0] : (aaaamm || "—");
  }
  function kpiSemLeitura(rotulo, icone, b, padrao) {
    return { rotulo: rotulo, icone: icone, valor: SEM_LEITURA, classe: "sinal",
      legenda: (b && b.motivo) || padrao || HubSite.t("t174") };
  }
  function kpiVendasDiretoria(b) {
    const rotulo = HubSite.t("t167");
    if (!b || b.estado !== "ok" || !b.atual) return kpiSemLeitura(rotulo, "tendencia", b, HubSite.t("t175"));
    const a = b.atual, ant = b.anterior, se = b.semana, sa = b[HubSite.t("t1881")];
    const cmp = ant ? variacao(a.receita, ant.receita) : null;
    const p = String(b.desde || "").split("-").map(Number);
    const chega = p.length === 3 ? new Date(p[0], p[1] - 1, p[2] + HubSite.t("t3")) : null;
    const desdeCmp = chega && !isNaN(chega) ? String(chega.getDate()).padStart(2, "0") + "/" + String(chega.getMonth() + 1).padStart(2, "0") : null;
    const sem = se && sa ? variacao(se.receita, sa.receita) : null;
    return { rotulo: rotulo, icone: "tendencia", valor: brlCompacto(a.receita), classe: "",
      legenda: [(b.canal || HubSite.t("t176")) + ": " + plural(a.unidades, "un", "un") + " de " + diaMes(a.inicio) + " a " + diaMes(a.fim),
        ausente(a[HubSite.t("t1882")]) ? null : "líquido " + brlCompacto(a[HubSite.t("t1882")]) + HubSite.t("t177"),
        cmp ? cmp + HubSite.t("t178")
          : HubSite.t("t179") + (desdeCmp || "—"),
        sem ? "última semana " + sem + " (" + plural(se.unidades, "un", "un") + ")" : null,
        HubSite.t("t180") + inteiro(a.cancelados) + ")",
        a[HubSite.t("t1883")] ? plural(a[HubSite.t("t1883")], HubSite.t("t181"), HubSite.t("t182")) + " à parte" : null].filter(Boolean).join(" · ") };
  }
  function kpiComprasDiretoria(b) {
    const rotulo = HubSite.t("t168");
    if (!b || b.estado !== "ok") return kpiSemLeitura(rotulo, "etiqueta", b, HubSite.t("t183"));
    return { rotulo: rotulo, icone: "etiqueta", valor: brlCompacto(b.valor), classe: "",
      legenda: [plural(b.unidades, "un", "un") + HubSite.t("t184") + mesAno(b.mes),
        mesAno(b[HubSite.t("t1884")]) + ": " + brlCompacto(b[HubSite.t("t1885")]) + " (" + plural(b[HubSite.t("t1886")], "un", "un") + ")",
        b[HubSite.t("t1887")] ? plural(b[HubSite.t("t1887")], "un", "un") + HubSite.t("t185") : null,
        HubSite.t("t186")].filter(Boolean).join(" · ") };
  }
  function kpiLotesNaMesa(b) {
    const rotulo = HubSite.t("t169");
    if (!b || b.estado !== "ok") return kpiSemLeitura(rotulo, HubSite.t("t187"), b, HubSite.t("t188"));
    const lotes = b.lotes || [];
    const semNum = b[HubSite.t("t1888")] ? plural(b[HubSite.t("t1888")], HubSite.t("t189"), HubSite.t("t190")) + HubSite.t("t191") : null;
    if (!lotes.length) return { rotulo: rotulo, icone: HubSite.t("t187"), valor: brlCompacto(0), classe: "",
      legenda: [HubSite.t("t192"), semNum].filter(Boolean).join(" · ") };
    const zz6 = ausente(b[HubSite.t("t1889")]) ? HubSite.t("t193")
      : (b.atingem ? inteiro(b.atingem) + " de " + inteiro(lotes.length) + (b.atingem === 1 ? " atinge" : " atingem")
        : "nenhum de " + inteiro(lotes.length) + " atinge") + HubSite.t("t194") + pct(b[HubSite.t("t1889")]);
    return { rotulo: rotulo, icone: HubSite.t("t187"), valor: brlCompacto(b.valor),
      classe: !ausente(b[HubSite.t("t1889")]) && !b.atingem ? "sinal" : "",
      legenda: [HubSite.t("t195"), zz6,
        lotes.slice(0, 3).map((x) => x.nome + " " + pct(x[HubSite.t("t1335")])).join(", ") + (lotes.length > 3 ? " e mais " + inteiro(lotes.length - 3) : ""),
        semNum].filter(Boolean).join(" · ") };
  }
  function seloDiretoria(s, an, c) {
    s = s || {}; an = an || {}; c = c || {};
    const conf = s.estado === "ok" && s.aprovada ? HubSite.t("t196") + dataHora(s.quando)
      : s.estado === "ok" ? (s.codigo !== 0 ? HubSite.t("t197") : HubSite.t("t198"))
      : HubSite.t("t199");
    const anc = ausente(an.fracao) ? HubSite.t("t200")
      : HubSite.t("t201") + pct(an.fracao) + HubSite.t("t202");
    const col = c.estado === "ok" && !(c.avisos || []).length ? HubSite.t("t203")
      : c.estado === "ok" || c.estado === HubSite.t("t204") ? HubSite.t("t205") : HubSite.t("t206");
    return [conf, anc, col].join(" · ");
  }
  function blocoDiretoria() {
    const v = (E.est && E.est[HubSite.t("t1877")]) || {};
    const d = v.diretoria || {};
    const cartoes = [kpiVendasDiretoria(d.vendas), kpiComprasDiretoria(d.compras), kpiLotesNaMesa(d[HubSite.t("t1890")])]
      .map((k) => cartaoNumero(k.rotulo, k.valor, k.legenda, k.classe, k.icone));
    return el("section", { class: "h-diretoria" },
      el("div", { class: HubSite.t("t207") }, cartoes, cartaoOperacao(E.operacao)),
      el("p", { class: HubSite.t("t208") }, seloDiretoria((E.est && E.est.sistema) || {}, v[HubSite.t("t1891")], v.coletas)));
  }
  function abaVisao() {
    const v = E.est[HubSite.t("t1877")] || {};
    if (v.estado === "ilegivel") return el("div", { class: "h-pilha" }, blocoDiretoria(), vazio(HubSite.t("t209") + v.motivo));
    const l7 = v[HubSite.t("t1892")] || {}, ag = v.aguardando || {}, an = v[HubSite.t("t1891")] || {};
    const inv = v.inventario || {}, ca = v.carga || {}, me = v.mercado || {};
    const si = (E.est.inventario || {}).situacao || {};
    const qualiFoto = ["situação de " + quandoFoi(si[HubSite.t("t1893")]), si.defasada ? "foto defasada" : null,
      si[HubSite.t("t1894")] ? "foto de " + plural(si[HubSite.t("t1895")], "dia", "dias") : null].filter(Boolean);
    const zz7 = si.estado !== "ok" ? HubSite.t("t210")
      : inv[HubSite.t("t1896")] > 0 ? " · " + GRAVE + plural(inv[HubSite.t("t1896")], HubSite.t("t211"), HubSite.t("t212")) +
        " (" + qualiFoto.join(", ") + ")" : "";
    const lotes = cartaoNumero(HubSite.t("t165"), inteiro(l7.total),
      (ausente(l7.fornecedores) ? "" : "de " + plural(l7.fornecedores, "fornecedor", "fornecedores") + " · ") +
      inteiro(l7.OK) + " validados · " + inteiro(l7["COM RESSALVA"]) + " com ressalva · " + (l7.REPROVADO ? GRAVE : "") + inteiro(l7.REPROVADO) + " reprovados" +
        (l7.PENDENTE ? " · " + inteiro(l7.PENDENTE) + " pendentes" : "") +
        (l7.corrigidas ? " · " + plural(l7.corrigidas, HubSite.t("t213"), HubSite.t("t214")) : ""),
      l7.REPROVADO ? "erro" : "", "caixa",
      l7.total ? barras([{ n: l7.OK, classe: "b-certo" }, { n: (l7["COM RESSALVA"] || 0) + (l7.PENDENTE || 0), classe: "b-sinal" }, { n: l7.REPROVADO, classe: "b-erro" }]) : null);
    const pn = v[HubSite.t("t1897")] || {};
    const totalAg = (ag.total || 0) + (pn.decidir || 0);
    const aguardando = cartaoNumero("Aguardando", inteiro(totalAg),
      totalAg ? plural(ag.retidas || 0, "análise retida", "análises retidas") + " · " +
        plural(ag.pedidos || 0, HubSite.t("t215"), HubSite.t("t216")) +
        (ag.pausadas ? " · " + plural(ag.pausadas, "rodada pausada", "rodadas pausadas") : "") +
        (pn.decidir ? " · " + plural(pn.decidir, HubSite.t("t217"), HubSite.t("t218")) : "") +
        (pn[HubSite.t("t1898")] ? " · " + plural(pn[HubSite.t("t1898")], HubSite.t("t219"), HubSite.t("t220")) : "") +
        (ag[HubSite.t("t1880")] ? " · desde " + dataHora(ag[HubSite.t("t1880")]) : "")
        : (pn[HubSite.t("t1898")] ? plural(pn[HubSite.t("t1898")], HubSite.t("t219"), HubSite.t("t220")) : "nada esperando"),
      totalAg ? "sinal" : "laranja", "relogio");
    const semRef = (ausente(an[HubSite.t("t1899")])
      ? plural(an[HubSite.t("t1900")] || 0, HubSite.t("t221"), HubSite.t("t222"))
      : plural(an[HubSite.t("t1899")], HubSite.t("t223"), HubSite.t("t223"))) +
      (an[HubSite.t("t1104")] ? " · " + plural(an[HubSite.t("t1104")], HubSite.t("t224"), HubSite.t("t225")) : "") +
      (an[HubSite.t("t1901")] ? " · " + GRAVE + HubSite.t("t226") + plural(an[HubSite.t("t1901")], "rodada", "rodadas") : "");
    const zz8 = cartaoNumero(HubSite.t("t227"), pct(an.fracao),
      ausente(an.fracao) ? HubSite.t("t228") + semRef
        : "em " + plural(an.rodadas || 0, "rodada", "rodadas") + " · " + semRef,
      "verde", HubSite.t("t187"), ausente(an.fracao) ? null : anel(an.fracao));
    const inventario = inv.estado === "ok"
      ? cartaoNumero(HubSite.t("t229"), ausente(inv[HubSite.t("t1517")]) ? "—" : inteiro(inv[HubSite.t("t1517")]),
          (ausente(inv[HubSite.t("t1517")]) ? HubSite.t("t230") : "para decidir · " + (inv[HubSite.t("t1902")] ? inteiro(inv[HubSite.t("t1902")]) + " já decididas · " : "")) +
          plural(inv[HubSite.t("t51")] || 0, HubSite.t("t52"), HubSite.t("t231")) + " · " +
          inteiro(inv[HubSite.t("t53")]) + " em conferência" + zz7,
          "azul", "etiqueta")
      : cartaoNumero(HubSite.t("t229"), SEM_LEITURA,
          inv.estado === HubSite.t("t232") ? HubSite.t("t233") : HubSite.t("t234"), "sinal", "etiqueta");
    const carga = inv.estado === "ok"
      ? cartaoNumero(HubSite.t("t235"), inteiro(ca.conferidos),
          "conferidos · " + (ca.divergencias ? GRAVE : "") + plural(ca.divergencias || 0, "divergência aberta", "divergências abertas"), ca.divergencias ? "erro" : "",
          "conferido")
      : cartaoNumero(HubSite.t("t235"), SEM_LEITURA, HubSite.t("t236"), "sinal", "conferido");
    const legMercado = me.estado === "ok"
      ? (me[HubSite.t("t1903")] ? (me.principal || HubSite.t("t237"))
        : me.atrasada ? HubSite.t("t238") + frasesTentativa(me[HubSite.t("t1904")]) : HubSite.t("t239"))
      : (me.motivo || (me.estado === HubSite.t("t240") ? HubSite.t("t241") : "—"));
    const mercado = cartaoNumero(HubSite.t("t242"),
      me.estado !== "ok" || !me.edicao ? SEM_LEITURA : me[HubSite.t("t1903")] ? "Em dia" : me.atrasada ? "Atrasado" : "No prazo",
      (me.edicao ? "edição de " + diaMes(me.edicao) + " · " : "") + legMercado,
      me.estado === "ok" && me[HubSite.t("t1903")] ? "verde" : me.estado === "ok" && !me.atrasada ? "" : "sinal", "tendencia");
    if (me.estado === "ok" && me.edicao) mercado.querySelector(HubSite.t("t243")).classList.add(HubSite.t("t244"));
    const fora = [["lotes", lotes, !!l7.REPROVADO], ["inventário", inventario, si.estado === "ok" && inv[HubSite.t("t1896")] > 0],
      ["carga", carga, !!ca.divergencias], [HubSite.t("t245"), zz8, !!an[HubSite.t("t1901")]]];
    const naFrente = fora.filter((f) => f[2]).map((f) => f[1]);
    const dobrados = fora.filter((f) => !f[2]);
    const ci = blocoColetasEIa();
    const ciAviso = !!ci.querySelector(".sinal");
    const nomes = dobrados.map((f) => f[0]).concat(ciAviso ? [] : [HubSite.t("t246")], ["execuções"]);
    const mercadoEmDia = me.estado === "ok" && !!me.edicao && !me.atrasada;
    const emDia = [];
    if (!totalAg) emDia.push(pn[HubSite.t("t1898")] ? plural(pn[HubSite.t("t1898")], HubSite.t("t219"), HubSite.t("t220")) : HubSite.t("t247"));
    if (mercadoEmDia) emDia.push(me[HubSite.t("t1903")] ? HubSite.t("t248") : HubSite.t("t249"));
    const frente = [aguardando, mercado].filter((c, i) => (i === 0 ? totalAg > 0 : !mercadoEmDia)).concat(naFrente);
    return el("div", { class: "h-pilha" }, blocoDiretoria(), blocoSistema(),
      faixaAcoes(v.acoes, E.operacao),
      frente.length ? el("div", { class: HubSite.t("t250") }, frente) : null,
      emDia.length ? el("p", { class: HubSite.t("t251") }, el("strong", {}, "No prazo: "), emDia.join(" · ")) : null,
      blocoAgora(), ciAviso ? ci : null,
      el("details", { class: "h-mais" }, el("summary", {}, HubSite.t("t252") + nomes.join(", ")),
        el("div", { class: "h-pilha" },
          dobrados.length ? el("div", { class: HubSite.t("t250") }, dobrados.map((f) => f[1])) : null,
          ciAviso ? null : ci, linhaDoTempo())),
      blocoCarimbos(E.est));
  }
  const ROTULO_CARIMBO = { lotes: "Lotes", inventario: HubSite.t("t229"), mercado: HubSite.t("t242"),
    execucoes: "Execuções", sistema: HubSite.t("t253"), top40: "Mais vendidos", coletas: "Coletas",
    [HubSite.t("t1712")]: "Agente IM", processos: "Processos", negociacao: "Negociação", [HubSite.t("t1728")]: HubSite.t("t254"),
    [HubSite.t("t1905")]: HubSite.t("t255"), indice: "Índice (prévia)", [HubSite.t("t1906")]: "Projeto Índice",
    [HubSite.t("t1907")]: "Anúncios parados", [HubSite.t("t1908")]: HubSite.t("t256") };
  function idadeCarimbo(h) {
    const n = numero(h);
    if (n === null) return "—";
    if (n < 1) return HubSite.t("t257");
    return n < 48 ? inteiro(Math.round(n)) + " h" : plural(Math.floor(n / 24), "dia", "dias");
  }
  function blocoCarimbos(est) {
    const c = (est && est.carimbos) || {};
    const nomes = Object.keys(c);
    if (!nomes.length) return null;
    const pc = est.pc || {};
    return el("details", { class: "h-detalhe" }, el("summary", {}, HubSite.t("t258")),
      el("p", { class: "h-nota" }, HubSite.t("t259") + dataHora(est[HubSite.t("t1909")] || est[HubSite.t("t1856")]) +
        (pc.commit ? " pelo código " + pc.commit : "") + HubSite.t("t260")),
      el("div", { class: "h-rolagem" }, el("table", { class: "h-tabela" },
        el("thead", {}, el("tr", {}, ["Bloco", "Dados de", "Idade", "Fonte"].map((t) => el("th", {}, t)))),
        el("tbody", {}, nomes.map((k) => {
          const x = c[k] || {};
          return el("tr", {}, el("td", {}, ROTULO_CARIMBO[k] || k),
            el("td", {}, x[HubSite.t("t1910")] ? dataHora(x[HubSite.t("t1910")]) : x.estado && x.estado !== "ok" ? "sem leitura" : "sem hora"),
            el("td", { class: "h-num" }, idadeCarimbo(x[HubSite.t("t1911")])),
            el("td", {}, (x.fonte || "—") + (x.motivo ? " · " + x.motivo : "")));
        })))));
  }
  const ARQUIVO_INDICE = HubSite.t("t261");
  const ARQUIVO_PRECISAO = HubSite.t("t262");
  const ARQUIVO_BACKTEST = HubSite.t("t263");
  const ARQUIVO_DEFEITO = HubSite.t("t264");
  const ARQUIVO_DEFEITO_INTERNA = HubSite.t("t265");
  const LINHAS_INDICE = HubSite.t("t1826");
  const IND = { pedido: null, carregando: false, erro: null, previa: null, precisao: null, erroPrecisao: null,
    backtest: null, erroBacktest: null, busca: "", selo: "",
    defeito: null, erroDefeito: null, buscaDefeito: "", gradeDefeito: HubSite.t("t266"),
    defeitoInterna: null, erroDefeitoInterna: null, defeitosMarcados: [] };
  const SELO_INDICE = { A: HubSite.t("t267"), B: HubSite.t("t268"),
    C: HubSite.t("t269") };
  async function lerDoEstado(nome) {
    const q = HubSite.t("t121") + DriveInv.aspas(PASTAS.estado) + HubSite.t("t122") + DriveInv.aspas(nome) + "'";
    const achados = (await DriveInv.buscar(q)).sort(maisNovoPrimeiro);
    return achados.length ? JSON.parse(await DriveInv.lerTexto(achados[0].id)) : null;
  }
  const erroDeLeitura = (e, oque) => e instanceof SyntaxError ? oque + " está ilegível (" + e.message + ")."
    : HubSite.t("t270") + oque.toLowerCase() + ": " + DriveInv.explicar(e);
  async function carregarIndice(chave) {
    IND.pedido = chave; IND.carregando = true; IND.erro = null; IND.erroPrecisao = null; IND.erroBacktest = null;
    IND.erroDefeito = null; IND.erroDefeitoInterna = null;
    if (E.dono) {
      try {
        IND.previa = await lerDoEstado(ARQUIVO_INDICE);
        if (!IND.previa) IND.erro = HubSite.t("t271");
      } catch (e) { IND.previa = null; IND.erro = erroDeLeitura(e, "A prévia"); }
      try {
        IND.defeito = await lerDoEstado(ARQUIVO_DEFEITO);
        if (!IND.defeito) IND.erroDefeito = HubSite.t("t272");
      } catch (e) { IND.defeito = null; IND.erroDefeito = erroDeLeitura(e, HubSite.t("t273")); }
      try {
        IND.defeitoInterna = await lerDoEstado(ARQUIVO_DEFEITO_INTERNA);
      } catch (e) { IND.defeitoInterna = null; IND.erroDefeitoInterna = erroDeLeitura(e, HubSite.t("t274")) + HubSite.t("t275"); }
    } else { IND.previa = null; IND.defeito = null; IND.defeitoInterna = null; }
    try {
      IND.precisao = await lerDoEstado(ARQUIVO_PRECISAO);
    } catch (e) { IND.precisao = null; IND.erroPrecisao = erroDeLeitura(e, HubSite.t("t276")); }
    try {
      IND.backtest = await lerDoEstado(ARQUIVO_BACKTEST);
    } catch (e) { IND.backtest = null; IND.erroBacktest = erroDeLeitura(e, HubSite.t("t277")); }
    IND.carregando = false;
    desenharConteudo();
  }
  function resumoIndice(r) {
    r = r || {};
    if (r.estado === "ilegivel") return HubSite.t("t278") + (r.motivo || "sem motivo") + ".";
    if (r.estado === HubSite.t("t279") || r.estado !== "ok") return HubSite.t("t280") +
      (r[HubSite.t("t1912")] ? HubSite.t("t281") + dataCurta(r[HubSite.t("t1912")]) + HubSite.t("t282") : r.motivo ? " (" + r.motivo + ")" : "") + ".";
    const s = r.selos || {};
    return ["Foto de " + dataCurta(r[HubSite.t("t1913")]) + (ausente(r[HubSite.t("t451")]) ? "" : r[HubSite.t("t451")] === 0 ? " (hoje)" : " (há " + plural(r[HubSite.t("t451")], "dia", "dias") + ")"),
      plural(r.n, "célula", "células") + HubSite.t("t283"),
      "selo A " + inteiro(s.A) + " · B " + inteiro(s.B) + " · C " + inteiro(s.C),
      r[HubSite.t("t1912")] ? HubSite.t("t284") + dataCurta(r[HubSite.t("t1912")]) + HubSite.t("t285") : null].filter(Boolean).join(" · ") + "." +
      atipicoIndice(r);
  }
  function atipicoIndice(r) {
    if (r[HubSite.t("t1914")]) return HubSite.t("t286") + r[HubSite.t("t1914")] + HubSite.t("t287");
    const a = r.atipico;
    if (!a) return "";
    const per = (a.periodos || [])[a.periodos ? a.periodos.length - 1 : 0] || {};
    return " " + (a[HubSite.t("t1915")] ? "Dia atípico (" + a.motivo + ")" : HubSite.t("t288") + a.motivo + ")") + ": " +
      plural(a[HubSite.t("t1916")], HubSite.t("t289"), HubSite.t("t290")) + HubSite.t("t291") +
      ((a[HubSite.t("t1917")] || []).map(dataCurta).join(", ") || HubSite.t("t292")) +
      (a[HubSite.t("t1918")] ? " · " + plural(a[HubSite.t("t1918")], HubSite.t("t293"), HubSite.t("t294")) + " da coleta" : "") +
      HubSite.t("t295") + (per.fim ? HubSite.t("t296") + dataCurta(per.fim) + ")" : "") + ".";
  }
  function estatisticaPrecisao(x) {
    return x ? pct(x.mediana) + " (P10 " + pct(x.p10) + ", P90 " + pct(x.p90) + ") em " + plural(x.unidades, "un", "un")
      : HubSite.t("t297");
  }
  function amostraPrecisao(a) {
    if (!a || !a.unidades) return null;
    const mp = a[HubSite.t("t1919")], mc = a[HubSite.t("t1920")], fm = a[HubSite.t("t1921")] || {}, fc = a[HubSite.t("t1922")] || {};
    const m30 = fm[mp + "+"] || {}, m10 = fm[mc + "-" + (mp - 1)] || {}, m0 = fm["<" + mc] || {};
    const c10 = (fc[mp + "+"] || {}).quantos + (fc[mc + "-" + (mp - 1)] || {}).quantos;
    return HubSite.t("t298") + plural(a.unidades, "un", "un") + " em " +
      plural(a.modelos, "modelo", "modelos") + HubSite.t("t299") + plural(a.celulas, "célula", "células") + HubSite.t("t300") +
      (a.dias ? ", em " + plural(a.dias, "dia", "dias") : "") + ". " +
      plural(m30.quantos || 0, "modelo tem", "modelos têm") + " " + mp + HubSite.t("t301") +
      pct((m30.unidades || 0) / a.unidades) + " das unidades); " + inteiro(m10.quantos || 0) + " de " + mc + " a " + (mp - 1) +
      "; " + inteiro(m0.quantos || 0) + HubSite.t("t302") + mc + ". " + inteiro(c10) + " de " + plural(a.celulas, "célula", "células") +
      " têm " + mc + HubSite.t("t303");
  }
  function frasesPrecisao(p) {
    if (!p) return [HubSite.t("t304")];
    const per = p.periodo || {}, nc = p[HubSite.t("t1923")] || {};
    const foto = (p.foto || {}).liquido, rl = (p.retroativo || {}).liquido, rb = (p.retroativo || {}).bruto;
    const fora = Object.keys(nc).map((m) => inteiro(nc[m]) + " " + m).join(", ");
    return [
      HubSite.t("t305") + dataCurta(per.desde) + " a " + dataCurta(per.ate) + ": " +
        inteiro(p[HubSite.t("t1924")]) + " de " + plural(p[HubSite.t("t1925")], "un", "un") + HubSite.t("t306"),
      amostraPrecisao(p.amostra),
      HubSite.t("t307") +
        (foto ? HubSite.t("t308") + estatisticaPrecisao(foto) + " da referência." : HubSite.t("t309")),
      HubSite.t("t310") + estatisticaPrecisao(rl) +
        HubSite.t("t311") + (rb ? pct(rb.mediana) : "—") + ".",
      fora ? HubSite.t("t312") + fora + "." : null,
      p.atipico && p.atipico.unidades ? HubSite.t("t313") + (p.atipico.motivos || []).join(", ") + "): " +
        plural(p.atipico.unidades, "un", "un") + HubSite.t("t314") +
        estatisticaPrecisao(p.atipico.liquido) + " da referência." : null,
      p[HubSite.t("t1914")] ? HubSite.t("t315") + p[HubSite.t("t1914")] + HubSite.t("t316") : null,
      "Gerado em " + dataHora(p[HubSite.t("t1856")]) + "."].filter(Boolean);
  }
  const ROTULO_CORTE_BACKTEST = { canal: "Canal", [HubSite.t("t1926")]: HubSite.t("t317"), grade: "Grade",
    selo: "Selo", origem: "Origem", marca: "Marca", faixa: HubSite.t("t318"), fonte: "Previsão" };
  const ROTULO_VALOR_BACKTEST = { [HubSite.t("t1927")]: HubSite.t("t319"), derivado: "derivado", [HubSite.t("t1928")]: "sem origem",
    [HubSite.t("t1841")]: HubSite.t("t320"), [HubSite.t("t321")]: HubSite.t("t322"), [HubSite.t("t323")]: HubSite.t("t324"), [HubSite.t("t1842")]: HubSite.t("t325"),
    foto: HubSite.t("t326"), git: HubSite.t("t327"), [HubSite.t("t1929")]: "ML clássico", [HubSite.t("t1930")]: "ML premium",
    site: "Site" };
  function pctSinal(x) { const n = numero(x); return n === null ? "—" : (n > 0 ? "+" : "") + pct(n); }
  const ROTULO_CAUSA_BACKTEST = { indice: HubSite.t("t328"), erp: HubSite.t("t329"),
    regua: HubSite.t("t330"), [HubSite.t("t1931")]: HubSite.t("t331") };
  function acaoBacktest(x) {
    if (x.decisao) return HubSite.t("t332") + x.decisao;
    const base = ROTULO_CAUSA_BACKTEST[x.causa] || x.causa || "—";
    if (x.causa !== "indice") return base.charAt(0).toUpperCase() + base.slice(1);
    const v = numero(ausente(x[HubSite.t("t1932")]) ? x[HubSite.t("t850")] : x[HubSite.t("t1932")]);
    return HubSite.t("t333") + (v === null ? "" : v > 0 ? HubSite.t("t334") : HubSite.t("t335"));
  }
  function escalaBacktest(cels) {
    const vs = [];
    (cels || []).forEach((x) => [x[HubSite.t("t1932")], x[HubSite.t("t850")], x[HubSite.t("t1933")]].forEach((v) => {
      const n = numero(v);
      if (n !== null) vs.push(Math.abs(n));
    }));
    return Math.min(0.5, Math.max(0.2, Math.ceil(Math.max(0, ...vs) * 10 - 1e-9) / 10));
  }
  function noEixo(v, r) { return 50 + 50 * Math.max(-r, Math.min(r, v)) / r; }
  function centesimo(x) { return Math.round(x * 100) / 100; }
  function frasesAceite(b) {
    const m = {};
    (b.metas || []).forEach((x) => { m[x.medida] = x; });
    if (!m[HubSite.t("t1934")]) return [];
    const marca = (x) => x[HubSite.t("t1935")] === null || x[HubSite.t("t1935")] === undefined ? "sem dado" : (x[HubSite.t("t1935")] ? "cumpre" : "não cumpre");
    const pm = m[HubSite.t("t855")] || {}, cumpridas = (b.metas || []).filter((x) => x[HubSite.t("t1935")] === true).length;
    const partes = [
      "erro médio " + pct(m[HubSite.t("t1934")].valor) + HubSite.t("t336") + pct(m[HubSite.t("t1934")][HubSite.t("t1936")]) + ": " + marca(m[HubSite.t("t1934")]) + ")",
      m[HubSite.t("t850")] ? HubSite.t("t337") + pctSinal(m[HubSite.t("t850")].valor) + HubSite.t("t338") + pct(m[HubSite.t("t850")][HubSite.t("t1936")]) + HubSite.t("t339") + pct(m[HubSite.t("t850")][HubSite.t("t1936")]) + ": " + marca(m[HubSite.t("t850")]) + ")" : null,
      m[HubSite.t("t852")] ? pct(m[HubSite.t("t852")].valor) + HubSite.t("t340") + pct(m[HubSite.t("t852")][HubSite.t("t1936")]) + " ou mais: " + marca(m[HubSite.t("t852")]) + ")" : null,
      "pior modelo " + (pm.modelo ? pm.modelo + " com " + pct(pm.valor) : HubSite.t("t341")) + HubSite.t("t336") + pct(pm[HubSite.t("t1936")]) +
        ", entre os " + plural(pm[HubSite.t("t1937")] || 0, "modelo", "modelos") + " com " + inteiro(pm[HubSite.t("t1938")]) +
        HubSite.t("t342") + marca(pm) + ")"].filter(Boolean);
    const f = b[HubSite.t("t1939")] || {}, pc = f[HubSite.t("t1940")] || {}, cel = f.celulas || [];
    const jm = b[HubSite.t("t1941")], sd = (jm && jm[HubSite.t("t1942")]) || {};
    const decs = ((jm && jm.decisoes) || []).filter((d) => d.unidades);
    const acoes = Object.keys(ROTULO_CAUSA_BACKTEST).filter((c) => pc[c]).map((c) => plural(pc[c], "un", "un") + " " +
      ROTULO_CAUSA_BACKTEST[c]).concat(f[HubSite.t("t1943")] ? [plural(f[HubSite.t("t1943")], "un", "un") + HubSite.t("t343")] : []);
    return [HubSite.t("t344") + (jm ? ", nas " + inteiro(jm.semanas) + HubSite.t("t345") +
      dataCurta(jm.desde) + " a " + dataCurta(jm.ate) + HubSite.t("t346") + plural((jm.geral || {}).unidades || 0, "un", "un") +
      ")" : "") + ", " + inteiro(cumpridas) + " de " + inteiro((b.metas || []).length) +
      " metas cumpridas: " + partes.join("; ") + ".",
      decs.length ? HubSite.t("t347") + decs.map((d) => d.modelo + " " + d.grade + ", " + plural(d.unidades, "un", "un") +
        " na janela (" + d.motivo + ")").join("; ") + HubSite.t("t348") + pct(sd[HubSite.t("t1934")]) + HubSite.t("t349") +
        pctSinal(sd[HubSite.t("t850")]) + ", " + pct(sd[HubSite.t("t852")]) + HubSite.t("t350") : null,
      cel.length ? plural(cel.length, "célula", "células") + HubSite.t("t351") + inteiro(b[HubSite.t("t1944")]) +
        HubSite.t("t352") + plural(f.unidades, "un", "un") + ") respondem por " + pct(f[HubSite.t("t1945")]) +
        HubSite.t("t353") + pct((f.resto || {})[HubSite.t("t1934")]) + HubSite.t("t354") +
        acoes.join(", ") + HubSite.t("t355") :
        HubSite.t("t356") + inteiro(b[HubSite.t("t1944")]) + HubSite.t("t357")].filter(Boolean);
  }
  function frasesBacktest(b) {
    if (!b) return [HubSite.t("t358")];
    const g = b.geral, sem = b.semanas || [], nm = b[HubSite.t("t1946")] || {}, at = b.atipico || {};
    const fora = Object.keys(nm).map((m) => inteiro(nm[m]) + " " + m).join(", ");
    const rg = b.reguas || {}, cn = rg.canais || {}, gs = b[HubSite.t("t1947")], via = b[HubSite.t("t1948")] || {},
      cc = b[HubSite.t("t1949")] || {};
    const pct2 = (x) => String(Math.round(numero(x) * 10000) / 100).replace(".", ",") + "%";
    const regua = Object.keys(cn).filter((k) => cn[k]).map((k) => (ROTULO_VALOR_BACKTEST[k] || k) + HubSite.t("t359") +
      pct2(cn[k][HubSite.t("t1950")] - 1) + HubSite.t("t360") + inteiro(cn[k][HubSite.t("t1951")]));
    return [
      sem.length ? plural(sem.length, "semana fechada", "semanas fechadas") + " desde " + dataCurta(sem[0].semana) + ": " +
        inteiro(b[HubSite.t("t1952")]) + " de " + plural(b[HubSite.t("t1925")], "un", "un") +
        HubSite.t("t361") : HubSite.t("t362"),
      g ? HubSite.t("t363") +
        (b[HubSite.t("t1941")] ? HubSite.t("t364") + pct(g[HubSite.t("t1934")]) :
          "Erro médio " + pct(g[HubSite.t("t1934")]) + HubSite.t("t365") + pct(b[HubSite.t("t1953")]) + "; " +
          (b[HubSite.t("t1935")] ? HubSite.t("t366") : HubSite.t("t367")) + ")") + HubSite.t("t368") + pctSinal(g[HubSite.t("t850")]) + ", " + pct(g[HubSite.t("t852")]) +
        HubSite.t("t369") + pct(b[HubSite.t("t1954")]) + "." : null,
      ...frasesAceite(b),
      regua.length ? HubSite.t("t370") +
        pct2(rg[HubSite.t("t1955")]) + HubSite.t("t371") + regua.join("; ") + "." +
        (gs ? HubSite.t("t372") + pct(gs[HubSite.t("t1934")]) + HubSite.t("t349") + pctSinal(gs[HubSite.t("t850")]) + ")." : "") : null,
      Object.keys(via).length ? HubSite.t("t373") + plural(via.anuncio || 0, "un", "un") + HubSite.t("t374") +
        plural(via[HubSite.t("t1956")] || 0, "un", "un") + (cc.unidades ? HubSite.t("t375") +
        inteiro(cc.concordam) + " de " + plural(cc.unidades, "un", "un") : "") + "." : null,
      g && !ausente(g[HubSite.t("t1957")]) ? HubSite.t("t376") + pct(g[HubSite.t("t1957")]) +
        HubSite.t("t377") : null,
      b[HubSite.t("t1958")] ? plural(b[HubSite.t("t1958")], "un", "un") + HubSite.t("t378") : null,
      fora ? HubSite.t("t312") + fora + "." : null,
      at.unidades ? HubSite.t("t313") + (at.motivos || []).join(", ") + "): " + plural(at.unidades, "un", "un") +
        HubSite.t("t379") + pct((at.estatistica || {})[HubSite.t("t1934")]) + HubSite.t("t368") +
        pctSinal((at.estatistica || {})[HubSite.t("t850")]) + "." : null,
      b[HubSite.t("t1914")] ? HubSite.t("t315") + b[HubSite.t("t1914")] + HubSite.t("t316") : null,
      (b.promocao || {}).unidades ? HubSite.t("t380") +
        plural(b.promocao.unidades, "un", "un") + HubSite.t("t381") : null,
      (b.promocao || {})[HubSite.t("t1959")] ? plural(b.promocao[HubSite.t("t1959")], "un", "un") + HubSite.t("t382") +
        "começa em " + dataCurta(b.promocao[HubSite.t("t1960")]) + HubSite.t("t383") : null,
      b[HubSite.t("t1961")] ? HubSite.t("t384") + b[HubSite.t("t1961")] + ")." : null,
      decomposicaoBacktest(b.decomposicao),
      "Gerado em " + dataHora(b[HubSite.t("t1856")]) + "."].filter(Boolean);
  }
  function decomposicaoBacktest(d) {
    if (!d || !d.unidades || !d.indice || !d.erp) return null;
    const ix = d.indice, ep = d.erp;
    return HubSite.t("t385") + plural(d.unidades, "un", "un") + HubSite.t("t386") +
      HubSite.t("t387") + pctSinal(ix[HubSite.t("t850")]) + HubSite.t("t388") + pct(ix[HubSite.t("t1934")]) + ", " +
      pct(ix[HubSite.t("t852")]) + HubSite.t("t389") + pctSinal(ep[HubSite.t("t850")]) +
      " (erro médio " + pct(ep[HubSite.t("t1934")]) + ", " + pct(ep[HubSite.t("t852")]) + HubSite.t("t390") +
      HubSite.t("t391") +
      (d[HubSite.t("t1959")] ? " " + plural(d[HubSite.t("t1959")], "un", "un") + HubSite.t("t392") : "");
  }
  function frasesPromocao(pr) {
    const s = (pr && pr.estatistica) || null;
    if (!s) return [HubSite.t("t393") +
      (pr && pr[HubSite.t("t1960")] ? HubSite.t("t394") + dataCurta(pr[HubSite.t("t1960")]) + ")." : ".")];
    return [plural(s.unidades, "un vendida", "un vendidas") + HubSite.t("t395") +
      HubSite.t("t396") + pctSinal(s[HubSite.t("t1962")]) + HubSite.t("t397") + pctSinal(s[HubSite.t("t850")]) + " (erro médio " +
      pct(s[HubSite.t("t1934")]) + "). Média vendida " + brlRedondo(s[HubSite.t("t1963")]) + HubSite.t("t398") + brlRedondo(s[HubSite.t("t1964")]) +
      ", régua " + brlRedondo(s[HubSite.t("t1965")]) + ".",
      HubSite.t("t399") + plural(pr[HubSite.t("t1966")], "dia", "dias") + HubSite.t("t400") +
      dataCurta(pr[HubSite.t("t1960")]) + " a " + dataCurta(pr[HubSite.t("t1967")]) + HubSite.t("t401")];
  }
  function blocoPromocao() {
    const b = IND.backtest, pr = (b && b.promocao) || null;
    if (!b) return null;
    const nums = (x) => [el("td", { class: "h-num" }, inteiro(x.unidades)), el("td", { class: "h-num" }, pctSinal(x[HubSite.t("t1962")])),
      el("td", { class: "h-num" }, pctSinal(x[HubSite.t("t850")])), el("td", { class: "h-num" }, brlRedondo(x[HubSite.t("t1963")])),
      el("td", { class: "h-num" }, brlRedondo(x[HubSite.t("t1964")])), el("td", { class: "h-num" }, brlRedondo(x[HubSite.t("t1965")]))];
    const cab = (prim) => el("thead", {}, el("tr", {}, prim.concat(["Un", HubSite.t("t402"), HubSite.t("t403"), "Vendido (média)",
      HubSite.t("t404"), "Régua"]).map((t) => el("th", {}, t))));
    const tabela = (prim, linhas) => linhas.length ? el("div", { class: "h-rolagem" },
      el("table", { class: "h-tabela" }, cab(prim), el("tbody", {}, linhas))) : null;
    const grupo = (g, rot) => Object.keys(g || {}).filter((k) => g[k]).map((k) => el("tr", {}, el("td", {}, rot(k)), nums(g[k])));
    const semanas = grupo(pr && pr[HubSite.t("t1968")], dataCurta).reverse();
    const canais = grupo(pr && pr[HubSite.t("t1969")], (k) => ROTULO_VALOR_BACKTEST[k] || k);
    const celulas = ((pr && pr.celulas) || []).map((x) => el("tr", {}, el("td", {}, x.modelo), el("td", {}, x.grade), nums(x)));
    const vendas = ((pr && pr.vendas) || []).map((v) => el("tr", {}, el("td", {}, dataCurta(v.dia)), el("td", {}, v.sku),
      el("td", {}, v.produto), el("td", {}, ROTULO_VALOR_BACKTEST[v.canal] || v.canal), el("td", { class: "h-num" }, inteiro(v.unidades)),
      el("td", { class: "h-num" }, brlRedondo(v.bruto)), el("td", { class: "h-num" }, brlRedondo(v[HubSite.t("t1970")])),
      el("td", { class: "h-num" }, brlRedondo(v[HubSite.t("t1971")])), el("td", { class: "h-num" }, pctSinal(v[HubSite.t("t1962")]))));
    return el("section", { class: "h-bloco" }, el("h2", {}, HubSite.t("t405")),
      frasesPromocao(pr).map((t) => el("p", { class: "h-nota" }, t)),
      semanas.length ? [el("h3", {}, "Por semana"), tabela(["Semana"], semanas)] : null,
      canais.length ? [el("h3", {}, "Por canal"), tabela(["Canal"], canais)] : null,
      celulas.length ? [el("h3", {}, HubSite.t("t406")), tabela(["Modelo", "Grade"], celulas)] : null,
      vendas.length ? [el("h3", {}, HubSite.t("t407") + (pr[HubSite.t("t1972")] > vendas.length ? " (as " + inteiro(vendas.length) +
        HubSite.t("t408") + inteiro(pr[HubSite.t("t1972")]) + ")" : "")),
        el("div", { class: "h-rolagem" }, el("table", { class: "h-tabela" }, el("thead", {}, el("tr", {},
          ["Dia", "SKU", "Produto", "Canal", "Un", "Vendido", HubSite.t("t404"), "Régua", HubSite.t("t402")].map((t) => el("th", {}, t)))),
          el("tbody", {}, vendas)))] : null);
  }
  function graficoBacktest(cels) {
    if (!cels.length) return null;
    const r = escalaBacktest(cels), faixa = HubSite.t("t2");
    const marcas = [-r, -faixa, 0, faixa, r].filter((v, i, a) => a.indexOf(v) === i);
    const ponto = (classe, v, rotulo) => numero(v) === null ? null : el("i", { class: "h-ponto " + classe,
      style: "left:" + centesimo(noEixo(numero(v), r)) + "%", title: rotulo + " " + pctSinal(v) + " do vendido" });
    const linhas = cels.map((x) => {
      const vi = ausente(x[HubSite.t("t1932")]) ? x[HubSite.t("t850")] : x[HubSite.t("t1932")], acao = acaoBacktest(x);
      const nome = String(x.modelo || "").replace(/_/g, " ") + " · " + (x.grade || "");
      return el("div", { class: HubSite.t("t409"), role: "img", "aria-label": nome + ": Índice " + pctSinal(vi) +
          (ausente(x[HubSite.t("t1933")]) ? HubSite.t("t410") : ", ERP " + pctSinal(x[HubSite.t("t1933")])) + " do vendido; " + acao },
        el("span", { class: HubSite.t("t411") }, nome),
        el("span", { class: HubSite.t("t412"), "aria-hidden": "true" },
          el("i", { class: HubSite.t("t413"), style: "left:" + centesimo(noEixo(-faixa, r)) + "%;right:" +
            centesimo(100 - noEixo(faixa, r)) + "%" }),
          el("i", { class: HubSite.t("t414"), style: "left:50%" }),
          ponto("erp", x[HubSite.t("t1933")], HubSite.t("t415")), ponto("indice", vi, HubSite.t("t416"))),
        el("span", { class: HubSite.t("t417") }, acao));
    });
    return el("div", { class: "h-pontos" },
      el("p", { class: HubSite.t("t418") }, el("span", {}, el("i", { class: HubSite.t("t419") }), HubSite.t("t416")),
        el("span", {}, el("i", { class: HubSite.t("t420") }), HubSite.t("t421")),
        el("span", {}, el("i", { class: HubSite.t("t422") }), HubSite.t("t423")),
        el("span", {}, HubSite.t("t424"))),
      linhas,
      el("div", { class: HubSite.t("t425"), "aria-hidden": "true" }, el("span", {}),
        el("span", { class: HubSite.t("t412") }, marcas.map((v) => el("span", { style: "left:" + centesimo(noEixo(v, r)) + "%" },
          v === 0 ? "vendido" : pctSinal(v)))), el("span", {})));
  }
  function blocoBacktest() {
    const b = IND.backtest;
    const nums = (x) => [el("td", { class: "h-num" }, inteiro(x.unidades)), el("td", { class: "h-num" }, pct(x[HubSite.t("t1934")])),
      el("td", { class: "h-num" }, pctSinal(x[HubSite.t("t850")])), el("td", { class: "h-num" }, pct(x[HubSite.t("t852")]))];
    const cab = (prim) => el("thead", {}, el("tr", {}, prim.concat(["Un", "Erro médio", HubSite.t("t426"), HubSite.t("t427")]).map((t) => el("th", {}, t))));
    const tabela = (prim, linhas, vazio) => tabelaOuFrase(linhas.length ? el("div", { class: "h-rolagem" },
      el("table", { class: "h-tabela" }, cab(prim), el("tbody", {}, linhas))) : null, vazio);
    const semanas = ((b && b.semanas) || []).slice().reverse().map((s) => el("tr", {},
      el("td", {}, dataCurta(s.semana)), el("td", {}, ROTULO_VALOR_BACKTEST[s.fonte] || s.previsao || "sem previsão"), nums(s)));
    const cortes = [];
    Object.keys(ROTULO_CORTE_BACKTEST).forEach((c) => {
      const grupo = ((b && b.cortes) || {})[c] || {};
      Object.keys(grupo).filter((k) => grupo[k]).forEach((k) => cortes.push(el("tr", {}, el("td", {}, ROTULO_CORTE_BACKTEST[c]),
        el("td", {}, c === "selo" ? SELO_INDICE[k] || k : ROTULO_VALOR_BACKTEST[k] || k), nums(grupo[k]))));
    });
    const piores = ((b && b[HubSite.t("t1973")]) || []).map((x) => el("tr", {}, el("td", {}, x.modelo), el("td", {}, x.grade), nums(x),
      el("td", { class: "h-num" }, pctSinal(x[HubSite.t("t1932")])), el("td", { class: "h-num" }, pctSinal(x[HubSite.t("t1933")]))));
    const tabelaCom = (cols, linhas, vazio) => tabelaOuFrase(linhas.length ? el("div", { class: "h-rolagem" },
      el("table", { class: "h-tabela" }, el("thead", {}, el("tr", {}, cols.map((t) => el("th", {}, t)))),
        el("tbody", {}, linhas))) : null, vazio);
    const celsFora = ((b && b[HubSite.t("t1939")]) || {}).celulas || [];
    const zz9 = celsFora.map((x) => el("tr", {}, el("td", {}, x.modelo),
      el("td", {}, x.grade), el("td", { class: "h-num" }, inteiro(x.unidades)), el("td", { class: "h-num" }, pct(x[HubSite.t("t1934")])),
      el("td", { class: "h-num" }, pctSinal(x[HubSite.t("t850")])), el("td", { class: "h-num" }, pct(x[HubSite.t("t1945")])),
      el("td", { class: "h-num" }, brlRedondo(x[HubSite.t("t1974")])), el("td", { class: "h-num" }, brlRedondo(x[HubSite.t("t1965")])),
      el("td", { class: "h-num" }, brlRedondo(x[HubSite.t("t1975")])),
      el("td", { class: "h-num" }, pctSinal(x[HubSite.t("t1932")])), el("td", { class: "h-num" }, pctSinal(x[HubSite.t("t1933")])),
      el("td", { "data-causa": x.causa }, acaoBacktest(x))));
    const dc = (b && b.decomposicao) || {};
    const comLoja = (dc.celulas || []).map((x) => el("tr", {}, el("td", {}, x.modelo), el("td", {}, x.grade),
      el("td", { class: "h-num" }, inteiro(x.unidades)), el("td", { class: "h-num" }, brlRedondo(x[HubSite.t("t1974")])),
      el("td", { class: "h-num" }, brlRedondo(x[HubSite.t("t1965")])), el("td", { class: "h-num" }, brlRedondo(x[HubSite.t("t1975")])),
      el("td", { class: "h-num" }, pctSinal(x[HubSite.t("t850")])), el("td", { class: "h-num" }, pctSinal(x[HubSite.t("t1933")]))));
    return el("section", { class: "h-bloco" }, el("h2", {}, "Backtest semanal"),
      IND.carregando && !b ? el("p", { class: "h-nota" }, "Carregando…") : null,
      IND.erroBacktest ? el("p", { class: HubSite.t("t428") }, IND.erroBacktest) : null,
      IND.carregando && !b ? null : frasesBacktest(b).map((t) => el("p", { class: "h-nota" }, t)),
      b ? [el("h3", {}, "Por semana"), tabela(["Semana", "Previsão"], semanas, HubSite.t("t429")),
        el("h3", {}, "Recortes"), tabela(["Recorte", ""], cortes, HubSite.t("t430")),
        el("h3", {}, HubSite.t("t431") + (b[HubSite.t("t1941")] ? " nas " + inteiro(b[HubSite.t("t1941")].semanas) + " semanas fechadas" : "") +
          " (" + inteiro(b[HubSite.t("t1944")]) + HubSite.t("t432") + pct(b[HubSite.t("t1953")]) + HubSite.t("t433")),
        tabelaOuFrase(graficoBacktest(celsFora), HubSite.t("t434")),
        tabelaCom(["Modelo", "Grade", "Un", "Erro médio", HubSite.t("t426"), HubSite.t("t435"), "Vendido (média)", HubSite.t("t416"),
          HubSite.t("t415"), HubSite.t("t436"), HubSite.t("t437"), "Ação"],
          zz9, HubSite.t("t434")),
        el("h3", {}, HubSite.t("t438") + inteiro(b[HubSite.t("t1944")]) + HubSite.t("t439")),
        tabelaCom(["Modelo", "Grade", "Un", "Erro médio", HubSite.t("t426"), HubSite.t("t427"), HubSite.t("t436"),
          HubSite.t("t437")], piores, HubSite.t("t440")),
        el("h3", {}, HubSite.t("t441") + inteiro(b[HubSite.t("t1944")]) + HubSite.t("t439")),
        tabelaCom(["Modelo", "Grade", "Un", "Vendido (média)", HubSite.t("t416"), HubSite.t("t415"), HubSite.t("t442"),
          HubSite.t("t437")], comLoja, HubSite.t("t443"))] : null);
  }
  function blocoPrecisaoTabela(p) {
    const linhasStats = (titulo, grupo, rotulos) => Object.keys(grupo || {}).filter((k) => grupo[k]).map((k) => el("tr", {},
      el("td", {}, titulo), el("td", {}, rotulos ? rotulos[k] || k : k), el("td", { class: "h-num" }, inteiro(grupo[k].unidades)),
      el("td", { class: "h-num" }, pct(grupo[k].mediana)), el("td", { class: "h-num" }, pct(grupo[k].p10)),
      el("td", { class: "h-num" }, pct(grupo[k].p90)), el("td", { class: "h-num" }, pct(grupo[k][HubSite.t("t1843")]))));
    return el("section", { class: "h-bloco" }, el("h2", {}, HubSite.t("t444")),
      IND.carregando && !p ? el("p", { class: "h-nota" }, "Carregando…") : null,
      IND.erroPrecisao ? el("p", { class: HubSite.t("t428") }, IND.erroPrecisao) : null,
      IND.carregando && !p ? null : frasesPrecisao(p).map((t) => el("p", { class: "h-nota" }, t)),
      p ? tabelaOuFrase(el("div", { class: "h-rolagem" }, el("table", { class: "h-tabela" },
        el("thead", {}, el("tr", {}, ["Recorte", "", "Un", "Mediana", "P10", "P90", HubSite.t("t445")].map((t) => el("th", {}, t)))),
        el("tbody", {}, linhasStats("Grade", p[HubSite.t("t1976")]), linhasStats("Selo", p[HubSite.t("t1977")], SELO_INDICE),
          linhasStats("Origem", p[HubSite.t("t1978")], { [HubSite.t("t1927")]: HubSite.t("t319"), derivado: "derivado" })))),
        HubSite.t("t446")) : null);
  }
  function blocoCelulasIndice() {
    const r = E.est.indice || {};
    const lista = el("section", { class: "h-bloco" }, el("h2", {}, HubSite.t("t447")),
      el("p", { class: HubSite.t("t428") }, HubSite.t("t448")),
      el("p", { class: "h-nota" }, resumoIndice(r)));
    if (IND.carregando && !IND.previa) lista.append(el("p", { class: "h-nota" }, HubSite.t("t449")));
    else if (IND.erro) lista.append(el("p", { class: HubSite.t("t428") }, IND.erro));
    else if (IND.previa) {
      const campos = IND.previa.campos || [];
      const ix = (c) => campos.indexOf(c);
      const linhas = Array.isArray(IND.previa.linhas) ? IND.previa.linhas : [];
      const corpo = el("tbody", {}), contagem = el("p", { class: "h-nota" });
      const preencher = () => {
        const b = IND.busca.trim().toUpperCase();
        const achados = linhas.filter((l) => (!b || String(l[ix("SKU_Limpo")] || "").toUpperCase().indexOf(b) >= 0)
          && (!IND.selo || l[ix("selo")] === IND.selo));
        corpo.replaceChildren(...achados.slice(0, LINHAS_INDICE).map((l) => el("tr", {},
          el("td", {}, l[ix("SKU_Limpo")] || "—"), el("td", {}, l[ix("grade")] || "—"),
          el("td", { class: "h-num" }, brlRedondo(l[ix("preco")])), el("td", {}, l[ix("selo")] || "—"),
          el("td", { class: "h-num" }, inteiro(l[ix(HubSite.t("t450"))])), el("td", { class: "h-num" }, inteiro(l[ix(HubSite.t("t451"))])),
          el("td", {}, l[ix("origem")] || "—"))));
        if (!achados.length) corpo.append(el("tr", {}, el("td", { colspan: "7" }, HubSite.t("t452"))));
        contagem.textContent = plural(achados.length, "célula", "células") + HubSite.t("t453") + dataCurta(IND.previa[HubSite.t("t1913")]) +
          (achados.length > LINHAS_INDICE ? " · as " + inteiro(LINHAS_INDICE) + HubSite.t("t454") : "") + ".";
      };
      const busca = el("input", { type: "search", value: IND.busca, placeholder: "Buscar modelo", "aria-label": HubSite.t("t455"),
        class: "h-campo", [HubSite.t("t153")]: "", oninput: (ev) => { IND.busca = ev.target.value; preencher(); } });
      const selo = el("select", { class: "h-campo", "aria-label": HubSite.t("t456"), onchange: (ev) => { IND.selo = ev.target.value; preencher(); } },
        el("option", { value: "" }, HubSite.t("t457")), Object.keys(SELO_INDICE).map((s) => el("option", { value: s, selected: IND.selo === s }, SELO_INDICE[s])));
      preencher();
      lista.append(el("div", { class: "h-filtros" }, busca, selo), contagem,
        el("div", { class: "h-rolagem" }, el("table", { class: "h-tabela" },
          el("thead", {}, el("tr", {}, el("th", {}, "Modelo"), el("th", {}, "Grade"), el("th", { class: "h-num" }, "Preço"), el("th", {}, "Selo"),
            el("th", { class: "h-num" }, "Lojas"), el("th", { class: "h-num" }, "Idade (dias)"), el("th", {}, "Origem"))), corpo)));
    }
    return lista;
  }
  const GRADES_DEFEITO = [HubSite.t("t266"), "MUITO BOM", "BOM", "OUTLET"];
  const ROTULO_GRADE_DEFEITO = { [HubSite.t("t266")]: HubSite.t("t458"), "MUITO BOM": "Muito bom", BOM: "Bom", OUTLET: "Outlet" };
  const DEFEITOS_PLACAR = [HubSite.t("t459"), "bateria", "conector", "wifi", "camera", "outros", "combinado"];
  const ROTULO_DEFEITO = { [HubSite.t("t459")]: "Tela quebrada", [HubSite.t("t463")]: "Carcaça quebrada", bateria: "Bateria",
    conector: "Conector", wifi: "Wi-Fi", camera: "Câmera", [HubSite.t("t465")]: HubSite.t("t460"),
    [HubSite.t("t466")]: HubSite.t("t461"), outros: "Outros defeitos", combinado: HubSite.t("t462"),
    [HubSite.t("t468")]: "Tela riscada", [HubSite.t("t469")]: "Carcaça riscada", [HubSite.t("t1979")]: "não liga",
    [HubSite.t("t1980")]: "não inicializa", bloqueado: "bloqueado" };
  const GRUPOS_DEFEITO = [
    ["Defeito funcional", [HubSite.t("t459"), HubSite.t("t463"), "bateria", "conector", "wifi", "camera", "outros"]],
    [HubSite.t("t464"), [HubSite.t("t465"), HubSite.t("t466")]],
    [HubSite.t("t467"), [HubSite.t("t468"), HubSite.t("t469")]]];
  const PECA_DO_RISCO = { [HubSite.t("t468")]: [HubSite.t("t459"), HubSite.t("t465")], [HubSite.t("t469")]: [HubSite.t("t463")] };
  const riscoAbsorvido = (k, marcados) => (PECA_DO_RISCO[k] || []).find((x) => marcados.includes(x));
  const VEREDITO_DEFEITO = { [HubSite.t("t1936")]: ["certo", HubSite.t("t470")], estimado: ["neutro", "Amostra curta"], [HubSite.t("t1939")]: ["sinal", HubSite.t("t431")] };
  const TOM_DEFEITO = { [HubSite.t("t1936")]: HubSite.t("t471"), estimado: HubSite.t("t472"), [HubSite.t("t1939")]: HubSite.t("t473") };
  const ZZ10 = HubSite.t("t1");
  const EIXO_DEFEITO = HubSite.t("t1831");
  const LINHAS_DEFEITO = HubSite.t("t1814");
  const CARCACA_DEFEITO = HubSite.t("t474");
  const TRACOS_DEFEITO = { busca: [HubSite.t("t475"), "M20 20l-4-4"],
    celular: [HubSite.t("t476"), "M11 18h2"] };
  const tracoDefeito = (nome) => svg("svg", { class: HubSite.t("t477"), viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": 2,
    "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, ...TRACOS_DEFEITO[nome].map((d) => svg("path", { d: d })));
  const objeto = (v) => v && typeof v === "object" && !Array.isArray(v) ? v : {};
  function ppSinal(x) {
    const n = numero(x);
    return n === null ? "—" : (n > 0 ? "+" : n < 0 ? "−" : "") +
      Math.abs(n * 100).toLocaleString("pt-BR", { [HubSite.t("t1872")]: 1, [HubSite.t("t1873")]: 1 }) + " p.p.";
  }
  function diasDesde(iso) {
    const p = String(iso || "").slice(0, 10).split("-").map(Number);
    if (p.length !== 3 || p.some((x) => !Number.isFinite(x))) return null;
    const hoje = new Date();
    return Math.round((new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate()) - new Date(p[0], p[1] - 1, p[2])) / 864e5);
  }
  function cabecalhoDefeito(d) {
    const nt = objeto(d.noites), idade = diasDesde(d[HubSite.t("t1913")] || d.dia);
    const falhas = numero(nt.falhas) || 0, ausentes = numero(nt.ausentes) || 0;
    const seguidas = numero(nt.seguidas) || 0, zz6 = numero(nt[HubSite.t("t187")]) || 0;
    const legenda = ["foto de " + diaMes(d[HubSite.t("t1913")] || d.dia) + (idade === null ? "" : idade === 0 ? " (hoje)" : " (há " + plural(idade, "dia", "dias") + ")"),
      plural(falhas, "falha", "falhas"),
      ausentes ? inteiro(ausentes) + " sem execução" : null].filter(Boolean).join(" · ");
    const marcas = Array.from({ length: Math.min(zz6, 60) }, (_, i) => el("i", { class: i < seguidas ? (i === seguidas - 1 ? "feita hoje" : "feita") : null }));
    return el("header", { class: HubSite.t("t478") },
      el("div", { class: HubSite.t("t479") },
        el("div", { class: HubSite.t("t480") }, el("h2", {}, HubSite.t("t481")),
          el("span", { class: HubSite.t("t482"), title: HubSite.t("t483") }, "Em sombra")),
        el("p", { class: "h-nota" }, duasContas(d)
          ? HubSite.t("t484")
          : HubSite.t("t485"))),
      el("div", { class: HubSite.t("t486"), role: "group", "aria-label": HubSite.t("t487") },
        el("div", { class: HubSite.t("t488") }, el("strong", {}, "Noite " + inteiro(seguidas) + " de " + inteiro(zz6)), el("span", {}, legenda)),
        zz6 ? el("div", { class: HubSite.t("t489"), "aria-hidden": "true", style: HubSite.t("t490") + marcas.length + ",minmax(0,1fr))" }, marcas) : null,
        el("span", { class: HubSite.t("t491") }, HubSite.t("t492") + plural(zz6, "noite seguida", "noites seguidas") + " sem falha.")));
  }
  const noEixoDefeito = (x) => Math.max(0, Math.min(100, Math.round(1000 * (x + EIXO_DEFEITO) / (2 * EIXO_DEFEITO)) / 10));
  function pistaDefeito(m, rotulo) {
    const p25 = numero(m.p25), p75 = numero(m.p75), med = numero(m[HubSite.t("t1981")]);
    if (med === null) return el("span", { class: HubSite.t("t493") });
    const lo = p25 === null ? med : p25, hi = p75 === null ? med : p75;
    return el("span", { class: HubSite.t("t493"), role: "img", "aria-label": rotulo + ": erro mediano " + ppSinal(med) +
        (p25 === null || p75 === null ? "" : HubSite.t("t494") + ppSinal(p25) + " e " + ppSinal(p75)) },
      el("i", { class: HubSite.t("t495"), style: "left:" + noEixoDefeito(-ZZ10) + "%;right:" + (100 - noEixoDefeito(ZZ10)) + "%" }),
      el("i", { class: HubSite.t("t496"), style: "left:" + noEixoDefeito(0) + "%" }),
      el("i", { class: HubSite.t("t497"), style: "left:" + noEixoDefeito(lo) + "%;right:" + (100 - noEixoDefeito(hi)) + "%" }),
      hi > EIXO_DEFEITO ? el("i", { class: HubSite.t("t498") }) : null,
      lo < -EIXO_DEFEITO ? el("i", { class: HubSite.t("t499") }) : null,
      el("i", { class: HubSite.t("t500"), style: "left:" + noEixoDefeito(med) + "%" }));
  }
  function placarDefeito(d) {
    const bt = objeto(d.backtest), hist = objeto(bt.historico), novas = objeto(bt[HubSite.t("t1982")]);
    const nt = objeto(d.noites);
    const cab = el("div", { class: HubSite.t("t501") }, el("h3", {}, HubSite.t("t502")),
      el("p", { class: "h-nota" }, (bt.metrica === HubSite.t("t503")
        ? HubSite.t("t504")
        : HubSite.t("t505")) +
        HubSite.t("t506") + inteiro(ZZ10 * 100) + HubSite.t("t507")));
    if (!Object.keys(hist).length)
      return el("section", { class: HubSite.t("t508") }, cab,
        el("p", { class: HubSite.t("t428") }, HubSite.t("t509") + (bt.motivo ? ": " + bt.motivo : "") + "."),
        el("p", { class: "h-nota" }, CARCACA_DEFEITO));
    const temNovas = Object.keys(novas).length > 0;
    const desde = nt.inicio ? " (desde " + diaMes(nt.inicio) + ")" : "";
    const ks = DEFEITOS_PLACAR.filter((k) => hist[k] || novas[k])
      .sort((a, b) => (numero(objeto(hist[b]).n) || 0) - (numero(objeto(hist[a]).n) || 0));
    const conta = { [HubSite.t("t1936")]: 0, [HubSite.t("t1939")]: 0, estimado: 0 };
    ks.forEach((k) => { const v = objeto(hist[k]).veredito; if (v in conta) conta[v]++; });
    const linhas = ks.map((k) => {
      const h = objeto(hist[k]), f = objeto(novas[k]), rotulo = ROTULO_DEFEITO[k] || k;
      const v = VEREDITO_DEFEITO[h.veredito] || ["neutro", h.veredito || "—"];
      return el("div", { class: HubSite.t("t510") + (TOM_DEFEITO[h.veredito] || HubSite.t("t472")) },
        el("div", { class: HubSite.t("t511") }, el("strong", {}, rotulo), el("span", {}, plural(numero(h.n) || 0, "oferta", "ofertas")),
          temNovas && numero(f.n) ? el("span", {}, "ofertas novas: " + plural(f.n, "oferta", "ofertas") + ", " + ppSinal(f[HubSite.t("t1981")]) +
            " (" + (VEREDITO_DEFEITO[f.veredito] || ["", f.veredito || "—"])[1].toLowerCase() + ")") : null),
        pistaDefeito(h, rotulo),
        el("div", { class: HubSite.t("t512") }, el("strong", {}, ppSinal(h[HubSite.t("t1981")])), el("span", { class: "h-selo " + v[0] }, v[1])));
    });
    const ticks = [-HubSite.t("t8"), -HubSite.t("t9"), 0, HubSite.t("t9"), HubSite.t("t8")].map((t) => el("b", { style: "left:" + noEixoDefeito(t / 100) + "%" }, (t > 0 ? "+" : t < 0 ? "−" : "") + Math.abs(t)));
    return el("section", { class: HubSite.t("t508") },
      el("div", { class: HubSite.t("t513") }, cab,
        el("div", { class: HubSite.t("t514") },
          el("span", { class: HubSite.t("t515") }, inteiro(conta[HubSite.t("t1936")]) + HubSite.t("t516")),
          conta[HubSite.t("t1939")] ? el("span", { class: HubSite.t("t482") }, inteiro(conta[HubSite.t("t1939")]) + " fora") : null,
          conta.estimado ? el("span", { class: "h-selo" }, inteiro(conta.estimado) + HubSite.t("t517")) : null)),
      el("div", { class: HubSite.t("t518") }, linhas,
        el("div", { class: HubSite.t("t519"), "aria-hidden": "true" }, el("span"),
          el("span", { class: HubSite.t("t520") }, ticks, el("em", { class: "esq" }, HubSite.t("t521")), el("em", { class: "dir" }, HubSite.t("t522"))),
          el("span"))),
      el("p", { class: "h-nota" }, (temNovas ? "" : HubSite.t("t523") + desde + ". ") + CARCACA_DEFEITO));
  }
  function precoComDefeito(preco, faixa, zz11) {
    const p = numero(preco);
    if (p === null || !Array.isArray(faixa) || faixa.length !== 2) return "—";
    const chao = Math.min(p, Math.max(0, numero(zz11) || 0));
    const r = (f) => Math.max(chao, Math.round(p * (1 - Math.min(100, f) / 100) / HubSite.t("t10")) * HubSite.t("t10"));
    const de = r(faixa[1]), ate = r(faixa[0]);
    return "R$ " + inteiro(de) + (de === ate ? "" : " – " + inteiro(ate));
  }
  const TITULO_SELO_DEFEITO = { B: HubSite.t("t524"),
    C: HubSite.t("t525") };
  const TITULO_SELO_GRADE = { A: HubSite.t("t526"), B: HubSite.t("t527"),
    C: HubSite.t("t528") };
  const MOTIVO_DEFEITO = { "sem peca": HubSite.t("t529"), [HubSite.t("t530")]: HubSite.t("t531"),
    [HubSite.t("t532")]: HubSite.t("t532"), [HubSite.t("t533")]: HubSite.t("t534") };
  function cartaoDefeito(it, grade) {
    const g = objeto(objeto(it.grades)[grade]);
    const nome = [it.modelo, it.cap].filter(Boolean).join(" ") || "—";
    const rotuloGrade = ROTULO_GRADE_DEFEITO[grade] || grade;
    if (!Object.keys(g).length)
      return el("article", { class: HubSite.t("t535") }, el("div", { class: HubSite.t("t536") }, el("h4", {}, nome),
        el("span", { class: "h-nota" }, HubSite.t("t537") + rotuloGrade.toLowerCase() + " nesta foto.")));
    let maior = 0;
    Object.values(objeto(it.grades)).forEach((gg) => Object.values(objeto(objeto(gg).defeitos)).forEach((x) => {
      const f = objeto(x).faixa; if (Array.isArray(f) && numero(f[1]) !== null) maior = Math.max(maior, f[1]); }));
    const escala = Math.max(30, Math.min(100, Math.ceil(maior / 10) * 10));
    const exc = numero(objeto(objeto(it.grades)[HubSite.t("t266")]).preco), pp = numero(g[HubSite.t("t1983")]);
    const zz11 = exc !== null && pp !== null ? Math.ceil(exc * pp / HubSite.t("t10")) * HubSite.t("t10") : 0;
    const defs = objeto(g.defeitos), soltos = Object.keys(defs).filter((k) => !GRUPOS_DEFEITO.some(([, ks]) => ks.includes(k)));
    const linhas = [];
    for (const [titulo, ks] of GRUPOS_DEFEITO.concat(soltos.length ? [["Outros", soltos]] : [])) {
      const presentes = ks.filter((k) => defs[k]);
      if (!presentes.length) continue;
      linhas.push(el("div", { class: HubSite.t("t538") }, titulo));
      for (const k of presentes) {
        const x = objeto(defs[k]), rotulo = ROTULO_DEFEITO[k] || k;
        if (!x.faixa) { linhas.push(el("div", { class: HubSite.t("t539") }, el("span", { class: HubSite.t("t540") }, rotulo), el("span", { class: HubSite.t("t541") }, MOTIVO_DEFEITO[x.motivo] || x.motivo || "sem faixa"))); continue; }
        const [a, z] = x.faixa;
        linhas.push(el("div", { class: HubSite.t("t539") },
          el("span", { class: HubSite.t("t540") }, rotulo),
          el("span", { class: HubSite.t("t542"), role: "img", "aria-label": rotulo + HubSite.t("t543") + inteiro(a) + " a " + inteiro(z) + "%" + (x[HubSite.t("t1984")] ? ", peça estimada" : "") },
            el("i", { class: x[HubSite.t("t1984")] ? "estimada" : null, style: "left:" + Math.round(1000 * a / escala) / 10 + "%;width:" + Math.max(1.5, Math.round(1000 * (z - a) / escala) / 10) + "%" })),
          el("span", { class: HubSite.t("t544") }, "−" + inteiro(a) + " a " + inteiro(z) + "%"),
          el("span", { class: HubSite.t("t545") }, precoComDefeito(g.preco, x.faixa, zz11)),
          el("span", { class: HubSite.t("t546") + (x.selo || ""), title: TITULO_SELO_DEFEITO[x.selo] || "sem selo" }, x.selo || "—")));
      }
    }
    const marcas = Array.from({ length: escala / 10 + 1 }, (_, i) => el("span", {}, inteiro(i * 10) + "%"));
    return el("article", { class: HubSite.t("t535") },
      el("div", { class: HubSite.t("t536") }, el("h4", {}, nome),
        el("div", { class: HubSite.t("t547") }, el("span", {}, rotuloGrade + " sem defeito"), el("strong", {}, brlRedondo(g.preco)),
          el("span", { class: HubSite.t("t546") + (g.selo || ""), title: TITULO_SELO_GRADE[g.selo] || "sem selo" }, g.selo || "—"))),
      el("div", { class: HubSite.t("t548") },
        el("div", { class: HubSite.t("t549"), "aria-hidden": "true" }, el("span"), el("span", { class: HubSite.t("t550") }, marcas), el("span"),
          el("span", { class: HubSite.t("t545") }, HubSite.t("t551")), el("span")),
        linhas,
        g[HubSite.t("t1985")] ? el("p", { class: "h-nota" }, HubSite.t("t552"))
          : exc === null || pp === null ? el("p", { class: "h-nota" }, HubSite.t("t553")) : null));
  }
  const duasContas = (d) => (Array.isArray(d.pares) ? d.pares : []).some((it) =>
    Object.values(objeto(objeto(it).grades)).some((g) => "oferta" in objeto(g)));
  const AVISO_FORMATO_ANTIGO = HubSite.t("t554");
  const ZZ12 = HubSite.t("t555");
  const ZZ13 = HubSite.t("t1820");
  const seisCasas = (v) => Math.round(v * 1e6) / 1e6;
  const zz14 = (v, zz15) => Math.max(0, Math.floor(seisCasas(v) / zz15) * zz15);
  function zz16(d) {
    const rd = objeto(objeto(d[HubSite.t("t1986")]).defeito);
    const x = { [HubSite.t("t1987")]: numero(rd[HubSite.t("t1987")]), sem: numero(rd[HubSite.t("t1988")]) };
    return Object.values(x).every((v) => v !== null && v > 0) ? x : null;
  }
  const zz17 = (g) => Array.isArray(g[HubSite.t("t1989")]) && g[HubSite.t("t1989")].length === 2 && g[HubSite.t("t1989")].every((v) => numero(v) !== null);
  const parCT = (f) => Array.isArray(f) && f.length === 2 && f.every((v) => numero(v) !== null);
  function pctTotal(zz18, lista, zz19) {
    let sc = 0, st = 0;
    for (const [c, t] of lista) { sc += c; st += t; }
    const tira = seisCasas(Math.max(sc - zz18[0], st - zz18[1], 0)), pct = Math.ceil(tira);
    return pct >= zz19.sem ? null : { tira: tira, pct: pct };
  }
  const ROTULO_ORIGEM_BASE = { IM: HubSite.t("t556"), FOTO_MIN: HubSite.t("t557") };
  const rotuloDefeito = (k) => ROTULO_DEFEITO[k] || k;
  function externaComDefeitos(g, marcados, zz19) {
    const oferta = numero(g.oferta), ref = oferta === null ? numero(g.ate) : oferta;
    if (ref === null) return { tipo: "sem", motivo: g.motivo || "sem oferta" };
    if (!marcados.length) return oferta === null ? { tipo: "avalie", valor: ref, motivo: g.motivo } : { tipo: "oferta", valor: ref };
    const lista = [];
    for (const k of marcados) {
      const sem = objeto(g[HubSite.t("t559")])[k], f = objeto(g.defeitos)[k];
      if (sem !== undefined) return { tipo: "sem", motivo: rotuloDefeito(k) + ": " + (MOTIVO_DEFEITO[sem] || sem) };
      if (!parCT(f)) return { tipo: "sem", motivo: rotuloDefeito(k) + HubSite.t("t558") };
      lista.push([numero(f[0]), numero(f[1])]);
    }
    if (!zz19 || !zz17(g)) return { tipo: HubSite.t("t559"), motivo: HubSite.t("t560") + brlRedondo(ref) };
    const x = pctTotal(g[HubSite.t("t1989")].map(numero), lista, zz19);
    if (x === null) return { tipo: "sem", motivo: HubSite.t("t561") + inteiro(zz19.sem) + "% ou mais" };
    const valor = zz14(ref * (1 - x.tira / 100), zz19[HubSite.t("t1987")]);
    if (valor <= 0) return { tipo: "sem", motivo: HubSite.t("t562"), pct: x.pct };
    const zz20 = numero(g[HubSite.t("t1990")]);
    if (oferta === null) return { tipo: "avalie", valor: valor, pct: x.pct, motivo: g.motivo };
    if (zz20 !== null && x.pct > zz20) return { tipo: "avalie", valor: valor, pct: x.pct, motivo: HubSite.t("t563") };
    return { tipo: "oferta", valor: valor, pct: x.pct };
  }
  function internaComDefeitos(gi, marcados) {
    const zz21 = numero(gi[HubSite.t("t568")]);
    if (zz21 === null) return { tipo: HubSite.t("t564"), motivo: gi.motivo || "não comprar" };
    const semPeca = Array.isArray(gi[HubSite.t("t1991")]) ? gi[HubSite.t("t1991")] : [], tcd = objeto(gi[HubSite.t("t1992")]);
    const cru = numero(gi[HubSite.t("t1993")]), tiraCru = objeto(gi[HubSite.t("t1994")]);
    let tira = 0, pecas = 0, semCru = cru === null;
    for (const k of marcados) {
      if (semPeca.includes(k)) return { tipo: HubSite.t("t559"), motivo: rotuloDefeito(k) + HubSite.t("t565") };
      if (tcd[k] === null) return { tipo: HubSite.t("t564"), motivo: rotuloDefeito(k) + HubSite.t("t566") };
      if (numero(tcd[k]) === null) return { tipo: HubSite.t("t559"), motivo: rotuloDefeito(k) + HubSite.t("t567") };
      const t = numero(tiraCru[k]);
      if (t === null) semCru = true; else tira += t;
      pecas += numero(objeto(gi.pecas)[k]) || 0;
    }
    if (marcados.length === 0) return { tipo: HubSite.t("t568"), valor: zz21, pecas: 0 };
    if (semCru) {
      if (marcados.length === 1) return { tipo: HubSite.t("t568"), valor: numero(tcd[marcados[0]]), pecas: pecas };
      return { tipo: HubSite.t("t559"), motivo: HubSite.t("t569"), pecas: pecas };
    }
    const valor = zz14(Math.max(0, cru - tira), ZZ13);
    if (valor <= 0) return { tipo: HubSite.t("t564"), motivo: HubSite.t("t570"), pecas: pecas };
    return { tipo: HubSite.t("t568"), valor: valor, pecas: pecas };
  }
  function internaDoDia(d) {
    if (IND.erroDefeitoInterna) return { porPar: null, motivo: IND.erroDefeitoInterna };
    const di = objeto(IND.defeitoInterna);
    if (!di.dia) return { porPar: null, motivo: HubSite.t("t571") };
    if (di.dia !== d.dia) return { porPar: null, motivo: HubSite.t("t572") + diaMes(di.dia) + HubSite.t("t573") + diaMes(d.dia) + HubSite.t("t574") };
    const porPar = new Map();
    (Array.isArray(di.pares) ? di.pares : []).map(objeto).forEach((it) => porPar.set(it.modelo + "|" + it.cap, it));
    return { porPar: porPar, motivo: null };
  }
  const TITULO_TRAVA = HubSite.t("t575");
  function valorExterna(x) {
    if (x.tipo === "oferta") return brlRedondo(x.valor);
    if (x.tipo === "avalie") return HubSite.t("t576") + brlRedondo(x.valor);
    return x.tipo === HubSite.t("t559") ? "—" : "Sem oferta";
  }
  function colunaExterna(g, x) {
    const origem = ROTULO_ORIGEM_BASE[g[HubSite.t("t1995")]];
    const notas = [x.tipo === "sem" || x.tipo === HubSite.t("t559") ? x.motivo : null,
      x.tipo === "avalie" && x.motivo ? x.motivo : null,
      numero(x.pct) === null ? null : "−" + inteiro(x.pct) + HubSite.t("t577")].filter(Boolean);
    return el("section", { class: HubSite.t("t578") },
      el("h5", {}, HubSite.t("t579")),
      el("strong", { class: HubSite.t("t580") + (x.tipo === "oferta" ? "" : " sem") }, valorExterna(x)),
      notas.length ? el("p", { class: "h-nota" }, notas.join(" · ")) : null,
      el("div", { class: HubSite.t("t581") },
        el("span", {}, origem ? "Base: " + origem + (numero(g.lojas) ? " (" + plural(g.lojas, "loja", "lojas") + ")" : "") : HubSite.t("t582")),
        g.selo ? el("span", { class: HubSite.t("t546") + g.selo, title: TITULO_SELO_GRADE[g.selo] || "sem selo" }, g.selo) : null,
        g.travada ? el("span", { class: HubSite.t("t583"), title: TITULO_TRAVA }, HubSite.t("t584")) : null,
        g.cortado ? el("span", { class: HubSite.t("t482"), title: HubSite.t("t585") }, "IM cortado") : null));
  }
  function colunaInterna(gi, x, motivo, ignorados) {
    const cab = el("h5", {}, HubSite.t("t586"));
    if (!gi) return el("section", { class: HubSite.t("t578") }, cab, el("strong", { class: HubSite.t("t587") }, "—"),
      el("p", { class: "h-nota" }, motivo || HubSite.t("t588")));
    const notas = [x.tipo === HubSite.t("t568") ? null : x.motivo,
      numero(x.pecas) ? "peças marcadas: " + brlRedondo(x.pecas) : null,
      ignorados.length ? ignorados.map(rotuloDefeito).join(", ") + HubSite.t("t589") : null].filter(Boolean);
    return el("section", { class: HubSite.t("t578") }, cab,
      el("strong", { class: HubSite.t("t580") + (x.tipo === HubSite.t("t568") ? "" : " sem") }, x.tipo === HubSite.t("t568") ? brlRedondo(x.valor) : x.tipo === HubSite.t("t564") ? "Não comprar" : "Sem número"),
      notas.length ? el("p", { class: "h-nota" }, notas.join(" · ")) : null,
      el("div", { class: HubSite.t("t581") },
        el("span", {}, HubSite.t("t590") + brlRedondo(gi.preco) + (gi.canal ? " (" + gi.canal + ")" : "")),
        gi.selo ? el("span", { class: HubSite.t("t546") + gi.selo, title: TITULO_SELO_GRADE[gi.selo] || "sem selo" }, gi.selo) : null,
        gi[HubSite.t("t1996")] ? el("span", {}, gi[HubSite.t("t1996")]) : null));
  }
  function linhaDuasContas(k, par, g, gi, zz19, aoMarcar) {
    const f = objeto(g.defeitos)[k], sem = objeto(g[HubSite.t("t559")])[k], rotulo = rotuloDefeito(k);
    const so = sem === undefined && parCT(f) && zz19 && zz17(g) ? pctTotal(g[HubSite.t("t1989")].map(numero), [f.map(numero)], zz19) : undefined;
    const ext = sem !== undefined ? MOTIVO_DEFEITO[sem] || sem : so === undefined ? "—" : so === null ? "sem oferta"
      : "−" + inteiro(so.pct) + "%";
    let int = "—";
    if (gi) {
      const peca = numero(objeto(gi.pecas)[k]), tcd = objeto(gi[HubSite.t("t1992")]);
      int = (Array.isArray(gi[HubSite.t("t1991")]) ? gi[HubSite.t("t1991")] : []).includes(k) ? HubSite.t("t529")
        : peca === null ? "não entra"
        : "peça " + brlRedondo(peca) + " · " + (k in tcd ? (numero(tcd[k]) === null ? "não comprar" : brlRedondo(tcd[k])) : "—");
    }
    const selo = objeto(g[HubSite.t("t1997")])[k], dono = riscoAbsorvido(k, IND.defeitosMarcados);
    if (dono) int = "já em " + rotuloDefeito(dono).toLowerCase();
    return el("div", { class: HubSite.t("t591") },
      el("label", { class: HubSite.t("t592") },
        el("input", { type: "checkbox", "data-defeito": k, "data-par": par, checked: !dono && IND.defeitosMarcados.includes(k), disabled: Boolean(dono), onchange: () => aoMarcar(k, par) }),
        el("span", {}, rotulo)),
      el("span", { class: HubSite.t("t544") }, dono ? "—" : ext),
      el("span", { class: HubSite.t("t546") + (selo || ""), title: TITULO_SELO_DEFEITO[selo] || "sem selo" }, selo || "—"),
      el("span", { class: HubSite.t("t545") }, int));
  }
  function cartaoDuasContas(it, grade, interna, zz19, aoMarcar) {
    const g = objeto(objeto(it.grades)[grade]);
    const nome = [it.modelo, it.cap].filter(Boolean).join(" ") || "—";
    const rotuloGrade = ROTULO_GRADE_DEFEITO[grade] || grade;
    if (!Object.keys(g).length)
      return el("article", { class: HubSite.t("t535") }, el("div", { class: HubSite.t("t536") }, el("h4", {}, nome),
        el("span", { class: "h-nota" }, HubSite.t("t537") + rotuloGrade.toLowerCase() + " nesta foto.")));
    const item = interna.porPar ? interna.porPar.get(it.modelo + "|" + it.cap) : null;
    const gi0 = item ? objeto(objeto(item.grades)[grade]) : null;
    const gi = gi0 && Object.keys(gi0).length ? gi0 : null;
    const defs = objeto(g.defeitos), semNum = objeto(g[HubSite.t("t559")]);
    const daInterna = gi ? Object.keys(objeto(gi.pecas)).concat(Array.isArray(gi[HubSite.t("t1991")]) ? gi[HubSite.t("t1991")] : [], Object.keys(objeto(gi[HubSite.t("t1992")]))) : [];
    const chaves = Array.from(new Set(Object.keys(defs).concat(Object.keys(semNum), daInterna)));
    const marcados = IND.defeitosMarcados.filter((k) => chaves.includes(k) && !riscoAbsorvido(k, IND.defeitosMarcados));
    const doExterno = marcados.filter((k) => k in defs || k in semNum);
    const doInterno = marcados.filter((k) => daInterna.includes(k));
    const xi = gi ? internaComDefeitos(gi, doInterno) : null;
    const xe = externaComDefeitos(g, doExterno, zz19);
    const ignorados = gi ? marcados.filter((k) => !daInterna.includes(k)) : [];
    const linhas = [];
    const soltos = chaves.filter((k) => !GRUPOS_DEFEITO.some(([, ks]) => ks.includes(k)));
    for (const [titulo, ks] of GRUPOS_DEFEITO.concat(soltos.length ? [["Outros", soltos]] : [])) {
      const presentes = ks.filter((k) => chaves.includes(k));
      if (!presentes.length) continue;
      linhas.push(el("div", { class: HubSite.t("t538") }, titulo));
      presentes.forEach((k) => linhas.push(linhaDuasContas(k, it.modelo + "|" + it.cap, g, gi, zz19, aoMarcar)));
    }
    return el("article", { class: HubSite.t("t535") },
      el("div", { class: HubSite.t("t536") }, el("h4", {}, nome), el("span", { class: "h-nota" }, rotuloGrade)),
      el("div", { class: HubSite.t("t593") }, colunaExterna(g, xe), colunaInterna(gi, xi, item ? null : interna.motivo, ignorados)),
      el("div", { class: HubSite.t("t548") },
        linhas.length ? el("div", { class: HubSite.t("t594"), "aria-hidden": "true" }, el("span", {}, HubSite.t("t595")),
          el("span", { class: HubSite.t("t544") }, "externa"), el("span"), el("span", { class: HubSite.t("t545") }, HubSite.t("t596"))) : null,
        linhas));
  }
  function consultaDefeito(d) {
    const pares = (Array.isArray(d.pares) ? d.pares : []).map(objeto);
    const avalie = (Array.isArray(d[HubSite.t("t1998")]) ? d[HubSite.t("t1998")] : []).map((k) => ROTULO_DEFEITO[k] || k);
    const porRank = pares.filter((it) => numero(it.rank) !== null).sort((a, b) => a.rank - b.rank);
    const resultado = el("div", { class: HubSite.t("t597") }), contagem = el("p", { class: HubSite.t("t491"), "aria-live": "polite" });
    const novo = duasContas(d), interna = novo ? internaDoDia(d) : null, zz19 = novo ? zz16(d) : null;
    const exata = novo && zz19 !== null && pares.some((it) => Object.values(objeto(it.grades)).map(objeto).some(zz17));
    const cartao = (it) => novo ? cartaoDuasContas(it, IND.gradeDefeito, interna, zz19, marcar) : cartaoDefeito(it, IND.gradeDefeito);
    const marcar = (k, par) => {
      IND.defeitosMarcados = IND.defeitosMarcados.includes(k) ? IND.defeitosMarcados.filter((x) => x !== k) : IND.defeitosMarcados.concat([k]);
      preencher();
      const caixa = Array.from(resultado.querySelectorAll("input")).find((x) => x.getAttribute("data-defeito") === k && x.getAttribute("data-par") === par);
      if (caixa) caixa.focus();
    };
    const preencher = () => {
      const b = IND.buscaDefeito.trim().toUpperCase();
      const achados = b ? pares.filter((it) => [it.modelo, it.cap].join(" ").toUpperCase().indexOf(b) >= 0) : porRank.slice(0, 1);
      resultado.replaceChildren(...(achados.length ? achados.slice(0, LINHAS_DEFEITO).map(cartao)
        : [el("p", { class: HubSite.t("t598") }, HubSite.t("t599") + IND.buscaDefeito.trim() + HubSite.t("t600") + diaMes(d.dia) + ".")]));
      contagem.textContent = !b ? (achados.length ? HubSite.t("t601") : "")
        : !achados.length ? "" : plural(achados.length, "modelo", "modelos") + (achados.length > LINHAS_DEFEITO ? " · os " + inteiro(LINHAS_DEFEITO) + HubSite.t("t602") : "") + ".";
    };
    const busca = el("input", { type: "search", value: IND.buscaDefeito, placeholder: HubSite.t("t603"), "aria-label": HubSite.t("t604"),
      autocomplete: "off", class: "h-campo", oninput: (ev) => { IND.buscaDefeito = ev.target.value; preencher(); } });
    const grades = el("div", { class: HubSite.t("t605"), role: "group", "aria-label": HubSite.t("t606") },
      GRADES_DEFEITO.map((g) => el("button", { type: "button", "aria-pressed": String(IND.gradeDefeito === g), "data-grade": g,
        onclick: () => { IND.gradeDefeito = g; grades.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.grade === g))); preencher(); } },
        ROTULO_GRADE_DEFEITO[g])));
    const atalhos = porRank.length ? el("div", { class: HubSite.t("t607") }, el("span", {}, "Mais vendidos:"),
      porRank.slice(0, 5).map((it) => { const nome = [it.modelo, it.cap].filter(Boolean).join(" ");
        return el("button", { type: "button", onclick: () => { busca.value = nome; IND.buscaDefeito = nome; preencher(); } }, nome); })) : null;
    preencher();
    return el("section", { class: HubSite.t("t508") },
      el("div", { class: HubSite.t("t501") }, el("h3", {}, HubSite.t("t608")),
        el("p", { class: "h-nota" }, plural(pares.length, "modelo", "modelos") + HubSite.t("t609") + diaMes(d.dia) + (novo
          ? HubSite.t("t610")
          : HubSite.t("t611")))),
      novo ? null : el("p", { class: HubSite.t("t428") }, AVISO_FORMATO_ANTIGO),
      novo && !exata ? el("p", { class: HubSite.t("t428") }, ZZ12) : null,
      interna && interna.motivo ? el("p", { class: HubSite.t("t428") }, interna.motivo) : null,
      el("div", { class: HubSite.t("t612") }, el("label", { class: HubSite.t("t613") }, tracoDefeito("busca"), busca), grades,
        novo ? el("button", { type: "button", class: HubSite.t("t614"), onclick: () => { IND.defeitosMarcados = []; preencher(); } }, "Desmarcar defeitos") : null),
      atalhos, contagem, resultado,
      avalie.length ? el("div", { class: HubSite.t("t615") }, tracoDefeito("celular"),
        el("span", {}, el("strong", {}, avalie.join(", ").replace(/, ([^,]*)$/, HubSite.t("t616")).replace(/^./, (c) => c.toUpperCase())),
          HubSite.t("t617"))) : null);
  }
  const ROTULO_FORA_DEFEITO = { carcaca: HubSite.t("t618"), [HubSite.t("t1999")]: HubSite.t("t619"),
    [HubSite.t("t1073")]: HubSite.t("t620"), [HubSite.t("t2000")]: HubSite.t("t621"), agregadas: "Linhas agregadas",
    inviabilidade: HubSite.t("t622"), [HubSite.t("t1878")]: HubSite.t("t623"), [HubSite.t("t1998")]: HubSite.t("t624"), [HubSite.t("t1991")]: HubSite.t("t625") };
  function comoLerDefeito(d) {
    const fora = Object.entries(objeto(objeto(d.backtest).fora)).filter(([, v]) => numero(v)).sort((a, b) => b[1] - a[1]);
    const r = objeto(d[HubSite.t("t1986")]), rd = zz16(d);
    return el("details", { class: HubSite.t("t626") },
      el("summary", {}, HubSite.t("t627")),
      el("div", { class: HubSite.t("t628") },
        el("div", {}, el("h4", {}, HubSite.t("t629")),
          el("dl", { class: HubSite.t("t630") }, ["B", "C"].flatMap((s) => [el("dt", {}, el("span", { class: HubSite.t("t546") + s }, s)), el("dd", {}, TITULO_SELO_DEFEITO[s].slice(8))])),
          el("p", { class: "h-nota" }, HubSite.t("t631"))),
        duasContas(d) ? el("div", {}, el("h4", {}, HubSite.t("t632")),
          el("p", { class: "h-nota" }, HubSite.t("t633") +
            (numero(r[HubSite.t("t1951")]) === null ? "—" : inteiro(r[HubSite.t("t1951")] * 100) + "%") + HubSite.t("t634") + brlRedondo(r[HubSite.t("t2001")]) + HubSite.t("t635") +
            (numero(r[HubSite.t("t2002")]) === null ? "—" : inteiro(r[HubSite.t("t2002")] * 100) + "%") + HubSite.t("t636") +
            (numero(r.risco) === null ? "parte" : inteiro(r.risco * 100) + "%") + HubSite.t("t637") + (rd ? " (" + inteiro(rd.sem) + HubSite.t("t638") + brlRedondo(rd[HubSite.t("t1987")]) + " para baixo." : HubSite.t("t639")) + HubSite.t("t640"))) :
        el("div", {}, el("h4", {}, "A régua"),
          el("p", { class: "h-nota" }, HubSite.t("t641") + (numero(r.x) === null ? "—" : inteiro(r.x * 100) + "%") + HubSite.t("t634") + brlRedondo(r[HubSite.t("t2001")]) +
            HubSite.t("t642"))),
        fora.length ? el("div", {}, el("h4", {}, HubSite.t("t643")),
          el("dl", { class: HubSite.t("t644") }, fora.flatMap(([k, v]) => [el("dt", {}, ROTULO_FORA_DEFEITO[k] || k), el("dd", {}, inteiro(v))]))) : null));
  }
  function blocoConsultaDefeito() {
    const sec = el("section", { class: HubSite.t("t645") });
    if (IND.carregando && !IND.defeito) return sec.append(el("h2", {}, HubSite.t("t481")), el("p", { class: "h-nota" }, HubSite.t("t646"))), sec;
    if (IND.erroDefeito) return sec.append(el("h2", {}, HubSite.t("t481")), el("p", { class: HubSite.t("t428") }, IND.erroDefeito)), sec;
    const d = objeto(IND.defeito);
    if (!d.dia) return sec.append(el("h2", {}, HubSite.t("t481")), el("p", { class: HubSite.t("t428") }, HubSite.t("t272"))), sec;
    sec.append(...[cabecalhoDefeito(d), placarDefeito(d), consultaDefeito(d), comoLerDefeito(d)].filter(Boolean));
    return sec;
  }
  const ARQUIVO_PROJETO = HubSite.t("t647");
  const PRJ = { pedido: null, carregando: false, erro: null, dados: null };
  const ROTULO_TAREFA_PROJETO = { pronto: "Pronto", andamento: "Em andamento", pendente: "Pendente", bloqueado: "Bloqueado", adiado: "Janeiro" };
  const SELOS_PROJETO = ["A", "B", "C"];
  const CLASSE_TAREFA_PROJETO = { pronto: "certo", andamento: "marca", pendente: "", bloqueado: "erro", adiado: "" };
  async function carregarProjeto(chave) {
    PRJ.pedido = chave; PRJ.carregando = true; PRJ.erro = null;
    try {
      PRJ.dados = await lerDoEstado(ARQUIVO_PROJETO);
      if (!PRJ.dados) PRJ.erro = HubSite.t("t648");
    } catch (e) { PRJ.dados = null; PRJ.erro = erroDeLeitura(e, "O cronograma"); }
    PRJ.carregando = false;
    desenharConteudo();
  }
  function progressoDoPlano(d) {
    const ts = (d && d.tarefas) || [];
    const daSemana = (s) => ts.filter((t) => t.semana === s.id && t.status !== "adiado");
    return ((d && d.semanas) || []).filter((s) => daSemana(s).length).map((s) => {
      const da = daSemana(s);
      return { id: s.id, rotulo: s.rotulo, prontas: da.filter((t) => t.status === "pronto").length, total: da.length };
    });
  }
  function zz22(d, b) {
    const m = (d && d.medidas) || {}, c = m.catalogo, lg = m.ligacao || {}, so = m.sombra, tb = (m[HubSite.t("t2003")] || {}).total;
    const linha = (etapa, zz23, medido, zz24, situacao) => ({ etapa, [HubSite.t("t2004")]: zz23, medido, [HubSite.t("t1936")]: zz24, situacao });
    const vazio = (etapa, zz23, zz24) => linha(etapa, zz23, "—", zz24 || "—", HubSite.t("t649"));
    const contra = (v, zz24, fmt) => ausente(numero(v)) ? null : { medido: fmt(v), [HubSite.t("t1936")]: ausente(numero(zz24)) ? "—" : fmt(zz24),
      situacao: ausente(numero(zz24)) ? HubSite.t("t649") : numero(v) >= numero(zz24) ? "cumpre" : HubSite.t("t650") };
    const pelo = (etapa, zz23, r) => r ? linha(etapa, zz23, r.medido, r[HubSite.t("t1936")], r.situacao) : vazio(etapa, zz23);
    const metas = (b && b.metas) || [];
    const cumpridas = metas.filter((x) => x[HubSite.t("t1935")] === true).length;
    return [
      pelo("E1", HubSite.t("t651"), c && contra(c.modelos, c[HubSite.t("t2005")], inteiro)),
      pelo("E1", HubSite.t("t652"), lg.vendas && contra(lg.vendas.pct, lg.vendas[HubSite.t("t1936")], pct)),
      pelo("E1", HubSite.t("t653"), lg.lotes && contra(lg.lotes.pct, lg.lotes[HubSite.t("t1936")], pct)),
      metas.length ? linha("E4", HubSite.t("t654"), inteiro(cumpridas) + " de " + inteiro(metas.length), "todas",
        cumpridas === metas.length ? "cumpre" : HubSite.t("t650")) : vazio("E4", HubSite.t("t654"), "todas"),
      so && !ausente(numero(so[HubSite.t("t2006")])) ? linha("E5", HubSite.t("t655"), inteiro(so[HubSite.t("t2006")]),
        ausente(numero(so[HubSite.t("t1936")])) ? "—" : inteiro(so[HubSite.t("t1936")]), ausente(numero(so[HubSite.t("t1936")])) ? HubSite.t("t649") : so.atingida ? "cumpre" : HubSite.t("t650"))
        : vazio("E5", HubSite.t("t655")),
      tb && !ausente(numero(tb[HubSite.t("t2007")])) ? linha("E6", HubSite.t("t656"), pctSinal(tb[HubSite.t("t2007")]), "—", "sombra")
        : vazio("E6", HubSite.t("t656"))];
  }
  function pendenciasDoPlano(d) {
    const ts = (d && d.tarefas) || [];
    const porPrazo = (a, b) => String(a.prazo || "").localeCompare(String(b.prazo || "")) || String(a.titulo || "").localeCompare(String(b.titulo || ""));
    return {
      agora: ts.filter((t) => t.status !== "pronto" && t.status !== "adiado")
        .sort((a, b) => (b.atrasada ? 1 : 0) - (a.atrasada ? 1 : 0) || porPrazo(a, b)),
      janeiro: ts.filter((t) => t.status === "adiado").sort(porPrazo)};
  }
  function serieErroSemanal(b) {
    return ((b && b.semanas) || []).filter((s) => numero(s.unidades) > 0 && !ausente(numero(s[HubSite.t("t1934")])))
      .map((s) => ({ semana: s.semana, erro: numero(s[HubSite.t("t1934")]), unidades: numero(s.unidades) }));
  }
  function barrasErroSemanal(serie, zz24) {
    const mt = numero(zz24);
    const zz21 = Math.max(mt || 0, ...(serie || []).map((s) => s.erro));
    return (serie || []).map((s) => ({ semana: s.semana, rotulo: dataCurta(s.semana) + ": erro " + pct(s.erro) + " em " + inteiro(s.unidades) + " un",
      altura: zz21 > 0 ? Math.round(100 * s.erro / zz21) : 0, classe: mt === null || s.erro <= mt ? "certo" : "sinal" }));
  }
  function causasDoErro(b) {
    const f = (b && b[HubSite.t("t1939")]) || {}, pc = f[HubSite.t("t1940")] || {};
    return Object.keys(ROTULO_CAUSA_BACKTEST).filter((k) => numero(pc[k]) > 0)
      .map((k) => ({ causa: k, rotulo: ROTULO_CAUSA_BACKTEST[k], unidades: numero(pc[k]) }))
      .concat(numero(f[HubSite.t("t1943")]) > 0 ? [{ causa: "decisao", rotulo: HubSite.t("t657"), unidades: numero(f[HubSite.t("t1943")]) }] : []);
  }
  function blocoCronograma(d) {
    const porSemana = {};
    (d.tarefas || []).forEach((t) => { (porSemana[t.semana] = porSemana[t.semana] || []).push(t); });
    return (d.semanas || []).filter((s) => porSemana[s.id]).map((s) => {
      const ts = porSemana[s.id];
      const prontas = ts.filter((t) => t.status === "pronto").length;
      return el("section", { class: "h-bloco" },
        el("h2", {}, s.rotulo),
        el("p", { class: "h-nota" }, dataCurta(s.inicio) + " a " + dataCurta(s.fim) + " · " + inteiro(prontas) + " de " +
          plural(ts.length, "tarefa pronta", "tarefas prontas") + "."),
        el("div", { class: "h-rolagem" }, el("table", { class: "h-tabela" },
          el("thead", {}, el("tr", {}, ["Etapa", "Tarefa", "Dono", "Prazo", "Situação", HubSite.t("t658")].map((t) => el("th", {}, t)))),
          el("tbody", {}, ts.map((t) => el("tr", {},
            el("td", {}, t.etapa || "—"), el("td", {}, t.titulo), el("td", {}, t.dono || "—"),
            el("td", { class: "h-num" }, dataCurta(t.prazo)),
            el("td", {}, el("span", { class: "h-selo " + (t.atrasada ? "erro" : CLASSE_TAREFA_PROJETO[t.status] || "") },
              t.atrasada ? "Atrasada" : ROTULO_TAREFA_PROJETO[t.status] || t.status)),
            el("td", {}, t.motivo || t.evidencia || "—")))))));
    });
  }
  function blocoMedidas(d) {
    const m = d.medidas || {}, c = m.catalogo, h = m.historico, mot = m.motivos || {};
    const sec = el("section", { class: "h-bloco" }, el("h2", {}, "Medidas automáticas"),
      el("p", { class: "h-nota" }, (m[HubSite.t("t1913")] ? HubSite.t("t659") + dataCurta(m[HubSite.t("t1913")]) : HubSite.t("t660")) +
        HubSite.t("t661") + dataHora(d[HubSite.t("t1856")]) + "."));
    Object.keys(mot).forEach((k) => sec.append(el("p", { class: HubSite.t("t428") }, mot[k] + ".")));
    if (c) {
      const s = c[HubSite.t("t2008")] || {};
      const lista = c[HubSite.t("t2009")] || [];
      sec.append(el("h3", {}, "Catálogo"),
        el("p", { class: "h-nota" }, inteiro(c.modelos) + HubSite.t("t662") +
          (c[HubSite.t("t2005")] ? " de " + inteiro(c[HubSite.t("t2005")]) + HubSite.t("t663") + inteiro(c[HubSite.t("t2010")]) + ")" : "") +
          " · " + inteiro(c[HubSite.t("t2011")]) + " de " + plural(c.pares, "par", "pares") + HubSite.t("t664") +
          HubSite.t("t665") + inteiro(s.A) + " · B " + inteiro(s.B) + " · C " + inteiro(s.C) + "."),
        c[HubSite.t("t2012")] ? el("details", { class: "h-detalhe" }, el("summary", {}, plural(c[HubSite.t("t2012")], HubSite.t("t666"), HubSite.t("t667"))),
          el("div", { class: "h-chips" }, lista.map((p) => el("span", { class: "h-chip" }, p))),
          c[HubSite.t("t2012")] > lista.length ? el("p", { class: "h-nota" }, "Os primeiros " + inteiro(lista.length) + HubSite.t("t668")) : null) : null);
      if (c.indice) sec.append(blocoCatalogoIndice(c.indice));
    }
    if (h) {
      const pd = h[HubSite.t("t2013")] || {};
      sec.append(el("h3", {}, "Histórico"),
        el("p", { class: "h-nota" }, h.dias ? plural(h.dias, HubSite.t("t669"), HubSite.t("t670")) + " (" + dataCurta(h.primeiro) + " a " + dataCurta(h.ultimo) + ")" +
          (h[HubSite.t("t2014")] ? " · " + plural(h[HubSite.t("t2014")], HubSite.t("t671"), HubSite.t("t672")) + HubSite.t("t673") : "") +
          (ausente(pd.mediana) ? "" : HubSite.t("t674") + inteiro(pd.mediana) + HubSite.t("t675") + inteiro(pd[HubSite.t("t2001")]) + ")" +
            (pd[HubSite.t("t2015")] ? " · " + plural(pd[HubSite.t("t2015")], HubSite.t("t676"), HubSite.t("t677")) : "")) + "."
          : HubSite.t("t678")));
    }
    const him = m[HubSite.t("t2016")];
    sec.append(el("h3", {}, HubSite.t("t679")),
      el("p", { class: "h-nota" }, him ? plural(him.dias, "dia guardado", "dias guardados") + " (" + dataCurta(him.primeiro) + " a " +
        dataCurta(him.ultimo) + ") · " + inteiro(him.linhas) + HubSite.t("t680") + plural(him.lojas, "loja", "lojas") +
        HubSite.t("t681")
        : HubSite.t("t682")));
    const am = m.amostra;
    if (am) {
      const ps = am[HubSite.t("t1977")] || {};
      sec.append(el("h3", {}, "Amostra efetiva"),
        el("p", { class: "h-nota" }, HubSite.t("t683") +
          inteiro(am.medidas) + " de " + plural(am.celulas, "célula", "células") + " medidas · mediana " + inteiro(am.mediana) +
          " · " + inteiro(am[HubSite.t("t2017")]) + HubSite.t("t684") + inteiro(am[HubSite.t("t2018")]) + " sem nenhuma."),
        el("div", { class: "h-rolagem" }, el("table", { class: "h-tabela" },
          el("thead", {}, el("tr", {}, ["Selo", "Células", "Medidas", "Amostra mediana", HubSite.t("t685")].map((t, i) => el("th", i ? { class: "h-num" } : {}, t)))),
          el("tbody", {}, SELOS_PROJETO.filter((k) => ps[k]).map((k) => el("tr", {}, el("td", {}, k),
            el("td", { class: "h-num" }, inteiro(ps[k].celulas)), el("td", { class: "h-num" }, inteiro(ps[k].medidas)),
            el("td", { class: "h-num" }, ausente(ps[k].mediana) ? "—" : inteiro(ps[k].mediana)),
            el("td", { class: "h-num" }, inteiro(ps[k][HubSite.t("t2019")]))))))));
    }
    const lg = m.ligacao;
    if (lg) {
      const pct = (x) => ausente(x) ? "—" : (100 * x).toLocaleString("pt-BR", { [HubSite.t("t1873")]: 1 }) + "%";
      const v = lg.vendas, lo = lg.lotes, fora = lg.fora || [];
      const zz25 = (x) => ausente(x[HubSite.t("t1936")]) ? HubSite.t("t686") : (x.pct >= x[HubSite.t("t1936")] ? HubSite.t("t687") + pct(x[HubSite.t("t1936")]) + " atingida" : HubSite.t("t687") + pct(x[HubSite.t("t1936")]) + ", faltam " + pct(x[HubSite.t("t1936")] - x.pct));
      const tab = (x) => x && x.tablets ? "; " + plural(Math.round(x.tablets), HubSite.t("t688"), HubSite.t("t689")) : "";
      sec.append(el("h3", {}, HubSite.t("t690")),
        el("p", { class: "h-nota" }, HubSite.t("t691") + dataCurta(lg.desde) +
          HubSite.t("t692") + pct(lg.total && lg.total.pct) + " de " + inteiro(lg.total && lg.total.unidades) + " unidades."),
        el("p", { class: "h-nota" }, v ? "Vendas: " + pct(v.pct) + " de " + inteiro(v.unidades) + zz25(v) +
          " (com grade " + pct(v[HubSite.t("t2020")]) + tab(v) + (v[HubSite.t("t2021")] ? "; " + plural(v[HubSite.t("t2021")], HubSite.t("t693"), HubSite.t("t694")) : "") + ")." : HubSite.t("t695")),
        el("p", { class: "h-nota" }, lo ? "Lotes: " + pct(lo.pct) + " de " + inteiro(lo.unidades) + zz25(lo) + " (" + plural(lo.analises, "análise", "análises") +
          (lo.ignoradas ? "; " + plural(lo.ignoradas, HubSite.t("t696"), HubSite.t("t697")) : "") + tab(lo) + ")." : HubSite.t("t698")),
        lo && (lo[HubSite.t("t2022")] || []).length ? el("p", { class: "h-nota" }, "Por fornecedor: " +
          lo[HubSite.t("t2022")].map((f) => f.fornecedor + " " + pct(f.pct) + " de " + inteiro(f.unidades)).join(" · ") + ".") : null,
        fora.length ? el("details", { class: "h-detalhe" }, el("summary", {}, plural(lg[HubSite.t("t2023")], HubSite.t("t699"), HubSite.t("t700"))),
          el("div", { class: "h-chips" }, fora.map((f) => el("span", { class: "h-chip" }, f.modelo + " · " + inteiro(f.unidades)))),
          lg[HubSite.t("t2023")] > fora.length ? el("p", { class: "h-nota" }, "Os " + inteiro(fora.length) + HubSite.t("t701")) : null) : null);
    }
    const so = m.sombra;
    if (so) sec.append(blocoSombra(so));
    if (m.alertas) sec.append(blocoAlertas(m.alertas));
    if (m[HubSite.t("t2003")]) sec.append(zz26(m[HubSite.t("t2003")]));
    const atip = m[HubSite.t("t2014")] || [];
    if (atip.length) sec.append(el("h3", {}, "Dias atípicos"),
      el("p", { class: "h-nota" }, HubSite.t("t702") +
        atip.map((a) => a.motivo + " (" + dataCurta(a.inicio) + " a " + dataCurta(a.fim) + ")").join(" · ") + "."));
    const fontes = m.fontes || [];
    sec.append(el("h3", {}, HubSite.t("t703")), tabelaOuFrase(el("div", { class: "h-rolagem" }, el("table", { class: "h-tabela" },
      el("thead", {}, el("tr", {}, el("th", {}, HubSite.t("t704")), el("th", { class: "h-num" }, "Células"), el("th", { class: "h-num" }, "Modelos"),
        el("th", { class: "h-num" }, HubSite.t("t705")), el("th", { class: "h-num" }, "Selo A"), el("th", {}, "Origens"))),
      el("tbody", {}, fontes.map((f) => el("tr", {}, el("td", {}, f.loja), el("td", { class: "h-num" }, inteiro(f.celulas)),
        el("td", { class: "h-num" }, inteiro(f.skus)),
        el("td", { class: "h-num" }, ausente(f[HubSite.t("t2024")]) ? "—" : inteiro(Math.round(f[HubSite.t("t2024")]))),
        el("td", { class: "h-num" }, inteiro(f[HubSite.t("t2025")])), el("td", {}, (f.origens || []).join(", ") || "—")))))),
      HubSite.t("t706")));
    return sec;
  }
  const ROTULO_SOMBRA = { sozinho: "Sozinho", atrasada: "Atrasada", [HubSite.t("t2026")]: "À mão", [HubSite.t("t2027")]: "Sem foto",
    [HubSite.t("t1670")]: "Sem registro", [HubSite.t("t2028")]: "Em aberto" };
  const CLASSE_SOMBRA = { sozinho: "certo", atrasada: "marca", [HubSite.t("t2026")]: "marca", [HubSite.t("t2027")]: "erro", [HubSite.t("t1670")]: "", [HubSite.t("t2028")]: "" };
  function blocoSombra(so) {
    const h = inteiro(so[HubSite.t("t2029")]) + "h";
    const falta = Math.max(0, (so[HubSite.t("t1936")] || 0) - (so[HubSite.t("t2006")] || 0));
    const dias = so.dias || [];
    return el("div", { class: HubSite.t("t707") }, el("h3", {}, HubSite.t("t708")),
      el("p", { class: "h-nota" }, HubSite.t("t709") + h +
        HubSite.t("t710")),
      el("p", { class: "h-nota" }, plural(so[HubSite.t("t2006")], HubSite.t("t711"), HubSite.t("t712")) + HubSite.t("t687") + inteiro(so[HubSite.t("t1936")]) +
        (so.atingida ? " atingida" : ", faltam " + inteiro(falta)) +
        (so.desde ? " · registro desde " + dataCurta(so.desde) : HubSite.t("t713")) + "."),
      dias.length ? el("div", { class: "h-rolagem" }, el("table", { class: "h-tabela" },
        el("thead", {}, el("tr", {}, ["Dia útil", "Situação", HubSite.t("t714"), "Por"].map((t) => el("th", {}, t)))),
        el("tbody", {}, dias.map((x) => el("tr", {}, el("td", {}, dataCurta(x.data)),
          el("td", {}, el("span", { class: "h-selo " + (CLASSE_SOMBRA[x.situacao] || "") }, ROTULO_SOMBRA[x.situacao] || x.situacao)),
          el("td", {}, x[HubSite.t("t2030")] ? dataHora(x[HubSite.t("t2030")]) : "—"),
          el("td", {}, x.quem === HubSite.t("t715") ? "validação noturna" : x.quem || "—")))))) : null);
  }
  const ROTULO_EVENTO = { disparou: "Disparou", encerrou: "Encerrou" };
  function situacaoAlerta(t) {
    if (!t.medido) return el("span", { class: "h-selo" }, "Não medido");
    if (!t.n) return el("span", { class: HubSite.t("t515") }, "Nenhum");
    const txt = t.automatico ? plural(t.n, "modelo estimado", "modelos estimados")
      : t.situacao ? plural(t.n, "aberto", "abertos") : plural(t.n, "disparo", "disparos");
    return el("span", { class: "h-selo " + (t.automatico ? "marca" : "sinal") }, txt);
  }
  function blocoAlertas(al) {
    const tipos = al.tipos || [], rec = al.recentes || [], reg = al.registro || {};
    const rotulo = {};
    tipos.forEach((t) => { rotulo[t.tipo] = t.rotulo; });
    const caixa = el("div", { class: HubSite.t("t707") }, el("h3", {}, HubSite.t("t716")),
      el("p", { class: "h-nota" }, HubSite.t("t717") +
        (al[HubSite.t("t1913")] ? HubSite.t("t718") + dataCurta(al[HubSite.t("t1913")]) : HubSite.t("t719")) +
        (reg.linhas ? " · registro com " + plural(reg.linhas, "linha", "linhas") + " desde " + dataCurta(reg.desde) : HubSite.t("t720")) + "."));
    if (al.recusado) {
      caixa.append(el("p", { class: HubSite.t("t721") }, "Alertas recusados: " + al.recusado + "."));
      return caixa;
    }
    if (al[HubSite.t("t2031")]) caixa.append(el("p", { class: HubSite.t("t428") }, al[HubSite.t("t2031")] + "."));
    caixa.append(el("div", { class: "h-rolagem" }, el("table", { class: "h-tabela" },
      el("thead", {}, el("tr", {}, ["Alerta", "Gatilho", "Ação", "Dono", "Situação"].map((t) => el("th", {}, t)))),
      el("tbody", {}, tipos.map((t) => el("tr", {}, el("td", {}, t.rotulo), el("td", {}, t.gatilho), el("td", {}, t.acao),
        el("td", {}, t.dono), el("td", {}, situacaoAlerta(t))))))));
    tipos.filter((t) => t.motivo).forEach((t) => caixa.append(el("p", { class: "h-nota" }, t.rotulo + ": " + t.motivo + ".")));
    tipos.filter((t) => (t.lista || []).length).forEach((t) => {
      const lista = t.lista;
      const resto = t.n > lista.length ? el("p", { class: "h-nota" }, "Os primeiros " + inteiro(lista.length) + HubSite.t("t722")) : null;
      const corpo = t.automatico
        ? el("div", { class: "h-chips" }, lista.map((x) => el("span", { class: "h-chip" }, x[HubSite.t("t187")] + " · " + x.valor)))
        : el("div", { class: "h-rolagem" }, el("table", { class: "h-tabela" },
          el("thead", {}, el("tr", {}, [HubSite.t("t723"), "Valor", "Detalhe", t.situacao ? "Aberto em" : "Registrado em"].map((h) => el("th", {}, h)))),
          el("tbody", {}, lista.map((x) => el("tr", {}, el("td", {}, x[HubSite.t("t187")]), el("td", {}, x.valor || "—"), el("td", {}, x.detalhe || "—"),
            el("td", {}, x.quando ? dataHora(x.quando) : HubSite.t("t724")))))));
      caixa.append(el("details", { class: "h-detalhe" }, el("summary", {}, t.rotulo + " · " + inteiro(t.n)), corpo, resto));
    });
    caixa.append(el("h3", {}, HubSite.t("t725") + inteiro(al[HubSite.t("t2032")]) + " dias"),
      rec.length ? el("div", { class: "h-rolagem" }, el("table", { class: "h-tabela" },
        el("thead", {}, el("tr", {}, ["Quando", "Alerta", HubSite.t("t723"), "Valor", "Detalhe", "Dono", "Evento"].map((h) => el("th", {}, h)))),
        el("tbody", {}, rec.map((x) => el("tr", {}, el("td", {}, dataHora(x.quando)), el("td", {}, rotulo[x.tipo] || x.tipo),
          el("td", {}, x[HubSite.t("t187")]), el("td", {}, x.valor || "—"), el("td", {}, x.detalhe || "—"), el("td", {}, x.dono || "—"),
          el("td", {}, ROTULO_EVENTO[x.evento] || x.evento))))))
        : el("p", { class: "h-nota" }, HubSite.t("t726")));
    return caixa;
  }
  function zz26(tb) {
    const tot = tb.total, cad = tb.cadeia || {}, an = tb.analises || [], ff = tb[HubSite.t("t2033")] || [];
    const caixa = el("div", { class: HubSite.t("t707") }, el("h3", {}, HubSite.t("t727")),
      el("p", { class: "h-nota" }, HubSite.t("t728") +
        dataCurta(tb.inicio) + HubSite.t("t729") + (tb.canal || "—") +
        HubSite.t("t730") + pct(tb[HubSite.t("t1335")]) + HubSite.t("t731") +
        HubSite.t("t732") +
        HubSite.t("t733") + (tb.risco || "—") + "."));
    if (cad.integra === false) caixa.append(el("p", { class: HubSite.t("t721") }, "Registro quebrado: " + (cad.problemas || []).join("; ") +
      (cad[HubSite.t("t2034")] > (cad.problemas || []).length ? " (e mais " + inteiro(cad[HubSite.t("t2034")] - cad.problemas.length) + ")" : "") + "."));
    else if (cad.linhas) caixa.append(el("p", { class: "h-nota" }, "Registro íntegro: " + plural(cad.linhas, "análise registrada", "análises registradas") +
      " desde " + dataCurta(cad.desde) + (tb.novos ? " · " + plural(tb.novos, HubSite.t("t734"), HubSite.t("t735")) : "") + "."));
    if (tb[HubSite.t("t2031")]) caixa.append(el("p", { class: HubSite.t("t428") }, tb[HubSite.t("t2031")] + "."));
    if (tot) caixa.append(el("p", { class: "h-nota" }, "Últimos " + inteiro(tb[HubSite.t("t2032")]) + " dias, " + plural(tot.analises, "análise", "análises") + ": " +
      inteiro(tot.unidades) + " un, " + pct(tot.unidades ? tot[HubSite.t("t2035")] / tot.unidades : null) + HubSite.t("t736") +
      pct(tot.unidades ? tot[HubSite.t("t2036")] / tot.unidades : null) + HubSite.t("t737") + brlRedondo(tot[HubSite.t("t2037")]) +
      " contra " + brlRedondo(tot[HubSite.t("t2038")]) + " da referência (" + pctSinal(tot[HubSite.t("t2007")]) + HubSite.t("t738") + brlRedondo(tot[HubSite.t("t2039")]) +
      HubSite.t("t739") + plural(tot.fora, "linha", "linhas") + ", " + inteiro(tot[HubSite.t("t2040")]) + " un, " + brl(tot.excesso) + HubSite.t("t740")));
    const causa = (cs, c) => (cs || {})[c] || { linhas: 0, unidades: 0, excesso: 0 };
    if (tot && tot.causas && tot.fora) {
      const mf = causa(tot.causas, HubSite.t("t741")), fd = causa(tot.causas, HubSite.t("t742")), sf = causa(tot.causas, HubSite.t("t743"));
      caixa.append(el("ul", { class: "h-nota" },
        el("li", {}, HubSite.t("t744") + plural(mf.linhas, "linha", "linhas") + ", " + brl(mf.excesso) + "."),
        el("li", {}, HubSite.t("t745") +
          plural(fd.linhas, "linha", "linhas") + ", " + inteiro(fd.unidades) + " un, " + brl(fd.excesso) + "."),
        sf.linhas ? el("li", {}, HubSite.t("t746") +
          plural(sf.linhas, "linha", "linhas") + ", " + brl(sf.excesso) + ".") : null));
      const comp = an.filter((a) => a[HubSite.t("t2041")]);
      if (comp.length) caixa.append(el("p", { class: "h-nota" }, plural(comp.length, "análise registrada", "análises registradas") +
        HubSite.t("t747")));
    }
    const foraCelula = (a) => {
      if (!a.fora) return "—";
      const fd = causa(a.causas, HubSite.t("t742"));
      const al = a[HubSite.t("t2042")] === undefined ? a.fora : a[HubSite.t("t2042")];
      const exAl = a.causas ? causa(a.causas, HubSite.t("t741")).excesso + causa(a.causas, HubSite.t("t743")).excesso : a.excesso;
      return el("span", {}, al ? el("span", { class: HubSite.t("t482") }, plural(al, "linha", "linhas") + " · " + brlRedondo(exAl)) : null,
        fd.linhas ? el("span", { class: "h-nota" }, (al ? " " : "") + "fonte diferente: " + inteiro(fd.linhas) + " · " + brlRedondo(fd.excesso)) : null);
    };
    const celulas = (a) => a.motivo && ausente(a.linhas) ? [el("td", { colspan: "7" }, a.motivo)] : [
      el("td", { class: "h-num" }, inteiro(a.unidades)), el("td", { class: "h-num" }, pct(a.unidades ? a[HubSite.t("t2035")] / a.unidades : null)),
      el("td", { class: "h-num" }, brlRedondo(a[HubSite.t("t2037")])), el("td", { class: "h-num" }, brlRedondo(a[HubSite.t("t2038")])),
      el("td", { class: "h-num" }, pctSinal(a[HubSite.t("t2007")])), el("td", { class: "h-num" }, brlRedondo(a[HubSite.t("t2039")])),
      el("td", { class: "h-num" }, foraCelula(a))];
    if (an.length) caixa.append(el("div", { class: "h-rolagem" }, el("table", { class: "h-tabela" },
      el("thead", {}, el("tr", {}, ["Análise em", "Fornecedor", "Unidades", "Com índice", HubSite.t("t748"), "Referência", "Diferença", "Publicado", HubSite.t("t749")]
        .map((t, i) => el("th", i >= 2 ? { class: "h-num" } : {}, t)))),
      el("tbody", {}, an.map((a) => el("tr", {}, el("td", {}, dataHora(a[HubSite.t("t2043")])), el("td", {}, a.fornecedor), ...celulas(a)))))));
    else if (!tb[HubSite.t("t2031")]) caixa.append(el("p", { class: "h-nota" }, HubSite.t("t750") + inteiro(tb[HubSite.t("t2032")]) + " dias."));
    const sem = an.filter((a) => (a[HubSite.t("t2044")] || []).length);
    if (sem.length) caixa.append(el("details", { class: "h-detalhe" }, el("summary", {}, HubSite.t("t751")),
      el("ul", {}, sem.map((a) => el("li", {}, a.fornecedor + " " + dataCurta(a[HubSite.t("t2043")]) + ": " +
        a[HubSite.t("t2044")].map((x) => x.motivo + " (" + inteiro(x.linhas) + ")").join(" · "))))));
    if (ff.length) caixa.append(el("details", { class: "h-detalhe" }, el("summary", {}, plural(ff.length, HubSite.t("t752"), HubSite.t("t753"))),
      el("ul", {}, ff.map((f) => el("li", {}, f.fornecedor + " " + dataCurta(f[HubSite.t("t2043")]) + " · " + f.analise + ": " + f.motivo)))));
    return caixa;
  }
  function podeAprovarIndice() {
    return aprovadorListado() && TIPOS_INDICE.every((t) => (E.est[HubSite.t("t2045")] || []).includes(t));
  }
  function blocoCatalogoIndice(ix) {
    const prop = ix.propostos || [];
    const pode = podeAprovarIndice();
    const caixa = el("div", { class: HubSite.t("t707") }, el("h3", {}, HubSite.t("t754")),
      el("p", { class: "h-nota" }, inteiro(ix[HubSite.t("t2046")]) + HubSite.t("t755") +
        plural(ix.aprovados, "modelo aprovado", "modelos aprovados") + HubSite.t("t756") +
        (ix.recusados ? " · " + plural(ix.recusados, "recusado", "recusados") : "") +
        (prop.length ? " · " + plural(prop.length, HubSite.t("t757"), HubSite.t("t758")) : "") +
        HubSite.t("t759")));
    if (!prop.length) return caixa;
    const anda = pode ? andamento(TIPOS_INDICE, null) : null;
    if (anda) caixa.append(anda);
    if (pode) caixa.append(botaoTodosIndice(prop, ix[HubSite.t("t2047")]));
    const mercado = (p) => ausente(p[HubSite.t("t2048")]) ? "—" : inteiro(p[HubSite.t("t2048")]) + "º" + (p[HubSite.t("t2049")] ? " (" + p[HubSite.t("t2049")] + ")" : "");
    caixa.append(el("p", { class: "h-nota" }, HubSite.t("t760") +
      (ix[HubSite.t("t2047")] ? "; proposta de " + dataCurta(ix[HubSite.t("t2047")]) : "") + "."),
      el("div", { class: "h-rolagem" }, el("table", { class: "h-tabela" },
        el("thead", {}, el("tr", {}, ["#", "Modelo", "Capacidades", HubSite.t("t761"), HubSite.t("t762"), "Mercado"].map((t, i) => el("th", i >= 3 ? { class: "h-num" } : {}, t)))),
        el("tbody", {}, prop.map((p) => el("tr", {}, el("td", {}, inteiro(p.ordem)), el("td", {}, p.modelo || "—"),
          el("td", {}, (p.capacidades || []).join(", ") || "—"), el("td", { class: "h-num" }, inteiro(p[HubSite.t("t1844")])),
          el("td", { class: "h-num" }, inteiro(p[HubSite.t("t1845")])), el("td", { class: "h-num" }, mercado(p))))))));
    if (pode) {
      caixa.append(el("details", { class: "h-detalhe", open: E.indiceAberto === true,
        ontoggle: (ev) => { E.indiceAberto = ev.target.open; } }, el("summary", {}, HubSite.t("t763")),
        prop.map((p) => el("article", { class: "h-cartao" }, el("div", { class: HubSite.t("t764") },
          el("h3", {}, inteiro(p.ordem) + ". " + (p.modelo || "—") + " · " + ((p.capacidades || []).join(", ") || "—"))),
          botoesIndice(p, ix[HubSite.t("t2047")])))));
    }
    return caixa;
  }
  function botaoTodosIndice(itens, lote) {
    const k = chaveTop40(HubSite.t("t82"), "todos");
    const motivo = itens.map((p) => parOcupado(p.id)).find(Boolean) || null;
    const aviso = E.avisos[k];
    let linha;
    if (E.confirmando === k) {
      linha = el("div", { class: HubSite.t("t707") },
        el("p", { class: HubSite.t("t765") }, "Aprovar " + plural(itens.length, "modelo", "modelos") + HubSite.t("t766")),
        el("ul", { class: HubSite.t("t767") }, itens.map((p) => el("li", {}, (p.modelo || "—") + " · " + ((p.capacidades || []).join(", ") || "—")))),
        el("p", { class: "h-nota" }, HubSite.t("t768") + aMaquina() + HubSite.t("t769") + prazoDoPc()),
        el("span", { class: "h-confirma" },
          el("button", { type: "button", class: HubSite.t("t770"), "data-foco": "confirmar:" + k, onclick: () => pedirIndice(HubSite.t("t82"), itens, "todos", lote) }, "Confirmar"),
          el("button", { type: "button", class: "h-botao", onclick: () => cancelarConfirmacao(k) }, "Cancelar")));
    } else {
      linha = el("div", { class: HubSite.t("t771") }, el("button", { type: "button", class: HubSite.t("t770"),
        disabled: !!E.enviando[k] || !!motivo,
        "data-foco": "pedir:" + k, onclick: () => pedirConfirmacao(k) }, E.enviando[k] ? "Enviando…" : "Aprovar todos"));
    }
    return el("div", { class: "h-pedidos" }, linha, E.confirmando === k ? null : motivosDeBloqueio([motivo]),
      aviso ? el("p", { class: HubSite.t("t721") }, aviso) : null);
  }
  function botoesIndice(p, lote) {
    const avisos = TIPOS_INDICE.map((tp) => E.avisos[chaveTop40(tp, p.id)]).filter(Boolean);
    const confirma = TIPOS_INDICE.find((tp) => E.confirmando === chaveTop40(tp, p.id));
    const campo = el("input", { type: "text", maxlength: ZZ4, value: E.motivosTop40[p.id] || "",
      placeholder: HubSite.t("t772"), "aria-label": HubSite.t("t773"), style: ESTILO_CAMPO,
      [HubSite.t("t150")]: p.id, oninput: (ev) => { E.motivosTop40[p.id] = ev.target.value; } });
    let linha;
    if (confirma) {
      const aprova = confirma === HubSite.t("t82");
      linha = el("div", { class: HubSite.t("t707") },
        el("p", { class: HubSite.t("t765") }, (aprova ? "Aprovar " : "Recusar ") + (p.modelo || "—") + HubSite.t("t766")),
        el("p", { class: "h-nota" }, (aprova ? HubSite.t("t774") : HubSite.t("t775")) +
          " quando " + aMaquina() + HubSite.t("t776") + prazoDoPc()),
        el("span", { class: "h-confirma" },
          el("button", { type: "button", class: HubSite.t("t770"), "data-foco": "confirmar:" + chaveTop40(confirma, p.id), onclick: () => pedirIndice(confirma, [p], p.id, lote) }, "Confirmar"),
          el("button", { type: "button", class: "h-botao", onclick: () => cancelarConfirmacao(chaveTop40(confirma, p.id)) }, "Cancelar")));
    } else {
      linha = el("div", { class: HubSite.t("t771") }, TIPOS_INDICE.map((tp) => {
        const k = chaveTop40(tp, p.id);
        const motivo = parOcupado(p.id);
        return el("button", { type: "button", class: "h-botao", disabled: !!E.enviando[k] || !!motivo,
          "data-foco": "pedir:" + k, onclick: () => pedirConfirmacao(k) }, E.enviando[k] ? "Enviando…" : ROTULO_BOTAO[tp]);
      }));
    }
    return el("div", { class: "h-pedidos" }, campo, linha, confirma ? null : motivosDeBloqueio([parOcupado(p.id)]),
      avisos.map((a) => el("p", { class: HubSite.t("t721") }, a)));
  }
  function podeDecidirAnuncio() {
    return aprovadorListado() && TIPOS_ANUNCIO.every((t) => (E.est[HubSite.t("t2045")] || []).includes(t));
  }
  function precosAnuncio(sig) {
    return String(sig || "").split("|").filter(Boolean).map((parte) => {
      const i = parte.indexOf("=");
      if (i < 0) return parte;
      const v = Number(parte.slice(i + 1));
      return parte.slice(0, i) + " " + (Number.isFinite(v) ? brlRedondo(v) : parte.slice(i + 1));
    }).join(" · ") || "—";
  }
  function alternativaAnuncio(txt) {
    const t = String(txt || "");
    const i = t.indexOf(": ");
    return !t ? "—" : i < 0 ? t : t.slice(0, i) + " · " + precosAnuncio(t.slice(i + 2));
  }
  function blocoAnunciosParados(ap) {
    const caixa = el("div", { class: HubSite.t("t707") }, el("h3", {}, "Anúncios parados"));
    if (ap.estado !== "ok") {
      if (ap.estado === "ilegivel") caixa.append(el("p", { class: HubSite.t("t721") }, HubSite.t("t777") +
        (ap.motivo || HubSite.t("t778")) + "."));
      else caixa.append(el("p", { class: "h-nota" }, HubSite.t("t779") + (ap.motivo || "não configurado") + ")."));
      return caixa;
    }
    const prop = ap.propostos || [];
    const auto = ap.automaticos || [];
    const pode = podeDecidirAnuncio();
    const quemDecidiu = typeof ap[HubSite.t("t2050")] === "number"
      ? " (" + inteiro(ap[HubSite.t("t2050")]) + " automaticamente, " + inteiro(ap[Object.keys(ap).find((k) => k.startsWith("desconsiderados_pelo_"))]) + HubSite.t("t780") : "";
    caixa.append(el("p", { class: "h-nota" }, plural(prop.length, "proposto", "propostos") + " · " +
      plural(ap.desconsiderados, "desconsiderado", "desconsiderados") + quemDecidiu + " · " + plural(ap.mantidos, "mantido", "mantidos") +
      HubSite.t("t781") +
      HubSite.t("t782") +
      HubSite.t("t783")));
    if (!prop.length && !auto.length) return caixa;
    const anda = pode ? andamento(TIPOS_ANUNCIO, null) : null;
    if (anda) caixa.append(anda);
    if (auto.length) caixa.append(blocoAnunciosAutomaticos(auto, pode));
    if (!prop.length) return caixa;
    if (pode) caixa.append(botaoTodosAnuncios(prop, ap.lote));
    caixa.append(el("div", { class: HubSite.t("t707") }, prop.map((p) => el("article", { class: "h-cartao" },
      el("div", { class: HubSite.t("t764") }, el("h3", {}, (p.sku || "—") +
        (p[HubSite.t("t2051")] && p[HubSite.t("t2051")] !== p.sku ? " (na base: " + p[HubSite.t("t2051")] + ")" : "") + " · " + (p.loja || "—"))),
      el("p", {}, precosAnuncio(p.precos)),
      el("p", { class: "h-nota" }, "parado desde " + dataCurta(p[HubSite.t("t2052")]).slice(0, 5) + " · " +
        (typeof p.coletas === "number" ? plural(p.coletas, "coleta", "coletas") : (p.coletas || "—") + " coletas")),
      el("p", { class: "h-nota" }, "Alternativa: " + alternativaAnuncio(p.alternativa)),
      p.automatico ? el("p", { class: "h-nota" }, (p.automatico.passa
        ? "Sem decisão" + (p.automatico.quando ? " até " + dataCurta(p.automatico.quando).slice(0, 5) : "") + HubSite.t("t784")
        : HubSite.t("t785")) + (p.automatico.motivo || HubSite.t("t778")) + ".") : null,
      pode ? botoesAnuncio(p, ap.lote) : null))));
    return caixa;
  }
  function blocoAnunciosAutomaticos(itens, pode) {
    return el("div", { class: HubSite.t("t707") }, el("h3", {}, "Desconsiderados automaticamente"),
      itens.map((p) => el("article", { class: "h-cartao" },
        el("div", { class: HubSite.t("t764") }, el("h3", {}, (p.sku || "—") + " · " + (p.loja || "—"))),
        el("p", {}, precosAnuncio(p.precos)),
        el("p", { class: "h-nota" }, HubSite.t("t786") + dataCurta(p[HubSite.t("t2053")]) +
          " · no lugar: " + alternativaAnuncio(p.alternativa)),
        pode ? botaoDesfazerAnuncio(p) : null)));
  }
  function botaoDesfazerAnuncio(p) {
    const lote = p[HubSite.t("t2053")];
    const k = chaveTop40("DESFAZER_ANUNCIO", p.id);
    const motivo = parOcupado(p.id);
    const aviso = E.avisos[k];
    let linha;
    if (E.confirmando === k) {
      linha = el("div", { class: HubSite.t("t707") },
        el("p", { class: HubSite.t("t765") }, HubSite.t("t787") + (p.sku || "—") + " · " + (p.loja || "—") + "?"),
        el("p", { class: "h-nota" }, HubSite.t("t788") + aMaquina() +
          HubSite.t("t776") + prazoDoPc()),
        el("span", { class: "h-confirma" },
          el("button", { type: "button", class: HubSite.t("t770"), "data-foco": "confirmar:" + k, onclick: () => pedirAnuncio("DESFAZER_ANUNCIO", [p], p.id, lote) }, "Confirmar"),
          el("button", { type: "button", class: "h-botao", onclick: () => cancelarConfirmacao(k) }, "Cancelar")));
    } else {
      linha = el("div", { class: HubSite.t("t771") }, el("button", { type: "button", class: "h-botao",
        disabled: !!E.enviando[k] || !!motivo, "data-foco": "pedir:" + k, onclick: () => pedirConfirmacao(k) },
        E.enviando[k] ? "Enviando…" : ROTULO_BOTAO.DESFAZER_ANUNCIO));
    }
    return el("div", { class: "h-pedidos" }, linha, E.confirmando === k ? null : motivosDeBloqueio([motivo]),
      aviso ? el("p", { class: HubSite.t("t721") }, aviso) : null);
  }
  function botaoTodosAnuncios(itens, lote) {
    const k = chaveTop40("DESCONSIDERAR_ANUNCIO", "todos");
    const motivo = itens.map((p) => parOcupado(p.id)).find(Boolean) || null;
    const aviso = E.avisos[k];
    let linha;
    if (E.confirmando === k) {
      linha = el("div", { class: HubSite.t("t707") },
        el("p", { class: HubSite.t("t765") }, "Desconsiderar " + plural(itens.length, "anúncio parado", "anúncios parados") + "?"),
        el("ul", { class: HubSite.t("t767") }, itens.map((p) => el("li", {}, (p.sku || "—") + " · " + (p.loja || "—")))),
        el("p", { class: "h-nota" }, HubSite.t("t789") + aMaquina() + HubSite.t("t776") + prazoDoPc()),
        el("span", { class: "h-confirma" },
          el("button", { type: "button", class: HubSite.t("t770"), "data-foco": "confirmar:" + k, onclick: () => pedirAnuncio("DESCONSIDERAR_ANUNCIO", itens, "todos", lote) }, "Confirmar"),
          el("button", { type: "button", class: "h-botao", onclick: () => cancelarConfirmacao(k) }, "Cancelar")));
    } else {
      linha = el("div", { class: HubSite.t("t771") }, el("button", { type: "button", class: HubSite.t("t770"),
        disabled: !!E.enviando[k] || !!motivo,
        "data-foco": "pedir:" + k, onclick: () => pedirConfirmacao(k) }, E.enviando[k] ? "Enviando…" : "Desconsiderar todos"));
    }
    return el("div", { class: "h-pedidos" }, linha, E.confirmando === k ? null : motivosDeBloqueio([motivo]),
      aviso ? el("p", { class: HubSite.t("t721") }, aviso) : null);
  }
  function botoesAnuncio(p, lote) {
    const avisos = TIPOS_DECIDIR_ANUNCIO.map((tp) => E.avisos[chaveTop40(tp, p.id)]).filter(Boolean);
    const confirma = TIPOS_DECIDIR_ANUNCIO.find((tp) => E.confirmando === chaveTop40(tp, p.id));
    const campo = el("input", { type: "text", maxlength: ZZ4, value: E.motivosTop40[p.id] || "",
      placeholder: HubSite.t("t790"), "aria-label": HubSite.t("t791"), style: ESTILO_CAMPO,
      [HubSite.t("t150")]: p.id, oninput: (ev) => { E.motivosTop40[p.id] = ev.target.value; } });
    let linha;
    if (confirma) {
      const tira = confirma === "DESCONSIDERAR_ANUNCIO";
      linha = el("div", { class: HubSite.t("t707") },
        el("p", { class: HubSite.t("t765") }, (tira ? "Desconsiderar " : "Manter ") + (p.sku || "—") + " · " + (p.loja || "—") + "?"),
        el("p", { class: "h-nota" }, (tira ? HubSite.t("t792")
          : HubSite.t("t793")) +
          " quando " + aMaquina() + HubSite.t("t776") + prazoDoPc()),
        el("span", { class: "h-confirma" },
          el("button", { type: "button", class: HubSite.t("t770"), "data-foco": "confirmar:" + chaveTop40(confirma, p.id), onclick: () => pedirAnuncio(confirma, [p], p.id, lote) }, "Confirmar"),
          el("button", { type: "button", class: "h-botao", onclick: () => cancelarConfirmacao(chaveTop40(confirma, p.id)) }, "Cancelar")));
    } else {
      linha = el("div", { class: HubSite.t("t771") }, TIPOS_DECIDIR_ANUNCIO.map((tp) => {
        const k = chaveTop40(tp, p.id);
        const motivo = parOcupado(p.id);
        return el("button", { type: "button", class: "h-botao", disabled: !!E.enviando[k] || !!motivo,
          "data-foco": "pedir:" + k, onclick: () => pedirConfirmacao(k) }, E.enviando[k] ? "Enviando…" : ROTULO_BOTAO[tp]);
      }));
    }
    return el("div", { class: "h-pedidos" }, campo, linha, confirma ? null : motivosDeBloqueio([parOcupado(p.id)]),
      avisos.map((a) => el("p", { class: HubSite.t("t721") }, a)));
  }
  function podeDecidirFora() {
    return aprovadorListado() && TIPOS_FORA.every((t) => (E.est[HubSite.t("t2045")] || []).includes(t));
  }
  const ROTULO_SITUACAO_FORA = { [HubSite.t("t2054")]: "pode voltar", continua: "continua parado", mantido: "mantido fora",
    [HubSite.t("t2055")]: "sem medida" };
  function semanasFora(l) { return ausente(l[HubSite.t("t2056")]) ? "sem venda" : decimal(l[HubSite.t("t2056")], 1) + " semanas"; }
  function blocoForaDaCompra(fc) {
    const caixa = el("div", { class: HubSite.t("t707") }, el("h2", {}, HubSite.t("t794")));
    if (fc.estado !== "ok") {
      if (fc.estado === "ilegivel") caixa.append(el("p", { class: HubSite.t("t721") }, HubSite.t("t795") +
        (fc.motivo || HubSite.t("t778")) + "."));
      else caixa.append(el("p", { class: "h-nota" }, HubSite.t("t796") + (fc.motivo || "não configurado") + ")."));
      return caixa;
    }
    const c = fc.contagem || {};
    const crit = fc[HubSite.t("t2004")] || {};
    const linhas = fc.linhas || [];
    caixa.append(el("p", { class: "h-nota" }, "Revisado em " + dataCurta(fc[HubSite.t("t2057")]) + " · " +
      plural(linhas.length, HubSite.t("t797"), HubSite.t("t798")) + " · " + plural(c.continua || 0, "continua parado", "continuam parados") +
      " · " + plural(c[HubSite.t("t2054")] || 0, "pode voltar", "podem voltar") + (c.mantido ? " · " + plural(c.mantido, "mantido", "mantidos") + " fora" : "") +
      HubSite.t("t799") +
      inteiro(crit[HubSite.t("t2058")] || HubSite.t("t1833")) + HubSite.t("t800") + inteiro(crit[HubSite.t("t2059")] || HubSite.t("t1827")) +
      HubSite.t("t801") + inteiro(crit[HubSite.t("t2060")] || HubSite.t("t1819")) + " dias."));
    if (!ausente(fc[HubSite.t("t451")]) && fc[HubSite.t("t451")] > HubSite.t("t1816")) caixa.append(el("p", { class: HubSite.t("t428") },
      HubSite.t("t802") + plural(fc[HubSite.t("t451")], "dia", "dias") + HubSite.t("t803")));
    if (fc[HubSite.t("t2061")]) caixa.append(el("p", { class: HubSite.t("t428") }, HubSite.t("t804") +
      fc[HubSite.t("t2061")] + "."));
    const pode = podeDecidirFora();
    const anda = pode ? andamento(TIPOS_FORA, null) : null;
    if (anda) caixa.append(anda);
    const cand = fc.candidatos || [];
    if (cand.length) caixa.append(el("div", { class: HubSite.t("t707") }, cand.map((l) => el("article", { class: "h-cartao" },
      el("div", { class: HubSite.t("t764") }, el("h3", {}, l.marca + " " + l.modelo + HubSite.t("t805"))),
      el("p", {}, semanasFora(l) + " em casa · " + decimal(l[HubSite.t("t2062")], 1) + HubSite.t("t806") +
        inteiro(l.pronto) + " prontos e " + inteiro(l.fila) + " na operação"),
      el("p", { class: "h-nota" }, HubSite.t("t807") + dataCurta(l[HubSite.t("t2063")]) + (l[HubSite.t("t2064")] ? " (" + l[HubSite.t("t2064")] + ")" : "")),
      pode ? botoesFora(l, fc[HubSite.t("t2065")]) : null))));
    const voltaram = fc.voltaram || [];
    if (voltaram.length) caixa.append(el("p", { class: "h-nota" }, HubSite.t("t808") +
      voltaram.map((v) => v.marca + " " + v.modelo + " (" + dataCurta(v[HubSite.t("t2053")]) + ")").join(", ") + "."));
    if (linhas.length) caixa.append(el("details", {}, el("summary", {}, "Ver os " + inteiro(linhas.length) + HubSite.t("t809")),
      el("div", { class: "h-rolagem" }, el("table", { class: "h-tabela" },
        el("thead", {}, el("tr", {}, ["Modelo", "Em casa", "Venda/semana", "Semanas", "Situação"].map((t) => el("th", {}, t)))),
        el("tbody", {}, linhas.map((l) => el("tr", {}, el("td", {}, l.marca + " " + l.modelo), el("td", {}, inteiro(l[HubSite.t("t2066")])),
          el("td", {}, decimal(l[HubSite.t("t2062")], 1)), el("td", {}, semanasFora(l)),
          el("td", {}, (ROTULO_SITUACAO_FORA[l.situacao] || l.situacao) + (l[HubSite.t("t2067")] ? " até " + dataCurta(l[HubSite.t("t2067")]) : "")))))))));
    return caixa;
  }
  function botoesFora(l, idRev) {
    const avisos = TIPOS_FORA.map((tp) => E.avisos[chaveTop40(tp, l.id)]).filter(Boolean);
    const confirma = TIPOS_FORA.find((tp) => E.confirmando === chaveTop40(tp, l.id));
    const campo = el("input", { type: "text", maxlength: ZZ4, value: E.motivosTop40[l.id] || "",
      placeholder: HubSite.t("t810"), "aria-label": HubSite.t("t811"), style: ESTILO_CAMPO,
      [HubSite.t("t150")]: l.id, oninput: (ev) => { E.motivosTop40[l.id] = ev.target.value; } });
    let linha;
    if (confirma) {
      const volta = confirma === HubSite.t("t84");
      const dias = ((E.est[HubSite.t("t2068")] || {})[HubSite.t("t2004")] || {})[HubSite.t("t2060")] || HubSite.t("t1819");
      linha = el("div", { class: HubSite.t("t707") },
        el("p", { class: HubSite.t("t765") }, (volta ? "Voltar " + l.marca + " " + l.modelo + " à compra?" : "Manter " + l.marca + " " + l.modelo + HubSite.t("t812"))),
        el("p", { class: "h-nota" }, (volta ? HubSite.t("t813")
          : HubSite.t("t814") + inteiro(dias) + " dias") +
          " quando " + aMaquina() + HubSite.t("t776") + prazoDoPc()),
        el("span", { class: "h-confirma" },
          el("button", { type: "button", class: HubSite.t("t770"), "data-foco": "confirmar:" + chaveTop40(confirma, l.id), onclick: () => pedirFora(confirma, [l], l.id, idRev) }, "Confirmar"),
          el("button", { type: "button", class: "h-botao", onclick: () => cancelarConfirmacao(chaveTop40(confirma, l.id)) }, "Cancelar")));
    } else {
      linha = el("div", { class: HubSite.t("t771") }, TIPOS_FORA.map((tp) => {
        const k = chaveTop40(tp, l.id);
        const motivo = parOcupado(l.id);
        return el("button", { type: "button", class: tp === HubSite.t("t84") ? HubSite.t("t770") : "h-botao", disabled: !!E.enviando[k] || !!motivo,
          "data-foco": "pedir:" + k, onclick: () => pedirConfirmacao(k) }, E.enviando[k] ? "Enviando…" : ROTULO_BOTAO[tp]);
      }));
    }
    return el("div", { class: "h-pedidos" }, campo, linha, confirma ? null : motivosDeBloqueio([parOcupado(l.id)]),
      avisos.map((a) => el("p", { class: HubSite.t("t721") }, a)));
  }
  async function pedirFora(tipo, itens, chave, idRev) {
    if (!podeDecidirFora()) return;
    const k = chaveTop40(tipo, chave);
    E.confirmando = null;
    const manter = tipo === HubSite.t("t85");
    const motivo = manter ? String(E.motivosTop40[chave] || "").trim() : null;
    if (manter && motivo.length < ZZ3) {
      E.avisos[k] = HubSite.t("t815") + inteiro(ZZ3) + " letras).";
      desenharConteudo();
      return;
    }
    const bloqueio = !idRev ? HubSite.t("t816")
      : (itens.length ? itens.map((l) => parOcupado(l.id)).find(Boolean) : HubSite.t("t817"));
    if (bloqueio || E.enviando[k]) { E.avisos[k] = bloqueio || HubSite.t("t818"); desenharConteudo(); return; }
    E.enviando[k] = true;
    delete E.avisos[k];
    desenharConteudo();
    try {
      const u = window.claude && window.claude.use ? await window.claude.use("user") : null;
      const quem = u ? await u.id() : null;
      if (!quem) throw new Error(HubSite.t("t819"));
      const agora = new Date();
      const zz6 = { [HubSite.t("t2065")]: idRev, pares: itens.map((l) => l.id), motivo: manter ? motivo : null };
      const doc = { versao: VERSAO_PEDIDO, tipo: tipo, fornecedor: null, [HubSite.t("t2069")]: isoLocal(agora), [HubSite.t("t2070")]: quem, [HubSite.t("t187")]: zz6 };
      const nome = await gravarPedido(doc, agora);
      E.enviados.push({ id: nome.slice(0, -5), tipo: tipo, fornecedor: null, enviadoEm: isoLocal(agora),
        [HubSite.t("t2071")]: zz6.pares });
      if (manter) delete E.motivosTop40[chave];
      anunciar(HubSite.t("t820") + hora(isoLocal(agora)));
    } catch (e) {
      E.avisos[k] = HubSite.t("t821") + DriveInv.explicar(e);
      anunciar(E.avisos[k]);
    } finally {
      E.focar = "pedir:" + k;
      E.enviando[k] = false;
      render();
    }
  }
  async function pedirAnuncio(tipo, itens, chave, lote) {
    if (!podeDecidirAnuncio()) return;
    const k = chaveTop40(tipo, chave);
    E.confirmando = null;
    const manter = tipo === "MANTER_ANUNCIO";
    const motivo = manter ? String(E.motivosTop40[chave] || "").trim() : null;
    if (manter && motivo.length < ZZ3) {
      E.avisos[k] = HubSite.t("t822") + inteiro(ZZ3) + " letras).";
      desenharConteudo();
      return;
    }
    const bloqueio = !lote ? HubSite.t("t823")
      : (itens.length ? itens.map((p) => parOcupado(p.id)).find(Boolean) : HubSite.t("t817"));
    if (bloqueio || E.enviando[k]) { E.avisos[k] = bloqueio || HubSite.t("t818"); desenharConteudo(); return; }
    E.enviando[k] = true;
    delete E.avisos[k];
    desenharConteudo();
    try {
      const u = window.claude && window.claude.use ? await window.claude.use("user") : null;
      const quem = u ? await u.id() : null;
      if (!quem) throw new Error(HubSite.t("t819"));
      const agora = new Date();
      const zz6 = { [HubSite.t("t2065")]: lote, pares: itens.map((p) => p.id), motivo: manter ? motivo : null };
      const doc = { versao: VERSAO_PEDIDO, tipo: tipo, fornecedor: null, [HubSite.t("t2069")]: isoLocal(agora), [HubSite.t("t2070")]: quem, [HubSite.t("t187")]: zz6 };
      const nome = await gravarPedido(doc, agora);
      E.enviados.push({ id: nome.slice(0, -5), tipo: tipo, fornecedor: null, enviadoEm: isoLocal(agora),
        [HubSite.t("t2071")]: zz6.pares });
      if (manter) delete E.motivosTop40[chave];
      anunciar(HubSite.t("t820") + hora(isoLocal(agora)));
    } catch (e) {
      E.avisos[k] = HubSite.t("t821") + DriveInv.explicar(e);
      anunciar(E.avisos[k]);
    } finally {
      E.focar = "pedir:" + k;
      E.enviando[k] = false;
      render();
    }
  }
  async function pedirIndice(tipo, itens, chave, lote) {
    if (!podeAprovarIndice()) return;
    const k = chaveTop40(tipo, chave);
    E.confirmando = null;
    const recusa = tipo === HubSite.t("t83");
    const motivo = recusa ? String(E.motivosTop40[chave] || "").trim() : null;
    if (recusa && motivo.length < ZZ3) {
      E.avisos[k] = HubSite.t("t824") + inteiro(ZZ3) + " letras).";
      desenharConteudo();
      return;
    }
    const bloqueio = !lote ? HubSite.t("t823")
      : (itens.length ? itens.map((p) => parOcupado(p.id)).find(Boolean) : HubSite.t("t817"));
    if (bloqueio || E.enviando[k]) { E.avisos[k] = bloqueio || HubSite.t("t818"); desenharConteudo(); return; }
    E.enviando[k] = true;
    delete E.avisos[k];
    desenharConteudo();
    try {
      const u = window.claude && window.claude.use ? await window.claude.use("user") : null;
      const quem = u ? await u.id() : null;
      if (!quem) throw new Error(HubSite.t("t819"));
      const agora = new Date();
      const zz6 = { [HubSite.t("t2065")]: lote, pares: itens.map((p) => p.id), motivo: recusa ? motivo : null };
      const doc = { versao: VERSAO_PEDIDO, tipo: tipo, fornecedor: null, [HubSite.t("t2069")]: isoLocal(agora), [HubSite.t("t2070")]: quem, [HubSite.t("t187")]: zz6 };
      const nome = await gravarPedido(doc, agora);
      E.enviados.push({ id: nome.slice(0, -5), tipo: tipo, fornecedor: null, enviadoEm: isoLocal(agora),
        [HubSite.t("t2071")]: zz6.pares });
      if (recusa) delete E.motivosTop40[chave];
      anunciar(HubSite.t("t820") + hora(isoLocal(agora)));
    } catch (e) {
      E.avisos[k] = HubSite.t("t821") + DriveInv.explicar(e);
      anunciar(E.avisos[k]);
    } finally {
      E.focar = "pedir:" + k;
      E.enviando[k] = false;
      render();
    }
  }
  const curtoDaSemana = (rotulo) => String(rotulo || "").split(/\s+[·—–-]\s+/)[0];
  function kpisDoPlano(r, d, b) {
    const ps = (d && d[HubSite.t("t2072")]) || r[HubSite.t("t2072")] || {};
    const total = (d ? (d.tarefas || []).length : r[HubSite.t("t2073")] || 0) - (ps.adiado || 0);
    const atrasadas = ((d && d.atrasadas) || r.atrasadas || []).length;
    const metas = (b && b.metas) || [];
    const cumpridas = metas.filter((x) => x[HubSite.t("t1935")] === true).length;
    const jm = b && b[HubSite.t("t1941")];
    const so = d && d.medidas && d.medidas.sombra;
    const carregando = (x, lendo) => x ? null : lendo ? "…" : SEM_LEITURA;
    return el("div", { class: HubSite.t("t825") },
      cartaoNumero("Tarefas prontas", d || r.estado === "ok" ? inteiro(ps.pronto) + " de " + inteiro(total) : carregando(null, PRJ.carregando),
        [inteiro(ps.andamento) + " em andamento", inteiro(ps.pendente) + " pendentes" + (ps.bloqueado ? ", " + inteiro(ps.bloqueado) + " bloqueadas" : ""),
          ps.adiado ? plural(ps.adiado, HubSite.t("t826"), HubSite.t("t827")) : null].filter(Boolean).join(" · "),
        total && ps.pronto === total ? "verde" : null, "conferido"),
      cartaoNumero("Atrasadas", d || r.estado === "ok" ? inteiro(atrasadas) : carregando(null, PRJ.carregando),
        atrasadas ? HubSite.t("t828") : HubSite.t("t829"),
        atrasadas ? "sinal" : "verde", "relogio"),
      cartaoNumero(HubSite.t("t830"), metas.length ? inteiro(cumpridas) + " de " + inteiro(metas.length) : carregando(null, IND.carregando),
        [HubSite.t("t831"), jm ? "nas " + inteiro(jm.semanas) + HubSite.t("t832") + dataCurta(jm.ate) : null].filter(Boolean).join(" · "),
        metas.length ? (cumpridas === metas.length ? "verde" : "sinal") : null, HubSite.t("t187")),
      cartaoNumero("Rodando sozinho", so && !ausente(numero(so[HubSite.t("t2006")])) ? inteiro(so[HubSite.t("t2006")]) + " de " + inteiro(so[HubSite.t("t1936")])
        : carregando(null, PRJ.carregando),
        HubSite.t("t833") + (ausente(so && so[HubSite.t("t2029")]) ? "" : " antes das " + so[HubSite.t("t2029")] + "h") + HubSite.t("t834"),
        so ? (so.atingida ? "verde" : "sinal") : null, "tendencia"));
  }
  const ZZ27 = { cumpre: ["certo", "Cumpre"], [HubSite.t("t650")]: ["erro", "Não cumpre"], sombra: ["", "Sombra"], [HubSite.t("t649")]: ["", "Sem dado"] };
  function blocoAlinhamento(d, b) {
    const pg = progressoDoPlano(d);
    return el("section", { class: "h-bloco" }, el("h2", {}, HubSite.t("t835")),
      pg.length ? el("div", { class: "h-progresso" }, pg.map((s) => el("div", { class: HubSite.t("t836") },
        el("span", { class: HubSite.t("t837"), title: s.rotulo }, curtoDaSemana(s.rotulo)),
        el("span", { class: HubSite.t("t838"), role: "img", "aria-label": s.rotulo + ": " + inteiro(s.prontas) + " de " + plural(s.total, "tarefa pronta", "tarefas prontas") },
          el("i", { class: s.prontas === s.total ? "completo" : null, style: "width:" + centesimo(100 * s.prontas / s.total) + "%" })),
        el("span", { class: HubSite.t("t839") }, inteiro(s.prontas) + " de " + inteiro(s.total))))) : null,
      el("h3", {}, HubSite.t("t840")),
      el("div", { class: "h-rolagem" }, el("table", { class: HubSite.t("t841") },
        el("thead", {}, el("tr", {}, [HubSite.t("t842"), "Medido", HubSite.t("t843"), "Situação"].map((t, i) => el("th", i === 1 || i === 2 ? { class: "h-num" } : {}, t)))),
        el("tbody", {}, zz22(d, b).map((c) => {
          const sit = ZZ27[c.situacao] || ["", c.situacao];
          return el("tr", {}, el("td", {}, c.etapa + " · " + c[HubSite.t("t2004")]), el("td", { class: "h-num" }, c.medido),
            el("td", { class: "h-num" }, c[HubSite.t("t1936")]), el("td", {}, el("span", { class: "h-selo " + sit[0] }, sit[1])));
        })))),
      el("p", { class: "h-nota" }, HubSite.t("t844")));
  }
  function blocoPendencias(d) {
    const pd = pendenciasDoPlano(d);
    const item = (t) => el("li", { class: "h-pendencia" },
      el("div", { class: HubSite.t("t845") },
        el("span", { class: "h-selo " + (t.atrasada ? "erro" : CLASSE_TAREFA_PROJETO[t.status] || "") },
          t.atrasada ? "Atrasada" : ROTULO_TAREFA_PROJETO[t.status] || t.status),
        el("strong", {}, t.titulo)),
      el("p", { class: "h-nota" }, [t.etapa, "prazo " + dataCurta(t.prazo), t.dono].filter(Boolean).join(" · ")),
      t.motivo || t.evidencia ? el("p", { class: "h-nota" }, t.motivo || t.evidencia) : null);
    return el("section", { class: "h-bloco" }, el("h2", {}, HubSite.t("t846")),
      pd.agora.length ? el("ul", { class: "h-pendencias" }, pd.agora.map(item)) : el("p", { class: "h-nota" }, HubSite.t("t847")),
      pd.janeiro.length ? el("details", { class: "h-detalhe" },
        el("summary", {}, plural(pd.janeiro.length, HubSite.t("t848"), HubSite.t("t849"))),
        el("ul", { class: "h-pendencias" }, pd.janeiro.map(item))) : null);
  }
  const ZZ28 = { [HubSite.t("t1934")]: "Erro médio", [HubSite.t("t850")]: HubSite.t("t426"), [HubSite.t("t852")]: HubSite.t("t427"), [HubSite.t("t855")]: "Pior modelo" };
  function zz29(x) {
    const zz24 = x.medida === HubSite.t("t850") ? HubSite.t("t851") + pct(x[HubSite.t("t1936")]) + HubSite.t("t339") + pct(x[HubSite.t("t1936")])
      : x.medida === HubSite.t("t852") ? HubSite.t("t853") + pct(x[HubSite.t("t1936")]) + " ou mais" : HubSite.t("t854") + pct(x[HubSite.t("t1936")]);
    const sit = x[HubSite.t("t1935")] === true ? "cumpre" : x[HubSite.t("t1935")] === false ? "não cumpre" : "sem dado";
    const extra = x.medida !== HubSite.t("t855") ? null : x.modelo ? String(x.modelo).replace(/_/g, " ") + " · entre " +
      plural(x[HubSite.t("t1937")] || 0, "modelo", "modelos") + " com " + inteiro(x[HubSite.t("t1938")]) + HubSite.t("t856") : HubSite.t("t341");
    return cartaoNumero(ZZ28[x.medida] || x.medida, x.medida === HubSite.t("t850") ? pctSinal(x.valor) : pct(x.valor),
      [zz24, sit, extra].filter(Boolean).join(" · "), x[HubSite.t("t1935")] === true ? "verde" : x[HubSite.t("t1935")] === false ? "sinal" : null, HubSite.t("t187"));
  }
  function graficoErroSemanal(serie, zz24) {
    if (!serie || !serie.length) return null;
    const mt = numero(zz24);
    const zz21 = Math.max(mt || 0, ...serie.map((s) => s.erro));
    const pri = serie[0], ult = serie[serie.length - 1];
    const aria = HubSite.t("t857") + pct(pri.erro) + " em " + dataCurta(pri.semana) + " a " + pct(ult.erro) + " em " +
      dataCurta(ult.semana) + (mt === null ? "" : HubSite.t("t858") + pct(mt));
    const padrao = HubSite.t("t859") + dataCurta(ult.semana) + "): erro " + pct(ult.erro) + " em " + plural(ult.unidades, "un", "un") + ".";
    const leitura = el("p", { class: HubSite.t("t860"), "aria-live": "polite" }, padrao);
    const mostrar = (x, bt) => {
      leitura.textContent = "Semana de " + x.rotulo + ".";
      bt.parentElement.querySelectorAll("button").forEach((o) => o.setAttribute("aria-pressed", String(o === bt)));
    };
    return el("figure", { class: HubSite.t("t861"), "aria-label": aria },
      el("div", { class: HubSite.t("t862") },
        barrasErroSemanal(serie, mt).map((x) => el("button", { type: "button", class: "b-" + x.classe, style: "height:" + x.altura + "%",
          title: x.rotulo, "aria-label": x.rotulo, "aria-pressed": "false",
          onclick: (ev) => mostrar(x, ev.currentTarget), onmouseenter: (ev) => mostrar(x, ev.currentTarget), onfocus: (ev) => mostrar(x, ev.currentTarget) })),
        mt === null || zz21 <= 0 ? null : el("span", { class: HubSite.t("t863"), style: "bottom:" + centesimo(100 * mt / zz21) + "%" },
          el("span", {}, HubSite.t("t864") + pct(mt)))),
      el("figcaption", { class: HubSite.t("t865") }, el("span", {}, dataCurta(pri.semana)), el("span", {}, dataCurta(ult.semana))), leitura);
  }
  function zz30(b, p, d) {
    const sec = el("section", { class: "h-bloco" }, el("h2", {}, HubSite.t("t866")));
    if (IND.carregando && !b) sec.append(el("p", { class: "h-nota" }, HubSite.t("t867")));
    else if (IND.erroBacktest) sec.append(el("p", { class: HubSite.t("t428") }, IND.erroBacktest));
    else if (!b) sec.append(el("p", { class: "h-nota" }, HubSite.t("t358")));
    if (b) {
      const jm = b[HubSite.t("t1941")], sd = (jm && jm[HubSite.t("t1942")]) || null;
      if ((b.metas || []).length) sec.append(el("div", { class: HubSite.t("t825") }, b.metas.map(zz29)));
      if (jm) sec.append(el("p", { class: "h-nota" }, "Nas " + inteiro(jm.semanas) + HubSite.t("t345") + dataCurta(jm.desde) + " a " +
        dataCurta(jm.ate) + HubSite.t("t868") + plural((jm.geral || {}).unidades || 0, "un", "un") + "." +
        (sd && sd.unidades ? HubSite.t("t869") + pct(sd[HubSite.t("t1934")]) + HubSite.t("t349") + pctSinal(sd[HubSite.t("t850")]) +
          ", " + pct(sd[HubSite.t("t852")]) + HubSite.t("t350") : "")));
      const serie = serieErroSemanal(b);
      const graf = graficoErroSemanal(serie, b[HubSite.t("t1953")]);
      if (graf) {
        const ult = serie[serie.length - 1];
        sec.append(el("h3", {}, HubSite.t("t870")), graf,
          el("p", { class: "h-nota" }, HubSite.t("t871") + (ausente(numero(b[HubSite.t("t1953")])) ? "" : " de " + pct(b[HubSite.t("t1953")])) +
            HubSite.t("t872")));
      }
      const f = b[HubSite.t("t1939")] || {}, cs = causasDoErro(b);
      sec.append(el("h3", {}, HubSite.t("t873")),
        cs.length ? el("p", { class: "h-nota" }, plural((f.celulas || []).length, "célula", "células") + HubSite.t("t874") +
          plural(f.unidades || 0, "un", "un") + ", " + pct(f[HubSite.t("t1945")]) + HubSite.t("t353") + pct((f.resto || {})[HubSite.t("t1934")]) + ".")
          : el("p", { class: "h-nota" }, HubSite.t("t875")),
        cs.length ? el("div", { class: "h-chips" }, cs.map((c) => el("span", { class: "h-chip" }, plural(c.unidades, "un", "un") + " · " + c.rotulo))) : null);
    }
    const foto = p && (p.foto || {}).liquido;
    sec.append(el("h3", {}, HubSite.t("t444")),
      IND.erroPrecisao ? el("p", { class: HubSite.t("t428") }, IND.erroPrecisao)
        : el("p", { class: "h-nota" }, !p ? (IND.carregando ? "Carregando…" : HubSite.t("t876"))
          : !foto ? HubSite.t("t877")
            : HubSite.t("t878") + estatisticaPrecisao(foto) + " da referência."));
    const m = (d && d.medidas) || {}, am = m.amostra, sel = (E.est.indice || {}).selos, tipos = (m.alertas || {}).tipos || [];
    if (am || sel) sec.append(el("h3", {}, "Amostra"), el("p", { class: "h-nota" }, [
      am ? inteiro(am[HubSite.t("t2018")]) + " de " + plural(am.celulas, "célula", "células") + HubSite.t("t879") + inteiro(am[HubSite.t("t2017")]) + HubSite.t("t880") : null,
      sel ? HubSite.t("t881") + inteiro(sel.A) + " · B " + inteiro(sel.B) + " · C " + inteiro(sel.C) : null].filter(Boolean).join("; ") + "."));
    if (tipos.length) sec.append(el("h3", {}, "Alertas"),
      el("div", { class: "h-chips" }, tipos.map((t) => el("span", { class: "h-chip" }, t.rotulo + " · " + (ausente(numero(t.n)) ? "—" : inteiro(t.n))))));
    return sec;
  }
  const detalhesDaAba = new Map();
  function lembrarDetalhes(raiz) {
    const vistas = {};
    raiz.querySelectorAll("details").forEach((dt) => {
      const sm = dt.querySelector(":scope > summary");
      const base = dt.getAttribute("data-chave") || (sm ? sm.textContent.replace(/[\d.,]+/g, "#").trim() : "");
      if (!base) return;
      vistas[base] = (vistas[base] || 0) + 1;
      const chave = base + "|" + vistas[base];
      if (detalhesDaAba.has(chave)) dt.open = detalhesDaAba.get(chave);
      dt.addEventListener("toggle", () => detalhesDaAba.set(chave, dt.open));
    });
    return raiz;
  }
  function blocoDetalheIndice(d) {
    return el("details", { class: HubSite.t("t882"), "data-chave": "detalhe-indice" },
      el("summary", {}, HubSite.t("t883") + (d ? ", medidas, cronograma" : "") + (E.dono ? HubSite.t("t884") : "")),
      el("div", { class: "h-pilha" }, blocoBacktest(), blocoPrecisaoTabela(IND.precisao), blocoPromocao(), d ? blocoMedidas(d) : null,
        ...(d ? blocoCronograma(d) : []), E.dono ? blocoCelulasIndice() : null, E.dono ? blocoConsultaDefeito() : null));
  }
  function abaProjeto() {
    const r = E.est[HubSite.t("t1906")] || {};
    const chave = String(r[HubSite.t("t1856")] || "") + "|" + String(E.est[HubSite.t("t1856")] || "").slice(0, 10);
    if (PRJ.pedido !== chave && !PRJ.carregando) carregarProjeto(chave);
    const ri = E.est.indice || {};
    const chaveInd = (ri[HubSite.t("t1913")] || "") + "|" + String(E.est[HubSite.t("t1856")] || "").slice(0, 10) + (E.dono ? "|dono" : "") +
      "|" + ((E.est[HubSite.t("t1908")] || {}).dia || "");
    if (IND.pedido !== chaveInd && !IND.carregando) carregarIndice(chaveInd);
    const d = PRJ.dados, b = IND.backtest;
    const dias = ausente(r[HubSite.t("t2074")]) ? d && d[HubSite.t("t2074")] : r[HubSite.t("t2074")];
    const topo = el("section", { class: "h-bloco" }, el("h2", {}, HubSite.t("t885")),
      el("p", { class: "h-nota" }, HubSite.t("t886")),
      r[HubSite.t("t2075")] ? el("p", { class: HubSite.t("t721") }, HubSite.t("t887") + r[HubSite.t("t2075")] + HubSite.t("t888")) : null,
      r.estado === "ilegivel" ? el("p", { class: HubSite.t("t428") }, HubSite.t("t889") + (r.motivo || "sem motivo") + ".") : null,
      kpisDoPlano(r, d, b),
      el("div", { class: "h-entrega" },
        ausente(dias) ? null : el("p", { class: "h-nota" }, dias >= 0 ? plural(dias, "dia", "dias") + HubSite.t("t890") +
          (d && d.entrega ? " (" + dataCurta(d.entrega) + ")" : "") : HubSite.t("t891") + plural(-dias, "dia", "dias")),
        d && d.doc ? el("a", { class: "h-botao", href: d.doc, target: "_blank", rel: "noopener" }, HubSite.t("t892")) : null));
    const anuncios = E.est[HubSite.t("t1907")] ? el("section", { class: "h-bloco" }, blocoAnunciosParados(E.est[HubSite.t("t1907")])) : null;
    if (PRJ.carregando && !d) return lembrarDetalhes(el("div", { class: "h-pilha" }, topo, vazio(HubSite.t("t893")),
      zz30(b, IND.precisao, null), anuncios, blocoDetalheIndice(null)));
    if (!d) return lembrarDetalhes(el("div", { class: "h-pilha" }, topo, el("p", { class: HubSite.t("t428") }, PRJ.erro ||
      HubSite.t("t894") + (r.motivo ? " (" + r.motivo + ")" : "") + "."),
      zz30(b, IND.precisao, null), anuncios, blocoDetalheIndice(null)));
    return lembrarDetalhes(el("div", { class: "h-pilha" }, topo, blocoAlinhamento(d, b), blocoPendencias(d), zz30(b, IND.precisao, d), anuncios,
      blocoDetalheIndice(d)));
  }
  const ACOES_REPARO = [["consertar", "Consertar"], [HubSite.t("t895"), "Ajustar peças"], [HubSite.t("t896"), HubSite.t("t897")], [HubSite.t("t898"), "Sem referência"],
    [HubSite.t("t899"), "Sem reparo"]];
  const SELO_ETAPA = { pronto: ["certo", "Pronto"], pendente: ["marca", "Pendente"], erro: ["erro", "Com problema"],
    desconhecido: ["sinal", "Não verificado"] };
  const NIVEL_REPARO = { modelo: HubSite.t("t900"), marca: "pela marca", global: HubSite.t("t901"),
    [HubSite.t("t2076")]: HubSite.t("t902"), regua: HubSite.t("t903"), [HubSite.t("t2077")]: HubSite.t("t904"),
    [HubSite.t("t2078")]: HubSite.t("t905"), [HubSite.t("t2079")]: HubSite.t("t906") };
  function simNao(v, sim, nao) { return v === true ? sim : v === false ? nao : "não verificado"; }
  function abaReparo() {
    const r = E.est.reparo || {};
    const topo = el("section", { class: "h-bloco" }, el("h2", {}, HubSite.t("t907")),
      el("p", { class: "h-nota" }, HubSite.t("t908") +
        HubSite.t("t909") +
        (r[HubSite.t("t1856")] ? " Gerado em " + dataHora(r[HubSite.t("t1856")]) + "." : "")));
    if (r.estado === HubSite.t("t910")) return el("div", { class: "h-pilha" }, topo, vazio(HubSite.t("t911") + (r.motivo || "sem motivo") + ")."));
    if (r.estado === "ilegivel") return el("div", { class: "h-pilha" }, topo, el("p", { class: HubSite.t("t428") }, HubSite.t("t912") + (r.motivo || "sem motivo") + "."));
    if (r.estado !== "ok") return el("div", { class: "h-pilha" }, topo, vazio(HubSite.t("t913")));
    topo.append(frescorReparo(r));
    (r.alertas || []).forEach((a) => topo.append(el("p", { class: HubSite.t("t428") }, a + ".")));
    (r.motivos || []).forEach((m) => topo.append(el("p", { class: HubSite.t("t721") }, HubSite.t("t914") + m + ".")));
    return el("div", { class: "h-pilha" }, topo, blocoFilasReparo(r.filas, r.destravar), blocoImplantacaoReparo(r.implantacao || {}),
      blocoSaudeReparo(r.saude || {}), decisoesComJanelaReparo(r), blocoAcertoReparo(r.acerto || {}), blocoReguaReparo(r.regua || {}),
      blocoBaseReparo(r.base || {}));
  }
  const REPARO_HUB_PARADO_MIN = HubSite.t("t1830"), REPARO_SEM_AVALIACAO_MIN = HubSite.t("t1812");
  function minutosDesde(iso) { const t = Date.parse(iso); return Number.isFinite(t) ? Math.max(0, Math.round((Date.now() - t) / 60000)) : null; }
  function haQuantoReparo(min) {
    return min === null ? "" : min < 1 ? " (agora)" : min < 60 ? " (há " + plural(min, "minuto", "minutos") + ")"
      : min < 2880 ? " (há " + plural(Math.round(min / 60), "hora", "horas") + ")" : " (há " + plural(Math.round(min / 1440), "dia", "dias") + ")";
  }
  function frescorReparo(r) {
    const agora = new Date(), dia = agora.getDay(), hora = agora.getHours();
    const bancada = dia >= HubSite.t("t4") && dia <= HubSite.t("t5") && hora >= HubSite.t("t6") && hora < HubSite.t("t7");
    const idade = r[HubSite.t("t1856")] ? minutosDesde(r[HubSite.t("t1856")]) : null;
    const semAv = r[HubSite.t("t915")] ? minutosDesde(r[HubSite.t("t915")]) : null;
    const hubParado = idade === null || idade > REPARO_HUB_PARADO_MIN;
    const conhece = HubSite.t("t915") in r;
    const wmsQuieto = conhece && bancada && (semAv === null || semAv > REPARO_SEM_AVALIACAO_MIN);
    const selo = hubParado ? ["erro", "Desatualizado"] : wmsQuieto ? ["sinal", HubSite.t("t916")] : ["certo", "Em dia"];
    return el("p", { class: "h-nota" }, el("span", { class: "h-selo " + selo[0] }, selo[1]), " Resumo de " +
      (r[HubSite.t("t1856")] ? dataHora(r[HubSite.t("t1856")]) + haQuantoReparo(idade) : "horário desconhecido") +
      (hubParado ? HubSite.t("t917") : "") + (!conhece ? "" : HubSite.t("t918") +
      (r[HubSite.t("t915")] ? "em " + dataHora(r[HubSite.t("t915")]) + haQuantoReparo(semAv) : HubSite.t("t919"))) +
      (wmsQuieto && !hubParado ? HubSite.t("t920") : "") + ".");
  }
  const JANELAS_REPARO = [["hoje", "Hoje"], [HubSite.t("t921"), HubSite.t("t922")], [HubSite.t("t923"), HubSite.t("t924")]];
  function decisoesComJanelaReparo(r) {
    const curtas = r[HubSite.t("t2080")] || {};
    const dados = (k) => k === HubSite.t("t923") ? (r.decisoes || {}) : curtas[k];
    const opcoes = JANELAS_REPARO.filter(([k]) => dados(k));
    const caixa = el("div", {});
    const chips = el("div", { class: HubSite.t("t771"), role: "group", "aria-label": HubSite.t("t925") });
    const preencher = () => {
      if (!dados(E.janelaReparo || "")) E.janelaReparo = dados(HubSite.t("t921")) ? HubSite.t("t921") : HubSite.t("t923");
      chips.replaceChildren(...opcoes.map(([k, txt]) => el("button", { type: "button", class: "h-botao" + (E.janelaReparo === k ? " primario" : ""),
        "aria-pressed": E.janelaReparo === k ? "true" : "false", onclick: () => { E.janelaReparo = k; preencher(); } }, txt)));
      const sec = blocoDecisoesReparo(dados(E.janelaReparo));
      if (opcoes.length > 1) sec.insertBefore(chips, sec.children[1] || null);
      caixa.replaceChildren(sec);
    };
    preencher();
    return caixa;
  }
  const FILAS_REPARO = [
    [HubSite.t("t895"), "Ajustar peças", HubSite.t("t926"),
      ["OS", "Modelo", "Avaliada", "Peças orçadas", HubSite.t("t927"), "Precisa cair", "Quem resolve"],
      (i) => [brl(i[HubSite.t("t46")]), brl(i[HubSite.t("t568")]), i.cair === null || i.cair === undefined ? "—" : brl(i.cair)]],
    [HubSite.t("t898"), "Sem referência", HubSite.t("t928"),
      ["OS", "Modelo", "Avaliada", "Motivo", "Quem resolve"],
      (i) => [(i.motivo || "—") + (i.pendencias > HubSite.t("t1818") ? " (+" + inteiro(i.pendencias - HubSite.t("t1818")) + ")" : "")]],
    [HubSite.t("t896"), HubSite.t("t897"), HubSite.t("t929"),
      ["OS", "Modelo", "Avaliada", HubSite.t("t930"), "Quem resolve"], (i) => [brl(i[HubSite.t("t2081")])]]];
  function blocoFilasReparo(f, d) {
    if (!f) return null;
    const sec = el("section", { class: "h-bloco" }, el("h2", {}, HubSite.t("t931")),
      el("p", { class: "h-nota" }, "Últimos " + inteiro(f[HubSite.t("t2032")]) + " dias (desde " + dataCurta(f.desde) + HubSite.t("t932") +
        (f[HubSite.t("t2082")] ? ", fora " + plural(f[HubSite.t("t2082")], HubSite.t("t933"), HubSite.t("t934")) + " pelo CQE" : "") +
        HubSite.t("t935")),
      el("div", { class: "h-kpis" }, FILAS_REPARO.map(([k, t, leg], n) => cartaoNumero(t, inteiro((f[k] || {}).total || 0), leg, "",
        [HubSite.t("t187"), "conferido", "caixa"][n]))));
    FILAS_REPARO.forEach(([k, t, _leg, cols, extra]) => {
      const q = f[k] || {}, itens = q.itens || [];
      if (!q.total) return;
      sec.append(el("h3", {}, t + " · " + inteiro(q.total)));
      const notas = [itens.length < q.total - (q[HubSite.t("t2083")] || 0) ? "mostrando as " + inteiro(itens.length) + " mais recentes" : null,
        q[HubSite.t("t2083")] ? plural(q[HubSite.t("t2083")], HubSite.t("t936"), HubSite.t("t937")) : null].filter(Boolean);
      if (notas.length) sec.append(el("p", { class: "h-nota" }, notas.join(" · ") + "."));
      if (itens.length) sec.append(el("div", { class: "h-rolagem" }, el("table", { class: "h-tabela" },
        el("thead", {}, el("tr", {}, cols.map((c, i) => el("th", i >= 3 && i < cols.length - 1 && k !== HubSite.t("t898") ? { class: "h-num" } : {}, c)))),
        el("tbody", {}, itens.map((i) => el("tr", {}, el("td", {}, i.os), el("td", {}, i.modelo), el("td", {}, dataHora(i.em)),
          ...extra(i).map((v) => el("td", k === HubSite.t("t898") ? {} : { class: "h-num" }, v)), el("td", {}, i.quem)))))));
    });
    if (!FILAS_REPARO.some(([k]) => (f[k] || {}).total)) sec.append(el("p", { class: "h-nota" }, HubSite.t("t938") + inteiro(f[HubSite.t("t2032")]) + " dias."));
    const ds = (d || {}).itens || [];
    if (ds.length) sec.append(el("h3", {}, HubSite.t("t939")),
      el("p", { class: "h-nota" }, plural(d.travados, "aparelho travado", "aparelhos travados") + HubSite.t("t940") +
        HubSite.t("t941")),
      el("div", { class: "h-rolagem" }, el("table", { class: "h-tabela" },
        el("thead", {}, el("tr", {}, [HubSite.t("t846"), "Modelo", "Aparelhos", "Quem resolve"].map((t, i) => el("th", i === 2 ? { class: "h-num" } : {}, t)))),
        el("tbody", {}, ds.map((x) => el("tr", {}, el("td", {}, x.pendencia), el("td", {}, x.modelo), el("td", { class: "h-num" }, inteiro(x.n)),
          el("td", {}, x.quem)))))));
    return sec;
  }
  function blocoImplantacaoReparo(im) {
    const etapas = im.etapas || [];
    return el("section", { class: "h-bloco" }, el("h2", {}, "Implantação"),
      el("p", { class: "h-nota" }, inteiro(im.prontas) + " de " + plural(im.total, "etapa pronta", "etapas prontas") +
        HubSite.t("t942")),
      tabelaOuFrase(el("div", { class: "h-rolagem" }, el("table", { class: "h-tabela" },
        el("thead", {}, el("tr", {}, ["Etapa", "Situação", "Desde", HubSite.t("t943")].map((t) => el("th", {}, t)))),
        el("tbody", {}, etapas.map((e) => {
          const selo = SELO_ETAPA[e.status] || SELO_ETAPA.desconhecido;
          return el("tr", {}, el("td", {}, e.titulo), el("td", {}, el("span", { class: "h-selo " + selo[0] }, selo[1])),
            el("td", {}, e.em ? dataCurta(e.em) : "—"),
            el("td", {}, (e.automatica ? "automática" : "manual") + (e.evidencia ? " · " + e.evidencia : "")));
        })))), HubSite.t("t944")));
  }
  function blocoSaudeReparo(s) {
    const h = s[HubSite.t("t1846")] || {};
    const estado = !s.respondeu ? ["erro", HubSite.t("t945")] : s.ok ? ["certo", "No ar"] : ["sinal", "Com problema"];
    return el("section", { class: "h-bloco" }, el("h2", {}, HubSite.t("t946"), el("span", { class: "h-selo " + estado[0] }, estado[1])),
      el("p", { class: "h-nota" }, !s.respondeu ? "Não respondeu: " + (s.motivo || "sem motivo") + "." :
        [s[HubSite.t("t2084")] ? HubSite.t("t947") : null,
          HubSite.t("t948") + simNao(s[HubSite.t("t2085")], "carregada", "não carregada") +
            (s[HubSite.t("t2086")] ? " (base de " + dataHora(s[HubSite.t("t2086")]) + ")" : ""),
          s[HubSite.t("t2087")] ? HubSite.t("t949") : null,
          HubSite.t("t950") + simNao(s[HubSite.t("t2088")], "criada", HubSite.t("t951"))].filter(Boolean).join(" · ") + "."),
      el("p", { class: "h-nota" }, HubSite.t("t952") + (s[HubSite.t("t2089")] ? "em " + dataCurta(s[HubSite.t("t2089")]) +
        (ausente(s[HubSite.t("t2090")]) ? "" : s[HubSite.t("t2090")] === 0 ? " (hoje)" : " (há " + plural(s[HubSite.t("t2090")], "dia", "dias") + ")") : "sem data") +
        (s[HubSite.t("t2091")] ? HubSite.t("t953") : "") + "."),
      el("p", { class: "h-nota" }, HubSite.t("t954") + plural(h.chamadas, "chamada", "chamadas") + " · " +
        plural(h.avaliacoes, "avaliação", "avaliações") + " · " + plural(h.recusadas, "recusada", "recusadas") + HubSite.t("t955") +
        plural(h[HubSite.t("t2092")], "erro interno", "erros internos") + " · " + inteiro(h.indisponivel) + HubSite.t("t956") +
        (ausente(h[HubSite.t("t2093")]) ? "" : " · resposta em " + inteiro(h[HubSite.t("t2093")]) + HubSite.t("t957") + inteiro(h[HubSite.t("t2094")]) + " ms)") + "."));
  }
  function blocoDecisoesReparo(d) {
    const sec = el("section", { class: "h-bloco" }, el("h2", {}, "Decisões"));
    if (!d.avaliacoes) {
      sec.append(el("p", { class: "h-nota" }, (d[HubSite.t("t2032")] === 1 ? HubSite.t("t958") : HubSite.t("t959") + inteiro(d[HubSite.t("t2032")]) + " dias") +
        HubSite.t("t960")));
      return sec;
    }
    const pa = d[HubSite.t("t2095")] || {}, serie = d[HubSite.t("t2096")] || [];
    sec.append(el("p", { class: "h-nota" }, (d[HubSite.t("t2032")] === 1 ? "Hoje" : "Últimos " + inteiro(d[HubSite.t("t2032")]) + " dias (desde " + dataCurta(d.desde) + ")") + HubSite.t("t961") +
        HubSite.t("t962") + (d.reavaliacoes ? " (" + plural(d.chamadas, "chamada", "chamadas") + ", " +
        plural(d.reavaliacoes, "reavaliação", "reavaliações") + ")" : "") + "."),
      el("div", { class: "h-kpis" },
        cartaoNumero("Aparelhos avaliados", inteiro(d.avaliacoes), plural(d[HubSite.t("t2097")], HubSite.t("t963"), HubSite.t("t963")) + HubSite.t("t964"), "", "caixa",
          barras(serie.map((x) => ({ n: x.n, classe: "b-certo" })))),
        cartaoNumero("Consertar", pct(d.avaliacoes ? (pa.consertar || 0) / d.avaliacoes : null),
          ACOES_REPARO.map(([k, t]) => t + " " + inteiro(pa[k] || 0)).join(" · "), "", HubSite.t("t187")),
        cartaoNumero(HubSite.t("t965"), brlRedondo(d[HubSite.t("t2098")]),
          HubSite.t("t966") +
            (d[HubSite.t("t2099")] ? " · " + plural(d[HubSite.t("t2099")], HubSite.t("t967"), HubSite.t("t968")) : ""),
          "", "tendencia"),
        cartaoNumero("Incompletas", pct(d[HubSite.t("t2100")]), plural(d.incompletas, HubSite.t("t969"), HubSite.t("t970")),
          "", "conferido")));
    const niv = d[HubSite.t("t2101")] || {};
    sec.append(el("p", { class: "h-nota" }, HubSite.t("t971") + Object.keys(niv).sort((a, b) => niv[b] - niv[a])
      .map((k) => (NIVEL_REPARO[k] || k) + " em " + inteiro(niv[k])).join(" · ") + "."));
    const mods = d.modelos || [];
    if (mods.length) sec.append(el("h3", {}, HubSite.t("t972")), el("div", { class: "h-rolagem" }, el("table", { class: "h-tabela" },
      el("thead", {}, el("tr", {}, ["Modelo", "Avaliações", "Consertar", "Incompletas", HubSite.t("t973")].map((t, i) => el("th", i ? { class: "h-num" } : {}, t)))),
      el("tbody", {}, mods.map((m) => el("tr", {}, el("td", {}, m.modelo), el("td", { class: "h-num" }, inteiro(m.n)),
        el("td", { class: "h-num" }, inteiro(m.consertar)), el("td", { class: "h-num" }, inteiro(m.incompletas)),
        el("td", { class: "h-num" }, inteiro(m[HubSite.t("t2102")]))))))));
    const pend = d[HubSite.t("t2103")] || [];
    if (pend.length) sec.append(el("h3", {}, HubSite.t("t974")),
      el("div", { class: "h-chips" }, pend.map((p) => el("span", { class: "h-chip" }, p.pendencia + " · " + inteiro(p.n)))));
    return sec;
  }
  function blocoAcertoReparo(a) {
    const sec = el("section", { class: "h-bloco" }, el("h2", {}, HubSite.t("t975")),
      el("p", { class: "h-nota" }, HubSite.t("t976") +
        inteiro(a[HubSite.t("t2032")]) + " dias): " + plural(a[HubSite.t("t2104")], "conserto", "consertos") + " · " + inteiro(a.casados) + HubSite.t("t977") +
        inteiro(a[HubSite.t("t2105")]) + HubSite.t("t978") + (a[HubSite.t("t2106")] ? " · " + inteiro(a[HubSite.t("t2106")]) + HubSite.t("t979") : "") +
        (a[HubSite.t("t2107")] ? " · " + inteiro(a[HubSite.t("t2107")]) + HubSite.t("t980") : "") + "."));
    if (!a.casados) {
      sec.append(el("p", { class: "h-nota" }, HubSite.t("t981")));
      return sec;
    }
    if (a[HubSite.t("t2108")]) sec.append(el("p", { class: HubSite.t("t428") }, "Amostra pequena (" + inteiro(a.casados) + " de " + inteiro(a[HubSite.t("t1938")]) +
      HubSite.t("t982")));
    sec.append(el("p", { class: "h-nota" }, HubSite.t("t983") + pct(a[HubSite.t("t2109")]) + " (" + inteiro(a[HubSite.t("t2110")]) +
      " de " + inteiro(a.casados) + ")" + (a[HubSite.t("t2111")] ? HubSite.t("t984") + brlRedondo(a[HubSite.t("t2112")]) + HubSite.t("t985") + brlRedondo(a[HubSite.t("t2113")]) +
      " em " + plural(a[HubSite.t("t2111")], "caso", "casos") + HubSite.t("t986") : "") + "."),
      el("div", { class: "h-rolagem" }, el("table", { class: "h-tabela" },
        el("thead", {}, el("tr", {}, ["Grade", HubSite.t("t987"), "Realizada"].map((t, i) => el("th", i ? { class: "h-num" } : {}, t)))),
        el("tbody", {}, (a[HubSite.t("t1976")] || []).map((g) => el("tr", {}, el("td", {}, g.grade),
          el("td", { class: "h-num" }, pct(g[HubSite.t("t2114")])), el("td", { class: "h-num" }, pct(g.realizado))))))));
    return sec;
  }
  function blocoReguaReparo(g) {
    const sec = el("section", { class: "h-bloco" }, el("h2", {}, HubSite.t("t988")),
      el("p", { class: "h-nota" }, HubSite.t("t989") +
        inteiro(g[HubSite.t("t2032")]) + " dias, desde " + dataCurta(g.desde) + HubSite.t("t990") +
        plural(g[HubSite.t("t2115")], HubSite.t("t991"), HubSite.t("t992")) + " · " +
        inteiro(g[HubSite.t("t2116")]) + HubSite.t("t993") + inteiro(g.casados) + HubSite.t("t994") +
        (g[HubSite.t("t2117")] ? "medida em " + dataHora(g[HubSite.t("t2117")]) : HubSite.t("t995")) + "."));
    const mot = g[HubSite.t("t2118")] || [];
    if (mot.length) sec.append(el("h3", {}, HubSite.t("t996")),
      el("div", { class: "h-chips" }, mot.map((m) => el("span", { class: "h-chip" }, m.motivo + " · " + inteiro(m.n)))));
    if (!g.casados) {
      sec.append(el("p", { class: "h-nota" }, HubSite.t("t997")));
      return sec;
    }
    if (g[HubSite.t("t2108")]) sec.append(el("p", { class: HubSite.t("t428") }, "Amostra pequena (" + inteiro(g.casados) + " de " + inteiro(g[HubSite.t("t2119")]) +
      HubSite.t("t998") + inteiro(g[HubSite.t("t2119")]) + HubSite.t("t999")));
    const ordem = [HubSite.t("t266"), "MUITO BOM", "BOM", "OUTLET"];
    const mz = g.matriz || [], n = {};
    mz.forEach((x) => { n[x[HubSite.t("t2077")] + "|" + x.grade] = x.n; });
    sec.append(el("p", { class: "h-nota" }, HubSite.t("t1000") + pct(g[HubSite.t("t2120")]) +
      HubSite.t("t1001")),
      el("div", { class: "h-rolagem" }, el("table", { class: "h-tabela" },
        el("thead", {}, el("tr", {}, [HubSite.t("t1002")].concat(ordem).map((t, i) => el("th", i ? { class: "h-num" } : {}, t)))),
        el("tbody", {}, ordem.map((ge) => el("tr", {}, el("td", {}, ge),
          ordem.map((gc) => el("td", { class: "h-num" }, inteiro(n[ge + "|" + gc] || 0)))))))));
    return sec;
  }
  function blocoBaseReparo(b) {
    const h = b.historico || {}, m = b.matriz || {};
    return el("section", { class: "h-bloco" }, el("h2", {}, "Base"),
      el("p", { class: "h-nota" }, HubSite.t("t1003") + inteiro(h.linhas) + " linhas de " + plural(h.os, "OS", "OS") +
        (h[HubSite.t("t2121")] ? HubSite.t("t1004") + dataCurta(h[HubSite.t("t2121")]) : "") +
        (h[HubSite.t("t2122")] ? " · " + plural(h[HubSite.t("t2122")], HubSite.t("t1005"), HubSite.t("t1006")) : "") +
        " · " + (h[HubSite.t("t2123")] ? HubSite.t("t1007") + dataHora(h[HubSite.t("t2123")]) + " (" + plural(h[HubSite.t("t1847")], "envio", "envios") + HubSite.t("t1008")
          : HubSite.t("t1009")) +
        (ausente(b[HubSite.t("t2124")]) ? "" : " · " + (b[HubSite.t("t2124")] === 0 ? "chegou hoje" : HubSite.t("t1010") + plural(b[HubSite.t("t2124")], "dia", "dias")) +
          (ausente(b[HubSite.t("t2125")]) ? "" : HubSite.t("t1011") + plural(b[HubSite.t("t2125")], "dia", "dias") + ")")) + "."),
      el("p", { class: "h-nota" }, HubSite.t("t1012") + plural(m.modelos, "modelo", "modelos") + " na matriz, " +
        inteiro(m[HubSite.t("t2126")]) + HubSite.t("t1013") + (ausente(m[HubSite.t("t2119")]) ? "" : " (" + inteiro(m[HubSite.t("t2119")]) + HubSite.t("t1014")) + (ausente(m[HubSite.t("t2127")]) ? "" : " · " + plural(m[HubSite.t("t2127")], "OS medida", "OS medidas")) +
        (m[HubSite.t("t2128")] ? " · medida em " + dataCurta(m[HubSite.t("t2128")]) : "") + "."));
  }
  const ROTULO_DO_VALOR = { [HubSite.t("t2129")]: HubSite.t("t1015"), risco: "em jogo", parado: "parado" };
  const MAX_ACOES_POR_GRUPO = HubSite.t("t1813");
  function faixaAcoes(acoes, op) {
    const ilegivel = !!(acoes && acoes.estado === "ilegivel");
    const daOperacao = (op && op.estado === "ok" && Array.isArray(op.acoes) ? op.acoes : [])
      .map((a) => ({ texto: a.t + (a.n ? " · " + a.n : ""), titulo: a.t, [HubSite.t("t2130")]: a.v, [HubSite.t("t2131")]: ROTULO_DO_VALOR[a.k] || null, aba: "operacao",
        somavel: false }));
    const neg = (E.est && E.est.negociacao) || {};
    const daNegociacao = (neg.estado === "ok" && Array.isArray(neg.parados) ? neg.parados : [])
      .map((l) => ({ texto: nomeFornecedor(l.fornecedor) + ": " + l.parado + (l[HubSite.t("t2132")] ? " (lote de " + diaMes(l[HubSite.t("t2132")]) + ")" : ""),
        [HubSite.t("t2130")]: null, aba: "negociacao" }));
    const lista = (Array.isArray(acoes) ? acoes : []).concat(daOperacao, daNegociacao)
      .map((a, i) => ({ a: a, i: i }))
      .sort((x, y) => (ausente(y.a[HubSite.t("t2130")]) ? -1 : y.a[HubSite.t("t2130")]) - (ausente(x.a[HubSite.t("t2130")]) ? -1 : x.a[HubSite.t("t2130")]) || x.i - y.i)
      .map((x) => x.a);
    const aviso = ilegivel ? el("p", { class: HubSite.t("t1016") }, el("span", { class: HubSite.t("t482") }, "Não verificado"),
      HubSite.t("t1017")) : null;
    if (!ilegivel && !lista.length) return null;
    const rotuloAba = (id) => (ABAS.find((a) => a.id === id) || {}).rotulo || id;
    const totalOp = op && typeof op[HubSite.t("t2133")] === "number" ? op[HubSite.t("t2133")] : null;
    const contaDoGrupo = (g) => g.aba === "operacao" && totalOp !== null && totalOp > daOperacao.length
      ? daOperacao.length + " maiores de " + plural(totalOp, "alerta", "alertas")
      : plural(g.itens.length, "item", "itens");
    const grupos = [];
    for (const a of lista) {
      let g = grupos.find((x) => x.aba === a.aba);
      if (!g) grupos.push(g = { aba: a.aba, itens: [] });
      g.itens.push(a);
    }
    const linha = (a) => {
      const naoVerif = a.estado === HubSite.t("t1018");
      const ir = () => {
        irParaAba(a.aba);
        if (a.titulo && window.Operacao && typeof window.Operacao.irPara === "function") window.Operacao.irPara(a.titulo);
      };
      return el("li", { class: "h-acao" + (naoVerif ? " nao-verificado" : "") },
        ausente(a[HubSite.t("t2130")]) ? el("span", { class: HubSite.t("t1019") }) : el("span", { class: HubSite.t("t1019") }, brlRedondo(a[HubSite.t("t2130")]),
          a[HubSite.t("t2131")] ? el("small", {}, a[HubSite.t("t2131")]) : null),
        el("span", { class: HubSite.t("t1016") }, naoVerif ? el("span", { class: HubSite.t("t482") }, "Não verificado") : null,
          " " + (a.texto || "")),
        abaVisivel(a.aba) ? el("button", { class: HubSite.t("t1020"), type: "button", onclick: ir,
          "aria-label": "Ver em " + rotuloAba(a.aba) + ": " + (a.texto || "") }, "Ver →") : null);
    };
    return el("section", { class: HubSite.t("t1021"), "aria-label": "Pede ação" },
      el("h2", {}, "Pede ação"), aviso,
      grupos.map((g) => {
        const vistos = g.itens.slice(0, MAX_ACOES_POR_GRUPO), resto = g.itens.slice(MAX_ACOES_POR_GRUPO);
        return el("div", { class: HubSite.t("t1022") },
          el("h3", {}, rotuloAba(g.aba), el("span", { class: "h-fraco" }, " · " + contaDoGrupo(g)),
            subtotaisDoGrupo(g.itens)),
          el("ul", { class: HubSite.t("t1023") }, vistos.map(linha)),
          resto.length ? el("details", { class: HubSite.t("t1024") },
            el("summary", {}, "Mais " + plural(resto.length, "item", "itens") + " em " + rotuloAba(g.aba)),
            el("ul", { class: HubSite.t("t1023") }, resto.map(linha))) : null);
      }));
  }
  function subtotaisDoGrupo(itens) {
    const soma = new Map();
    for (const a of itens) {
      if (ausente(a[HubSite.t("t2130")]) || a.somavel === false) continue;
      const k = a[HubSite.t("t2131")] || "";
      soma.set(k, (soma.get(k) || 0) + a[HubSite.t("t2130")]);
    }
    if (!soma.size) return null;
    return el("span", { class: HubSite.t("t1025") },
      Array.from(soma, ([rotulo, v]) => brlRedondo(v) + (rotulo ? " " + rotulo : "")).join(" · "));
  }
  function cartaoOperacao(r) {
    if (!r || r.estado !== "ok") return abreOperacao(cartaoNumero(HubSite.t("t1026"), !r ? "…" : SEM_LEITURA,
      !r ? HubSite.t("t1027")
        : r.estado === HubSite.t("t1028") ? HubSite.t("t1029")
        : r.estado === HubSite.t("t128") ? HubSite.t("t1030")
        : r.estado === "erro" ? HubSite.t("t1031") + (r.motivo || "erro")
        : r.estado === "vazio" ? HubSite.t("t1032")
        : HubSite.t("t1033"),
      "sinal", "caixa"));
    const parados = ausente(r[HubSite.t("t1848")]) ? HubSite.t("t1034")
      : plural(r[HubSite.t("t1848")], "un parada", "un paradas") + HubSite.t("t1035");
    if (!ausente(r[HubSite.t("t1849")]) && Array.isArray(r[HubSite.t("t2134")])) {
      const faixas = r[HubSite.t("t2134")];
      return abreOperacao(cartaoNumero(HubSite.t("t166"), brlCompacto(r[HubSite.t("t1849")]),
        [HubSite.t("t1036")].concat(faixas.map((f) => f[HubSite.t("t649")] ? f.faixa + HubSite.t("t1037")
          : brlRedondo(f[HubSite.t("t46")]) + " há " + f.faixa + " (" + inteiro(f.un) + " un)"))
          .concat([HubSite.t("t1038") + brlRedondo(r[HubSite.t("t2135")])], r[HubSite.t("t2136")] ? ["base de " + r[HubSite.t("t2136")]] : []).join(" · "),
        "", "caixa", barras(faixas.map((f, i) => ({ n: f[HubSite.t("t46")], classe: i === faixas.length - 1 ? "b-erro" : "b-sinal" })))));
    }
    return abreOperacao(cartaoNumero(HubSite.t("t1026"), brlRedondo(r[HubSite.t("t2135")]),
      parados + (r[HubSite.t("t2136")] ? " · base de " + r[HubSite.t("t2136")] : ""), "", "caixa"));
  }
  function abreOperacao(cartao) {
    const abrir = () => irParaAba("operacao");
    cartao.classList.add("h-clicavel");
    cartao.append(el("button", { class: HubSite.t("t1039"), type: "button", onclick: abrir }, HubSite.t("t1040")));
    cartao.addEventListener("click", (ev) => { if (!ev.target.closest(HubSite.t("t1041"))) abrir(); });
    return cartao;
  }
  function abaOperacao() {
    if (!window.Operacao || typeof window.Operacao.montar !== "function") {
      return vazio(HubSite.t("t1042"));
    }
    if (!hostOperacao) {
      hostOperacao = el("div", { id: "hub-operacao" });
      const host = hostOperacao;
      Promise.resolve().then(() => {
        window.Operacao.montar(host, { [HubSite.t("t2137")]: () => { const t = document.querySelector(".h-topo"); return t ? t.offsetHeight : 0; } });
      });
    }
    return hostOperacao;
  }
  let cargaSala = null;
  function carregarSala() {
    if (window.Sala && typeof window.Sala.montar === "function") return Promise.resolve();
    if (!cargaSala) {
      cargaSala = new Promise((ok, falha) => {
        const s = document.createElement("script");
        s.src = "sala.js";
        s.onload = () => (window.Sala && typeof window.Sala.montar === "function" ? ok() : falha(new Error(HubSite.t("t1043"))));
        s.onerror = () => falha(new Error(HubSite.t("t1044")));
        document.head.append(s);
      }).catch((e) => { cargaSala = null; throw e; });
    }
    return cargaSala;
  }
  function abrirLogDoProcesso(id, como) {
    if (!(como && como.log)) return;
    const p = ((E.est && E.est.processos && E.est.processos.processos) || []).find((x) => x && x.id === id);
    if (!p || p[HubSite.t("t2138")] === false) return;
    const r = (p.ultimas || []).find((x) => x && x.estado !== "rodando");
    if (!r) return;
    E.filtroProcesso = "todas";
    E.logs[r.id] = Object.assign(E.logs[r.id] || {}, { aberto: true });
    if (!E.logs[r.id].estado || logPendente(E.logs[r.id])) carregarLog(r.id, PASTA_PROCESSOS);
  }
  function abaSala() {
    if (!hostSala) {
      hostSala = el("div", { id: "hub-sala" }, el("p", { class: "h-nota" }, HubSite.t("t1045")));
      const host = hostSala;
      carregarSala().then(() => {
        host.replaceChildren();
        window.Sala.atualizar(E.est);
        window.Sala.montar(host, { [HubSite.t("t2137")]: () => { const t = document.querySelector(".h-topo"); return t ? t.offsetHeight : 0; },
          abrirExecucoes: (id, como) => {
            E.processoAberto = id;
            abrirLogDoProcesso(id, como);
            irParaAba("execucoes");
            const no = document.querySelector(HubSite.t("t1046"));
            if (no) no.scrollIntoView({ block: "start" });
          },
          abrirAba: (aba) => irParaAba(aba),
          comandar: pedirComando,
          get podeComandar() { return !!E.dono && TIPOS_COMANDO.every(podePedir); },
          rodarLote: () => {
            irParaAba("lotes");
            const b = document.querySelector(HubSite.t("t1047"));
            if (b) b.focus();
          } });
      }, () => {
        if (hostSala === host) hostSala = null;
        host.replaceChildren(vazio(HubSite.t("t1048")));
      });
    }
    return hostSala;
  }
  function emAndamento() {
    const a = E.est.andamento;
    return Array.isArray(a) ? a.filter((x) => x.estado === "ok") : [];
  }
  function textoAndamento(a) {
    const pend = a.pendencias || [];
    return "desde " + dataHora(a.desde) +
      (a[HubSite.t("t2139")] && a.fase !== "pausada" ? " · pausada às " + hora(a[HubSite.t("t2139")]) : "") +
      (pend.length ? " · " + plural(pend.length, "pendência", "pendências") + ": " + pend.join("; ") : "");
  }
  function blocoAgora() {
    const lista = emAndamento();
    if (!lista.length) return null;
    return el("section", { class: "h-bloco" }, el("h2", {}, "Agora"),
      el("ol", { class: "h-tempo" }, lista.map((a) => el("li", { class: HubSite.t("t1049") },
        el("span", { class: "h-selo " + (CLASSE_FASE[a.fase] || "") }, ROTULO_FASE[a.fase] || a.fase),
        el("span", { class: HubSite.t("t1050") }, (a.fornecedor || "?") +
          ((a.pendencias || []).length ? " · " + a.pendencias.join("; ") : "")),
        el("span", { class: HubSite.t("t1051") }, "desde " + dataHora(a.desde))))));
  }
  function blocoSistema() {
    const s = E.est.sistema || {};
    if (s.estado === "ok" && s.aprovada) return null;
    const sec = el("section", { class: "h-bloco" }, el("h2", {}, HubSite.t("t253")));
    const depois = HubSite.t("t1052") +
      HubSite.t("t1053");
    if (s.estado !== "ok") {
      sec.append(el("p", { class: "h-msg " + (s.estado === HubSite.t("t132") ? "sinal" : "erro") },
        (s.estado === HubSite.t("t132") ? HubSite.t("t1054") : HubSite.t("t1055")) + depois));
      if (s.motivo) sec.append(el("details", { class: "h-detalhe" }, el("summary", {}, "Detalhe técnico"), el("p", { class: "h-nota" }, s.motivo)));
      return sec;
    }
    const falhos = s[HubSite.t("t1876")] || [];
    sec.append(el("p", { class: "h-msg " + (s.codigo !== 0 ? "erro" : "sinal") },
      (s.codigo !== 0 ? HubSite.t("t1056") + dataHora(s.quando) + " achou falha" : HubSite.t("t1057") + dataHora(s.quando)) +
      (ausente(s.verificacoes) ? "" : " (" + inteiro(s.verificacoes) + " verificações)") +
      (s.vencida ? "; passou de " + s[HubSite.t("t2140")] + HubSite.t("t1058") : "") + "." + depois));
    if (falhos.length) sec.append(el("details", { class: "h-detalhe" }, el("summary", {}, plural(falhos.length, HubSite.t("t136"), HubSite.t("t137"))),
      el("ul", { class: "h-ressalvas" }, falhos.map((r) => el("li", {}, r)))));
    return sec;
  }
  const ROTULO_DEGRAU = { normal: "normal", economia: HubSite.t("t1059"), [HubSite.t("t2141")]: HubSite.t("t1060"),
    parado: HubSite.t("t1061") };
  function dolar(v) {
    const n = numero(v);
    return n === null ? "—" : "US$ " + n.toLocaleString("pt-BR", { [HubSite.t("t1872")]: 2, [HubSite.t("t1873")]: 2 });
  }
  function blocoColetasEIa() {
    const v = E.est[HubSite.t("t1877")] || {};
    const c = v.coletas || {}, g = v[HubSite.t("t1905")] || {};
    const sec = el("section", { class: "h-bloco" }, el("h2", {}, HubSite.t("t1062")));
    if (c.estado === "ok" && !(c.avisos || []).length) {
      sec.append(el("p", { class: "h-msg" }, HubSite.t("t1063") + diaMes(c[HubSite.t("t2142")]) + "."));
    } else if (c.estado === "ok" || c.estado === HubSite.t("t204")) {
      (c.avisos || []).forEach((t) => sec.append(el("p", { class: HubSite.t("t428") }, "Coletas: " + t + ".")));
    } else {
      sec.append(el("p", { class: HubSite.t("t428") }, HubSite.t("t1064") + (c.motivo || HubSite.t("t1065")) + "."));
    }
    if (g.estado === "ok") {
      const sessoes = plural(g.sessoes || 0, "sessão", "sessões") + (g[HubSite.t("t2143")] ? " (" + inteiro(g[HubSite.t("t2143")]) + HubSite.t("t1066") : "");
      sec.append(el("p", { class: "h-msg" + (g.degrau && g.degrau !== "normal" ? " sinal" : "") },
        HubSite.t("t1067") + dolar(g[HubSite.t("t2144")]) + " de " + dolar(g[HubSite.t("t2145")]) + " (" + pct(g.fracao) + ") · degrau " +
        (ROTULO_DEGRAU[g.degrau] || g.degrau) + " · " + sessoes + (g.aplica ? "" : HubSite.t("t1068"))));
    } else {
      sec.append(el("p", { class: HubSite.t("t428") }, HubSite.t("t1069") + (g.motivo || HubSite.t("t1065")) +
        HubSite.t("t1070")));
    }
    return sec;
  }
  function linhaDoTempo() {
    const ex = (E.est.execucoes || []).slice(0, 10);
    const sec = el("section", { class: "h-bloco" }, el("h2", {}, "Últimas execuções"));
    if (!ex.length) {
      sec.append(el("p", { class: "h-nota" }, HubSite.t("t1071")));
      return sec;
    }
    sec.append(el("ol", { class: "h-tempo" }, ex.map((e) => el("li", { class: HubSite.t("t1049") },
      el("span", { class: "h-selo " + (CLASSE_EXECUCAO[e.estado] || "") }, ROTULO_EXECUCAO[e.estado] || e.estado),
      el("span", { class: HubSite.t("t1050") }, rotuloTipo(e.tipo) + (e.fornecedor ? " · " + e.fornecedor : "")),
      el("span", { class: HubSite.t("t1051") }, dataHora(e.inicio || e[HubSite.t("t2069")]))))));
    return sec;
  }
  function abaLotes() {
    const l = E.est.lotes || {};
    if (l.estado === "ilegivel") return vazio(HubSite.t("t1072") + l.motivo);
    const fs = l.fornecedores || [];
    const comLote = fs.filter((f) => f.estado !== HubSite.t("t1073"))
      .sort((a, b) => String((b.ultimo || {}).quando || "").localeCompare(String((a.ultimo || {}).quando || "")));
    const primeiro = fs.filter((f) => f.estado === HubSite.t("t1073") && andamentoDe(f));
    const semLote = fs.filter((f) => f.estado === HubSite.t("t1073") && !andamentoDe(f)).map((f) => f.nome);
    const tiposDoLote = E.dono ? TIPOS_DO_FORNECEDOR.filter((t) => podePedir(t) && EXPLICA_PEDIDO[t]) : [];
    return el("div", { class: "h-pilha" },
      cartaoVigia(l.vigia || {}),
      blocoRetidas(l.retidas || []),
      blocoPastasNovas(l[HubSite.t("t1897")] || []),
      tiposDoLote.length && (comLote.length || primeiro.length) ? el("ul", { class: HubSite.t("t1074"), "aria-label": HubSite.t("t1075") },
        tiposDoLote.map((t) => el("li", {}, EXPLICA_PEDIDO[t]))) : null,
      primeiro.length ? el("div", { class: "h-grade" }, primeiro.map((f) => cartaoPrimeiroLote(f))) : null,
      comLote.length ? el("div", { class: "h-grade" }, comLote.map((f) => cartaoFornecedor(f)))
        : (primeiro.length ? null : vazio(HubSite.t("t1076"))),
      semLote.length ? el("div", { class: "h-chips" }, el("span", { class: "h-nota" }, HubSite.t("t1077")),
        ...semLote.map((n) => el("span", { class: "h-chip" }, n))) : null);
  }
  function cartaoVigia(v) {
    if (v.estado === HubSite.t("t1078")) return el("p", { class: HubSite.t("t428") }, HubSite.t("t1079"));
    if (v.estado === "ilegivel") return el("p", { class: HubSite.t("t721") }, HubSite.t("t1080") + v.motivo);
    const rodando = emAndamento().filter((a) => a.origem === "vigia");
    if (rodando.length) {
      return el("p", { class: "h-msg" }, HubSite.t("t1081") + dataHora(v[HubSite.t("t2146")]) + ": " +
        rodando.map((a) => a.fornecedor + " (" + (ROTULO_FASE[a.fase] || a.fase).toLowerCase() + ")").join(", "));
    }
    const d = data(v[HubSite.t("t2146")]);
    const ciclo = numero(E.est.pc && E.est.pc[HubSite.t("t2147")]);
    const parado = !d || !ciclo || Date.now() - d.getTime() > CICLOS_ATE_PC_SEM_RESPONDER * ciclo * 60000;
    if (!d) return el("p", { class: HubSite.t("t428") }, HubSite.t("t1082") +
      (v.mensagem ? " · " + v.mensagem : "") + ".");
    return el("p", { class: "h-msg" + (parado ? " sinal" : "") },
      (parado ? HubSite.t("t1083") + dataHora(v[HubSite.t("t2146")]) : HubSite.t("t1084") + dataHora(v[HubSite.t("t2146")])) +
      (v.mensagem ? " · " + v.mensagem : ""));
  }
  function blocoRetidas(retidas) {
    if (!retidas.length) return null;
    return el("section", { class: "h-bloco" },
      el("h2", {}, plural(retidas.length, "análise retida", "análises retidas") + HubSite.t("t1085")),
      el("ul", { class: "h-ressalvas" }, retidas.map((r) => el("li", {}, r.estado === "ilegivel"
        ? (r.fornecedor || "?") + ": " + r.motivo
        : r.fornecedor + " · desde " + dataHora(r.desde) + (r[HubSite.t("t2148")] ? " · IA: " + r[HubSite.t("t2148")] : "")))));
  }
  const ROTULO_PASTA_NOVA = {
    decidir: HubSite.t("t1086"), [HubSite.t("t1898")]: "Parser novo", aguardando: HubSite.t("t1087"),
    roteada: HubSite.t("t1088"), vazia: "Sem arquivo", ilegivel: "Ilegível",
  };
  const CLASSE_PASTA_NOVA = { decidir: "sinal", [HubSite.t("t1898")]: "sinal", aguardando: "", roteada: "certo", vazia: "", ilegivel: "erro" };
  const EXPLICA_PASTA_NOVA = {
    decidir: HubSite.t("t1089"),
    [HubSite.t("t1898")]: HubSite.t("t1090"),
    aguardando: HubSite.t("t1091"),
    roteada: HubSite.t("t1092"),
    vazia: HubSite.t("t1093"),
  };
  const ROTULO_ARQUIVO_NOVO = { decidir: "decidir", [HubSite.t("t1898")]: "parser novo", aguardando: "aguardando" };
  function blocoPastasNovas(novas) {
    if (!novas.length) return null;
    return el("section", { class: "h-bloco" },
      el("h2", {}, plural(novas.length, "pasta nova", "pastas novas") + " em Lotes/"),
      el("div", { class: "h-grade" }, novas.map((n) => cartaoPastaNova(n))));
  }
  function cartaoPastaNova(n) {
    const tom = CLASSE_PASTA_NOVA[n.situacao] || "";
    const u = n.ultimo;
    const c = el("article", { class: "h-cartao" + (tom ? " " + tom : "") },
      el("div", { class: HubSite.t("t764") },
        el("div", { class: HubSite.t("t1094") }, icone("caixa"),
          el("div", {}, el("h3", {}, "Lotes/" + n.nome),
            el("p", { class: "h-quando" }, n.dono ? "Roda como " + n.dono : HubSite.t("t1095")))),
        el("span", { class: "h-selo " + tom }, ROTULO_PASTA_NOVA[n.situacao] || n.situacao)));
    if (n.situacao === "ilegivel") {
      c.append(el("p", { class: HubSite.t("t721") }, n.motivo));
      return c;
    }
    if (EXPLICA_PASTA_NOVA[n.situacao]) c.append(el("p", { class: "h-msg" + (tom === "sinal" ? " sinal" : "") }, EXPLICA_PASTA_NOVA[n.situacao]));
    const arqs = n.arquivos || [];
    if (arqs.length) {
      c.append(el("ul", { class: "h-ressalvas" }, arqs.map((a) => el("li", {},
        a.arquivo + " · " + (ROTULO_ARQUIVO_NOVO[a.situacao] || a.situacao) + (a.detalhe ? " — " + a.detalhe : "")))));
    }
    const obs = n.observacoes || [];
    if (obs.length) c.append(el("p", { class: "h-nota" }, "Observação junto: " + obs.join(", ")));
    if (n.motivo) c.append(el("p", { class: HubSite.t("t721") }, n.motivo));
    if (u) {
      c.append(el("p", { class: "h-nota" }, "Última rodada " + dataHora(u.quando) + " · " + (ROTULO_VEREDITO[u.veredito] || u.veredito)));
      c.append(botaoAnalise({ nome: "Lotes/" + n.nome, ultimo: u }));
    }
    return c;
  }
  function andamentoDe(f) {
    return f.andamento && f.andamento.estado === "ok" ? f.andamento : null;
  }
  function msgAndamento(a, prefixo) {
    return el("p", { class: "h-msg" + (a.fase === "pausada" ? " sinal" : "") },
      el("span", { class: "h-selo " + (CLASSE_FASE[a.fase] || "") }, ROTULO_FASE[a.fase] || a.fase), " ",
      prefixo + textoAndamento(a));
  }
  function cartaoPrimeiroLote(f) {
    const a = andamentoDe(f);
    const pedidos = botoesDoFornecedor(f);
    return el("article", { class: "h-cartao" + (a.fase === "pausada" ? " sinal" : "") },
      el("div", { class: HubSite.t("t764") },
        el("div", { class: HubSite.t("t1094") }, icone("caixa"),
          el("div", {}, el("h3", {}, f.nome), el("p", { class: "h-quando" }, HubSite.t("t1096")))),
        el("span", { class: "h-selo " + (CLASSE_FASE[a.fase] || "") }, ROTULO_FASE[a.fase] || a.fase)),
      el("p", { class: "h-msg" + (a.fase === "pausada" ? " sinal" : "") }, "Lote " + textoAndamento(a) + "."),
      pedidos);
  }
  function cartaoFornecedor(f) {
    const u = f.ultimo || {};
    const corrigida = f.estado !== "ilegivel" && u.veredito === "REPROVADO" && !!u[HubSite.t("t2149")];
    const historico = f.estado !== "ilegivel" && !corrigida && !!u.historico;
    const selo = f.estado === "ilegivel"
      ? el("span", { class: HubSite.t("t1097") }, "Ilegível")
      : corrigida ? el("span", { class: "h-selo" }, "Causa corrigida")
      : historico ? el("span", { class: "h-selo" }, (ROTULO_VEREDITO[u.veredito] || u.veredito) + " · antiga")
      : el("span", { class: "h-selo " + (CLASSE_VEREDITO[u.veredito] || "") }, ROTULO_VEREDITO[u.veredito] || u.veredito);
    const tom = f.estado === "ilegivel" ? "erro" : corrigida || historico ? "" : u[HubSite.t("t2150")] === HubSite.t("t1098") && u.veredito === "OK" ? "erro"
      : u[HubSite.t("t2151")] === "pouca" && u.veredito === "OK" ? "sinal"
      : (CLASSE_VEREDITO[u.veredito] || "");
    const c = el("article", { class: "h-cartao" + (tom ? " " + tom : "") },
      el("div", { class: HubSite.t("t764") },
        el("div", { class: HubSite.t("t1094") }, icone("caixa"),
          el("div", {}, el("h3", {}, f.nome), f.estado === "ilegivel" ? null : el("p", { class: "h-quando" }, "Rodada de " + dataHora(u.quando)))),
        selo));
    if (f.retida) c.append(el("p", { class: HubSite.t("t428") }, HubSite.t("t1099")));
    if (andamentoDe(f)) c.append(msgAndamento(andamentoDe(f), "Lote novo "));
    const pedidos = botoesDoFornecedor(f);
    if (f.estado === "ilegivel") {
      c.append(el("p", { class: HubSite.t("t721") }, f.motivo));
      if (pedidos) c.append(pedidos);
      return c;
    }
    if (corrigida) c.append(el("p", { class: "h-msg" }, HubSite.t("t1100") + u[HubSite.t("t2149")] +
      HubSite.t("t1101")));
    else if (historico) c.append(el("p", { class: "h-msg" }, HubSite.t("t1102") +
      HubSite.t("t1103") + (u.resumo === HubSite.t("t1104") ? HubSite.t("t1105") : "")));
    else if (u.resumo === HubSite.t("t1104")) c.append(el("p", { class: "h-msg" }, HubSite.t("t1106") + (u.motivo || HubSite.t("t1107")) + "."));
    if (!corrigida && u.resumo !== HubSite.t("t1104")) c.append(numerosDoLote(u));
    if (u[HubSite.t("t2152")]) c.append(el("p", { class: "h-nota" }, HubSite.t("t1108") + u[HubSite.t("t2152")] + "."));
    if (u[HubSite.t("t2153")] && u[HubSite.t("t2153")] !== u.pasta) c.append(el("p", { class: "h-nota" }, HubSite.t("t1109") + u[HubSite.t("t2153")] + ")."));
    else if (u[HubSite.t("t2154")] && !u[HubSite.t("t2155")]) c.append(el("p", { class: "h-nota" }, HubSite.t("t1110") + u[HubSite.t("t2154")] + HubSite.t("t1111")));
    const ress = u.ressalvas || [];
    if (ress.length) c.append(el("details", { class: "h-detalhe", open: u.veredito === "REPROVADO" && !corrigida && !historico },
      el("summary", {}, u.veredito === "REPROVADO" ? HubSite.t("t1112") : plural(ress.length, "ressalva", "ressalvas")),
      el("ul", { class: "h-ressalvas" }, ress.map((r) => el("li", {}, r)))));
    if (u[HubSite.t("t2155")]) c.append(el("details", { class: "h-detalhe" }, el("summary", {}, HubSite.t("t1113")),
      el("p", { class: "h-nota" }, u[HubSite.t("t2155")])));
    c.append(botaoAnalise(f), el("p", { class: HubSite.t("t1114") }, HubSite.t("t1115") + u.pasta));
    if (pedidos) c.append(pedidos);
    return c;
  }
  const ZZ31 = { [HubSite.t("t1098")]: HubSite.t("t1116"), apertada: HubSite.t("t1117"), boa: HubSite.t("t1118"),
                                 [HubSite.t("t1018")]: "não verificado" };
  const ZZ32 = { [HubSite.t("t1098")]: "erro", apertada: "sinal", boa: "certo", [HubSite.t("t1018")]: "" };
  const ZZ33 = { pouca: HubSite.t("t1119"), suficiente: HubSite.t("t1120"), [HubSite.t("t1018")]: "não verificado" };
  const ZZ34 = { pouca: "sinal", suficiente: "certo", [HubSite.t("t1018")]: "" };
  function numerosDoLote(u) {
    const semRef = ausente(u[HubSite.t("t1900")]) && ausente(u[HubSite.t("t1899")]) ? "não verificado"
      : ausente(u[HubSite.t("t1900")]) ? inteiro(u[HubSite.t("t1899")]) + " un."
      : plural(u[HubSite.t("t1900")], "linha", "linhas") + (ausente(u[HubSite.t("t1899")]) ? "" : " · " + inteiro(u[HubSite.t("t1899")]) + " un.");
    const destaque = (rotulo, valor) => el("div", { class: "h-destaque" }, el("span", {}, rotulo), el("strong", {}, valor));
    const comStatus = (rotulo, valor, status, rotulos, classes) => par(rotulo, valor).concat(ausente(status) ? []
      : [el("dd", { class: HubSite.t("t1121") }, el("span", { class: "h-selo " + (classes[status] || "") }, rotulos[status] || status))]);
    const zz35 = !ausente(u[HubSite.t("t2156")]) && u[HubSite.t("t2150")] === HubSite.t("t1098");
    const zz36 = !ausente(u[HubSite.t("t2156")]) && !zz35
      ? comStatus(HubSite.t("t1122"), pct(u[HubSite.t("t2156")]), u[HubSite.t("t2150")], ZZ31, ZZ32) : [];
    const lim = (E.est && E.est[HubSite.t("t2157")]) || {};
    const zz37 = lim.estado === "ok" && !ausente(lim[HubSite.t("t2158")])
      ? Object.assign({}, ZZ33, { suficiente: HubSite.t("t1123") + pct(lim[HubSite.t("t2158")]), pouca: HubSite.t("t1124") + pct(lim[HubSite.t("t2158")]) })
      : ZZ33;
    const linhas = [
      ...zz36,
      par("Com referência", ausente(u[HubSite.t("t2159")]) ? "não verificado" : inteiro(u[HubSite.t("t2159")]) + " un."),
      ...comStatus(HubSite.t("t1125") + (u.vocabulario === "motor" ? " na seleção" : ""), pct(u[HubSite.t("t2160")]), u[HubSite.t("t2151")],
        zz37, ZZ34),
      par(HubSite.t("t1126"), semRef)];
    if (!ausente(u.selecionadas)) linhas.push(par("Selecionadas", inteiro(u.selecionadas)));
    return el("div", { class: "h-pilha" },
      zz35 ? el("div", { class: HubSite.t("t1127") },
        el("span", {}, HubSite.t("t1122")), el("strong", {}, pct(u[HubSite.t("t2156")])),
        el("span", { class: HubSite.t("t1097") }, ZZ31[HubSite.t("t1098")])) : null,
      el("div", { class: "h-destaques" }, destaque("Unidades", inteiro(u.unidades)), destaque("Valor", brlRedondo(u[HubSite.t("t2161")]))),
      el("dl", { class: "h-numeros" }, ...linhas));
  }
  function botaoAnalise(f) {
    const u = f.ultimo || {}, a = u.analise, k = f.nome;
    const caixa = el("div", { class: HubSite.t("t771") });
    if (!a) {
      caixa.append(el("span", { class: "h-nota" }, HubSite.t("t1128")));
      return caixa;
    }
    const link = E.links[k];
    const atual = link && link.titulo === a.titulo && link.pasta === a.pasta;
    if (atual && link.url) {
      caixa.append(el("a", { class: HubSite.t("t770"), href: link.url, target: "_blank", rel: "noopener" }, "Abrir análise"));
      return caixa;
    }
    if (atual && link.erro) caixa.append(el("p", { class: HubSite.t("t721") }, link.erro));
    caixa.append(el("button", { type: "button", class: "h-botao", disabled: !!E.abrindo[k], onclick: () => abrirAnalise(f) },
      E.abrindo[k] ? HubSite.t("t1129") : HubSite.t("t1130")));
    return caixa;
  }
  async function abrirAnalise(f) {
    const a = f.ultimo.analise, k = f.nome;
    E.abrindo[k] = true;
    desenharConteudo();
    try {
      const achado = await noDrivePorPasta(HubSite.t("t1131") + DriveInv.aspas(a.pasta) + HubSite.t("t1132") + MIME_PASTA + "'", async (pastas) => {
        for (const p of pastas) {
          const dentro = await DriveInv.buscar(HubSite.t("t121") + DriveInv.aspas(p.id) + HubSite.t("t122") + DriveInv.aspas(a.titulo) + "'");
          if (dentro.length) return dentro.sort(maisNovoPrimeiro)[0];
        }
        return null;
      });
      E.links[k] = achado
        ? { titulo: a.titulo, pasta: a.pasta, url: HubSite.t("t1133") + encodeURIComponent(achado.id) + "/view" }
        : { titulo: a.titulo, pasta: a.pasta, erro: HubSite.t("t1134") + a.pasta + HubSite.t("t1135") };
    } catch (e) {
      E.links[k] = { titulo: a.titulo, pasta: a.pasta, erro: HubSite.t("t1136") + DriveInv.explicar(e) };
    } finally {
      E.abrindo[k] = false;
      desenharConteudo();
    }
  }
  const PASTA_CICLO = "Ciclo", ARQUIVO_RESUMO_CICLO = HubSite.t("t1137"), PREFIXO_PEDACO_CICLO = "ciclo_", VERSAO_CICLO = HubSite.t("t1818");
  const APR = { busca: "", buscado: null, carregando: false, erro: null, achado: null,
    resumo: null, resumoPedido: null, carregandoResumo: false, erroResumo: null };
  const ROTULO_MOMENTO_CICLO = { OFERTA: "Oferta", PROPOSTA: "Proposta", CONTRAPROPOSTA: "Contraproposta",
    ACEITE: "Aceite", NF: "Nota fiscal", RECEBIMENTO: "Recebimento", TRIAGEM: "Triagem", PECA: "Peça", CQE: "CQE",
    VENDA: "Venda" };
  const ZZ38 = { [HubSite.t("t2162")]: HubSite.t("t1138"),
    [HubSite.t("t2163")]: HubSite.t("t1139"),
    [HubSite.t("t2164")]: HubSite.t("t1140"), [HubSite.t("t2165")]: HubSite.t("t1141") };
  const ROTULO_LIGACAO_CICLO = { ITEM_DA_COMPRA: HubSite.t("t1142"), MODELO: " (pelo modelo)",
    MODELO_GRADE: HubSite.t("t1143"), GRANEL: HubSite.t("t1144") };
  const ROTULO_SEM_LIGACAO_CICLO = { [HubSite.t("t2166")]: HubSite.t("t1145"),
    [HubSite.t("t2167")]: HubSite.t("t1146"), [HubSite.t("t2168")]: HubSite.t("t1147"),
    [HubSite.t("t2169")]: HubSite.t("t1148"),
    [HubSite.t("t2170")]: HubSite.t("t1149"),
    [HubSite.t("t2171")]: HubSite.t("t1150"),
    [HubSite.t("t2172")]: HubSite.t("t1151"),
    [HubSite.t("t2173")]: HubSite.t("t1152") };
  function zz39(p) {
    if (p[HubSite.t("t2174")] === "REENTRADA" && p[HubSite.t("t2175")]) return HubSite.t("t1153");
    const via = ROTULO_LIGACAO_CICLO[p[HubSite.t("t2176")]] || "";
    if (p[HubSite.t("t2177")] != null) return brl(p[HubSite.t("t2177")]) + via;
    if (p[HubSite.t("t2178")]) return HubSite.t("t1154") + (ZZ38[p[HubSite.t("t2178")]] || p[HubSite.t("t2178")]) + via;
    if (p[HubSite.t("t2179")] > 0) return p[HubSite.t("t2180")]
      ? HubSite.t("t1155") + (ROTULO_SEM_LIGACAO_CICLO[p[HubSite.t("t2180")]] || p[HubSite.t("t2180")])
      : HubSite.t("t1156");
    return HubSite.t("t1157");
  }
  const ROTULO_VINCULO_CICLO = { "IMEI+NF": HubSite.t("t1158"), "IMEI+DATA": HubSite.t("t1159"),
    NF: HubSite.t("t1160"), REENTRADA: HubSite.t("t1161") };
  function chaveImei(v) { return String(v || "").replace(/\s+/g, "").toUpperCase(); }
  function pedacoCiclo(imei) { return ("__" + chaveImei(imei).slice(-2)).slice(-2).replace(/[^0-9A-Z]/g, "_"); }
  async function lerDoCiclo(nome) {
    const q = HubSite.t("t121") + DriveInv.aspas(PASTAS.estado) + HubSite.t("t122") + PASTA_CICLO + HubSite.t("t1132") + MIME_PASTA + "'";
    const achado = await noDrivePorPasta(q, async (pastas) => {
      for (const p of pastas) {
        const dentro = await DriveInv.buscar(HubSite.t("t121") + DriveInv.aspas(p.id) + HubSite.t("t122") + DriveInv.aspas(nome) + "'");
        if (dentro.length) return dentro.sort(maisNovoPrimeiro)[0];
      }
      return null;
    });
    return achado ? JSON.parse(await DriveInv.lerTexto(achado.id)) : null;
  }
  const WMS_CICLO_INTERVALO_H = HubSite.t("t1827"), CHAVE_WMS_CICLO = HubSite.t("t1162"), WMS_CICLO_ESPERA_MS = HubSite.t("t1817");
  const WMS_CICLO_CONFERIR_MS = HubSite.t("t1815") * HubSite.t("t1829");
  const WMSC = { rodando: false, agendado: false, andamento: null, erro: null, feito: null };
  let cargaWmsCiclo = null;
  function carregarModuloWmsCiclo() {
    if (window.WmsCiclo && typeof window.WmsCiclo.extrair === "function") return Promise.resolve();
    if (!cargaWmsCiclo) {
      cargaWmsCiclo = new Promise((ok, falha) => {
        const s = document.createElement("script");
        s.src = HubSite.t("t1163");
        s.onload = () => (window.WmsCiclo && typeof window.WmsCiclo.extrair === "function" ? ok() : falha(new Error(HubSite.t("t1164"))));
        s.onerror = () => falha(new Error(HubSite.t("t1165")));
        document.head.append(s);
      }).catch((e) => { cargaWmsCiclo = null; throw e; });
    }
    return cargaWmsCiclo;
  }
  function horasDesdeRodada(r) {
    const s = String(r || "");
    const t = s.length === 16 ? Date.parse(s.slice(0, 4) + "-" + s.slice(4, 6) + "-" + s.slice(6, 8) + "T" + s.slice(9, 11) + ":" +
      s.slice(11, 13) + ":" + s.slice(13, 15) + "Z") : NaN;
    return isNaN(t) ? Infinity : (Date.now() - t) / 3600000;
  }
  function lembrarTentativaWms(agora) {
    try { localStorage.setItem(CHAVE_WMS_CICLO, String(agora)); } catch (e) {   }
  }
  function horasDesdeTentativaWms() {
    let v = null;
    try { v = localStorage.getItem(CHAVE_WMS_CICLO); } catch (e) { v = null; }
    const t = Number(v);
    return v && isFinite(t) ? (Date.now() - t) / 3600000 : Infinity;
  }
  function andamentoWms(txt) {
    WMSC.andamento = txt;
    const p = $(HubSite.t("t1166"));
    if (p) p.textContent = HubSite.t("t1167") + txt + ".";
  }
  async function pastaWmsCiclo() {
    if (!E.dono) return null;
    const q =HubSite.t("t121") + DriveInv.aspas(PASTAS.pedidos) + HubSite.t("t122") + DriveInv.aspas(WmsCiclo.SUBPASTA) + HubSite.t("t1132") + MIME_PASTA + "'";
    return noDrivePorPasta(q, async (pastas) => pastas[0] || null);
  }
  async function lerWmsParaCiclo(manual) {
    if (!E.dono || WMSC.rodando) return;
    WMSC.rodando = true; WMSC.erro = null; WMSC.feito = null;
    andamentoWms("preparando");
    if (E.aba === "aparelho") desenharConteudo();
    try {
      await carregarModuloWmsCiclo();
      const plano = await lerDoCiclo(WmsCiclo.ARQUIVO_PLANO);
      if (!plano) throw new Error(HubSite.t("t1168") + WmsCiclo.ARQUIVO_PLANO + ")");
      if (!manual && horasDesdeRodada(plano[HubSite.t("t2181")]) < WMS_CICLO_INTERVALO_H) { lembrarTentativaWms(Date.now()); return; }
      const pasta = await pastaWmsCiclo();
      if (!pasta) throw new Error(HubSite.t("t1169") + WmsCiclo.SUBPASTA + HubSite.t("t1170"));
      const esperando = (await DriveInv.listar(pasta.id)).filter((f) => String(f.titulo || "").slice(-8) === ".ok.json");
      lembrarTentativaWms(Date.now());
      if (esperando.length) {
        WMSC.feito = { esperando: esperando.length };
        return;
      }
      const r = await WmsCiclo.extrair({ plano,
        consultar: WmsCiclo.consultarSkyline(() => window.claude.use("mcp")),
        gravar: (nome, obj) => DriveInv.chamar(HubSite.t("t1171"), { title: nome, parentId: pasta.id, textContent: JSON.stringify(obj),
          contentMimeType: "application/json", disableConversionToGoogleType: true }),
        progresso: andamentoWms });
      WMSC.feito = { tabelas: r.tabelas.length, linhas: r.tabelas.reduce((s, t) => s + t.linhas, 0), erros: r.erros };
    } catch (e) {
      WMSC.erro = HubSite.t("t1172") + DriveInv.explicar(e) + ".";
    } finally {
      WMSC.rodando = false; WMSC.andamento = null;
      if (E.aba === "aparelho") desenharConteudo();
    }
  }
  function agendarWmsCiclo() {
    return;
    if (!E.dono || WMSC.agendado || WMSC.rodando || horasDesdeTentativaWms() < WMS_CICLO_INTERVALO_H) return;
    WMSC.agendado = true;
    setTimeout(() => { WMSC.agendado = false; lerWmsParaCiclo(false); }, WMS_CICLO_ESPERA_MS);
  }
  function blocoWmsCiclo() {
    if (!E.dono) return null;
    const f = WMSC.feito;
    const msg = WMSC.rodando ? el("p", { class: "h-nota", id: HubSite.t("t1166") }, HubSite.t("t1167") + (WMSC.andamento || "preparando") + ".")
      : WMSC.erro ? el("p", { class: HubSite.t("t721") }, WMSC.erro)
      : f && f.esperando ? el("p", { class: "h-nota" }, HubSite.t("t1173") + plural(f.esperando, "tabela", "tabelas") + HubSite.t("t1174"))
      : f ? el("p", { class: f.erros.length ? HubSite.t("t428") : "h-nota" }, "WMS lido: " + plural(f.tabelas, "tabela", "tabelas") + ", " +
          plural(f.linhas, "linha", "linhas") + HubSite.t("t1175") +
          (f.erros.length ? " Não li " + f.erros.map((x) => x.tabela + " (" + x.erro + ")").join(", ") + HubSite.t("t1176") : ""))
      : null;
    const botao = el("button", { type: "button", class: "h-botao", disabled: WMSC.rodando,
      onclick: () => lerWmsParaCiclo(true) }, WMSC.rodando ? HubSite.t("t1177") : HubSite.t("t1178"));
    return el("div", { class: "h-pilha" }, el("p", { class: "h-nota" },
      HubSite.t("t1179")),
      msg, el("div", { class: "h-filtros" }, botao));
  }
  async function carregarResumoCiclo(chave) {
    APR.resumoPedido = chave; APR.carregandoResumo = true; APR.erroResumo = null;
    try {
      APR.resumo = await lerDoCiclo(ARQUIVO_RESUMO_CICLO);
    } catch (e) { APR.resumo = null; APR.erroResumo = erroDeLeitura(e, HubSite.t("t1180")); }
    APR.carregandoResumo = false;
    if (E.aba === "aparelho") desenharConteudo();
  }
  async function buscarAparelho() {
    const k = chaveImei(APR.busca);
    if (!k || APR.carregando) return;
    APR.buscado = k; APR.carregando = true; APR.erro = null; APR.achado = null;
    desenharConteudo();
    try {
      const doc = await lerDoCiclo(PREFIXO_PEDACO_CICLO + pedacoCiclo(k) + ".json");
      if (doc && doc.versao !== VERSAO_CICLO) APR.erro = HubSite.t("t1181") + String(doc.versao) + ").";
      else APR.achado = doc && doc.imeis ? doc.imeis[k] || null : null;
    } catch (e) { APR.erro = erroDeLeitura(e, HubSite.t("t1182")); }
    APR.carregando = false;
    desenharConteudo();
  }
  function frescorCiclo(r) {
    const atrasadas = (r.frescor || []).filter((f) => f.estado !== "EM_DIA")
      .map((f) => String(f.fonte || "").replace(/^wms\./, "") + (f.estado === "AUSENTE" ? " (sem extração)" : " (" + inteiro(f[HubSite.t("t1911")]) + " h)"));
    return atrasadas.length ? el("p", { class: HubSite.t("t428") }, HubSite.t("t1183") + atrasadas.join(", ") + ".") : null;
  }
  function abaAparelho() {
    const chave = String(E.est[HubSite.t("t1856")] || "").slice(0, 13);
    if (APR.resumoPedido !== chave && !APR.carregandoResumo) carregarResumoCiclo(chave);
    const r = APR.resumo;
    const topo = el("section", { class: "h-bloco" }, el("h2", {}, HubSite.t("t1184")),
      el("p", { class: "h-nota" }, HubSite.t("t1185") +
        HubSite.t("t1186")),
      r ? el("p", { class: "h-nota" }, plural(r.aparelhos, "aparelho", "aparelhos") + HubSite.t("t1187") + dataHora(r[HubSite.t("t2182")]) +
        (r.negociacao === "AUSENTE" ? HubSite.t("t1188") : "") + ".") : null,
      r ? frescorCiclo(r) : null,
      APR.erroResumo ? el("p", { class: HubSite.t("t428") }, APR.erroResumo)
        : !r && APR.carregandoResumo ? el("p", { class: "h-nota" }, HubSite.t("t1189"))
        : !r ? el("p", { class: HubSite.t("t428") }, HubSite.t("t1190")) : null,
      blocoWmsCiclo());
    const campo = el("input", { type: "search", value: APR.busca, placeholder: HubSite.t("t1191"), class: "h-campo",
      "aria-label": HubSite.t("t1192"), [HubSite.t("t154")]: "", autocomplete: "off",
      oninput: (ev) => { APR.busca = ev.target.value; },
      onkeydown: (ev) => { if (ev.key === "Enter") { ev.preventDefault(); buscarAparelho(); } } });
    const botao = el("button", { type: "button", class: "h-botao", disabled: APR.carregando, onclick: buscarAparelho },
      APR.carregando ? "Procurando…" : "Buscar");
    topo.append(el("div", { class: "h-filtros" }, campo, botao));
    return el("div", { class: "h-pilha" }, topo, resultadoAparelho());
  }
  function quandoCiclo(v) { return String(v || "").length > 10 ? dataHora(v) : dataCurta(v); }
  function resultadoAparelho() {
    if (!APR.buscado) return null;
    if (APR.carregando) return vazio("Procurando " + APR.buscado + "…");
    if (APR.erro) return el("p", { class: HubSite.t("t721") }, APR.erro);
    const a = APR.achado;
    if (!a) return vazio(APR.buscado + HubSite.t("t1193"));
    const blocos = (a.passagens || []).map((p, i, todas) => el("section", { class: "h-bloco" },
      el("h2", {}, (todas.length > 1 ? "Passagem " + (i + 1) + " · " : "") + (p.fornecedor || p[HubSite.t("t2183")] || "fornecedor desconhecido") +
        (p[HubSite.t("t2184")] ? " · NF " + p[HubSite.t("t2184")] : "")),
      el("dl", { class: "h-numeros" },
        par("Lote", p[HubSite.t("t2175")] ? p[HubSite.t("t2175")] + " (" + (ROTULO_VINCULO_CICLO[p[HubSite.t("t2174")]] || p[HubSite.t("t2174")] || "sem vínculo") + ")"
          : p[HubSite.t("t2174")] === "REENTRADA" ? HubSite.t("t1194") : HubSite.t("t1195")),
        par(HubSite.t("t1196"), (p[HubSite.t("t2185")] || "—") + (p[HubSite.t("t2186")] ? " · grade " + p[HubSite.t("t2186")] : "")),
        par(HubSite.t("t1197"), p[HubSite.t("t2187")] || "—"),
        par(HubSite.t("t1198"), [brl(p[HubSite.t("t2188")]), brl(p[HubSite.t("t2189")]), brl(p[HubSite.t("t2190")]), brl(p[HubSite.t("t2191")])].join(" · ")),
        par(HubSite.t("t1199"), zz39(p)),
        par(HubSite.t("t1200"), brl(p[HubSite.t("t2192")])),
        par("Peças", brl(p[HubSite.t("t2193")])),
        par(HubSite.t("t1201"), p[HubSite.t("t2194")] || "—"),
        par("Venda", p[HubSite.t("t2195")] ? (p.canal || "canal desconhecido") + " · " + brl(p[HubSite.t("t2196")]) + " · " + dataCurta(p[HubSite.t("t2195")]) : "não vendido"))));
    const linha = el("section", { class: "h-bloco" }, el("h2", {}, HubSite.t("t1202")),
      el("div", { class: "h-rolagem" }, el("table", { class: "h-tabela" },
        el("thead", {}, el("tr", {}, el("th", {}, "Quando"), el("th", {}, "Etapa"), el("th", {}, "Detalhe"))),
        el("tbody", {}, (a.linha || []).map((l) => el("tr", {}, el("td", {}, quandoCiclo(l[0])),
          el("td", {}, ROTULO_MOMENTO_CICLO[l[1]] || l[1] || "—"), el("td", {}, l[2] || "—")))))));
    return el("div", { class: "h-pilha" }, ...blocos, linha);
  }
  const ARQUIVO_TRAVA = "trava.json", VERSAO_TRAVA = HubSite.t("t1818"), ZZ40 = HubSite.t("t1815");
  const TRV = { pedido: null, carregando: false, erro: null, doc: null, filtro: "atencao", aberto: null, lotes: {}, todos: {} };
  const ROTULO_STATUS_TRAVA = { RETIDO: "Retido", PRECISA_APROVACAO: HubSite.t("t1203"), NAO_COMPARAVEL: "Sem prova",
    LIBERADO: "Liberado" };
  const CLASSE_STATUS_TRAVA = { RETIDO: "erro", PRECISA_APROVACAO: "sinal", NAO_COMPARAVEL: "", LIBERADO: "certo" };
  const ORDEM_STATUS_TRAVA = ["RETIDO", "PRECISA_APROVACAO", "NAO_COMPARAVEL", "LIBERADO"];
  const ROTULO_RESULTADO_TRAVA = { OK: "ok", FALHA: "falha", NAO_AVALIADO: "não avaliada", NAO_SE_APLICA: HubSite.t("t1204") };
  const FILTROS_TRAVA = [["atencao", "Pedem atenção", (c) => c.status === "RETIDO" || c.status === "PRECISA_APROVACAO"],
    ["RETIDO", "Retidos", (c) => c.status === "RETIDO"], ["todos", "Todos", () => true]];
  function fraseStatusTrava(s, d) {
    return { RETIDO: HubSite.t("t1205"),
      PRECISA_APROVACAO: HubSite.t("t1206"),
      NAO_COMPARAVEL: "antes de " + dataCurta(d[HubSite.t("t2197")]) + HubSite.t("t1207"),
      LIBERADO: HubSite.t("t1208") }[s];
  }
  async function carregarTrava(chave) {
    TRV.pedido = chave; TRV.carregando = true; TRV.erro = null;
    try {
      const doc = await lerDoCiclo(ARQUIVO_TRAVA);
      if (doc && doc.versao !== VERSAO_TRAVA) { TRV.doc = null; TRV.erro = HubSite.t("t1209") + String(doc.versao) + ")."; }
      else {
        if (!doc || !TRV.doc || doc[HubSite.t("t2198")] !== TRV.doc[HubSite.t("t2198")]) TRV.lotes = {};
        TRV.doc = doc;
      }
    } catch (e) { TRV.doc = null; TRV.erro = erroDeLeitura(e, HubSite.t("t1210")); }
    TRV.carregando = false;
    if (E.aba === "trava") desenharConteudo();
  }
  async function carregarLoteTrava(linha) {
    const lote = linha[HubSite.t("t2175")];
    if (TRV.lotes[lote] && (TRV.lotes[lote].doc || TRV.lotes[lote].carregando)) return;
    TRV.lotes[lote] = { carregando: true, doc: null, erro: null };
    try {
      const doc = await lerDoCiclo(linha.detalhe);
      if (!doc) TRV.lotes[lote].erro = HubSite.t("t1211") + linha.detalhe + HubSite.t("t1212");
      else if (doc.versao !== VERSAO_TRAVA) TRV.lotes[lote].erro = HubSite.t("t1213") + String(doc.versao) + ").";
      else TRV.lotes[lote].doc = doc;
    } catch (e) { TRV.lotes[lote].erro = erroDeLeitura(e, HubSite.t("t1214")); }
    TRV.lotes[lote].carregando = false;
    if (E.aba === "trava") desenharConteudo();
  }
  function seloStatusTrava(s) {
    return el("span", { class: "h-selo " + (CLASSE_STATUS_TRAVA[s] || "") }, ROTULO_STATUS_TRAVA[s] || s || "—");
  }
  function pendenciasTrava(zz41, semFonte) {
    return Object.keys(zz41 || {}).filter((t) => !semFonte.includes(t) && (zz41[t] === "FALHA" || zz41[t] === "NAO_AVALIADO"))
      .sort((a, b) => (zz41[a] === "FALHA" ? 0 : 1) - (zz41[b] === "FALHA" ? 0 : 1));
  }
  function abaTrava() {
    const chave = String(E.est[HubSite.t("t1856")] || "").slice(0, 13);
    if (TRV.pedido !== chave && !TRV.carregando) carregarTrava(chave);
    const d = TRV.doc;
    const topo = el("section", { class: "h-bloco" }, el("h2", {}, HubSite.t("t1215")),
      el("p", { class: "h-nota" }, HubSite.t("t1216") +
        HubSite.t("t1217")),
      d ? el("p", { class: "h-nota" }, "Avaliada em " + dataHora(d[HubSite.t("t2198")]) + " · notas desde " + dataCurta((d.janela || {}).desde) +
        " · antes de " + dataCurta(d[HubSite.t("t2197")]) + HubSite.t("t1218")) : null,
      TRV.erro ? el("p", { class: HubSite.t("t721") }, TRV.erro)
        : !d && TRV.carregando ? el("p", { class: "h-nota" }, HubSite.t("t1219"))
        : !d ? el("p", { class: HubSite.t("t428") }, HubSite.t("t1220")) : null);
    if (!d) return el("div", { class: "h-pilha" }, topo);
    const r = d.resumo || {}, ps = r[HubSite.t("t2072")] || {};
    const cartoes = ORDEM_STATUS_TRAVA.map((s) => cartaoNumero(ROTULO_STATUS_TRAVA[s], inteiro(ps[s] || 0),
      fraseStatusTrava(s, d), { RETIDO: "erro", PRECISA_APROVACAO: "sinal", NAO_COMPARAVEL: "azul", LIBERADO: "verde" }[s],
      s === "LIBERADO" ? "conferido" : s === "RETIDO" ? HubSite.t("t187") : "relogio"));
    const aparelhos = el("p", { class: "h-nota" }, plural(r.casos || 0, "caso", "casos") + HubSite.t("t1221") +
      plural(r.aparelhos || 0, "aparelho", "aparelhos") +
      (r[HubSite.t("t2199")] ? " · " + plural(r[HubSite.t("t2199")], "aparelho", "aparelhos") + HubSite.t("t1222") : "") +
      (numero(r[HubSite.t("t2200")]) ? " · " + brl(r[HubSite.t("t2200")]) + HubSite.t("t1223") : "") + ".");
    return el("div", { class: "h-pilha" }, topo, el("div", { class: HubSite.t("t207") }, cartoes), aparelhos,
      blocoFilaTrava(d), zz42(d), blocoForaTrava(d));
  }
  function blocoFilaTrava(d) {
    const fila = d.fila || [], semFonte = d[HubSite.t("t2201")] || [];
    const [, , filtro] = FILTROS_TRAVA.find(([k]) => k === TRV.filtro) || FILTROS_TRAVA[0];
    const vistas = fila.filter(filtro);
    const chips = el("div", { class: HubSite.t("t771"), role: "group", "aria-label": HubSite.t("t1224") },
      FILTROS_TRAVA.map(([k, txt, f]) => el("button", { type: "button", class: "h-botao" + (TRV.filtro === k ? " primario" : ""),
        "aria-pressed": TRV.filtro === k ? "true" : "false", onclick: () => { TRV.filtro = k; desenharConteudo(); } },
        txt + " (" + inteiro(fila.filter(f).length) + ")")));
    const linhas = [];
    for (const c of vistas) {
      const pend = pendenciasTrava(c[HubSite.t("t2202")], semFonte);
      const aberto = TRV.aberto === c.caso;
      linhas.push(el("tr", {},
        el("td", {}, seloStatusTrava(c.status)),
        el("td", {}, nomeFornecedor(c.fornecedor)),
        el("td", {}, c[HubSite.t("t2175")], el("br"), c.nf === "SEM NF" ? HubSite.t("t1225") : "NF " + c.nf),
        el("td", {}, dataCurta(c[HubSite.t("t2203")]) + (c.retroativo ? " · retroativo" : "")),
        el("td", { class: "h-num" }, inteiro(c.aparelhos) + (c.rerecebidos ? " (+" + inteiro(c.rerecebidos) + " rerecebidos)" : "")),
        el("td", {}, pend.length ? pend.map((t) => el("div", {}, el("strong", {}, t + " " + ROTULO_RESULTADO_TRAVA[c[HubSite.t("t2202")][t]] + ": "),
          (c.motivos || {})[t] || HubSite.t("t1226"))) : "—"),
        el("td", {}, el("button", { type: "button", class: "h-botao", "aria-expanded": aberto ? "true" : "false",
          [HubSite.t("t1227")]: c.caso, onclick: () => { TRV.aberto = aberto ? null : c.caso; if (!aberto) carregarLoteTrava(c); desenharConteudo(); } },
          aberto ? "Fechar" : "Aparelhos"))));
      if (aberto) linhas.push(el("tr", {}, el("td", { colspan: "7" }, detalheCasoTrava(c))));
    }
    return el("section", { class: "h-bloco" }, el("h2", {}, HubSite.t("t1228")),
      el("p", { class: "h-nota" }, HubSite.t("t1229") +
        HubSite.t("t1230")),
      chips,
      tabelaOuFrase(el("div", { class: "h-rolagem" }, el("table", { class: "h-tabela" },
        el("thead", {}, el("tr", {}, ...["Status", "Fornecedor", HubSite.t("t1231"), "Data", "Aparelhos", HubSite.t("t1232"), ""].map((t) => el("th", {}, t)))),
        el("tbody", {}, linhas))), TRV.filtro === "todos" ? HubSite.t("t1233") : HubSite.t("t1234")));
  }
  function detalheCasoTrava(c) {
    const st = TRV.lotes[c[HubSite.t("t2175")]];
    if (!st || st.carregando) return el("p", { class: "h-nota" }, HubSite.t("t1235"));
    if (st.erro) return el("p", { class: HubSite.t("t721") }, st.erro);
    const cs = ((st.doc || {}).casos || {})[c.caso];
    if (!cs) return el("p", { class: HubSite.t("t428") }, HubSite.t("t1236"));
    return el("div", { class: "h-pilha" }, blocoLiberarTrava(TRV.doc, c), tabelaAparelhosTrava(c, cs), funilLoteTrava(c[HubSite.t("t2175")]),
      historicoTrava(cs));
  }
  function tabelaAparelhosTrava(c, cs) {
    const aps = (cs.aparelhos || []).slice();
    const zz43 = (a) => { const v = Object.values(a[HubSite.t("t2202")] || {}).map((x) => x.resultado);
      return v.includes("FALHA") ? 0 : v.includes("NAO_AVALIADO") ? 1 : 2; };
    aps.sort((a, b) => zz43(a) - zz43(b));
    const todos = TRV.todos[c.caso] === true, vistos = todos ? aps : aps.slice(0, ZZ40);
    const linhas = vistos.map((a) => {
      const pend = Object.keys(a[HubSite.t("t2202")] || {}).filter((t) => a[HubSite.t("t2202")][t].resultado === "FALHA" || a[HubSite.t("t2202")][t].resultado === "NAO_AVALIADO");
      return el("tr", {},
        el("td", {}, a.imei || "—", a[HubSite.t("t2204")] ? el("div", { class: "h-nota" }, HubSite.t("t1237")) : null),
        el("td", {}, a.produto || a.sku || "—"),
        el("td", { class: "h-num" }, brl(a[HubSite.t("t2205")])), el("td", { class: "h-num" }, brl(a[HubSite.t("t2206")])),
        el("td", { class: "h-num" }, brl(a[HubSite.t("t2207")]) + (numero(a[HubSite.t("t2208")]) !== null ? " (contra " + brl(a[HubSite.t("t2208")]) + ")" : "")),
        el("td", { class: "h-num" }, brl(a[HubSite.t("t2209")])),
        el("td", {}, pend.length ? pend.map((t) => el("div", {}, el("strong", {}, t + " " + ROTULO_RESULTADO_TRAVA[a[HubSite.t("t2202")][t].resultado] + ": "),
          a[HubSite.t("t2202")][t].motivo || HubSite.t("t1226"))) : "ok"));
    });
    const resto = aps.length - vistos.length;
    return el("div", { class: HubSite.t("t707") }, el("h3", {}, HubSite.t("t1238")),
      el("div", { class: "h-rolagem" }, el("table", { class: "h-tabela" },
        el("thead", {}, el("tr", {}, ...["IMEI", "Produto", HubSite.t("t1239"), "Proposta", "Aceite", "NF", HubSite.t("t1240")].map((t, i) => el("th", { class: i >= 2 && i <= 5 ? "h-num" : null }, t)))),
        el("tbody", {}, linhas))),
      resto > 0 ? el("div", { class: HubSite.t("t771") }, el("p", { class: "h-nota" }, plural(resto, "aparelho", "aparelhos") + HubSite.t("t1241")),
        el("button", { type: "button", class: "h-botao", onclick: () => { TRV.todos[c.caso] = true; desenharConteudo(); } }, "Mostrar todos")) : null);
  }
  function funilLoteTrava(lote) {
    const f = ((E.est.negociacao || {})[HubSite.t("t2210")] || []).find((x) => x.lote === lote);
    if (!f) return el("p", { class: "h-nota" }, HubSite.t("t1242"));
    const etapas = [["Lista recebida", f[HubSite.t("t1494")], f[HubSite.t("t2211")]], ["Analisada", f[HubSite.t("t1495")], null],
      [HubSite.t("t1243"), f[HubSite.t("t2212")], f[HubSite.t("t2213")]],
      [HubSite.t("t1244") + zz44(f[HubSite.t("t1489")]).toLowerCase() + ")", f[HubSite.t("t1497")], f[HubSite.t("t2214")]],
      ["Aceita" + (f.aceite ? " (" + f.aceite + ")" : ""), f[HubSite.t("t1498")], f[HubSite.t("t2215")]],
      ["Comprada" + ((f.nfs || []).length ? " (" + plural(f.nfs.length, "NF", "NFs") + ")" : ""), f[HubSite.t("t1499")], f[HubSite.t("t2216")]]];
    return el("div", { class: HubSite.t("t707") }, el("h3", {}, HubSite.t("t1245")),
      el("div", { class: "h-rolagem" }, el("table", { class: "h-tabela" },
        el("thead", {}, el("tr", {}, el("th", {}, "Etapa"), el("th", { class: "h-num" }, "Unidades"), el("th", { class: "h-num" }, "Valor"))),
        el("tbody", {}, etapas.map(([rot, un, v]) => el("tr", {}, el("td", {}, rot), el("td", { class: "h-num" }, inteiro(un)),
          el("td", { class: "h-num" }, v === null ? "—" : brlRedondo(v))))))),
      (f.lacunas || []).length ? el("p", { class: HubSite.t("t428") }, HubSite.t("t1246") + f.lacunas.map((t) => textoNegociacao(t)).join("; ") + ".") : null);
  }
  function historicoTrava(cs) {
    const h = (cs.historico || []).slice().reverse();
    return el("div", { class: HubSite.t("t707") }, el("h3", {}, HubSite.t("t1247")),
      h.length ? el("ul", {}, h.map((x) => el("li", {}, x.liberacao
        ? dataHora(x.em) + HubSite.t("t1248") + nomeLiberadorTrava(TRV.doc, x.por) + " (veredito " +
          (ROTULO_STATUS_TRAVA[x.status] || x.status || "—") + "): " + (x.motivo || HubSite.t("t1226"))
        : dataHora(x.em) + " · " + (ROTULO_STATUS_TRAVA[x.status] || x.status || "—") +
        (x[HubSite.t("t2217")] ? " (antes: " + (ROTULO_STATUS_TRAVA[x[HubSite.t("t2217")]] || x[HubSite.t("t2217")]) + ")" : " (primeira avaliação)"))))
        : el("p", { class: "h-nota" }, HubSite.t("t1249")));
  }
  const VERSAO_LIBERACAO_TRAVA = HubSite.t("t1818"), TIPO_LIBERACAO_TRAVA = "LIBERACAO_COMPRA";
  const LIB = { aberto: null, motivo: {}, enviando: {}, aviso: {}, enviado: {} };
  function aprovadorTrava(d) {
    return !!E.meuId && (((d && d.liberacao) || {}).aprovadores || []).includes(E.meuId);
  }
  function podeLiberarTrava(d, c) {
    return aprovadorTrava(d) && (((d && d.liberacao) || {}).liberaveis || []).includes(c.status) && !c.liberacao;
  }
  function nomeLiberadorTrava(d, id) {
    const nomes = ((d && d.liberacao) || {}).nomes || {};
    return nomes[id] || (id === E.meuId ? "você" : "o usuário " + (id || "?"));
  }
  function nomeLiberacaoTrava(agora) {
    const p = (n) => String(n).padStart(2, "0");
    const bytes = new Uint8Array(6);
    crypto.getRandomValues(bytes);
    let codigo = "";
    for (const b of bytes) codigo += ALFABETO_CODIGO[b % ALFABETO_CODIGO.length];
    return "liberacao_" + agora.getUTCFullYear() + p(agora.getUTCMonth() + 1) + p(agora.getUTCDate()) + "T" +
      p(agora.getUTCHours()) + p(agora.getUTCMinutes()) + p(agora.getUTCSeconds()) + "Z_" + codigo + ".json";
  }
  async function liberarTrava(d, c) {
    if (!aprovadorTrava(d)) return;
    const k = c.caso, lib = (d && d.liberacao) || {}, zz45 = numero(lib[HubSite.t("t2218")]) || HubSite.t("t1820");
    const motivo = String(LIB.motivo[k] || "").trim();
    if (motivo.length < zz45) {
      LIB.aviso[k] = HubSite.t("t1250") + zz45 + HubSite.t("t1251");
      desenharConteudo(); return;
    }
    if (LIB.enviando[k]) return;
    LIB.enviando[k] = true; delete LIB.aviso[k]; desenharConteudo();
    try {
      const u = window.claude && window.claude.use ? await window.claude.use("user") : null;
      const quem = u ? await u.id() : null;
      if (!quem) throw new Error(HubSite.t("t1252"));
      const sub = lib.subpasta || "Trava";
      const q = HubSite.t("t121") + DriveInv.aspas(PASTAS.pedidos) + HubSite.t("t122") + DriveInv.aspas(sub) + HubSite.t("t1132") + MIME_PASTA + "'";
      const pasta = await noDrivePorPasta(q, async (pastas) => pastas[0] || null);
      if (!pasta) throw new Error(HubSite.t("t1169") + sub + HubSite.t("t1170"));
      const agora = new Date();
      const doc = { versao: VERSAO_LIBERACAO_TRAVA, tipo: TIPO_LIBERACAO_TRAVA, caso: c.caso, [HubSite.t("t2175")]: c[HubSite.t("t2175")], nf: c.nf,
        [HubSite.t("t2219")]: c.status, [HubSite.t("t2220")]: d[HubSite.t("t2198")], motivo: motivo, [HubSite.t("t2070")]: quem, [HubSite.t("t2069")]: isoLocal(agora) };
      await DriveInv.criarJson(pasta.id, nomeLiberacaoTrava(agora), doc);
      LIB.enviado[k] = isoLocal(agora); LIB.aberto = null;
      anunciar(HubSite.t("t1253") + hora(isoLocal(agora)));
    } catch (e) {
      LIB.aviso[k] = HubSite.t("t1254") + DriveInv.explicar(e);
    }
    LIB.enviando[k] = false; desenharConteudo();
  }
  function blocoLiberarTrava(d, c) {
    const k = c.caso, lib = (d && d.liberacao) || {};
    const recusas = (lib.recusadas || []).filter((x) => x.caso === k && (!LIB.enviado[k] || String(x.em || "") >= LIB.enviado[k].slice(0, 16)))
      .sort((a, b) => String(a.em || "").localeCompare(String(b.em || "")));
    const recusa = recusas[recusas.length - 1];
    const notaRecusa = recusa ? el("p", { class: HubSite.t("t721") }, HubSite.t("t1255") +
      (recusa.por ? " pedida por " + nomeLiberadorTrava(d, recusa.por) : "") + " (" + dataHora(recusa.em) + "): " + recusa.motivo) : null;
    if (c.liberacao) return el("p", { class: HubSite.t("t1256") }, HubSite.t("t1257") + nomeLiberadorTrava(d, c.liberacao.por) + " em " +
      dataHora(c.liberacao.em) + ": " + (c.liberacao.motivo || HubSite.t("t1226")) +
      HubSite.t("t1258"));
    if (LIB.enviado[k]) return el("div", { class: HubSite.t("t707") },
      el("p", { class: HubSite.t("t428") }, HubSite.t("t1259") + hora(LIB.enviado[k]) + HubSite.t("t1260")),
      notaRecusa);
    if (!podeLiberarTrava(d, c)) return notaRecusa;
    const excesso = numero(c[HubSite.t("t2200")]);
    const resumo = el("p", { class: "h-nota" }, HubSite.t("t1261") +
      (excesso ? HubSite.t("t1262") + brl(excesso) + HubSite.t("t1263") : "."));
    if (LIB.aberto !== k) return el("div", { class: HubSite.t("t771") }, notaRecusa, resumo,
      el("button", { type: "button", class: "h-botao", [HubSite.t("t1264")]: k, onclick: () => { LIB.aberto = k; desenharConteudo(); } },
        HubSite.t("t1265")),
      LIB.aviso[k] ? el("p", { class: HubSite.t("t721") }, LIB.aviso[k]) : null);
    const campo = el("textarea", { class: "h-campo", rows: "3", [HubSite.t("t1266")]: k, "aria-label": HubSite.t("t1267"),
      placeholder: HubSite.t("t1268"),
      oninput: (ev) => { LIB.motivo[k] = ev.target.value; } });
    campo.value = LIB.motivo[k] || "";
    return el("div", { class: HubSite.t("t707") }, resumo,
      el("p", { class: "h-nota" }, HubSite.t("t1269") +
        (ROTULO_STATUS_TRAVA[c.status] || c.status) + HubSite.t("t1270")),
      campo,
      el("div", { class: HubSite.t("t771") },
        el("button", { type: "button", class: HubSite.t("t770"), [HubSite.t("t1271")]: k, disabled: LIB.enviando[k] ? "disabled" : null,
          onclick: () => liberarTrava(d, c) }, LIB.enviando[k] ? "Gravando…" : HubSite.t("t1272")),
        el("button", { type: "button", class: "h-botao", onclick: () => { LIB.aberto = null; delete LIB.aviso[k]; desenharConteudo(); } }, "Cancelar")),
      LIB.aviso[k] ? el("p", { class: HubSite.t("t721") }, LIB.aviso[k]) : null);
  }
  function zz42(d) {
    const zz41 = d[HubSite.t("t2202")] || {}, semFonte = d[HubSite.t("t2201")] || [], pr = (d.resumo || {})[HubSite.t("t2221")] || {}, tol = d.tolerancias || {};
    const linhas = Object.keys(zz41).map((t) => {
      const n = pr[t] || {};
      return el("tr", {}, el("td", {}, el("strong", {}, t)), el("td", {}, zz41[t] + (semFonte.includes(t) ? HubSite.t("t1273") : "")),
        el("td", { class: "h-num" }, inteiro(n.FALHA || 0)), el("td", { class: "h-num" }, inteiro(n.NAO_AVALIADO || 0)),
        el("td", { class: "h-num" }, inteiro(n.OK || 0)));
    });
    return el("details", { class: HubSite.t("t1274"), open: E[HubSite.t("t2222")] === true,
      ontoggle: (ev) => { E[HubSite.t("t2222")] = ev.target.open; } },
      el("summary", {}, HubSite.t("t1275")),
      el("p", { class: "h-nota" }, HubSite.t("t1276") +
        brl(tol.T2_reais_un) + HubSite.t("t1277")),
      el("div", { class: "h-rolagem" }, el("table", { class: "h-tabela" },
        el("thead", {}, el("tr", {}, el("th", {}, HubSite.t("t1278")), el("th", {}, HubSite.t("t1279")), el("th", { class: "h-num" }, "Falha"),
          el("th", { class: "h-num" }, "Não avaliada"), el("th", { class: "h-num" }, "Ok"))),
        el("tbody", {}, linhas))));
  }
  function blocoForaTrava(d) {
    const fora = d[HubSite.t("t2223")] || [];
    if (!fora.length) return null;
    return el("details", { class: HubSite.t("t1274") },
      el("summary", {}, HubSite.t("t1280") + inteiro(fora.length) + ")"),
      el("p", { class: "h-nota" }, HubSite.t("t1281")),
      el("div", { class: "h-rolagem" }, el("table", { class: "h-tabela" },
        el("thead", {}, el("tr", {}, el("th", {}, "Emitente"), el("th", { class: "h-num" }, "NFs"), el("th", { class: "h-num" }, "Aparelhos"))),
        el("tbody", {}, fora.map((x) => el("tr", {}, el("td", {}, x.emitente), el("td", { class: "h-num" }, inteiro(x.nfs)),
          el("td", { class: "h-num" }, inteiro(x.aparelhos))))))));
  }
  function abaInventario() {
    if (!E.dono) return el("div", { class: "h-pilha" }, blocoTabelaPrecos(), blocoResumoInventario(), painelAprovacao());
    const det = el("details", { class: HubSite.t("t1274"), open: E.detalhesInventario === true,
      ontoggle: (ev) => { E.detalhesInventario = ev.target.open; } },
      el("summary", {}, HubSite.t("t1282")),
      blocoTabelaPrecos(), blocoResumoInventario());
    return el("div", { class: "h-pilha" }, painelAprovacao(), det);
  }
  function linhasDaTabelaPrecos(linhas, semPreco, busca, marca) {
    const todas = (linhas || []).concat((semPreco || []).map((l) => Object.assign({}, l, { preco: null })))
      .filter((l) => !marca || l.marca === marca);
    const b = semAcento(busca).trim();
    if (!b) return todas.sort(ordemDaTabelaPrecos);
    const porSku = todas.filter((l) => semAcento(l.sku) === b);
    if (porSku.length) return porSku;
    const termos = b.split(/\s+/);
    return todas.filter((l) => { const t = semAcento(l.produto); return termos.every((x) => t.includes(x)); }).sort(ordemDaTabelaPrecos);
  }
  function ordemDaTabelaPrecos(a, b) {
    return String(a.produto || "").localeCompare(String(b.produto || ""), "pt-BR") || String(a.sku).localeCompare(String(b.sku));
  }
  function marcasDaTabelaPrecos(linhas, semPreco) {
    return Array.from(new Set((linhas || []).concat(semPreco || []).map((l) => l.marca)
      .filter((m) => m && m !== "—"))).sort((a, b) => a.localeCompare(b, "pt-BR"));
  }
  function celulaAtacado(l) {
    const a = l && l.atacado;
    return a && numero(a.preco) !== null ? brlRedondo(a.preco) : "—";
  }
  function zz46(zz24) {
    return (zz24 && Array.isArray(zz24.canais) ? zz24.canais : []).filter((c) => c && c.ativo === true);
  }
  function zz47(linhas, busca, marca, canalId, zz48) {
    const base = linhasDaTabelaPrecos(linhas, [], busca, marca);
    if (!zz48) return base;
    return base.filter((l) => {
      const m = l && l[HubSite.t("t2224")] && l[HubSite.t("t2224")][canalId];
      return !!(m && m[HubSite.t("t2225")] === true);
    });
  }
  function zz49(m) {
    if (!m || numero(m[HubSite.t("t2226")]) === null) return "—";
    const txt = pct(m[HubSite.t("t2226")] / 100);
    return m[HubSite.t("t2225")] === true ? el("span", { class: HubSite.t("t1283") }, txt) : txt;
  }
  function zz50(m) {
    if (!m || numero(m[HubSite.t("t2227")]) === null) return "—";
    const fr = m[HubSite.t("t2227")], fp = numero(m[HubSite.t("t2228")]);
    const sinal = fr > 0 ? "+" : fr < 0 ? "-" : "";
    const txt = sinal + brlRedondo(Math.abs(fr)) + (fp !== null ? " (" + (fp > 0 ? "+" : "") + pct(fp / 100) + ")" : "");
    return m[HubSite.t("t2225")] === true ? el("span", { class: HubSite.t("t1283") }, txt) : txt;
  }
  function linhasTriagemMl(linhas, busca, marca, filtroMl) {
    const base = linhasDaTabelaPrecos(linhas, [], busca, marca).filter((l) => {
      if (!(numero(l.saldo) > 0)) return false;
      const t = l && l[HubSite.t("t2229")];
      if (!t) return false;
      if (filtroMl === "pausados") return numero(t.pausados) > 0;
      if (filtroMl === "proibidos") return numero(t.proibidos) > 0;
      return Array.isArray(t.anuncios) && t.anuncios.length > 0;
    });
    return base.sort((a, b) => {
      const ta = a[HubSite.t("t2229")] || {}, tb = b[HubSite.t("t2229")] || {};
      return (numero(tb.proibidos) || 0) - (numero(ta.proibidos) || 0)
        || (numero(tb.pausados) || 0) - (numero(ta.pausados) || 0)
        || (numero(b.saldo) || 0) - (numero(a.saldo) || 0)
        || ordemDaTabelaPrecos(a, b);
    });
  }
  function itensIdsTriagemMl(triagem, filtroMl) {
    const lista = (triagem && Array.isArray(triagem.anuncios)) ? triagem.anuncios : [];
    const zz51 = filtroMl === "pausados" ? "pausado" : filtroMl === "proibidos" ? "proibido" : null;
    return lista.filter((a) => a && (!zz51 || a.categoria === zz51))
      .map((a) => a[HubSite.t("t2230")] || a.situacao || HubSite.t("t1284"));
  }
  function linhasFaixaCofre(linhas, busca, marca, faixa) {
    const base = linhasDaTabelaPrecos(linhas, [], busca, marca).filter((l) => {
      if (!(numero(l.saldo) > 0)) return false;
      const c = l && l.cofre;
      if (!c) return false;
      if (faixa === "todas") return true;
      if (faixa === HubSite.t("t1285")) return c.faixa === null || c.faixa === undefined;
      return c.faixa === faixa;
    });
    return base.sort((a, b) => {
      const ia = a.cofre && numero(a.cofre[HubSite.t("t2231")]);
      const ib = b.cofre && numero(b.cofre[HubSite.t("t2231")]);
      const da = ia === null ? -1 : ia, db = ib === null ? -1 : ib;
      return (db - da) || (numero(b.saldo) || 0) - (numero(a.saldo) || 0) || ordemDaTabelaPrecos(a, b);
    });
  }
  function linhasPrecosManuais(linhas, busca, marca, soPendentes) {
    const base = linhasDaTabelaPrecos(linhas, [], busca, marca).filter((l) => {
      if (!(numero(l.saldo) > 0)) return false;
      const am = l && l[HubSite.t("t2232")];
      if (!am) return false;
      return soPendentes ? am[HubSite.t("t2233")] === true : true;
    });
    return base.sort((a, b) => {
      const da = a[HubSite.t("t2232")] && numero(a[HubSite.t("t2232")].dias);
      const db = b[HubSite.t("t2232")] && numero(b[HubSite.t("t2232")].dias);
      return ((db === null ? -1 : db) - (da === null ? -1 : da)) || ordemDaTabelaPrecos(a, b);
    });
  }
  function diasDecimal(v) {
    const n = numero(v);
    return n === null ? "—" : n.toLocaleString("pt-BR", { [HubSite.t("t1872")]: 1, [HubSite.t("t1873")]: 1 }) + " d";
  }
  function blocoGiroETriagem(linhas, marcas, f) {
    const cont = el("div", { class: "h-pilha" });
    const corpoMl = el("tbody", {}), contagemMl = el("p", { class: "h-nota", "aria-live": "polite" });
    const corpoCofre = el("tbody", {}), contagemCofre = el("p", { class: "h-nota", "aria-live": "polite" });
    const corpoMan = el("tbody", {}), contagemMan = el("p", { class: "h-nota", "aria-live": "polite" });
    const zz52 = SIT[HubSite.t("t1869")], zz53 = SIT[HubSite.t("t1870")], zz54 = SIT[HubSite.t("t1871")];
    const cofreOk = !!(zz53 && zz53.estado === "ok" && zz53.faixas);
    const manOk = !!(zz54 && zz54.estado === "ok");
    const preencherMl = () => {
      if (!zz52) return;
      const achados = linhasTriagemMl(linhas, f.busca, f.marca, f.filtroMl);
      corpoMl.replaceChildren(...achados.map((l) => {
        const t = l[HubSite.t("t2229")] || {};
        const proib = numero(t.proibidos) || 0;
        const ids = itensIdsTriagemMl(t, f.filtroMl);
        return el("tr", {},
          el("td", {}, l.produto || l.sku),
          el("td", {}, l.sku),
          el("td", { class: "h-num" }, inteiro(l.saldo)),
          el("td", { class: "h-num" }, inteiro(t.pausados)),
          el("td", { class: "h-num" }, proib > 0 ? el("span", { class: HubSite.t("t1283") }, inteiro(proib)) : inteiro(proib)),
          el("td", { class: "h-num" }, inteiro((numero(t.encerrados) || 0) + (numero(t.outros) || 0))),
          el("td", {}, ids.length ? ids.join(", ") : "—"));
      }));
      if (!achados.length) corpoMl.append(el("tr", {}, el("td", { colspan: "7" }, HubSite.t("t1286"))));
      contagemMl.textContent = plural(achados.length, HubSite.t("t1287"), HubSite.t("t1288")) + ".";
    };
    const preencherCofre = () => {
      if (!cofreOk) return;
      const achados = linhasFaixaCofre(linhas, f.busca, f.marca, f.faixaCofre);
      corpoCofre.replaceChildren(...achados.map((l) => {
        const c = l.cofre || {};
        const faixaTxt = c.faixa || "Sem rastro";
        return el("tr", {},
          el("td", {}, l.produto ? l.produto + " (" + l.sku + ")" : l.sku),
          el("td", {}, l.grade || "—"),
          el("td", { class: "h-num" }, inteiro(l.saldo)),
          el("td", { class: "h-num" }, inteiro(c[HubSite.t("t2234")])),
          el("td", { class: "h-num" }, inteiro(c[HubSite.t("t1850")])),
          el("td", { class: "h-num" }, diasDecimal(c[HubSite.t("t2231")])),
          el("td", {}, c.faixa === HubSite.t("t107") ? el("span", { class: HubSite.t("t1283") }, faixaTxt) : faixaTxt));
      }));
      if (!achados.length) corpoCofre.append(el("tr", {}, el("td", { colspan: "7" }, HubSite.t("t1289"))));
      contagemCofre.textContent = plural(achados.length, HubSite.t("t1290"), HubSite.t("t1291")) + ".";
    };
    const preencherManuais = () => {
      if (!manOk) return;
      const achados = linhasPrecosManuais(linhas, f.busca, f.marca, f.soManuais7d);
      corpoMan.replaceChildren(...achados.map((l) => {
        const am = l[HubSite.t("t2232")] || {};
        const pend = am[HubSite.t("t2233")] === true;
        const diasTxt = numero(am.dias) !== null ? inteiro(am.dias) + " d" : "—";
        return el("tr", {},
          el("td", {}, l.produto || l.sku),
          el("td", {}, l.sku),
          el("td", {}, am.acao || "—"),
          el("td", { class: "h-num" }, brlRedondo(am[HubSite.t("t2235")])),
          el("td", { class: "h-num" }, brlRedondo(am[HubSite.t("t2236")])),
          el("td", { class: "h-num" }, pend ? el("span", { class: HubSite.t("t1283") }, diasTxt) : diasTxt),
          el("td", {}, am.motivo || "—"));
      }));
      if (!achados.length) corpoMan.append(el("tr", {}, el("td", { colspan: "7" }, HubSite.t("t1292"))));
      contagemMan.textContent = plural(achados.length, HubSite.t("t1293"), HubSite.t("t1294")) + ".";
    };
    const redesenhar = () => { preencherMl(); preencherCofre(); preencherManuais(); };
    const buscaG = el("input", { type: "search", value: f.busca, placeholder: HubSite.t("t1295"),
      "aria-label": HubSite.t("t1296"), class: "h-campo", [HubSite.t("t152")]: "",
      oninput: (ev) => { f.busca = ev.target.value; redesenhar(); } });
    const marcaG = el("select", { class: "h-campo", "aria-label": HubSite.t("t1297"),
      onchange: (ev) => { f.marca = ev.target.value; redesenhar(); } },
      el("option", { value: "" }, HubSite.t("t1298")), marcas.map((m) => el("option", { value: m, selected: f.marca === m }, m)));
    cont.append(el("div", { class: "h-filtros" }, buscaG, marcaG));
    const secMl = el("div", { class: "h-pilha" }, el("h3", {}, HubSite.t("t1299")));
    if (!zz52) {
      secMl.append(el("p", { class: "h-nota" }, HubSite.t("t1300")));
    } else {
      secMl.append(el("p", { class: "h-nota" },
        inteiro(zz52[HubSite.t("t2237")]) + HubSite.t("t1301") + inteiro(zz52[HubSite.t("t2238")]) + " SKU(s) · " +
        inteiro(zz52[HubSite.t("t2239")]) + HubSite.t("t1302") + inteiro(zz52[HubSite.t("t2240")]) + " SKU(s) · " +
        inteiro(zz52[HubSite.t("t2241")]) + " encerrado(s) · " + inteiro(zz52[HubSite.t("t2242")]) + " outro(s) " +
        HubSite.t("t1303")));
      const botoesMl = [["todos", "Todos"], ["pausados", "Pausados"], ["proibidos", "Proibidos"]];
      secMl.append(el("div", { class: HubSite.t("t771"), role: "group", "aria-label": HubSite.t("t1304") },
        botoesMl.map(([id, rot]) => el("button", { type: "button",
          class: "h-botao" + (f.filtroMl === id ? " primario" : ""),
          "aria-pressed": f.filtroMl === id ? "true" : "false",
          onclick: () => {
            f.filtroMl = id;
            const atual = $(HubSite.t("t149"));
            if (atual) trocarGuardandoBusca(atual, blocoTabelaPrecos());
          } }, rot))));
      secMl.append(contagemMl, el("div", { class: "h-rolagem" }, el("table", { class: HubSite.t("t1305") },
        el("thead", {}, el("tr", {}, el("th", {}, "Produto"), el("th", {}, "SKU"), el("th", { class: "h-num" }, "Saldo"),
          el("th", { class: "h-num" }, "Pausados"), el("th", { class: "h-num" }, "Proibidos"),
          el("th", { class: "h-num" }, "Outros"), el("th", {}, HubSite.t("t1306")))), corpoMl)));
    }
    cont.append(secMl);
    const secCofre = el("div", { class: "h-pilha" }, el("h3", {}, HubSite.t("t1307")));
    if (!cofreOk) {
      const mot = (zz53 && zz53.motivo) || HubSite.t("t1308");
      secCofre.append(el("p", { class: HubSite.t("t428") }, HubSite.t("t1309") + mot + "."));
    } else {
      const fx = zz53.faixas;
      secCofre.append(el("p", { class: "h-nota" },
        HubSite.t("t1310") + (zz53[HubSite.t("t2243")] ? dataHora(zz53[HubSite.t("t2243")]) : "sem carimbo") +
        HubSite.t("t1311")));
      const opcoesFaixa = [[HubSite.t("t107"), HubSite.t("t107")], [HubSite.t("t1312"), HubSite.t("t1312")], [HubSite.t("t1313"), HubSite.t("t1313")],
                           [HubSite.t("t1314"), HubSite.t("t1314")], [HubSite.t("t1285"), "Sem rastro"], ["todas", "Todas"]];
      secCofre.append(el("div", { class: HubSite.t("t771"), role: "group", "aria-label": HubSite.t("t1315") },
        opcoesFaixa.map(([id, rot]) => {
          const info = id === "todas" ? null : fx[id];
          const txt = info ? rot + " (" + inteiro(info.skus) + " / " + inteiro(info.unidades) + " un.)" : rot;
          return el("button", { type: "button", class: "h-botao" + (f.faixaCofre === id ? " primario" : ""),
            "aria-pressed": f.faixaCofre === id ? "true" : "false",
            onclick: () => {
              f.faixaCofre = id;
              const atual = $(HubSite.t("t149"));
              if (atual) trocarGuardandoBusca(atual, blocoTabelaPrecos());
            } }, txt);
        })));
      secCofre.append(contagemCofre, el("div", { class: "h-rolagem" }, el("table", { class: HubSite.t("t1305") },
        el("thead", {}, el("tr", {}, el("th", {}, "Produto"), el("th", {}, "Grade"), el("th", { class: "h-num" }, "Saldo"),
          el("th", { class: "h-num" }, "Un. cofre"), el("th", { class: "h-num" }, HubSite.t("t1316")),
          el("th", { class: "h-num" }, "Idade máx."), el("th", {}, "Faixa"))), corpoCofre)));
    }
    cont.append(secCofre);
    const secMan = el("div", { class: "h-pilha" }, el("h3", {}, HubSite.t("t1317")));
    if (!manOk) {
      const motM = (zz54 && zz54.motivo) || HubSite.t("t1318");
      secMan.append(el("p", { class: HubSite.t("t428") }, HubSite.t("t1319") + motM + "."));
    } else {
      secMan.append(el("p", { class: "h-nota" },
        plural(zz54[HubSite.t("t2244")], HubSite.t("t1293"), HubSite.t("t1294")) + " · " +
        plural(zz54[HubSite.t("t2245")], HubSite.t("t1320"), HubSite.t("t1321")) + "."));
      const chkMan = el("label", { class: "h-campo", style: HubSite.t("t1322") },
        el("input", { type: "checkbox", checked: !!f.soManuais7d,
          onchange: (ev) => { f.soManuais7d = ev.target.checked; preencherManuais(); } }),
        HubSite.t("t1323"));
      secMan.append(el("div", { class: "h-filtros" }, chkMan), contagemMan,
        el("div", { class: "h-rolagem" }, el("table", { class: HubSite.t("t1305") },
          el("thead", {}, el("tr", {}, el("th", {}, "Produto"), el("th", {}, "SKU"), el("th", {}, "Ação"),
            el("th", { class: "h-num" }, "Preço aprovado"), el("th", { class: "h-num" }, HubSite.t("t1324")),
            el("th", { class: "h-num" }, "Dias"), el("th", {}, "Motivo"))), corpoMan)));
    }
    cont.append(secMan);
    redesenhar();
    return cont;
  }
  function blocoTabelaPrecos() {
    const inv = E.est.inventario || {}, s = inv.situacao || {};
    const sec = el("section", { id: HubSite.t("t149"), class: "h-bloco" }, el("h2", {}, HubSite.t("t1325")));
    if (s.estado !== "ok") {
      sec.append(el("p", { class: "h-nota" }, s.estado === "ilegivel" ? HubSite.t("t1326") + s.motivo
        : HubSite.t("t1327")));
      return sec;
    }
    const exp = s.export || {}, c = s.canais;
    sec.append(el("p", { class: "h-nota" }, (exp[HubSite.t("t2246")] ? HubSite.t("t1328") + dataHora(exp[HubSite.t("t2246")]) : HubSite.t("t1329") + dataCurta(exp.data)) +
      HubSite.t("t1330") +
      (c ? HubSite.t("t1331") + dataHora(c[HubSite.t("t2243")]) : HubSite.t("t1332")) + "."));
    if (SIT.pedido !== s[HubSite.t("t2247")] && !SIT.carregando) {
      SIT.carregando = true;
      setTimeout(() => carregarListaSituacao(s[HubSite.t("t2247")], s.lista).then(desenharConteudo), 0);
    }
    if (SIT.carregando) { sec.append(el("p", { class: "h-nota" }, HubSite.t("t1333"))); return sec; }
    if (SIT.erro) { sec.append(el("p", { class: HubSite.t("t428") }, SIT.erro)); return sec; }
    if (!SIT.linhas || SIT.id !== s[HubSite.t("t2247")]) { sec.append(el("p", { class: "h-nota" }, HubSite.t("t1334"))); return sec; }
    const linhas = SIT.linhas, sem = SIT.semPreco || [], f = E.tabelaPrecos;
    const zz24 = SIT[HubSite.t("t1868")], canaisAtivos = zz46(zz24);
    const zz55 = (zz24 && numero(zz24[HubSite.t("t2248")]) !== null ? inteiro(zz24[HubSite.t("t2248")]) : "5") + "%";
    const trocarVisao = (v) => {
      if (f.visao === v) return;
      f.visao = v;
      const atual = $(HubSite.t("t149"));
      if (atual) trocarGuardandoBusca(atual, blocoTabelaPrecos());
    };
    const visaoPadrao = f.visao !== HubSite.t("t1335") && f.visao !== "giro";
    sec.append(el("div", { class: HubSite.t("t771"), role: "group", "aria-label": HubSite.t("t1336") },
      el("button", { type: "button", class: "h-botao" + (visaoPadrao ? " primario" : ""),
        "aria-pressed": visaoPadrao ? "true" : "false", onclick: () => trocarVisao("precos") }, HubSite.t("t1337")),
      el("button", { type: "button", class: "h-botao" + (f.visao === HubSite.t("t1335") ? " primario" : ""),
        "aria-pressed": f.visao === HubSite.t("t1335") ? "true" : "false", onclick: () => trocarVisao(HubSite.t("t1335")) },
        HubSite.t("t1338") + zz55 + ")"),
      el("button", { type: "button", class: "h-botao" + (f.visao === "giro" ? " primario" : ""),
        "aria-pressed": f.visao === "giro" ? "true" : "false", onclick: () => trocarVisao("giro") },
        "Giro & Triagem")));
    const marcas = marcasDaTabelaPrecos(linhas, sem);
    if (f.marca && !marcas.includes(f.marca)) f.marca = "";
    if (f.visao === "giro") {
      sec.append(blocoGiroETriagem(linhas, marcas, f));
      return sec;
    }
    const corpo = el("tbody", {}), rodape = el("div", { class: HubSite.t("t771") });
    const contagem = el("p", { class: "h-nota", "aria-live": "polite" });
    if (f.visao === HubSite.t("t1335")) {
      if (!canaisAtivos.length) {
        sec.append(el("p", { class: "h-nota" },
          HubSite.t("t1339")));
        return sec;
      }
      if (!canaisAtivos.some((ca) => ca.id === f.canal)) f.canal = canaisAtivos[0].id;
      const canalAtual = canaisAtivos.find((ca) => ca.id === f.canal) || canaisAtivos[0];
      const zz56 = linhas.length;
      const notaCanal = el("p", { class: "h-nota" });
      const atualizarNota = () => {
        const sel = canaisAtivos.find((ca) => ca.id === f.canal) || canaisAtivos[0];
        notaCanal.textContent = HubSite.t("t1340") + sel.rotulo + HubSite.t("t1341") + pct((zz24[HubSite.t("t2249")] || 0) / 100) +
          HubSite.t("t1342") + pct((sel[HubSite.t("t2250")] || 0) / 100) + HubSite.t("t1343") + brl(zz24[HubSite.t("t2251")]) +
          HubSite.t("t1344") + brl(sel[HubSite.t("t2252")]) + HubSite.t("t1345") + zz55 + HubSite.t("t1346") +
          inteiro(zz24[HubSite.t("t1987")]) + " · " + plural(sel[HubSite.t("t2225")], HubSite.t("t1347"), HubSite.t("t1348")) +
          " de " + inteiro(sel[HubSite.t("t2253")]) + " com preço.";
      };
      const zz57 = () => {
        const achados = zz47(linhas, f.busca, f.marca, f.canal, f[HubSite.t("t1867")]);
        const filtrado = !!(semAcento(f.busca).trim() || f.marca || f[HubSite.t("t1867")]);
        const vistos = f.todos || filtrado ? achados : achados.slice(0, LINHAS_TABELA_PRECOS);
        corpo.replaceChildren(...vistos.map((l) => {
          const m = (l[HubSite.t("t2224")] && l[HubSite.t("t2224")][f.canal]) || null;
          const zz7 = !!(m && m[HubSite.t("t2225")] === true);
          const precoTxt = m && numero(m.preco) !== null ? brlRedondo(m.preco) : "—";
          const zz58 = m && numero(m[HubSite.t("t2254")]) !== null ? brlRedondo(m[HubSite.t("t2254")]) : "—";
          const zz59 = m && numero(m[HubSite.t("t2255")]) !== null ? HubSite.t("t1349") + brl(m[HubSite.t("t2255")]) : null;
          return el("tr", {},
            el("td", {}, l.produto ? l.produto + " (" + l.sku + ")" : l.sku),
            el("td", {}, l.grade || "—"),
            el("td", { class: "h-num" }, inteiro(l.saldo)),
            el("td", { class: "h-num" }, ausente(l[HubSite.t("t46")]) ? "—" : brlRedondo(l[HubSite.t("t46")])),
            el("td", { class: "h-num" }, zz7 ? el("span", { class: HubSite.t("t1283") }, precoTxt) : precoTxt),
            el("td", { class: "h-num", title: zz59 }, zz58),
            el("td", { class: "h-num" }, zz49(m)),
            el("td", { class: "h-num" }, zz50(m)));
        }));
        if (!vistos.length) corpo.append(el("tr", {}, el("td", { colspan: "8" }, HubSite.t("t1350"))));
        contagem.textContent = filtrado ? plural(achados.length, "produto encontrado", "produtos encontrados") + " de " + inteiro(zz56) + "."
          : (vistos.length < zz56 ? "Os " + inteiro(vistos.length) + " primeiros de " + inteiro(zz56) + HubSite.t("t1351") : "");
        rodape.replaceChildren();
        if (!filtrado && zz56 > LINHAS_TABELA_PRECOS) {
          rodape.append(el("button", { type: "button", class: "h-botao", "aria-expanded": f.todos ? "true" : "false",
            onclick: () => { f.todos = !f.todos; zz57(); } }, f.todos ? HubSite.t("t1352") + inteiro(LINHAS_TABELA_PRECOS) + " primeiros"
            : "Mostrar os " + inteiro(zz56)));
        }
      };
      const buscaM = el("input", { type: "search", value: f.busca, placeholder: HubSite.t("t1295"), "aria-label": HubSite.t("t1353"),
        class: "h-campo", [HubSite.t("t152")]: "", oninput: (ev) => { f.busca = ev.target.value; zz57(); } });
      const marcaM = el("select", { class: "h-campo", "aria-label": HubSite.t("t1354"),
        onchange: (ev) => { f.marca = ev.target.value; zz57(); } },
        el("option", { value: "" }, HubSite.t("t1298")), marcas.map((m) => el("option", { value: m, selected: f.marca === m }, m)));
      const canalSel = el("select", { class: "h-campo", "aria-label": "Selecionar canal",
        onchange: (ev) => { f.canal = ev.target.value; atualizarNota(); zz57(); } },
        canaisAtivos.map((ca) => el("option", { value: ca.id, selected: f.canal === ca.id }, ca.rotulo)));
      const zz60 = el("label", { class: "h-campo", style: HubSite.t("t1322") },
        el("input", { type: "checkbox", checked: !!f[HubSite.t("t1867")], onchange: (ev) => { f[HubSite.t("t1867")] = ev.target.checked; zz57(); } }),
        HubSite.t("t1355") + zz55);
      atualizarNota();
      sec.append(notaCanal, el("div", { class: "h-filtros" }, buscaM, marcaM, canalSel, zz60), contagem,
        el("div", { class: "h-rolagem" }, el("table", { class: HubSite.t("t1305") },
          el("thead", {}, el("tr", {}, el("th", {}, "Produto"), el("th", {}, "Grade"), el("th", { class: "h-num" }, "Saldo"),
            el("th", { class: "h-num" }, HubSite.t("t47")), el("th", { class: "h-num" }, HubSite.t("t1356")),
            el("th", { class: "h-num" }, HubSite.t("t1357") + zz55 + " (R$ " + inteiro(zz24[HubSite.t("t1987")]) + ")"),
            el("th", { class: "h-num" }, HubSite.t("t1358")), el("th", { class: "h-num" }, HubSite.t("t1359")))), corpo)), rodape);
      zz57();
      return sec;
    }
    const total = linhas.length + sem.length;
    const preencher = () => {
      const achados = linhasDaTabelaPrecos(linhas, sem, f.busca, f.marca);
      const filtrado = !!(semAcento(f.busca).trim() || f.marca);
      const vistos = f.todos || filtrado ? achados : achados.slice(0, LINHAS_TABELA_PRECOS);
      corpo.replaceChildren(...vistos.map((l) => el("tr", {},
        el("td", {}, l.produto ? l.produto + " (" + l.sku + ")" : l.sku), el("td", {}, l.grade || "—"),
        el("td", { class: "h-num" }, inteiro(l.saldo)),
        el("td", { class: "h-num" }, ausente(l.preco) ? "—" : brlRedondo(l.preco)),
        el("td", { class: "h-num", title: (l.atacado && l.atacado.motivo) || (ausente(l.preco) ? HubSite.t("t1360") : null) }, celulaAtacado(l)),
        el("td", {}, celulaMl(l.canais, l)), el("td", {}, celulaSite(l.canais, l)))));
      if (!vistos.length) corpo.append(el("tr", {}, el("td", { colspan: "7" }, HubSite.t("t1350"))));
      contagem.textContent = filtrado ? plural(achados.length, "produto encontrado", "produtos encontrados") + " de " + inteiro(total) + "."
        : (vistos.length < total ? "Os " + inteiro(vistos.length) + " primeiros de " + inteiro(total) + HubSite.t("t1351") : "");
      rodape.replaceChildren();
      if (!filtrado && total > LINHAS_TABELA_PRECOS) {
        rodape.append(el("button", { type: "button", class: "h-botao", "aria-expanded": f.todos ? "true" : "false",
          onclick: () => { f.todos = !f.todos; preencher(); } }, f.todos ? HubSite.t("t1352") + inteiro(LINHAS_TABELA_PRECOS) + " primeiros"
          : "Mostrar os " + inteiro(total)));
      }
    };
    const busca = el("input", { type: "search", value: f.busca, placeholder: HubSite.t("t1295"), "aria-label": HubSite.t("t1361"),
      class: "h-campo", [HubSite.t("t152")]: "", oninput: (ev) => { f.busca = ev.target.value; preencher(); } });
    const marca = el("select", { class: "h-campo", "aria-label": HubSite.t("t1362"),
      onchange: (ev) => { f.marca = ev.target.value; preencher(); } },
      el("option", { value: "" }, HubSite.t("t1298")), marcas.map((m) => el("option", { value: m, selected: f.marca === m }, m)));
    sec.append(el("div", { class: "h-filtros" }, busca, marca), contagem,
      el("div", { class: "h-rolagem" }, el("table", { class: HubSite.t("t1305") },
        el("thead", {}, el("tr", {}, el("th", {}, "Produto"), el("th", {}, "Grade"), el("th", { class: "h-num" }, "Saldo"),
          el("th", { class: "h-num" }, "Loja"), el("th", { class: "h-num" }, "Atacado (calculado)"), el("th", {}, HubSite.t("t176")),
          el("th", {}, "Site"))), corpo)), rodape);
    preencher();
    return sec;
  }
  async function pedirDoInventario(tipo) {
    if (!E.dono || !TIPOS_DO_INVENTARIO.includes(tipo)) return { ok: false, motivo: HubSite.t("t1363") };
    if (!podePedir(tipo)) return { ok: false, motivo: aMaquina() + HubSite.t("t1364") };
    const motivo = precisaPrimeiro(tipo, null);
    if (motivo) return { ok: false, motivo: motivo };
    await pedir(tipo, null);
    const aviso = E.avisos[chavePedido(tipo, null)];
    return aviso ? { ok: false, motivo: aviso } : { ok: true };
  }
  function blocoResumoInventario() {
    const inv = E.est.inventario || {};
    return el("div", { id: HubSite.t("t148"), class: "h-pilha" }, resumoInventario(inv), blocoSituacao(inv.situacao || {}, inv),
      botoesDoInventario());
  }
  function painelAprovacao() {
    if (!E.dono) return null;
    if (!aprovacao) {
      if (!window.AprovacaoInv) return vazio(HubSite.t("t1365") + HubSite.MOTIVO + ".");
      const raiz = el("div", { id: "aprovacao" });
      aprovacao = raiz;
      try {
        aprovacaoApi = AprovacaoInv.montar(raiz, { embutida: true, pedir: pedirDoInventario,
          [HubSite.t("t2137")]: () => { const t = document.querySelector(".h-topo"); return t ? t.offsetHeight : 0; } });
      } catch (e) {
        aprovacao = vazio(HubSite.t("t1366") + ((e && e.message) || e) + HubSite.t("t1367"));
      }
    }
    return aprovacao;
  }
  function resumoInventario(inv) {
    if (inv.estado === HubSite.t("t232")) return vazio(HubSite.t("t1368"));
    if (inv.estado === "ilegivel") return vazio(HubSite.t("t1369") + inv.motivo);
    const fila = inv.fila;
    return el("section", { class: "h-bloco" }, el("h2", {}, HubSite.t("t229")),
      funilDoInventario(inv),
      fila ? null : el("p", { class: "h-nota" }, HubSite.t("t1370")),
      el("p", { class: inv[HubSite.t("t2256")] > 0 ? HubSite.t("t428") : "h-nota" },
        "Divergências abertas: " + inteiro(inv[HubSite.t("t2256")])),
      el("p", { class: "h-nota" }, HubSite.t("t1371") + dataHora(inv[HubSite.t("t2257")]) +
        (inv.codigo === 1 ? " · com erro" : "") + (inv.espera ? " · esperando: " + inv.espera : "")),
      linhaDoSistema(inv.sistema));
  }
  function funilDoInventario(inv) {
    const ol = el("ol", { class: "h-funil" });
    for (const [caminho, rotulo] of ETAPAS_FUNIL) {
      const v = caminho.split(".").reduce((o, k) => (o == null ? null : o[k]), inv);
      ol.append(el("li", { class: HubSite.t("t1372") + (v > 0 ? "" : HubSite.t("t1373")) },
        el("span", { class: HubSite.t("t1374") }, ausente(v) ? "—" : inteiro(v)), el("span", { class: HubSite.t("t1375") }, rotulo)));
    }
    return ol;
  }
  function linhaDoSistema(s) {
    if (!s) return null;
    if (s.estado === "DESLIGADO") return el("p", { class: "h-nota" }, HubSite.t("t1376") + (s.motivo || ""));
    const partes = [];
    partes.push(s[HubSite.t("t2246")] ? HubSite.t("t1377") + dataHora(s[HubSite.t("t2246")]) + (s.produtos != null ? " (" + inteiro(s.produtos) + " produtos)" : "")
                         : HubSite.t("t1378"));
    if (s[HubSite.t("t2258")] && s[HubSite.t("t2258")][HubSite.t("t2259")]) partes.push(HubSite.t("t1379") + s[HubSite.t("t2258")][HubSite.t("t2259")]);
    else if (s[HubSite.t("t2258")] && s[HubSite.t("t2258")].motivo) partes.push(HubSite.t("t1380") + s[HubSite.t("t2258")].motivo);
    const problema = s.estado !== "OK" || s.falha;
    return el("p", { class: problema ? HubSite.t("t721") : "h-nota" }, HubSite.t("t1381") + s.estado + "): " +
      partes.join(" · ") + (s.motivo ? " — " + s.motivo : "") + (s.falha ? HubSite.t("t1382") + s.falha.motivo : ""));
  }
  function blocoSituacao(s, inv) {
    if (s.estado === "ilegivel") return vazio(HubSite.t("t1383") + s.motivo);
    if (s.estado !== "ok" && (inv || {}).estado !== "ok") {
      return vazio(HubSite.t("t1384"));
    }
    if (s.estado === HubSite.t("t1284")) return vazio(HubSite.t("t1385"));
    if (s.estado !== "ok") return null;
    const exp = s.export || {}, pop = s.populacao || {}, me = s.mercado || {};
    const sec = el("section", { class: "h-bloco" }, el("h2", {}, HubSite.t("t1386")));
    const foto = el("span", { class: s[HubSite.t("t1894")] ? HubSite.t("t1387") : "" },
      (exp[HubSite.t("t2246")] ? HubSite.t("t1377") + dataHora(exp[HubSite.t("t2246")]) : HubSite.t("t1388") + dataCurta(exp.data)) +
      (s[HubSite.t("t1894")] ? " (" + plural(s[HubSite.t("t1895")], "dia", "dias") + ")" : ""));
    sec.append(el("p", { class: "h-nota" }, foto, " · ",
      me.estado === "ok" ? HubSite.t("t1389") + dataCurta(me[HubSite.t("t2260")]) : HubSite.t("t1390") + me.motivo));
    if (s.defasada) sec.append(el("p", { class: HubSite.t("t428") }, HubSite.t("t1391") +
      dataCurta(exp.data) + HubSite.t("t1392")));
    if (!s[HubSite.t("t2261")]) sec.append(el("p", { class: "h-nota" },
      HubSite.t("t1393")));
    sec.append(el("p", { class: "h-nota" }, plural(pop[HubSite.t("t2262")], HubSite.t("t1394"), HubSite.t("t1395")) + " · " +
      inteiro(pop[HubSite.t("t2253")]) + " com preço · " + inteiro(pop[HubSite.t("t1878")]) + HubSite.t("t1396")));
    sec.append(linhaCanais(s));
    if (SIT.aberto === ZZ61) sec.append(el("div", { class: "h-rolagem" }, listaSituacao(s, "canais", "ml")));
    sec.append(destaqueDoInventario(s));
    for (const [g, rotulo, status] of SITUACAO_GRUPOS) sec.append(grupoSituacao(s, g, rotulo, status));
    const at = (s.grupos || {}).atacado || {};
    sec.append(el("p", { class: "h-nota" }, HubSite.t("t1397") + (at.motivo || "sem leitura")));
    return sec;
  }
  function destaqueDoInventario(s) {
    const zz62 = (s.grupos || {})[HubSite.t("t46")] || {};
    if (zz62.estado !== "ok") return null;
    const nomes = Object.fromEntries(ZZ1);
    const itens = ZZ2.map((chave) => {
      const v = (zz62.status || {})[chave] || {};
      if (!(v.skus > 0)) return null;
      const id = HubSite.t("t1398") + chave;
      return el("button", { type: "button", class: HubSite.t("t1399") + (chave === HubSite.t("t32") ? "erro" : "sinal"),
        "aria-expanded": String(SIT.aberto === id), onclick: () => abrirStatus(s, id) },
        el("span", { class: HubSite.t("t1400") }, nomes[chave]),
        el("span", { class: HubSite.t("t1401") }, plural(v.skus, "SKU", "SKUs") + " · " + brlRedondo(v[HubSite.t("t2263")])),
        el("span", { class: HubSite.t("t1402") }, HubSite.t("t1403")));
    }).filter(Boolean);
    if (!itens.length) return el("p", { class: "h-nota" }, HubSite.t("t1404"));
    return el("div", { class: HubSite.t("t1405") }, itens);
  }
  const ZZ61 = "canais|ml";
  function linhaCanais(s) {
    const c = s.canais;
    if (!c) return el("p", { class: "h-nota" }, HubSite.t("t1406"));
    const quando = HubSite.t("t1407") + dataHora(c[HubSite.t("t2243")]) + " · " + inteiro(c[HubSite.t("t2264")]) +
      HubSite.t("t1408");
    if (!(c[HubSite.t("t2265")] > 0)) return el("p", { class: "h-nota" }, quando + HubSite.t("t1409") +
      (c[HubSite.t("t2266")] > 0 ? " (" + plural(c[HubSite.t("t2266")], HubSite.t("t1410"), HubSite.t("t1411")) + HubSite.t("t1412") : ""));
    const aberto = SIT.aberto === ZZ61;
    return el("p", { class: HubSite.t("t428") }, quando,
      el("button", { type: "button", class: "h-link", "aria-expanded": String(aberto), onclick: () => abrirStatus(s, ZZ61) },
        (aberto ? "▾ " : "▸ ") + plural(c[HubSite.t("t2265")], "SKU", "SKUs") + HubSite.t("t1413") +
        plural(c[HubSite.t("t2267")], "anúncio", "anúncios") + ")"));
  }
  function contraLoja(v, loja) {
    const n = numero(v), p = numero(loja);
    return brlRedondo(n) + (n !== null && p ? " (" + (n >= p ? "+" : "") + pct(n / p - 1) + ")" : "");
  }
  function celulaSite(c, l) {
    if (!c || ausente(c.site)) return "—";
    return contraLoja(c.site, l.preco) + (!ausente(c[HubSite.t("t2268")]) && Math.abs(c[HubSite.t("t2268")] - c.site) > 0.005 ? " · hoje " + brlRedondo(c[HubSite.t("t2268")]) : "");
  }
  function celulaMl(c, l) {
    if (!c) return "—";
    if (!(c[HubSite.t("t2269")] > 0)) return c[HubSite.t("t2270")] > 0 ? "só pausado" : "sem anúncio";
    const faixa = c[HubSite.t("t2271")] > c[HubSite.t("t2272")] + 0.005 ? brlRedondo(c[HubSite.t("t2272")]) + "–" + brlRedondo(c[HubSite.t("t2271")]) + " (" + plural(c[HubSite.t("t2269")], "anúncio", "anúncios") + ")"
      : contraLoja(c[HubSite.t("t2272")], l.preco);
    return c[HubSite.t("t2273")] > 0 ? el("span", { class: HubSite.t("t1387") }, faixa + " · " +
      plural(c[HubSite.t("t2273")], HubSite.t("t1414"), HubSite.t("t1414"))) : faixa;
  }
  function grupoSituacao(s, g, rotulo, status) {
    const grupo = (s.grupos || {})[g] || {};
    const caixa = el("div", { class: HubSite.t("t1415") }, el("h3", {}, rotulo));
    if (grupo.estado !== "ok") { caixa.append(el("p", { class: HubSite.t("t721") }, "Ilegível: " + grupo.motivo)); return caixa; }
    if (grupo.motivo) caixa.append(el("p", { class: HubSite.t("t428") }, grupo.motivo));
    const tab = el("table", { class: "h-tabela" }, el("thead", {}, el("tr", {}, el("th", {}, "Status"),
      el("th", { class: "h-num" }, "SKUs"), el("th", { class: "h-num" }, "un."), el("th", { class: "h-num" }, HubSite.t("t1416")))));
    const corpo = el("tbody", {});
    for (const [chave, nome] of status) {
      const v = (grupo.status || {})[chave] || {};
      const alarme = STATUS_ALARME.indexOf(chave) >= 0 && v.skus > 0;
      const id = g + "|" + chave;
      const aberto = SIT.aberto === id;
      corpo.append(el("tr", { class: alarme ? "sinal" : "" },
        el("td", {}, v.skus > 0 ? el("button", { type: "button", class: "h-link", "aria-expanded": String(aberto),
          onclick: () => abrirStatus(s, id) }, (aberto ? "▾ " : "▸ ") + nome)
          : nome + (chave === HubSite.t("t32") ? " — nenhum" : "")),
        el("td", { class: "h-num" }, inteiro(v.skus)), el("td", { class: "h-num" }, inteiro(v.unidades)),
        el("td", { class: "h-num" }, brlRedondo(v[HubSite.t("t2263")]))));
      if (aberto) corpo.append(el("tr", {}, el("td", { colspan: "4" }, listaSituacao(s, g, chave))));
    }
    tab.append(corpo);
    caixa.append(el("div", { class: "h-rolagem" }, tab));
    return caixa;
  }
  async function abrirStatus(s, id) {
    const daOutraFoto = SIT.pedido !== s[HubSite.t("t2247")];
    SIT.aberto = SIT.aberto === id && !daOutraFoto ? null : id;
    if (SIT.aberto && (daOutraFoto || SIT.id !== s[HubSite.t("t2247")]) && !SIT.carregando) await carregarListaSituacao(s[HubSite.t("t2247")], s.lista);
    desenharConteudo();
  }
  async function carregarListaSituacao(id, copia) {
    SIT.carregando = true; SIT.erro = null; SIT.linhas = null; SIT.semPreco = null; SIT[HubSite.t("t1868")] = null;
    SIT[HubSite.t("t1869")] = null; SIT[HubSite.t("t1870")] = null; SIT[HubSite.t("t1871")] = null; SIT.id = null; SIT.pedido = id;
    desenharConteudo();
    const erroDaCopia = typeof copia === "string" && copia.indexOf("erro") === 0
      ? aMaquina(true) + HubSite.t("t1417") + copia + HubSite.t("t1418")
      : null;
    try {
      const q = HubSite.t("t121") + DriveInv.aspas(PASTAS.estado) + HubSite.t("t122") + DriveInv.aspas(ARQUIVO_SITUACAO) + "'";
      const achados = (await DriveInv.buscar(q)).sort(maisNovoPrimeiro);
      if (!achados.length) { SIT.erro = erroDaCopia || HubSite.t("t1419"); return; }
      const lido = JSON.parse(await DriveInv.lerTexto(achados[0].id));
      if (!lido || lido[HubSite.t("t2247")] !== id) { SIT.erro = erroDaCopia || HubSite.t("t1420"); return; }
      SIT.linhas = Array.isArray(lido.linhas) ? lido.linhas : [];
      SIT.semPreco = Array.isArray(lido[HubSite.t("t2274")]) ? lido[HubSite.t("t2274")] : [];
      SIT[HubSite.t("t1868")] = lido[HubSite.t("t2275")] || null;
      SIT[HubSite.t("t1869")] = lido[HubSite.t("t2276")] || null;
      SIT[HubSite.t("t1870")] = lido[HubSite.t("t2277")] || null;
      SIT[HubSite.t("t1871")] = lido[HubSite.t("t2278")] || null;
      SIT.id = id;
    } catch (e) {
      SIT.erro = e instanceof SyntaxError ? HubSite.t("t1421") + e.message + ")." : HubSite.t("t1422") + DriveInv.explicar(e);
    } finally {
      SIT.carregando = false;
    }
  }
  function listaSituacao(s, g, chave) {
    if (SIT.carregando) return el("p", { class: "h-nota" }, HubSite.t("t1423"));
    if (SIT.pedido !== s[HubSite.t("t2247")]) return el("p", { class: "h-nota" }, HubSite.t("t1424"));
    if (SIT.erro) return el("p", { class: HubSite.t("t428") }, SIT.erro);
    if (!SIT.linhas || SIT.id !== s[HubSite.t("t2247")]) return el("p", { class: "h-nota" }, HubSite.t("t1425"));
    const canais = g === "canais";
    const distMl = (l) => { const c = l.canais || {}; return numero(c[HubSite.t("t2272")]) !== null && numero(l[HubSite.t("t46")]) ? (c[HubSite.t("t2272")] / l[HubSite.t("t46")] - 1) * 100 : null; };
    const distDe = (l) => canais ? distMl(l) : numero((l[HubSite.t("t2279")] || {})[g]);
    const dist = (l) => { const d = distDe(l); return d === null ? -1 : Math.abs(d); };
    const sel = SIT.linhas.filter((l) => canais ? ((l.canais || {})[HubSite.t("t2273")] > 0) : (l.status || {})[g] === chave)
      .sort((a, b) => dist(b) - dist(a));
    const zz63 = (l) => canais ? HubSite.t("t1426") + brlRedondo(l[HubSite.t("t46")])
      : g === HubSite.t("t46") ? (chave === HubSite.t("t32") ? HubSite.t("t1426") + brlRedondo(l[HubSite.t("t46")]) : HubSite.t("t1427") + brlRedondo(l[HubSite.t("t2254")]))
      : g === "mercado" ? (ausente(l[HubSite.t("t1489")]) ? ((l.motivo || {}).mercado || "—") : HubSite.t("t1428") + brlRedondo(l[HubSite.t("t1489")]) +
        (l.causa ? " (" + (ROTULO_CAUSA[l.causa] || l.causa) + ")" : ""))
      : ((l.escada || {}).vizinho ? "vizinho " + l.escada.vizinho : "—");
    return el("table", { class: "h-tabela" },
      el("thead", {}, el("tr", {}, ...["Produto", "Grade", "Saldo", "Preço", HubSite.t("t47"), HubSite.t("t1429"), "Mercado", "Site", "ML", HubSite.t("t1430"), "Distância"]
        .map((t) => el("th", {}, t)))),
      el("tbody", {}, sel.map((l) => el("tr", {},
        el("td", {}, (l.produto ? l.produto + " (" + l.sku + ")" : l.sku) + ((l.marcas || []).length ? " · " + l.marcas.join(", ") : "")),
        el("td", {}, l.grade || "—"), el("td", { class: "h-num" }, inteiro(l.saldo)),
        el("td", { class: "h-num" }, brlRedondo(l.preco)), el("td", { class: "h-num" }, brlRedondo(l[HubSite.t("t46")])),
        el("td", { class: "h-num" }, ausente(l[HubSite.t("t2280")]) ? "—" : pct(l[HubSite.t("t2280")] / 100)),
        el("td", {}, l.mercado ? brlRedondo(l.mercado.preco) + " · " + (l.mercado.loja || HubSite.t("t1431")) + " · " +
          dataCurta(l.mercado.data) : "—"),
        el("td", {}, celulaSite(l.canais, l)), el("td", {}, celulaMl(l.canais, l)),
        el("td", {}, zz63(l)),
        el("td", { class: "h-num" }, distDe(l) === null ? "—" : pct(distDe(l) / 100))))));
  }
  const ETAPAS_NEGOCIACAO = [["recebida", "Lista recebida"], ["analisada", "Analisada"], ["proposta", "Proposta enviada"],
                             ["aceite", "Aceite"], ["faturada", "Faturada (NF)"], ["encerrada", HubSite.t("t1432")]];
  const ROTULO_ATUALIZACAO = { ok: "Em dia", rodando: "Atualizando agora", falhou: HubSite.t("t1433"),
                               [HubSite.t("t2281")]: HubSite.t("t1434"), desligado: HubSite.t("t1435"), ilegivel: "Estado ilegível" };
  const PAINEL_NEGOCIACAO = HubSite.t("t1436");
  function abaNegociacao() {
    const n = E.est.negociacao || {};
    const wrap = el("div", { class: "h-pilha" });
    const classe = n.estado === "ok" ? "h-msg" : n.estado === "rodando" ? "h-msg" : HubSite.t("t428");
    wrap.append(el("p", { class: classe }, (ROTULO_ATUALIZACAO[n.estado] || n.estado || HubSite.t("t1437")) +
      (n.estado === "rodando" && n[HubSite.t("t2282")] ? " desde " + dataHora(n[HubSite.t("t2282")]) : "") +
      (n[HubSite.t("t2283")] ? (n.estado === "rodando" ? HubSite.t("t1438") : HubSite.t("t1439")) + dataHora(n[HubSite.t("t2283")]) : "") +
      (n.estado === "falhou" && n[HubSite.t("t2284")] ? " · tentativa de " + dataHora(n[HubSite.t("t2284")]) : "") +
      (n.motivo ? " · " + n.motivo : "")));
    wrap.append(el("p", { class: "h-nota" }, HubSite.t("t1440") +
      HubSite.t("t1441")));
    resumoNegociacao(n, wrap);
    const lotes = n.lotes || [];
    if (!lotes.length) {
      if (n.estado === "ok") wrap.append(vazio(HubSite.t("t1442")));
    } else {
      const pe = n[HubSite.t("t2285")] || {};
      const etapas = ETAPAS_NEGOCIACAO.filter(([id]) => pe[id]).map(([id, rot]) => inteiro(pe[id]) + " " + rot.charAt(0).toLowerCase() + rot.slice(1));
      if (etapas.length) wrap.append(el("p", { class: "h-nota" }, HubSite.t("t1443") + etapas.join(" · ") + "."));
      const parados = n.parados || [];
      if (parados.length) wrap.append(el("section", { class: "h-bloco" }, el("h2", {}, "Parados"),
        n.resumo ? el("p", { class: "h-nota" }, frasesParadosNegociacao(n.resumo)) : null,
        el("ul", {}, parados.map((l) => el("li", {}, l.lote + " · " + l.parado)))));
      wrap.append(el("details", { class: HubSite.t("t1274") }, el("summary", {}, HubSite.t("t1444") + inteiro(lotes.length) + ")"),
        el("div", { class: "h-rolagem" }, el("table", { class: "h-tabela" },
          el("thead", {}, el("tr", {}, ...["Lote", "Fornecedor", "Data", "Etapa", "Ofertado", "Proposto", "Aceito", "Comprado", "Valor comprado", "Parado"]
            .map((t) => el("th", {}, t)))),
          el("tbody", {}, lotes.map((l) => el("tr", {},
            el("td", {}, l.lote), el("td", {}, l.fornecedor ? nomeFornecedor(l.fornecedor) : "—"), el("td", {}, dataCurta(l[HubSite.t("t2132")])),
            el("td", {}, etapaDoLoteNegociacao(l)), el("td", { class: "h-num" }, inteiro(l[HubSite.t("t1494")])),
            el("td", { class: "h-num" }, inteiro(l[HubSite.t("t2286")])), el("td", { class: "h-num" }, inteiro(l[HubSite.t("t1498")])),
            el("td", { class: "h-num" }, inteiro(l[HubSite.t("t1499")])), el("td", { class: "h-num" }, brlRedondo(l[HubSite.t("t2216")])),
            el("td", {}, l.parado || "—"))))))));
    }
    funilNegociacao(n, wrap);
    wrap.append(el("div", { class: HubSite.t("t771") },
      el("a", { class: "h-botao", href: PAINEL_NEGOCIACAO, target: "_blank", rel: "noopener" }, HubSite.t("t1445"))));
    return wrap;
  }
  function faixaCompraAjustada(f, zz63) {
    if (f.erro) return el("p", { class: HubSite.t("t428") }, nomeFornecedor(f.fornecedor) + HubSite.t("t1446") + f.erro + ").");
    const r = numero(f[HubSite.t("t2287")]), v = numero(f[HubSite.t("t2288")]);
    const velho = r === null || v === null || r > zz63 || v > zz63;
    const idade = (h) => (h === null ? "sem dado" : inteiro(h) + " h");
    return el("p", { class: velho ? HubSite.t("t721") : HubSite.t("t1256") },
      nomeFornecedor(f.fornecedor) + " · " + (f.lote || HubSite.t("t1447")) + " · " + dataHora(f[HubSite.t("t1856")]) +
      HubSite.t("t1448") + idade(r) + ", vendas com " + idade(v) +
      (velho ? HubSite.t("t1449") + inteiro(zz63) + HubSite.t("t1450") : " · dentro das " + inteiro(zz63) + " h") +
      (f[HubSite.t("t2061")] ? " · " + f[HubSite.t("t2061")] : ""));
  }
  const ARQUIVO_FORNECEDORES = HubSite.t("t1451");
  const FORN = { pedido: null, carregando: false, erro: null, erroModulo: null, doc: null, escolha: { fornecedor: HubSite.t("t1452") } };
  const ARQUIVO_GASTOS = "gastos.json", VERSAO_GASTOS = HubSite.t("t1818");
  const GASTOS = { carregando: false, erro: null, doc: null, lotes: {} };
  async function carregarGastos() {
    GASTOS.carregando = true; GASTOS.erro = null;
    try {
      const doc = await lerDoCiclo(ARQUIVO_GASTOS);
      if (doc && doc.versao !== VERSAO_GASTOS) { GASTOS.doc = null; GASTOS.erro = HubSite.t("t1453") + String(doc.versao) + ")."; }
      else {
        if (!doc || !GASTOS.doc || doc[HubSite.t("t2198")] !== GASTOS.doc[HubSite.t("t2198")]) GASTOS.lotes = {};
        GASTOS.doc = doc;
      }
    } catch (e) { GASTOS.doc = null; GASTOS.erro = erroDeLeitura(e, HubSite.t("t1454")); }
    GASTOS.carregando = false;
  }
  async function carregarLoteGastos(linha) {
    const lote = linha.lote;
    if (GASTOS.lotes[lote] && (GASTOS.lotes[lote].doc || GASTOS.lotes[lote].carregando)) return;
    GASTOS.lotes[lote] = { carregando: true, doc: null, erro: null };
    try {
      const doc = await lerDoCiclo(linha.detalhe);
      if (!doc) GASTOS.lotes[lote].erro = HubSite.t("t1211") + linha.detalhe + HubSite.t("t1455");
      else if (doc.versao !== VERSAO_GASTOS) GASTOS.lotes[lote].erro = HubSite.t("t1213") + String(doc.versao) + ").";
      else GASTOS.lotes[lote].doc = doc;
    } catch (e) { GASTOS.lotes[lote].erro = erroDeLeitura(e, HubSite.t("t1214")); }
    GASTOS.lotes[lote].carregando = false;
    if (E.aba === "fornecedores") desenharConteudo();
  }
  const ZZ64 = HubSite.t("t1456"), ZZ65 = HubSite.t("t1818");
  const ZZ66 = { carregando: false, erro: null, doc: null, lotes: {} };
  async function zz67() {
    ZZ66.carregando = true; ZZ66.erro = null;
    try {
      const doc = await lerDoCiclo(ZZ64);
      if (doc && doc.versao !== ZZ65) { ZZ66.doc = null; ZZ66.erro = HubSite.t("t1457") + String(doc.versao) + ")."; }
      else {
        if (!doc || !ZZ66.doc || doc[HubSite.t("t2198")] !== ZZ66.doc[HubSite.t("t2198")]) ZZ66.lotes = {};
        ZZ66.doc = doc;
      }
    } catch (e) { ZZ66.doc = null; ZZ66.erro = erroDeLeitura(e, HubSite.t("t1458")); }
    ZZ66.carregando = false;
  }
  async function zz68(linha) {
    const lote = linha.lote;
    if (ZZ66.lotes[lote] && (ZZ66.lotes[lote].doc || ZZ66.lotes[lote].carregando)) return;
    ZZ66.lotes[lote] = { carregando: true, doc: null, erro: null };
    try {
      const doc = await lerDoCiclo(linha.detalhe);
      if (!doc) ZZ66.lotes[lote].erro = HubSite.t("t1211") + linha.detalhe + HubSite.t("t1459");
      else if (doc.versao !== ZZ65) ZZ66.lotes[lote].erro = HubSite.t("t1213") + String(doc.versao) + ").";
      else ZZ66.lotes[lote].doc = doc;
    } catch (e) { ZZ66.lotes[lote].erro = erroDeLeitura(e, HubSite.t("t1214")); }
    ZZ66.lotes[lote].carregando = false;
    if (E.aba === "fornecedores") desenharConteudo();
  }
  let cargaFornecedores = null;
  function carregarModuloFornecedores() {
    if (window.Fornecedores && typeof window.Fornecedores.desenhar === "function") return Promise.resolve();
    if (!cargaFornecedores) {
      cargaFornecedores = new Promise((ok, falha) => {
        const s = document.createElement("script");
        s.src = "fornecedores.js";
        s.onload = () => (window.Fornecedores && typeof window.Fornecedores.desenhar === "function" ? ok() : falha(new Error(HubSite.t("t1460"))));
        s.onerror = () => falha(new Error(HubSite.t("t1461")));
        document.head.append(s);
      }).catch((e) => { cargaFornecedores = null; throw e; });
    }
    return cargaFornecedores;
  }
  async function carregarFornecedores(chave) {
    FORN.pedido = chave; FORN.carregando = true; FORN.erro = null; FORN.erroModulo = null;
    try {
      await carregarModuloFornecedores();
    } catch (e) { FORN.erroModulo = HubSite.t("t1462") + e.message + "."; }
    try {
      FORN.doc = await lerDoEstado(ARQUIVO_FORNECEDORES);
      if (!FORN.doc) FORN.erro = HubSite.t("t1463");
    } catch (e) { FORN.doc = null; FORN.erro = erroDeLeitura(e, HubSite.t("t1464")); }
    await carregarGastos();
    await zz67();
    FORN.carregando = false;
    desenharConteudo();
  }
  function abaFornecedores() {
    const chave = String(E.est[HubSite.t("t1856")] || "").slice(0, 13);
    if (FORN.pedido !== chave && !FORN.carregando) carregarFornecedores(chave);
    const wrap = el("div", { class: "h-pilha" });
    if (E.est[HubSite.t("t2068")]) wrap.append(el("section", { class: "h-bloco", id: HubSite.t("t1465") }, blocoForaDaCompra(E.est[HubSite.t("t2068")])));
    if (FORN.carregando && !FORN.doc) { wrap.append(el("p", { class: "h-nota" }, "Carregando…")); return wrap; }
    if (FORN.erroModulo) {
      wrap.append(el("p", { class: HubSite.t("t428") }, FORN.erroModulo),
        el("div", { class: HubSite.t("t771") }, el("button", { type: "button", class: "h-botao",
          onclick: () => { FORN.pedido = null; desenharConteudo(); } }, HubSite.t("t1466"))));
      return wrap;
    }
    if (FORN.erro) wrap.append(el("p", { class: HubSite.t("t428") }, FORN.erro));
    if (!FORN.doc || !window.Fornecedores) return wrap;
    const ctx = { el, svg, brl, brlRedondo, pct, inteiro, decimal, dataCurta, dataHora, nomeFornecedor, tabelaOuFrase,
      faixaCompraAjustada, compraAjustada: E.est[HubSite.t("t2289")],
      gastos: { carregando: GASTOS.carregando, erro: GASTOS.erro, doc: GASTOS.doc, lotes: GASTOS.lotes, abrirLote: carregarLoteGastos },
      [HubSite.t("t1335")]: { carregando: ZZ66.carregando, erro: ZZ66.erro, doc: ZZ66.doc, lotes: ZZ66.lotes, abrirLote: zz68 },
      aoMudar: (escolha) => { FORN.escolha = escolha; desenharConteudo(); },
      guardar: (escolha) => { FORN.escolha = escolha; }, lembrar: lembrarDetalhes };
    wrap.append(lembrarDetalhes(window.Fornecedores.desenhar(FORN.doc, ctx, FORN.escolha)));
    return wrap;
  }
  const ARQUIVO_COMPRAS_SKYTECH = HubSite.t("t1467");
  const CSKY = { pedido: null, carregando: false, erro: null, erroModulo: null, doc: null,
    escolha: { canal: "", tipo: "", fornecedor: "", semana: false } };
  let cargaComprasSkytech = null;
  function carregarModuloComprasSkytech() {
    if (window.ComprasSkytech && typeof window.ComprasSkytech.desenhar === "function") return Promise.resolve();
    if (!cargaComprasSkytech) {
      cargaComprasSkytech = new Promise((ok, falha) => {
        const s = document.createElement("script");
        s.src = HubSite.t("t1468");
        s.onload = () => (window.ComprasSkytech && typeof window.ComprasSkytech.desenhar === "function" ? ok() : falha(new Error(HubSite.t("t1469"))));
        s.onerror = () => falha(new Error(HubSite.t("t1470")));
        document.head.append(s);
      }).catch((e) => { cargaComprasSkytech = null; throw e; });
    }
    return cargaComprasSkytech;
  }
  async function carregarComprasSkytech(chave) {
    CSKY.pedido = chave; CSKY.carregando = true; CSKY.erro = null; CSKY.erroModulo = null;
    try {
      await carregarModuloComprasSkytech();
    } catch (e) { CSKY.erroModulo = HubSite.t("t1462") + e.message + "."; }
    try {
      CSKY.doc = await lerDoEstado(ARQUIVO_COMPRAS_SKYTECH);
      if (!CSKY.doc) CSKY.erro = HubSite.t("t1471");
    } catch (e) { CSKY.doc = null; CSKY.erro = erroDeLeitura(e, HubSite.t("t1472")); }
    CSKY.carregando = false;
    desenharConteudo();
  }
  function abaCompraAjustada() {
    const chave = String(E.est[HubSite.t("t1856")] || "").slice(0, 13);
    if (CSKY.pedido !== chave && !CSKY.carregando) carregarComprasSkytech(chave);
    const wrap = el("div", { class: "h-pilha" });
    const tentar = () => el("div", { class: HubSite.t("t771") }, el("button", { type: "button", class: "h-botao",
      onclick: () => { CSKY.pedido = null; desenharConteudo(); } }, HubSite.t("t1466")));
    if (CSKY.carregando && !CSKY.doc) { wrap.append(el("p", { class: "h-nota" }, "Carregando…")); return wrap; }
    if (CSKY.erroModulo) { wrap.append(el("p", { class: HubSite.t("t428") }, CSKY.erroModulo), tentar()); return wrap; }
    if (CSKY.erro) { wrap.append(el("p", { class: HubSite.t("t428") }, CSKY.erro), tentar()); return wrap; }
    if (!CSKY.doc || !window.ComprasSkytech) return wrap;
    const ctx = { el, brl, brlRedondo, inteiro, decimal, dataCurta, dataHora, nomeFornecedor, tabelaOuFrase,
      aoMudar: (escolha) => { CSKY.escolha = escolha; desenharConteudo(); },
      guardar: (escolha) => { CSKY.escolha = escolha; }, lembrar: lembrarDetalhes };
    wrap.append(lembrarDetalhes(window.ComprasSkytech.desenhar(CSKY.doc, ctx, CSKY.escolha)));
    return wrap;
  }
  function resumoNegociacao(n, wrap) {
    const fs = (n.fornecedores || []).filter((f) => f && f.fornecedor);
    if (!fs.length) return;
    const destaque = (rotulo, valor) => el("div", { class: "h-destaque" }, el("span", {}, rotulo), el("strong", {}, valor));
    const frase = fraseResumoNegociacao(n.resumo);
    const cartoes = fs.map((f) => el("article", { class: "h-cartao" },
      el("div", { class: HubSite.t("t764") }, el("div", { class: HubSite.t("t1094") }, icone("caixa"), el("h3", {}, nomeFornecedor(f.fornecedor)))),
      el("div", { class: HubSite.t("t1473") }, destaque("Comprado", brlRedondo(f[HubSite.t("t2216")])), destaque("Aparelhos", inteiro(f[HubSite.t("t1499")]))),
      el("dl", { class: "h-numeros" },
        par(HubSite.t("t1474"), inteiro(f[HubSite.t("t2290")]) + " de " + inteiro(f.lotes)),
        par(HubSite.t("t1475"), pct(f[HubSite.t("t2291")])),
        par(HubSite.t("t1476"), pct(f[HubSite.t("t2292")])),
        par(HubSite.t("t1477"), pct(f[HubSite.t("t2293")])),
        par(HubSite.t("t1478"), pct(convCompradoSobreSugerido(n, f.fornecedor))),
        par(HubSite.t("t1479"), f[HubSite.t("t2294")] ? dataCurta(f[HubSite.t("t2294")]) : "nenhum"))));
    wrap.append(el("section", { class: "h-bloco" }, el("h2", {}, HubSite.t("t1480")), el("p", {}, frase),
      el("div", { class: "h-grade" }, ...cartoes)));
  }
  function fraseResumoNegociacao(r) {
    if (!r) return HubSite.t("t1481");
    return HubSite.t("t1482") + brlRedondo(r[HubSite.t("t2216")]) + " comprados em " + inteiro(r[HubSite.t("t1499")]) + " aparelhos, " +
      pct(r[HubSite.t("t2295")]) + HubSite.t("t1483") +
      (r[HubSite.t("t2296")] ? "; " + nomeFornecedor(r[HubSite.t("t2296")]) + " leva " + pct(r[HubSite.t("t2297")]) + " do valor" : "") +
      (r.parados ? ". " + frasesParadosNegociacao(r) : ".");
  }
  function nomeFornecedor(f) { const t = String(f || ""); return t.charAt(0) + t.slice(1).toLowerCase(); }
  function convCompradoSobreSugerido(n, fornecedor) {
    const f = (n.funil || []).find((x) => !x.mes && x.fornecedor === fornecedor);
    return f ? f[HubSite.t("t2298")] : null;
  }
  function frasesParadosNegociacao(r) {
    r = r || {};
    if (!r.parados) return "";
    const doFornecedor = r[HubSite.t("t2299")] || 0;
    const nosso = r[HubSite.t("t2300")] || 0;
    const total = plural(r.parados, "lote parado", "lotes parados");
    if (!nosso) return total + HubSite.t("t1484");
    if (!doFornecedor) return total + HubSite.t("t1485");
    return total + ": " + inteiro(doFornecedor) + HubSite.t("t1486") + inteiro(nosso) +
      HubSite.t("t1487");
  }
  function etapaDoLoteNegociacao(l) {
    if (l.etapa === "proposta" && /sem envio comprovado/.test(l.parado || "")) return HubSite.t("t1488");
    const rot = Object.fromEntries(ETAPAS_NEGOCIACAO);
    return rot[l.etapa] || l.etapa || "—";
  }
  function textoNegociacao(t) {
    return String(t || "").split(HubSite.t("t1489")).join(HubSite.t("t1490")).replace(/reconstruida/g, "reconstruída")
      .replace(/analise/g, "análise").replace(/\(citada\)/g, HubSite.t("t1491"));
  }
  function zz44(s) {
    return { comprovada: "Comprovada", reconstruida: HubSite.t("t1492"), citada: HubSite.t("t1493") }[s] || (s ? textoNegociacao(s) : "—");
  }
  const ETAPAS_FUNIL_COMPRA = [["lista", "Lista recebida", HubSite.t("t1494")], ["analise", "Analisada", HubSite.t("t1495")],
    [HubSite.t("t1489"), HubSite.t("t1496"), HubSite.t("t1497")], ["aceite", "Aceita", HubSite.t("t1498")], ["compra", "Comprada (NF)", HubSite.t("t1499")]];
  function funilNegociacao(n, wrap) {
    const funil = (n.funil || []).filter((f) => !f.mes);
    if (!funil.length) return;
    const linhas = [];
    for (const f of funil) {
      const pe = f[HubSite.t("t2301")] || {};
      ETAPAS_FUNIL_COMPRA.forEach(([id, rot, un], i) => linhas.push(el("tr", {},
        el("td", {}, i ? "" : nomeFornecedor(f.fornecedor)), el("td", {}, rot),
        el("td", { class: "h-num" }, inteiro(pe[id] || 0) + (id === HubSite.t("t1489") ? " (" + inteiro(pe[HubSite.t("t2302")] || 0) + " comprovadas)" : "")),
        el("td", { class: "h-num" }, inteiro(f[un])),
        el("td", { class: "h-num" }, id === "compra" ? brlRedondo(f[HubSite.t("t2216")]) : id === HubSite.t("t1489") ? brlRedondo(f[HubSite.t("t2214")]) : id === "lista" ? brlRedondo(f[HubSite.t("t2211")]) : "—"))));
      if (f[HubSite.t("t2303")]) linhas.push(el("tr", { class: "sinal" }, el("td", {}, ""), el("td", {}, HubSite.t("t1500")),
        el("td", { class: "h-num" }, inteiro((f[HubSite.t("t2304")] || []).length) + " NFs"),
        el("td", { class: "h-num" }, inteiro(f[HubSite.t("t2303")])), el("td", { class: "h-num" }, brlRedondo(f[HubSite.t("t2305")]))));
    }
    wrap.append(el("details", { class: HubSite.t("t1274") }, el("summary", {}, HubSite.t("t1501")),
      el("p", { class: "h-nota" }, HubSite.t("t1502") +
        HubSite.t("t1503")),
      tabelaOuFrase(el("div", { class: "h-rolagem" }, el("table", { class: "h-tabela" },
        el("thead", {}, el("tr", {}, ...["Fornecedor", "Etapa", "Lotes", "Unidades", "Valor"].map((t) => el("th", {}, t)))),
        el("tbody", {}, linhas))), HubSite.t("t1504"))));
    const lac = (n[HubSite.t("t2210")] || []).filter((l) => (l.lacunas || []).length);
    if (lac.length) wrap.append(el("details", { class: HubSite.t("t1274") }, el("summary", {}, HubSite.t("t1505") + inteiro(lac.length) + ")"),
      el("div", { class: "h-rolagem" }, el("table", { class: "h-tabela" },
        el("thead", {}, el("tr", {}, ...["Lote", "Comprado", "Valor", HubSite.t("t1324"), "Lacuna"].map((t) => el("th", {}, t)))),
        el("tbody", {}, lac.map((l) => el("tr", {},
          el("td", {}, l.lote), el("td", { class: "h-num" }, inteiro(l[HubSite.t("t1499")])), el("td", { class: "h-num" }, brlRedondo(l[HubSite.t("t2216")])),
          el("td", {}, zz44(l[HubSite.t("t1489")])), el("td", {}, l.lacunas.map((t) => textoNegociacao(t)).join("; ")))))))));
  }
  function abaMercado() {
    const me = E.est.mercado || {};
    const t = me[HubSite.t("t1904")];
    const wrap = el("div", { class: "h-pilha" });
    if (me.estado === "ilegivel") wrap.append(el("p", { class: HubSite.t("t721") }, "Relatório ilegível: " + me.motivo));
    else if (me.estado === HubSite.t("t240")) wrap.append(el("p", { class: "h-msg" }, HubSite.t("t1506")));
    else {
      const quando = me.edicao ? dataCurta(me.edicao) : null;
      if (me.atrasada) wrap.append(el("p", { class: HubSite.t("t428") }, HubSite.t("t1507") + (quando ? HubSite.t("t1508") + quando : "") + "."));
      else if (!me[HubSite.t("t1903")]) wrap.append(el("p", { class: "h-nota" }, (quando ? HubSite.t("t1509") + quando + "; a" : "A") + HubSite.t("t1510")));
      const frases = me[HubSite.t("t2306")] || [];
      wrap.append(el("section", { class: "h-bloco" }, el("h2", {}, HubSite.t("t1511") + (quando ? " · " + quando : "")),
        frases.length ? el("ol", { class: "h-frases" }, frases.map((f) => el("li", {}, f)))
          : el("p", { class: "h-nota" }, HubSite.t("t1512"))));
      wrap.append(el("section", { class: "h-bloco" }, el("h2", {}, "Indicadores"),
        tabelaOuFrase(el("div", { class: "h-rolagem" }, el("table", { class: "h-tabela" },
          el("thead", {}, el("tr", {}, el("th", {}, "Indicador"), el("th", {}, "Valor"), el("th", {}, "Leitura"))),
          el("tbody", {}, (me.indicadores || []).map((i) => el("tr", {},
            el("td", {}, i.rotulo), el("td", { class: "h-num" }, i.valor), el("td", {}, i.leitura)))))),
          HubSite.t("t1513"))));
      if (me.base) wrap.append(el("p", { class: "h-nota" }, "Base: " + me.base));
    }
    if (t) wrap.append(el("p", { class: "h-nota" }, HubSite.t("t1514") + frasesTentativa(t) + "."));
    if (me.canvas) wrap.append(el("div", { class: HubSite.t("t771") },
      el("a", { class: "h-botao", href: me.canvas, target: "_blank", rel: "noopener" }, HubSite.t("t1515"))));
    return wrap;
  }
  function aprovadorListado() { return !!E.est && !!E.meuId && (E.est[HubSite.t("t1540")] || []).includes(E.meuId); }
  function podeAprovarTop40() {
    return aprovadorListado() && TIPOS_TOP40.every((t) => (E.est[HubSite.t("t2045")] || []).includes(t));
  }
  function chaveTop40(tipo, idPar) { return tipo + "|par|" + idPar; }
  function parOcupado(idPar) {
    if (!E.est) return HubSite.t("t1516");
    const doPar = (x) => (TIPOS_TOP40.includes(x.tipo) || TIPOS_INDICE.includes(x.tipo) || TIPOS_ANUNCIO.includes(x.tipo)
      || TIPOS_FORA.includes(x.tipo)) &&
      (x[HubSite.t("t2071")] || []).includes(idPar);
    const aberto = (E.est.execucoes || []).find((x) => x.origem === "pedido" && doPar(x) &&
      (x.estado === HubSite.t("t1517") || x.estado === "rodando"));
    if (aberto) return HubSite.t("t1518") + (aberto.estado === "rodando" ? "rodando" : "na fila");
    const env = E.enviados.find(doPar);
    if (env) return HubSite.t("t1519") + hora(env.enviadoEm) + ", esperando " + aMaquina() + " ler";
    return null;
  }
  function decimal(v, casas) { const n = numero(v); return n === null ? "—" : n.toLocaleString("pt-BR", { [HubSite.t("t1873")]: casas }); }
  function posicaoTop40(v) { return ausente(v) ? HubSite.t("t1520") : inteiro(v) + "º"; }
  function vendasSkylineTop40(m, vs) {
    if (!vs || (vs.estado !== "ok" && vs.estado !== HubSite.t("t1521")) || ausente(m[HubSite.t("t2307")])) return "não verificado";
    return ausente(m[HubSite.t("t2308")]) ? "sem venda" : inteiro(m[HubSite.t("t2308")]) + "º · " + inteiro(m[HubSite.t("t2307")]) + " un.";
  }
  function notaVendasSkylineTop40(vs) {
    if (!vs) return null;
    if (vs.estado !== "ok" && vs.estado !== HubSite.t("t1521")) return HubSite.t("t1522") + (vs.motivo || HubSite.t("t778")) + ")";
    const sem = vs[HubSite.t("t2309")] ? "; " + plural(vs[HubSite.t("t2309")], "unidade", "unidades") + HubSite.t("t1523") : "";
    return HubSite.t("t1524") + dataCurta(vs.desde) + " a " + dataCurta(vs.ate)
      + ", entre " + plural(vs.modelos || 0, "modelo vendido", "modelos vendidos") + HubSite.t("t1525") + sem;
  }
  function fontesDoModelo(f) {
    const nomes = Object.keys(f || {});
    return nomes.length ? nomes.map((k) => (ROTULO_FONTE_TOP40[k] || k) + " " + posicaoTop40(f[k])).join(", ") : "nenhuma";
  }
  function abaTop40() {
    const t = E.est.top40 || {};
    if (t.estado === HubSite.t("t1526")) return vazio(HubSite.t("t1527"));
    if (t.estado === "ilegivel") return vazio(HubSite.t("t1528") + t.motivo);
    if (t.estado !== "ok") return vazio(HubSite.t("t1529"));
    return el("div", { class: "h-pilha" }, cabecalhoTop40(t), recomendacoesTop40(t), catalogoTop40(t), medicaoTop40(t),
      rodapeTop40());
  }
  function cabecalhoTop40(t) {
    const sec = el("section", { class: "h-bloco" }, el("h2", {}, HubSite.t("t1530")),
      el("p", { class: "h-nota" }, "Revisão de " + dataHora(t[HubSite.t("t1856")]) + " (" +
        (t[HubSite.t("t451")] === 0 ? "hoje" : "há " + plural(t[HubSite.t("t451")], "dia", "dias")) + ") · " +
        plural(t[HubSite.t("t2310")], HubSite.t("t1531"), HubSite.t("t1532"))));
    if (t[HubSite.t("t2311")] === HubSite.t("t1533")) {
      sec.append(el("p", { class: HubSite.t("t428") }, HubSite.t("t1534") +
        HubSite.t("t1535")));
    }
    const usadas = (t.fontes || []).filter((f) => f.estado === "usada");
    const velhas = usadas.filter((f) => f.velha);
    if (velhas.length) {
      sec.append(el("p", { class: HubSite.t("t428") }, inteiro(velhas.length) + " das " + inteiro(usadas.length) +
        (usadas.length === 1 ? HubSite.t("t1536") : HubSite.t("t1537")) + HubSite.t("t1538") +
        HubSite.t("t1539")));
    }
    if ((E.est[HubSite.t("t1875")] || []).some((i) => (i || {}).fonte === HubSite.t("t1540"))) {
      sec.append(el("p", { class: HubSite.t("t428") }, HubSite.t("t1541")));
    } else if (!(E.est[HubSite.t("t1540")] || []).length) {
      sec.append(el("p", { class: HubSite.t("t428") }, HubSite.t("t1542") +
        HubSite.t("t1543")));
    }
    return sec;
  }
  function medicaoTop40(t) {
    const fontes = t.fontes || [];
    const linha = (f) => el("li", {}, (ROTULO_FONTE_TOP40[f.fonte] || f.fonte) + HubSite.t("t1544") + decimal(f[HubSite.t("t2312")], 2) + " · " +
      (ausente(f[HubSite.t("t451")]) ? HubSite.t("t1545") : plural(f[HubSite.t("t451")], "dia", "dias")) + (f.velha ? HubSite.t("t1546") : "") +
      (f.motivo ? " — " + f.motivo : ""));
    const usadas = fontes.filter((f) => f.estado === "usada");
    const conferencia = fontes.filter((f) => f.estado === "conferencia");
    const fora = fontes.filter((f) => f.estado !== "usada" && f.estado !== "conferencia");
    const det = el("details", { class: HubSite.t("t1547"), open: E.top40.medicao,
      ontoggle: (ev) => { E.top40.medicao = ev.target.open; } }, el("summary", {}, HubSite.t("t1548")),
      el("h3", {}, "Fontes usadas (" + inteiro(usadas.length) + ")"),
      usadas.length ? el("ul", { class: "h-ressalvas" }, usadas.map(linha)) : el("p", { class: "h-nota" }, "Nenhuma."),
      el("h3", {}, "Fontes fora (" + inteiro(fora.length) + ")"),
      fora.length ? el("ul", { class: "h-ressalvas" }, fora.map((f) => el("li", {}, (f.estado === "ilegivel" ? "ilegível: " : "fora: "),
        linha(f).textContent))) : el("p", { class: "h-nota" }, "Nenhuma."));
    if (conferencia.length) {
      det.append(el("h3", {}, HubSite.t("t1549")), el("ul", { class: "h-ressalvas" }, conferencia.map(linha)));
    }
    if (t.ia && t.ia.estado) det.append(el("p", { class: "h-nota" }, HubSite.t("t1550") + (ROTULO_IA_TOP40[t.ia.estado] || t.ia.estado) +
      (t.ia.motivo ? " — " + (TEXTO_MOTIVO_IA_TOP40[t.ia.motivo] || TEXTO_MOTIVO_IA_TOP40.outro) : "")));
    det.append(foraDoUniversoTop40(t));
    return el("section", { class: "h-bloco" }, det);
  }
  function linhaTop40(x) {
    const v = x || {};
    return [
      el("td", {}, (v.modelo || "—")),
      el("td", { class: "h-num", "data-rotulo": "Posição hoje" }, posicaoTop40(v.posicao)),
      el("td", { class: "h-num", "data-rotulo": HubSite.t("t1551") }, ausente(v[HubSite.t("t2313")]) ? "sem histórico" : posicaoTop40(v[HubSite.t("t2313")])),
      el("td", { class: "h-num", "data-rotulo": HubSite.t("t1552") }, decimal(v[HubSite.t("t2314")], 3)),
      el("td", { "data-rotulo": "Fontes" }, fontesDoModelo(v.fontes)),
      el("td", { "data-rotulo": HubSite.t("t1553") }, ausente(v[HubSite.t("t2315")]) ? "não verificado" : (v[HubSite.t("t2315")] ? "sim" : "não")),
      el("td", { class: "h-num", "data-rotulo": "Nos lotes" }, ausente(v[HubSite.t("t2316")]) ? "não verificado" : inteiro(v[HubSite.t("t2316")]))];
  }
  function recomendacoesTop40(t) {
    const sec = el("section", { class: "h-bloco" }, el("h2", {}, "Recomendações"));
    const pode = podeAprovarTop40();
    const anda = pode ? andamento(TIPOS_TOP40, null) : null;
    if (anda) sec.append(anda);
    const entram = t.entram || [];
    const saem = t.saem || [];
    if (!entram.length && !saem.length) {
      sec.append(el("p", { class: "h-nota" }, t[HubSite.t("t2311")] === HubSite.t("t1533")
        ? HubSite.t("t1554") : HubSite.t("t1555")));
      return sec;
    } else if (pode) {
      sec.append(botaoTodasTop40(entram.concat(saem)));
    }
    for (const [titulo, lista, vazioTxt] of [["Entram", entram, HubSite.t("t1556")], ["Saem", saem, HubSite.t("t1557")]]) {
      sec.append(el("h3", {}, titulo + " (" + inteiro(lista.length) + ")"));
      if (!lista.length) { sec.append(el("p", { class: "h-nota" }, vazioTxt)); continue; }
      const corpo = el("tbody", {});
      for (const p of lista) {
        const c = el("td", { class: HubSite.t("t1558") });
        if (pode) c.append(botoesTop40(p));
        corpo.append(el("tr", {}, linhaTop40(p), pode ? c : null));
      }
      sec.append(el("div", { class: "h-rolagem" }, el("table", { class: HubSite.t("t1559") },
        el("thead", {}, el("tr", {}, el("th", {}, "Modelo"), el("th", { class: "h-num" }, "Posição hoje"),
          el("th", { class: "h-num" }, HubSite.t("t1551")), el("th", { class: "h-num" }, HubSite.t("t1552")), el("th", {}, "Fontes"),
          el("th", {}, HubSite.t("t1553")), el("th", { class: "h-num", title: HubSite.t("t1560") }, "Nos lotes"),
          pode ? el("th", {}, "Ações") : null)), corpo)));
    }
    const esp = t.esperando || [];
    if (esp.length) {
      sec.append(el("details", { class: "h-detalhe" }, el("summary", {}, plural(esp.length, "modelo esperando", "modelos esperando")),
        el("ul", { class: "h-ressalvas" }, esp.map((e) => el("li", {}, (e.tipo === "sai" ? "sai " : "entra ") + e.modelo + " · " +
          posicaoTop40(e.posicao) + (e.motivo ? " — " + e.motivo : ""))))));
    }
    return sec;
  }
  function botaoTodasTop40(itens) {
    const k = chaveTop40("APLICAR_TOP40", "todas");
    const motivo = itens.map((p) => parOcupado(p.id)).find(Boolean) || null;
    const aviso = E.avisos[k];
    let linha;
    if (E.confirmando === k) {
      linha = el("div", { class: HubSite.t("t707") },
        el("p", { class: HubSite.t("t765") }, "Aplicar as " + plural(itens.length, "mudança", "mudanças") + " no catálogo?"),
        el("ul", { class: HubSite.t("t767") }, itens.map((p) => el("li", {},
          (p.tipo === "entra" ? "Entra " : "Sai ") + (p.modelo || "—") + " · " + posicaoTop40(p.posicao)))),
        el("p", { class: "h-nota" }, HubSite.t("t1561") + aMaquina() + HubSite.t("t776") + prazoDoPc()),
        el("span", { class: "h-confirma" },
          el("button", { type: "button", class: HubSite.t("t770"), "data-foco": "confirmar:" + k, onclick: () => pedirTop40("APLICAR_TOP40", itens, "todas") }, "Confirmar"),
          el("button", { type: "button", class: "h-botao", onclick: () => cancelarConfirmacao(k) }, "Cancelar")));
    } else {
      linha = el("div", { class: HubSite.t("t771") }, el("button", { type: "button", class: HubSite.t("t770"),
        disabled: !!E.enviando[k] || !!motivo,
        "data-foco": "pedir:" + k, onclick: () => pedirConfirmacao(k) }, E.enviando[k] ? "Enviando…" : "Aprovar todas"));
    }
    return el("div", { class: "h-pedidos" }, linha, E.confirmando === k ? null : motivosDeBloqueio([motivo]),
      aviso ? el("p", { class: HubSite.t("t721") }, aviso) : null);
  }
  function botoesTop40(p) {
    const avisos = TIPOS_TOP40.map((tp) => E.avisos[chaveTop40(tp, p.id)]).filter(Boolean);
    const confirma = TIPOS_TOP40.find((tp) => E.confirmando === chaveTop40(tp, p.id));
    const campo = el("input", { type: "text", maxlength: ZZ4, value: E.motivosTop40[p.id] || "",
      placeholder: HubSite.t("t773"), title: HubSite.t("t1562"), "aria-label": HubSite.t("t773"), style: ESTILO_CAMPO,
      [HubSite.t("t150")]: p.id, oninput: (ev) => { E.motivosTop40[p.id] = ev.target.value; } });
    const acao = (p.tipo === "entra" ? HubSite.t("t1563") : HubSite.t("t1564")) + (p.modelo || "—");
    let linha;
    if (confirma) {
      linha = el("div", { class: HubSite.t("t707") },
        el("p", { class: HubSite.t("t765") }, (confirma === "APLICAR_TOP40" ? "Aplicar " : "Recusar ") + acao + "?"),
        el("p", { class: "h-nota" }, (confirma === "APLICAR_TOP40" ? "O modelo " + (p.tipo === "entra" ? "entra no" : "sai do")
          + HubSite.t("t1565") : HubSite.t("t1566")) + " quando " + aMaquina() + HubSite.t("t776") + prazoDoPc()),
        el("span", { class: "h-confirma" },
          el("button", { type: "button", class: HubSite.t("t770"), "data-foco": "confirmar:" + chaveTop40(confirma, p.id), onclick: () => pedirTop40(confirma, [p], p.id) }, "Confirmar"),
          el("button", { type: "button", class: "h-botao", onclick: () => cancelarConfirmacao(chaveTop40(confirma, p.id)) }, "Cancelar")));
    } else {
      linha = el("div", { class: HubSite.t("t771") }, TIPOS_TOP40.map((tp) => {
        const k = chaveTop40(tp, p.id);
        const motivo = parOcupado(p.id);
        return el("button", { type: "button", class: "h-botao", disabled: !!E.enviando[k] || !!motivo,
          "data-foco": "pedir:" + k, onclick: () => pedirConfirmacao(k) }, E.enviando[k] ? "Enviando…" : ROTULO_BOTAO[tp]);
      }));
    }
    return el("div", { class: "h-pedidos" }, campo, linha, confirma ? null : motivosDeBloqueio([parOcupado(p.id)]),
      avisos.map((a) => el("p", { class: HubSite.t("t721") }, a)));
  }
  async function pedirTop40(tipo, itens, chave) {
    if (!podeAprovarTop40()) return;
    const t = E.est.top40 || {};
    const k = chaveTop40(tipo, chave);
    E.confirmando = null;
    const motivo = tipo === "RECUSAR_TOP40" ? String(E.motivosTop40[chave] || "").trim() : null;
    if (tipo === "RECUSAR_TOP40" && motivo.length < ZZ3) {
      E.avisos[k] = HubSite.t("t824") + inteiro(ZZ3) + " letras).";
      desenharConteudo();
      return;
    }
    const bloqueio = itens.length ? itens.map((p) => parOcupado(p.id)).find(Boolean) : HubSite.t("t817");
    if (bloqueio || E.enviando[k]) { E.avisos[k] = bloqueio || HubSite.t("t818"); desenharConteudo(); return; }
    E.enviando[k] = true;
    delete E.avisos[k];
    desenharConteudo();
    try {
      const u = window.claude && window.claude.use ? await window.claude.use("user") : null;
      const quem = u ? await u.id() : null;
      if (!quem) throw new Error(HubSite.t("t819"));
      const agora = new Date();
      const zz6 = { [HubSite.t("t2065")]: t[HubSite.t("t2065")], pares: itens.map((p) => p.id), motivo: tipo === "RECUSAR_TOP40" ? motivo : null };
      const doc = { versao: VERSAO_PEDIDO, tipo: tipo, fornecedor: null, [HubSite.t("t2069")]: isoLocal(agora), [HubSite.t("t2070")]: quem, [HubSite.t("t187")]: zz6 };
      const nome = await gravarPedido(doc, agora);
      E.enviados.push({ id: nome.slice(0, -5), tipo: tipo, fornecedor: null, enviadoEm: isoLocal(agora),
        [HubSite.t("t2071")]: zz6.pares });
      if (tipo === "RECUSAR_TOP40") delete E.motivosTop40[chave];
      anunciar(HubSite.t("t820") + hora(isoLocal(agora)));
    } catch (e) {
      E.avisos[k] = HubSite.t("t821") + DriveInv.explicar(e);
      anunciar(E.avisos[k]);
    } finally {
      E.focar = "pedir:" + k;
      E.enviando[k] = false;
      render();
    }
  }
  function marcaTop40(modelo) {
    const p = String(modelo || "").trim().split(/\s+/)[0] || "";
    if (/^i(phone|pad)$/i.test(p)) return "Apple";
    return p ? p.charAt(0).toUpperCase() + p.slice(1).toLowerCase() : "Outra";
  }
  function semAcento(x) { return String(x || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(); }
  function ordemCatalogoTop40(cat) {
    const chave = (v) => (ausente(v) ? Infinity : Number(v));
    return cat.slice().sort((a, b) => chave(a[HubSite.t("t2048")]) - chave(b[HubSite.t("t2048")]) || chave(a.rank) - chave(b.rank));
  }
  function catalogoTop40(t) {
    const cat = t.catalogo || [];
    const f = E.top40;
    const sec = el("section", { class: "h-bloco" }, el("h2", {}, "Catálogo vigente (" + plural(cat.length, "modelo", "modelos") + ")"));
    if (t[HubSite.t("t2317")]) sec.append(el("p", { class: HubSite.t("t428") }, t[HubSite.t("t2317")]));
    if (!cat.length) { sec.append(el("p", { class: "h-nota" }, HubSite.t("t1567"))); return sec; }
    const mostraPos = cat.some((m) => !ausente(m[HubSite.t("t2048")]));
    const mostraTend = cat.some((m) => m.tendencia && m.tendencia !== HubSite.t("t1568"));
    const mostraVendas = !!t[HubSite.t("t2318")];
    const marcas = Array.from(new Set(cat.map((m) => marcaTop40(m.modelo)))).sort((a, b) => a.localeCompare(b, "pt-BR"));
    if (f.marca && !marcas.includes(f.marca)) f.marca = "";
    const corpo = el("tbody", {});
    const rodape = el("div", { class: HubSite.t("t771") });
    const contagem = el("p", { class: "h-nota", "aria-live": "polite" });
    const preencher = () => {
      const busca = semAcento(f.busca).trim();
      const achados = ordemCatalogoTop40(cat).filter((m) => (!f.marca || marcaTop40(m.modelo) === f.marca) && (!busca || semAcento(m.modelo).includes(busca)));
      const filtrado = !!(busca || f.marca);
      const vistos = f.todos || filtrado ? achados : achados.slice(0, LINHAS_CATALOGO_TOP40);
      corpo.replaceChildren(...vistos.map((m) => el("tr", {}, el("td", {}, m.modelo),
        mostraPos ? el("td", { class: "h-num" }, posicaoTop40(m[HubSite.t("t2048")])) : null,
        mostraVendas ? el("td", { class: "h-num" }, vendasSkylineTop40(m, t[HubSite.t("t2318")])) : null,
        mostraTend ? el("td", {}, ROTULO_TENDENCIA[m.tendencia] || m.tendencia) : null)));
      if (!vistos.length) {
        corpo.append(el("tr", {}, el("td", { colspan: 1 + (mostraPos ? 1 : 0) + (mostraVendas ? 1 : 0) + (mostraTend ? 1 : 0) }, HubSite.t("t1569"))));
      }
      contagem.textContent = filtrado ? plural(achados.length, "modelo encontrado", "modelos encontrados") + " de " + inteiro(cat.length) + "."
        : (vistos.length < cat.length ? "Os " + inteiro(vistos.length) + " primeiros de " + inteiro(cat.length) + "." : "");
      rodape.replaceChildren();
      if (!filtrado && cat.length > LINHAS_CATALOGO_TOP40) {
        rodape.append(el("button", { type: "button", class: "h-botao", "aria-expanded": f.todos ? "true" : "false",
          onclick: () => { f.todos = !f.todos; preencher(); } }, f.todos ? HubSite.t("t1352") + inteiro(LINHAS_CATALOGO_TOP40) + " primeiros"
          : "Mostrar os " + inteiro(cat.length)));
      }
    };
    const busca = el("input", { type: "search", value: f.busca, placeholder: "Buscar modelo", "aria-label": HubSite.t("t1570"),
      class: "h-campo", [HubSite.t("t151")]: "", oninput: (ev) => { f.busca = ev.target.value; preencher(); } });
    const marca = el("select", { class: "h-campo", "aria-label": HubSite.t("t1571"),
      onchange: (ev) => { f.marca = ev.target.value; preencher(); } },
      el("option", { value: "" }, HubSite.t("t1298")),
      marcas.map((m) => el("option", { value: m, selected: f.marca === m }, m)));
    sec.append(el("div", { class: "h-filtros" }, busca, marca), contagem);
    {
      const notaTop40 = [mostraPos ? HubSite.t("t1572") : HubSite.t("t1573"),
        notaVendasSkylineTop40(t[HubSite.t("t2318")]),
        !mostraTend ? HubSite.t("t1574") : null].filter(Boolean).join("; ") + ".";
      sec.append(el("p", { class: "h-nota" }, notaTop40.charAt(0).toUpperCase() + notaTop40.slice(1)));
    }
    sec.append(el("div", { class: "h-rolagem" }, el("table", { class: "h-tabela" },
      el("thead", {}, el("tr", {}, el("th", {}, "Modelo"), mostraPos ? el("th", {}, HubSite.t("t1575")) : null,
        mostraVendas ? el("th", {}, HubSite.t("t1576")) : null, mostraTend ? el("th", {}, "Tendência") : null)), corpo)), rodape);
    preencher();
    return sec;
  }
  function foraDoUniversoTop40(t) {
    const fora = t[HubSite.t("t2319")] || [];
    const bloco = el("div", {}, el("h3", {}, HubSite.t("t1577") + inteiro(fora.length) + ", só leitura)"));
    if (!fora.length) { bloco.append(el("p", { class: "h-nota" }, HubSite.t("t1578"))); return bloco; }
    bloco.append(el("div", { class: "h-rolagem" }, el("table", { class: "h-tabela" },
      el("thead", {}, el("tr", {}, el("th", {}, "Modelo"), el("th", {}, "Melhor posição"), el("th", {}, "Fontes"))),
      el("tbody", {}, fora.map((m) => el("tr", {}, el("td", {}, m.modelo), el("td", { class: "h-num" }, posicaoTop40(m[HubSite.t("t2320")])),
        el("td", {}, fontesDoModelo(m.fontes))))))));
    return bloco;
  }
  function rodapeTop40() {
    return el("p", { class: "h-nota" }, HubSite.t("t1579") + HubSite.MOTIVO + ".");
    if (podeAprovarTop40()) return null;
    if (aprovadorListado()) {
      return el("p", { class: "h-nota" }, HubSite.t("t1580") + aMaquina() + HubSite.t("t1581") +
        HubSite.t("t1582"));
    }
    return el("p", { class: "h-nota" }, "Seu id: " + (E.meuId || HubSite.t("t1583")) +
      HubSite.t("t1584"));
  }
  function rotuloTipo(t) { return ROTULO_TIPO[t] || ROTULO_COMANDO[t] || t || "Pedido"; }
  function chavePedido(tipo, fornecedor) { return tipo + "|" + (fornecedor || ""); }
  function podePedir(tipo) { return E.dono && !!E.est && (E.est[HubSite.t("t2045")] || []).includes(tipo); }
  function isoLocal(d) {
    const p = (n) => String(n).padStart(2, "0");
    return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()) + "T" + p(d.getHours()) + ":" +
      p(d.getMinutes()) + ":" + p(d.getSeconds());
  }
  function nomeDoPedido(d) {
    const p = (n) => String(n).padStart(2, "0");
    const bytes = new Uint8Array(TAMANHO_CODIGO);
    crypto.getRandomValues(bytes);
    let codigo = "";
    for (const b of bytes) codigo += ALFABETO_CODIGO[b % ALFABETO_CODIGO.length];
    return "pedido_" + d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + "_" + p(d.getHours()) +
      p(d.getMinutes()) + p(d.getSeconds()) + "_" + codigo + ".json";
  }
  function reconciliarEnviados() {
    const ids = new Set((E.est.execucoes || []).map((x) => x.id));
    E.enviados = E.enviados.filter((env) => !ids.has(env.id));
  }
  function envioAtrasado(env) {
    const ciclo = numero(E.est && E.est.pc && E.est.pc[HubSite.t("t1874")]);
    const d = data(env.enviadoEm);
    return !!(ciclo && d) && Date.now() - d.getTime() > CICLOS_ATE_PC_SEM_RESPONDER * ciclo * 60000;
  }
  function precisaPrimeiro(tipo, fornecedor) {
    if (!E.est) return HubSite.t("t1516");
    const k = chavePedido(tipo, fornecedor);
    const aberto = (E.est.execucoes || []).find((x) => x.origem === "pedido" && chavePedido(x.tipo, x.fornecedor) === k &&
      (x.estado === HubSite.t("t1517") || x.estado === "rodando"));
    if (aberto) return HubSite.t("t1585") + (aberto.estado === "rodando" ? "rodando" : "na fila");
    const env = E.enviados.find((x) => chavePedido(x.tipo, x.fornecedor) === k);
    if (env) return HubSite.t("t1586") + hora(env.enviadoEm) + ", esperando " + aMaquina() + " ler";
    return null;
  }
  function andamento(tipos, fornecedor) {
    const meu = (x) => tipos.includes(x.tipo) && (x.fornecedor || null) === (fornecedor || null);
    const env = E.enviados.filter(meu).pop();
    if (env) {
      return el("div", { class: HubSite.t("t707") }, el("p", { class: "h-pedido" }, el("span", { class: "h-selo" }, ROTULO_EXECUCAO[HubSite.t("t1517")]),
        rotuloTipo(env.tipo) + " · gravado às " + hora(env.enviadoEm) +
        (envioAtrasado(env) ? " · " + aMaquina() + HubSite.t("t1587") : " · " + prazoDoPc())),
        botaoRetirar(env.id));
    }
    const ex = (E.est.execucoes || []).filter((x) => x.origem === "pedido" && meu(x))
      .sort((a, b) => String(b[HubSite.t("t2069")] || "").localeCompare(String(a[HubSite.t("t2069")] || "")))[0];
    if (!ex) return null;
    const linha = el("p", { class: "h-pedido" },
      el("span", { class: "h-selo " + (CLASSE_EXECUCAO[ex.estado] || "") }, ROTULO_EXECUCAO[ex.estado] || ex.estado),
      rotuloTipo(ex.tipo) + " · " + dataHora(ex.inicio || ex[HubSite.t("t2069")]) + (ex.resumo ? " · " + ex.resumo : ""));
    return ex.estado === HubSite.t("t1517") ? el("div", { class: HubSite.t("t707") }, linha, botaoRetirar(ex.id)) : linha;
  }
  function prazoDoPc() {
    const ciclo = numero(E.est && E.est.pc && E.est.pc[HubSite.t("t1874")]) || HubSite.t("t1832");
    return aMaquina(true) + HubSite.t("t1588") + inteiro(ciclo) + HubSite.t("t1589");
  }
  function botaoRetirar(id) {
    if (!E.dono && !podeAprovarTop40()) return null;
    const k = "retirar|" + id;
    if (E.retiradas[id]) {
      return el("p", { class: "h-nota" }, HubSite.t("t1590") + hora(E.retiradas[id]) +
        ": " + aMaquina() + HubSite.t("t1591"));
    }
    return el("span", { class: "h-confirma" },
      el("button", { type: "button", class: "h-botao", disabled: !!E.enviando[k], onclick: () => retirarPedido(id) },
        E.enviando[k] ? "Retirando…" : HubSite.t("t1592")),
      E.avisos[k] ? el("span", { class: HubSite.t("t721") }, E.avisos[k]) : null);
  }
  async function retirarPedido(id) {
    if (!E.dono && !podeAprovarTop40()) return;
    const k = "retirar|" + id;
    if (E.enviando[k] || E.retiradas[id]) return;
    E.enviando[k] = true;
    delete E.avisos[k];
    desenharConteudo();
    try {
      const u = window.claude && window.claude.use ? await window.claude.use("user") : null;
      const quem = u ? await u.id() : null;
      if (!quem) throw new Error(HubSite.t("t819"));
      const agora = new Date();
      await gravarPedido({ versao: VERSAO_PEDIDO, retirar: id, [HubSite.t("t2321")]: isoLocal(agora), [HubSite.t("t2322")]: quem }, agora,
        "retirar_" + id + ".json");
      E.retiradas[id] = isoLocal(agora);
    } catch (e) {
      E.avisos[k] = HubSite.t("t1593") + DriveInv.explicar(e);
    } finally {
      E.enviando[k] = false;
      render();
    }
  }
  function botaoPedido(tipo, fornecedor) {
    const k = chavePedido(tipo, fornecedor);
    if (E.confirmando === k) {
      return el("div", { class: HubSite.t("t707") },
        el("p", { class: HubSite.t("t765") }, "Pedir " + rotuloTipo(tipo).toLowerCase() + (fornecedor ? " · " + fornecedor : "") + "?"),
        el("p", { class: "h-nota" }, (EXPLICA_PEDIDO[tipo] ? EXPLICA_PEDIDO[tipo] + " " : "") + prazoDoPc()),
        el("span", { class: "h-confirma" },
          el("button", { type: "button", class: HubSite.t("t770"), "data-foco": "confirmar:" + k, onclick: () => pedir(tipo, fornecedor) }, "Confirmar"),
          el("button", { type: "button", class: "h-botao", onclick: () => cancelarConfirmacao(k) }, "Cancelar")));
    }
    const motivo = precisaPrimeiro(tipo, fornecedor);
    return el("button", { type: "button", class: "h-botao", disabled: !!E.enviando[k] || !!motivo,
      "data-foco": "pedir:" + k, onclick: () => pedirConfirmacao(k) },
      E.enviando[k] ? "Enviando…" : ROTULO_BOTAO[tipo]);
  }
  function pedirConfirmacao(k) { E.confirmando = k; delete E.avisos[k]; E.focar = "confirmar:" + k; desenharConteudo(); }
  function cancelarConfirmacao(k) { E.confirmando = null; E.focar = "pedir:" + k; desenharConteudo(); }
  function anunciar(texto) {
    const a = $("hub-anuncio");
    if (!a) return;
    a.textContent = "";
    setTimeout(() => { a.textContent = texto; }, 60);
  }
  const SELETOR_FOCO = HubSite.t("t1594");
  function chaveFoco(no) {
    if (!no || !no.getAttribute) return null;
    if (no.getAttribute("data-foco")) return no.getAttribute("data-foco");
    if (no.id) return "#" + no.id;
    return /^(BUTTON|A|SUMMARY)$/.test(no.tagName) ? no.tagName + ":" + no.textContent.trim() : null;
  }
  function motivosDeBloqueio(motivos) {
    const unicos = Array.from(new Set(motivos.filter(Boolean)));
    return unicos.length ? el("p", { class: "h-bloqueio" }, unicos.join(" · ")) : null;
  }
  function blocoDePedidos(tipos, fornecedor, semExplicar) {
    const avisos = tipos.map((t) => E.avisos[chavePedido(t, fornecedor)]).filter(Boolean);
    return el("div", { class: "h-pedidos" }, andamento(tipos, fornecedor),
      el("div", { class: HubSite.t("t771") }, tipos.map((t) => botaoPedido(t, fornecedor))),
      motivosDeBloqueio(tipos.filter((t) => E.confirmando !== chavePedido(t, fornecedor))
        .map((t) => { const m = precisaPrimeiro(t, fornecedor); return m ? ROTULO_BOTAO[t] + ": " + m : null; })),
      !semExplicar && tipos.some((t) => EXPLICA_PEDIDO[t]) ? el("ul", { class: "h-explica" },
        tipos.filter((t) => EXPLICA_PEDIDO[t]).map((t) => el("li", {}, EXPLICA_PEDIDO[t]))) : null,
      avisos.map((a) => el("p", { class: HubSite.t("t721") }, a)));
  }
  function botoesDoFornecedor(f) {
    if (!E.dono) return null;
    const tipos = TIPOS_DO_FORNECEDOR.filter((t) => podePedir(t));
    return tipos.length ? blocoDePedidos(tipos, f.nome, true) : null;
  }
  function botoesDoInventario() {
    if (!E.dono) return null;
    const tipos = TIPOS_DO_INVENTARIO.filter((t) => podePedir(t));
    return tipos.length ? blocoDePedidos(tipos, null) : null;
  }
  async function gravarPedido(doc, agora, nomeDado) {
    if (!E.dono && !podeAprovarTop40()) throw new Error(HubSite.t("t1595"));
    const nome = nomeDado || nomeDoPedido(agora);
    await DriveInv.criarJson(PASTAS.pedidos, nome, doc);
    return nome;
  }
  async function pedirComando(tipo, processo, motivo) {
    if (!E.dono) throw new Error(HubSite.t("t1596"));
    if (!TIPOS_COMANDO.includes(tipo) || !podePedir(tipo)) throw new Error(HubSite.t("t1597"));
    try {
      const u = window.claude && window.claude.use ? await window.claude.use("user") : null;
      const quem = u ? await u.id() : null;
      if (!quem) throw new Error(HubSite.t("t819"));
      const agora = new Date();
      const zz6 = { processo: processo, motivo: motivo || null };
      const doc = { versao: VERSAO_PEDIDO, tipo: tipo, fornecedor: null, [HubSite.t("t2069")]: isoLocal(agora), [HubSite.t("t2070")]: quem, [HubSite.t("t187")]: zz6 };
      const nome = await gravarPedido(doc, agora);
      anunciar(HubSite.t("t1598") + hora(isoLocal(agora)));
      return { id: nome.slice(0, -5), arquivo: nome };
    } catch (e) {
      throw new Error(DriveInv.explicar(e));
    }
  }
  async function pedir(tipo, fornecedor) {
    if (!E.dono) return;
    const k = chavePedido(tipo, fornecedor);
    E.confirmando = null;
    const motivo = precisaPrimeiro(tipo, fornecedor);
    if (motivo || E.enviando[k]) { E.avisos[k] = motivo || HubSite.t("t818"); desenharConteudo(); return; }
    E.enviando[k] = true;
    delete E.avisos[k];
    desenharConteudo();
    try {
      const u = window.claude && window.claude.use ? await window.claude.use("user") : null;
      const quem = u ? await u.id() : null;
      if (!quem) throw new Error(HubSite.t("t819"));
      const agora = new Date();
      const doc = { versao: VERSAO_PEDIDO, tipo: tipo, fornecedor: fornecedor, [HubSite.t("t2069")]: isoLocal(agora), [HubSite.t("t2070")]: quem };
      const nome = await gravarPedido(doc, agora);
      E.enviados.push({ id: nome.slice(0, -5), tipo: tipo, fornecedor: fornecedor, enviadoEm: isoLocal(agora) });
      anunciar(HubSite.t("t820") + hora(isoLocal(agora)));
    } catch (e) {
      E.avisos[k] = HubSite.t("t821") + DriveInv.explicar(e);
      anunciar(E.avisos[k]);
    } finally {
      E.focar = "pedir:" + k;
      E.enviando[k] = false;
      render();
    }
  }
  const TIPO_SINCRONIA = TIPOS_GERAIS[HubSite.t("t1828")];
  const RELER_SINCRONIA_MS = HubSite.t("t1825");
  const ZZ69 = HubSite.t("t1823") * HubSite.t("t1829");
  const ESTADOS_FINAIS = ["concluido", HubSite.t("t1599"), "erro", HubSite.t("t1600")];
  let timerSincronia = null;
  function desenharSincronizar() {
    const b = $("hub-sincronizar");
    if (!b) return;
    const pode = podePedir(TIPO_SINCRONIA);
    b.hidden = !pode;
    if (!pode) return;
    const m = precisaPrimeiro(TIPO_SINCRONIA, null);
    const lendoWms = !!E.sincronia && E.sincronia.wms === "lendo";
    b.disabled = !!m || lendoWms || !!E.enviando[chavePedido(TIPO_SINCRONIA, null)];
    b.textContent = m || lendoWms ? "Sincronizando…" : "Sincronizar tudo";
    b.title = m || (lendoWms ? HubSite.t("t1601") : HubSite.t("t1602"));
  }
  async function sincronizarTudo() {
    if (!podePedir(TIPO_SINCRONIA)) return;
    await pedir(TIPO_SINCRONIA, null);
    const env = E.enviados.filter((x) => x.tipo === TIPO_SINCRONIA).pop();
    if (!env) { desenharFaixa(); return; }
    E.sincronia = { id: env.id, enviadoEm: env.enviadoEm, desde: Date.now(), fim: null, wms: null };
    desenharFaixa();
    vigiarSincronia();
  }
  function vigiarSincronia() {
    clearTimeout(timerSincronia);
    const s = E.sincronia;
    if (!s || s.fim) return;
    if (Date.now() - s.desde > ZZ69) {
      s.fim = { estado: "erro", resumo: aMaquina() + HubSite.t("t1603") };
      s.wms = { montada: true, relido: false, texto: HubSite.t("t1604") };
      render();
      return;
    }
    timerSincronia = setTimeout(async () => {
      await carregar();
      const ex = ((E.est && E.est.execucoes) || []).find((x) => x.id === s.id);
      if (ex && ESTADOS_FINAIS.includes(ex.estado)) fimDaSincronia(s, ex);
      else vigiarSincronia();
    }, RELER_SINCRONIA_MS);
  }
  async function fimDaSincronia(s, ex) {
    s.fim = ex;
    s.wms = "lendo";
    render();
    let r;
    try { r = await relerWmsDaPagina(); }
    catch (e) { r = { montada: true, relido: false, texto: String((e && e.message) || e) }; }
    if (E.sincronia !== s) return;
    s.wms = r;
    anunciar("Sincronização terminada: " + textoDaSincronia(s));
    carregar();
  }
  async function relerWmsDaPagina() {
    if (!window.Operacao || typeof window.Operacao.relerWms !== "function") {
      return { montada: false, texto: HubSite.t("t1030") };
    }
    let r = await window.Operacao.relerWms();
    if (r && r.montada === false) {
      abaOperacao();
      await new Promise((ok) => setTimeout(ok, 0));
      r = await window.Operacao.relerWms();
    }
    return r || { montada: false };
  }
  function textoDaSincronia(s) {
    const partes = [s.fim ? (s.fim.resumo || ROTULO_ESTADO_SINCRONIA[s.fim.estado] || s.fim.estado) : ""];
    const w = s.wms;
    if (w === "lendo") partes.push(HubSite.t("t1605"));
    else if (w && w.relido) partes.push(HubSite.t("t1606") + w.base);
    else if (w && w.montada === false) partes.push(HubSite.t("t1607") + (w.texto || HubSite.t("t1608")));
    else if (w) partes.push(HubSite.t("t1609") + (w.texto ? " (" + w.texto + ")" : "") + (w.base ? HubSite.t("t1610") + w.base : ""));
    return partes.filter(Boolean).join(" · ");
  }
  const ROTULO_ESTADO_SINCRONIA = { concluido: "concluída", [HubSite.t("t1599")]: "com ressalva", erro: "falhou", [HubSite.t("t1600")]: HubSite.t("t1611") };
  function faixaDaSincronia(f) {
    const aviso = E.avisos[chavePedido(TIPO_SINCRONIA, null)];
    if (aviso) f.append(el("span", { class: "t-erro" }, aviso));
    const s = E.sincronia;
    if (!s) return;
    if (!s.fim) {
      const ex = ((E.est && E.est.execucoes) || []).find((x) => x.id === s.id);
      f.append(el("span", { class: "h-forte", "data-passa": "" }, HubSite.t("t1612") +
        (ex && ex.estado === "rodando" ? HubSite.t("t1613") :
          HubSite.t("t1586") + hora(s.enviadoEm) + ", esperando " + aMaquina() + HubSite.t("t1614"))));
      return;
    }
    const classe = s.fim.estado === "concluido" && s.wms && s.wms.relido ? "t-certo"
      : s.fim.estado === "erro" ? "t-erro" : "t-sinal";
    f.append(el("span", { class: classe }, "Sincronização de " + hora(s.enviadoEm) + ": " + textoDaSincronia(s)));
  }
  function abaExecucoes() {
    const maisNova = (a, b) => String(b.inicio || b[HubSite.t("t2069")] || "").localeCompare(String(a.inicio || a[HubSite.t("t2069")] || ""));
    const ex = (E.est.execucoes || []).filter((x) => x.origem === "pedido");
    const precisa = ex.filter((x) => x.estado === HubSite.t("t1600")).sort(maisNova);
    const resto = ex.filter((x) => x.estado !== HubSite.t("t1600")).sort(maisNova);
    const enviados = E.enviados.map((env) => ({ id: env.id, tipo: env.tipo, fornecedor: env.fornecedor, estado: HubSite.t("t1517"),
      enviado: env.enviadoEm }));
    const todos = precisa.concat(enviados, resto);
    const pedidos = el("section", { class: "h-bloco" }, el("h2", {}, HubSite.t("t1615")),
      todos.length ? null : el("p", { class: "h-nota" }, HubSite.t("t1616")));
    return el("div", { class: "h-pilha" }, fluxoDosProcessos(), blocoColetaNegociacao(), blocoAgenteIm(), pedidos, todos.map((e) => cartaoExecucao(e)));
  }
  const ROTULO_STATUS_IM = { ok: "OK", parcial: "Parcial", falha: "Falha", erro: "Falha", [HubSite.t("t1860")]: "Não rodou" };
  const CLASSE_STATUS_IM = { ok: "certo", parcial: "sinal", falha: "erro", erro: "erro", [HubSite.t("t1860")]: "erro" };
  const ROTULO_SELO_IM = { COMPLETA: "Completa", PARCIAL: "Parcial", CRITICA: "Crítica" };
  const CLASSE_SELO_IM = { COMPLETA: "certo", PARCIAL: "sinal", CRITICA: "erro" };
  const ROTULO_TESTE_IM = { ok: "OK", captcha: "Captcha", falha: "Falhou" };
  const ROTULO_FONTE_IM = { [HubSite.t("t1851")]: HubSite.t("t1617"), [HubSite.t("t1852")]: HubSite.t("t1618"),
                            [HubSite.t("t1853")]: HubSite.t("t1619"), [HubSite.t("t2323")]: HubSite.t("t1620") };
  const ROTULO_PARTE_IM = { coletas: HubSite.t("t1621"), [HubSite.t("t2324")]: HubSite.t("t1622"),
                            repeticao: HubSite.t("t1623"), executivo: HubSite.t("t1624"),
                            log: HubSite.t("t1625"), tarefas: HubSite.t("t1626") };
  const ROTULO_REPETICAO_IM = { aguardando: "Aguardando", rodando: "Rodando", concluida: "Concluída" };
  const COLETAS_IM = {
    manha: { titulo: HubSite.t("t1627"), tarefa: "AgenteIM_Manha", campo: HubSite.t("t1628"), alerta: HubSite.t("t1629"), classe: "sinal" },
    tarde: { titulo: HubSite.t("t1630"), tarefa: "AgenteIM_Tarde", campo: "coleta", alerta: HubSite.t("t1631"), classe: "erro" } };
  const DIAS_SEMANA_IM = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
  function janelaIm(j) { return j ? diaMes(j) + " " + String(j).slice(11) : "—"; }
  function diaSemanaIm(iso) {
    const p = String(iso || "").split("-").map(Number);
    return p.length === 3 ? DIAS_SEMANA_IM[new Date(p[0], p[1] - 1, p[2]).getDay()] + " " + diaMes(iso) : diaMes(iso);
  }
  function segundosIm(s) {
    const n = numero(s);
    if (n === null) return "—";
    const t = Math.round(n);
    return t < 60 ? t + " s" : Math.floor(t / 60) + " min " + String(t % 60).padStart(2, "0") + " s";
  }
  function horaDoDiaIm(iso, dia) {
    if (!iso || iso === HubSite.t("t1632")) return null;
    return String(iso).slice(0, 10) === dia ? hora(iso) : dataHora(iso);
  }
  function seloIm(texto, classe) { return el("span", { class: "h-selo " + (classe || "") }, texto); }
  function textoAlertaIm(a) {
    switch (a.codigo) {
      case HubSite.t("t1633"): return HubSite.t("t1634") + dataHora(a.desde) +
        HubSite.t("t1635");
      case HubSite.t("t1636"): return HubSite.t("t1637") + (a.resultado === "captcha" ? "captcha" : "falha") +
        HubSite.t("t1638");
      case HubSite.t("t1639"): return HubSite.t("t1640");
      case HubSite.t("t1631"): return HubSite.t("t1641");
      case HubSite.t("t1629"): return HubSite.t("t1642");
      case HubSite.t("t1643"): return HubSite.t("t1644") + (a.desde ? " (trava desde " + hora(a.desde) + ")" : "") + ".";
      case HubSite.t("t1645"): return HubSite.t("t1646") + (ROTULO_SELO_IM[a.selo] || a.selo || "—").toLowerCase() +
        (a.repeticao === "aguardando" || a.repeticao === "rodando" ? HubSite.t("t1647")
          : HubSite.t("t1648"));
      case HubSite.t("t1649"): return HubSite.t("t1650") + janelaIm(a.ultima) +
        "). " + (a.onde === "servidor" ? HubSite.t("t1651")
          : HubSite.t("t1652"));
      case HubSite.t("t1653"): return HubSite.t("t1654") + janelaIm(a.ultimo) + ").";
      case HubSite.t("t1655"): return HubSite.t("t1656") + dataHora(a.desde) + HubSite.t("t1657");
      case HubSite.t("t1658"): return HubSite.t("t1659") + dataHora(a.desde) + HubSite.t("t1660");
      case HubSite.t("t1661"): return "A tarefa " + a.tarefa + HubSite.t("t1662");
      case HubSite.t("t1663"): return "A tarefa " + a.tarefa + HubSite.t("t1664");
      case HubSite.t("t1665"): return HubSite.t("t270") + (ROTULO_PARTE_IM[a.fonte] || a.fonte) + (a.motivo ? ": " + a.motivo : "") + ".";
      default: return a.codigo;
    }
  }
  function execucaoDaTarefaIm(t) {
    const r = numero((t || {}).resultado);
    if (!t || !t.ultima || r === 267011) return null;
    return { inicio: t.ultima, estado: r === 267009 ? "rodando" : r === null || r === 0 ? "ok" : "falhou" };
  }
  function agendaDoIm(tarefas) {
    const duas = Object.values(COLETAS_IM).map((c) => (tarefas || {})[c.tarefa]).filter(Boolean);
    return { proxima: duas.filter((t) => t.estado !== "Disabled").map((t) => t.proxima).filter(Boolean).sort()[0] || null,
      ultimas: duas.map(execucaoDaTarefaIm).filter(Boolean).sort((x, y) => (x.inicio < y.inicio ? 1 : -1)) };
  }
  function cartaoEtapaIm(titulo, selo, linhas) {
    return el("article", { class: "h-cartao" },
      el("div", { class: HubSite.t("t764") }, el("h3", {}, titulo), selo),
      el("div", { class: "h-pilha" }, linhas.filter(Boolean).map((t) => el("p", { class: "h-nota" }, t))));
  }
  function resumoColetaNegociacao(c, agora) {
    const ROTULO_CONECTOR_NEG = { gmail: "Gmail", wms: "WMS", [HubSite.t("t1854")]: HubSite.t("t1666") };
    const base = HubSite.t("t1667");
    if (!c) return { selo: "Sem leitura", classe: "sinal", linhas: [base, HubSite.t("t1668")] };
    if (c.estado === "invisivel" || c.estado === "ilegivel")
      return { selo: "Sem leitura", classe: "sinal", linhas: [base, HubSite.t("t1669") + (c.motivo || "motivo desconhecido")] };
    if (c.estado === HubSite.t("t1670")) return { selo: "Sem registro", classe: "sinal", linhas: [base, HubSite.t("t1671")] };
    const nomes = Object.keys(ROTULO_CONECTOR_NEG);
    const conectores = c.conectores ? nomes.map((k) => ROTULO_CONECTOR_NEG[k] + ": " + (c.conectores[k] || "sem resultado")).join(" · ")
      : HubSite.t("t1672");
    const linhas = [base, "última coleta " + dataHora(c.em), conectores];
    const falhas = (c.falhas || []).map((k) => ROTULO_CONECTOR_NEG[k] || k);
    const login = Array.isArray(c[HubSite.t("t2325")]) ? c[HubSite.t("t2325")] : null;
    if (falhas.length) linhas.push("Falhou: " + falhas.join(", ") + "." + (login === null ? ""
      : login.length ? HubSite.t("t1673") : HubSite.t("t1674")));
    if (c.estado === "atrasada") {
      const d = data(c.em), dias = d ? Math.floor((agora - d) / 86400000) : null;
      linhas.push("Sem coleta" + (dias === null ? "" : " há " + plural(dias, "dia", "dias")) +
        HubSite.t("t1675"));
      return { selo: "Atrasada", classe: "erro", linhas };
    }
    if (c.aviso) linhas.push("Aviso: " + c.aviso);
    if (c[HubSite.t("t2326")]) linhas.push("Aviso: " + c[HubSite.t("t2326")]);
    if (c.estado === "falhou") return { selo: "Conector falhou", classe: "erro", linhas };
    if (c.aviso || c[HubSite.t("t2326")]) return { selo: HubSite.t("t1676"), classe: "sinal", linhas };
    return { selo: "Em dia", classe: "certo", linhas };
  }
  function blocoColetaNegociacao() {
    const r = resumoColetaNegociacao(E.est[HubSite.t("t1728")], new Date());
    return el("section", { class: "h-bloco", id: HubSite.t("t1677") }, el("h2", {}, HubSite.t("t254")),
      cartaoEtapaIm(HubSite.t("t1678"), seloIm(r.selo, r.classe), r.linhas),
      abaVisivel("negociacao") ? el("button", { class: "h-link", type: "button", onclick: () => irParaAba("negociacao") }, HubSite.t("t1679")) : null);
  }
  function blocoAgenteIm() {
    const a = E.est[HubSite.t("t1712")];
    const sec = el("section", { class: "h-bloco", id: HubSite.t("t1680") }, el("h2", {}, HubSite.t("t1681")));
    if (!a) {
      sec.append(el("p", { class: "h-nota" }, HubSite.t("t1682")));
      return sec;
    }
    if (a.estado === HubSite.t("t204")) {
      sec.append(el("p", { class: HubSite.t("t428") }, HubSite.t("t1683")));
      return sec;
    }
    if (a.estado !== "ok") {
      sec.append(el("p", { class: HubSite.t("t721") }, HubSite.t("t1684") + (a.motivo || a.estado)));
      return sec;
    }
    const tarefas = a.tarefas || {};
    const proxima = agendaDoIm(tarefas).proxima;
    sec.append(el("p", { class: "h-nota" }, [HubSite.t("t1685") + dataHora(a[HubSite.t("t1856")]) + HubSite.t("t1686"),
      proxima ? "próxima coleta " + dataHora(proxima) : null].filter(Boolean).join(" · ")));
    const rodando = a.coletando ? a[HubSite.t("t2327")] || "outra" : null;
    if (rodando && !COLETAS_IM[rodando]) sec.append(el("p", { class: "h-nota" }, HubSite.t("t1687") + dataHora(a[HubSite.t("t2328")]) + "."));
    for (const al of a.alertas || []) sec.append(el("p", { class: "h-msg " + al.nivel }, textoAlertaIm(al)));
    const codigos = new Set((a.alertas || []).map((al) => al.codigo));
    const d0 = (a.dias || [])[0] || {};
    const h = a.hoje || {};
    const t0 = d0.teste || {};
    const c0 = d0.coleta;
    const rep = h.repeticao;
    const pe = h[HubSite.t("t2329")] || {};
    const janelaHoje = h.data + "/tarde";
    const quando = (iso) => (horaDoDiaIm(iso, h.data) ? " às " + horaDoDiaIm(iso, h.data) : "");
    const seloTeste = t0.resultado ? seloIm(ROTULO_TESTE_IM[t0.resultado] || t0.resultado, t0.resultado === "ok" ? "certo" : "erro") : null;
    const cartaoColeta = (janela) => {
      const j = COLETAS_IM[janela], t = tarefas[j.tarefa] || {}, c = d0[j.campo], u = execucaoDaTarefaIm(t);
      if (janela === "manha" && !c && !tarefas[j.tarefa]) return null;
      const selo = rodando === janela ? seloIm("Rodando", "marca")
        : c && c.rodou ? seloIm(ROTULO_SELO_IM[c.selo] || c.selo, CLASSE_SELO_IM[c.selo])
        : codigos.has(j.alerta) ? seloIm("Não rodou", j.classe)
        : String(t.proxima || "").slice(0, 10) === h.data ? seloIm("Agendada", "") : seloIm("Sem registro", "");
      return cartaoEtapaIm(j.titulo, selo, [
        c && c.rodou ? inteiro(c.ok) + " de " + inteiro(c[HubSite.t("t2330")]) + " fontes OK" : null,
        ...(c && c.rodou ? c.fontes.filter((f) => f.status !== "ok").map((f) => (ROTULO_FONTE_IM[f.fonte] || f.fonte) + ": " + (ROTULO_STATUS_IM[f.status] || f.status)) : []),
        rodando === janela ? "trava desde " + hora(a[HubSite.t("t2328")]) + (a[HubSite.t("t2331")] ? HubSite.t("t1688") : "") : null,
        u && u.estado !== "rodando" ? "última execução " + dataHora(u.inicio) + (u.estado === "falhou" ? " (código " + t.resultado + ")" : "") : null]);
    };
    const seloEdicao = d0[HubSite.t("t2332")] ? seloIm("Publicada", "certo")
      : codigos.has(HubSite.t("t1649")) ? seloIm("Não publicada", "erro") : seloIm("Aguardando", "");
    const seloEmail = d0[HubSite.t("t2333")] ? seloIm("Enviado", "certo")
      : codigos.has(HubSite.t("t1653")) ? seloIm("Não enviado", "erro") : seloIm("Aguardando", "");
    const grade = el("div", { class: "h-grade" },
      seloTeste && cartaoEtapaIm(HubSite.t("t1689"), seloTeste, [
        t0.inicio ? "rodou " + dataHora(t0.inicio) + (t0.fim ? " → " + hora(t0.fim) : "") : null,
        ...(t0.fontes || []).map((f) => (ROTULO_FONTE_IM[f.fonte] || f.fonte) + ": " + (ROTULO_STATUS_IM[f.status] || f.status || "—") +
          ", " + plural(f[HubSite.t("t2334")] || 0, "item válido", "itens válidos"))]),
      cartaoColeta("manha"), cartaoColeta("tarde"),
      cartaoEtapaIm("Repetição automática", rep ? seloIm(ROTULO_REPETICAO_IM[rep.estado] || rep.estado,
          rep.estado === "concluida" ? (rep[HubSite.t("t2335")] === 0 ? "certo" : "sinal") : "marca") : seloIm("Não houve", ""), [
        rep ? ((rep.pendentes || []).length ? "pendentes: " + rep.pendentes.map((f) => ROTULO_FONTE_IM[f] || f).join(", ")
          : HubSite.t("t1690")) : HubSite.t("t1691"),
        rep && !ausente(rep[HubSite.t("t2335")]) ? "última saída " + rep[HubSite.t("t2335")] + (rep[HubSite.t("t2257")] ? " · " + dataHora(rep[HubSite.t("t2257")]) : "") : null]),
      cartaoEtapaIm("Relatório executivo", seloEdicao, [
        d0[HubSite.t("t2332")] ? HubSite.t("t1692") + quando(d0[HubSite.t("t2332")]) : HubSite.t("t1693") + janelaIm(h[HubSite.t("t2336")]),
        pe.janela === janelaHoje ? "revisão " + (pe.revisao || "—") + " · selo " + (ROTULO_SELO_IM[pe.selo] || pe.selo || "—") : null]),
      cartaoEtapaIm(HubSite.t("t1694"), seloEmail, [
        d0[HubSite.t("t2333")] ? "enviado" + quando(d0[HubSite.t("t2333")]) : HubSite.t("t1695") + janelaIm(h[HubSite.t("t2337")]) + HubSite.t("t1696")]));
    sec.append(el("div", { class: HubSite.t("t1415") }, el("h3", {}, "Hoje · " + diaSemanaIm(h.data)), grade));
    if (c0 && c0.rodou) {
      sec.append(el("div", { class: HubSite.t("t1415") }, el("h3", {}, HubSite.t("t1697")),
        tabelaOuFrase(el("div", { class: "h-rolagem" }, el("table", { class: "h-tabela" },
          el("thead", {}, el("tr", {}, ...["Fonte", "Status", "Itens válidos", "Duração", "Início", "Tentativas"].map((t) => el("th", {}, t)))),
          el("tbody", {}, c0.fontes.map((f) => el("tr", {},
            el("td", {}, ROTULO_FONTE_IM[f.fonte] || f.fonte, f.erro ? el("p", { class: "h-nota" }, f.erro) : null),
            el("td", {}, seloIm(ROTULO_STATUS_IM[f.status] || f.status, CLASSE_STATUS_IM[f.status])),
            el("td", { class: "h-num" }, inteiro(f[HubSite.t("t2334")])), el("td", { class: "h-num" }, segundosIm(f[HubSite.t("t2338")])),
            el("td", {}, f.inicio ? hora(f.inicio) : "—"), el("td", { class: "h-num" }, inteiro(f.tentativas))))))),
          HubSite.t("t1698"))));
    }
    const celulaEtapa = (iso, d, i, codigo) => {
      if (iso === HubSite.t("t1632")) return seloIm("Feita", "certo");
      if (iso) return String(iso).slice(0, 10) === d.data ? hora(iso) : seloIm(dataHora(iso), "sinal");
      if (d[HubSite.t("t2339")] || (i === 0 && !codigos.has(codigo))) return "—";
      return seloIm("Não", "erro");
    };
    const celulaColeta = (d, i, janela) => {
      const j = COLETAS_IM[janela], c = d[j.campo];
      if (!c) return i === 0 && rodando === janela ? seloIm("Rodando", "marca") : "—";
      if (c.rodou) return [seloIm(ROTULO_SELO_IM[c.selo] || c.selo, CLASSE_SELO_IM[c.selo]), " " + inteiro(c.ok) + "/" + inteiro(c[HubSite.t("t2330")]) +
        (c[HubSite.t("t2340")] ? " · " + inteiro(c[HubSite.t("t2340")]) + (c[HubSite.t("t2340")] > 1 ? " recusadas" : " recusada") + HubSite.t("t1699") : "")];
      if (i === 0 && !codigos.has(j.alerta)) return rodando === janela ? seloIm("Rodando", "marca") : "—";
      return seloIm("Não rodou", j.classe);
    };
    sec.append(el("div", { class: HubSite.t("t1415") }, el("h3", {}, HubSite.t("t1700")),
      tabelaOuFrase(el("div", { class: "h-rolagem" }, el("table", { class: "h-tabela" },
        el("thead", {}, el("tr", {}, ...["Dia", HubSite.t("t1689"), HubSite.t("t1701"), HubSite.t("t1702"), "Edição", "E-mail"].map((t) => el("th", {}, t)))),
        el("tbody", {}, (a.dias || []).map((d, i) => {
          const t = d.teste || {};
          return el("tr", {},
            el("td", {}, diaSemanaIm(d.data)),
            el("td", {}, t.resultado ? seloIm(ROTULO_TESTE_IM[t.resultado] || t.resultado, t.resultado === "ok" ? "certo" : "erro") : "—"),
            el("td", {}, celulaColeta(d, i, "manha")), el("td", {}, celulaColeta(d, i, "tarde")),
            el("td", {}, celulaEtapa(d[HubSite.t("t2332")], d, i, HubSite.t("t1649"))),
            el("td", {}, celulaEtapa(d[HubSite.t("t2333")], d, i, HubSite.t("t1653"))));
        })))), HubSite.t("t1703"))));
    sec.append(el("p", { class: "h-nota" }, HubSite.t("t1704") +
      HubSite.t("t1705") +
      HubSite.t("t1706")));
    if ((a.log || []).length) {
      sec.append(el("details", { class: HubSite.t("t1547"), open: E.logAgenteImAberto === true,
        ontoggle: (ev) => { E.logAgenteImAberto = ev.target.open; } },
        el("summary", {}, HubSite.t("t1707")), el("pre", { class: "h-log" }, a.log.join("\n"))));
    }
    return sec;
  }
  const COLUNAS_DO_MAPA = ["coleta", "processamento", "publicacao"];
  function fluxoDosProcessos() {
    const b = E.est.processos;
    const aviso = (classe, texto) => el("section", { class: "h-bloco" }, el("h2", {}, HubSite.t("t1708")), el("p", { class: classe }, texto));
    if (!b || b.estado === HubSite.t("t1709")) return aviso("h-nota", aMaquina(true) + HubSite.t("t1710"));
    if (b.estado !== "ok") return aviso(HubSite.t("t721"), HubSite.t("t1711") + (b.motivo || b.estado));
    const agora = new Date();
    const procs = b.processos || [];
    const deFora = nosDeFora(E.est, agora);
    const nome = {};
    for (const p of procs.concat(deFora)) nome[p.id] = p.rotulo;
    const vista = E.situacaoVista || {};
    const no = (p) => (p.fora ? noDeFora(p, nome, agora) : noDoProcesso(p, nome, vista[p.id], agora));
    const todos = deFora.filter((p) => p.id === HubSite.t("t1712")).concat(procs, deFora.filter((p) => p.id !== HubSite.t("t1712")));
    const mapa = el("div", { class: "h-mapa" }, svg("svg", { class: HubSite.t("t1713"), "aria-hidden": "true" }),
      (b.etapas || []).filter((et) => COLUNAS_DO_MAPA.includes(et.id)).map((et) => el("div", { class: HubSite.t("t1714") },
        el("h3", {}, et.rotulo), el("div", { class: "h-nos" }, todos.filter((p) => p.etapa === et.id).map(no)))));
    E.situacaoVista = Object.fromEntries(procs.map((p) => [p.id, p.situacao]));
    const apoio = todos.filter((p) => !COLUNAS_DO_MAPA.includes(p.etapa));
    const porColuna = Math.ceil(apoio.length / 3) || 1;
    const avisos = [
      b[HubSite.t("t2341")] ? null : el("p", { class: HubSite.t("t428") }, HubSite.t("t1715")),
      (b.ilegiveis || []).length ? el("p", { class: HubSite.t("t428") }, plural(b.ilegiveis.length, "registro ilegível", "registros ilegíveis") +
        ": " + b.ilegiveis.map((i) => i.fonte).join(", ")) : null];
    const raiz = el("div", { class: "h-exec" }, faixaDoDia(todos, b, agora),
      el("section", { class: HubSite.t("t1716") }, el("h2", {}, HubSite.t("t1708")),
        el("p", { class: HubSite.t("t1717") }, HubSite.t("t1718")), avisos, mapa),
      el("section", { class: HubSite.t("t1716") },
        apoio.length ? [el("h2", {}, HubSite.t("t1719")),
          el("p", { class: HubSite.t("t1717") }, HubSite.t("t1720")),
          el("div", { class: "h-cuida" }, [0, 1, 2].map((i) => el("div", { class: "h-nos" }, apoio.slice(i * porColuna, (i + 1) * porColuna).map(no))))] : null,
        el("p", { class: "h-legenda" }, [["certo", "em dia"], ["marca", "rodando agora"], ["sinal", HubSite.t("t1721")], ["erro", "falhou"],
          ["", HubSite.t("t1722")]].map(([c, txt]) => el("span", {}, losango(c), txt)))));
    ligarFluxo(raiz, mapa, todos);
    return raiz;
  }
  function losango(classe) { return el("i", { class: "h-lz " + (classe || "espera"), "aria-hidden": "true" }); }
  function nosDeFora(est, agora) {
    const nos = [];
    const a = est[HubSite.t("t1712")];
    if (a) {
      const tarefas = a.tarefas || {};
      const agenda = agendaDoIm(tarefas);
      const lista = Object.values(tarefas);
      const alertas = a.alertas || [];
      const pior = alertas.find((x) => x.nivel === "erro") || alertas[0];
      const selo = a.estado === HubSite.t("t204") ? { classe: "", texto: "Sem notícia" } : a.estado !== "ok" ? { classe: "sinal", texto: "Sem leitura" }
        : a.coletando ? { classe: "marca", texto: "Coletando agora" }
        : lista.length && lista.every((t) => t && t.estado === "Disabled") ? { classe: "", texto: "Desativada" }
        : pior ? { classe: pior.nivel === "erro" ? "erro" : "sinal", texto: pior.nivel === "erro" ? "Falhou" : "Com aviso" } : { classe: "certo", texto: "Em dia" };
      nos.push({ fora: true, id: HubSite.t("t1712"), rotulo: "Agente IM", etapa: "coleta", [HubSite.t("t2342")]: HubSite.t("t1723"), alimenta: [HubSite.t("t1724")], selo,
        faz: HubSite.t("t1725"), agendamento: HubSite.t("t1726"),
        linhas: a.estado === "ok" ? alertas.map(textoAlertaIm) : [a.motivo || HubSite.t("t1727")],
        proxima: agenda.proxima, bloco: HubSite.t("t1680"), ultimas: agenda.ultimas });
    }
    const c = est[HubSite.t("t1728")];
    if (c) {
      const r = resumoColetaNegociacao(c, agora);
      nos.push({ fora: true, id: HubSite.t("t1728"), rotulo: HubSite.t("t254"), etapa: "coleta", [HubSite.t("t2342")]: "notebook", alimenta: ["negociacao"],
        selo: { classe: r.classe, texto: r.selo }, faz: HubSite.t("t1729"), agendamento: HubSite.t("t1730"),
        linhas: r.classe === "certo" ? [] : r.linhas.slice(1), proxima: null, bloco: HubSite.t("t1677"),
        ultimas: c.em ? [{ inicio: c.em, estado: c.estado === "falhou" ? "falhou" : "ok" }] : [] });
    }
    const n = est.negociacao;
    if (n && n.estado) {
      const classe = { ok: "certo", rodando: "marca", falhou: "erro", desligado: "", [HubSite.t("t2281")]: "" }[n.estado];
      const quando = n.estado === "falhou" ? n[HubSite.t("t2284")] : n[HubSite.t("t2283")];
      nos.push({ fora: true, id: "negociacao", rotulo: HubSite.t("t1731"), etapa: "processamento", [HubSite.t("t2342")]: null, alimenta: ["hub"],
        selo: { classe: classe === undefined ? "sinal" : classe, texto: ROTULO_ATUALIZACAO[n.estado] || n.estado },
        faz: HubSite.t("t1732"), agendamento: HubSite.t("t1733"), linhas: n.motivo ? [n.motivo] : [],
        proxima: null, aba: "negociacao", ultimas: quando ? [{ inicio: quando, estado: n.estado === "falhou" ? "falhou" : "ok" }] : [] });
    }
    return nos;
  }
  function quandoNo(iso, agora) {
    const d = data(iso);
    if (!d) return "";
    const dia = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
    const dias = Math.round((dia(agora) - dia(d)) / 86400000);
    if (dias === 0) return hora(iso);
    if (dias === 1) return "ontem " + hora(iso);
    if (dias > 1 && dias < 7) return ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"][d.getDay()] + " " + hora(iso);
    return String(d.getDate()).padStart(2, "0") + "/" + String(d.getMonth() + 1).padStart(2, "0");
  }
  function agendaDoDia(procs, agora) {
    const hoje = agora.toDateString();
    const itens = [];
    for (const p of procs) {
      const horas = String(p.agendamento || "").match(/\d{2}:\d{2}/g);
      if (!horas) continue;
      const por = (quando, estado) => itens.push({ id: p.id, rotulo: p.rotulo, quando,
        hora: String(quando.getHours()).padStart(2, "0") + ":" + String(quando.getMinutes()).padStart(2, "0"), estado });
      for (const r of p.ultimas || []) {
        const d = data(r.inicio);
        if (d && d.toDateString() === hoje) {
          por(d, r.estado === "falhou" || r.estado === "interrompido" ? "falhou" : r.estado === "rodando" ? "rodando" : r.estado === "parado" ? "parado" : "feito");
        }
      }
      if (p[HubSite.t("t1858")] === "desativada" || p[HubSite.t("t1858")] === HubSite.t("t1734")) continue;
      const zz70 = /^todo dia às /i.test(p.agendamento)
        ? horas.map((h) => new Date(agora.getFullYear(), agora.getMonth(), agora.getDate(), Number(h.slice(0, 2)), Number(h.slice(3))))
        : [data(p.proxima)].filter((d) => d && d.toDateString() === hoje);
      for (const d of zz70) if (d > agora) por(d, "a seguir");
    }
    return itens.sort((x, y) => x.quando - y.quando);
  }
  function resumoDaFaixa(procs, b) {
    const itens = procs.map((p) => ({ p, selo: p.selo || seloDoProcesso(p) }));
    const falhas = itens.filter((i) => i.selo.classe === "erro");
    const atrasos = itens.filter((i) => i.selo.classe === "sinal" && i.p.atrasado);
    const avisos = itens.filter((i) => i.selo.classe === "sinal" && !i.p.atrasado);
    const emDia = itens.filter((i) => i.selo.classe === "certo" || i.selo.classe === "marca");
    const vazios = itens.filter((i) => !i.selo.classe);
    const mudos = vazios.filter((i) => i.selo.texto === "Sem notícia");
    const semEstreia = vazios.filter((i) => i.p.situacao === HubSite.t("t1670") && !mudos.includes(i));
    const parados = vazios.length - mudos.length - semEstreia.length;
    const titulo = pcSemResponder(E.est) ? HubSite.t("t1735") + aMaquina() + " desde " + dataHora(E.est[HubSite.t("t1856")])
      : falhas.length ? (falhas.length === 1 ? falhas[0].p.rotulo + " falhou" : inteiro(falhas.length) + " processos falharam")
      : atrasos.length ? (atrasos.length === 1 ? atrasos[0].p.rotulo + HubSite.t("t1736") : inteiro(atrasos.length) + HubSite.t("t1737"))
      : mudos.length || !b[HubSite.t("t2341")] || (b.ilegiveis || []).length ? HubSite.t("t1738")
      : avisos.length ? "Nada falhou, " + inteiro(avisos.length) + " com aviso" : HubSite.t("t1739");
    const partes = [plural(emDia.length, HubSite.t("t1740"), HubSite.t("t1741")),
      falhas.length ? inteiro(falhas.length) + " com falha" : null, atrasos.length ? plural(atrasos.length, "atrasado", "atrasados") : null,
      avisos.length ? inteiro(avisos.length) + " com aviso" : null, mudos.length ? inteiro(mudos.length) + " sem notícia" : null,
      parados ? plural(parados, "parado", "parados") : null,
      semEstreia.length ? plural(semEstreia.length, HubSite.t("t1742"), HubSite.t("t1743")) : null].filter(Boolean);
    const fim = partes.pop();
    return { titulo, frase: (partes.length ? partes.join(", ") + " e " + fim : fim) + "." };
  }
  function degrausDoDia(xs, zz18) {
    const fim = [];
    return xs.map((v) => {
      let d = fim.findIndex((u) => v - u >= zz18);
      if (d < 0) d = fim.length;
      fim[d] = v;
      return d;
    });
  }
  function faixaDoDia(procs, b, agora) {
    const r = resumoDaFaixa(procs, b);
    const itens = agendaDoDia(procs, agora);
    const h = (d) => d.getHours() + d.getMinutes() / 60;
    const horas = itens.map((i) => h(i.quando)).concat(h(agora));
    const ini = Math.min(2, Math.floor(Math.min(...horas))), fim = Math.max(21, Math.ceil(Math.max(...horas)));
    const x = (v) => "left:" + Math.round((v - ini) / (fim - ini) * 1000) / 10 + "%";
    const xs = itens.map((i) => (h(i.quando) - ini) / (fim - ini));
    const largos = degrausDoDia(xs, 0.026), estreitos = degrausDoDia(xs, 0.083);
    const marcas = [];
    for (let v = Math.ceil((ini + 0.5) / 3) * 3; v < fim; v += 3) marcas.push(v);
    const losangos = [];
    for (let l = 0; l < 9; l++) {
      for (let c = 3; c < 13; c++) {
        if ((l + c) % 2) continue;
        const raio = (c - 2) * 1.75, cx = c * 42 + 10, cy = l * 42 - 8;
        losangos.push(svg("rect", { x: cx - raio, y: cy - raio, width: 2 * raio, height: 2 * raio, transform: HubSite.t("t1744") + cx + " " + cy + ")",
          opacity: Math.round(30 + c * 11) / 1000 }));
      }
    }
    const seguir = itens.filter((i) => i.estado === "a seguir").slice(0, 3);
    return el("section", { class: "h-dia", "aria-label": HubSite.t("t1745") },
      svg("svg", { class: HubSite.t("t1746"), viewBox: "0 0 520 320", preserveAspectRatio: "xMaxYMid slice", "aria-hidden": "true" }, losangos),
      el("h2", { class: HubSite.t("t1747") }, r.titulo), el("p", { class: HubSite.t("t1748") }, r.frase),
      el("div", { class: HubSite.t("t1749"), style: "--n:" + Math.max(0, ...largos) + ";--nc:" + Math.max(0, ...estreitos) }, el("i", { class: HubSite.t("t1750") }), el("i", { class: HubSite.t("t1751"), style: x(h(agora)).replace("left", "width") }),
        el("i", { class: HubSite.t("t1752"), style: x(h(agora)) }),
        el("span", { class: HubSite.t("t1753"), style: x(h(agora)) }, "agora, " + String(agora.getHours()).padStart(2, "0") + ":" + String(agora.getMinutes()).padStart(2, "0")),
        marcas.map((v) => el("span", { class: HubSite.t("t1754") + (v % 6 ? " menor" : ""), style: x(v), "aria-hidden": "true" }, v + "h")),
        itens.map((i, k) => el("button", { type: "button", class: HubSite.t("t1755") + i.estado.replace(" ", "-"),
          style: x(h(i.quando)) + ";--d:" + largos[k] + ";--dc:" + estreitos[k], "data-vai": i.id,
          "data-foco": "dia:" + i.id + i.hora, title: i.hora + " " + i.rotulo, "aria-label": i.hora + " " + i.rotulo + ", " + i.estado }))),
      seguir.length ? el("p", { class: HubSite.t("t1756") }, el("span", {}, "A seguir:"),
        seguir.map((i) => el("span", {}, el("b", {}, i.hora), " " + i.rotulo))) : null);
  }
  const semMovimento = () => window.matchMedia(HubSite.t("t1757")).matches;
  const caminho = (...partes) => partes.map((v) => (typeof v === "number" ? String(Math.round(v * 10) / 10) : v)).join(" ");
  function ligarFluxo(raiz, mapa, procs) {
    const existe = new Set(procs.map((p) => p.id));
    const ligacoes = [];
    for (const p of procs) {
      const mau = (p.selo || seloDoProcesso(p)).classe === "erro";
      for (const d of p.alimenta || []) if (existe.has(d)) ligacoes.push({ de: p.id, para: d, viva: p.situacao === "rodando", mau });
    }
    const quadro = mapa.querySelector(HubSite.t("t1758"));
    const no = (id, onde) => [...(onde || raiz).querySelectorAll(".h-no")].find((n) => n.dataset.id === id);
    let realcado = null;
    function tracar() {
      if (!mapa.isConnected || getComputedStyle(quadro).display === "none") return;
      const c = mapa.getBoundingClientRect();
      quadro.setAttribute("viewBox", "0 0 " + c.width + " " + c.height);
      const tracos = [], chegadas = {};
      for (const l of ligacoes) {
        const na = no(l.de, mapa), nb = no(l.para, mapa);
        if (!na || !nb) continue;
        const a = na.getBoundingClientRect(), b = nb.getBoundingClientRect();
        const ordem = chegadas[l.para] = (chegadas[l.para] || 0) + 1;
        const y1 = a.top - c.top + 22, y2 = b.top - c.top + Math.min(8 + ordem * 5, b.height - 6);
        const mesma = Math.abs(a.left - b.left) < 4;
        const x1 = (mesma ? a.left : a.right) - c.left, x2 = b.left - c.left, m = mesma ? x1 - 20 : (x1 + x2) / 2;
        const t = svg("path", { class: "h-liga" + (l.viva ? " viva" : "") + (l.mau ? " mau" : ""), d: caminho("M", x1, y1, "C", m, y1, m, y2, x2, y2) });
        t.dataset.de = l.de;
        t.dataset.para = l.para;
        tracos.push(t);
      }
      quadro.replaceChildren(...tracos);
      realcar(realcado);
    }
    function realcar(id) {
      realcado = id;
      let algum = false;
      for (const t of quadro.querySelectorAll(".h-liga")) {
        const ligada = !!id && (t.dataset.de === id || t.dataset.para === id);
        t.classList.toggle("ligado", ligada);
        algum = algum || ligada;
      }
      mapa.classList.toggle("focado", algum);
    }
    function abrir(id) {
      const antes = E.processoAberto;
      E.processoAberto = id;
      if (antes && antes !== id) fecharNo(no(antes));
      if (id) abrirNo(no(id), procs.find((p) => p.id === id));
      else fecharNo(no(antes));
      realcar(id);
    }
    const ro = new ResizeObserver(() => { if (mapa.isConnected) tracar(); else ro.disconnect(); });
    ro.observe(mapa);
    const noDoEvento = (e) => (e.target.closest ? e.target.closest(".h-no") : null);
    mapa.addEventListener("pointerover", (e) => { const n = noDoEvento(e); realcar(n ? n.dataset.id : E.processoAberto); });
    mapa.addEventListener("pointerleave", () => realcar(E.processoAberto));
    mapa.addEventListener("focusin", (e) => { const n = noDoEvento(e); if (n) realcar(n.dataset.id); });
    mapa.addEventListener("focusout", (e) => { if (!mapa.contains(e.relatedTarget)) realcar(E.processoAberto); });
    raiz.addEventListener("click", (e) => {
      const b = e.target.closest ? e.target.closest(HubSite.t("t1759")) : null;
      if (!b) return;
      const vai = b.getAttribute("data-vai");
      const id = vai || noDoEvento(e).dataset.id;
      abrir(!vai && E.processoAberto === id ? null : id);
      if (vai) no(id).scrollIntoView({ block: "center", behavior: semMovimento() ? "auto" : "smooth" });
    });
  }
  function abrirNo(n, p) {
    if (!n) return;
    n.querySelector(HubSite.t("t1760")).replaceChildren(p.fora ? detalheDeFora(p) : detalheDoProcesso(p));
    void n.offsetHeight;
    n.classList.add("aberto");
    n.querySelector(HubSite.t("t1761")).setAttribute("aria-expanded", "true");
  }
  function fecharNo(n) {
    if (!n) return;
    n.classList.remove("aberto");
    n.querySelector(HubSite.t("t1761")).setAttribute("aria-expanded", "false");
    setTimeout(() => { if (!n.classList.contains("aberto")) n.querySelector(HubSite.t("t1760")).replaceChildren(); }, semMovimento() ? 0 : 340);
  }
  function duracaoCurta(inicio, fim) {
    const a = Date.parse(inicio || ""), b = Date.parse(fim || "");
    if (!Number.isFinite(a) || !Number.isFinite(b)) return null;
    const seg = Math.max(0, Math.round((b - a) / 1000));
    if (seg < 60) return seg + " s";
    if (seg < 3600) return Math.floor(seg / 60) + " min";
    return Math.floor(seg / 3600) + " h " + String(Math.floor((seg % 3600) / 60)).padStart(2, "0") + " min";
  }
  const maiuscula = (t) => String(t || "").charAt(0).toUpperCase() + String(t || "").slice(1);
  function quemDepende(p, nome) { return (p.alimenta || []).map((x) => nome[x] || x).concat(p[HubSite.t("t2343")] || []).join(", "); }
  function montarNo(p, selo, quando, linha, fatos, detalhe, mudou) {
    const aberto = E.processoAberto === p.id;
    return el("div", { class: "h-no " + selo.classe + (aberto ? " aberto" : "") + (mudou ? " mudou" : ""), "data-id": p.id },
      el("button", { type: "button", class: HubSite.t("t1762"), "aria-expanded": aberto ? "true" : "false", "data-foco": "no:" + p.id },
        losango(selo.classe), el("strong", {}, p.rotulo, p.novo ? el("span", { class: "h-novo" }, "novo") : null),
        el("span", { class: HubSite.t("t1763") }, quando), el("small", {}, linha), el("span", { class: HubSite.t("t1764") }, selo.texto)),
      el("div", { class: HubSite.t("t1765") }, el("div", { class: HubSite.t("t1766") },
        el("dl", { class: HubSite.t("t1767") }, fatos.filter(([, v]) => v).flatMap(([k, v]) => [el("dt", {}, k), el("dd", {}, v)])),
        el("div", { class: HubSite.t("t1768") }, aberto ? detalhe() : null))));
  }
  function noDoProcesso(p, nome, antes, agora) {
    const u = p.ultima, c24 = p[HubSite.t("t1846")], selo = seloDoProcesso(p);
    const consertada = falhaConsertada(p);
    const anterior = !u && p.situacao === HubSite.t("t1670") && ANTERIOR_AO_REGISTRO[p.id] ? ANTERIOR_AO_REGISTRO[p.id](E.est) : null;
    const fim = u ? [consertada ? "consertada depois" : (ROTULO_EXECUCAO_CURTO[u.estado] || ROTULO_PROCESSO[u.estado] || u.estado)]
      .concat(consertada ? [] : [u[HubSite.t("t2344")] ? plural(u[HubSite.t("t2344")], "erro", "erros") : null, u[HubSite.t("t2345")] ? plural(u[HubSite.t("t2345")], "alerta", "alertas") : null])
      .filter(Boolean).join(", ") : null;
    const dur = u ? duracaoCurta(u.inicio, u.fim) : null;
    const atraso = !p.atrasado ? null : p[HubSite.t("t1858")] === HubSite.t("t28")
      ? HubSite.t("t1769") + p.onde + HubSite.t("t1770")
      : HubSite.t("t1771");
    const mudo = p[HubSite.t("t2346")] ? HubSite.t("t1735") + ({ servidor: "o servidor", notebook: "o notebook" }[p[HubSite.t("t2346")].maquina] || HubSite.t("t1772")) +
      (p[HubSite.t("t2346")].desde ? " desde " + dataHora(p[HubSite.t("t2346")].desde) : "") : null;
    const ruim = selo.classe === "erro" || selo.classe === "sinal" || p.situacao === "parado";
    const linha = atraso || mudo || (p[HubSite.t("t1858")] === "desativada" ? HubSite.t("t1773") : null)
      || (ruim ? maiuscula(p[HubSite.t("t2347")] === HubSite.t("t1774") ? HubSite.t("t1775") : fim || selo.texto) : null) || maiuscula(p.agendamento);
    const ruins = c24 ? (c24.falhou || 0) + (c24.interrompido || 0) : 0;
    const daGlobal = p[HubSite.t("t2347")] === HubSite.t("t1774");
    const fatos = [["Faz", maiuscula(p.faz)],
      ["Quando", maiuscula(p.agendamento) + (p[HubSite.t("t1858")] === "ativa" ? "" : " (" + rotuloTarefa(p) + ")")],
      ["Onde", ROTULO_ONDE[p[HubSite.t("t2342")]] || HubSite.t("t1776")],
      ["Agora", p.situacao === "rodando" ? "rodando desde " + hora(p[HubSite.t("t2282")]) : null],
      ["Validação", (p[HubSite.t("t2347")] === HubSite.t("t1774")) ? frasesValidacaoGlobal(p[HubSite.t("t1774")]) : null],
      [daGlobal ? HubSite.t("t1777") : "Última", u ? dataHora(u.inicio) + ", " + fim + (dur ? ", em " + dur : "")
        : anterior ? dataHora(anterior) + HubSite.t("t1778") : HubSite.t("t1779")],
      ["Próxima", p.proxima && p[HubSite.t("t1858")] !== "desativada" ? dataHora(p.proxima) : null],
      [HubSite.t("t1780"), c24 && c24.total ? plural(c24.total, "execução", "execuções") + (ruins ? ", " + inteiro(ruins) + " com falha" : "") +
        (c24[HubSite.t("t1792")] ? ", " + inteiro(c24[HubSite.t("t1792")]) + " com aviso" : "") : null],
      ["Alimenta", quemDepende(p, nome)]];
    const quando = p.situacao === "rodando" ? "rodando" : u ? quandoNo(u.inicio, agora) : anterior ? quandoNo(anterior, agora)
      : p.proxima ? HubSite.t("t1781") + quandoNo(p.proxima, agora) : "";
    return montarNo(p, selo, quando, linha, fatos, () => detalheDoProcesso(p), antes !== undefined && antes !== p.situacao);
  }
  function noDeFora(p, nome, agora) {
    const u = p.ultimas[0], bem = p.selo.classe === "certo" || p.selo.classe === "marca";
    return montarNo(p, p.selo, p.selo.classe === "marca" ? "rodando" : u ? quandoNo(u.inicio, agora) : "", bem ? maiuscula(p.agendamento) : p.selo.texto,
      [["Faz", maiuscula(p.faz)], ["Quando", maiuscula(p.agendamento)], ["Onde", ROTULO_ONDE[p[HubSite.t("t2342")]] || HubSite.t("t1776")],
        ["Última", u ? dataHora(u.inicio) : "sem registro"], ["Próxima", p.proxima ? dataHora(p.proxima) : null], ["Alimenta", quemDepende(p, nome)]],
      () => detalheDeFora(p));
  }
  function detalheDeFora(p) {
    const irAoBloco = () => { const b = $(p.bloco); if (b) b.scrollIntoView({ block: "start", behavior: semMovimento() ? "auto" : "smooth" }); };
    return el("div", { class: HubSite.t("t1782") }, p.linhas.map((t) => el("p", { class: "h-msg " + (p.selo.classe === "erro" ? "erro" : "sinal") }, t)),
      p.bloco ? el("button", { class: "h-link", type: "button", onclick: irAoBloco }, HubSite.t("t1783"))
        : abaVisivel(p.aba) ? el("button", { class: "h-link", type: "button", onclick: () => irParaAba(p.aba) }, HubSite.t("t1784")) : null);
  }
  function falhaConsertada(p) {
    const u = p.ultima || {};
    return p[HubSite.t("t2347")] === HubSite.t("t1774") && p.situacao === "ok" && !!p[HubSite.t("t1774")] && p[HubSite.t("t1774")].codigo === 0
      && (u.estado === "falhou" || u.estado === "interrompido");
  }
  function seloDoProcesso(p) {
    if (p[HubSite.t("t1858")] === "desativada") return { classe: "", texto: "Desativada", linha: null };
    if (p[HubSite.t("t2346")] && (p.situacao === "ok" || p.situacao === HubSite.t("t1670"))) return { classe: "", texto: "Sem notícia", linha: null };
    const classe = p.atrasado ? "sinal" : (CLASSE_PROCESSO[p.situacao] || "");
    return { classe, texto: p.atrasado ? "Atrasado" : ROTULO_PROCESSO[p.situacao] || p.situacao, linha: null };
  }
  function frasesValidacaoGlobal(v) {
    v = v || {};
    return ["validação global " + dataHora(v.quando), v.codigo === 0 ? "aprovada" : "reprovada",
      ausente(v.verificacoes) ? null : plural(v.verificacoes, "verificação", "verificações")].filter(Boolean).join(" · ");
  }
  function detalheDoProcesso(p) {
    const sec = el("div", { class: HubSite.t("t1782") });
    if (p[HubSite.t("t2347")] === HubSite.t("t1774")) sec.append(el("p", { class: "h-msg" + (p[HubSite.t("t1774")] && p[HubSite.t("t1774")].codigo === 0 ? "" : " erro") },
      HubSite.t("t1785") + frasesValidacaoGlobal(p[HubSite.t("t1774")]) +
      HubSite.t("t1786")));
    const deFora = p[HubSite.t("t1858")] === HubSite.t("t28");
    if (deFora) sec.append(el("p", { class: "h-nota" }, HubSite.t("t1787") + p.onde + HubSite.t("t1788")));
    if (!(p.ultimas || []).length) {
      sec.append(el("p", { class: "h-nota" }, deFora ? HubSite.t("t1789") + p.onde + HubSite.t("t1790")
        : HubSite.t("t1791")));
      return sec;
    }
    const ruim = (r) => r.estado === HubSite.t("t1792") || r.estado === "falhou" || r.estado === "interrompido";
    const nRuins = p.ultimas.filter(ruim).length;
    const lista = el("div", { class: "h-vezes" });
    const chips = el("div", { class: HubSite.t("t771"), role: "group", "aria-label": HubSite.t("t1793") });
    const preencher = () => {
      const so = nRuins > 0 && E.filtroProcesso === "ruins";
      chips.replaceChildren(...[["todas", "Todas (" + inteiro(p.ultimas.length) + ")", !so], ["ruins", HubSite.t("t1794") + inteiro(nRuins) + ")", so]]
        .map(([k, txt, ativo]) => el("button", { type: "button", class: "h-botao" + (ativo ? " primario" : ""),
          "aria-pressed": ativo ? "true" : "false", onclick: () => { E.filtroProcesso = k; preencher(); } }, txt)));
      lista.replaceChildren(...(so ? p.ultimas.filter(ruim) : p.ultimas).map((r) => el("article", { class: "h-vez" },
        el("p", { class: HubSite.t("t1795") }, losango(CLASSE_PROCESSO[r.estado]), el("strong", {}, dataHora(r.inicio) + (r.fim ? " a " + hora(r.fim) : "")),
          el("span", {}, ROTULO_PROCESSO[r.estado] || r.estado)),
        r.resumo ? el("p", { class: HubSite.t("t1796") + (ruim(r) ? " " + CLASSE_PROCESSO[r.estado] : "") }, r.resumo) : null,
        r.estado !== "rodando" && p[HubSite.t("t2138")] !== false ? blocoDoLog({ id: r.id, pastaLog: PASTA_PROCESSOS }) : null)));
    };
    preencher();
    sec.append(el("h4", {}, p.ultimas.length === 1 ? "Última execução" : "Execuções recentes"));
    if (nRuins) sec.append(chips);
    sec.append(lista);
    if (p[HubSite.t("t2138")] === false) sec.append(el("p", { class: "h-nota" }, HubSite.t("t1797")));
    return sec;
  }
  function frasesTentativa(t) {
    if (!t) return HubSite.t("t1798");
    let s = TEXTO_TENTATIVA[t.situacao] || TEXTO_TENTATIVA.outra;
    if (t.situacao === "publicada" && t.tentativa) s += " na " + t.tentativa + "ª tentativa";
    if (t.edicao) s = "edição de " + diaMes(t.edicao) + ": " + s;
    if (t.quando) s += " (" + t.quando.slice(0, 5) + " às " + t.quando.slice(11) + ")";
    else if (t.motivo) s += " (" + t.motivo + ")";
    return s;
  }
  function cartaoExecucao(e) {
    const corrigida = e.estado === "erro" && !!e[HubSite.t("t2149")];
    const c = el("article", { class: "h-cartao" },
      el("div", { class: HubSite.t("t764") }, el("h3", {}, rotuloTipo(e.tipo) + (e.fornecedor ? " · " + e.fornecedor : "")),
        corrigida ? el("span", { class: "h-selo" }, "Causa corrigida")
          : el("span", { class: "h-selo " + (CLASSE_EXECUCAO[e.estado] || "") }, ROTULO_EXECUCAO[e.estado] || e.estado)),
      el("p", { class: "h-pasta" }, e.enviado ? "gravado às " + hora(e.enviado) + " · " + aMaquina() + HubSite.t("t1799")
        : "pedido " + dataHora(e[HubSite.t("t2069")]) + (e.inicio ? " · início " + dataHora(e.inicio) : "") +
          (e.fim ? " · fim " + dataHora(e.fim) : "")));
    const classe = corrigida ? "" : e.estado === HubSite.t("t1600") ? " sinal" : (e.estado === "erro" || e.estado === "recusado") ? " erro" : "";
    if (e.resumo) c.append(el("p", { class: "h-msg" + classe }, e.resumo));
    if (corrigida) c.append(el("p", { class: "h-nota" }, "Causa corrigida: " + e[HubSite.t("t2149")] + "."));
    const retirar = e.estado === HubSite.t("t1517") ? botaoRetirar(e.id) : null;
    if (retirar) c.append(retirar);
    if (e[HubSite.t("t2348")] != null) c.append(el("p", { class: "h-nota" }, HubSite.t("t1800") + dolar(e[HubSite.t("t2348")])));
    if (e[HubSite.t("t2349")]) c.append(el("p", { class: "h-nota" }, "Resultados: " + e[HubSite.t("t2349")]));
    if (!e.enviado && e.estado !== HubSite.t("t1517") && e.estado !== "rodando") c.append(blocoDoLog(e));
    return c;
  }
  function logPendente(l) { return l.estado === "erro" || (l.estado === "ok" && l.linhas.length === 0); }
  const PASTA_PROCESSOS = "Processos";
  function blocoDoLog(e) {
    const l = E.logs[e.id] || {};
    const pasta = e.pastaLog || "Execucoes";
    let corpo = null;
    if (l.estado === "carregando") corpo = el("p", { class: "h-nota" }, HubSite.t("t1801"));
    else if (l.estado === "erro") {
      corpo = el("div", {}, el("p", { class: HubSite.t("t721") }, HubSite.t("t1802") + l.motivo),
        el("button", { type: "button", class: "h-botao", onclick: () => carregarLog(e.id, pasta) }, HubSite.t("t1466")));
    } else if (l.estado === "ok") {
      corpo = l.linhas.length ? el("div", { class: "h-pilha" },
          (l.destaques || []).length ? el("ul", { class: "h-ressalvas" }, l.destaques.map((x) => el("li", {}, x))) : null,
          l.total > l.linhas.length ? el("p", { class: "h-nota" }, "As últimas " + inteiro(l.linhas.length) + " de " +
            inteiro(l.total) + HubSite.t("t1803") + aMaquina() + ".") : null,
          el("pre", { class: "h-log" }, l.linhas.join("\n")),
          el("div", { class: HubSite.t("t771") }, el("button", { type: "button", class: "h-botao",
            onclick: () => baixarLog(e.id) }, "Baixar log"), l.aviso ? el("span", { class: "h-nota" }, l.aviso) : null))
        : el("div", {}, el("p", { class: "h-nota" }, HubSite.t("t1804")),
          el("button", { type: "button", class: "h-botao", onclick: () => carregarLog(e.id, pasta) }, HubSite.t("t1805")));
    }
    return el("details", { open: l.aberto === true, ontoggle: (ev) => {
      const atual = E.logs[e.id] || (E.logs[e.id] = {});
      const jaAberto = atual.aberto === true;
      atual.aberto = ev.target.open === true;
      if (atual.aberto && !jaAberto && (!atual.estado || logPendente(atual))) carregarLog(e.id, pasta);
    } }, el("summary", {}, pasta === PASTA_PROCESSOS ? "Log" : HubSite.t("t1806")), corpo);
  }
  async function baixarLog(id) {
    const l = E.logs[id];
    if (!l || l.estado !== "ok") return;
    try {
      const dl = window.claude ? await window.claude.use("downloads") : null;
      if (!dl) throw new Error(HubSite.t("t1807"));
      const cabeca = (l.destaques || []).length ? ["== destaques ==", ...l.destaques, "", "== log ==", ""] : [];
      await dl.save({ filename: id + ".log", data: cabeca.concat(l.linhas).join("\n") + "\n" });
      l.aviso = null;
    } catch (e) {
      l.aviso = e && e.code === "declined" ? null : "Não baixou: " + ((e && e.message) || e);
    }
    desenharConteudo();
  }
  function relerLogsPendentes() {
    for (const id of Object.keys(E.logs)) {
      if (E.logs[id].aberto === true && logPendente(E.logs[id])) carregarLog(id, E.logs[id].pasta);
    }
  }
  async function carregarLog(id, pasta) {
    if (!E.dono) return;
    pasta = pasta || "Execucoes";
    const l = E.logs[id] = Object.assign(E.logs[id] || {}, { estado: "carregando", motivo: null, linhas: [], pasta: pasta });
    desenharConteudo();
    try {
      let ilegivel = "";
      const reg = await noDrivePorPasta(HubSite.t("t1131") + DriveInv.aspas(pasta) + HubSite.t("t1132") + MIME_PASTA + "'", async (pastas) => {
        for (const p of pastas) {
          const dentro = (await DriveInv.buscar(HubSite.t("t121") + DriveInv.aspas(p.id) + HubSite.t("t122") +
            DriveInv.aspas(id + ".json") + "'")).sort(maisNovoPrimeiro);
          for (const f of dentro) {
            let lido;
            try {
              lido = JSON.parse(await DriveInv.lerTexto(f.id));
            } catch (e2) {
              if (e2 instanceof SyntaxError) { ilegivel = "o registro " + id + HubSite.t("t1808") + e2.message + ")"; continue; }
              throw e2;
            }
            if (lido && lido.id === id) return lido;
          }
        }
        return null;
      });
      if (!reg || reg.id !== id) throw new Error(ilegivel || "o registro " + id + HubSite.t("t1809") + pasta + HubSite.t("t1810"));
      if (!Array.isArray(reg[HubSite.t("t2350")])) throw new Error(HubSite.t("t1811"));
      l.linhas = reg[HubSite.t("t2350")].map((x) => String(x));
      l.destaques = Array.isArray(reg.destaques) ? reg.destaques.map((x) => String(x)) : [];
      l.total = typeof reg[HubSite.t("t2351")] === "number" ? reg[HubSite.t("t2351")] : l.linhas.length;
      l.estado = "ok";
    } catch (e) {
      l.estado = "erro";
      l.motivo = DriveInv.explicar(e);
    } finally {
      desenharConteudo();
    }
  }
  function releituraPeriodica() {
    setInterval(() => { if (document.visibilityState === "visible") carregar(); }, RELER_MS);
    setInterval(agendarWmsCiclo, WMS_CICLO_CONFERIR_MS);
    document.addEventListener("visibilitychange", () => {
      document.documentElement.classList.toggle("h-oculto", document.visibilityState !== "visible");
      if (document.visibilityState === "visible" && (!E.lidoEm || Date.now() - E.lidoEm.getTime() > RELER_MS)) carregar();
    });
  }
  $("hub-atualizar").addEventListener("click", () => carregar(true));
  $("hub-sincronizar").addEventListener("click", sincronizarTudo);
  window.addEventListener("hashchange", () => { const a = abaDoEndereco(); if (a && a !== E.aba) irParaAba(a); });
  render();
  carregar();
  descobrirDono();
  releituraPeriodica();
})();
