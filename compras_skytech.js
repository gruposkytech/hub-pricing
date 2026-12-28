(function () {
  "use strict";
  const ORDEM_CANAL = ["atrasado", "nacional", "china"];
  const ROTULO_CANAL = { atrasado: "Atrasado", nacional: "Nacional", china: "China", [HubSite.t("t2995")]: "Sem falta",
    [HubSite.t("t2996")]: "Não avaliado" };
  const ROTULO_ERA = { china: "China", nacional: "nacional" };
  const ORDEM_PARTICAO = ["atrasado", "nacional", "china", HubSite.t("t2995"), HubSite.t("t2996")];
  const RETRATOS_SKYTECH = [HubSite.t("t2997"), HubSite.t("t2998")];
  const RETRATOS_WMS = [HubSite.t("t2999"), HubSite.t("t3000"), HubSite.t("t3001")];
  const LOTE_EM_CASA = HubSite.t("t3002");
  const ORIGEM_ATACADO = HubSite.t("t3003");
  const COLUNAS = ["Pedir até", "SKU", "Descrição", "Canal", "Falta", "Sugerido", "R$", "Lotes"];
  const COLUNAS_CONTA = ["Semana", "Dias", "Venda própria", HubSite.t("t3004"), "Lotes NF", "Lotes aceite", "Em casa",
    HubSite.t("t3005"), "Disponível", "Falta"];
  const LOTES_NA_LINHA = HubSite.t("t1834");
  const ITENS_POR_LISTA = HubSite.t("t1816");
  const NOTA_KIT = HubSite.t("t3006") +
    HubSite.t("t3007");
  function ehNumero(v) { return typeof v === "number" && isFinite(v); }
  function cmp(a, b) { return a < b ? -1 : a > b ? 1 : 0; }
  function dois(n) { return (n < 10 ? "0" : "") + n; }
  function diaLocal(d) { return d.getFullYear() + "-" + dois(d.getMonth() + 1) + "-" + dois(d.getDate()); }
  function meioDia(dia) { return new Date(String(dia).slice(0, 10) + "T12:00:00"); }
  function diasEntre(de, ate) { return Math.round((meioDia(ate).getTime() - meioDia(de).getTime()) / 86400000); }
  function fimDaSemana(hoje) {
    const d = meioDia(hoje), dia = d.getDay();
    d.setDate(d.getDate() + (dia === 0 ? 0 : 7 - dia));
    return diaLocal(d);
  }
  function unicos(xs) { const v = {}; const out = []; xs.forEach((x) => { if (!v[x]) { v[x] = true; out.push(x); } }); return out; }
  function plural(ctx, n, um, varios) { return ctx.inteiro(n) + " " + (n === 1 ? um : varios); }
  function porCento(fr) { return ehNumero(fr) ? Math.round(fr * 100) + "%" : "—"; }
  function somaValor(ls) { return ls.reduce((t, x) => t + (ehNumero(x.p.valor) ? x.p.valor : 0), 0); }
  function canalEfetivo(p, hoje) { return p.canal === "atrasado" || p[HubSite.t("t3108")] < hoje ? "atrasado" : p.canal; }
  function rotuloCanal(p, hoje) {
    const c = canalEfetivo(p, hoje);
    return (ROTULO_CANAL[c] || c) + (c !== p.canal ? " (era " + (ROTULO_ERA[p.canal] || p.canal) + ")" : "");
  }
  function normalizar(escolha) {
    const e = escolha || {};
    return { canal: ORDEM_CANAL.indexOf(e.canal) >= 0 ? e.canal : "", tipo: e.tipo === "peca" || e.tipo === "kit" ? e.tipo : "",
      fornecedor: typeof e.fornecedor === "string" ? e.fornecedor : "", semana: e.semana === true };
  }
  function pedidosDoDoc(doc, hoje) {
    const ls = [];
    (doc[HubSite.t("t3109")] || []).forEach((e) => (e.pedidos || []).forEach((p) => {
      if (p && p[HubSite.t("t3108")]) ls.push({ e, p, canal: canalEfetivo(p, hoje), chave: e.sku + "|" + p.canal + "|" + p[HubSite.t("t3108")] });
    }));
    ls.sort((a, b) => cmp(a.p[HubSite.t("t3108")], b.p[HubSite.t("t3108")]) || ORDEM_CANAL.indexOf(a.canal) - ORDEM_CANAL.indexOf(b.canal) ||
      cmp(String(a.e.sku), String(b.e.sku)));
    return ls;
  }
  function foraDaConta(ctx, n) { return plural(ctx, n, HubSite.t("t3008"), HubSite.t("t3009")) + HubSite.t("t3010"); }
  function naoAvaliados(doc) {
    const r = doc.resumo || {};
    const n = ehNumero(r[HubSite.t("t3110")]) ? r[HubSite.t("t3110")] : 0;
    return { n, todos: n > 0 && ehNumero(r[HubSite.t("t3111")]) && n >= r[HubSite.t("t3111")] };
  }
  function lotesReais(e) { return (e.lotes || []).filter((l) => l && l.base !== LOTE_EM_CASA); }
  function fracaoDosLotes(skus) {
    let nf = 0, ac = 0;
    skus.forEach((e) => (e.semanas || []).forEach((s) => {
      nf += ehNumero(s[HubSite.t("t3112")]) ? s[HubSite.t("t3112")] : 0;
      ac += ehNumero(s[HubSite.t("t3113")]) ? s[HubSite.t("t3113")] : 0;
    }));
    return nf + ac > 0 ? { nf: nf / (nf + ac), aceite: ac / (nf + ac) } : null;
  }
  function faixaViolacoes(doc, ctx) {
    const viol = Array.isArray(doc.violacoes) ? doc.violacoes : [];
    if (!viol.length) return null;
    return ctx.el("div", { class: HubSite.t("t3011") },
      ctx.el("p", {}, HubSite.t("t3012") + plural(ctx, viol.length, "divergência", "divergências") +
        HubSite.t("t3013")),
      ctx.el("ul", {}, viol.map((x) => ctx.el("li", {}, String(x)))));
  }
  function idadeDoGrupo(idades, destinos) {
    let pior = 0, falta = [];
    destinos.forEach((d) => {
      const i = idades[d] || {};
      if (!ehNumero(i.horas)) falta.push(i.motivo || d);
      else if (i.horas > pior) pior = i.horas;
    });
    return { horas: falta.length ? null : pior, falta };
  }
  function faixaFrescor(doc, ctx, zz63) {
    const idades = doc.idades || {};
    const sky = idadeDoGrupo(idades, RETRATOS_SKYTECH), wms = idadeDoGrupo(idades, RETRATOS_WMS);
    const idade = (g) => (g.horas === null ? "faltando (" + g.falta.join("; ") + ")" : "com " + ctx.inteiro(g.horas) + " h");
    const quando = (x) => (x && x.data ? ctx.dataCurta(x.data) + (x.fornecedor ? " (" + ctx.nomeFornecedor(x.fornecedor) + ")" : "") : "sem registro");
    const vale = doc[HubSite.t("t3114")] ? new Date(doc[HubSite.t("t3114")]) : null;
    const vencido = !vale || isNaN(vale.getTime()) || vale.getTime() < Date.now();
    const velho = sky.horas === null || wms.horas === null || sky.horas > zz63 || wms.horas > zz63;
    const partes = ["retrato Skytech " + idade(sky), HubSite.t("t3014") + idade(wms),
      "último aceite " + quando(idades[HubSite.t("t3115")]), "última NF " + quando(idades[HubSite.t("t3116")]),
      doc[HubSite.t("t3114")] ? "válido até " + ctx.dataHora(doc[HubSite.t("t3114")]) : HubSite.t("t3015"),
      "gerado " + ctx.dataHora(doc[HubSite.t("t1856")])];
    if (vencido) partes.push(HubSite.t("t3016"));
    else if (velho) partes.push(HubSite.t("t3017") + ctx.inteiro(zz63) + HubSite.t("t3018"));
    return ctx.el("p", { class: (vencido || velho || doc[HubSite.t("t2061")] ? HubSite.t("t721") : HubSite.t("t1256")) + HubSite.t("t3019") },
      partes.join(" · "));
  }
  function blocoResumo(doc, ctx, pedidos, hoje) {
    const el = ctx.el, r = doc.resumo || {}, na = naoAvaliados(doc);
    const deHoje = pedidos.filter((x) => x.canal === "atrasado" || x.p[HubSite.t("t3108")] <= hoje);
    const skus = unicos(deHoje.map((x) => x.e.sku));
    const valor = somaValor(deHoje), china = somaValor(deHoje.filter((x) => x.canal === "china"));
    const atrasados = unicos(deHoje.filter((x) => x.canal === "atrasado").map((x) => x.e.sku)).length;
    const lotes = unicos((doc[HubSite.t("t3117")] || []).filter((l) => l && l.base !== LOTE_EM_CASA).map((l) => l.fornecedor + "|" + l[HubSite.t("t2175")])).length;
    const out = [na.todos ? el("p", { class: HubSite.t("t3020") }, el("strong", {}, "Sem avaliação: " +
        plural(ctx, na.n, "SKU", "SKUs") + HubSite.t("t3021")))
      : el("p", { class: HubSite.t("t3022") }, el("strong", {}, "Pedir hoje: " + plural(ctx, skus.length, "SKU", "SKUs") + ", " +
        ctx.brlRedondo(valor) + " (China " + ctx.brlRedondo(china) + " · nacional " + ctx.brlRedondo(valor - china) + ") · Atrasados: " +
        ctx.inteiro(atrasados) + HubSite.t("t3023") + ctx.inteiro(lotes)), na.n ? " · " + foraDaConta(ctx, na.n) : "")];
    const porOrigem = {};
    deHoje.forEach((x) => { if (ehNumero(x.p.valor)) porOrigem[x.e[HubSite.t("t2992")] || HubSite.t("t3024")] = (porOrigem[x.e[HubSite.t("t2992")] || HubSite.t("t3024")] || 0) + x.p.valor; });
    const zz96 = unicos(deHoje.filter((x) => !ehNumero(x.p.valor) && x.p.sugerido).map((x) => x.e.sku)).length;
    const doDia = unicos(deHoje.map((x) => x.e.sku)).map((s) => deHoje.find((x) => x.e.sku === s).e);
    const fr = fracaoDosLotes(doDia);
    const q = Object.keys(porOrigem).sort().map((o) => ctx.brlRedondo(porOrigem[o]) + " pelo " + o);
    if (zz96) q.push(plural(ctx, zz96, HubSite.t("t1410"), HubSite.t("t1411")) + HubSite.t("t3025"));
    if (fr) q.push(HubSite.t("t3026") + porCento(fr.nf) + HubSite.t("t3027") + porCento(fr.aceite) + HubSite.t("t3028"));
    if (q.length) out.push(el("p", { class: HubSite.t("t3029") }, HubSite.t("t3030") + q.join(" · ") + "."));
    const hz = (doc.parametros || {})[HubSite.t("t3118")];
    const t = [(ehNumero(hz) ? HubSite.t("t3031") + ctx.inteiro(hz) + " semanas: " : "No horizonte: ") + ctx.brlRedondo(r[HubSite.t("t2161")])];
    const vo = r[HubSite.t("t3119")] || {};
    Object.keys(vo).sort().forEach((o) => t.push(ctx.brlRedondo(vo[o]) + " pelo " + o));
    if (r[HubSite.t("t3120")]) t.push(plural(ctx, r[HubSite.t("t3120")], HubSite.t("t1410"), HubSite.t("t1411")) + HubSite.t("t3025"));
    if (ehNumero(r[HubSite.t("t3121")])) t.push("lotes com " + porCento(r[HubSite.t("t3121")]) + HubSite.t("t3027") + porCento(r[HubSite.t("t3122")]) + HubSite.t("t3028"));
    if (r[HubSite.t("t3123")]) t.push(ctx.decimal(r[HubSite.t("t3123")], 1) + HubSite.t("t3032"));
    const fora = [];
    if (r[HubSite.t("t3110")]) fora.push(plural(ctx, r[HubSite.t("t3110")], HubSite.t("t3033"), HubSite.t("t3034")));
    if (r[HubSite.t("t3124")]) fora.push(plural(ctx, r[HubSite.t("t3124")], HubSite.t("t3035"), HubSite.t("t3036")) +
      (ehNumero(r[HubSite.t("t3125")]) ? " (" + plural(ctx, r[HubSite.t("t3125")], "aparelho", "aparelhos") + ")" : ""));
    if (r[HubSite.t("t3126")]) fora.push(plural(ctx, r[HubSite.t("t3126")], HubSite.t("t3037"), HubSite.t("t3038")));
    if (fora.length) t.push(HubSite.t("t3039") + fora.join(", "));
    out.push(el("p", { class: HubSite.t("t3040") }, t.join(" · ") + "."));
    const pc = r[HubSite.t("t3127")] || {};
    const ks = ORDEM_PARTICAO.filter((c) => ehNumero(pc[c])).concat(Object.keys(pc).filter((c) => ORDEM_PARTICAO.indexOf(c) < 0));
    if (ks.length) {
      out.push(el("p", { class: HubSite.t("t3041") }, plural(ctx, r[HubSite.t("t3111")], "SKU", "SKUs") + HubSite.t("t3042") +
        ks.map((c) => (ROTULO_CANAL[c] || c) + " " + ctx.inteiro(pc[c])).join(" · ") + "."));
    }
    return out;
  }
  function lista(ctx, titulo, itens) {
    if (!itens.length) return [];
    const mostra = itens.slice(0, ITENS_POR_LISTA);
    const ul = ctx.el("ul", {}, mostra.map((t) => ctx.el("li", {}, t)));
    if (itens.length > mostra.length) ul.append(ctx.el("li", {}, "e mais " + ctx.inteiro(itens.length - mostra.length) + HubSite.t("t3043")));
    return [ctx.el("p", {}, titulo), ul];
  }
  function faixaFora(doc, ctx) {
    const na = doc[HubSite.t("t2996")] || [], ss = doc[HubSite.t("t3128")] || [], sc = doc[HubSite.t("t3129")] || [];
    if (!na.length && !ss.length && !sc.length) return null;
    const onde = (x) => ctx.nomeFornecedor(x.fornecedor) + " " + (x[HubSite.t("t2175")] || "sem lote") + " · " + (x.modelo || "sem modelo");
    const aparelhos = (x) => (ehNumero(x.aparelhos) ? " (" + plural(ctx, x.aparelhos, "aparelho", "aparelhos") + ")" : "");
    const porMotivo = {};
    na.filter((x) => x.nivel === "sku").forEach((x) => {
      const m = x.motivo || "sem motivo";
      (porMotivo[m] = porMotivo[m] || []).push(String(x.sku) + (x.tipo === "kit" ? " (kit)" : ""));
    });
    const itensNa = Object.keys(porMotivo).map((m) => m + ": " + porMotivo[m].slice(0, ITENS_POR_LISTA * 2).join(", ") +
      (porMotivo[m].length > ITENS_POR_LISTA * 2 ? " e mais " + ctx.inteiro(porMotivo[m].length - ITENS_POR_LISTA * 2) : ""))
      .concat(na.filter((x) => x.nivel !== "sku").map((x) => onde(x) + aparelhos(x) + ": " + (x.motivo || "sem motivo")));
    const itensSs = ss.map((x) => onde(x) + aparelhos(x) + ": " + (x.motivo || "sem motivo") + (x.parcial ? HubSite.t("t3044") : ""));
    return ctx.el("div", { class: HubSite.t("t3045") },
      ctx.el("p", {}, ctx.el("strong", {}, HubSite.t("t3046"))),
      ...lista(ctx, "Não avaliado:", itensNa),
      ...lista(ctx, HubSite.t("t3047"), itensSs),
      ...(sc.length ? [ctx.el("p", {}, HubSite.t("t3048") + sc.slice(0, ITENS_POR_LISTA * 2).join(", ") +
        (sc.length > ITENS_POR_LISTA * 2 ? " e mais " + ctx.inteiro(sc.length - ITENS_POR_LISTA * 2) : "") + ".")] : []));
  }
  function faixaAvisos(doc, ctx) {
    const itens = (doc.avisos || []).map(String);
    if (doc[HubSite.t("t3130")]) {
      itens.push(plural(ctx, doc[HubSite.t("t3130")], HubSite.t("t3049"),
        HubSite.t("t3050")));
    }
    if (!itens.length) return null;
    return ctx.el("div", { class: HubSite.t("t3051") }, ctx.el("p", {}, HubSite.t("t3052")),
      ctx.el("ul", {}, itens.map((t) => ctx.el("li", {}, t))));
  }
  function blocoConta(doc, ctx, x, colunas, hoje) {
    const el = ctx.el, e = x.e, p = x.p;
    const num = (v, c) => (ehNumero(v) ? ctx.decimal(v, c) : "—");
    const caixa = ((doc.parametros || {}).caixa || {})[e.sku];
    const frases = [];
    frases.push("Pedido " + rotuloCanal(p, hoje) + ": " + ctx.inteiro(p.sugerido) + HubSite.t("t3053") + num(p.qtd, 1) +
      (e.tipo === "kit" && caixa ? HubSite.t("t3054") + ctx.inteiro(caixa) : "") + HubSite.t("t3055") + ctx.dataCurta(p[HubSite.t("t3131")]) +
      ", pedir até " + ctx.dataCurta(p[HubSite.t("t3108")]) + ".");
    const outros = (e.pedidos || []).filter((y) => y !== p);
    if (outros.length) frases.push(HubSite.t("t3056") + outros.map((y) => rotuloCanal(y, hoje) + " até " +
      ctx.dataCurta(y[HubSite.t("t3108")]) + ", " + ctx.inteiro(y.sugerido) + " un.").join("; ") + ".");
    frases.push((ehNumero(e[HubSite.t("t3132")]) ? HubSite.t("t3057") + ctx.brl(e[HubSite.t("t3132")]) + " por un. (" + (e[HubSite.t("t2992")] || HubSite.t("t3024")) + ")."
      : HubSite.t("t3058")) +
      HubSite.t("t3059") + num(e[HubSite.t("t3133")], 2) + HubSite.t("t3060") + num(e[HubSite.t("t3134")], 2) +
      HubSite.t("t3061") + num(e[HubSite.t("t3135")], 2) + "/dia. Saldo " + num(e[HubSite.t("t3136")], 0) + HubSite.t("t3062") +
      num(e[HubSite.t("t3137")], 0) + HubSite.t("t3063"));
    if (ehNumero(e[HubSite.t("t3106")])) frases.push(HubSite.t("t3064") + num(e[HubSite.t("t3106")], 0) + HubSite.t("t3065") + num(e[HubSite.t("t3107")], 1) +
      HubSite.t("t3066") + (e[HubSite.t("t3138")] ? " (" + e[HubSite.t("t3138")] + ")" : "") + ".");
    const comprado = (e.comprado || []).map((c) => ctx.nomeFornecedor(c.fornecedor) + " " + (c.pedido || "") + ": " + num(c.qtd, 0) +
      " un., chega " + ctx.dataCurta(c.chegada) + (c.origem ? " (" + c.origem + ")" : ""));
    if (comprado.length) frases.push("A caminho: " + comprado.join("; ") + ".");
    const lotes = (e.lotes || []).map((l) => (l.base === LOTE_EM_CASA ? "em casa: " + num(l.qtd, 1) :
      ctx.nomeFornecedor(l.fornecedor) + " " + l[HubSite.t("t2175")] + " (" + (l.base === "nf" ? "NF" : "aceite") + " de " + ctx.dataCurta(l[HubSite.t("t3139")]) + ", " +
      num(l.aparelhos, 0) + HubSite.t("t3067") + num(l.conversao, 2) + "): " + num(l.qtd, 1)));
    if (lotes.length) frases.push("Lotes: " + lotes.join("; ") + ".");
    if (ehNumero(e[HubSite.t("t3123")]) && e[HubSite.t("t3123")] > 0) frases.push(num(e[HubSite.t("t3123")], 1) + HubSite.t("t3068"));
    const tabela = el("table", { class: HubSite.t("t3069") },
      el("thead", {}, el("tr", {}, ...COLUNAS_CONTA.map((t) => el("th", {}, t)))),
      el("tbody", {}, (e.semanas || []).map((s) => el("tr", { class: s.semana === p[HubSite.t("t3131")] ? HubSite.t("t3070") : null },
        el("td", {}, ctx.dataCurta(s.semana)), el("td", { class: "h-num" }, num(s.dias, 1)),
        el("td", { class: "h-num" }, num(s[HubSite.t("t3140")], 1)), el("td", { class: "h-num" }, num(s[HubSite.t("t3141")], 1)),
        el("td", { class: "h-num" }, num(s[HubSite.t("t3112")], 1)), el("td", { class: "h-num" }, num(s[HubSite.t("t3113")], 1)),
        el("td", { class: "h-num" }, num(s[HubSite.t("t2066")], 1)),
        el("td", { class: "h-num" }, num(s[HubSite.t("t3142")], 1) + (s[HubSite.t("t3143")] ? " (" + s[HubSite.t("t3143")] + ")" : "")),
        el("td", { class: "h-num" }, num(s.disponivel, 1)), el("td", { class: "h-num" }, num(s.falta, 1))))));
    return el("tr", { class: HubSite.t("t3071"), "data-conta": x.chave }, el("td", { colspan: String(colunas) },
      ...frases.map((f) => el("p", {}, f)),
      e.aviso ? el("p", { class: HubSite.t("t428") }, e.aviso) : null,
      el("p", {}, HubSite.t("t3072")),
      el("div", { class: "h-rolagem" }, tabela)));
  }
  function linhaPedido(ctx, x, hoje, aberto, aoAbrir, botoes) {
    const el = ctx.el, e = x.e, p = x.p;
    const vencido = p[HubSite.t("t3108")] < hoje ? diasEntre(p[HubSite.t("t3108")], hoje) : 0;
    const canal = rotuloCanal(p, hoje) + (vencido ? " · venceu há " + ctx.inteiro(vencido) + " d" : "");
    const reais = lotesReais(e), casa = (e.lotes || []).filter((l) => l && l.base === LOTE_EM_CASA);
    const nomes = reais.slice(0, LOTES_NA_LINHA).map((l) => ctx.nomeFornecedor(l.fornecedor) + " " + l[HubSite.t("t2175")] + (l.base === "nf" ? " (NF)" : " (aceite)"));
    if (reais.length > LOTES_NA_LINHA) nomes.push("+" + ctx.inteiro(reais.length - LOTES_NA_LINHA));
    casa.forEach((l) => nomes.push("em casa " + ctx.decimal(l.qtd, 0)));
    const botao = el("button", { type: "button", class: HubSite.t("t3073"), "data-abre": x.chave, "aria-expanded": String(aberto === x.chave),
      title: HubSite.t("t3074"), onclick: () => aoAbrir(x.chave) }, String(e.sku));
    botoes[x.chave] = botao;
    return el("tr", { "data-sku": e.sku, "data-canal": x.canal, "data-pedir": p[HubSite.t("t3108")] },
      el("td", {}, ctx.dataCurta(p[HubSite.t("t3108")])),
      el("td", {}, botao),
      el("td", {}, e.descricao || "—", e.tipo === "kit" ? el("span", { class: HubSite.t("t3075") }, "kit") : null),
      el("td", {}, canal),
      el("td", { class: "h-num" }, ctx.decimal(p.qtd, 1)),
      el("td", { class: "h-num" }, ctx.inteiro(p.sugerido)),
      el("td", { class: "h-num" }, ehNumero(p.valor) ? ctx.brlRedondo(p.valor) : HubSite.t("t3076"),
        e[HubSite.t("t2992")] === ORIGEM_ATACADO && ehNumero(p.valor) ? el("span", { class: HubSite.t("t3075") }, HubSite.t("t3077")) : null),
      el("td", {}, nomes.length ? nomes.join(" · ") : "—"));
  }
  function filtrar(pedidos, esc, hoje) {
    const fim = fimDaSemana(hoje);
    return pedidos.filter((x) => (!esc.canal || x.canal === esc.canal) && (!esc.tipo || x.e.tipo === esc.tipo) &&
      (!esc.fornecedor || lotesReais(x.e).some((l) => l.fornecedor === esc.fornecedor)) && (!esc.semana || x.p[HubSite.t("t3108")] <= fim));
  }
  function desenhar(doc, ctx, escolha) {
    const d = doc || {}, el = ctx.el, esc = normalizar(escolha);
    const zz63 = ehNumero((d.parametros || {})[HubSite.t("t3144")]) ? d.parametros[HubSite.t("t3144")] : HubSite.t("t2891");
    const hoje = diaLocal(new Date());
    const raiz = el("div", { class: HubSite.t("t3078") });
    const viol = faixaViolacoes(d, ctx);
    if (viol) raiz.append(viol);
    raiz.append(el("section", { class: "h-bloco" }, el("h2", {}, "Compras Skytech"),
      el("p", { class: "h-nota" }, HubSite.t("t3079") +
        HubSite.t("t3080") +
        HubSite.t("t3081") +
        HubSite.t("t3082"))));
    raiz.append(faixaFrescor(d, ctx, zz63));
    if (d[HubSite.t("t2061")] || !d.versao) {
      raiz.append(el("p", { class: HubSite.t("t721") }, (d.aviso || (HubSite.t("t3083") + (d[HubSite.t("t2061")] || HubSite.t("t3084")))) +
        HubSite.t("t3085")));
      [faixaFora(d, ctx), faixaAvisos(d, ctx)].forEach((x) => { if (x) raiz.append(x); });
      return raiz;
    }
    const pedidos = pedidosDoDoc(d, hoje), na = naoAvaliados(d);
    raiz.append(el("section", { class: "h-bloco" }, ...blocoResumo(d, ctx, pedidos, hoje)));
    [faixaFora(d, ctx), faixaAvisos(d, ctx)].forEach((x) => { if (x) raiz.append(x); });
    const fornecedores = unicos((d[HubSite.t("t3109")] || []).reduce((t, e) => t.concat(lotesReais(e).map((l) => l.fornecedor)), [])).sort(cmp);
    if (esc.fornecedor && fornecedores.indexOf(esc.fornecedor) < 0) {
      esc.fornecedor = "";
      if (typeof ctx.guardar === "function") ctx.guardar({ canal: esc.canal, tipo: esc.tipo, fornecedor: "", semana: esc.semana });
    }
    const caixaTabela = el("div", { class: HubSite.t("t3086") });
    let aberto = null;
    const trocar = (campo, valor) => {
      esc[campo] = valor;
      const copia = { canal: esc.canal, tipo: esc.tipo, fornecedor: esc.fornecedor, semana: esc.semana };
      if (typeof ctx.guardar === "function") { ctx.guardar(copia); desenharTabela(); } else ctx.aoMudar(copia);
    };
    const seletor = (campo, rotulo, opcoes) => el("label", { class: HubSite.t("t3087") }, rotulo,
      el("select", { class: HubSite.t("t3088"), "data-filtro": campo, onchange: (ev) => trocar(campo, ev.target.value) },
        ...opcoes.map((o) => el("option", { value: o[0], selected: o[0] === esc[campo] }, o[1]))));
    const filtros = el("div", { class: HubSite.t("t3089") },
      seletor("canal", "Canal", [["", "Todos"], ["atrasado", "Atrasado"], ["nacional", "Nacional"], ["china", "China"]]),
      seletor("tipo", HubSite.t("t3090"), [["", HubSite.t("t3091")], ["peca", "Só peças"], ["kit", "Só kits"]]),
      seletor("fornecedor", "Lote de", [["", HubSite.t("t3092")]].concat(fornecedores.map((f) => [f, ctx.nomeFornecedor(f)]))),
      el("label", { class: HubSite.t("t3087") }, el("input", { type: "checkbox", "data-filtro": "semana", checked: esc.semana,
        onchange: (ev) => trocar("semana", ev.target.checked === true) }), HubSite.t("t3093") + ctx.dataCurta(fimDaSemana(hoje)) + ")"));
    function desenharTabela(focar) {
      const vistos = filtrar(pedidos, esc, hoje);
      const aoAbrir = (chave) => { aberto = aberto === chave ? null : chave; desenharTabela(chave); };
      const corpo = [], botoes = {};
      vistos.forEach((x) => {
        corpo.push(linhaPedido(ctx, x, hoje, aberto, aoAbrir, botoes));
        if (aberto === x.chave) corpo.push(blocoConta(d, ctx, x, COLUNAS.length, hoje));
      });
      const tabela = el("table", { class: HubSite.t("t3094") },
        el("thead", {}, el("tr", {}, ...COLUNAS.map((t) => el("th", {}, t)))), el("tbody", {}, corpo));
      const fora = na.n ? foraDaConta(ctx, na.n) : "";
      const vazia = pedidos.length ? HubSite.t("t3095") + (fora ? "; " + fora : "") + "." :
        na.todos ? HubSite.t("t3096") + fora + HubSite.t("t3097") :
        fora ? HubSite.t("t3098") + fora + "." : HubSite.t("t3099");
      const nota = pedidos.length ? [el("p", { class: "h-nota" }, plural(ctx, vistos.length, "pedido", "pedidos") +
        (vistos.length === pedidos.length ? "" : " de " + ctx.inteiro(pedidos.length)) +
        HubSite.t("t3100"))] : [];
      caixaTabela.replaceChildren(...nota, ctx.tabelaOuFrase(el("div", { class: "h-rolagem" }, tabela), vazia));
      const b = focar ? botoes[focar] : null;
      if (b && typeof b.focus === "function") b.focus();
    }
    desenharTabela();
    const semFalta = (d[HubSite.t("t3109")] || []).filter((e) => e.canal === HubSite.t("t2995")).length;
    raiz.append(el("section", { class: "h-bloco" }, el("h2", {}, "Pedidos"), filtros,
      el("p", { class: HubSite.t("t3101") }, NOTA_KIT), caixaTabela,
      semFalta ? el("p", { class: HubSite.t("t3102") }, plural(ctx, semFalta, HubSite.t("t3103"), HubSite.t("t3104")) +
        HubSite.t("t3105")) : null));
    return raiz;
  }
  window.ComprasSkytech = { desenhar: desenhar };
})();
