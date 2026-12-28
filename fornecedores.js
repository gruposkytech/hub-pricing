(function () {
  const ROTULO_METODO = { unidade: HubSite.t("t2469"), [HubSite.t("t2897")]: HubSite.t("t2470"), modelo: "modelo" };
  const CLASSES = ["Comprar já", HubSite.t("t2471"), "Negociar", HubSite.t("t2472"), "Evitar", HubSite.t("t2473"),
    "Sem medida", "Inviável", "Sem referência"];
  const TOM_CLASSE = { "Comprar já": "bom", [HubSite.t("t2471")]: "bom", "Negociar": "sinal", [HubSite.t("t2472")]: "sinal",
    "Evitar": "ruim", [HubSite.t("t2473")]: "ruim", "Inviável": "ruim" };
  const GRADES_CQE = [HubSite.t("t266"), "MUITO BOM", "BOM", "OUTLET"];
  const FORNECEDORES_OPORTUNIDADE = [HubSite.t("t2474"), HubSite.t("t1452"), HubSite.t("t2475")];
  const ORDEM_GRADE = [HubSite.t("t266"), "MUITO BOM", "BOM", "OUTLET", "SEM GRADE"];
  const N_CORES = HubSite.t("t2894");
  const NOTA_PARADO = HubSite.t("t2476");
  const PASSO_APARELHOS = HubSite.t("t2889");
  const FILTROS_OPORTUNIDADE = [HubSite.t("t2477"), "classe", HubSite.t("t2478")];
  const LARG_PADRAO = HubSite.t("t2895");
  let ESC = {};
  let DOC = null;
  let LARG = LARG_PADRAO;
  let DICA = null;
  let OUVINDO_ROLAGEM = false;
  function nomeModelo(m) { return String(m || "—").split("_").join(" "); }
  function metodo(m) { return ROTULO_METODO[m] || m || "método desconhecido"; }
  function ehNumero(v) { return typeof v === "number" && isFinite(v); }
  function diaMes(ctx, iso) { const t = ctx.dataCurta(iso); return t.length === 10 ? t.slice(0, 5) : t; }
  function unicos(lista) { const vistos = []; lista.forEach((x) => { if (vistos.indexOf(x) < 0) vistos.push(x); }); return vistos; }
  function porMetrica(destaques) { const m = {}; (destaques || []).forEach((x) => { if (x && x.metrica) m[x.metrica] = x; }); return m; }
  const ZZ80 = {
    [HubSite.t("t2582")]: { sentido: -HubSite.t("t1818"), [HubSite.t("t568")]: HubSite.t("t1818") },
    [HubSite.t("t2585")]: { sentido: -HubSite.t("t1818"), [HubSite.t("t568")]: HubSite.t("t1818") },
    [HubSite.t("t2638")]: { sentido: -HubSite.t("t1818"), [HubSite.t("t568")]: HubSite.t("t1818") },
    [HubSite.t("t2588")]: { sentido: HubSite.t("t1818") },
    [HubSite.t("t2590")]: { sentido: -HubSite.t("t1818") },
    [HubSite.t("t2898")]: { sentido: -HubSite.t("t1818") },
    [HubSite.t("t2594")]: { sentido: -HubSite.t("t1818"), zero: HubSite.t("t2896"), bom: HubSite.t("t2479"), ruim: HubSite.t("t2480") },
    [HubSite.t("t2596")]: { sentido: HubSite.t("t1818") },
    [HubSite.t("t2899")]: { sentido: HubSite.t("t1818"), [HubSite.t("t1989")]: HubSite.t("t1831") },
    [HubSite.t("t2599")]: { sentido: HubSite.t("t1818") },
    [HubSite.t("t2604")]: { sentido: -HubSite.t("t1818") },
    lead: { sentido: -HubSite.t("t1818") },
  };
  function mediana(valores) {
    const a = valores.filter(ehNumero).sort((x, y) => x - y);
    if (a.length < HubSite.t("t2468")) return null;
    const m = Math.floor(a.length / 2);
    return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2;
  }
  function avaliar(v, zz19, med, fmt) {
    if (!zz19 || !ehNumero(v)) return null;
    const f = fmt || String;
    if (ehNumero(zz19[HubSite.t("t568")]) && v >= zz19[HubSite.t("t568")]) return { tom: "ruim", motivo: "Pede " + f(zz19[HubSite.t("t568")]) + HubSite.t("t2481") };
    if (ehNumero(zz19.zero)) {
      const d = v * zz19.sentido;
      return d > zz19.zero ? { tom: "bom", motivo: zz19.bom } : d < -zz19.zero ? { tom: "ruim", motivo: zz19.ruim } : null;
    }
    if (!ehNumero(med)) return null;
    const zz18 = ehNumero(zz19[HubSite.t("t1989")]) ? zz19[HubSite.t("t1989")] : Math.abs(med) * HubSite.t("t2");
    const dif = (v - med) * zz19.sentido;
    if (dif > zz18) return { tom: "bom", motivo: HubSite.t("t2482") + f(med) + ")" };
    if (dif < -zz18) return { tom: "ruim", motivo: HubSite.t("t2483") + f(med) + ")" };
    return null;
  }
  function medianas(linhas, chaves) { const m = {}; chaves.forEach((k) => { m[k] = mediana(linhas.map((r) => r[k])); }); return m; }
  function classeTom(a) { return a && a.tom ? " h-forn-" + a.tom : ""; }
  function quadro(ctx, larg, alto, rotulo, filhos) {
    return ctx.svg("svg", { viewBox: "0 0 " + larg + " " + alto, class: HubSite.t("t2484"), role: "img", "aria-label": rotulo || "gráfico" }, ...filhos);
  }
  function pctCurto(v) { return Math.round(v * 100) + "%"; }
  function formatoCurto(ctx, fmt) { return fmt === ctx.pct ? pctCurto : fmt; }
  function fracaoCss(f) { return Math.round(Math.max(0, Math.min(1, f)) * 1000) / 10 + "%"; }
  function marcasEixo(min, max, n) {
    if (!(max > min)) { const zz18 = Math.abs(max) * 0.1 || 1; min -= zz18; max += zz18; }
    const bruto = (max - min) / Math.max(1, n), mag = Math.pow(10, Math.floor(Math.log10(bruto))), r = bruto / mag;
    const passo = (r <= 1.001 ? 1 : r <= 2.001 ? 2 : r <= 2.501 ? 2.5 : r <= 5.001 ? 5 : 10) * mag;
    const ini = Math.floor(min / passo + 0.001) * passo, fim = Math.ceil(max / passo - 0.001) * passo;
    const marcas = [];
    for (let i = 0; ini + i * passo <= fim + passo / 2; i++) marcas.push(Math.round((ini + i * passo) / passo * 1e6) / 1e6 * passo);
    return { min: ini, max: fim, marcas: marcas };
  }
  function indicesDoEixo(n, cabem) {
    const passo = Math.max(1, Math.ceil(n / Math.max(2, cabem || 6))), idx = [];
    for (let i = 0; i < n; i += passo) if (i === 0 || n - 1 - i >= passo * 0.6) idx.push(i);
    if (n > 1) idx.push(n - 1);
    return idx;
  }
  function grade(ctx, esq, dir, y, rotulo) {
    return [ctx.svg("line", { x1: esq, x2: dir, y1: y, y2: y, class: HubSite.t("t2485") }),
      ctx.svg("text", { x: esq - 8, y: y + 4, "text-anchor": "end", class: HubSite.t("t2486") }, rotulo)];
  }
  function alturaPara(larg, zz81, min, max) { return Math.round(Math.max(min, Math.min(max, larg * zz81))); }
  function barrasH(o, ctx) {
    const cats = o.cats || [], keys = o.keys || [], rot = o.rotulos || {}, fmt = o.fmt || ctx.inteiro, curto = formatoCurto(ctx, fmt);
    const valor = (c, k) => { const v = o.val(c, k); return ehNumero(v) ? v : null; };
    let maior = ehNumero(o.ref) ? o.ref : 0;
    cats.forEach((c) => {
      if (o.stacked) maior = Math.max(maior, keys.reduce((s, k) => s + Math.max(0, valor(c, k) || 0), 0));
      else keys.forEach((k) => { const v = valor(c, k); if (v !== null) maior = Math.max(maior, v); });
    });
    if (maior <= 0) maior = 1;
    const ref = ehNumero(o.ref) ? fracaoCss(o.ref / maior) : null;
    const marcaRef = () => ref ? ctx.el("i", { class: HubSite.t("t2487"), style: "left:" + ref, "aria-hidden": "true" }) : null;
    const dica = (c, k, v, a) => String(c) + "\n" + (keys.length > 1 || rot[k] ? (rot[k] || k) + ": " : "") + fmt(v) + (a && a.motivo ? "\n" + a.motivo : "");
    const linhas = cats.map((c) => {
      const nome = typeof o.aoEscolher === "function"
        ? ctx.el("button", { type: "button", class: HubSite.t("t2488"), "data-dica": HubSite.t("t2489") + c, onclick: (ev) => o.aoEscolher(c, ev) }, String(c))
        : ctx.el("span", { class: HubSite.t("t2490"), "data-dica": String(c) }, String(c));
      const vals = keys.map((k) => valor(c, k));
      if (vals.every((v) => v === null)) return ctx.el("div", { class: HubSite.t("t2491") }, nome, ctx.el("span", { class: HubSite.t("t2492") }, "sem dado"));
      if (o.stacked) {
        const pedacos = keys.map((k, j) => {
          const v = vals[j];
          if (v === null || v <= 0) return null;
          return ctx.el("span", { class: HubSite.t("t2493") + (j % N_CORES), "data-serie": j % N_CORES, style: "width:" + fracaoCss(v / maior), "data-dica": dica(c, k, v) },
            v / maior >= 0.12 ? ctx.el("b", { class: HubSite.t("t2494") }, curto(v)) : null);
        }).filter((x) => x);
        return ctx.el("div", { class: HubSite.t("t2491") }, nome, ctx.el("span", { class: HubSite.t("t2495") }, ...pedacos));
      }
      return ctx.el("div", { class: HubSite.t("t2491") }, nome, ctx.el("span", { class: HubSite.t("t2496") }, ...keys.map((k, j) => {
        const v = vals[j];
        const a = v === null || typeof o.tom !== "function" ? null : o.tom(c, k, v);
        return ctx.el("span", { class: HubSite.t("t2497") },
          ctx.el("span", { class: HubSite.t("t2498") }, v === null ? null
            : ctx.el("span", { class: HubSite.t("t2499") + (j % N_CORES), "data-serie": j % N_CORES, style: "width:" + fracaoCss(v / maior), "data-dica": dica(c, k, v, a) }), marcaRef()),
          ctx.el("span", { class: HubSite.t("t2500") + classeTom(a), "data-dica": a && a.motivo ? a.motivo : null }, v === null ? "—" : fmt(v)));
      })));
    });
    const escala = ref && !o.stacked ? ctx.el("div", { class: HubSite.t("t2501"), "aria-hidden": "true" }, ctx.el("span", {}),
      ctx.el("span", { class: HubSite.t("t2497") }, ctx.el("span", { class: HubSite.t("t2502") },
        ctx.el("span", { style: "left:" + ref }, fmt(o.ref))), ctx.el("span", {}))) : null;
    return ctx.el("div", { class: HubSite.t("t2503") + (o.stacked ? HubSite.t("t2504") : ""), role: "figure", "aria-label": o.titulo || "gráfico" }, escala, ...linhas);
  }
  function linhasTempo(o, ctx) {
    const series = (o.series || []).map((s) => ({ nome: s.nome, points: (s.points || []).filter((p) => p && p.x && ehNumero(p.y)) }));
    const fmt = o.fmt || ctx.inteiro, curto = formatoCurto(ctx, fmt);
    const xs = unicos(series.flatMap((s) => s.points.map((p) => String(p.x)))).sort();
    const ys = series.flatMap((s) => s.points.map((p) => p.y)).concat(ehNumero(o.ref) ? [o.ref] : []);
    const larg = o.largura || 480, alto = o.altura || alturaPara(larg, 0.34, 210, 320), esq = 70, dir = 82, topo = 14, base = 30;
    if (!xs.length || !ys.length) return quadro(ctx, larg, 40, o.titulo, [ctx.svg("text", { x: 8, y: 24, class: HubSite.t("t2505") }, "sem dado")]);
    let lo = Math.min(...ys), hi = Math.max(...ys);
    const zz45 = Math.max(Math.abs(lo), Math.abs(hi)) * 0.04;
    if (hi - lo < zz45) { const meio = (lo + hi) / 2; lo = meio - zz45 / 2; hi = meio + zz45 / 2; }
    const ex = marcasEixo(lo, hi, 4);
    const largPlot = larg - esq - dir;
    const px = (x) => xs.length === 1 ? Math.round(esq + largPlot / 2) : Math.round(esq + xs.indexOf(String(x)) * largPlot / (xs.length - 1));
    const py = (v) => Math.round(topo + (ex.max - v) * (alto - topo - base) / (ex.max - ex.min));
    const filhos = [];
    const rotulados = [];
    ex.marcas.forEach((m) => { if (rotulados.indexOf(curto(m)) < 0) { rotulados.push(curto(m)); filhos.push(...grade(ctx, esq, larg - dir, py(m), curto(m))); } });
    const ultimo = xs.length - 1;
    indicesDoEixo(xs.length, Math.floor(largPlot / 72)).forEach((i) => filhos.push(ctx.svg("text", { x: px(xs[i]), y: alto - 8, class: HubSite.t("t2505"),
      "text-anchor": xs.length === 1 ? "middle" : i === 0 ? "start" : i === ultimo ? "end" : "middle" }, diaMes(ctx, xs[i]))));
    const meia = xs.length > 1 ? largPlot / (xs.length - 1) / 2 : largPlot / 2;
    xs.forEach((x) => {
      const valores = series.map((s) => { const p = s.points.find((q) => String(q.x) === x); return p ? s.nome + ": " + fmt(p.y) : null; }).filter((t) => t);
      const x0 = Math.max(esq - 10, px(x) - meia), x1 = Math.min(larg - dir + 10, px(x) + meia);
      filhos.push(ctx.svg("rect", { x: Math.round(x0), y: topo, width: Math.max(1, Math.round(x1 - x0)), height: alto - topo - base,
        class: HubSite.t("t2506"), "data-dica": ctx.dataCurta(x) + "\n" + valores.join("\n") }));
    });
    const pontas = series.filter((s) => s.points.length).map((s) => {
      const p = s.points[s.points.length - 1];
      return { j: series.indexOf(s), x: px(p.x), y: py(p.y), texto: fmt(p.y) };
    }).sort((a, b) => a.y - b.y);
    pontas.forEach((p, i) => { if (i && p.y - pontas[i - 1].y < 15 && Math.abs(p.x - pontas[i - 1].x) < 70) p.y = pontas[i - 1].y + 15; });
    if (ehNumero(o.ref)) {
      const y = py(o.ref);
      filhos.push(ctx.svg("line", { x1: esq, x2: larg - dir, y1: y, y2: y, class: HubSite.t("t2507") }));
      if (!pontas.some((p) => Math.abs(p.y - y) < 15 && p.x > larg - dir - 40)) {
        filhos.push(ctx.svg("text", { x: larg - dir + 8, y: y + 4, class: HubSite.t("t2508") }, fmt(o.ref)));
      }
    }
    series.forEach((s, j) => {
      const cor = HubSite.t("t2509") + (j % N_CORES);
      if (s.points.length > 1) filhos.push(ctx.svg("polyline", { points: s.points.map((p) => px(p.x) + "," + py(p.y)).join(" "), class: HubSite.t("t2510") + cor, "data-serie": j % N_CORES }));
      s.points.forEach((p) => filhos.push(ctx.svg("circle", { cx: px(p.x), cy: py(p.y), r: 4.5, class: HubSite.t("t2511") + cor, "data-serie": j % N_CORES,
        "data-dica": s.nome + "\n" + ctx.dataCurta(p.x) + ": " + fmt(p.y) })));
    });
    pontas.forEach((p) => filhos.push(ctx.svg("text", { x: p.x + 10, y: p.y + 4, class: HubSite.t("t2512"), "data-serie": p.j % N_CORES }, p.texto)));
    return quadro(ctx, larg, alto, o.titulo, filhos);
  }
  function barrasV(o, ctx) {
    const xs = o.xs || [], keys = o.keys || [], rot = o.rotulos || {}, fmt = o.fmt || ctx.inteiro, curto = formatoCurto(ctx, fmt);
    const rotuloX = o.rotuloX || ((x) => diaMes(ctx, x));
    const larg = o.largura || 480, alto = o.altura || alturaPara(larg, 0.3, 210, 280), esq = 56, dir = 16, topo = 22, base = 30;
    const valor = (x, k) => { const v = o.val(x, k); return ehNumero(v) ? v : null; };
    let maior = 0;
    xs.forEach((x) => {
      if (o.stacked) maior = Math.max(maior, keys.reduce((s, k) => s + Math.max(0, valor(x, k) || 0), 0));
      else keys.forEach((k) => { const v = valor(x, k); if (v !== null) maior = Math.max(maior, v); });
    });
    if (o.stacked && fmt === ctx.pct && maior > 1 && maior < 1.05) maior = 1;
    const ex = marcasEixo(0, maior > 0 ? maior : 1, 4);
    const faixa = xs.length ? (larg - esq - dir) / xs.length : 1;
    const grupo = Math.min(faixa * 0.72, 88);
    const largBarra = Math.max(2, Math.floor(o.stacked ? grupo : (grupo - 3 * (keys.length - 1)) / Math.max(1, keys.length)));
    const altura = (v) => Math.round(Math.max(0, v) * (alto - topo - base) / ex.max);
    const chao = alto - base;
    const filhos = [];
    ex.marcas.forEach((m) => filhos.push(...grade(ctx, esq, larg - dir, chao - altura(m), curto(m))));
    const eixo = indicesDoEixo(xs.length, Math.floor((larg - esq - dir) / 64));
    const cabe = (t) => t.length * 7.5 + 4 <= faixa / (o.stacked ? 1 : Math.max(1, keys.length));
    xs.forEach((x, i) => {
      const meio = esq + (i + 0.5) * faixa;
      const x0 = Math.round(meio - (o.stacked ? largBarra : keys.length * largBarra + 3 * (keys.length - 1)) / 2);
      let acumulado = 0;
      keys.forEach((k, j) => {
        const v = valor(x, k);
        if (v === null) return;
        const h = Math.max(1, altura(v));
        const xb = o.stacked ? x0 : x0 + j * (largBarra + 3);
        const yb = chao - (o.stacked ? altura(acumulado) : 0) - h;
        const nome = keys.length > 1 || rot[k] ? (rot[k] || k) + ": " : "";
        filhos.push(ctx.svg("rect", { x: xb, y: yb, width: largBarra, height: Math.max(1, h - (o.stacked ? 2 : 0)), rx: 3,
          class: HubSite.t("t2509") + (j % N_CORES), "data-serie": j % N_CORES, "data-dica": rotuloX(x) + "\n" + nome + fmt(v) }));
        const cx = xb + largBarra / 2;
        if (o.stacked) {
          if (h >= 18 && largBarra >= 28) {
            const t = curto(v), w = t.length * 7 + 10;
            filhos.push(ctx.svg("rect", { x: Math.round(cx - w / 2), y: yb + Math.round(h / 2) - 9, width: Math.round(w), height: 17, rx: 4, class: HubSite.t("t2513") }),
              ctx.svg("text", { x: Math.round(cx), y: yb + Math.round(h / 2) + 4, "text-anchor": "middle", class: HubSite.t("t2494") }, t));
          }
        } else if (cabe(curto(v)) || i === xs.length - 1 || v === maior) {
          filhos.push(ctx.svg("text", { x: Math.round(cx), y: yb - 6, "text-anchor": "middle", class: HubSite.t("t2494") }, curto(v)));
        }
        acumulado += Math.max(0, v);
      });
      if (eixo.indexOf(i) >= 0) filhos.push(ctx.svg("text", { x: Math.round(meio), y: alto - 8, "text-anchor": "middle", class: HubSite.t("t2505") }, rotuloX(x)));
    });
    return quadro(ctx, larg, alto, o.titulo, filhos);
  }
  function focar(ev) {
    const b = ev.currentTarget, p = b && typeof b.closest === "function" ? b.closest(HubSite.t("t2514")) : null;
    if (!p) return;
    const s = b.getAttribute("data-serie"), ja = p.getAttribute("data-foco") === s;
    if (ja) p.removeAttribute("data-foco"); else p.setAttribute("data-foco", s);
    p.querySelectorAll(HubSite.t("t2515")).forEach((x) => x.setAttribute("aria-pressed", String(!ja && x.getAttribute("data-serie") === s)));
  }
  function legenda(ctx, keys, rotulos) {
    return ctx.el("div", { class: HubSite.t("t2516") }, ...keys.map((k, j) =>
      ctx.el("button", { type: "button", class: HubSite.t("t2517"), "data-serie": j % N_CORES, "aria-pressed": "false", onclick: focar,
        "data-dica": HubSite.t("t2518") + ((rotulos || {})[k] || k) },
      ctx.el("i", { class: HubSite.t("t2519") + (j % N_CORES), "aria-hidden": "true" }), (rotulos || {})[k] || k)));
  }
  function largGrafico() { return Math.max(260, Math.round(LARG - 80)); }
  function chevron(ctx, classe) {
    return ctx.svg("svg", { viewBox: "0 0 24 24", class: classe, "aria-hidden": "true", fill: "none", stroke: "currentColor", "stroke-width": 2.5,
      "stroke-linecap": "round", "stroke-linejoin": "round" }, ctx.svg("path", { d: "M6 9l6 6 6-6" }));
  }
  function ajuda(ctx, chave, texto) {
    if (!texto) return null;
    if (texto.length <= 120) return ctx.el("p", { class: "h-nota" }, texto);
    return ctx.el("details", { class: HubSite.t("t2520"), "data-chave": "forn-ajuda-" + chave },
      ctx.el("summary", {}, "Como ler", chevron(ctx, HubSite.t("t2521"))), ctx.el("p", { class: "h-nota" }, texto));
  }
  function painel(ctx, tituloPainel, texto, ...conteudo) {
    return ctx.el("div", { class: HubSite.t("t2522") }, ctx.el("h3", {}, tituloPainel), ajuda(ctx, tituloPainel, texto), ...conteudo);
  }
  function td(ctx, v, bruto, classe) {
    const vazio = v === null || v === undefined || v === "";
    const e = ctx.el("td", { class: classe || null }, vazio ? "—" : String(v));
    e._v = bruto !== undefined ? bruto : vazio ? null : String(v);
    return e;
  }
  function tdn(ctx, v, bruto, a) {
    const e = ctx.el("td", { class: "h-num" + classeTom(a), "data-dica": a && a.motivo ? a.motivo : null }, v);
    e._v = ehNumero(bruto) ? bruto : null;
    return e;
  }
  function comparar(a, b) {
    const va = a === null || a === undefined || a === "", vb = b === null || b === undefined || b === "";
    if (va || vb) return va && vb ? 0 : va ? 1 : -1;
    if (ehNumero(a) && ehNumero(b)) return a - b;
    return String(a).localeCompare(String(b), "pt-BR", { numeric: true });
  }
  function lerOrdem(t) {
    const p = String(t || "").split(":"), col = parseInt(p[0], 10), dir = parseInt(p[1], 10);
    return isFinite(col) && (dir === 1 || dir === -1) ? { col: col, dir: dir } : null;
  }
  function tabela(ctx, cabecas, linhas, frase, ord) {
    let corpo = linhas;
    const estado = ord ? lerOrdem((ord.esc || {})["ord_" + ord.id]) : null;
    if (estado && estado.col < cabecas.length) {
      corpo = linhas.map((l, i) => [l, i]).sort((a, b) => {
        const va = a[0][estado.col] ? a[0][estado.col]._v : null, vb = b[0][estado.col] ? b[0][estado.col]._v : null;
        const vazio = (v) => v === null || v === undefined || v === "";
        if (vazio(va) || vazio(vb)) return comparar(va, vb) || a[1] - b[1];
        return comparar(va, vb) * estado.dir || a[1] - b[1];
      }).map((x) => x[0]);
    }
    if (ord && ehNumero(ord[HubSite.t("t2900")])) corpo = corpo.slice(0, ord[HubSite.t("t2900")]);
    const numerica = (i) => linhas.length && linhas[0][i] && String(linhas[0][i].className || "").indexOf("h-num") >= 0;
    const ths = cabecas.map((c, i) => {
      const dica = ord && ord.dicas ? ord.dicas[i] : null;
      if (!ord) return ctx.el("th", { class: numerica(i) ? "h-num" : null }, c);
      const ativo = estado && estado.col === i;
      const prox = i + ":" + (ativo && estado.dir === -1 ? 1 : -1);
      return ctx.el("th", { class: numerica(i) ? "h-num" : null, "aria-sort": ativo ? (estado.dir === -1 ? "descending" : "ascending") : "none" },
        ctx.el("button", { type: "button", class: HubSite.t("t2523") + (ativo ? " ativo" + (estado.dir === 1 ? " sobe" : "") : ""),
          "data-dica": (dica ? dica + "\n" : "") + HubSite.t("t2524"), onclick: (ev) => trocar(ctx, ord.esc, "ord_" + ord.id, prox, ev) },
        c, chevron(ctx, HubSite.t("t2521"))));
    });
    const t = ctx.el("div", { class: "h-rolagem" }, ctx.el("table", { class: HubSite.t("t2525") },
      ctx.el("thead", {}, ctx.el("tr", {}, ...ths)),
      ctx.el("tbody", {}, ...corpo.map((cels) => ctx.el("tr", {}, ...cels)))));
    return ctx.tabelaOuFrase(t, frase);
  }
  function par(ctx, rotulo, valor, a) {
    return [ctx.el("dt", {}, rotulo), ctx.el("dd", { class: a && a.tom ? "h-forn-" + a.tom : null, "data-dica": a && a.motivo ? a.motivo : null }, valor)];
  }
  function seletor(ctx, rotulo, opcoes, atual, aoTrocar) {
    const s = ctx.el("select", { class: HubSite.t("t2526"), "aria-label": rotulo, onchange: (ev) => aoTrocar(ev.target.value, ev) },
      ...opcoes.map((op) => ctx.el("option", { value: op[0], selected: op[0] === atual }, op[1])));
    return ctx.el("label", { class: HubSite.t("t2527") }, ctx.el("span", {}, rotulo), s);
  }
  function trocar(ctx, escolha, campo, valor, ev) {
    const nova = Object.assign({}, ESC);
    nova[campo] = valor;
    if (FILTROS_OPORTUNIDADE.indexOf(campo) >= 0) delete nova[HubSite.t("t2712")];
    ESC = nova;
    const zz6 = ev && ev.target && typeof ev.target.closest === "function" ? ev.target.closest("section[id]") : null;
    const refazer = zz6 ? SECOES[zz6.getAttribute("id")] : null;
    if (refazer && DOC && typeof ctx.guardar === "function") {
      ctx.guardar(nova);
      const novo = refazer(DOC, ctx, nova);
      zz6.replaceWith(novo);
      if (typeof ctx.lembrar === "function") ctx.lembrar(novo);
      return;
    }
    if (typeof ctx.aoMudar === "function") ctx.aoMudar(nova);
  }
  function irParaDetalhe(ctx, f, ev) {
    const nova = Object.assign({}, ESC, { fornecedor: f });
    ESC = nova;
    const raiz = ev && ev.currentTarget && typeof ev.currentTarget.closest === "function" ? ev.currentTarget.closest(".h-forn") : null;
    const zz6 = raiz ? raiz.querySelector(HubSite.t("t2528")) : null;
    if (zz6 && DOC && typeof ctx.guardar === "function") {
      ctx.guardar(nova);
      const novo = secaoDetalhe(DOC, ctx, nova);
      zz6.replaceWith(novo);
      if (typeof ctx.lembrar === "function") ctx.lembrar(novo);
      novo.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    if (typeof ctx.aoMudar === "function") ctx.aoMudar(nova);
  }
  function linkFornecedor(ctx, f) {
    return ctx.el("button", { type: "button", class: HubSite.t("t2529"), "data-dica": HubSite.t("t2489") + f, onclick: (ev) => irParaDetalhe(ctx, f, ev) }, f);
  }
  function dias(ctx, v) { return ehNumero(v) ? ctx.decimal(v, 1) + " d" : "—"; }
  function leadDe(co, f) { const c = (co || {})[f]; return c ? c[HubSite.t("t2678")] : null; }
  function dicaFlutuante(ctx) {
    const caixa = ctx.el("div", { class: HubSite.t("t2530"), role: "tooltip", "aria-hidden": "true" });
    let atual = null;
    const posicionar = (x, y) => {
      const w = caixa.offsetWidth, h = caixa.offsetHeight, vw = window.innerWidth, vh = window.innerHeight;
      let l = x + 14, t = y + 18;
      if (l + w > vw - 8) l = Math.max(8, x - w - 14);
      if (t + h > vh - 8) t = Math.max(8, y - h - 14);
      caixa.style.left = l + "px";
      caixa.style.top = t + "px";
    };
    const mostrar = (zz6, x, y) => {
      const linhas = String(zz6.getAttribute("data-dica") || "").split("\n").filter((t) => t);
      if (!linhas.length) return esconder();
      caixa.replaceChildren(...(linhas.length > 1 ? [ctx.el("strong", {}, linhas[0])].concat(linhas.slice(1).map((t) => ctx.el("span", {}, t)))
        : [ctx.el("span", {}, linhas[0])]));
      caixa.className = HubSite.t("t2531");
      atual = zz6;
      posicionar(x, y);
    };
    const esconder = () => { caixa.className = HubSite.t("t2530"); atual = null; };
    const achar = (ev) => ev.target && typeof ev.target.closest === "function" ? ev.target.closest("[data-dica]") : null;
    return {
      caixa: caixa, esconder: esconder,
      eventos: {
        onpointerover: (ev) => { const a = achar(ev); if (a) { if (a !== atual) mostrar(a, ev.clientX, ev.clientY); } else esconder(); },
        onpointermove: (ev) => { if (atual) posicionar(ev.clientX, ev.clientY); },
        onpointerleave: esconder,
        onfocusin: (ev) => { const a = achar(ev); if (a) { const r = a.getBoundingClientRect(); mostrar(a, r.left, r.bottom - 10); } },
        onfocusout: esconder,
        onkeydown: (ev) => { if (ev.key === "Escape") esconder(); },
      },
    };
  }
  const SECOES_NAV = [["destaques", "Destaques"], ["comparativo", "Comparativo"], ["detalhe", HubSite.t("t2532")],
    ["oportunidades", "Oportunidades"], [HubSite.t("t1996"), HubSite.t("t2533")], ["gastos", HubSite.t("t2534")], [HubSite.t("t1335"), HubSite.t("t2535")],
    ["metodo", "Método"]];
  function navegacao(ctx) {
    const ir = (id) => (ev) => {
      const r = ev.currentTarget.closest(".h-forn"), zz6 = r ? r.querySelector("[id=" + id + "]") : null;
      if (!zz6) return;
      if (zz6.tagName === "DETAILS") zz6.open = true;
      zz6.scrollIntoView({ behavior: "smooth", block: "start" });
    };
    return ctx.el("nav", { class: HubSite.t("t2536"), "aria-label": HubSite.t("t2537") },
      ...SECOES_NAV.map((x) => ctx.el("button", { type: "button", onclick: ir(x[0]) }, x[1])));
  }
  function cabecalho(d, ctx) {
    const p = d.periodo || {}, q = d.qualidade || {}, m = porMetrica(d.destaques);
    const nListas = m[HubSite.t("t2901")] ? m[HubSite.t("t2901")].valor : null, nForn = m[HubSite.t("t2902")] ? m[HubSite.t("t2902")].valor : null;
    return ctx.el("section", { class: HubSite.t("t2538") },
      ctx.el("h2", {}, HubSite.t("t2539")),
      ctx.el("p", { class: "h-nota" }, "Período " + diaMes(ctx, p.inicio) + "–" + diaMes(ctx, p.fim) + " · " + ctx.inteiro(nListas) + " listas · " +
        ctx.inteiro(nForn) + " fornecedores · " + ctx.inteiro(d.unidades) + " unidades ofertadas"),
      ctx.el("p", { class: "h-msg" }, HubSite.t("t2540") + ctx.pct(q[HubSite.t("t2588")]) + HubSite.t("t2541") +
        ctx.inteiro(q[HubSite.t("t1900")]) + HubSite.t("t2542") + ctx.inteiro(q[HubSite.t("t2898")]) + " un · atualizado " + ctx.dataHora(d[HubSite.t("t1856")])),
      ctx.el("p", { class: HubSite.t("t2543") }, ctx.el("span", { class: HubSite.t("t2544") }, "verde"), HubSite.t("t2545"),
        ctx.el("span", { class: HubSite.t("t2546") }, "vermelho"), HubSite.t("t2547")),
      navegacao(ctx));
  }
  function secaoDestaques(d, ctx) {
    const m = porMetrica(d.destaques), nomes = (d.resumo || []).map((r) => r.fornecedor);
    const cartoes = [
      [HubSite.t("t2548"), "Maior volume", (x) => ctx.inteiro(x.valor) + " un", () => "por lista", null],
      [HubSite.t("t2549"), "Mais giro*", (x) => ctx.pct(x.valor), () => HubSite.t("t2550"), "bom"],
      [HubSite.t("t2551"), "Mais parado*", (x) => ctx.pct(x.valor), () => HubSite.t("t2552"), "ruim"],
      [HubSite.t("t2553"), "Menos parado*", (x) => ctx.pct(x.valor), () => HubSite.t("t2552"), "bom"],
      [HubSite.t("t2554"), HubSite.t("t2555"), (x) => ctx.pct(x.valor), () => HubSite.t("t2556"), "bom"],
      [HubSite.t("t2557"), HubSite.t("t2558"), (x) => ctx.pct(x.valor), () => HubSite.t("t2559"), "ruim"],
      [HubSite.t("t2560"), HubSite.t("t2561"), (x) => ctx.pct(x.valor), () => "das unidades", "bom"],
      [HubSite.t("t2562"), HubSite.t("t2563"), (x) => ctx.pct(x.valor), (x) => "de " + ctx.inteiro(x.base) + HubSite.t("t2564"), "bom"],
    ].map(([chave, rotulo, numero, resto, tom]) => {
      const x = m[chave];
      const tem = x && x.fornecedor;
      const tomFinal = tom === "ruim" && chave === HubSite.t("t2557") && !(tem && ehNumero(x.valor) && x.valor > 0) ? null : tom;
      return ctx.el("article", { class: HubSite.t("t2565") }, ctx.el("p", { class: HubSite.t("t2566") }, rotulo),
        ctx.el("strong", { class: HubSite.t("t2567") }, tem ? (nomes.indexOf(x.fornecedor) >= 0 ? linkFornecedor(ctx, x.fornecedor) : x.fornecedor) : "—"),
        tem ? ctx.el("p", { class: HubSite.t("t2568") }, ctx.el("b", { class: tomFinal ? "h-forn-" + tomFinal : null }, numero(x)), " " + resto(x)) : null,
        ctx.el("p", { class: "h-nota" }, tem ? (x.metodo ? "medido por " + metodo(x.metodo) : "") : HubSite.t("t2569")));
    });
    const co = d.compras || {};
    const leads = FORNECEDORES_OPORTUNIDADE.filter((f) => co[f]);
    const medLead = leads.length ? leads.map((f) => leadDe(co, f)).filter(ehNumero).sort((a, b) => a - b) : [];
    const lead = co.estado === "indisponivel" ? [ctx.el("p", { class: "h-nota" }, HubSite.t("t2570"))]
      : !leads.length ? [ctx.el("p", { class: "h-nota" }, HubSite.t("t2571"))]
        : [ctx.el("ul", { class: HubSite.t("t2572") }, ...leads.map((f) => {
          const v = leadDe(co, f);
          const tom = medLead.length >= 2 && ehNumero(v) ? (v === medLead[0] ? "bom" : v === medLead[medLead.length - 1] ? "ruim" : null) : null;
          return ctx.el("li", {}, ctx.el("span", {}, f), ctx.el("b", { class: tom ? "h-forn-" + tom : null }, dias(ctx, v)));
        }))];
    cartoes.push(ctx.el("article", { class: HubSite.t("t2565") }, ctx.el("p", { class: HubSite.t("t2566") }, HubSite.t("t2573")),
      ctx.el("strong", { class: HubSite.t("t2567") }, "mediana"), ...lead));
    return ctx.el("section", { class: "h-bloco", id: "destaques" }, ctx.el("h2", {}, "Destaques"),
      ctx.el("p", { class: "h-nota" }, HubSite.t("t2574")),
      ctx.el("div", { class: HubSite.t("t2575") }, ...cartoes),
      ctx.el("p", { class: "h-nota" }, HubSite.t("t2576")));
  }
  function colunasComparativo(ctx, resumo, co) {
    const med = medianas(resumo, Object.keys(ZZ80));
    med.lead = mediana(resumo.map((r) => leadDe(co, r.fornecedor)));
    const pctTom = (r, k) => tdn(ctx, ctx.pct(r[k]), r[k], avaliar(r[k], ZZ80[k], med[k], ctx.pct));
    return [
      { cab: "Fornecedor", principal: true, cel: (r) => { const e = ctx.el("td", {}, linkFornecedor(ctx, r.fornecedor)); e._v = r.fornecedor; return e; } },
      { cab: "Tipo", cel: (r) => td(ctx, r.tipo) },
      { cab: "Listas", principal: true, dica: HubSite.t("t2577"), cel: (r) => tdn(ctx, ctx.inteiro(r.listas), r.listas) },
      { cab: "Última", dica: HubSite.t("t2578"), cel: (r) => tdn(ctx, ctx.dataCurta(r.ultima), null) },
      { cab: "Un/lista", principal: true, dica: HubSite.t("t2579"), cel: (r) => tdn(ctx, ctx.inteiro(r[HubSite.t("t2903")]), r[HubSite.t("t2903")]) },
      { cab: "Preço médio", cel: (r) => tdn(ctx, ctx.brl(r[HubSite.t("t2904")]), r[HubSite.t("t2904")]) },
      { cab: HubSite.t("t2580"), principal: true, dica: HubSite.t("t2581"),
        cel: (r) => pctTom(r, HubSite.t("t2582")) },
      { cab: HubSite.t("t2583"), principal: true,
        dica: HubSite.t("t2584"),
        cel: (r) => pctTom(r, HubSite.t("t2585")) },
      { cab: HubSite.t("t2586"), principal: true, dica: HubSite.t("t2587"), cel: (r) => pctTom(r, HubSite.t("t2588")) },
      { cab: "% precisa peça", dica: HubSite.t("t2589"), cel: (r) => pctTom(r, HubSite.t("t2590")) },
      { cab: "Inviáveis", principal: true, dica: HubSite.t("t2591"),
        cel: (r) => tdn(ctx, ctx.inteiro(r[HubSite.t("t2898")]), r[HubSite.t("t2898")], avaliar(r[HubSite.t("t2898")], ZZ80[HubSite.t("t2898")], med[HubSite.t("t2898")], ctx.inteiro)) },
      { cab: HubSite.t("t2592"), dica: HubSite.t("t2593"), cel: (r) => pctTom(r, HubSite.t("t2594")) },
      { cab: "Grade principal", cel: (r) => td(ctx, r[HubSite.t("t2905")] ? r[HubSite.t("t2905")] + " (" + ctx.pct(r[HubSite.t("t2906")]) + ")" : null, r[HubSite.t("t2905")]) },
      { cab: "% bom+", principal: true, dica: HubSite.t("t2595"), cel: (r) => pctTom(r, HubSite.t("t2596")) },
      { cab: "Ano médio", dica: HubSite.t("t2597"),
        cel: (r) => tdn(ctx, ctx.decimal(r[HubSite.t("t2899")], 1), r[HubSite.t("t2899")], avaliar(r[HubSite.t("t2899")], ZZ80[HubSite.t("t2899")], med[HubSite.t("t2899")], (v) => ctx.decimal(v, 1))) },
      { cab: "% mais vendidos", principal: true, dica: HubSite.t("t2598"), cel: (r) => pctTom(r, HubSite.t("t2599")) },
      { cab: HubSite.t("t2600"), dica: HubSite.t("t2601"),
        cel: (r) => tdn(ctx, ctx.decimal(r[HubSite.t("t2907")], 1) + " (" + metodo(r.metodo) + ")", r[HubSite.t("t2907")]) },
      { cab: HubSite.t("t2602"), principal: true, dica: HubSite.t("t2603"), cel: (r) => pctTom(r, HubSite.t("t2604")) },
      { cab: "Comprado (un)", dica: HubSite.t("t2605"),
        cel: (r) => { const c = co[r.fornecedor]; return tdn(ctx, c ? ctx.inteiro(c[HubSite.t("t1499")]) : "—", c ? c[HubSite.t("t1499")] : null); } },
      { cab: "Lead time", principal: true, dica: HubSite.t("t2606"),
        cel: (r) => { const v = leadDe(co, r.fornecedor); return tdn(ctx, co[r.fornecedor] ? dias(ctx, v) : "—", v, avaliar(v, ZZ80.lead, med.lead, (x) => dias(ctx, x))); } },
    ];
  }
  function secaoComparativo(d, ctx, esc) {
    const resumo = d.resumo || [], co = d.compras || {};
    const nomes = resumo.map((r) => r.fornecedor);
    const todas = esc[HubSite.t("t2621")] === true;
    const cols = colunasComparativo(ctx, resumo, co).filter((c) => todas || c.principal);
    const linhas = resumo.map((r) => cols.map((c) => c.cel(r)));
    const doResumo = (f, k) => { const r = resumo.find((x) => x.fornecedor === f); return r ? r[k] : null; };
    const med = medianas(resumo, [HubSite.t("t2582"), HubSite.t("t2585")]);
    const abrir = (f, ev) => irParaDetalhe(ctx, f, ev);
    const zz82 = painel(ctx, HubSite.t("t2607"),
      HubSite.t("t2608"),
      barrasH({ cats: nomes, keys: [HubSite.t("t2582"), HubSite.t("t2585")], val: doResumo, fmt: ctx.pct, ref: 1, aoEscolher: abrir,
        tom: (c, k, v) => avaliar(v, ZZ80[k], med[k], ctx.pct),
        rotulos: { [HubSite.t("t2582")]: "preço", [HubSite.t("t2585")]: HubSite.t("t2609") }, titulo: HubSite.t("t2610") }, ctx),
      legenda(ctx, [HubSite.t("t2582"), HubSite.t("t2585")], { [HubSite.t("t2582")]: HubSite.t("t2580"), [HubSite.t("t2585")]: HubSite.t("t2583") }));
    const mb = d[HubSite.t("t2908")] || {}, mbf = mb.fornecedores || [];
    const medBarato = mediana(mbf.map((x) => x.pct));
    const painelBarato = painel(ctx, HubSite.t("t2611"),
      "Entre " + ctx.inteiro(mb.base) + HubSite.t("t2612") + ctx.inteiro(mb[HubSite.t("t2032")]) +
      HubSite.t("t2613"),
      mbf.length ? barrasH({ cats: mbf.map((x) => x.fornecedor), keys: ["pct"], val: (f) => (mbf.find((x) => x.fornecedor === f) || {}).pct,
        fmt: ctx.pct, rotulos: { pct: HubSite.t("t2614") }, titulo: HubSite.t("t2615"),
        aoEscolher: (f, ev) => (nomes.indexOf(f) >= 0 ? abrir(f, ev) : null), tom: (c, k, v) => avaliar(v, { sentido: 1 }, medBarato, ctx.pct) }, ctx)
        : ctx.el("p", { class: "h-nota" }, HubSite.t("t2616")));
    const gm = d[HubSite.t("t2909")] || [];
    const gradesVistas = unicos(gm.map((x) => x.grade));
    const grades = ORDEM_GRADE.filter((g) => gradesVistas.indexOf(g) >= 0).concat(gradesVistas.filter((g) => ORDEM_GRADE.indexOf(g) < 0));
    const painelGrade = painel(ctx, HubSite.t("t2617"),
      HubSite.t("t2618"),
      barrasH({ cats: unicos(gm.map((x) => x.fornecedor)), keys: grades, stacked: true, fmt: ctx.pct, titulo: HubSite.t("t2619"),
        aoEscolher: (f, ev) => (nomes.indexOf(f) >= 0 ? abrir(f, ev) : null),
        val: (f, g) => (gm.find((x) => x.fornecedor === f && x.grade === g) || {}).pct }, ctx),
      legenda(ctx, grades));
    const botaoColunas = ctx.el("button", { type: "button", class: HubSite.t("t2620"), "aria-pressed": String(todas),
      onclick: (ev) => trocar(ctx, esc, HubSite.t("t2621"), !todas, ev) }, todas ? HubSite.t("t2622") : HubSite.t("t2623") + colunasComparativo(ctx, [], co).length + ")");
    return ctx.el("section", { class: "h-bloco", id: "comparativo" }, ctx.el("h2", {}, HubSite.t("t2624")),
      painel(ctx, HubSite.t("t2625"),
        HubSite.t("t2626"),
        tabela(ctx, cols.map((c) => c.cab), linhas, HubSite.t("t2627"), { id: "comparativo", esc: esc, dicas: cols.map((c) => c.dica) }),
        ctx.el("div", { class: HubSite.t("t771") }, botaoColunas)),
      ctx.el("div", { class: HubSite.t("t2628") }, zz82, painelBarato, painelGrade, painelParado(d, ctx, nomes), painelMesmoItem(d, ctx, esc)));
  }
  function painelParado(d, ctx, nomes) {
    const idade = d.idade || [];
    const faixas = unicos(idade.map((x) => x.faixa));
    const grupos = unicos(idade.map((x) => x.metodo)).map((m) => {
      const doMetodo = idade.filter((x) => x.metodo === m);
      return ctx.el("div", { class: HubSite.t("t2629") },
        ctx.el("p", { class: HubSite.t("t2566") }, "Medido por " + metodo(m) + "; " + NOTA_PARADO + "."),
        barrasH({ cats: unicos(doMetodo.map((x) => x.fornecedor)), keys: faixas, stacked: true, fmt: ctx.pct, titulo: HubSite.t("t2630") + metodo(m),
          aoEscolher: (f, ev) => ((nomes || []).indexOf(f) >= 0 ? irParaDetalhe(ctx, f, ev) : null),
          val: (f, fx) => (doMetodo.find((x) => x.fornecedor === f && x.faixa === fx) || {}).pct }, ctx));
    });
    return painel(ctx, HubSite.t("t2631"),
      HubSite.t("t2632") +
      HubSite.t("t2633"),
      ...(grupos.length ? grupos.concat([legenda(ctx, faixas)]) : [ctx.el("p", { class: "h-nota" }, HubSite.t("t2634"))]));
  }
  function painelMesmoItem(d, ctx, esc) {
    const comp = d.comparativo || [];
    const itens = unicos(comp.map((x) => x.item));
    if (!itens.length) return painel(ctx, HubSite.t("t2635"), null, ctx.el("p", { class: "h-nota" }, HubSite.t("t2636")));
    const item = itens.indexOf(esc.item) >= 0 ? esc.item : itens[0];
    const doItem = comp.filter((x) => x.item === item);
    const series = unicos(doItem.map((x) => x.fornecedor)).map((f) => ({ nome: f,
      points: doItem.filter((x) => x.fornecedor === f).map((x) => ({ x: x.semana, y: x.preco })) }));
    return painel(ctx, HubSite.t("t2635"), HubSite.t("t2637"),
      seletor(ctx, "Aparelho", itens.map((i) => [i, nomeModelo(i)]), item, (v, ev) => trocar(ctx, esc, "item", v, ev)),
      linhasTempo({ series: series, fmt: ctx.brlRedondo, titulo: "Preço de " + nomeModelo(item), largura: largGrafico() }, ctx),
      legenda(ctx, series.map((s) => s.nome)));
  }
  function secaoDetalhe(d, ctx, esc) {
    const resumo = d.resumo || [];
    const sec = ctx.el("section", { class: "h-bloco", id: "detalhe" }, ctx.el("h2", {}, HubSite.t("t2532")));
    if (!resumo.length) { sec.append(ctx.el("p", { class: "h-nota" }, HubSite.t("t2627"))); return sec; }
    const r = resumo.find((x) => x.fornecedor === esc.fornecedor) || resumo[0];
    const f = r.fornecedor;
    sec.append(seletor(ctx, "Fornecedor", resumo.map((x) => [x.fornecedor, x.fornecedor]), f, (v, ev) => trocar(ctx, esc, "fornecedor", v, ev)));
    const med = medianas(resumo, [HubSite.t("t2638"), HubSite.t("t2588"), HubSite.t("t2582")]);
    const listas = (d[HubSite.t("t2910")] || []).filter((x) => x.fornecedor === f).sort((a, b) => String(a.data).localeCompare(String(b.data)));
    sec.append(ctx.el("article", { class: "h-cartao" }, ctx.el("h3", {}, f + " · " + (r.tipo || "")),
      ctx.el("dl", { class: "h-numeros" },
        par(ctx, "Listas", ctx.inteiro(r.listas) + " (" + ctx.dataCurta(r.primeira) + " a " + ctx.dataCurta(r.ultima) + ")"),
        par(ctx, HubSite.t("t2639"), metodo(r.metodo)),
        par(ctx, HubSite.t("t2640"), ctx.inteiro(r[HubSite.t("t2903")]) + " (última: " + ctx.inteiro(r[HubSite.t("t2911")]) + ")"),
        par(ctx, HubSite.t("t2641"), ctx.brlRedondo(r[HubSite.t("t2912")])),
        par(ctx, HubSite.t("t2642"), ctx.brl(r[HubSite.t("t2904")]) + " · " + ctx.brl(r[HubSite.t("t2913")]),
          avaliar(r[HubSite.t("t2582")], ZZ80[HubSite.t("t2582")], med[HubSite.t("t2582")], ctx.pct)),
        par(ctx, HubSite.t("t2643"), ctx.pct(r[HubSite.t("t2638")]),
          avaliar(r[HubSite.t("t2638")], ZZ80[HubSite.t("t2638")], med[HubSite.t("t2638")], ctx.pct)),
        par(ctx, HubSite.t("t1125"), ctx.pct(r[HubSite.t("t2588")]) + " das unidades", avaliar(r[HubSite.t("t2588")], ZZ80[HubSite.t("t2588")], med[HubSite.t("t2588")], ctx.pct)),
        par(ctx, HubSite.t("t2644"), ctx.inteiro(r[HubSite.t("t1900")]) + " linhas · " + ctx.inteiro(r[HubSite.t("t2898")]) + " un"))));
    const datas = listas.map((x) => x.data);
    const daLista = (x, k) => { const l = listas.find((y) => y.data === x); return l ? l[k] : null; };
    const serie = (k) => listas.map((l) => ({ x: l.data, y: l[k] }));
    const gt = (d[HubSite.t("t2914")] || []).filter((x) => x.fornecedor === f);
    const base = (g) => String(g).split("#")[0].trim() || String(g);
    const volume = {};
    gt.forEach((y) => { volume[base(y.grade)] = (volume[base(y.grade)] || 0) + (ehNumero(y.pct) ? y.pct : 0); });
    const todasGrades = unicos(gt.slice().sort((a, b) => a.ordem - b.ordem).map((x) => base(x.grade)));
    const fica = todasGrades.length > N_CORES ? todasGrades.slice().sort((a, b) => volume[b] - volume[a]).slice(0, N_CORES - 1) : todasGrades;
    const gradesF = todasGrades.filter((g) => fica.indexOf(g) >= 0).concat(todasGrades.length > N_CORES ? ["Outras"] : []);
    const pctGrade = new Map();
    gt.forEach((y) => {
      const k = y.data + "|" + (fica.indexOf(base(y.grade)) >= 0 ? base(y.grade) : "Outras");
      if (ehNumero(y.pct)) pctGrade.set(k, (pctGrade.get(k) || 0) + y.pct);
    });
    const notaGrades = todasGrades.length > N_CORES ? "As " + ctx.inteiro(todasGrades.length - fica.length) + HubSite.t("t2645") : null;
    const L = largGrafico();
    const graficos = [
      painel(ctx, HubSite.t("t2646"), null, barrasV({ xs: datas, keys: ["unidades"], val: daLista, rotulos: { unidades: "unidades" }, titulo: HubSite.t("t2640"), largura: L }, ctx)),
      painel(ctx, HubSite.t("t2647"), null,
        linhasTempo({ series: [{ nome: "Pedido", points: serie(HubSite.t("t2648")) }, { nome: "Mercado", points: serie(HubSite.t("t2649")) }], fmt: ctx.brlRedondo, titulo: "Preço médio", largura: L }, ctx),
        legenda(ctx, ["Pedido", "Mercado"])),
      painel(ctx, HubSite.t("t2650"), HubSite.t("t2651"),
        linhasTempo({ series: [{ nome: "Preço", points: serie(HubSite.t("t2582")) }, { nome: HubSite.t("t2652"), points: serie(HubSite.t("t2585")) }], fmt: ctx.pct, ref: 1, titulo: HubSite.t("t2650"), largura: L }, ctx),
        legenda(ctx, ["Preço", HubSite.t("t2652")])),
      painel(ctx, HubSite.t("t2653"), HubSite.t("t2654"),
        linhasTempo({ series: [{ nome: "Preço pedido", points: serie(HubSite.t("t2655")) }, { nome: "Mercado", points: serie(HubSite.t("t2656")) }],
          fmt: (v) => ctx.decimal(v, 1), ref: 100, titulo: HubSite.t("t2657"), largura: L }, ctx),
        legenda(ctx, ["Preço pedido", "Mercado"])),
      painel(ctx, HubSite.t("t2658"), notaGrades,
        gt.length ? barrasV({ xs: unicos(gt.map((x) => x.data)), keys: gradesF, stacked: true, fmt: ctx.pct, titulo: HubSite.t("t2659"), largura: L,
          val: (x, g) => pctGrade.get(x + "|" + g) }, ctx) : ctx.el("p", { class: "h-nota" }, HubSite.t("t2660")),
        legenda(ctx, gradesF)),
      painel(ctx, HubSite.t("t2661"), "Medido por " + metodo(r.metodo) + ".",
        ...(listas.length < 2 ? [ctx.el("p", { class: "h-nota" }, HubSite.t("t2662"))]
          : [barrasV({ xs: datas.slice(1), keys: ["novos", "sairam"], val: daLista, rotulos: { novos: "entraram", sairam: "saíram" }, titulo: HubSite.t("t2663"), largura: L }, ctx),
            legenda(ctx, ["novos", "sairam"], { novos: "Entraram", sairam: "Saíram" })])),
    ];
    sec.append(blocoCompras(d, ctx, f), blocoCompraAjustada(ctx, f));
    sec.append(ctx.el("details", { class: "h-mais", "data-chave": "forn-graficos", open: true },
      ctx.el("summary", {}, HubSite.t("t2664") + graficos.length + " gráficos)"),
      ctx.el("div", { class: HubSite.t("t2628") }, ...graficos)));
    const modelos = (d.modelos || []).filter((x) => x.fornecedor === f);
    const parados = (d.parados || []).filter((x) => x.fornecedor === f);
    const saidas = (d.saidas || []).filter((x) => x.fornecedor === f);
    const medModelo = mediana(modelos.map((x) => x[HubSite.t("t2582")]));
    sec.append(ctx.el("div", { class: HubSite.t("t2665") },
      painel(ctx, HubSite.t("t2666"), null, tabela(ctx, ["Aparelho", "Unidades", "Preço médio", HubSite.t("t2580")],
        modelos.map((x) => [td(ctx, nomeModelo(x.modelo)), tdn(ctx, ctx.inteiro(x.unidades), x.unidades), tdn(ctx, ctx.brl(x[HubSite.t("t2648")]), x[HubSite.t("t2648")]),
          tdn(ctx, ctx.pct(x[HubSite.t("t2582")]), x[HubSite.t("t2582")], avaliar(x[HubSite.t("t2582")], ZZ80[HubSite.t("t2582")], medModelo, ctx.pct))]),
        HubSite.t("t2667"), { id: "modelos", esc: esc })),
      painel(ctx, HubSite.t("t2668"), "Medido por " + metodo(r.metodo) + ".", tabela(ctx, ["Item", "Unidades", HubSite.t("t2669")],
        parados.map((x) => [td(ctx, nomeModelo(x.item)), tdn(ctx, ctx.inteiro(x.unidades), x.unidades), tdn(ctx, ctx.inteiro(x.dias), x.dias)]),
        HubSite.t("t2670"), { id: "parados", esc: esc })),
      painel(ctx, HubSite.t("t2671"), null, tabela(ctx, ["Item", "Saíram"],
        saidas.map((x) => [td(ctx, nomeModelo(x.item)), tdn(ctx, ctx.inteiro(x.sairam), x.sairam)]),
        listas.length < 2 ? HubSite.t("t2672") : HubSite.t("t2673"), { id: "saidas", esc: esc }))));
    return sec;
  }
  function blocoCompras(d, ctx, f) {
    const co = d.compras || {};
    const bloco = ctx.el("div", { class: HubSite.t("t2522") }, ctx.el("h3", {}, HubSite.t("t2674")));
    if (co.estado === "indisponivel") {
      bloco.append(ctx.el("p", { class: HubSite.t("t428") }, HubSite.t("t2675") + (co.motivo || "sem motivo") + "."));
      return bloco;
    }
    const c = co[f];
    if (!c) {
      bloco.append(ctx.el("p", { class: "h-nota" }, HubSite.t("t2676")));
      return bloco;
    }
    const meses = c[HubSite.t("t2915")] || [];
    const outros = FORNECEDORES_OPORTUNIDADE.filter((x) => co[x]);
    const medDe = (k) => { const vs = outros.map((x) => co[x][k]).filter(ehNumero).sort((a, b) => a - b); return vs.length >= HubSite.t("t2468") ? vs[1] : null; };
    bloco.append(...[ctx.el("dl", { class: "h-numeros" },
      par(ctx, "Comprado", ctx.inteiro(c[HubSite.t("t1499")]) + " un · " + ctx.brlRedondo(c[HubSite.t("t2216")])),
      par(ctx, HubSite.t("t1477"), ctx.pct(c[HubSite.t("t2293")]), ehNumero(c[HubSite.t("t2293")]) && c[HubSite.t("t2293")] > HubSite.t("t2890") ? { tom: "bom", motivo: HubSite.t("t2677") } : null),
      par(ctx, HubSite.t("t1478"), ctx.pct(c[HubSite.t("t2916")])),
      par(ctx, HubSite.t("t1475"), ctx.pct(c[HubSite.t("t2291")]), avaliar(c[HubSite.t("t2291")], { sentido: 1 }, medDe(HubSite.t("t2291")), ctx.pct)),
      par(ctx, "Última compra", c[HubSite.t("t2294")] ? ctx.dataCurta(c[HubSite.t("t2294")]) : "nenhuma"),
      par(ctx, HubSite.t("t2573"), dias(ctx, c[HubSite.t("t2678")]),
        avaliar(c[HubSite.t("t2678")], ZZ80.lead, medDe(HubSite.t("t2678")), (v) => dias(ctx, v))),
      par(ctx, HubSite.t("t2679"), dias(ctx, c[HubSite.t("t2680")]),
        avaliar(c[HubSite.t("t2680")], ZZ80.lead, medDe(HubSite.t("t2680")), (v) => dias(ctx, v))),
      par(ctx, HubSite.t("t2681"), ctx.inteiro(c[HubSite.t("t2917")]) + " de " + ctx.inteiro(c[HubSite.t("t2918")]))),
      c[HubSite.t("t2919")] ? ctx.el("p", { class: HubSite.t("t428") }, c[HubSite.t("t2919")]) : null,
      meses.length ? barrasV({ xs: meses.map((x) => x.mes), keys: [HubSite.t("t1499")], rotulos: { [HubSite.t("t1499")]: "comprado (un)" }, rotuloX: (x) => String(x),
        val: (x) => (meses.find((y) => y.mes === x) || {})[HubSite.t("t1499")], titulo: HubSite.t("t2682"), largura: largGrafico(), altura: 200 }, ctx) : null,
      ctx.el("p", { class: "h-nota" }, HubSite.t("t2683") +
        HubSite.t("t2684"))].filter((x) => x));
    return bloco;
  }
  function blocoCompraAjustada(ctx, f) {
    const ca = ctx.compraAjustada || {};
    const bloco = ctx.el("div", { class: HubSite.t("t2522") }, ctx.el("h3", {}, HubSite.t("t2685")));
    const doc = (ca.fornecedores || []).find((x) => x && String(x.fornecedor || "").toUpperCase() === String(f).toUpperCase());
    if (!doc) {
      bloco.append(ctx.el("p", { class: "h-nota" }, HubSite.t("t2686")));
      return bloco;
    }
    bloco.append(ctx.faixaCompraAjustada(doc, ehNumero(ca[HubSite.t("t2140")]) ? ca[HubSite.t("t2140")] : HubSite.t("t2891")));
    return bloco;
  }
  function tdClasse(ctx, classe, ordem) {
    const e = ctx.el("td", {}, classe ? ctx.el("span", { class: HubSite.t("t2687") + (TOM_CLASSE[classe] ? " " + TOM_CLASSE[classe] : "") }, classe) : "—");
    e._v = ehNumero(ordem) ? ordem : classe || null;
    return e;
  }
  function tomSinal(v, bom, ruim) { return ehNumero(v) ? (v > 0 ? { tom: "bom", motivo: bom } : v < 0 && ruim ? { tom: "ruim", motivo: ruim } : null) : null; }
  function secaoOportunidades(d, ctx, esc) {
    const op = d.oportunidades || {}, todas = op.linhas || [];
    const forn = FORNECEDORES_OPORTUNIDADE.indexOf(esc[HubSite.t("t2477")]) >= 0 ? esc[HubSite.t("t2477")] : "";
    const classe = CLASSES.indexOf(esc.classe) >= 0 ? esc.classe : "";
    const zz83 = unicos(todas.map((x) => x[HubSite.t("t2478")]).filter((x) => x));
    const conf = zz83.indexOf(esc[HubSite.t("t2478")]) >= 0 ? esc[HubSite.t("t2478")] : "";
    const passa = (x) => (!forn || x.fornecedor === forn) && (!classe || x.classe === classe);
    const resumo = (op.resumo || []).filter(passa);
    const linhas = todas.filter((x) => passa(x) && (!conf || x[HubSite.t("t2478")] === conf));
    const ver = ehNumero(esc[HubSite.t("t2712")]) && esc[HubSite.t("t2712")] > 0 ? esc[HubSite.t("t2712")] : PASSO_APARELHOS;
    const vistas = Math.min(ver, linhas.length);
    const espaco = (v) => ehNumero(v) ? ctx.inteiro(v) : (v || "—");
    const ordenada = !!lerOrdem(esc[HubSite.t("t2920")]);
    const sec = ctx.el("section", { class: "h-bloco", id: "oportunidades" }, ctx.el("h2", {}, HubSite.t("t2688")),
      ajuda(ctx, "oportunidades", HubSite.t("t2689") +
        HubSite.t("t2690") +
        HubSite.t("t2691") +
        HubSite.t("t2692")),
      ctx.el("div", { class: HubSite.t("t2693") },
        seletor(ctx, "Fornecedor", [["", "Todos"]].concat(FORNECEDORES_OPORTUNIDADE.map((f) => [f, f])), forn, (v, ev) => trocar(ctx, esc, HubSite.t("t2477"), v, ev)),
        seletor(ctx, "Classe", [["", "Todas"]].concat(CLASSES.map((c) => [c, c])), classe, (v, ev) => trocar(ctx, esc, "classe", v, ev)),
        seletor(ctx, HubSite.t("t2694"), [["", "Todas"]].concat(zz83.map((c) => [c, c])), conf, (v, ev) => trocar(ctx, esc, HubSite.t("t2478"), v, ev))),
      painel(ctx, HubSite.t("t2695"), HubSite.t("t2696"),
        tabela(ctx, ["Fornecedor", "Classe", "Unidades", "Valor pedido", HubSite.t("t2697"), HubSite.t("t2698"), HubSite.t("t2586"), HubSite.t("t2699"), "Inviáveis (un)"],
          resumo.map((x) => [td(ctx, x.fornecedor), tdClasse(ctx, x.classe, x[HubSite.t("t2921")]), tdn(ctx, ctx.inteiro(x.unidades), x.unidades),
            tdn(ctx, ctx.brlRedondo(x[HubSite.t("t2922")]), x[HubSite.t("t2922")]), tdn(ctx, ctx.brlRedondo(x[HubSite.t("t2923")]), x[HubSite.t("t2923")]),
            tdn(ctx, ctx.brlRedondo(x[HubSite.t("t2924")]), x[HubSite.t("t2924")]),
            tdn(ctx, ctx.pct(x[HubSite.t("t2588")]), x[HubSite.t("t2588")]), tdn(ctx, ctx.inteiro(x[HubSite.t("t1900")]), x[HubSite.t("t1900")]),
            tdn(ctx, ctx.inteiro(x[HubSite.t("t2898")]), x[HubSite.t("t2898")], ehNumero(x[HubSite.t("t2898")]) && x[HubSite.t("t2898")] > 0 ? { tom: "ruim", motivo: HubSite.t("t2700") } : null)]),
          HubSite.t("t2701"), { id: HubSite.t("t2702"), esc: esc })),
      painel(ctx, "Aparelhos", null,
        tabela(ctx, ["Classe", "Fornecedor", "Aparelho", "Grade", "Qtd", "Pedido", HubSite.t("t2703"), HubSite.t("t2704"), "Peças", "Venda esperada", HubSite.t("t2705"),
          "Dias parado", HubSite.t("t2694"), "Espaço hoje", "Qtd ajustada", HubSite.t("t2698")],
          linhas.map((x) => [tdClasse(ctx, x.classe, x[HubSite.t("t2921")]), td(ctx, x.fornecedor), td(ctx, nomeModelo(x.modelo)), td(ctx, x.grade),
            tdn(ctx, ctx.inteiro(x.unidades), x.unidades), tdn(ctx, ctx.brl(x[HubSite.t("t2925")]), x[HubSite.t("t2925")]), tdn(ctx, ctx.brl(x[HubSite.t("t2926")]), x[HubSite.t("t2926")]),
            tdn(ctx, ctx.pct(x[HubSite.t("t2927")]), x[HubSite.t("t2927")],
              ehNumero(x[HubSite.t("t2927")]) && x[HubSite.t("t2927")] <= 0 ? { tom: "bom", motivo: HubSite.t("t2706") } : null),
            tdn(ctx, ctx.brl(x[HubSite.t("t2193")]), x[HubSite.t("t2193")]), tdn(ctx, ctx.brl(x[HubSite.t("t2928")]), x[HubSite.t("t2928")]),
            tdn(ctx, ctx.pct(x[HubSite.t("t2929")]), x[HubSite.t("t2929")], tomSinal(x[HubSite.t("t2929")], HubSite.t("t2707"), HubSite.t("t2708"))),
            tdn(ctx, ctx.inteiro(x[HubSite.t("t2930")]), x[HubSite.t("t2930")]), td(ctx, x[HubSite.t("t2478")]),
            tdn(ctx, espaco(x[HubSite.t("t2931")]), ehNumero(x[HubSite.t("t2931")]) ? x[HubSite.t("t2931")] : null), tdn(ctx, ctx.inteiro(x[HubSite.t("t2932")]), x[HubSite.t("t2932")]),
            tdn(ctx, ctx.brlRedondo(x[HubSite.t("t2924")]), x[HubSite.t("t2924")])]),
          HubSite.t("t2709"), { id: "aparelhos", esc: esc, [HubSite.t("t2900")]: ver }),
        linhas.length > vistas ? ctx.el("div", { class: HubSite.t("t771") },
          ctx.el("span", { class: "h-nota" }, "Mostrando " + ctx.inteiro(vistas) + " de " + ctx.inteiro(linhas.length) +
            (ordenada ? HubSite.t("t2710") : HubSite.t("t2711"))),
          ctx.el("button", { type: "button", class: "h-botao", onclick: (ev) => trocar(ctx, esc, HubSite.t("t2712"), ver + PASSO_APARELHOS, ev) },
            "Mostrar mais " + ctx.inteiro(Math.min(PASSO_APARELHOS, linhas.length - vistas)))) : null));
    if (ehNumero(op[HubSite.t("t2933")]) && op[HubSite.t("t2933")] > todas.length) {
      sec.append(ctx.el("p", { class: "h-nota" }, HubSite.t("t2713") + ctx.inteiro(todas.length) + " de " + ctx.inteiro(op[HubSite.t("t2933")]) +
        HubSite.t("t2714")));
    }
    return sec;
  }
  function sinalPct(ctx, v) { return ehNumero(v) ? (v > 0 ? "+" : "") + ctx.pct(v) : "—"; }
  function tomCorrecao(v) {
    if (!ehNumero(v) || Math.abs(v) < 0.0005) return null;
    return v > 0 ? { tom: "ruim", motivo: HubSite.t("t2715") }
      : { tom: "bom", motivo: HubSite.t("t2716") };
  }
  function porqueAplicado(f, c) {
    if (!ehNumero(f[HubSite.t("t2934")]) || !ehNumero(f[HubSite.t("t2935")])) return "sem medida";
    if (f[HubSite.t("t2936")] < c[HubSite.t("t2119")]) return HubSite.t("t2717") + c[HubSite.t("t2119")] + HubSite.t("t2718");
    if (ehNumero(c[HubSite.t("t2937")]) && Math.abs(f[HubSite.t("t2935")]) >= c[HubSite.t("t2937")] - 1e-6) return HubSite.t("t2719") + String(Math.round(c[HubSite.t("t2937")] * 1000) / 10).replace(".", ",") + "%";
    return Math.abs(f[HubSite.t("t2935")] - f[HubSite.t("t2934")]) > HubSite.t("t2892") ? HubSite.t("t2720") : HubSite.t("t2721");
  }
  function zz84(d, ctx) {
    const c = d[HubSite.t("t1996")] || {};
    const sec = ctx.el("section", { class: "h-bloco", id: HubSite.t("t1996") }, ctx.el("h2", {}, HubSite.t("t2722")),
      ajuda(ctx, HubSite.t("t1996"), HubSite.t("t2723") +
        HubSite.t("t2724") +
        HubSite.t("t2725") +
        HubSite.t("t2726")));
    if (!c.estado) {
      sec.append(ctx.el("p", { class: "h-nota" }, HubSite.t("t2727")));
      return sec;
    }
    if (c.estado !== "ok") {
      sec.append(ctx.el("p", { class: HubSite.t("t428") }, HubSite.t("t2728") + (c.motivo || "sem motivo") + "."));
      return sec;
    }
    const forns = c.fornecedores || [];
    sec.append(ctx.el("p", { class: "h-nota" }, "Última medição " + ctx.dataHora(c[HubSite.t("t2128")]) + HubSite.t("t2729") + ctx.inteiro(c[HubSite.t("t2119")]) +
      HubSite.t("t2730") + (ehNumero(c[HubSite.t("t2937")]) ? HubSite.t("t2731") + ctx.pct(c[HubSite.t("t2937")]) + " na peça" : HubSite.t("t2732")) + HubSite.t("t2733") +
      (ehNumero(c[HubSite.t("t2938")]) ? "±" + ctx.pct(c[HubSite.t("t2938")]) : "—") + HubSite.t("t2734")));
    if (!c.ligada) sec.append(ctx.el("p", { class: HubSite.t("t428") }, HubSite.t("t2735")));
    if (c.motivo) sec.append(ctx.el("p", { class: HubSite.t("t428") }, c.motivo));
    if (!c[HubSite.t("t2939")]) sec.append(ctx.el("p", { class: "h-nota" }, HubSite.t("t2736")));
    const lt = (f) => f.lotes || {};
    const pk = (f) => lt(f).peca || {}, gr = (f) => lt(f).grade || {};
    const fracao = (a, b) => (ehNumero(a) && ehNumero(b) && b > 0 ? a / b : null);
    sec.append(painel(ctx, HubSite.t("t2737"),
      HubSite.t("t2738") +
      HubSite.t("t2739"),
      tabela(ctx, ["Fornecedor", "Pares", HubSite.t("t2740"), "Peça realizada", "Diferença medida", "Correção aplicada", "Por quê", "Grade igual", HubSite.t("t2741"),
        HubSite.t("t2742"), "NFs", "Última NF", "Medido em"],
        forns.map((f) => [td(ctx, f.fornecedor), tdn(ctx, ctx.inteiro(f[HubSite.t("t2936")]), f[HubSite.t("t2936")]),
          tdn(ctx, ctx.brlRedondo(pk(f)[HubSite.t("t2940")]), pk(f)[HubSite.t("t2940")]), tdn(ctx, ctx.brlRedondo(pk(f)[HubSite.t("t2941")]), pk(f)[HubSite.t("t2941")]),
          tdn(ctx, sinalPct(ctx, f[HubSite.t("t2934")]), f[HubSite.t("t2934")]), tdn(ctx, sinalPct(ctx, f[HubSite.t("t2935")]), f[HubSite.t("t2935")], tomCorrecao(f[HubSite.t("t2935")])),
          td(ctx, porqueAplicado(f, c) + (pk(f)[HubSite.t("t2942")] > pk(f)[HubSite.t("t2940")] + 1 ? " · sobre " + ctx.brlRedondo(pk(f)[HubSite.t("t2942")]) + HubSite.t("t2743") : "")),
          tdn(ctx, ctx.pct(fracao(gr(f).igual, gr(f).pares)), fracao(gr(f).igual, gr(f).pares)),
          tdn(ctx, ctx.pct(fracao(gr(f)[HubSite.t("t2943")], gr(f).pares)), fracao(gr(f)[HubSite.t("t2943")], gr(f).pares),
            ehNumero(gr(f)[HubSite.t("t2943")]) && gr(f)[HubSite.t("t2943")] > 0 ? { tom: "ruim", motivo: ctx.inteiro(gr(f)[HubSite.t("t2943")]) + HubSite.t("t2744") } : null),
          tdn(ctx, ctx.pct(fracao(gr(f)[HubSite.t("t2944")], gr(f).pares)), fracao(gr(f)[HubSite.t("t2944")], gr(f).pares)),
          tdn(ctx, ctx.inteiro(lt(f).nfs), lt(f).nfs), td(ctx, lt(f)[HubSite.t("t2945")] ? ctx.dataCurta(lt(f)[HubSite.t("t2945")]) : null, lt(f)[HubSite.t("t2945")] || null),
          td(ctx, f[HubSite.t("t2128")] ? ctx.dataHora(f[HubSite.t("t2128")]) : null, f[HubSite.t("t2128")] || null)]),
        HubSite.t("t2745"))));
    forns.forEach((f) => {
      const linhasGrade = (f[HubSite.t("t1976")] || []).map((g) => [td(ctx, g[HubSite.t("t2946")]), tdn(ctx, ctx.inteiro(g[HubSite.t("t2936")]), g[HubSite.t("t2936")]),
        tdn(ctx, sinalPct(ctx, g[HubSite.t("t2934")]), g[HubSite.t("t2934")]), tdn(ctx, sinalPct(ctx, g[HubSite.t("t2935")]), g[HubSite.t("t2935")], tomCorrecao(g[HubSite.t("t2935")])),
        td(ctx, g[HubSite.t("t2947")] ? "sim" : HubSite.t("t2746"))]);
      const matriz = (f.grade || []).map((m) => [td(ctx, m[HubSite.t("t2186")]), tdn(ctx, ctx.inteiro(m[HubSite.t("t2936")]), m[HubSite.t("t2936")])].concat(GRADES_CQE.map((g) => {
        const x = (m.cqe || []).find((y) => y[HubSite.t("t2948")] === g) || {};
        const outra = g !== m[HubSite.t("t2186")] && ehNumero(x[HubSite.t("t2949")]) && x[HubSite.t("t2949")] > HubSite.t("t2893");
        return tdn(ctx, ctx.pct(x[HubSite.t("t2949")]) + (ehNumero(x[HubSite.t("t2950")]) ? " (" + ctx.pct(x[HubSite.t("t2950")]) + ")" : ""), x[HubSite.t("t2949")],
          outra ? { tom: "sinal", motivo: ctx.inteiro(x[HubSite.t("t2951")]) + " de " + ctx.inteiro(m[HubSite.t("t2936")]) + HubSite.t("t2747") + g } : null);
      })));
      const nfs = lt(f)[HubSite.t("t2952")] || [], lotes = lt(f).lotes || [];
      const metodos = Object.keys(lt(f)[HubSite.t("t2953")] || {}).map((k) => k + ": " + ctx.inteiro(lt(f)[HubSite.t("t2953")][k])).join(" · ");
      sec.append(ctx.el("details", { class: "h-mais", "data-chave": HubSite.t("t2748") + f.chave },
        ctx.el("summary", {}, f.fornecedor + " · " + ctx.inteiro(f[HubSite.t("t2936")]) + " pares · correção " + sinalPct(ctx, f[HubSite.t("t2935")])),
        ctx.el("div", { class: HubSite.t("t2665") },
          painel(ctx, HubSite.t("t2749"), HubSite.t("t2750"),
            tabela(ctx, [HubSite.t("t2751"), "Pares", "Medida", "Aplicada", HubSite.t("t2752")], linhasGrade, HubSite.t("t2753"))),
          painel(ctx, HubSite.t("t2754"), HubSite.t("t2755"),
            tabela(ctx, ["Declarada", "Pares"].concat(GRADES_CQE), matriz, HubSite.t("t2753"))),
          painel(ctx, HubSite.t("t2756"),
            lt(f).pares ? ctx.inteiro(lt(f).pares) + HubSite.t("t2757") + ctx.inteiro(lt(f).nfs) + " NFs (" + ctx.dataCurta(lt(f)[HubSite.t("t2954")]) + " a " +
              ctx.dataCurta(lt(f)[HubSite.t("t2945")]) + ") e " + ctx.inteiro(lotes.length) + " lotes; " + ctx.inteiro(pk(f)[HubSite.t("t2955")]) + HubSite.t("t2758") +
              (metodos ? " Pareados por " + metodos + "." : "") : HubSite.t("t2759"),
            tabela(ctx, ["NF", "Emissão"], nfs.map((x) => [td(ctx, x.nf), td(ctx, ctx.dataCurta(x[HubSite.t("t2956")]), x[HubSite.t("t2956")])]), HubSite.t("t2760"))))));
    });
    return sec;
  }
  const BASE_GASTOS = { TEXTO_POR_IMEI: HubSite.t("t2761"), CATEGORIA: HubSite.t("t2762"), GRADE: HubSite.t("t2763") };
  const ROTULO_COBRANCA = { ABERTA: "aberta", RESPONDIDA: "respondida", CREDITADA: "creditada", RECUSADA: "recusada" };
  const ZZ85 = HubSite.t("t1823"), ZZ86 = HubSite.t("t2889");
  function lista(v) { return Array.isArray(v) ? v : []; }
  function nomesFamilias(xs) { return lista(xs).map((x) => (typeof x === "string" ? x : x.familia)).join(", "); }
  function tomOmissao(ctx, l) {
    return l[HubSite.t("t2957")] ? { tom: "ruim", motivo: HubSite.t("t2764") +
      (ehNumero(l[HubSite.t("t2958")]) ? " (" + ctx.pct(l[HubSite.t("t2958")]) + ")" : "") } : null;
  }
  function frasePoucos(ctx, f, regua) {
    return f.comparavel ? "sim" : "não: " + ctx.inteiro(f.avaliados) + HubSite.t("t2765") + ctx.inteiro(regua[HubSite.t("t2959")]);
  }
  function tabelaFornecedoresGastos(g, ctx) {
    const regua = g.regua || {};
    return tabela(ctx, ["Fornecedor", "Conferido por", "Aparelhos", "Avaliados", "Não comparáveis", "Sem triagem", "Com omissão",
      HubSite.t("t2766"), HubSite.t("t2767"), "Cobrável", "Cobrável vencido", HubSite.t("t2741"), HubSite.t("t2768"), HubSite.t("t2769"),
      HubSite.t("t2770")],
      lista(g.fornecedores).map((f) => {
        const gr = f.grade || {}, rt = f.retrabalho || {};
        return [td(ctx, ctx.nomeFornecedor ? ctx.nomeFornecedor(f.fornecedor) : f.fornecedor, f.fornecedor), td(ctx, BASE_GASTOS[f.base] || f.base),
          tdn(ctx, ctx.inteiro(f.aparelhos), f.aparelhos), tdn(ctx, ctx.inteiro(f.avaliados), f.avaliados),
          tdn(ctx, ctx.inteiro(f[HubSite.t("t2960")]), f[HubSite.t("t2960")]), tdn(ctx, ctx.inteiro(f[HubSite.t("t2961")]), f[HubSite.t("t2961")]),
          tdn(ctx, ctx.inteiro(f[HubSite.t("t2962")]), f[HubSite.t("t2962")]), tdn(ctx, ctx.pct(f[HubSite.t("t2963")]), f[HubSite.t("t2963")]),
          tdn(ctx, ctx.brlRedondo(f.excesso), f.excesso), tdn(ctx, ctx.brlRedondo(f.cobravel), f.cobravel),
          tdn(ctx, ctx.brlRedondo(f[HubSite.t("t2964")]), f[HubSite.t("t2964")]),
          tdn(ctx, gr.pares ? ctx.inteiro(gr[HubSite.t("t2943")]) + " de " + ctx.inteiro(gr.pares) : "—", gr.pares ? gr[HubSite.t("t2943")] / gr.pares : null),
          tdn(ctx, ctx.inteiro(rt[HubSite.t("t2965")]) + " de " + ctx.inteiro(rt[HubSite.t("t2966")]), rt[HubSite.t("t2965")]),
          tdn(ctx, ctx.inteiro(f[HubSite.t("t2967")]), f[HubSite.t("t2967")]), td(ctx, frasePoucos(ctx, f, regua))];
      }), HubSite.t("t2771"));
  }
  function estadoCobranca(ctx, c) {
    if (!c) return HubSite.t("t2772");
    return (ROTULO_COBRANCA[c.status] || c.status) + " · cobrado " + ctx.brlRedondo(c[HubSite.t("t2968")]) + " · creditado " +
      ctx.brlRedondo(c.creditado) + " · saldo " + ctx.brlRedondo(c.saldo);
  }
  function origemGrade(o) {
    const v = String(o || "");
    if (v === "PLANILHA") return HubSite.t("t2773");
    if (v.indexOf("PRECO_NF") === 0) {
      const conf = v.slice("PRECO_NF".length).trim();
      return HubSite.t("t2774") + (conf ? HubSite.t("t2775") + conf : "") + ")";
    }
    return "—";
  }
  function blocoDossie(ctx, dos) {
    if (!dos) return ctx.el("p", { class: "h-nota" }, HubSite.t("t2776"));
    const itens = lista(dos.itens);
    const comOrigem = itens.some((x) => x[HubSite.t("t2969")]);
    return ctx.el("div", { class: HubSite.t("t2522") }, ctx.el("h3", {}, HubSite.t("t2777")),
      ctx.el("p", { class: HubSite.t("t428") }, HubSite.t("t2778")),
      ctx.el("p", { class: "h-nota" }, ctx.inteiro(dos.aparelhos) + " aparelhos · " + ctx.brl(dos.total) + HubSite.t("t2779") +
        (ehNumero(dos[HubSite.t("t2970")]) ? " · prazo de " + dos[HubSite.t("t2970")] + HubSite.t("t2780") : HubSite.t("t2781")) + ". " + (dos.ressalva || "")),
      tabela(ctx, ["IMEI", "NF", "OS", "Modelo", "Declarado"].concat(comOrigem ? [HubSite.t("t2782")] : [],
        [HubSite.t("t2783"), "Peças", "Valor"]),
        itens.map((x) => [td(ctx, x.imei), td(ctx, x.nf), td(ctx, x.os), td(ctx, x.modelo), td(ctx, x.declarado)].concat(
          comOrigem ? [td(ctx, origemGrade(x[HubSite.t("t2969")]))] : [],
          [td(ctx, nomesFamilias(x.achado)), td(ctx, lista(x.pecas).map((k) => k.peca).join(", ")), tdn(ctx, ctx.brl(x.valor), x.valor)])),
        "Nenhum item."));
  }
  function detalheLoteGastos(ctx, est) {
    if (!est || est.carregando) return ctx.el("p", { class: "h-nota" }, HubSite.t("t2784"));
    if (est.erro) return ctx.el("p", { class: HubSite.t("t428") }, est.erro);
    const d = est.doc || {};
    const aps = lista(d.aparelhos);
    const nc = Object.keys(d[HubSite.t("t2971")] || {}).map((k) => k + ": " + ctx.inteiro(d[HubSite.t("t2971")][k])).join(" · ");
    return ctx.el("div", { class: "h-pilha" },
      blocoDossie(ctx, d.dossie),
      painel(ctx, HubSite.t("t2785"), HubSite.t("t2786") +
        HubSite.t("t2787") +
        HubSite.t("t2788"),
        tabela(ctx, ["Família", HubSite.t("t2789"), "Não declarado", "Cobráveis", HubSite.t("t2767"), "Política interna", HubSite.t("t2790")],
          lista(d.familias).map((f) => [td(ctx, f.familia), tdn(ctx, ctx.inteiro(f[HubSite.t("t2972")]), f[HubSite.t("t2972")]),
            tdn(ctx, ctx.inteiro(f[HubSite.t("t2973")]), f[HubSite.t("t2973")]), tdn(ctx, ctx.inteiro(f.cobraveis), f.cobraveis),
            tdn(ctx, ctx.brlRedondo(f.excesso), f.excesso), tdn(ctx, ctx.inteiro(f[HubSite.t("t2974")]), f[HubSite.t("t2974")]),
            tdn(ctx, ctx.inteiro(f[HubSite.t("t2975")]), f[HubSite.t("t2975")])]), HubSite.t("t2791"))),
      painel(ctx, HubSite.t("t406"), null,
        tabela(ctx, ["Modelo", "Grade", "Aparelhos", "Avaliados", "Com omissão", HubSite.t("t2792"), HubSite.t("t2767"), "Cobrável"],
          lista(d.modelos).map((m) => [td(ctx, m.modelo), td(ctx, m.grade), tdn(ctx, ctx.inteiro(m.aparelhos), m.aparelhos),
            tdn(ctx, ctx.inteiro(m.avaliados), m.avaliados), tdn(ctx, ctx.inteiro(m[HubSite.t("t2962")]), m[HubSite.t("t2962")]),
            tdn(ctx, ctx.pct(m[HubSite.t("t2963")]), m[HubSite.t("t2963")]), tdn(ctx, ctx.brlRedondo(m.excesso), m.excesso),
            tdn(ctx, ctx.brlRedondo(m.cobravel), m.cobravel)]), "Nenhum modelo.")),
      painel(ctx, HubSite.t("t2793"), (aps.length > ZZ86 ? "Os " + ZZ86 + HubSite.t("t2794") : "") +
        (d[HubSite.t("t2976")] ? ctx.inteiro(d[HubSite.t("t2976")]) + HubSite.t("t2795") : ""),
        tabela(ctx, ["IMEI", "NF", "OS", "Modelo", "Grade", "Declarado", "Não declarado", HubSite.t("t2790"), HubSite.t("t2767"), "Cobrável", "Vencido"],
          aps.slice(0, ZZ86).map((a) => [td(ctx, a.imei), td(ctx, a.nf), td(ctx, a.os), td(ctx, a.modelo), td(ctx, a.grade),
            td(ctx, a.declarado), td(ctx, nomesFamilias(lista(a.achado).filter((x) => x.classe === HubSite.t("t2796")))),
            td(ctx, nomesFamilias(a[HubSite.t("t2975")])), tdn(ctx, ctx.brl(a.excesso), a.excesso), tdn(ctx, ctx.brl(a.cobravel), a.cobravel),
            tdn(ctx, ctx.brl(a[HubSite.t("t2964")]), a[HubSite.t("t2964")])]), HubSite.t("t2797"))),
      nc ? ctx.el("p", { class: "h-nota" }, HubSite.t("t2798") + nc + ".") : null);
  }
  function secaoGastos(d, ctx) {
    const G = ctx.gastos || {};
    const g = G.doc;
    const sec = ctx.el("section", { class: "h-bloco", id: "gastos" }, ctx.el("h2", {}, HubSite.t("t2799")),
      ajuda(ctx, "gastos", HubSite.t("t2800") +
        HubSite.t("t2801") +
        HubSite.t("t2802") +
        HubSite.t("t2803") +
        HubSite.t("t2804") +
        HubSite.t("t2805") +
        "do fornecedor."));
    if (G.carregando && !g) { sec.append(ctx.el("p", { class: "h-nota" }, "Carregando…")); return sec; }
    if (G.erro) { sec.append(ctx.el("p", { class: HubSite.t("t428") }, G.erro)); return sec; }
    if (!g) {
      sec.append(ctx.el("p", { class: "h-nota" }, HubSite.t("t2806")));
      return sec;
    }
    if (!g.avaliado) {
      sec.append(ctx.el("p", { class: HubSite.t("t428") }, HubSite.t("t2807") + ctx.dataHora(g[HubSite.t("t2198")]) + HubSite.t("t2808") +
        lista(g[HubSite.t("t2977")]).join(", ") + HubSite.t("t2809")));
      return sec;
    }
    const r = g.resumo || {};
    sec.append(ctx.el("p", { class: "h-nota" }, "Conferido em " + ctx.dataHora(g[HubSite.t("t2198")]) + " · " + ctx.inteiro(r.avaliados) + " aparelhos avaliados, " +
      ctx.inteiro(r[HubSite.t("t2962")]) + " com omissão · " + ctx.brlRedondo(r.excesso) + HubSite.t("t2810") + ctx.brlRedondo(r.cobravel) + " cobráveis"));
    if (lista(g.avisos).length) sec.append(ctx.el("ul", { class: HubSite.t("t428") }, lista(g.avisos).map((x) => ctx.el("li", {}, String(x)))));
    sec.append(painel(ctx, "Por fornecedor", HubSite.t("t2811") +
      HubSite.t("t2812"),
      tabelaFornecedoresGastos(g, ctx)));
    const lotes = lista(g.lotes);
    sec.append(painel(ctx, "Por lote", (lotes.length > ZZ85 ? "Os " + ZZ85 + " primeiros de " + ctx.inteiro(lotes.length) +
      HubSite.t("t2813") : "") + HubSite.t("t2814"),
      tabela(ctx, ["Lote", "Fornecedor", "Data", "Avaliados", "Com omissão", HubSite.t("t2766"), HubSite.t("t2767"), "Cobrável", "Cobrança"],
        lotes.slice(0, ZZ85).map((l) => [td(ctx, l.lote), td(ctx, l.fornecedor), td(ctx, l.data ? ctx.dataCurta(l.data) : null, l.data || null),
          tdn(ctx, ctx.inteiro(l.avaliados), l.avaliados), tdn(ctx, ctx.inteiro(l[HubSite.t("t2962")]), l[HubSite.t("t2962")]),
          tdn(ctx, ctx.pct(l[HubSite.t("t2963")]), l[HubSite.t("t2963")], tomOmissao(ctx, l)), tdn(ctx, ctx.brlRedondo(l.excesso), l.excesso),
          tdn(ctx, ctx.brlRedondo(l.cobravel), l.cobravel), td(ctx, estadoCobranca(ctx, l.cobranca))]), HubSite.t("t2815"))));
    lotes.filter((l) => l[HubSite.t("t2957")] || l.cobravel > 0 || l.cobranca).slice(0, ZZ85).forEach((l) => {
      const est = (G.lotes || {})[l.lote];
      sec.append(ctx.el("details", { class: "h-mais", "data-chave": "forn-gastos-" + l.lote,
        ontoggle: (ev) => { if (ev.currentTarget.open && typeof G.abrirLote === "function") G.abrirLote(l); } },
        ctx.el("summary", {}, l.lote + " · " + (l[HubSite.t("t2957")] ? HubSite.t("t2816") : "") + ctx.brlRedondo(l.cobravel) + " cobráveis · " +
          estadoCobranca(ctx, l.cobranca)),
        est ? detalheLoteGastos(ctx, est) : ctx.el("p", { class: "h-nota" }, HubSite.t("t2817"))));
    });
    return sec;
  }
  const ZZ87 = "SEM LOTE";
  const ZZ88 = HubSite.t("t1823"), ZZ89 = HubSite.t("t2889");
  function acentuar(t) {
    return String(t || "").split("preco").join("preço").split("regua").join("régua").split("peca").join("peça")
      .split("nao liga").join("não liga").split(" x ").join(" × ");
  }
  function contagens(ctx, o) { return Object.keys(o || {}).map((k) => acentuar(k) + ": " + ctx.inteiro(o[k])).join(" · "); }
  function zz90(ctx, f) {
    if (f === ZZ87) return HubSite.t("t2818");
    return ctx.nomeFornecedor ? ctx.nomeFornecedor(f) : f;
  }
  function tomNegativo(v, motivo) { return ehNumero(v) && v < 0 ? { tom: "ruim", motivo: motivo } : null; }
  function tomErp(n) {
    return ehNumero(n) && n > 0 ? { tom: "sinal", motivo: HubSite.t("t2819") } : null;
  }
  const ZZ91 = ["Vendidos", "Avaliados", HubSite.t("t2820"), "Faturado", HubSite.t("t2821"), HubSite.t("t2705"), HubSite.t("t2822"), HubSite.t("t2823"), "Com projetada",
    HubSite.t("t2824"), HubSite.t("t2825"), "Diferença", "Na venda", "No canal", "Na peça", HubSite.t("t2770")];
  function zz92(ctx, g, regua) {
    const temProj = ehNumero(g[HubSite.t("t2978")]) && g[HubSite.t("t2978")] > 0, canc = (g[HubSite.t("t2979")] || {}).frete;
    return [tdn(ctx, ctx.inteiro(g.vendidos), g.vendidos), tdn(ctx, ctx.inteiro(g.avaliados), g.avaliados),
      td(ctx, contagens(ctx, g.excluidos) || null), tdn(ctx, ctx.brlRedondo(g.receita), g.receita),
      tdn(ctx, ctx.brlRedondo(g[HubSite.t("t2980")]), g[HubSite.t("t2980")], tomNegativo(g[HubSite.t("t2980")], HubSite.t("t2826"))),
      tdn(ctx, ctx.pct(g[HubSite.t("t1335")]), g[HubSite.t("t1335")], tomNegativo(g[HubSite.t("t1335")], HubSite.t("t2827"))),
      tdn(ctx, ehNumero(canc) ? ctx.brl(canc) : "—", ehNumero(canc) ? canc : null),
      tdn(ctx, ctx.inteiro(g[HubSite.t("t2981")]), g[HubSite.t("t2981")], tomErp(g[HubSite.t("t2981")])),
      tdn(ctx, ctx.inteiro(g[HubSite.t("t2978")]), g[HubSite.t("t2978")]),
      tdn(ctx, temProj ? ctx.brlRedondo(g[HubSite.t("t2982")]) : "—", temProj ? g[HubSite.t("t2982")] : null),
      tdn(ctx, temProj ? ctx.brlRedondo(g[HubSite.t("t2983")]) : "—", temProj ? g[HubSite.t("t2983")] : null),
      tdn(ctx, temProj ? ctx.brlRedondo(g.diferenca) : "—", temProj ? g.diferenca : null, tomNegativo(g.diferenca, HubSite.t("t2828"))),
      tdn(ctx, temProj ? ctx.brlRedondo(g[HubSite.t("t2984")]) : "—", temProj ? g[HubSite.t("t2984")] : null, tomNegativo(g[HubSite.t("t2984")], HubSite.t("t2829"))),
      tdn(ctx, temProj ? ctx.brlRedondo(g[HubSite.t("t2985")]) : "—", temProj ? g[HubSite.t("t2985")] : null, tomNegativo(g[HubSite.t("t2985")], HubSite.t("t2830"))),
      tdn(ctx, temProj ? ctx.brlRedondo(g[HubSite.t("t2986")]) : "—", temProj ? g[HubSite.t("t2986")] : null, tomNegativo(g[HubSite.t("t2986")], HubSite.t("t2831"))),
      td(ctx, frasePoucos(ctx, g, regua))];
  }
  function fraseRegua(ctx, rg, r) {
    const com = rg[HubSite.t("t1956")] || {}, canais = rg.canais || {}, ml = rg[HubSite.t("t2987")] ? ((r || {})[HubSite.t("t2988")] || {}) : null;
    const nomes = Object.keys(com).filter((c) => !(ml && c === "ML")).map((c) => c + " " + ctx.pct(com[c])).join(" · ");
    const troca = Object.keys(canais).filter((k) => canais[k] !== k).map((k) => k + " = " + canais[k]).join(", ");
    const media = ml && ehNumero(ml.receita) && ml.receita > 0 && ehNumero(ml.avaliados) && ml.avaliados > 0
      ? " (em média " + ctx.pct(ml[HubSite.t("t1956")] / ml.receita) + HubSite.t("t2832") + ctx.brl(ml.frete / ml.avaliados) + HubSite.t("t2833") : "";
    return HubSite.t("t2834") + nomes + HubSite.t("t2835") + ctx.pct(rg[HubSite.t("t2989")]) + HubSite.t("t2836") + ctx.brl(rg[HubSite.t("t2990")]) +
      " e logístico " + ctx.brl(rg.logistico) + " por aparelho" + (troca ? HubSite.t("t2837") + troca : "") + "." +
      (ml ? HubSite.t("t2838") + media + HubSite.t("t2839") : "");
  }
  function ordemAparelho(a) {
    if (a.situacao !== "AVALIADO") return [2, 0];
    if (a.diferenca && ehNumero(a.diferenca.total)) return [0, a.diferenca.total];
    return [1, ehNumero(a[HubSite.t("t2980")]) ? a[HubSite.t("t2980")] : 0];
  }
  function observacaoAparelho(ctx, a) {
    const partes = [];
    if (a.situacao !== "AVALIADO") partes.push(HubSite.t("t2840") + acentuar(a.motivo));
    else if (!a.projetado) partes.push(HubSite.t("t2841") + acentuar(a[HubSite.t("t2991")]));
    else {
      const df = a.diferenca || {};
      partes.push(HubSite.t("t2842") + ctx.brl(df.venda) + ", no canal " + ctx.brl(df.canal) + ", na peça " + ctx.brl(df.peca) +
        (a.projetado.nf ? " · NF " + a.projetado.nf : ""));
    }
    if (a.vinculo === "REENTRADA" && a.situacao === "AVALIADO" && a.lote) partes.push(HubSite.t("t2843"));
    if (a[HubSite.t("t2992")] === "SALDO_ERP") partes.push(HubSite.t("t2844"));
    if (a.precisao === HubSite.t("t2845")) partes.push(HubSite.t("t2846"));
    return partes.join(" · ");
  }
  function zz93(ctx, est) {
    if (!est || est.carregando) return ctx.el("p", { class: "h-nota" }, HubSite.t("t2784"));
    if (est.erro) return ctx.el("p", { class: HubSite.t("t428") }, est.erro);
    const aps = lista((est.doc || {}).aparelhos).slice().sort((x, y) => {
      const a = ordemAparelho(x), b = ordemAparelho(y);
      return a[0] - b[0] || a[1] - b[1];
    });
    return painel(ctx, "Aparelhos", (aps.length > ZZ89 ? "Os " + ZZ89 + HubSite.t("t2847") +
      ctx.inteiro(aps.length) + " vendidos. " : "") + HubSite.t("t2848") +
      HubSite.t("t2849"),
      tabela(ctx, ["IMEI", "Produto", "Canal", "Vendido em", "Venda", "Compra", "Peça", HubSite.t("t2821"), HubSite.t("t2705"), HubSite.t("t2825"), "Diferença", "Observação"],
        aps.slice(0, ZZ89).map((a) => {
          const p = a.projetado || null, df = a.diferenca || null;
          return [td(ctx, a.imei), td(ctx, a.produto, undefined, HubSite.t("t2850")), td(ctx, a[HubSite.t("t2993")] || a.canal), td(ctx, a[HubSite.t("t2195")] ? ctx.dataCurta(a[HubSite.t("t2195")]) : null, a[HubSite.t("t2195")] || null),
            tdn(ctx, ctx.brl(a[HubSite.t("t2196")]), a[HubSite.t("t2196")]), tdn(ctx, ctx.brl(a[HubSite.t("t2192")]), a[HubSite.t("t2192")]),
            tdn(ctx, ctx.brl(a[HubSite.t("t2193")]), a[HubSite.t("t2193")]), tdn(ctx, ctx.brl(a[HubSite.t("t2980")]), a[HubSite.t("t2980")], tomNegativo(a[HubSite.t("t2980")], HubSite.t("t2851"))),
            tdn(ctx, ctx.pct(a[HubSite.t("t1335")]), a[HubSite.t("t1335")]), tdn(ctx, p ? ctx.brl(p[HubSite.t("t2980")]) : "—", p ? p[HubSite.t("t2980")] : null),
            tdn(ctx, df ? ctx.brl(df.total) : "—", df ? df.total : null, df ? tomNegativo(df.total, HubSite.t("t2852")) : null),
            td(ctx, observacaoAparelho(ctx, a), undefined, HubSite.t("t2853"))];
        }), HubSite.t("t2854")));
  }
  function zz94(ctx, G, linha, resumo) {
    const est = (G.lotes || {})[linha.lote];
    return ctx.el("details", { class: "h-mais", "data-chave": HubSite.t("t2855") + linha.lote,
      ontoggle: (ev) => { if (ev.currentTarget.open && typeof G.abrirLote === "function") G.abrirLote(linha); } },
      ctx.el("summary", {}, resumo),
      est ? zz93(ctx, est) : ctx.el("p", { class: "h-nota" }, HubSite.t("t2817")));
  }
  function zz95(d, ctx) {
    const G = ctx[HubSite.t("t1335")] || {};
    const g = G.doc;
    const sec = ctx.el("section", { class: "h-bloco", id: HubSite.t("t1335") }, ctx.el("h2", {}, HubSite.t("t2856")),
      ajuda(ctx, HubSite.t("t1335"), HubSite.t("t2857") +
        HubSite.t("t2858") +
        HubSite.t("t2859") +
        HubSite.t("t2860") +
        HubSite.t("t2861") +
        HubSite.t("t2862")));
    if (G.carregando && !g) { sec.append(ctx.el("p", { class: "h-nota" }, "Carregando…")); return sec; }
    if (G.erro) { sec.append(ctx.el("p", { class: HubSite.t("t428") }, G.erro)); return sec; }
    if (!g) {
      sec.append(ctx.el("p", { class: "h-nota" }, HubSite.t("t2863")));
      return sec;
    }
    if (!g.avaliado) {
      sec.append(ctx.el("p", { class: HubSite.t("t428") }, HubSite.t("t2864") + ctx.dataHora(g[HubSite.t("t2198")]) + ": fonte vencida (" +
        lista(g[HubSite.t("t2977")]).join(", ") + HubSite.t("t2865")));
      return sec;
    }
    const r = g.resumo || {}, regua = g.regua || {};
    sec.append(ctx.el("p", { class: "h-nota" }, "Medido em " + ctx.dataHora(g[HubSite.t("t2198")]) + " · " + ctx.inteiro(r.vendidos) + " vendidos, " +
      ctx.inteiro(r.avaliados) + " avaliados · faturado " + ctx.brlRedondo(r.receita) + HubSite.t("t2866") + ctx.brlRedondo(r[HubSite.t("t2980")]) + HubSite.t("t2867") + ctx.pct(r[HubSite.t("t1335")]) + ")"));
    if (ehNumero(r[HubSite.t("t2978")]) && r[HubSite.t("t2978")] > 0) {
      sec.append(ctx.el("p", { class: "h-nota" }, "Com projetada: " + ctx.inteiro(r[HubSite.t("t2978")]) + HubSite.t("t2868") +
        ctx.brlRedondo(r[HubSite.t("t2982")]) + " contra " + ctx.brlRedondo(r[HubSite.t("t2983")]) + " projetado · diferença " + ctx.brlRedondo(r.diferenca) +
        " (na venda " + ctx.brlRedondo(r[HubSite.t("t2984")]) + ", no canal " + ctx.brlRedondo(r[HubSite.t("t2985")]) + ", na peça " + ctx.brlRedondo(r[HubSite.t("t2986")]) + ")"));
    }
    const fora = contagens(ctx, r.excluidos), semProj = contagens(ctx, r[HubSite.t("t2994")]);
    if (fora) sec.append(ctx.el("p", { class: "h-nota" }, HubSite.t("t312") + fora + "."));
    if (semProj) sec.append(ctx.el("p", { class: "h-nota" }, "Sem projetada: " + semProj + "."));
    if (ehNumero(r.reentradas) && r.reentradas > 0) {
      sec.append(ctx.el("p", { class: "h-nota" }, ctx.inteiro(r.reentradas) + HubSite.t("t2869") +
        HubSite.t("t2870")));
    }
    const canc = r[HubSite.t("t2979")] || {};
    if (ehNumero(canc.frete) && canc.vendas > 0) {
      sec.append(ctx.el("p", { class: "h-nota" }, "Frete de " + ctx.inteiro(canc.vendas) + HubSite.t("t2871") + ctx.brl(canc.frete) +
        HubSite.t("t2872")));
    }
    if (ehNumero(r[HubSite.t("t2981")]) && r[HubSite.t("t2981")] > 0) {
      sec.append(ctx.el("p", { class: HubSite.t("t428") }, ctx.inteiro(r[HubSite.t("t2981")]) + HubSite.t("t2873") +
        HubSite.t("t2874")));
    }
    sec.append(ctx.el("p", { class: "h-nota" }, fraseRegua(ctx, regua, r)));
    if (lista(g.avisos).length) sec.append(ctx.el("ul", { class: HubSite.t("t428") }, lista(g.avisos).map((x) => ctx.el("li", {}, String(x)))));
    sec.append(painel(ctx, "Por fornecedor", HubSite.t("t2875") +
      HubSite.t("t2876"),
      tabela(ctx, ["Fornecedor"].concat(ZZ91),
        lista(g.fornecedores).map((f) => [td(ctx, zz90(ctx, f.fornecedor), f.fornecedor)].concat(zz92(ctx, f, regua))),
        HubSite.t("t2854"))));
    const lotes = lista(g.lotes);
    sec.append(painel(ctx, "Por lote", (lotes.length > ZZ88 ? "Os " + ZZ88 + HubSite.t("t2877") + ctx.inteiro(lotes.length) +
      " lotes. " : "") + HubSite.t("t2878"),
      tabela(ctx, ["Lote", "Fornecedor", "Data"].concat(ZZ91),
        lotes.slice(0, ZZ88).map((l) => [td(ctx, l.lote), td(ctx, zz90(ctx, l.fornecedor), l.fornecedor),
          td(ctx, l.data ? ctx.dataCurta(l.data) : null, l.data || null)].concat(zz92(ctx, l, regua))), HubSite.t("t2879"))));
    lotes.slice(0, ZZ88).forEach((l) => {
      sec.append(zz94(ctx, G, l, l.lote + " · " + ctx.inteiro(l.vendidos) + HubSite.t("t2880") + ctx.pct(l[HubSite.t("t1335")]) +
        (ehNumero(l[HubSite.t("t2978")]) && l[HubSite.t("t2978")] > 0 ? " · diferença " + ctx.brlRedondo(l.diferenca) : "")));
    });
    if (g[HubSite.t("t1073")]) {
      sec.append(zz94(ctx, G, { lote: ZZ87, detalhe: g[HubSite.t("t1073")] }, HubSite.t("t2881")));
    }
    return sec;
  }
  function secaoMetodo(d, ctx) {
    const ex = d.excluidas || [];
    return ctx.el("details", { class: "h-mais", id: "metodo" }, ctx.el("summary", {}, HubSite.t("t2882")),
      ctx.el("div", { class: "h-pilha" },
        ctx.el("ul", { class: HubSite.t("t2883") }, ...(d.metodo || []).map((t) => ctx.el("li", {}, t))),
        tabela(ctx, ["Fornecedor", "Data", "Unidades", "Motivo"],
          ex.map((x) => [td(ctx, x.fornecedor), td(ctx, ctx.dataCurta(x.data)), tdn(ctx, ctx.inteiro(x.unidades), x.unidades), td(ctx, x.motivo)]),
          HubSite.t("t2884"))));
  }
  const SECOES = { comparativo: secaoComparativo, detalhe: secaoDetalhe, oportunidades: secaoOportunidades };
  function larguraDaAba() {
    const m = typeof document !== "undefined" && typeof document.getElementById === "function" ? document.getElementById("hub-conteudo") : null;
    const w = m ? m.clientWidth : null;
    return ehNumero(w) && w > 0 ? w : LARG_PADRAO;
  }
  function desenhar(doc, ctx, escolha) {
    const d = doc || {}, esc = Object.assign({}, escolha || {});
    ESC = esc;
    DOC = d;
    LARG = larguraDaAba();
    const dica = dicaFlutuante(ctx);
    if (DICA) DICA.esconder();
    DICA = dica;
    if (!OUVINDO_ROLAGEM && typeof window.addEventListener === "function") {
      OUVINDO_ROLAGEM = true;
      window.addEventListener("scroll", () => { if (DICA) DICA.esconder(); }, { passive: true, capture: true });
    }
    const raiz = ctx.el("div", Object.assign({ class: HubSite.t("t2885") }, dica.eventos));
    if (!d.versao) {
      raiz.append(ctx.el("p", { class: HubSite.t("t428") }, HubSite.t("t2886")));
      return raiz;
    }
    const viol = Array.isArray(d.violacoes) ? d.violacoes : [];
    raiz.append(cabecalho(d, ctx));
    if (viol.length) {
      raiz.append(ctx.el("section", { class: HubSite.t("t428") },
        ctx.el("p", {}, HubSite.t("t2887") + ctx.inteiro(viol.length) +
          (viol.length === 1 ? " divergência" : " divergências") +
          HubSite.t("t2888")),
        ctx.el("ul", {}, viol.map((x) => ctx.el("li", {}, String(x))))));
    }
    raiz.append(secaoDestaques(d, ctx), secaoComparativo(d, ctx, esc), secaoDetalhe(d, ctx, esc), secaoOportunidades(d, ctx, esc),
      zz84(d, ctx), secaoGastos(d, ctx), zz95(d, ctx), secaoMetodo(d, ctx), dica.caixa);
    return raiz;
  }
  window.Fornecedores = { desenhar: desenhar, barrasH: barrasH, linhasTempo: linhasTempo, barrasV: barrasV };
})();
