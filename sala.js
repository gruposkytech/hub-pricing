(function () {
  const ESTADO_DA_SITUACAO = { rodando: "trabalhando", ok: "ocioso", [HubSite.t("t1792")]: "atencao", falhou: "erro",
                               interrompido: "erro", [HubSite.t("t1670")]: "ausente", parado: "parado" };
  const SALAS = [{ id: "servidor", rotulo: "Servidor" }, { id: "notebook", rotulo: HubSite.t("t26") },
                 { id: HubSite.t("t1723"), rotulo: HubSite.t("t27") }];
  const SALA_IDS = SALAS.map((s) => s.id);
  const rotuloDaSala = (id) => (SALAS.find((s) => s.id === id) || {}).rotulo || id;
  const DA_MAQUINA = { servidor: "do servidor", notebook: "do notebook", [HubSite.t("t1723")]: HubSite.t("t2352") };
  const ESTADO_CURTO = { trabalhando: "rodando agora", ocioso: "em dia", atencao: "com aviso", erro: "falhou",
                         ausente: HubSite.t("t1779"), desligado: "desligado", parado: HubSite.t("t18") };
  const MESA_DA_FASE = { pedido: "hub" };
  const MESA_DO_LOTE = HubSite.t("t2353");
  const MESA_DO_IM = HubSite.t("t1712");
  const POSTO_DO_IM = HubSite.t("t1724");
  const MOTIVO_DO_ALERTA_IM = { [HubSite.t("t1636")]: HubSite.t("t2354"), [HubSite.t("t1639")]: HubSite.t("t2355"),
    [HubSite.t("t1631")]: HubSite.t("t2356"), [HubSite.t("t1629")]: HubSite.t("t2357"), [HubSite.t("t1645")]: HubSite.t("t2358"),
    [HubSite.t("t1649")]: HubSite.t("t2359"), [HubSite.t("t1653")]: HubSite.t("t2360"),
    [HubSite.t("t1658")]: HubSite.t("t2361"), [HubSite.t("t1663")]: HubSite.t("t2362"),
    [HubSite.t("t1661")]: HubSite.t("t2363"), [HubSite.t("t1665")]: HubSite.t("t2364"),
    [HubSite.t("t1633")]: HubSite.t("t2365"), [HubSite.t("t1655")]: HubSite.t("t2366") };
  const MESA_DA_COLETA_NEG = HubSite.t("t1728");
  const MESA_DA_NEGOCIACAO = "negociacao";
  const FORA_DO_REGISTRO = [MESA_DO_IM, MESA_DA_COLETA_NEG, MESA_DA_NEGOCIACAO];
  function horaCurta(iso) {
    if (!iso) return null;
    const d = new Date(iso);
    if (isNaN(d)) return null;
    return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
  }
  function quandoCurto(iso) {
    const h = horaCurta(iso);
    if (!h) return null;
    const d = new Date(iso), hoje = new Date();
    if (d.toDateString() === hoje.toDateString()) return "às " + h;
    return "em " + String(d.getDate()).padStart(2, "0") + "/" + String(d.getMonth() + 1).padStart(2, "0") + " às " + h;
  }
  function plural(n, um, varios) { return n + " " + (n === 1 ? um : varios); }
  function motivoDaMesa(p, estado) {
    const s = p[HubSite.t("t2346")];
    if (!s) return motivoConhecido(p, estado);
    const calada = "sem notícia " + (DA_MAQUINA[s.maquina] || "da máquina") + (s.desde ? " desde " + dataHora(s.desde) : "");
    return estado === "ausente" || estado === "ocioso" ? calada : motivoConhecido(p, estado) + " — " + calada;
  }
  function motivoConhecido(p, estado) {
    const u = p.ultima || null;
    const quando = u ? quandoCurto(u.fim || u.inicio) : null;
    if (estado === "desligado") return HubSite.t("t2367");
    if (estado === "trabalhando") return "rodando desde " + (horaCurta(p[HubSite.t("t2282")]) || "hora desconhecida");
    if (estado === "parado") return HubSite.t("t18") + (quando ? " " + quando : "");
    if (p.atrasado) return HubSite.t("t2368") + (quando ? " — última " + quando : "");
    if (estado === "erro") {
      const marcas = u && u[HubSite.t("t2344")] ? " — " + plural(u[HubSite.t("t2344")], "erro", "erros") : "";
      return (p.situacao === "interrompido" ? HubSite.t("t17") : "falhou") + (quando ? " " + quando : "") + marcas;
    }
    if (estado === "atencao") {
      const marcas = u && u[HubSite.t("t2345")] ? " — " + plural(u[HubSite.t("t2345")], "alerta", "alertas") : "";
      return "com aviso" + (quando ? " " + quando : "") + marcas;
    }
    if (estado === "ausente") return p.proxima ? HubSite.t("t2369") + (quandoCurto(p.proxima) || "").replace(/^em /, "") : HubSite.t("t2370");
    return "em dia" + (quando ? " — última " + quando : "");
  }
  function mesaDoAgenteIm(a) {
    if (!a || typeof a !== "object") return null;
    const tarefas = a.tarefas && typeof a.tarefas === "object" ? a.tarefas : {};
    const coletas = [tarefas.AgenteIM_Manha, tarefas.AgenteIM_Tarde].filter(Boolean);
    const proxima = coletas.filter((x) => x.estado !== "Disabled").map((x) => x.proxima).filter(Boolean).sort()[0] || null;
    const p = { id: MESA_DO_IM, rotulo: "Agente IM", etapa: "coleta", [HubSite.t("t2342")]: HubSite.t("t1723"), alimenta: [POSTO_DO_IM],
                faz: HubSite.t("t2371"),
                [HubSite.t("t1858")]: HubSite.t("t1712"), agendamento: HubSite.t("t2372"),
                proxima, ultimas: [], atrasado: a[HubSite.t("t1633")] === true };
    let estado, motivo;
    const alertas = Array.isArray(a.alertas) ? a.alertas.filter((x) => x && x.codigo) : [];
    const desativadas = Object.values(tarefas).filter((x) => x && x.estado === "Disabled").length;
    if (a.estado === HubSite.t("t204")) { estado = "ausente"; motivo = HubSite.t("t2373"); }
    else if (a.estado !== "ok") { estado = "atencao"; motivo = HubSite.t("t2374") + (a.motivo ? ": " + a.motivo : ""); }
    else if (a.coletando) { estado = "trabalhando"; motivo = "coletando desde " + (horaCurta(a[HubSite.t("t2328")]) || "hora desconhecida"); }
    else if (Object.keys(tarefas).length && desativadas === Object.keys(tarefas).length) {
      estado = "desligado"; motivo = HubSite.t("t2375");
    } else if (alertas.length) {
      const al = alertas[0];
      estado = al.nivel === "erro" ? "erro" : "atencao";
      motivo = (MOTIVO_DO_ALERTA_IM[al.codigo] || al.codigo) + (alertas.length > 1 ? " — +" + plural(alertas.length - 1, "aviso", "avisos") : "");
    } else {
      estado = "ocioso";
      const quando = quandoCurto(coletas.map((x) => x.ultima).filter(Boolean).sort().pop());
      motivo = "em dia" + (quando ? " — coleta " + quando : "");
    }
    return { p, estado, motivo };
  }
  function mesaDaColetaNegociacao(c) {
    if (!c || typeof c !== "object") return null;
    const quando = quandoCurto(c.em);
    const p = { id: MESA_DA_COLETA_NEG, rotulo: HubSite.t("t254"), etapa: "coleta", [HubSite.t("t2342")]: "notebook",
                alimenta: [MESA_DA_NEGOCIACAO], faz: HubSite.t("t2376"),
                [HubSite.t("t1858")]: HubSite.t("t2377"), agendamento: HubSite.t("t1730"), proxima: null, ultimas: [],
                atrasado: c.estado === "atrasada" };
    const falhas = Array.isArray(c.falhas) ? c.falhas.filter(Boolean) : [];
    let estado, motivo;
    if (c.estado === "ok") { estado = "ocioso"; motivo = "em dia" + (quando ? " — coleta " + quando : ""); }
    else if (c.estado === "atrasada") { estado = "atencao"; motivo = HubSite.t("t2368") + (quando ? " — última " + quando : ""); }
    else if (c.estado === "falhou") {
      estado = "erro";
      motivo = (falhas.length ? plural(falhas.length, "conector falhou", "conectores falharam") + ": " + falhas.join(", ")
        : "conector falhou") + (quando ? " " + quando : "");
    } else if (c.estado === HubSite.t("t1670")) { estado = "ausente"; motivo = HubSite.t("t2378"); }
    else if (c.estado === "invisivel") { estado = "atencao"; motivo = HubSite.t("t2379"); }
    else { estado = "atencao"; motivo = HubSite.t("t2374") + (c.motivo ? ": " + c.motivo : ""); }
    return { p, estado, motivo };
  }
  function mesaDaNegociacao(n) {
    if (!n || typeof n !== "object") return null;
    const p = { id: MESA_DA_NEGOCIACAO, rotulo: HubSite.t("t1731"), etapa: "processamento", alimenta: ["hub"],
                faz: HubSite.t("t2380"),
                [HubSite.t("t1858")]: HubSite.t("t1857"), agendamento: HubSite.t("t1733"), proxima: null, ultimas: [],
                atrasado: false };
    let estado, motivo;
    if (n.estado === "rodando") { estado = "trabalhando"; motivo = "montando desde " + (horaCurta(n[HubSite.t("t2282")]) || "hora desconhecida"); }
    else if (n.estado === "ok") {
      const quando = quandoCurto(n[HubSite.t("t2283")]);
      estado = "ocioso"; motivo = "em dia" + (quando ? " — publicado " + quando : "");
    } else if (n.estado === "falhou") {
      const quando = quandoCurto(n[HubSite.t("t2284")]);
      estado = "erro"; motivo = "falhou" + (quando ? " " + quando : "");
    } else if (n.estado === "desligado") { estado = "desligado"; motivo = HubSite.t("t2381"); }
    else if (n.estado === HubSite.t("t2281")) { estado = "ausente"; motivo = HubSite.t("t2382"); }
    else { estado = "atencao"; motivo = HubSite.t("t2374") + (n.motivo ? ": " + n.motivo : (n.estado ? ": " + n.estado : "")); }
    return { p, estado, motivo };
  }
  function salaDaMesa(p, producao) {
    const fixa = SALA_IDS.includes(p[HubSite.t("t2342")]) ? p[HubSite.t("t2342")]
      : (p[HubSite.t("t2342")] === undefined && SALA_IDS.includes(p.onde) ? p.onde : null);
    return fixa || producao || "servidor";
  }
  function cenaDaSala(est) {
    const maquina = est && est.pc && est.pc.maquina;
    const producao = maquina === "servidor" || maquina === "notebook" ? maquina : null;
    const cena = { aviso: null, producao, salas: SALAS.map((s) => ({ id: s.id, rotulo: s.rotulo, acesa: s.id === producao,
                     legenda: s.rotulo })),
                   tom: null, mesas: [], corredores: [], lotes: [], comandos: [], etapas: [] };
    if (!est) {
      cena.aviso = HubSite.t("t2383");
      return cena;
    }
    cena.comandos = comandosDoEstado(est);
    const b = est && est.processos;
    const nomeMaquina = producao ? "O " + producao : "O PC";
    if (!b || b.estado === HubSite.t("t1709")) {
      cena.aviso = nomeMaquina + HubSite.t("t1710");
      return cena;
    }
    if (b.estado !== "ok") {
      cena.aviso = HubSite.t("t1711") + (b.motivo || b.estado);
      cena.tom = "erro";
      return cena;
    }
    const procs = Array.isArray(b.processos) ? b.processos.filter((p) => p && p.id) : [];
    if (!procs.length) {
      cena.aviso = HubSite.t("t2384");
      cena.tom = "sinal";
      return cena;
    }
    const etapas = (Array.isArray(b.etapas) ? b.etapas : []).map((e) => e && e.id).filter(Boolean);
    for (const p of procs) if (!etapas.includes(p.etapa)) etapas.push(p.etapa);
    const rotuloDaEtapa = {};
    for (const e of Array.isArray(b.etapas) ? b.etapas : []) if (e && e.id && e.rotulo) rotuloDaEtapa[e.id] = String(e.rotulo);
    const porEtapa = {};
    for (const p of procs) {
      const linha = porEtapa[p.etapa] || 0;
      porEtapa[p.etapa] = linha + 1;
      let estado = p[HubSite.t("t1858")] === "desativada" ? "desligado" : (ESTADO_DA_SITUACAO[p.situacao] || "ausente");
      if (p[HubSite.t("t2346")] && estado === "ocioso") estado = "ausente";
      if (p.atrasado === true && estado === "ocioso") estado = "atencao";
      const sala = salaDaMesa(p, producao);
      cena.mesas.push({ id: p.id, rotulo: p.rotulo || p.id, sala, viva: sala === producao || estado === "trabalhando",
                        etapa: p.etapa, coluna: etapas.indexOf(p.etapa), linha, estado, motivo: motivoDaMesa(p, estado),
                        atrasado: p.atrasado === true, novo: p.novo === true, ultima: p.ultima || null, p });
    }
    const extras = [mesaDoAgenteIm(est[HubSite.t("t1712")]), mesaDaColetaNegociacao(est[HubSite.t("t1728")]),
                    mesaDaNegociacao(est.negociacao)];
    for (const x of extras) {
      if (!x || procs.some((p) => p.id === x.p.id)) continue;
      if (!etapas.includes(x.p.etapa)) etapas.push(x.p.etapa);
      const linha = porEtapa[x.p.etapa] || 0;
      porEtapa[x.p.etapa] = linha + 1;
      const sala = salaDaMesa(x.p, producao);
      cena.mesas.push({ id: x.p.id, rotulo: x.p.rotulo, sala, viva: sala === producao || x.estado === "trabalhando",
                        etapa: x.p.etapa, coluna: etapas.indexOf(x.p.etapa), linha, estado: x.estado, motivo: x.motivo,
                        atrasado: x.p.atrasado, ultima: null, p: x.p });
      procs.push(x.p);
    }
    for (const m of cena.mesas) {
      const nome = (id) => (cena.mesas.find((x) => x.id === id) || {}).rotulo;
      m.alimenta = [...(m.p.alimenta || []).map(nome), ...(m.p[HubSite.t("t2343")] || [])].filter(Boolean).join(", ");
    }
    cena.salas = cena.salas.filter((s) => s.id !== HubSite.t("t1723") || s.acesa || cena.mesas.some((m) => m.sala === s.id));
    for (const s of cena.salas) {
      const daSala = cena.mesas.filter((m) => m.sala === s.id), novas = daSala.filter((m) => m.novo).length;
      s.legenda = s.rotulo + ": " + plural(daSala.length, "mesa", "mesas") + (novas ? ", " + plural(novas, "nova", "novas") : "")
        + (s.acesa && s.id !== "servidor" ? ", produzindo agora" : "");
    }
    cena.etapas = etapas.map((id) => ({ id, rotulo: rotuloDaEtapa[id] || String(id) }));
    const existe = new Set(procs.map((p) => p.id));
    for (const p of procs) {
      for (const destino of Array.isArray(p.alimenta) ? p.alimenta : []) {
        if (existe.has(destino)) cena.corredores.push({ de: p.id, para: destino });
      }
    }
    const andamento = Array.isArray(est.andamento) ? est.andamento : [];
    for (const a of andamento) {
      if (!a || a.estado !== "ok") continue;
      const mesa = MESA_DA_FASE[a.fase] || MESA_DO_LOTE;
      const fornecedor = a.fornecedor || "?";
      const pendencias = Array.isArray(a.pendencias) ? a.pendencias.length : Math.max(0, Number(a.pendencias) || 0);
      cena.lotes.push({ fornecedor, lote: a.lote || null, id: a.id || null, desde: a.desde || null,
                        nome: "Lote " + fornecedor + (a.lote ? " · " + a.lote : ""), fase: a.fase,
                        mesa: existe.has(mesa) ? mesa : null, pendencias });
    }
    return cena;
  }
  const MEDIDAS_PADRAO = {
    Office_Desk_2: { min: [-0.7393, 0, -0.375], max: [0.7393, 0.9509, 0.375] },
    Chair_Office_Base_A: { min: [-0.298, 0, -0.245], max: [0.298, 0.739, 0.245] },
    FileCabinet_Standard: { min: [-0.284, 0, -0.266], max: [0.284, 1.05, 0.266] },
    Printer: { min: [-0.361, 0, -0.458], max: [0.361, 0.519, 0.458] },
    WhiteBoard_Big: { min: [-1.029, 0, -0.08], max: [1.029, 1.042, 0.08] },
    CoffeeMachine: { min: [-0.236, 0, -0.333], max: [0.236, 0.635, 0.333] },
    Office_CounterA1: { min: [-0.5, 0, -0.33], max: [0.5, 0.949, 0.33] },
    Nature_Deco_Bamboo1: { min: [-0.078, 0, -0.5], max: [0.078, 2.43, 0.5] },
    Nature_Deco_2: { min: [-0.155, 0, -0.155], max: [0.155, 0.92, 0.155] },
    Nature_Deco: { min: [-0.188, 0, -0.637], max: [0.188, 0.968, 0.637] },
    Table_Circular: { min: [-0.36, 0, -0.375], max: [0.36, 0.95, 0.375] },
    Bookshelf: { min: [-0.579, 0, -0.32], max: [0.579, 2.048, 0.32] },
    Lamp_1: { min: [-0.175, 0, -0.175], max: [0.175, 1.514, 0.175] },
    Painting: { min: [-0.434, 0, -0.015], max: [0.434, 0.444, 0.015] },
    Wall_TV: { min: [-0.524, 0, -0.022], max: [0.524, 0.558, 0.022] },
    Microwave_New: { min: [-0.362, 0, -0.256], max: [0.362, 0.472, 0.256] },
    Fruit_Plate: { min: [-0.257, 0, -0.151], max: [0.257, 0.19, 0.151] },
    TrashBin: { min: [-0.182, 0, -0.156], max: [0.182, 0.629, 0.156] },
    AirConditioner_A: { min: [-0.698, 0, -0.181], max: [0.698, 0.263, 0.181] },
    Stool_B: { min: [-0.238, 0, -0.251], max: [0.238, 0.724, 0.251] },
    Wall_Standard: { min: [-1, 0, -0.1], max: [1, 3, 0.1] },
  };
  const CORREDOR = 1.3, MARGEM = 1.2, FUNDO_SALAO = 1.5, LOUNGE = 4.8, MIOLO_MIN = 3.9;
  const PROPORCAO = 2, ILHAS_POR_COLUNA_MAX = 3;
  const TAPETE_MAX = 0.33;
  const NO_ALTO = new Set(["Clock", "WaterCup", "Painting", "Wall_TV", "AirConditioner_A", "Microwave_New", "Fruit_Plate",
                           "Rug_A"]);
  const NA_PAREDE = new Set(["quadro", "neon", "varal"]);
  const r3 = (v) => Math.round(v * 1000) / 1000;
  const ret3 = (r) => ({ x0: r3(r.x0), z0: r3(r.z0), x1: r3(r.x1), z1: r3(r.z1) });
  function plantaDoEscritorio(cena, medidas) {
    const med = (k) => (medidas && medidas[k]) || MEDIDAS_PADRAO[k];
    const larg = (k) => med(k).max[0] - med(k).min[0];
    const prof = (k) => med(k).max[2] - med(k).min[2];
    const mesaL = larg("Office_Desk_2"), mesaP = prof("Office_Desk_2"), cadP = prof(HubSite.t("t2385"));
    const recuo = cadP / 2 + 0.2;
    const ilhaP = 2 * (mesaP + recuo + cadP / 2);
    const out = { largura: 0, fundo: 0, salas: [], etapas: [], pecas: [], lugares: new Map(), corredores: [], obstaculos: [],
                  bloqueios: [], enfeites: [], copa: null, doca: null, destinos: { copa: [], fliperama: [], sofa: [], pingue: [] } };
    const peca = (modelo, x, z, rot, sala) => out.pecas.push({ modelo, x: r3(x), z: r3(z), rot, sala });
    const obstaculo = (x0, z0, x1, z1) => out.obstaculos.push({ x0: r3(x0), z0: r3(z0), x1: r3(x1), z1: r3(z1) });
    const lugar = (id, x, z, rot) => {
      out.lugares.set(id, { x: r3(x), z: r3(z), rot, cadeira: { x: r3(x), z: r3(z + (rot ? -1 : 1) * (mesaP / 2 + recuo)) } });
      obstaculo(x - mesaL / 2, z - mesaP / 2, x + mesaL / 2, z + mesaP / 2);
    };
    const corredor = (x0, z0, x1, z1) => out.corredores.push({ x0: r3(x0), z0: r3(z0), x1: r3(x1), z1: r3(z1) });
    const cadeira = (l) => ({ x0: l.cadeira.x - 0.3, z0: l.cadeira.z - 0.3, x1: l.cadeira.x + 0.3, z1: l.cadeira.z + 0.3 });
    const pegadaDoEnfeite = (e) => ({ x0: e.x - e.w / 2, z0: e.z - e.d / 2, x1: e.x + e.w / 2, z1: e.z + e.d / 2 });
    const cruzaRet = (a, r) => a.x0 < r.x1 - 1e-6 && a.x1 > r.x0 + 1e-6 && a.z0 < r.z1 - 1e-6 && a.z1 > r.z0 + 1e-6;
    const pegadaDaPeca = (pc) => {
      const m = !pc.modelo.startsWith("Wall_") && !NO_ALTO.has(pc.modelo) && med(pc.modelo);
      if (!m) return null;
      const quarto = Math.round(pc.rot / (Math.PI / 2)) % 2 !== 0;
      const hx = (quarto ? m.max[2] - m.min[2] : m.max[0] - m.min[0]) / 2, hz = (quarto ? m.max[0] - m.min[0] : m.max[2] - m.min[2]) / 2;
      return { x0: pc.x - hx, z0: pc.z - hz, x1: pc.x + hx, z1: pc.z + hz };
    };
    const enfeite = (tipo, x, z, w, d, h, rot, sala, lim) => {
      const a = { x0: x - w / 2, z0: z - d / 2, x1: x + w / 2, z1: z + d / 2 };
      if (a.x0 < lim.x0 - 1e-6 || a.x1 > lim.x1 + 1e-6 || a.z0 < lim.z0 - 1e-6 || a.z1 > lim.z1 + 1e-6) return false;
      const ocupado = [...out.corredores, ...out.obstaculos, ...out.pecas.map(pegadaDaPeca).filter(Boolean),
        ...[...out.lugares.values()].map(cadeira), ...out.enfeites.map(pegadaDoEnfeite)];
      if (ocupado.some((r) => cruzaRet(a, r))) return false;
      out.enfeites.push({ tipo, sala, x: r3(x), z: r3(z), w: r3(w), d: r3(d), h, rot });
      return true;
    };
    const destino = (tipo, x, z, rumo, extra) => out.destinos[tipo].push(Object.assign({ x: r3(x), z: r3(z), rumo }, extra || {}));
    const colunasDe = (sid) => {
      const mesas = cena.mesas.filter((m) => m.sala === sid);
      return [...new Set(mesas.map((m) => m.coluna))].sort((a, b) => a - b)
        .map((col) => mesas.filter((m) => m.coluna === col).sort((a, b) => a.linha - b.linha));
    };
    const blocosDe = (cols, R) => cols.flatMap((daEtapa) => {
      const bl = [];
      for (let i = 0; i < daEtapa.length; i += 2 * R) bl.push(daEtapa.slice(i, i + 2 * R));
      return bl;
    });
    const passoIlha = mesaL + CORREDOR, passoFila = mesaL + 0.6;
    const larguraDaAla = (s, nCols, nMesas) => (s.acesa ? MARGEM + CORREDOR / 2 + Math.max(nCols, 2) * passoIlha - 0.1 + LOUNGE
      : Math.max(5.6, 2.2 + Math.max(porFila(nMesas), 1) * passoFila));
    const porFila = (n) => (n > 4 ? Math.ceil(n / 2) : n);
    const mioloMin = cena.salas.some((s) => !s.acesa && colunasDe(s.id).flat().length > 4) ? 4.4 : MIOLO_MIN;
    const mioloDe = (ilhas) => Math.max(mioloMin, ilhas * ilhaP + (ilhas - 1) * CORREDOR);
    let ilhasPorColuna = 1, ilhasMax = 1, notaMelhor = Infinity;
    for (let R = 1; R <= ILHAS_POR_COLUNA_MAX; R++) {
      let ilhas = 1, largTotal = 0;
      for (const s of cena.salas) {
        const cols = colunasDe(s.id);
        if (s.acesa) {
          const bl = blocosDe(cols, R);
          for (const b of bl) ilhas = Math.max(ilhas, Math.ceil(b.length / 2));
          largTotal += larguraDaAla(s, bl.length, 0);
        } else largTotal += larguraDaAla(s, 0, cols.flat().length);
      }
      const fundoR = FUNDO_SALAO + CORREDOR + mioloDe(ilhas) + MARGEM;
      const nota = Math.abs(Math.log(largTotal / fundoR / PROPORCAO));
      if (nota < notaMelhor - 1e-9) { notaMelhor = nota; ilhasPorColuna = R; ilhasMax = ilhas; }
    }
    out.ilhasPorColuna = ilhasPorColuna;
    const miolo = mioloDe(ilhasMax);
    const fundo = FUNDO_SALAO + CORREDOR + miolo + MARGEM;
    out.fundo = r3(fundo);
    const z0 = -fundo / 2, z1 = fundo / 2, zIlhas = z0 + FUNDO_SALAO + CORREDOR, zFrente = z1 - MARGEM;
    const naParede = (k, zz18) => z0 + (zz18 == null ? 0.15 : zz18) + prof(k) / 2;
    let xa = 0;
    const alas = cena.salas.map((s) => {
      const cols = s.acesa ? blocosDe(colunasDe(s.id), ilhasPorColuna) : colunasDe(s.id), nCols = Math.max(cols.length, 2);
      const largura = larguraDaAla(s, cols.length, cols.flat().length);
      const a = { s, cols, nCols, x0: xa, x1: xa + largura };
      xa += largura;
      return a;
    });
    const largura = xa;
    out.largura = r3(largura);
    corredor(0.3, zIlhas - CORREDOR, largura - 0.3, zIlhas - 0.1);
    corredor(0.3, zFrente, largura - 0.3, z1 - 0.25);
    const iAcesa = alas.findIndex((a) => a.s.acesa);
    const rotuloDe = (id) => ((cena.etapas || []).find((e) => e.id === id) || {}).rotulo || String(id);
    const tapete = (r, x0, x1) => {
      const area = (r.x1 - r.x0) * (r.z1 - r.z0), zz21 = TAPETE_MAX * (x1 - x0) * fundo;
      const k = area > zz21 ? Math.sqrt(zz21 / area) : 1, cx = (r.x0 + r.x1) / 2, cz = (r.z0 + r.z1) / 2;
      return ret3({ x0: cx - (cx - r.x0) * k, z0: cz - (cz - r.z0) * k, x1: cx + (r.x1 - cx) * k, z1: cz + (r.z1 - cz) * k });
    };
    alas.forEach(({ s, cols, nCols, x0, x1 }, ia) => {
      const lim = { x0, z0, x1, z1 };
      let tapeteDaSala = null;
      if (s.acesa) {
        const xIlhas = x0 + MARGEM + CORREDOR / 2, xL0 = xIlhas + nCols * passoIlha - 0.1;
        cols.forEach((daEtapa, ci) => {
          const id = daEtapa[0] && daEtapa[0].etapa, xa0 = xIlhas + ci * passoIlha, xa1 = xa0 + mesaL;
          const ult = out.etapas[out.etapas.length - 1];
          if (ult && ult.sala === s.id && ult.id === id) ult.x1 = r3(xa1);
          else out.etapas.push({ id, rotulo: rotuloDe(id), sala: s.id, x0: r3(xa0), x1: r3(xa1), z: r3(z0) });
        });
        const zUltIlha = zIlhas + ilhasMax * ilhaP + (ilhasMax - 1) * CORREDOR;
        tapeteDaSala = tapete({ x0: xIlhas - 0.35, z0: zIlhas - 0.15, x1: xIlhas + Math.max(cols.length, 1) * passoIlha - CORREDOR + 0.35,
                                z1: zUltIlha + 0.15 }, x0, x1);
        cols.forEach((daEtapa, ci) => {
          const x = xIlhas + ci * passoIlha + mesaL / 2;
          daEtapa.forEach((m, k) => {
            const zc = zIlhas + Math.floor(k / 2) * (ilhaP + CORREDOR) + ilhaP / 2;
            if (k % 2 === 0) lugar(m.id, x, zc + mesaP / 2, 0);
            else lugar(m.id, x, zc - mesaP / 2, Math.PI);
          });
        });
        for (let ci = 0; ci <= nCols; ci++) {
          const xc = xIlhas + ci * passoIlha - CORREDOR / 2;
          corredor(xc - CORREDOR / 2 + 0.1, zIlhas - CORREDOR, xc + CORREDOR / 2 - 0.1, z1 - 0.25);
        }
        const lArq = larg("FileCabinet_Standard"), lQuadro = larg("WhiteBoard_Big");
        let x = x0 + 0.35 + larg("Printer") / 2;
        peca("Printer", x, naParede("Printer"), 0, s.id);
        x += larg("Printer") / 2 + 0.3 + lArq / 2;
        for (let i = 0; i < 2; i++, x += lArq + 0.05) peca("FileCabinet_Standard", x, naParede("FileCabinet_Standard"), 0, s.id);
        const xQuadro = Math.max(x + lQuadro / 2, (x0 + xL0) / 2);
        peca("WhiteBoard_Big", xQuadro, naParede("WhiteBoard_Big"), 0, s.id);
        peca("Clock", xQuadro, naParede("WhiteBoard_Big"), 0, s.id);
        const xArq = xQuadro + lQuadro / 2 + 0.3 + lArq / 2;
        if (xArq + lArq / 2 < xL0 - 0.2) peca("FileCabinet_Standard", xArq, naParede("FileCabinet_Standard"), 0, s.id);
        const lb = larg("Office_CounterA1"), zb = naParede("Office_CounterA1", 0.2);
        const xb1 = xL0 + 0.25 + lb / 2, xb2 = xb1 + lb;
        peca("Office_CounterA1", xb1, zb, 0, s.id);
        peca("Office_CounterA1", xb2, zb, 0, s.id);
        peca("Microwave_New", xb1, zb - 0.04, 0, s.id);
        peca("Fruit_Plate", xb2 - 0.2, zb, 0, s.id);
        peca("WaterCup", xb2 + 0.28, zb, 0, s.id);
        const xCafe = xb2 + lb / 2 + 0.12 + larg("CoffeeMachine") / 2, zCafe = naParede("CoffeeMachine", 0.2);
        peca("CoffeeMachine", xCafe, zCafe, 0, s.id);
        const xFrigo = xCafe + larg("CoffeeMachine") / 2 + 0.12 + 0.3;
        enfeite("frigobar", xFrigo, z0 + 0.5, 0.6, 0.6, 0.9, 0, s.id, lim);
        enfeite("bebedouro", xFrigo + 0.55, z0 + 0.35, 0.3, 0.3, 1.1, 0, s.id, lim);
        enfeite("neon", xb2 + 0.15, z0 + 0.155, 1.1, 0.03, 0.3, 0, s.id, lim);
        peca("AirConditioner_A", xFrigo, naParede("AirConditioner_A", 0.14), 0, s.id);
        destino("copa", xCafe, zIlhas - CORREDOR + 0.3, Math.PI,
                { frente: { x: r3(xCafe), z: r3(zCafe + prof("CoffeeMachine") / 2 + 0.3) } });
        const zFaixa = zIlhas + 0.75;
        corredor(xL0 - 0.3, zFaixa, x1 - 0.3, zFaixa + 0.6);
        out.doca = { x: r3(xL0 - 0.05), z: r3(zFaixa + 0.3), sala: s.id };
        for (const xf of [x1 - 0.65, x1 - 1.4]) {
          if (enfeite("fliperama", xf, zIlhas + 0.35, 0.62, 0.6, 1.55, 0, s.id, lim)) destino("fliperama", xf, zFaixa + 0.3, Math.PI);
        }
        const xPingue = xL0 + 1.15, zPingue = zFaixa + 0.6 + 0.25 + 0.425;
        if (enfeite("pingue", xPingue, zPingue, 1.6, 0.85, 0.76, 0, s.id, lim)) {
          for (const lado of [-1, 1]) {
            const xj = xPingue + lado * (0.8 + 0.28);
            destino("pingue", xj, zFaixa + 0.3, -lado * Math.PI / 2, { frente: { x: r3(xj), z: r3(zPingue) }, lado });
          }
        }
        const lSofa = 1.8, pSofa = 0.8, xSofa = x1 - 0.65 - lSofa / 2, zSofa = zFrente - 0.05 - pSofa / 2;
        if (enfeite("sofa", xSofa, zSofa, lSofa, pSofa, 0.8, 0, s.id, lim)) {
          for (const d of [-0.42, 0.42]) {
            destino("sofa", xSofa + d, zFrente + 0.35, 0, { assento: { x: r3(xSofa + d), z: r3(zSofa + 0.08) } });
          }
          enfeite("mesinha", xSofa - lSofa / 2 - 0.3, zSofa, 0.42, 0.42, 0.45, 0, s.id, lim);
          peca("Lamp_1", x1 - 0.36, zSofa - 0.1, 0, s.id);
        }
        for (const xp of [xL0 + 0.62, xL0 + 1.22]) enfeite("pufe", xp, zSofa + 0.1, 0.45, 0.45, 0.4, 0, s.id, lim);
        peca("Nature_Deco_2", x1 - 0.35, zFaixa + 1.05, 0, s.id);
        const zA = zIlhas - 0.1, comp = Math.min(1.6, zFrente - zA - 0.2);
        if (comp >= 0.8) enfeite("estante", x0 + 0.31, zA + 0.1 + comp / 2, 0.34, comp, 1.0, Math.PI / 2, s.id, lim);
        enfeite("vaso", x0 + 0.36, zA + 0.1 + Math.max(comp, 0) + 0.35, 0.36, 0.36, 0.9, 0, s.id, lim);
        if (ia === 0) enfeite("quadro", x0 + 0.155, zIlhas - 0.7, 0.03, 0.6, 0.5, Math.PI / 2, s.id, lim);
        enfeite("varal", (x0 + xL0) / 2, z0 + 0.115, xL0 - x0 - 0.6, 0.03, 0.2, 0, s.id, lim);
      } else {
        const mesas = cols.flat();
        const zm = zIlhas + 0.1 + mesaP / 2;
        const fila = porFila(mesas.length), duas = mesas.length > fila;
        const atras = mesaP / 2 + recuo + 0.3, zm2 = zm + atras + 1.1 + mesaP / 2;
        mesas.forEach((m, k) => lugar(m.id, x0 + 1.4 + (k % fila) * passoFila + mesaL / 2, k < fila ? zm : zm2, 0));
        const zFila1 = zm + atras, zFila = duas ? zm2 + atras : zFila1;
        mesas.forEach((m, k) => {
          const xa0 = x0 + 1.4 + (k % fila) * passoFila, xa1 = xa0 + mesaL;
          const ult = out.etapas[out.etapas.length - 1];
          if (ult && ult.sala === s.id && ult.id === m.etapa) ult.x1 = Math.max(ult.x1, r3(xa1));
          else out.etapas.push({ id: m.etapa, rotulo: rotuloDe(m.etapa), sala: s.id, x0: r3(xa0), x1: r3(xa1), z: r3(z0) });
        });
        if (mesas.length) {
          tapeteDaSala = tapete({ x0: x0 + 1.2, z0: zIlhas - 0.05, x1: x0 + 1.6 + fila * passoFila - 0.6,
                                  z1: zFila }, x0, x1);
        }
        corredor(x0 + 0.5, zFila, x1 - 0.5, zFila + 1.0);
        if (duas) corredor(x0 + 0.5, zFila1, x1 - 0.5, zFila1 + 1.0);
        corredor(x0 + 0.5, zIlhas - CORREDOR, x0 + 1.2, z1 - 0.25);
        corredor(x1 - 1.2, zIlhas - CORREDOR, x1 - 0.5, z1 - 0.25);
        const xd = ia > iAcesa ? x0 + 0.22 : ia < iAcesa ? x1 - 0.22 : null;
        if (xd != null) {
          const pj = prof("Nature_Deco"), nj = Math.floor((zFrente - zIlhas - 0.15) / pj);
          const zj = zIlhas + (zFrente - zIlhas - nj * pj) / 2;
          for (let i = 0; i < nj; i++) peca("Nature_Deco", xd, zj + (i + 0.5) * pj, 0, s.id);
        }
        peca("FileCabinet_Standard", x0 + 0.62, naParede("FileCabinet_Standard"), 0, s.id);
        const xEst = x0 + 0.98 + larg("Bookshelf") / 2;
        peca("Bookshelf", xEst, naParede("Bookshelf"), 0, s.id);
        const xTv = xEst + larg("Bookshelf") / 2 + 0.45 + larg("Wall_TV") / 2;
        peca("Wall_TV", xTv, z0 + 0.14 + prof("Wall_TV") / 2, 0, s.id);
        const xPint = xTv + larg("Wall_TV") / 2 + 0.35 + larg("Painting") / 2;
        if (xPint + larg("Painting") / 2 < x1 - 0.75) peca("Painting", xPint, z0 + 0.14 + prof("Painting") / 2, 0, s.id);
        peca("TrashBin", x1 - 0.45, naParede("TrashBin"), 0, s.id);
        enfeite("vaso", x1 - 0.95, z0 + 0.4, 0.36, 0.36, 0.9, 0, s.id, lim);
        const zMeio = (zFila + 1.0 + zFrente) / 2, xMesa = x0 + 1.9 + larg("Table_Circular") / 2;
        peca("Table_Circular", xMesa, zMeio, 0, s.id);
        for (const d of [-1, 1]) peca("Stool_B", xMesa + d * 0.66, zMeio, 0, s.id);
        enfeite("aquario", x1 - 1.75, zMeio, 0.9, 0.42, 0.95, 0, s.id, lim);
      }
      out.salas.push({ id: s.id, x0: r3(x0), z0: r3(z0), x1: r3(x1), z1: r3(z1), acesa: !!s.acesa, tapete: tapeteDaSala });
    });
    if (alas.length) {
      const zb = z1 - 0.15 - prof(HubSite.t("t2386")) / 2;
      peca(HubSite.t("t2386"), 0.2, zb, 0, alas[0].s.id);
      peca(HubSite.t("t2386"), largura - 0.2, zb, 0, alas[alas.length - 1].s.id);
    }
    out.bloqueios.push(...out.obstaculos);
    for (const pc of out.pecas) { const r = pegadaDaPeca(pc); if (r) out.bloqueios.push(ret3(r)); }
    for (const e of out.enfeites) if (!NA_PAREDE.has(e.tipo)) out.bloqueios.push(ret3(pegadaDoEnfeite(e)));
    for (const l of out.lugares.values()) out.bloqueios.push(ret3(cadeira(l)));
    out.bloqueios.push(ret3({ x0: 0, z0, x1: largura, z1: z0 + 0.14 }), ret3({ x0: 0, z0, x1: 0.14, z1 }),
                       ret3({ x0: 0, z0: z1 - 0.12, x1: largura, z1 }), ret3({ x0: largura - 0.12, z0, x1: largura, z1 }));
    out.copa = out.destinos.copa[0] || null;
    const trilho = out.corredores[0];
    if (!out.doca && trilho && out.salas.length) {
      out.doca = { x: r3(trilho.x0 + 0.35), z: r3((trilho.z0 + trilho.z1) / 2), sala: out.salas[0].id };
    }
    return out;
  }
  const noRet = (p, r) => p.x >= r.x0 - 1e-9 && p.x <= r.x1 + 1e-9 && p.z >= r.z0 - 1e-9 && p.z <= r.z1 + 1e-9;
  const dentroDe = (p, r) => p.x > r.x0 + 1e-9 && p.x < r.x1 - 1e-9 && p.z > r.z0 + 1e-9 && p.z < r.z1 - 1e-9;
  const passo = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.z - b.z);
  const bloqueiosDa = (planta) => planta.bloqueios || planta.obstaculos || [];
  function cruza(a, b, bloqueios) {
    const x0 = Math.min(a.x, b.x), x1 = Math.max(a.x, b.x), z0 = Math.min(a.z, b.z), z1 = Math.max(a.z, b.z);
    return bloqueios.some((o) => !dentroDe(a, o) && !dentroDe(b, o) &&
      x0 < o.x1 - 1e-9 && x1 > o.x0 + 1e-9 && z0 < o.z1 - 1e-9 && z1 > o.z0 + 1e-9);
  }
  function entradas(cad, planta) {
    const out = [], bl = bloqueiosDa(planta);
    planta.corredores.forEach((r, i) => {
      let e = null;
      if (noRet(cad, r)) e = { x: cad.x, z: cad.z };
      else if (cad.z >= r.z0 && cad.z <= r.z1) e = { x: (r.x0 + r.x1) / 2, z: cad.z };
      else if (cad.x >= r.x0 && cad.x <= r.x1) e = { x: cad.x, z: (r.z0 + r.z1) / 2 };
      if (e && !cruza(cad, e, bl)) out.push({ i, e });
    });
    return out;
  }
  function cruzamento(a, b) {
    const x0 = Math.max(a.x0, b.x0), x1 = Math.min(a.x1, b.x1), z0 = Math.max(a.z0, b.z0), z1 = Math.min(a.z1, b.z1);
    return x1 - x0 > 1e-6 && z1 - z0 > 1e-6 ? { x: (x0 + x1) / 2, z: (z0 + z1) / 2 } : null;
  }
  function emL(p, q, bloqueios) {
    for (const k of [{ x: q.x, z: p.z }, { x: p.x, z: q.z }]) {
      if (!cruza(p, k, bloqueios) && !cruza(k, q, bloqueios)) return [k, q];
    }
    return [{ x: q.x, z: p.z }, q];
  }
  function rotaEntre(planta, de, para) {
    const a = planta.lugares.get(de), b = planta.lugares.get(para);
    return a && b ? rotaDePontos(planta, a.cadeira, b.cadeira) : [];
  }
  const AO_LADO = 0.62, FOLGA_DE_PE = 0.18;
  function pontoDeEntrega(planta, para, de) {
    const b = planta.lugares.get(para), a = de != null ? planta.lugares.get(de) : null;
    if (!b) return null;
    const bl = bloqueiosDa(planta), c = b.cadeira;
    let melhor = null;
    for (const lado of [-1, 1]) {
      const p = { x: r3(c.x + lado * AO_LADO), z: c.z };
      const f = { x0: p.x - FOLGA_DE_PE, z0: p.z - FOLGA_DE_PE, x1: p.x + FOLGA_DE_PE, z1: p.z + FOLGA_DE_PE };
      if (bl.some((o) => f.x0 < o.x1 - 1e-9 && f.x1 > o.x0 + 1e-9 && f.z0 < o.z1 - 1e-9 && f.z1 > o.z0 + 1e-9)) continue;
      const rota = a ? rotaDePontos(planta, a.cadeira, p) : [p];
      if (!rota.length) continue;
      let comp = 0;
      for (let i = 1; i < rota.length; i++) comp += passo(rota[i - 1], rota[i]);
      if (!melhor || comp < melhor.comp - 1e-9) melhor = { p, rota, comp: r3(comp) };
    }
    return melhor;
  }
  function rotaAteEntrega(planta, de, para) {
    const m = pontoDeEntrega(planta, para, de);
    return m && m.rota.length >= 2 ? m.rota : rotaEntre(planta, de, para);
  }
  function rotaAte(planta, de, ponto) {
    const a = planta.lugares.get(de);
    return a && ponto ? rotaDePontos(planta, a.cadeira, ponto) : [];
  }
  function rotaDePontos(planta, pa, pb) {
    const R = planta.corredores, n = R.length, bl = bloqueiosDa(planta);
    const saidas = entradas(pa, planta), chegadas = entradas(pb, planta);
    const dist = new Array(n).fill(Infinity), ponto = new Array(n).fill(null), prev = new Array(n).fill(-1);
    const feito = new Array(n).fill(false);
    for (const s of saidas) {
      const d = passo(pa, s.e);
      if (d < dist[s.i]) { dist[s.i] = d; ponto[s.i] = s.e; }
    }
    for (;;) {
      let i = -1;
      for (let k = 0; k < n; k++) if (!feito[k] && dist[k] < Infinity && (i < 0 || dist[k] < dist[i])) i = k;
      if (i < 0) break;
      feito[i] = true;
      for (let j = 0; j < n; j++) {
        if (feito[j]) continue;
        const c = cruzamento(R[i], R[j]);
        if (c && dist[i] + passo(ponto[i], c) < dist[j]) { dist[j] = dist[i] + passo(ponto[i], c); ponto[j] = c; prev[j] = i; }
      }
    }
    let fim = null;
    for (const c of chegadas) {
      if (dist[c.i] === Infinity) continue;
      const d = dist[c.i] + passo(ponto[c.i], c.e) + passo(c.e, pb);
      if (!fim || d < fim.d) fim = { d, i: c.i, e: c.e };
    }
    if (!fim) return [];
    const cadeia = [];
    for (let k = fim.i; k >= 0; k = prev[k]) cadeia.unshift(k);
    const pts = [{ x: pa.x, z: pa.z }, ponto[cadeia[0]]];
    for (let k = 1; k < cadeia.length; k++) pts.push(...emL(pts[pts.length - 1], ponto[cadeia[k]], bl));
    pts.push(...emL(pts[pts.length - 1], fim.e, bl), { x: pb.x, z: pb.z });
    const out = [];
    for (const p of pts) {
      const q = { x: r3(p.x), z: r3(p.z) };
      const u = out[out.length - 1], v = out[out.length - 2];
      if (u && passo(u, q) < 1e-6) continue;
      if (u && v && ((v.x === u.x && u.x === q.x) || (v.z === u.z && u.z === q.z))) out.pop();
      out.push(q);
    }
    out[0] = { x: pa.x, z: pa.z };
    out[out.length - 1] = { x: pb.x, z: pb.z };
    return out;
  }
  const MAX_FOLHAS = HubSite.t("t2464");
  function paginasDaPilha(n) {
    const k = Math.max(0, Math.floor(Number(n) || 0));
    return { folhas: Math.min(Math.max(k, 1), MAX_FOLHAS), excedente: Math.max(k - MAX_FOLHAS, 0) };
  }
  function tarefasDaViagem(viagem, cena, viagens) {
    const perna = (viagens || [viagem]).filter((v) => v.de === viagem.de && v.para === viagem.para);
    if (!perna.includes(viagem)) perna.push(viagem);
    const lotes = (cena && cena.lotes) || [];
    return perna.reduce((n, v) => n + 1 + ((v.indice != null && lotes[v.indice] && lotes[v.indice].pendencias) || 0), 0);
  }
  const ESPERA_SAIDA = HubSite.t("t2463");
  function planejarViagens(planta, cena, viagens) {
    const pernas = new Map();
    for (const v of viagens || []) {
      const k = JSON.stringify([v.de, v.para]);
      if (!pernas.has(k)) pernas.set(k, []);
      pernas.get(k).push(v);
    }
    const saidas = {};
    return [...pernas.values()].map((vs) => {
      const v = vs[0], tarefas = tarefasDaViagem(v, cena, vs);
      const espera = ((saidas[v.de] = (saidas[v.de] || 0) + 1) - 1) * ESPERA_SAIDA;
      const soTarefa = vs.every((x) => x.tipo === "tarefa");
      return Object.assign({ de: v.de, para: v.para, nome: vs.length === 1 || soTarefa ? v.nome : vs.length + " lotes", tarefas,
                             rota: rotaAteEntrega(planta, v.de, v.para), viagens: vs, espera }, paginasDaPilha(tarefas),
                           soTarefa ? { tipo: "tarefa", folhas: 1, excedente: 0 } : {});
    });
  }
  const planta = (c) => JSON.stringify([c.salas.map((s) => [s.id, s.acesa]),
    c.mesas.map((m) => [m.id, m.sala, m.coluna, m.linha]), c.corredores.map((k) => [k.de, k.para])]);
  const chaveDaMesa = (m) => JSON.stringify([m.rotulo, m.estado, m.motivo, m.atrasado, m.p || null]);
  const chaveDaExecucao = (m) => (m && m.ultima ? m.ultima.id || m.ultima.inicio || null : null);
  function execucaoNova(antes, agora) {
    if (!agora) return false;
    if (agora.estado === "trabalhando" && !(antes && antes.estado === "trabalhando")) return true;
    const k = chaveDaExecucao(agora);
    return !!k && k !== chaveDaExecucao(antes);
  }
  const identidadeDoLote = (l) => l.id || l.lote || null;
  function mesmoLote(a, lotes, anteriores) {
    const doFornecedor = lotes.filter((b) => b.fornecedor === a.fornecedor);
    if (identidadeDoLote(a)) return doFornecedor.find((b) => identidadeDoLote(b) === identidadeDoLote(a)) || null;
    const semId = doFornecedor.filter((b) => !identidadeDoLote(b));
    const peloDesde = a.desde ? semId.find((b) => b.desde === a.desde) : null;
    if (peloDesde) return peloDesde;
    const eraUnico = anteriores.filter((b) => b.fornecedor === a.fornecedor).length === 1;
    return eraUnico && doFornecedor.length === 1 && semId.length === 1 ? semId[0] : null;
  }
  const FECHOU_BEM = new Set(["ok", HubSite.t("t1792")]);
  function fechouAgora(antes, agora) {
    if (!antes || !agora || agora.estado === "trabalhando") return false;
    const u = agora.ultima, k = chaveDaExecucao(agora);
    if (!u || !k || !FECHOU_BEM.has(u.estado)) return false;
    return k !== chaveDaExecucao(antes) || antes.estado === "trabalhando" || !!(antes.ultima && antes.ultima.estado === "rodando");
  }
  function mudancas(anterior, nova) {
    const antes = new Map(((anterior && anterior.mesas) || []).map((m) => [m.id, m]));
    const agora = new Map(nova.mesas.map((m) => [m.id, m]));
    const mesas = nova.mesas.filter((m) => !antes.has(m.id) || chaveDaMesa(antes.get(m.id)) !== chaveDaMesa(m)).map((m) => m.id);
    const viagens = [];
    if (anterior) {
      const novos = nova.lotes || [], velhos = anterior.lotes || [];
      for (const a of velhos) {
        if (!a.mesa) continue;
        const b = mesmoLote(a, novos, velhos);
        if (b) {
          if (b.mesa && b.mesa !== a.mesa) {
            viagens.push({ fornecedor: a.fornecedor, nome: b.nome, de: a.mesa, para: b.mesa, indice: novos.indexOf(b) });
          }
          continue;
        }
        const para = nova.corredores.filter((k) => k.de === a.mesa).map((k) => k.para)
          .find((id) => execucaoNova(antes.get(id), agora.get(id)));
        if (para) viagens.push({ fornecedor: a.fornecedor, nome: a.nome, de: a.mesa, para, indice: null });
      }
    }
    const entregas = [];
    if (anterior) {
      for (const m of nova.mesas) {
        if (!fechouAgora(antes.get(m.id), m)) continue;
        for (const k of nova.corredores) {
          const dest = k.de === m.id && k.para !== m.id ? agora.get(k.para) : null;
          if (!dest || viagens.some((v) => v.de === k.de && v.para === k.para)) continue;
          entregas.push({ de: m.id, para: dest.id, nome: "→ " + (dest.rotulo || dest.id), indice: null, tipo: "tarefa" });
        }
      }
    }
    return { mesas, viagens, entregas, refazer: !anterior || planta(anterior) !== planta(nova) };
  }
  const ROTULO_TAREFA = { ativa: "agendada", desativada: HubSite.t("t19"),
                          [HubSite.t("t1734")]: HubSite.t("t20"), desconhecido: HubSite.t("t21"),
                          [HubSite.t("t28")]: HubSite.t("t22"), app: HubSite.t("t23"),
                          servico: HubSite.t("t24"), [HubSite.t("t1857")]: HubSite.t("t25") };
  function rotuloTarefa(p) {
    if (p[HubSite.t("t1858")] === HubSite.t("t1712")) return HubSite.t("t2387");
    if (p[HubSite.t("t1858")] === HubSite.t("t2377")) return HubSite.t("t2388");
    if (p[HubSite.t("t1858")] === HubSite.t("t28") && p.onde) return "roda no " + p.onde + HubSite.t("t29");
    return ROTULO_TAREFA[p[HubSite.t("t1858")]] || p[HubSite.t("t1858")] || HubSite.t("t2389");
  }
  const ROTULO_EXECUCAO = { rodando: "Rodando", ok: "Em dia", [HubSite.t("t1792")]: "Com aviso", falhou: "Falhou",
                            interrompido: HubSite.t("t15"), parado: HubSite.t("t16") };
  const TOM_DA_EXECUCAO = { rodando: "marca", ok: "certo", [HubSite.t("t1792")]: "sinal", falhou: "erro", interrompido: "erro",
                            parado: "" };
  const CAMPOS_NA_TELA = ["id", "inicio", "fim", "estado", "codigo", "resumo", HubSite.t("t2344"), HubSite.t("t2345")];
  function dataHora(iso) {
    const h = horaCurta(iso);
    if (!h) return null;
    const d = new Date(iso);
    return String(d.getDate()).padStart(2, "0") + "/" + String(d.getMonth() + 1).padStart(2, "0") + " às " + h;
  }
  function fichaDaMesa(m) {
    const p = (m && m.p) || {};
    const ultimas = (Array.isArray(p.ultimas) ? p.ultimas : []).filter(Boolean).slice(0, 10)
      .map((r) => Object.fromEntries(CAMPOS_NA_TELA.map((k) => [k, r[k] === undefined ? null : r[k]])));
    return { id: m.id, rotulo: m.rotulo, faz: p.faz || "", tarefa: rotuloTarefa(p), agendamento: p.agendamento || "",
             onde: rotuloDaSala(m.sala), alimenta: m.alimenta || "", proxima: dataHora(p.proxima), ultimas };
  }
  const TIPO_DA_ACAO = { forcar: "PROCESSO_FORCAR", parar: "PROCESSO_PARAR" };
  const ZZ71 = HubSite.t("t1826");
  const PRAZO_DO_COMANDO = HubSite.t("t1830") * HubSite.t("t1829");
  const SEM_COMANDO = ["hub", ...FORA_DO_REGISTRO];
  const CUMPRIDO = ["concluido", HubSite.t("t1599")];
  const NAO_CUMPRIDO = ["recusado", "erro", HubSite.t("t1600"), "retirado"];
  const ROTULO_DA_ACAO = { forcar: "Forçar agora", parar: "Parar", log: HubSite.t("t2390"), execucoes: HubSite.t("t2391"),
                           lote: "Rodar lote…", negociacao: HubSite.t("t2392") };
  const VERBO_DO_COMANDO = { PROCESSO_FORCAR: "Forçar", PROCESSO_PARAR: "Parar" };
  const FRASE_DO_CICLO = { [HubSite.t("t2395")]: HubSite.t("t2393"),
                           [HubSite.t("t2396")]: HubSite.t("t2394") };
  function comandosDoEstado(est) {
    const tipos = Object.values(TIPO_DA_ACAO);
    return (Array.isArray(est.execucoes) ? est.execucoes : []).filter((x) => x && tipos.includes(x.tipo))
      .map((x) => ({ id: x.id || null, arquivo: x.arquivo || null, tipo: x.tipo, estado: x.estado || null,
                     resumo: x.resumo || null }));
  }
  function execucaoDoComando(enviado, execucoes) {
    if (!enviado) return null;
    return (Array.isArray(execucoes) ? execucoes : []).find((x) => x &&
      ((enviado.arquivo && x.arquivo === enviado.arquivo) || (enviado.id && x.id === enviado.id))) || null;
  }
  function cicloDoComando(enviado, execucoes, agoraMs) {
    const lida = execucaoDoComando(enviado, execucoes);
    if (lida && enviado && (CUMPRIDO.includes(lida.estado) || NAO_CUMPRIDO.includes(lida.estado))) {
      enviado.final = { estado: lida.estado, resumo: lida.resumo || null };
    }
    const x = (enviado && enviado.final) || lida;
    if (x && CUMPRIDO.includes(x.estado)) return "cumprido";
    if (x && NAO_CUMPRIDO.includes(x.estado)) return "recusado";
    if (x) return HubSite.t("t2395");
    return Number(agoraMs) - Number(enviado && enviado.enviadoEm) >= PRAZO_DO_COMANDO ? HubSite.t("t2396") : HubSite.t("t2395");
  }
  function avisoDoComando(enviado, x, ciclo) {
    const verbo = VERBO_DO_COMANDO[enviado.tipo] || "Comando";
    const resumo = x && x.resumo ? String(x.resumo).replace(/^recusado:\s*/, "") : "";
    if (ciclo === "cumprido") return verbo + ": cumprido" + (resumo ? " — " + resumo : "");
    if (ciclo === "recusado") return verbo + ": " + (x && x.estado === "recusado" ? "recusado" : "não cumprido") + (resumo ? " — " + resumo : "");
    return verbo + ": " + FRASE_DO_CICLO[ciclo];
  }
  const itemDoMenu = (acao, motivo) => ({ acao, rotulo: ROTULO_DA_ACAO[acao], ativo: !motivo, motivo: motivo || null });
  function menuDoAgente(m, cena, agoraMs, enviados) {
    const execucoes = (cena && cena.comandos) || [];
    const meus = (Array.isArray(enviados) ? enviados : []).filter((e) => e && e.processo === m.id);
    const ultimo = meus.length ? meus[meus.length - 1] : null;
    const ciclo = ultimo ? cicloDoComando(ultimo, execucoes, agoraMs) : null;
    const aviso = ultimo ? avisoDoComando(ultimo, ultimo.final || execucaoDoComando(ultimo, execucoes), ciclo) : null;
    const itens = [];
    if (!SEM_COMANDO.includes(m.id) && m.p.tarefa !== null) {
      const fora = cena && cena.producao && m.sala !== cena.producao ? HubSite.t("t2397") + rotuloDaSala(m.sala) : null;
      const zz72 = fora || (ciclo === HubSite.t("t2395") ? HubSite.t("t2398") : null);
      const rodando = m.estado === "trabalhando";
      itens.push(itemDoMenu("forcar", zz72 || (rodando ? HubSite.t("t2399") : null)),
                 itemDoMenu("parar", zz72 || (rodando ? null : "nada rodando")));
    }
    if (!FORA_DO_REGISTRO.includes(m.id) && m.p[HubSite.t("t2138")] !== false) itens.push(itemDoMenu("log"));
    if (m.id === MESA_DA_COLETA_NEG || m.id === MESA_DA_NEGOCIACAO) itens.push(itemDoMenu("negociacao"));
    else itens.push(itemDoMenu("execucoes"));
    if (m.id === MESA_DO_LOTE) itens.push(itemDoMenu("lote"));
    return { titulo: nomeInteiro(m), estado: m.motivo, aviso, ciclo, itens };
  }
  function fraseDoComando(m, acao, cena) {
    if (acao === "parar" && m.id === MESA_DO_LOTE) {
      const l = ((cena && cena.lotes) || []).find((x) => x.mesa === m.id);
      return HubSite.t("t2400") + (l ? l.fornecedor + (l.lote ? " · " + l.lote : "") : "em curso") +
        HubSite.t("t2401");
    }
    if (acao === "parar" && m.id === HubSite.t("t715")) return HubSite.t("t2402");
    if (acao === "forcar" && m.id === HubSite.t("t715")) return HubSite.t("t2403");
    return null;
  }
  const PALETA = {
    claro: { [HubSite.t("t2254")]: [[268, 0.55, 0.965], [268, 0.38, 0.885]], parede: [268, 0.36, 0.8],
             acento: { servidor: [268, 0.42, 0.66], notebook: [292, 0.36, 0.76], [HubSite.t("t1723")]: [244, 0.46, 0.76] }, camisa: [0.62, 0.6] },
    escuro: { [HubSite.t("t2254")]: [[266, 0.13, 0.36], [266, 0.14, 0.29]], parede: [266, 0.17, 0.44],
              acento: { servidor: [270, 0.24, 0.5], notebook: [292, 0.17, 0.45], [HubSite.t("t1723")]: [244, 0.2, 0.48] }, camisa: [0.45, 0.5] },
  };
  function matizDoId(id) {
    let h = 0;
    for (const ch of String(id)) h = (h * 31 + ch.codePointAt(0)) >>> 0;
    return Math.round((h % 1009) * 137.508) % 360;
  }
  function paletaDaSala(tema) {
    const p = PALETA[tema === "escuro" ? "escuro" : "claro"];
    return { [HubSite.t("t2254")]: p[HubSite.t("t2254")].map((x) => x.slice()), parede: p.parede.slice(),
             acento: Object.fromEntries(Object.entries(p.acento).map(([k, v]) => [k, v.slice()])),
             camisa: (id) => [matizDoId(id), p.camisa[0], p.camisa[1]] };
  }
  const EMOTICON_DO_ESTADO = { ocioso: "Zzz", atencao: "…", erro: "!" };
  const EMOTICON_DO_CICLO = { [HubSite.t("t2395")]: "⏱", cumprido: "!", recusado: "?", [HubSite.t("t2396")]: "?", [HubSite.t("t2457")]: "❤" };
  function emoticonDoEstado(estado, ciclo) {
    return EMOTICON_DO_CICLO[ciclo] || EMOTICON_DO_ESTADO[estado] || null;
  }
  function motivoDoQuadro(g) {
    if (!g) return null;
    if (g.giro || (g.viagens && g.viagens.length)) return "cheio";
    const asp = g.aspirador && g.aspirador.volta;
    if (asp && (asp.desde == null || g.agora < asp.desde + asp.dura)) return "cheio";
    let digita = false;
    for (const m of g.mesas ? g.mesas.values() : []) {
      const e = m.emo, a = m.acao, ge = m.gesto;
      if (e && (e.desde == null || g.agora < e.animaAte)) return "cheio";
      if (a && (a.desde == null || g.agora < a.desde + a.dura)) return "cheio";
      if (ge && (ge.desde == null || g.agora < ge.desde + ge.dura)) return "cheio";
      if (m.viva && m.estado === "trabalhando" && m.agente && m.agente.corpo && m.agente.corpo.visible) digita = true;
    }
    return digita ? "digita" : null;
  }
  const precisaDeQuadro = (g) => !!motivoDoQuadro(g);
  const TOKENS = ["fundo", "superficie", "superficie-2", "texto", "suave", "linha", "marca", "marca-fundo", "certo",
                  "sinal", "sinal-fundo", "erro", "azul", "azul-fundo", "neutro-fundo", "logo-fundo"];
  const TOM_DO_ESTADO = { trabalhando: "marca", ocioso: "certo", atencao: "sinal", erro: "erro", ausente: "suave",
                          desligado: "suave", parado: "suave" };
  const PAREDE = 1.25, PAREDE_BAIXA = 0.6;
  const LADRILHO = 0.8;
  const CABECA_R = 0.22, CORPO_R = 0.18, CORPO_L = 0.3;
  const MEIO_CORPO = CORPO_R + CORPO_L / 2, PESCOCO = MEIO_CORPO + CABECA_R - 0.06;
  const ASSENTO = 0.45, LUGAR_DO_AGENTE = 0.66, QUADRIL_A_PE = 0.24;
  const TOPO_DA_CABECA = ASSENTO + MEIO_CORPO + PESCOCO + CABECA_R;
  const ALTO_DO_EMOTICON = TOPO_DA_CABECA + 0.3, ALTO_DA_ETIQUETA = TOPO_DA_CABECA + 0.62;
  const TRONCO_A_PE = QUADRIL_A_PE + MEIO_CORPO - 0.04;
  const ALTO_DA_ETIQUETA_A_PE = TRONCO_A_PE + PESCOCO + CABECA_R + 0.35;
  const ALTO_DO_EMOTICON_A_PE = TRONCO_A_PE + PESCOCO + CABECA_R + 0.3;
  const ALTO_DA_SOMBRA = 0.02;
  const TAM_EMOTICON = 0.42, POP_DO_EMOTICON = 400, DURA_O_CORACAO = 3000, DURA_O_CUMPRIDO = 5000;
  const DURA_DA_ACAO = { corre: 2400, espreguica: 2100, levanta: 1000 }, LEVANTAR = 300;
  const MOMENTO_MIN = 15000, MOMENTO_MAX = 35000, DESTINO_MAX = 20;
  const NO_ALVO = { cafe: 1800, fliperama: 4200, sofa: 5000, pingue: 9000 };
  const ZZ73 = { cafe: "copa", fliperama: "fliperama", sofa: "sofa", pingue: "pingue" };
  const FRACAO_DO_SORTEIO = 0.5;
  const REPETEM = new Set(["fliperama", "pingue"]);
  const DURA_DO_GESTO = { gira: 1600, olha: 2400 };
  const MOMENTOS = ["cafe", "cafe", "fliperama", "pingue", "sofa", "gira", "olha", "olha", "espreguica"];
  const RITMO_DO_PINGUE = 0.55, PONTA_DO_PINGUE = 0.8, ALTO_DO_GOLPE = 0.14;
  function bolinhaDoPingue(t) {
    const v = t * RITMO_DO_PINGUE * 2, n = Math.floor(v), h = v - n, dir = n % 2 ? -1 : 1;
    const zDe = (k) => Math.sin(k * 2.3) * 0.2;
    let y;
    if (h < 0.7) { const q = h / 0.7; y = ALTO_DO_GOLPE * (1 - q) + 0.6 * q * (1 - q); }
    else { const q = (h - 0.7) / 0.3; y = ALTO_DO_GOLPE * q + 0.3 * q * (1 - q); }
    return { x: dir * PONTA_DO_PINGUE * (2 * h - 1), y, z: zDe(n) + (zDe(n + 1) - zDe(n)) * h, fase: (v / 2) % 1 };
  }
  const GOLPE_DO_PINGUE = [[0, 1.45], [0.12, 1.85], [0.4, 0.85], [0.8, 0.85], [0.94, 0.3], [1, 1.45]];
  const BRACO_PRONTO = 0.85;
  function bracoDoGolpe(fi) {
    for (let i = 1; i < GOLPE_DO_PINGUE.length; i++) {
      const [f0, v0] = GOLPE_DO_PINGUE[i - 1], [f1, v1] = GOLPE_DO_PINGUE[i];
      if (fi <= f1) { const q = (fi - f0) / (f1 - f0); return v0 + (v1 - v0) * q * q * (3 - 2 * q); }
    }
    return GOLPE_DO_PINGUE[0][1];
  }
  const CHANCE_DO_ASPIRADOR = 0.15, VEL_DO_ASPIRADOR = 0.7, ASPIRADOR_MAX = 15;
  const ACAO_DO_TIPO = { PROCESSO_FORCAR: "corre", PROCESSO_PARAR: "espreguica" };
  const PERCURSO_DA_CORRIDA = [[0, 0.66], [0.55, 1.35]];
  const QUADRO_DO_DIGITAR = 45;
  const TOM_DO_CICLO = { [HubSite.t("t2395")]: "marca", cumprido: "certo", recusado: "erro", [HubSite.t("t2396")]: "sinal", [HubSite.t("t2457")]: "erro" };
  const S = { host: null, opcoes: null, est: null, cena: null, palco: null, camada: null, lista: null, nota: null,
              gaveta: null, gavetaMiolo: null, g: null, falhou: false, quebrou: false, perdido: false, rodando: false, arrasto: null,
              ignorarClique: false, moveisFalharam: false, credito: null, sobre: null, timerMomento: null };
  let cargaThree = null;
  let cargaMoveis = null;
  function carregarMoveis() {
    if (!cargaMoveis) {
      cargaMoveis = typeof fetch !== "function" ? Promise.resolve(null)
        : Promise.resolve().then(() => fetch(HubSite.t("t2404")))
          .then((r) => { if (!r.ok) throw new Error(HubSite.t("t2405") + r.status); return r.json(); })
          .then((j) => {
            if (!j || !j.modelos) throw new Error(HubSite.t("t2406"));
            const r = modelosValidos(j.modelos);
            if (!Object.keys(r.validos).length) throw new Error(HubSite.t("t2407"));
            S.moveisParciais = r.descartados.length > 0;
            return r.validos;
          })
          .catch(() => { S.moveisFalharam = true; return null; });
    }
    return cargaMoveis;
  }
  function modelosValidos(modelos) {
    const validos = {}, descartados = [];
    const nums = (a) => Array.isArray(a) && a.every((x) => Number.isFinite(x));
    for (const [k, m] of Object.entries(modelos || {})) {
      const n = m && nums(m.pos) ? m.pos.length : -1;
      const ok = n > 0 && n % 3 === 0 && nums(m.nor) && m.nor.length === n && nums(m.cor) && m.cor.length === n
        && nums(m.idx) && m.idx.length > 0 && m.idx.length % 3 === 0
        && m.idx.every((i) => Number.isInteger(i) && i >= 0 && i < n / 3)
        && Number.isFinite(m.escala) && nums(m.min) && m.min.length === 3 && nums(m.max) && m.max.length === 3;
      if (ok) validos[k] = m; else descartados.push(k);
    }
    return { validos, descartados };
  }
  let gavetaAberta = null;
  let anguloCamera = 0;
  let menuAberto = null, confirmando = null, enviandoComando = false, erroDoEnvio = null;
  const comandosEnviados = [];
  let zoomCamera = 1;
  let zz74 = { x: 0, y: 0 };
  const ZOOM_MIN = 0.6, ZOOM_MAX = 3, PASSO_ZOOM = 1.25;
  const zoomPreso = (z) => (Number.isFinite(z) ? Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, z)) : 1);
  const LN_PASSO = Math.log(PASSO_ZOOM);
  function zz75(deltaY, deltaMode) {
    const px = Number(deltaY) * (deltaMode === 1 ? 33 : deltaMode === 2 ? 800 : 1);
    return Number.isFinite(px) ? Math.exp(Math.min(LN_PASSO, Math.max(-LN_PASSO, -px * 0.01))) : 1;
  }
  function centroDoQuadro(ext, foco, zoom, zz76) {
    const cx = (ext.x1 + ext.x2) / 2, cy = (ext.y1 + ext.y2) / 2;
    if (!(zoom > 1)) return { x: cx, y: cy };
    const dx = zz76 && Number.isFinite(zz76.x) ? zz76.x : 0, dy = zz76 && Number.isFinite(zz76.y) ? zz76.y : 0;
    const ax = (foco ? Number(foco.x) : cx) + dx, ay = (foco ? Number(foco.y) : cy) + dy;
    const mx = (ext.x2 - ext.x1) / 2 * (1 - 1 / zoom), my = (ext.y2 - ext.y1) / 2 * (1 - 1 / zoom);
    return { x: Math.min(cx + mx, Math.max(cx - mx, ax)), y: Math.min(cy + my, Math.max(cy - my, ay)) };
  }
  function centroNoPonto(c, p, zAntes, zDepois) {
    const k = 1 - zAntes / zDepois;
    return { x: c.x + (p.x - c.x) * k, y: c.y + (p.y - c.y) * k };
  }
  function pontoDaTela(q, u, v) {
    return { x: (q.left + q.right) / 2 + (u * 2 - 1) * (q.right - q.left) / 2 / q.zoom,
             y: (q.top + q.bottom) / 2 + (1 - v * 2) * (q.top - q.bottom) / 2 / q.zoom };
  }
  const foraDoQuadro = (x, y, larg, alt) => x < 0 || x > larg || y < 0 || y > alt;
  const QUARTO = Math.PI / 2;
  const CAM_RAIO = Math.hypot(9, 17), CAM_ALTURA = 13, CAM_BASE = Math.atan2(9, 17);
  const DURACAO_GIRO = 450;
  const VELOCIDADE = 1.4, PERNA_MIN = 1200, PERNA_MAX = 6000, FOLHA = 0.012;
  const NOME_DO_AGENTE = {};
  const NOME_MAX = 20;
  function nomeCurto(m) {
    const nome = Array.from(NOME_DO_AGENTE[m.id] || m.rotulo || m.id);
    return nome.length > NOME_MAX ? nome.slice(0, NOME_MAX - 1).join("") + "…" : nome.join("");
  }
  const nomeInteiro = (m) => (NOME_DO_AGENTE[m.id] ? NOME_DO_AGENTE[m.id] + " · " + m.rotulo : m.rotulo);
  function el(tag, classe, texto) {
    const n = document.createElement(tag);
    if (classe) n.className = classe;
    if (texto != null) n.textContent = texto;
    return n;
  }
  const preferencia = (q) => (window.matchMedia ? window.matchMedia(q) : null);
  const MQ_MOVIMENTO = preferencia(HubSite.t("t1757"));
  const MQ_ESTREITO = preferencia(HubSite.t("t2408"));
  const MQ_GROSSO = preferencia("(pointer: coarse)");
  const semMovimento = () => !!(MQ_MOVIMENTO && MQ_MOVIMENTO.matches);
  const suave = (u) => (u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2);
  function montar(host, opcoes) {
    if (S.host) return;
    S.host = host;
    S.opcoes = opcoes || {};
    host.classList.add("sl-sala");
    S.nota = el("p", HubSite.t("t2409"));
    S.nota.hidden = true;
    S.palco = el("div", "sl-palco");
    S.camada = el("div", "sl-etiquetas");
    S.camada.setAttribute("aria-hidden", "true");
    const controles = el("div", "sl-controles");
    for (const [rotulo, simbolo, lado] of [[HubSite.t("t2410"), "⟲", -1], [HubSite.t("t2411"), "⟳", 1]]) {
      const b = el("button", "sl-girar", simbolo);
      b.type = "button";
      b.setAttribute("aria-label", rotulo);
      b.title = rotulo;
      b.addEventListener("click", () => girarPara(anguloCamera + lado * QUARTO));
      controles.append(b);
    }
    for (const [classe, rotulo, simbolo, acao] of [
      [HubSite.t("t2412"), HubSite.t("t2413"), "+",
        () => aplicarZoom(zoomCamera * PASSO_ZOOM)],
      [HubSite.t("t2414"), "Afastar", "−", () => aplicarZoom(zoomCamera / PASSO_ZOOM)],
      ["sl-zoom-1", "Tamanho original", "1:1", () => aplicarZoom(1)],
      [HubSite.t("t2415"), "Tela cheia", "⛶", () => telaCheia(!S.cheia)]]) {
      const b = el("button", "sl-zoom " + classe, simbolo);
      b.type = "button";
      b.setAttribute("aria-label", rotulo.replace(/ \(.*$/, ""));
      b.title = rotulo;
      b.addEventListener("click", acao);
      if (classe === HubSite.t("t2415")) S.botaoCheia = b;
      controles.append(b);
    }
    S.menu = el("div", HubSite.t("t2416"));
    S.menu.setAttribute("role", "dialog");
    S.menu.setAttribute("aria-label", HubSite.t("t2417"));
    S.menu.hidden = true;
    S.palco.append(S.camada, S.menu, controles);
    S.gaveta = el("aside", "sl-gaveta");
    S.gaveta.setAttribute("aria-label", HubSite.t("t2418"));
    S.gaveta.tabIndex = -1;
    S.gaveta.hidden = true;
    S.gavetaMiolo = el("div", HubSite.t("t2419"));
    S.gaveta.append(S.gavetaMiolo);
    S.lista = el("ul");
    S.credito = el("p", HubSite.t("t2420"), HubSite.t("t2421"));
    S.credito.hidden = true;
    host.append(S.nota, S.palco, S.gaveta, S.lista, S.credito);
    if (document.addEventListener) document.addEventListener("fullscreenchange", () => {
      if (S.cheia && !document.fullscreenElement) telaCheia(false);
    });
    document.addEventListener("keydown", (ev) => {
      if (ev.defaultPrevented || !S.host.isConnected) return;
      if (ev.key === "Tab") { if (S.cheia) prenderFoco(ev); return; }
      if (ev.key !== "Escape") return;
      const ativo = document.activeElement, aberto = menuAberto || gavetaAberta;
      if (aberto && ativo && ativo !== document.body && !S.host.contains(ativo)) return;
      if (aberto || S.cheia) ev.preventDefault();
      if (menuAberto) fecharMenu();
      else if (gavetaAberta) fecharGaveta();
      else if (S.cheia) telaCheia(false);
    });
    aplicar();
    cargaThree = cargaThree || import(HubSite.t("t2422"));
    Promise.all([cargaThree, carregarMoveis()]).then(([T, moveis]) => iniciar3D(T, moveis)).catch((e) => semWebGL(e));
  }
  function prenderFoco(ev) {
    const alcance = [...S.palco.querySelectorAll("button"), ...(S.gaveta.hidden ? [] : S.gaveta.querySelectorAll("button"))]
      .filter((b) => !b.hidden && !b.disabled);
    if (!alcance.length) return;
    const ativo = document.activeElement, i = alcance.indexOf(ativo);
    const fora = !ativo || !S.host.contains(ativo);
    if (fora || i === (ev.shiftKey ? 0 : alcance.length - 1)) {
      ev.preventDefault();
      alcance[ev.shiftKey ? alcance.length - 1 : 0].focus();
    }
  }
  function atualizar(est) {
    S.est = est || null;
    if (S.host) aplicar();
  }
  function aplicar() {
    const cena = cenaDaSala(S.est);
    const d = mudancas(S.cena || null, cena);
    S.cena = cena;
    escreverNota();
    desenharLista(cena);
    if (gavetaAberta && (d.refazer || d.mesas.includes(gavetaAberta))) preencherGaveta();
    if (menuAberto) desenharMenu();
    if (S.g) {
      try {
        const pernas = [...d.viagens, ...d.entregas];
        if (d.refazer || !S.g.raiz) { construir(cena); desenharViagens(cena, pernas); }
        else {
          for (const id of d.mesas) {
            const mesa = S.g.mesas.get(id), m = cena.mesas.find((x) => x.id === id);
            if (mesa && m) vestirMesa(mesa, m);
          }
          desenharLotes(cena);
          desenharViagens(cena, pernas);
        }
        for (const mesa of S.g.mesas.values()) vestirEmoticon(mesa);
      } catch (e) {
        semWebGL(e);
        return;
      }
      acordar();
    }
  }
  function escreverNota() {
    const t = S.cena && S.cena.aviso ? S.cena.aviso
      : (S.quebrou ? HubSite.t("t2423")
        : S.falhou ? HubSite.t("t2424")
        : S.perdido ? HubSite.t("t2425")
        : S.moveisFalharam && S.g ? HubSite.t("t2426")
        : S.moveisParciais && S.g ? HubSite.t("t2427") : "");
    const tom = S.cena && S.cena.aviso ? S.cena.tom : null;
    S.nota.className = tom ? "h-msg " + tom + " sl-nota" : HubSite.t("t2409");
    S.nota.textContent = t;
    S.nota.hidden = !t;
  }
  function semWebGL(e, quebrou) {
    S.falhou = true;
    if (quebrou) S.quebrou = true;
    S.rodando = false;
    if (S.g && S.g.renderer) {
      try { S.g.renderer.setAnimationLoop(null); S.g.renderer.dispose(); } catch (_e) {   }
      S.g.renderer.domElement.remove();
    }
    if (S.g) for (const x of [...S.g.mesas.values(), ...S.g.salas, ...S.g.lotes, ...S.g.viagens]) x.etiqueta.remove();
    S.g = null;
    if (S.cheia) telaCheia(false);
    if (menuAberto) fecharMenu();
    if (S.palco) S.palco.hidden = true;
    if (S.credito) S.credito.hidden = true;
    if (window.console && e) console.warn(HubSite.t("t2428"), e);
    if (S.host) escreverNota();
  }
  function desenharLista(cena) {
    const ul = S.lista;
    ul.className = "sl-lista";
    ul.setAttribute("aria-label", HubSite.t("t2429"));
    const ativo = document.activeElement;
    const foco = ativo && ul.contains(ativo) ? ativo : null;
    const atuais = new Map();
    for (const b of ul.querySelectorAll(HubSite.t("t2430"))) atuais.set(b.getAttribute("data-id"), b);
    const ids = new Set(cena.mesas.map((m) => m.id));
    for (const [id, b] of atuais) if (!ids.has(id)) b.parentNode.remove();
    cena.mesas.forEach((m, i) => {
      let b = atuais.get(m.id);
      if (!b) {
        b = el("button", "sl-item");
        b.type = "button";
        b.setAttribute("data-id", m.id);
        const topo = el("span", HubSite.t("t2431"));
        topo.append(el("span", "sl-ponto"), el("strong"));
        b.append(topo, el("small"));
        b.addEventListener("click", (ev) => abrirGaveta(m.id, ev.detail === 0));
        el("li").append(b);
      }
      b.setAttribute("data-estado", m.estado);
      b.setAttribute("aria-label", m.rotulo + (m.novo ? " (novo)" : "") + ": " + m.motivo);
      b.setAttribute("aria-pressed", String(gavetaAberta === m.id));
      b.querySelector("strong").textContent = m.rotulo;
      b.toggleAttribute("data-novo", !!m.novo);
      b.querySelector("small").textContent = m.motivo;
      const li = b.parentNode;
      if (ul.children[i] !== li) ul.insertBefore(li, ul.children[i] || null);
    });
    if (foco && foco.isConnected && document.activeElement !== foco) foco.focus();
  }
  function abrirGaveta(id, focar) {
    if (gavetaAberta === id) { fecharGaveta(); return; }
    gavetaAberta = id;
    recentrar();
    preencherGaveta();
    marcarAberta();
    if (focar) S.gaveta.focus();
  }
  function fecharGaveta() {
    const volta = gavetaAberta;
    const tinhaFoco = S.gaveta.contains(document.activeElement);
    gavetaAberta = null;
    recentrar();
    preencherGaveta();
    marcarAberta();
    if (tinhaFoco) {
      for (const b of S.lista.querySelectorAll(HubSite.t("t2430"))) if (b.getAttribute("data-id") === volta) b.focus();
    }
  }
  function marcarAberta() {
    S.host.classList.toggle(HubSite.t("t2432"), !!gavetaAberta);
    for (const b of S.lista.querySelectorAll(HubSite.t("t2430"))) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-id") === gavetaAberta));
    }
    if (S.g) {
      for (const [mid, m] of S.g.mesas) vestirEtiqueta(mid, m);
      ajustarQuadro();
      S.g.remedir = true;
      posicionarRealce();
      acordar();
    }
  }
  function preencherGaveta() {
    const g = S.gaveta, miolo = S.gavetaMiolo;
    g.hidden = !gavetaAberta;
    if (!gavetaAberta) { miolo.replaceChildren(); return; }
    const ativo = document.activeElement;
    const focoAcao = ativo && g.contains(ativo) && ativo.getAttribute ? ativo.getAttribute("data-acao") : null;
    const m = ((S.cena && S.cena.mesas) || []).find((x) => x.id === gavetaAberta);
    const topo = el("div", HubSite.t("t2433"));
    const fechar = el("button", "sl-fechar", "×");
    fechar.type = "button";
    fechar.setAttribute("aria-label", HubSite.t("t2434"));
    fechar.setAttribute("data-acao", "fechar");
    fechar.addEventListener("click", fecharGaveta);
    const partes = [];
    if (!m) {
      topo.append(el("h3", null, gavetaAberta), fechar);
      partes.push(topo, el("p", "h-nota", HubSite.t("t2435")));
    } else {
      const f = fichaDaMesa(m);
      topo.append(el("h3", null, f.rotulo), fechar);
      partes.push(topo);
      if (NOME_DO_AGENTE[m.id]) partes.push(el("p", "h-nota", "Agente: " + NOME_DO_AGENTE[m.id]));
      if (f.faz) partes.push(el("p", "h-nota", f.faz));
      const dl = el("dl", "sl-ficha");
      for (const [rot, val] of [["Situação", m.motivo], ["Onde", f.onde], ["Quando", f.agendamento || "—"],
                                ["Próxima", f.proxima || "—"], ["Alimenta", f.alimenta || "—"], ["Tarefa", f.tarefa]]) {
        dl.append(el("dt", null, rot), el("dd", null, val));
      }
      partes.push(dl, el("h4", null, "Últimas execuções"));
      if (!f.ultimas.length) partes.push(el("p", "h-nota", HubSite.t("t2436")));
      else {
        const ol = el("ol", "sl-execucoes");
        for (const r of f.ultimas) {
          const li = el("li", "sl-execucao");
          const cab = el("div", HubSite.t("t2437"));
          const quando = (dataHora(r.inicio) || "sem hora") + (r.fim ? " → " + horaCurta(r.fim) : "");
          const tom = TOM_DA_EXECUCAO[r.estado] || "";
          cab.append(el("strong", null, quando), el("span", "h-selo " + tom, ROTULO_EXECUCAO[r.estado] || r.estado || "—"));
          li.append(cab);
          const marcas = [];
          if (r.codigo != null) marcas.push("código " + r.codigo);
          if (r[HubSite.t("t2344")]) marcas.push(plural(r[HubSite.t("t2344")], "erro", "erros"));
          if (r[HubSite.t("t2345")]) marcas.push(plural(r[HubSite.t("t2345")], "alerta", "alertas"));
          if (marcas.length) li.append(el("small", null, marcas.join(" · ")));
          if (r.resumo) li.append(el("p", null, r.resumo));
          ol.append(li);
        }
        partes.push(ol);
      }
      partes.push(...itensDoMenu(m, menuDoAgente(m, S.cena, Date.now(), comandosEnviados), "gaveta"));
    }
    miolo.replaceChildren(...partes);
    if (focoAcao) { const n = miolo.querySelector('[data-acao="' + focoAcao + '"]'); if (n) n.focus(); }
  }
  function abrirMenu(id) {
    if (menuAberto === id) { fecharMenu(); return; }
    menuAberto = id;
    erroDoEnvio = null;
    if (confirmando && confirmando.onde === "menu") confirmando = null;
    desenharMenu();
    if (S.g) { S.g.remedir = true; acordar(); }
  }
  function fecharMenu() {
    const volta = menuAberto;
    const tinhaFoco = S.menu && S.menu.contains(document.activeElement);
    menuAberto = null;
    if (confirmando && confirmando.onde === "menu") confirmando = null;
    desenharMenu();
    if (tinhaFoco) {
      for (const b of S.lista.querySelectorAll(HubSite.t("t2430"))) if (b.getAttribute("data-id") === volta) b.focus();
    }
  }
  function desenharMenu() {
    const n = S.menu;
    if (!n) return;
    const m = menuAberto ? ((S.cena && S.cena.mesas) || []).find((x) => x.id === menuAberto) : null;
    if (!m) { menuAberto = null; n.hidden = true; n.replaceChildren(); return; }
    const ativo = document.activeElement;
    const focoAcao = ativo && n.contains(ativo) && ativo.getAttribute ? ativo.getAttribute("data-acao") : null;
    const folha = !!(MQ_GROSSO && MQ_GROSSO.matches);
    n.className = HubSite.t("t2416") + (folha ? HubSite.t("t2438") : "");
    if (folha) n.style.transform = "";
    const menu = menuDoAgente(m, S.cena, Date.now(), comandosEnviados);
    const topo = el("div", HubSite.t("t2439"));
    const fechar = el("button", "sl-fechar", "×");
    fechar.type = "button";
    fechar.setAttribute("aria-label", HubSite.t("t2440"));
    fechar.addEventListener("click", () => fecharMenu());
    topo.append(el("strong", null, menu.titulo), fechar);
    n.replaceChildren(topo, el("p", HubSite.t("t2441"), menu.estado), ...itensDoMenu(m, menu, "menu"));
    n.hidden = false;
    if (focoAcao) { const b = n.querySelector('[data-acao="' + focoAcao + '"]'); if (b) b.focus(); }
  }
  function itensDoMenu(m, menu, onde) {
    const pode = !!S.opcoes.podeComandar && typeof S.opcoes.comandar === "function";
    const partes = [];
    if (pode && menu.aviso) {
      const tom = menu.ciclo === "recusado" ? HubSite.t("t721") : menu.ciclo === HubSite.t("t2396") ? HubSite.t("t428") : "h-nota";
      partes.push(el("p", tom + HubSite.t("t2442"), menu.aviso));
    }
    if (pode && erroDoEnvio && erroDoEnvio.id === m.id) partes.push(el("p", HubSite.t("t2443"), erroDoEnvio.texto));
    const conf = confirmando && confirmando.id === m.id && confirmando.onde === onde ? confirmando : null;
    const grupo = el("div", HubSite.t("t2444"));
    for (const it of menu.itens) {
      const comando = it.acao in TIPO_DA_ACAO;
      if (comando && !pode) continue;
      if (it.acao === "lote" && typeof S.opcoes.rodarLote !== "function") continue;
      if (it.acao === "negociacao" && typeof S.opcoes.abrirAba !== "function") continue;
      if ((it.acao === "log" || it.acao === "execucoes") && typeof S.opcoes.abrirExecucoes !== "function") continue;
      if (comando && conf && conf.acao === it.acao) {
        if (it.ativo) { grupo.append(caixaDeConfirmar(m, conf)); continue; }
        confirmando = null;
      }
      const b = el("button", HubSite.t("t2445"), it.rotulo);
      b.type = "button";
      b.setAttribute("data-acao", it.acao);
      b.disabled = !it.ativo || (comando && enviandoComando);
      b.addEventListener("click", () => agir(m.id, it.acao, onde));
      const linha = el("div", HubSite.t("t2446"));
      linha.append(b);
      if (!it.ativo && it.motivo) linha.append(el("small", "h-nota", it.motivo));
      grupo.append(linha);
    }
    partes.push(grupo);
    return partes;
  }
  function caixaDeConfirmar(m, conf) {
    const caixa = el("div", HubSite.t("t2447"));
    const frase = fraseDoComando(m, conf.acao, S.cena);
    if (frase) caixa.append(el("p", HubSite.t("t428"), "Atenção: " + frase + "."));
    let campo = null;
    if (conf.acao === "parar") {
      const rot = el("label", HubSite.t("t2448"), "Motivo (opcional)");
      campo = el("input");
      campo.type = "text";
      campo.maxLength = ZZ71;
      campo.value = conf.motivo || "";
      campo.setAttribute("data-acao", "motivo");
      campo.addEventListener("input", () => { conf.motivo = campo.value; });
      campo.addEventListener("keydown", (ev) => { if (ev.key === "Enter") { ev.preventDefault(); sim.click(); } });
      rot.append(campo);
      caixa.append(rot);
    }
    const sim = el("button", HubSite.t("t770"), conf.acao === "parar" ? "Confirmar parar?" : "Confirmar forçar?");
    sim.type = "button";
    sim.setAttribute("data-acao", "confirmar");
    sim.disabled = enviandoComando;
    sim.addEventListener("click", () => {
      const motivo = campo ? String(campo.value || "").trim().slice(0, ZZ71) : "";
      confirmando = null;
      enviarComando(m.id, conf.acao, motivo || null);
    });
    const nao = el("button", "h-botao", "Cancelar");
    nao.type = "button";
    nao.setAttribute("data-acao", "cancelar");
    nao.addEventListener("click", () => { confirmando = null; redesenharComandos(conf.acao); });
    const botoes = el("div", HubSite.t("t2449"));
    botoes.append(sim, nao);
    caixa.append(botoes);
    return caixa;
  }
  function agir(id, acao, onde) {
    if (acao === "log" || acao === "execucoes" || acao === "lote" || acao === "negociacao") {
      fecharMenu();
      if (S.cheia) telaCheia(false);
      if (acao === "lote") S.opcoes.rodarLote();
      else if (acao === "negociacao") S.opcoes.abrirAba("negociacao");
      else if (acao === "log") S.opcoes.abrirExecucoes(id, { log: true });
      else S.opcoes.abrirExecucoes(id);
      return;
    }
    if (acao === "parar" || (acao === "forcar" && fraseDoComando({ id }, acao, S.cena))) {
      confirmando = { id, acao, onde, motivo: "" };
      redesenharComandos(acao === "parar" ? "motivo" : "confirmar");
      return;
    }
    enviarComando(id, acao, null);
  }
  function enviarComando(id, acao, motivo) {
    if (enviandoComando || !S.opcoes.podeComandar || typeof S.opcoes.comandar !== "function") return;
    const tipo = TIPO_DA_ACAO[acao];
    enviandoComando = true;
    erroDoEnvio = null;
    redesenharComandos();
    Promise.resolve().then(() => S.opcoes.comandar(tipo, id, motivo))
      .then((r) => {
        comandosEnviados.push({ id: (r && r.id) || null, arquivo: (r && r.arquivo) || null, tipo, processo: id,
                                enviadoEm: Date.now() });
      }, (e) => { erroDoEnvio = { id, texto: HubSite.t("t2450") + ((e && e.message) || e) }; })
      .then(() => { enviandoComando = false; redesenharComandos(); });
  }
  function redesenharComandos(focar) {
    desenharMenu();
    if (gavetaAberta) preencherGaveta();
    if (focar) {
      const n = [S.menu, S.gaveta].map((x) => x && !x.hidden && x.querySelector('[data-acao="' + focar + '"]')).find(Boolean);
      if (n) n.focus();
    }
    if (S.g) {
      try { for (const mesa of S.g.mesas.values()) vestirEmoticon(mesa); } catch (e) { semWebGL(e); return; }
      S.g.remedir = true;
      acordar();
    }
  }
  function lerCores(T) {
    const css = getComputedStyle(document.documentElement);
    const c = {};
    for (const t of TOKENS) {
      const v = css.getPropertyValue("--" + t).trim();
      c[t] = new T.Color();
      try { if (v) c[t].setStyle(v); } catch (_e) {   }
    }
    const lum = (x) => 0.2126 * x.r + 0.7152 * x.g + 0.0722 * x.b;
    c.escuroTema = lum(c.fundo) < 0.1;
    c.grafite = (lum(c.texto) < lum(c.fundo) ? c.texto : c.fundo).clone();
    c.luz = c["logo-fundo"].clone().lerp(c.sinal, 0.14);
    c.pele = c["logo-fundo"].clone().lerp(c.sinal, 0.32);
    c.parede = c.escuroTema ? c.superficie.clone().lerp(c.suave, 0.28) : c.superficie.clone();
    c[HubSite.t("t2254")] = c["superficie-2"].clone().lerp(c.escuroTema ? c.suave : c["neutro-fundo"], c.escuroTema ? 0.14 : 0.4);
    c.madeira = c.escuroTema ? c.sinal.clone().lerp(c.fundo, 0.72) : c["sinal-fundo"].clone().lerp(c.sinal, 0.18);
    return c;
  }
  function material(chave, apagada, montarMat) {
    const g = S.g, k = chave + (apagada ? ":apagada" : "");
    if (!g.mats.has(k)) {
      const m = montarMat();
      if (apagada) m.color.multiplyScalar(0.86);
      g.mats.set(k, m);
    }
    return g.mats.get(k);
  }
  const chapado = (cor, extra) => () => new S.g.T.MeshToonMaterial(Object.assign({ color: cor.clone(),
    gradientMap: S.g.gradiente }, extra || {}));
  const corDaPaleta = (hsl) => new S.g.T.Color().setHSL(hsl[0] / 360, hsl[1], hsl[2], S.g.T.SRGBColorSpace);
  const paletaDoTema = () => paletaDaSala(S.g.cores.escuroTema ? "escuro" : "claro");
  function trocarTema() {
    if (!S.g) return;
    try {
      for (const m of S.g.mats.values()) { if (m.map) m.map.dispose(); m.dispose(); }
      S.g.mats.clear();
      S.g.cores = lerCores(S.g.T);
      construir(S.cena);
    } catch (e) {
      semWebGL(e);
      return;
    }
    acordar();
  }
  function perderContexto() {
    S.perdido = true;
    pausar();
    if (S.cheia) telaCheia(false);
    if (S.palco) S.palco.hidden = true;
    if (S.credito) S.credito.hidden = true;
    escreverNota();
  }
  function reconstruir() {
    if (!S.g) return;
    S.perdido = false;
    S.palco.hidden = false;
    S.credito.hidden = !S.g.moveis;
    try {
      S.g.scene.remove(S.g.raiz);
      S.g.raiz = null;
      S.g.mats.clear();
      construir(S.cena);
    } catch (e) {
      semWebGL(e);
      return;
    }
    escreverNota();
    acordar();
  }
  function trocarMovimento() {
    if (!S.g) return;
    for (const m of S.g.mesas.values()) posar(m, 0);
    acordar();
  }
  function iniciar3D(T, moveis) {
    if (S.g || S.falhou) return;
    let renderer;
    try {
      renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
    } catch (e) {
      semWebGL(e);
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, MQ_GROSSO && MQ_GROSSO.matches ? 1 : 1.5));
    renderer.outputColorSpace = T.SRGBColorSpace;
    renderer.toneMapping = T.NeutralToneMapping;
    const canvas = renderer.domElement;
    canvas.className = "sl-canvas";
    canvas.setAttribute("aria-hidden", "true");
    canvas.addEventListener("webglcontextlost", (ev) => { ev.preventDefault(); perderContexto(); });
    canvas.addEventListener("webglcontextrestored", reconstruir);
    S.palco.prepend(canvas);
    const geo = {
      caixa: new T.BoxGeometry(1, 1, 1),
      cilindro: new T.CylinderGeometry(0.5, 0.5, 1, 20),
      corpo: new T.CapsuleGeometry(CORPO_R, CORPO_L, 4, 12),
      braco: new T.CapsuleGeometry(0.06, 0.14, 3, 8),
      perna: new T.CapsuleGeometry(0.07, 0.1, 3, 8),
      cabeca: new T.SphereGeometry(CABECA_R, 18, 12),
      olho: new T.SphereGeometry(0.035, 8, 6),
      sombra: new T.CircleGeometry(1, 20),
      realce: new T.RingGeometry(1.08, 1.14, 64),
      folha: new T.IcosahedronGeometry(0.34, 1),
    };
    const gradiente = new T.DataTexture(new Uint8Array([90, 170, 255]), 3, 1, T.RedFormat);
    gradiente.minFilter = T.NearestFilter;
    gradiente.magFilter = T.NearestFilter;
    gradiente.generateMipmaps = false;
    gradiente.needsUpdate = true;
    const scene = new T.Scene();
    const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 200);
    camera.zoom = zoomCamera;
    const hemi = new T.HemisphereLight();
    const sol = new T.DirectionalLight();
    scene.add(hemi, sol, sol.target);
    S.g = { T, renderer, scene, camera, hemi, sol, geo, gradiente, mats: new Map(), cores: lerCores(T), raiz: null,
            moveis: moveis || null, geoModelos: new Map(), planta: null,
            mesas: new Map(), salas: [], lotes: [], viagens: [], grupoLotes: null, grupoViagens: null, posMesa: new Map(), prof: 0,
            realce: null, rc: new T.Raycaster(), v: new T.Vector3(), pontos: [], ext: null, largura: 0, altura: 0,
            centro: new T.Vector3(), anguloVisto: anguloCamera, giro: null };
    S.palco.hidden = false;
    S.credito.hidden = !moveis;
    const mq = window.matchMedia && window.matchMedia(HubSite.t("t2451"));
    if (mq && mq.addEventListener) mq.addEventListener("change", trocarTema);
    new MutationObserver(trocarTema).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    ligarPonteiro(canvas);
    const redimensionar = () => { if (S.g) S.g.remedir = true; medir(); acordar(); };
    if (window.ResizeObserver) new ResizeObserver(redimensionar).observe(S.palco);
    window.addEventListener("resize", redimensionar);
    if (MQ_ESTREITO && MQ_ESTREITO.addEventListener) MQ_ESTREITO.addEventListener("change", redimensionar);
    if (MQ_MOVIMENTO && MQ_MOVIMENTO.addEventListener) MQ_MOVIMENTO.addEventListener("change", trocarMovimento);
    document.addEventListener("visibilitychange", () => (document.hidden ? pausar() : acordar()));
    window.addEventListener("pagehide", (ev) => {
      pausar();
      if (!ev.persisted && S.g) { S.g.renderer.dispose(); S.g = null; }
    });
    try {
      construir(S.cena);
    } catch (e) {
      semWebGL(e);
      return;
    }
    escreverNota();
    acordar();
    agendarMomento();
  }
  function ligarPonteiro(canvas) {
    canvas.addEventListener("wheel", (ev) => {
      if (!ev.ctrlKey && !S.cheia) return;
      ev.preventDefault();
      aplicarZoom(zoomCamera * zz75(ev.deltaY, ev.deltaMode), { canvas, x: ev.clientX, y: ev.clientY });
    }, { passive: false });
    const dedos = new Map();
    const distancia = () => { const [a, b] = [...dedos.values()]; return Math.hypot(a.x - b.x, a.y - b.y) || 1; };
    const meioDosDedos = () => { const [a, b] = [...dedos.values()]; return { canvas, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; };
    canvas.addEventListener("pointermove", (ev) => {
      if (!dedos.has(ev.pointerId)) return;
      dedos.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
      if (S.pinca && dedos.size === 2) aplicarZoom(S.pinca.z * distancia() / S.pinca.d, meioDosDedos());
    });
    const largarDedo = (ev) => { dedos.delete(ev.pointerId); if (dedos.size < 2) S.pinca = null; };
    canvas.addEventListener("pointerup", largarDedo);
    canvas.addEventListener("pointercancel", largarDedo);
    canvas.addEventListener("pointerdown", (ev) => {
      S.ignorarClique = false;
      if (ev.pointerType === "touch") {
        dedos.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
        if (dedos.size === 2) {
          if (S.arrasto && S.g) girarPara(S.arrasto.moveu ? Math.round(S.g.anguloVisto / QUARTO) * QUARTO : anguloCamera);
          S.pinca = { d: distancia(), z: zoomCamera };
          S.arrasto = null;
          return;
        }
      }
      if (!S.g || ev.button !== 0 || S.pinca) return;
      const andar = zoomCamera > 1 && !ev.shiftKey;
      S.arrasto = { x: ev.clientX, y: ev.clientY, a: S.g.anguloVisto, moveu: false, andar,
                    d: { x: zz74.x, y: zz74.y } };
      if (!andar) S.g.giro = null;
      try { canvas.setPointerCapture(ev.pointerId); } catch (_e) {   }
    });
    canvas.addEventListener("pointermove", (ev) => {
      if (S.pinca) return;
      const a = S.arrasto;
      if (a && S.g && a.andar) {
        const dx = ev.clientX - a.x, dy = ev.clientY - a.y;
        if (Math.hypot(dx, dy) > 5) a.moveu = true;
        if (a.moveu) {
          andarPelaSala(canvas, a.d, dx, dy);
          canvas.style.cursor = "grabbing";
          return;
        }
      } else if (a && S.g) {
        const dx = ev.clientX - a.x;
        if (Math.abs(dx) > 5) a.moveu = true;
        if (a.moveu) {
          S.g.anguloVisto = a.a - dx * 0.008;
          orientar();
          acordar();
          canvas.style.cursor = "grabbing";
          return;
        }
      }
      const id = mesaNoPonto(ev);
      canvas.style.cursor = id ? "pointer" : "grab";
      passarPor(id);
    });
    canvas.addEventListener("pointerleave", () => passarPor(null));
    const soltar = (ev) => {
      const a = S.arrasto;
      S.arrasto = null;
      if (!a || !S.g) return;
      if (!a.moveu) { if (S.g.anguloVisto !== anguloCamera) girarPara(anguloCamera); return; }
      S.ignorarClique = ev.type === "pointerup";
      canvas.style.cursor = "grab";
      if (!a.andar) girarPara(Math.round(S.g.anguloVisto / QUARTO) * QUARTO);
    };
    canvas.addEventListener("pointerup", soltar);
    canvas.addEventListener("pointercancel", soltar);
    canvas.addEventListener("click", (ev) => {
      if (S.ignorarClique) { S.ignorarClique = false; return; }
      const id = mesaNoPonto(ev);
      if (id) abrirMenu(id);
      else if (menuAberto) fecharMenu();
    });
    document.addEventListener("pointerdown", (ev) => {
      if (menuAberto && !S.menu.contains(ev.target) && ev.target !== canvas) fecharMenu();
    });
  }
  function aplicarZoom(z, ponto) {
    const antes = zoomCamera;
    zoomCamera = zoomPreso(z);
    const g = S.g;
    if (!g) return;
    const p = ponto && zoomCamera > 1 ? pontoNoCanvas(ponto) : null;
    if (p) {
      const cam = g.camera, c = { x: (cam.left + cam.right) / 2, y: (cam.top + cam.bottom) / 2 };
      const novo = centroNoPonto(c, p, antes, zoomCamera);
      if (Number.isFinite(novo.x) && Number.isFinite(novo.y)) {
        zz74 = { x: zz74.x + novo.x - c.x, y: zz74.y + novo.y - c.y };
      }
    }
    ajustarQuadro();
    g.remedir = true;
    acordar();
  }
  function pontoNoCanvas(ponto) {
    const cam = S.g && S.g.camera, cv = ponto.canvas;
    if (!cam || !cv || typeof cv.getBoundingClientRect !== "function") return null;
    const r = cv.getBoundingClientRect();
    if (!(r.width > 0 && r.height > 0) || !Number.isFinite(ponto.x) || !Number.isFinite(ponto.y)) return null;
    const p = pontoDaTela(cam, (ponto.x - r.left) / r.width, (ponto.y - r.top) / r.height);
    return Number.isFinite(p.x) && Number.isFinite(p.y) ? p : null;
  }
  function andarPelaSala(canvas, d0, dx, dy) {
    const g = S.g, cam = g.camera, r = canvas.getBoundingClientRect ? canvas.getBoundingClientRect() : null;
    if (!r || !(r.width > 0 && r.height > 0)) return;
    const ex = (cam.right - cam.left) / cam.zoom / r.width, ey = (cam.top - cam.bottom) / cam.zoom / r.height;
    if (!Number.isFinite(ex) || !Number.isFinite(ey)) return;
    zz74 = { x: d0.x - dx * ex, y: d0.y + dy * ey };
    ajustarQuadro();
    g.remedir = true;
    acordar();
  }
  function recentrar() {
    zz74 = { x: 0, y: 0 };
    const g = S.g;
    if (!g || !(zoomCamera > 1)) return;
    ajustarQuadro();
    g.remedir = true;
    acordar();
  }
  function telaCheia(ligar) {
    if (!!S.cheia === ligar) return;
    S.cheia = ligar;
    const rotulo = ligar ? HubSite.t("t2452") : "Tela cheia";
    if (S.botaoCheia) { S.botaoCheia.setAttribute("aria-label", rotulo); S.botaoCheia.title = rotulo; }
    S.host.classList.toggle("sl-cheia", ligar);
    S.palco.classList.toggle("sl-expandido", ligar);
    const host = S.host;
    if (ligar) {
      if (typeof host.requestFullscreen === "function") {
        Promise.resolve().then(() => host.requestFullscreen()).catch(() => {   });
      }
    } else if (document.fullscreenElement === host && typeof document.exitFullscreen === "function") {
      Promise.resolve().then(() => document.exitFullscreen()).catch(() => {});
    }
    if (S.g && !S.perdido) { S.g.largura = 0; S.g.remedir = true; medir(); acordar(); }
  }
  function girarPara(zz6) {
    anguloCamera = zz6;
    const g = S.g;
    if (!g) return;
    if (semMovimento()) {
      g.anguloVisto = zz6;
      g.giro = null;
      enquadrar();
    } else {
      g.giro = { de: g.anguloVisto, para: zz6, t0: null };
    }
    acordar();
  }
  function vestirEtiqueta(mid, mesa) {
    mesa.etiqueta.classList.toggle("selecionada", mid === gavetaAberta);
    mesa.etiqueta.querySelector("span").textContent = mid === gavetaAberta || mid === S.sobre ? mesa.motivo || "" : mesa.curto || "";
  }
  function passarPor(id) {
    const g = S.g;
    if (!g || S.sobre === id) return;
    const antes = S.sobre;
    S.sobre = id;
    for (const mid of [antes, id]) if (mid && g.mesas.has(mid)) vestirEtiqueta(mid, g.mesas.get(mid));
    const m = id && S.cena ? S.cena.mesas.find((x) => x.id === id) : null;
    g.renderer.domElement.title = m ? nomeInteiro(m) : "";
    g.remedir = true;
    acordar();
  }
  function mesaNoPonto(ev) {
    const g = S.g;
    if (!g || !g.raiz) return null;
    const r = g.renderer.domElement.getBoundingClientRect();
    const ndc = new g.T.Vector2(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
    g.rc.setFromCamera(ndc, g.camera);
    for (const hit of g.rc.intersectObjects(g.raiz.children, true)) {
      if (!hit.object.visible) continue;
      for (let o = hit.object; o; o = o.parent) if (o.userData && o.userData.id) return o.userData.id;
    }
    return null;
  }
  function caixa(mat, w, h, d, x, y, z) {
    const m = new S.g.T.Mesh(S.g.geo.caixa, mat);
    m.scale.set(w, h, d);
    m.position.set(x, y, z);
    return m;
  }
  function construir(cena) {
    const g = S.g;
    if (!g || !cena) return;
    const T = g.T, c = g.cores;
    const emCurso = (g.viagens || []).map((v) => ({ pl: v.pl, esperando: v.esperando, ida: v.ida, u: v.u || 0,
                                                    espera: v.u ? 0 : v.espera }));
    if (g.raiz) {
      g.scene.remove(g.raiz);
      g.raiz.traverse((o) => { if (o.userData.descartar) o.geometry.dispose(); });
    }
    for (const m of g.mesas.values()) m.etiqueta.remove();
    for (const s of g.salas) s.etiqueta.remove();
    for (const l of [...g.lotes, ...g.viagens]) l.etiqueta.remove();
    g.raiz = new T.Group();
    g.mesas = new Map(); g.salas = []; g.lotes = []; g.viagens = []; g.pontos = []; g.posMesa = new Map();
    g.grupoLotes = null;
    g.plantas = []; g.relogio = null; g.vapor = null; g.aspirador = null;
    g.fliperamas = []; g.luzinhas = []; g.peixes = []; g.neon = null; g.bolinha = null; g.raquetes = new Map();
    g.grupoViagens = new T.Group();
    g.raiz.add(g.grupoViagens);
    g.remedir = true;
    g.scene.add(g.raiz);
    g.hemi.color.copy(c.superficie).lerp(c.luz, 0.5);
    g.hemi.groundColor.copy(c["neutro-fundo"]);
    g.hemi.intensity = c.escuroTema ? 2.4 : 1.9;
    g.sol.color.copy(c.luz);
    g.sol.intensity = c.escuroTema ? 1.5 : 2.2;
    const medidas = g.moveis ? Object.fromEntries(Object.entries(g.moveis).map(([k, m]) => [k, { min: m.min, max: m.max }])) : null;
    const planta = plantaDoEscritorio(cena, medidas);
    g.planta = planta;
    g.prof = planta.fundo;
    for (const s of cena.salas) {
      const r = planta.salas.find((x) => x.id === s.id);
      if (r) desenharSala(s, r.x0, r.x1 - r.x0, planta.fundo, r === planta.salas[0], r === planta.salas[planta.salas.length - 1], r.tapete);
    }
    desenharPecas(planta, cena);
    desenharEnfeites(planta, cena);
    desenharAspirador(planta, cena);
    for (const m of cena.mesas) {
      const lg = planta.lugares.get(m.id);
      if (!lg) continue;
      const p = new T.Vector3(lg.x, 0, lg.z);
      g.posMesa.set(m.id, p);
      g.pontos.push(p.clone().setY(2.5));
      const sala = cena.salas.find((s) => s.id === m.sala);
      desenharMesa(m, p, !!(sala && sala.acesa), lg.rot);
    }
    desenharLotes(cena);
    g.realce = new T.Mesh(g.geo.realce, material("realce", false, () => new T.MeshBasicMaterial({ color: c.marca.clone() })));
    g.realce.rotation.x = -Math.PI / 2;
    g.raiz.add(g.realce);
    posicionarRealce();
    if (!semMovimento()) {
      for (const x of emCurso) {
        if (!g.posMesa.get(x.pl.de) || !g.posMesa.get(x.pl.para)) continue;
        novaViagem(Object.assign({}, x.pl, { rota: rotaEntre(planta, x.pl.de, x.pl.para) }), cena, x.esperando,
                   { espera: x.espera, u: x.u, ida: x.ida });
      }
    }
    enquadrar();
  }
  function caixaDeLote() {
    const g = S.g, c = g.cores, T = g.T;
    const matLote = material("lote", false, chapado(c.sinal.clone().lerp(c["sinal-fundo"], 0.35)));
    const matFita = material("fita", false, chapado(c["sinal-fundo"]));
    const grupo = new T.Group();
    grupo.add(caixa(matLote, 0.34, 0.26, 0.28, 0, 0.13, 0), caixa(matFita, 0.08, 0.262, 0.282, 0, 0.13, 0));
    return grupo;
  }
  const sobreMesa = (p) => new S.g.T.Vector3(p.x + 0.45, TOPO_DA_MESA + 0.005, p.z);
  function desenharLotes(cena) {
    const g = S.g, T = g.T;
    if (g.grupoLotes) g.raiz.remove(g.grupoLotes);
    for (const l of g.lotes) l.etiqueta.remove();
    g.lotes = [];
    g.grupoLotes = new T.Group();
    g.raiz.add(g.grupoLotes);
    g.remedir = true;
    const naMesa = {};
    cena.lotes.forEach((l, i) => {
      const p = l.mesa && g.posMesa.get(l.mesa);
      const n = p ? (naMesa[l.mesa] = (naMesa[l.mesa] || 0) + 1) - 1 : i;
      const base = p ? sobreMesa(p) : new T.Vector3(0.9 + n * 0.5, 0.06, g.prof / 2 - 0.5);
      const grupo = caixaDeLote();
      grupo.position.set(base.x, base.y + n * 0.27 * (p ? 1 : 0), base.z);
      grupo.rotation.y = 0.2 * (n % 2 ? -1 : 1);
      g.grupoLotes.add(grupo);
      const etiqueta = el("div", HubSite.t("t2453"), l.nome);
      S.camada.append(etiqueta);
      g.lotes.push({ etiqueta, grupo, nome: l.nome, fornecedor: l.fornecedor, mesa: l.mesa,
                     [HubSite.t("t187")]: grupo.position.clone().setY(grupo.position.y + 0.5) });
    });
    for (const v of g.viagens) if (v.ida) { v.chega = []; esconderChegadas(v); }
  }
  function esconderChegadas(v) {
    for (const nome of v.esperando) {
      const l = S.g.lotes.find((x) => x.mesa === v.para && x.nome === nome && x.grupo.visible);
      if (l) { l.grupo.visible = false; l.etiqueta.hidden = true; v.chega.push(l); }
    }
  }
  function desenharViagens(cena, viagens) {
    const g = S.g;
    if (semMovimento() || !g.planta) return;
    const indo = {};
    for (const v of g.viagens) if (v.ida) indo[v.de] = (indo[v.de] || 0) + 1;
    for (const pl of planejarViagens(g.planta, cena, viagens)) {
      const esperando = pl.viagens.map((x) => x.indice != null && cena.lotes[x.indice]).filter(Boolean).map((l) => l.nome);
      novaViagem(pl, cena, esperando, { espera: pl.espera + (indo[pl.de] || 0) * ESPERA_SAIDA });
    }
  }
  function novaViagem(pl, cena, esperando, como) {
    const g = S.g, T = g.T;
    if (pl.rota.length < 2 || !g.posMesa.get(pl.para)) return;
    const pts = pl.rota.map((p) => new T.Vector3(p.x, 0, p.z));
    let comp = 0;
    for (let i = 1; i < pts.length; i++) comp += pts[i].distanceTo(pts[i - 1]);
    const andante = new T.Group();
    andante.position.copy(pts[0]);
    const boneco = desenharAndante(andante, cena.mesas.find((m) => m.id === pl.de));
    const pilha = pl.tipo === "tarefa" ? pastaDaTarefa(pl.de) : pilhaDePaginas(pl.folhas);
    pilha.position.set(0, TRONCO_A_PE + 0.04, CORPO_R + 0.14);
    andante.add(pilha);
    g.grupoViagens.add(andante);
    const etiqueta = el("div", HubSite.t("t2454"), pl.nome + (pl.excedente ? " +" + pl.excedente : ""));
    S.camada.append(etiqueta);
    g.remedir = true;
    const origem = g.mesas.get(pl.de) || null;
    if (origem) { origem.fora = (origem.fora || 0) + 1; mostrarAgente(origem, false); }
    const v = { etiqueta, [HubSite.t("t187")]: pts[0].clone().setY(ALTO_DA_ETIQUETA_A_PE), andante, boneco, pilha, pts, comp, origem,
                de: pl.de, para: pl.para,
                dur: Math.min(PERNA_MAX, Math.max(PERNA_MIN, comp / VELOCIDADE * 1000)), t0: null, ida: true,
                esperando, chega: [], pl, espera: como.espera || 0, u: como.u || 0 };
    if (como.ida === false) entregar(v); else esconderChegadas(v);
    g.viagens.push(v);
    if (origem) vestirEmoticon(origem);
  }
  const matCamisaDe = (id) => material("camisa:" + id, false, chapado(corDaPaleta(paletaDoTema().camisa(id))));
  function cabecaChibi(y, frente) {
    const g = S.g, T = g.T, c = g.cores;
    const cabeca = new T.Group();
    cabeca.position.y = y;
    cabeca.add(new T.Mesh(g.geo.cabeca, material("pele", false, chapado(c.pele))));
    const matOlho = material("olho", false, chapado(c.grafite));
    for (const ox of [-0.08, 0.08]) {
      const olho = new T.Mesh(g.geo.olho, matOlho);
      olho.position.set(ox, 0.02, frente * (CABECA_R - 0.02));
      cabeca.add(olho);
    }
    return cabeca;
  }
  function sombraChibi(z) {
    const g = S.g, T = g.T;
    const s = new T.Mesh(g.geo.sombra, material("sombra", false, () => new T.MeshBasicMaterial({
      color: g.cores.grafite.clone(), transparent: true, opacity: 0.22, depthWrite: false })));
    s.rotation.x = -Math.PI / 2;
    s.scale.set(0.3, 0.22, 1);
    s.position.set(0, ALTO_DA_SOMBRA, z || 0);
    return s;
  }
  function membroChibi(pai, geo, mat, x, y, desce) {
    const o = new S.g.T.Group();
    o.position.set(x, y, 0);
    const b = new S.g.T.Mesh(geo, mat);
    b.position.y = -desce;
    o.add(b);
    pai.add(o);
    return o;
  }
  function mostrarAgente(mesa, visivel) {
    if (!visivel && mesa.acao) fimDaAcao(mesa, false);
    const sentado = visivel && !mesa.acao;
    mesa.agente.corpo.visible = sentado;
    mesa.agente.sombra.visible = sentado;
    vestirEmoticon(mesa);
  }
  function materialDoEmoticon(texto, tom) {
    const g = S.g, T = g.T, c = g.cores;
    return material("emoticon:" + texto + ":" + tom, false, () => {
      const tela = document.createElement("canvas");
      tela.width = tela.height = 128;
      const x = tela.getContext(HubSite.t("t2455"));
      x.beginPath();
      x.arc(64, 60, 50, 0, Math.PI * 2);
      x.moveTo(52, 104); x.lineTo(64, 124); x.lineTo(76, 104);
      x.fillStyle = "#" + c.superficie.getHexString();
      x.fill();
      x.lineWidth = 6;
      x.strokeStyle = "#" + c.grafite.getHexString();
      x.stroke();
      x.fillStyle = "#" + c[tom].getHexString();
      x.font = "bold " + ([...texto].length > 1 ? 44 : 72) + HubSite.t("t2456");
      x.textAlign = "center";
      x.textBaseline = "middle";
      x.fillText(texto, 64, 62);
      const mapa = new T.CanvasTexture(tela);
      mapa.colorSpace = T.SRGBColorSpace;
      return new T.SpriteMaterial({ map: mapa, depthTest: false, transparent: true });
    });
  }
  function lugarDoEmoticon(mesa) {
    const g = S.g;
    const v = mesa.fora ? g.viagens.find((x) => x.origem === mesa) : null;
    if (v) return { pai: v.andante, x: 0, y: ALTO_DO_EMOTICON_A_PE, z: 0 };
    if (mesa.acao && mesa.dePe) return { pai: mesa.dePe.raiz, x: 0, y: ALTO_DO_EMOTICON_A_PE, z: 0 };
    return { pai: mesa.grupo, x: 0, y: ALTO_DO_EMOTICON, z: LUGAR_DO_AGENTE };
  }
  function colocarEmoticon(mesa, lugar) {
    lugar.pai.add(mesa.emoticon);
    mesa.emoticon.position.set(lugar.x, lugar.y, lugar.z);
  }
  function vestirEmoticon(mesa) {
    const g = S.g, cena = S.cena;
    if (!g || !mesa.agente) return;
    const m = cena && cena.mesas.find((x) => x.id === mesa.id);
    const meus = comandosEnviados.filter((e) => e && e.processo === mesa.id);
    const ultimo = meus.length ? meus[meus.length - 1] : null;
    const parado = semMovimento();
    let ciclo = ultimo ? cicloDoComando(ultimo, (cena && cena.comandos) || [], Date.now()) : null;
    if (ciclo === "cumprido") {
      if (ultimo.festejado || (parado && ultimo.vistoEm != null && Date.now() - ultimo.vistoEm >= DURA_O_CUMPRIDO)) ciclo = null;
      else if (ultimo.vistoEm == null) ultimo.vistoEm = Date.now();
    }
    if (ciclo === "cumprido" && !ultimo.animado) {
      ultimo.animado = true;
      if (ACAO_DO_TIPO[ultimo.tipo]) iniciarAcao(mesa, ACAO_DO_TIPO[ultimo.tipo]);
    }
    if (!ciclo && mesa.coracao) ciclo = HubSite.t("t2457");
    const texto = emoticonDoEstado(m && mesa.agente.corpo.visible ? m.estado : null, ciclo);
    const tom = TOM_DO_CICLO[ciclo] || TOM_DO_ESTADO[m && m.estado] || "suave";
    const atual = mesa.emo, lugar = lugarDoEmoticon(mesa);
    if (atual && texto && atual.texto === texto && atual.tom === tom && atual.ciclo === ciclo) {
      if (atual.pai !== lugar.pai) { colocarEmoticon(mesa, lugar); atual.pai = lugar.pai; atual.base = lugar.y; }
      return;
    }
    if (!atual && !texto) return;
    if (!texto) { mesa.emo = null; if (mesa.emoticon) mesa.emoticon.visible = false; return; }
    if (!mesa.emoticon) {
      mesa.emoticon = new g.T.Sprite(materialDoEmoticon(texto, tom));
      mesa.emoticon.userData.id = mesa.id;
    }
    mesa.emoticon.material = materialDoEmoticon(texto, tom);
    mesa.emoticon.userData.texto = texto;
    mesa.emoticon.visible = true;
    mesa.emoticon.scale.setScalar(TAM_EMOTICON);
    colocarEmoticon(mesa, lugar);
    const dura = ciclo === HubSite.t("t2457") ? DURA_O_CORACAO : (ciclo === "cumprido" ? DURA_O_CUMPRIDO : POP_DO_EMOTICON);
    mesa.emo = { texto, tom, ciclo, enviado: ultimo, dura, pai: lugar.pai, base: lugar.y,
                 desde: parado ? 0 : null, animaAte: parado ? 0 : null };
    if (parado && ciclo === HubSite.t("t2457")) mesa.coracao = false;
    acordar();
  }
  function animarEmoticon(mesa, agora, parado) {
    const e = mesa.emo, s = mesa.emoticon;
    if (!e || !s) return;
    if (e.desde == null) { e.desde = agora; e.animaAte = agora + e.dura; }
    if (parado || agora >= e.animaAte) {
      s.scale.setScalar(TAM_EMOTICON);
      s.position.y = e.base;
      if (!parado && e.dura > POP_DO_EMOTICON) {
        if (e.ciclo === HubSite.t("t2457")) mesa.coracao = false;
        if (e.ciclo === "cumprido" && e.enviado) e.enviado.festejado = true;
        vestirEmoticon(mesa);
      }
      return;
    }
    const u = (agora - e.desde) / POP_DO_EMOTICON;
    const pop = u >= 1 ? 1 : 1 + Math.sin(u * Math.PI) * 0.35 - (1 - u) * 0.6;
    s.scale.setScalar(TAM_EMOTICON * Math.max(0.2, pop));
    const v = (agora - e.desde) / 1000;
    s.position.y = e.base + (e.ciclo === HubSite.t("t2457") ? Math.min(0.3, v * 0.12)
      : e.ciclo === "cumprido" ? Math.abs(Math.sin(v * 6)) * 0.08 : 0);
  }
  function agenteDePe(mesa) {
    if (mesa.dePe) return mesa.dePe;
    const raiz = new S.g.T.Group();
    raiz.userData.papel = "de-pe";
    raiz.userData.id = mesa.id;
    const boneco = desenharAndante(raiz, { id: mesa.id });
    raiz.userData.bracos = boneco.bracos;
    raiz.visible = false;
    const xicara = cilindro(material("xicara", false, chapado(S.g.cores.luz)), 0.04, 0.08, 0, -0.22, 0.03);
    xicara.userData.papel = "xicara";
    xicara.userData.id = mesa.id;
    xicara.visible = false;
    boneco.bracos[1].add(xicara);
    const raquete = new S.g.T.Group();
    raquete.userData.papel = "raquete";
    raquete.userData.id = mesa.id;
    const face = cilindro(material("raquete", false, chapado(S.g.cores.erro)), 0.075, 0.014, 0, -0.36, 0);
    face.rotation.x = Math.PI / 2;
    raquete.add(cilindro(material("cabo-raquete", false, chapado(S.g.cores.madeira)), 0.016, 0.1, 0, -0.25, 0), face);
    raquete.visible = false;
    boneco.bracos[1].add(raquete);
    mesa.grupo.add(raiz);
    mesa.dePe = { raiz, boneco, xicara, raquete };
    return mesa.dePe;
  }
  function iniciarAcao(mesa, tipo, extra) {
    if (semMovimento() || mesa.fora || mesa.presente === false) return;
    if (mesa.acao ? mesa.acao.tipo !== "levanta" && tipo === "levanta" : !mesa.agente.corpo.visible) return;
    fimDoGesto(mesa);
    const d = agenteDePe(mesa);
    d.raiz.visible = true;
    d.raiz.userData.pose = tipo;
    mesa.agente.corpo.visible = false;
    mesa.agente.sombra.visible = false;
    mesa.acao = Object.assign({ tipo, desde: null, dura: DURA_DA_ACAO[tipo] }, extra || {});
    poseDePe(mesa, 0);
    acordar();
  }
  function fimDaAcao(mesa, sentar) {
    mesa.acao = null;
    if (mesa.dePe) {
      mesa.dePe.raiz.visible = false; mesa.dePe.raiz.userData.pose = null;
      mesa.dePe.xicara.visible = false; mesa.dePe.raquete.visible = false;
    }
    if (sentar !== false) mostrarAgente(mesa, mesa.presente !== false && !mesa.fora);
  }
  function poseDePe(mesa, u) {
    const a = mesa.acao, { raiz, boneco: b } = mesa.dePe;
    const [p0, p1] = PERCURSO_DA_CORRIDA;
    raiz.position.set(p0[0], 0, p0[1]);
    raiz.rotation.y = Math.PI;
    b.corpo.position.set(0, 0, 0);
    b.corpo.rotation.set(0, 0, 0);
    for (const o of [...b.bracos, ...b.pernas]) { o.rotation.x = 0; o.rotation.z = 0; }
    mesa.dePe.raquete.visible = false;
    const meio = u > LEVANTAR && u < a.dura - LEVANTAR;
    const t = u / 1000;
    a.naCopa = false;
    a[HubSite.t("t2465")] = false;
    if (a.pts && meio) {
      const k = u - LEVANTAR, zz77 = k >= a.anda && k < a.anda + a.pausa, volta = k >= a.anda + a.pausa;
      const f = zz77 ? 1 : volta ? 1 - Math.min(1, (k - a.anda - a.pausa) / a.anda) : k / a.anda;
      const [ponto, rumo] = pontoDaRota(a.pts, f * a.comp);
      raiz.position.set(ponto.x, 0, ponto.z);
      raiz.rotation.y = zz77 ? a[HubSite.t("t2466")] : rumo + (volta ? Math.PI : 0);
      a[HubSite.t("t2465")] = zz77;
      a.naCopa = zz77 && a.tipo === "cafe";
      mesa.dePe.xicara.visible = a.tipo === "cafe" && (volta || (zz77 && k - a.anda > a.pausa / 2));
      if (!zz77) {
        const passada = Math.sin(t * 9) * 0.6;
        b.corpo.position.y = Math.abs(Math.sin(t * 9)) * 0.06;
        b.corpo.rotation.z = Math.sin(t * 9) * 0.05;
        b.pernas[0].rotation.x = passada;
        b.pernas[1].rotation.x = -passada;
        b.bracos[0].rotation.x = -passada * 0.8;
        b.bracos[1].rotation.x = mesa.dePe.xicara.visible ? -1.15 + Math.sin(t * 9) * 0.05 : passada * 0.8;
      } else if (a.tipo === "cafe") {
        b.bracos[1].rotation.x = mesa.dePe.xicara.visible ? -1.15 : -0.9;
      } else if (a.tipo === "fliperama") {
        b.bracos[0].rotation.x = BRACO_A_FRENTE + Math.sin(t * 22) * 0.14;
        b.bracos[1].rotation.x = BRACO_A_FRENTE + Math.sin(t * 22 + 1.7) * 0.14;
        b.corpo.position.y = Math.abs(Math.sin(t * 5)) * 0.025;
        b.corpo.rotation.z = Math.sin(t * 2.5) * 0.06;
      } else if (a.tipo === "pingue") {
        const lado = (a.destino && a.destino.lado) || -1, bo = bolinhaDoPingue((S.g.agora || 0) / 1000);
        const braco = bracoDoGolpe((bo.fase - (lado < 0 ? 0 : 0.5) + 1) % 1);
        mesa.dePe.raquete.visible = true;
        b.bracos[1].rotation.x = -braco;
        b.bracos[1].rotation.z = 0.2;
        b.bracos[0].rotation.x = -(0.45 - (braco - BRACO_PRONTO) * 0.3);
        b.corpo.rotation.y = (braco - BRACO_PRONTO) * 0.25;
        b.corpo.position.x = lado * bo.z * 0.8;
        b.corpo.position.y = Math.abs(Math.sin(bo.fase * Math.PI * 4)) * 0.02;
        b.pernas[0].rotation.x = 0.15;
        b.pernas[1].rotation.x = -0.15;
      } else if (a.tipo === "sofa" && a.assento) {
        const sn = Math.max(0, Math.min(1, (k - a.anda) / 350, (a.anda + a.pausa - k) / 350));
        raiz.position.set(ponto.x + (a.assento.x - ponto.x) * sn, 0.12 * sn, ponto.z + (a.assento.z - ponto.z) * sn);
        b.pernas[0].rotation.x = b.pernas[1].rotation.x = -1.45 * sn;
        b.bracos[0].rotation.z = -0.5 * sn;
        b.bracos[1].rotation.z = 0.5 * sn;
        b.corpo.position.y = Math.sin(t * 1.6) * 0.01 * sn;
      }
    } else if (a.tipo === "corre" && meio) {
      const k = (u - LEVANTAR) / (a.dura - 2 * LEVANTAR), ida = k < 0.5, f = ida ? k * 2 : 2 - k * 2;
      raiz.position.set(p0[0] + (p1[0] - p0[0]) * f, 0, p0[1] + (p1[1] - p0[1]) * f);
      const rumo = Math.atan2((p1[0] - p0[0]) * (ida ? 1 : -1), (p1[1] - p0[1]) * (ida ? 1 : -1));
      raiz.rotation.y = Math.round(rumo / QUARTO) * QUARTO;
      const passada = Math.sin(t * 12) * 0.7;
      b.corpo.position.y = Math.abs(Math.sin(t * 12)) * 0.07;
      b.corpo.rotation.z = Math.sin(t * 12) * 0.05;
      b.pernas[0].rotation.x = passada;
      b.pernas[1].rotation.x = -passada;
      b.bracos[0].rotation.x = -passada;
      b.bracos[1].rotation.x = passada;
    } else if (a.tipo === "espreguica" && meio) {
      const sobe = Math.min(1, (u - LEVANTAR) / 250, (a.dura - LEVANTAR - u) / 250);
      b.bracos[0].rotation.x = b.bracos[1].rotation.x = Math.PI * sobe;
      b.bracos[0].rotation.z = -0.25 * sobe;
      b.bracos[1].rotation.z = 0.25 * sobe;
      b.corpo.position.y = 0.03 * sobe;
    } else if (a.tipo === "levanta" && meio) {
      b.corpo.position.y = Math.sin(Math.PI * (u - LEVANTAR) / (a.dura - 2 * LEVANTAR)) * 0.05;
    }
  }
  const trecho = (a, b) => Math.hypot(b.x - a.x, b.z - a.z);
  const BRACO_A_FRENTE = -1.2;
  function pontoDaRota(pts, d) {
    let k = 1, resto = Math.max(0, d);
    while (k < pts.length - 1 && resto > trecho(pts[k - 1], pts[k])) { resto -= trecho(pts[k - 1], pts[k]); k++; }
    const a = pts[k - 1], b = pts[k], f = Math.min(1, resto / (trecho(a, b) || 1));
    return [{ x: a.x + (b.x - a.x) * f, z: a.z + (b.z - a.z) * f },
            Math.round(Math.atan2(b.x - a.x, b.z - a.z) / QUARTO) * QUARTO];
  }
  function animarAcao(mesa, agora, parado) {
    const a = mesa.acao;
    if (!a) return;
    if (a.desde == null) a.desde = agora;
    const u = agora - a.desde;
    if (parado || u >= a.dura) { fimDaAcao(mesa); return; }
    poseDePe(mesa, u);
  }
  function agendarMomento() {
    if (S.timerMomento || (S.opcoes && S.opcoes.momentos === false)) return;
    const h = setTimeout(() => {
      S.timerMomento = null;
      if (!S.g) return;
      try { sortearMomento(); } catch (e) { semWebGL(e); return; }
      agendarMomento();
    }, MOMENTO_MIN + Math.random() * (MOMENTO_MAX - MOMENTO_MIN));
    if (h && typeof h.unref === "function") h.unref();
    S.timerMomento = h;
  }
  const podeTerMomento = (m) => m.estado === "ocioso" && m.presente !== false && !m.fora && !m.acao && !m.gesto &&
    m.agente && m.agente.corpo.visible;
  const embaralhar = (l) => {
    const o = [...l];
    for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; }
    return o;
  };
  const emCurso = () => new Set([...S.g.mesas.values()].map((m) => (m.acao && m.acao.tipo) || (m.gesto && m.gesto.tipo))
    .filter(Boolean));
  function sortearMomento() {
    const g = S.g;
    if (!g || document.hidden || !S.host.isConnected || S.perdido || semMovimento()) return false;
    let algum = Math.random() < CHANCE_DO_ASPIRADOR && iniciarAspirador();
    const livres = embaralhar([...g.mesas.values()].filter(podeTerMomento));
    const quantos = Math.max(1, Math.round(livres.length * FRACAO_DO_SORTEIO));
    let n = 0;
    for (const mesa of livres) {
      if (n >= quantos) break;
      for (const tipo of new Set(embaralhar(MOMENTOS))) {
        if (iniciarMomento(mesa, tipo)) { n++; algum = true; break; }
      }
    }
    return algum;
  }
  function iniciarMomento(mesa, tipo) {
    const g = S.g;
    if (!g || !mesa || semMovimento() || !podeTerMomento(mesa)) return false;
    if (!REPETEM.has(tipo) && emCurso().has(tipo)) return false;
    if (tipo === "pingue") return iniciarPingue(mesa);
    if (DURA_DO_GESTO[tipo]) {
      mesa.gesto = { tipo, desde: null, dura: DURA_DO_GESTO[tipo] };
      acordar();
      return true;
    }
    let extra = null;
    if (NO_ALVO[tipo]) {
      extra = caminhoAte(mesa, tipo);
      if (!extra) return false;
    }
    iniciarAcao(mesa, tipo, extra);
    if (!mesa.acao) return false;
    vestirEmoticon(mesa);
    return true;
  }
  function iniciarPingue(mesa) {
    const g = S.g, a = caminhoAte(mesa, "pingue");
    if (!a) return false;
    const pl = g.planta, eu = pl.lugares.get(mesa.id);
    const perto = (m) => { const l = pl.lugares.get(m.id); return l ? Math.hypot(l.x - eu.x, l.z - eu.z) : Infinity; };
    const outros = [...g.mesas.values()].filter((m) => m !== mesa && podeTerMomento(m)).sort((x, y) => perto(x) - perto(y));
    for (const par of outros) {
      const b = caminhoAte(par, "pingue", a.destino);
      if (!b) continue;
      const anda = Math.max(a.anda, b.anda);
      for (const [m, x] of [[mesa, a], [par, b]]) {
        x.pausa = NO_ALVO.pingue + anda - x.anda;
        x.dura = 2 * LEVANTAR + 2 * x.anda + x.pausa;
        iniciarAcao(m, "pingue", x);
        vestirEmoticon(m);
      }
      if (mesa.acao && par.acao) return true;
      for (const m of [mesa, par]) if (m.acao) fimDaAcao(m);
      return false;
    }
    return false;
  }
  function caminhoAte(mesa, tipo, exceto) {
    const g = S.g, pl = g.planta, lg = pl && pl.lugares.get(mesa.id), lista = pl && pl.destinos && pl.destinos[ZZ73[tipo]];
    if (!lg || !lista) return null;
    const ocupados = new Set([...g.mesas.values()].map((m) => m.acao && m.acao.destino).filter(Boolean));
    if (exceto) ocupados.add(exceto);
    let melhor = null;
    for (const d of lista) {
      if (ocupados.has(d)) continue;
      const rota = rotaAte(pl, mesa.id, d);
      if (rota.length < 2) continue;
      const pts = pontosLocais(mesa, d.frente ? [...rota, d.frente] : rota);
      let comp = 0;
      for (let i = 1; i < pts.length; i++) comp += trecho(pts[i - 1], pts[i]);
      if (comp <= DESTINO_MAX && (!melhor || comp < melhor.comp)) melhor = { pts, comp, destino: d };
    }
    if (!melhor) return null;
    const anda = melhor.comp / VELOCIDADE * 1000, pausa = NO_ALVO[tipo];
    return Object.assign(melhor, { anda, pausa, dura: 2 * LEVANTAR + 2 * anda + pausa,
                                   [HubSite.t("t2466")]: melhor.destino.rumo - (lg.rot || 0),
                                   assento: melhor.destino.assento ? pontosLocais(mesa, [melhor.destino.assento])[1] : null });
  }
  function iniciarAspirador() {
    const g = S.g, pl = g && g.planta, a = g && g.aspirador;
    if (!a || !pl || a.volta || semMovimento()) return false;
    const zz78 = [...pl.destinos.sofa, ...pl.destinos.fliperama, ...pl.destinos.copa];
    for (let i = 0; i < zz78.length; i++) {
      const zz6 = zz78[(a.vez + i) % zz78.length];
      const rota = rotaDePontos(pl, a.base, zz6);
      let comp = 0;
      for (let k = 1; k < rota.length; k++) comp += trecho(rota[k - 1], rota[k]);
      if (rota.length < 2 || comp > ASPIRADOR_MAX) continue;
      a.vez = (a.vez + i + 1) % zz78.length;
      a.volta = { pts: [...rota, ...rota.slice(0, -1).reverse()], comp: 2 * comp, desde: null,
                  dura: 2 * comp / VEL_DO_ASPIRADOR * 1000 };
      acordar();
      return true;
    }
    return false;
  }
  function animarAspirador(g, agora, parado) {
    const a = g.aspirador, v = a && a.volta;
    if (!v) return;
    if (v.desde == null) v.desde = agora;
    const u = agora - v.desde;
    if (parado || u >= v.dura) {
      a.volta = null;
      a.grupo.position.set(a.base.x, 0, a.base.z);
      a.grupo.rotation.y = 0;
      return;
    }
    const [p, rumo] = pontoDaRota(v.pts, u / v.dura * v.comp);
    a.grupo.position.set(p.x, 0, p.z);
    a.grupo.rotation.y = rumo;
    a.escova.rotation.y = u / 60;
  }
  function pontosLocais(mesa, rota) {
    const o = S.g.planta.lugares.get(mesa.id), r = o.rot || 0, cs = Math.cos(r), sn = Math.sin(r);
    const [p0] = PERCURSO_DA_CORRIDA;
    const pts = [{ x: p0[0], z: p0[1] }];
    for (const q of rota) {
      const dx = q.x - o.x, dz = q.z - o.z;
      pts.push({ x: dx * cs - dz * sn, z: dx * sn + dz * cs });
    }
    return pts;
  }
  function animarGesto(mesa, agora, parado) {
    const ge = mesa.gesto;
    if (!ge) return;
    if (ge.desde == null) ge.desde = agora;
    const u = (agora - ge.desde) / ge.dura;
    if (parado || u >= 1 || !mesa.agente.corpo.visible) { fimDoGesto(mesa); return; }
    const a = mesa.agente;
    if (ge.tipo === "gira") {
      const ang = suave(u) * Math.PI * 2;
      a.corpo.rotation.y = ang;
      mesa.cadeira.rotation.y = ang;
    } else {
      a.cabeca.rotation.y = Math.sin(u * Math.PI * 2) * 0.75 * Math.sin(u * Math.PI);
    }
  }
  function fimDoGesto(mesa) {
    if (!mesa.gesto) return;
    mesa.gesto = null;
    mesa.agente.corpo.rotation.y = 0;
    mesa.agente.cabeca.rotation.y = 0;
    if (mesa.presente !== false) mesa.cadeira.rotation.y = 0;
  }
  function animarAmbiente(g, t, parado) {
    if (g.relogio) {
      const d = new Date();
      g.relogio.h.rotation.z = -((d.getHours() % 12) + d.getMinutes() / 60) / 12 * 2 * Math.PI;
      g.relogio.m.rotation.z = -(d.getMinutes() + d.getSeconds() / 60) / 60 * 2 * Math.PI;
    }
    const naMesa = new Set();
    for (const m of g.mesas.values()) {
      if (m.acao && m.acao[HubSite.t("t2465")] && m.acao.tipo === "pingue" && m.acao.destino) naMesa.add(m.acao.destino.lado);
    }
    for (const [lado, r] of g.raquetes) r.visible = !naMesa.has(lado);
    if (parado) { if (g.vapor) g.vapor.grupo.visible = false; return; }
    for (const p of g.plantas) p.obj.rotation.z = Math.sin(t * 1.3 + p.fase) * 0.04;
    let naCopa = false, pingue = 0;
    const jogando = new Set();
    for (const m of g.mesas.values()) {
      if (m.acao && m.acao.naCopa) naCopa = true;
      if (m.acao && m.acao[HubSite.t("t2465")] && m.acao.tipo === "fliperama") jogando.add(m.acao.destino.x);
      if (m.acao && m.acao[HubSite.t("t2465")] && m.acao.tipo === "pingue") pingue++;
      if (m.estado === "trabalhando" && m.viva) m.tela.material.emissiveIntensity = 1.25 + Math.sin(t * 2.2 + m.fase) * 0.2;
      m.cursor.visible = m.estado !== "trabalhando" || Math.sin(t * 6 + m.fase) > -0.3;
    }
    for (const f of g.fliperamas) {
      f.tela.emissiveIntensity = jogando.has(f.x) ? 0.9 + Math.abs(Math.sin(t * 14 + f.x)) * 0.6 : 0.5 + Math.sin(t * 1.5 + f.x) * 0.08;
    }
    if (g.neon) g.neon.emissiveIntensity = 0.95 + Math.sin(t * 2.4) * 0.25;
    g.luzinhas.forEach((m, i) => { m.emissiveIntensity = 0.35 + Math.max(0, Math.sin(t * 2.6 + i * 1.6)) * 0.8; });
    for (const p of g.peixes) {
      const v = Math.sin(t * 0.7 + p.fase);
      p.obj.position.x = v * p.amp;
      p.obj.position.y = p.y + Math.sin(t * 1.9 + p.fase) * 0.02;
      p.obj.rotation.y = Math.cos(t * 0.7 + p.fase) >= 0 ? 0 : Math.PI;
    }
    if (g.bolinha) {
      const bo = pingue >= 2 ? bolinhaDoPingue(t) : { x: 0.3, y: 0, z: 0.1, fase: null };
      g.bolinha.position.set(bo.x, g.bolinha.userData.y0 + bo.y, bo.z);
      g.bolinha.userData.fase = bo.fase;
    }
    if (g.vapor) {
      g.vapor.grupo.visible = naCopa;
      g.vapor.bolas.forEach((b, i) => {
        const f = (t * 0.6 + i / 3) % 1;
        b.position.y = f * 0.3;
        b.scale.setScalar(0.08 + f * 0.1);
      });
    }
  }
  function desenharAndante(grupo, m) {
    const g = S.g, c = g.cores;
    const matCamisa = matCamisaDe(m ? m.id : "-");
    const matCalca = material("calca", false, chapado(c["superficie-2"].clone().lerp(c.grafite, 0.6)));
    const corpo = new g.T.Group();
    const tronco = new g.T.Mesh(g.geo.corpo, matCamisa);
    tronco.position.y = TRONCO_A_PE;
    corpo.add(tronco, cabecaChibi(TRONCO_A_PE + PESCOCO, 1));
    grupo.add(corpo, sombraChibi());
    return { corpo,
             bracos: [-1, 1].map((l) => membroChibi(corpo, g.geo.braco, matCamisa, l * (CORPO_R + 0.03), TRONCO_A_PE + 0.12, 0.1)),
             pernas: [-1, 1].map((l) => membroChibi(corpo, g.geo.perna, matCalca, l * 0.08, QUADRIL_A_PE, 0.1)) };
  }
  function pilhaDePaginas(n) {
    const g = S.g, c = g.cores;
    const mat = material("papel", false, chapado(c.luz.clone().lerp(c.superficie, 0.2)));
    const pilha = new g.T.Group();
    for (let i = 0; i < n; i++) {
      const f = caixa(mat, 0.3, FOLHA * 0.8, 0.22, 0, FOLHA * (i + 0.5), 0);
      f.rotation.y = (i % 2 ? -1 : 1) * 0.06;
      pilha.add(f);
    }
    return pilha;
  }
  function pastaDaTarefa(id) {
    const g = S.g, c = g.cores;
    const pasta = new g.T.Group();
    pasta.add(caixa(matCamisaDe(id || "-"), 0.32, 0.03, 0.24, 0, 0.015, 0));
    pasta.add(caixa(material("papel", false, chapado(c.luz.clone().lerp(c.superficie, 0.2))), 0.26, 0.012, 0.2, 0.02, 0.036, -0.05));
    return pasta;
  }
  const DURA_A_ENTREGA = 1800;
  const naFaixa = (k, a, b) => Math.min(1, Math.max(0, (k - a) / (b - a)));
  function giroParaQuemChega(wx, wz, rotMesa) {
    const lx = wx * Math.cos(rotMesa) - wz * Math.sin(rotMesa), lz = wx * Math.sin(rotMesa) + wz * Math.cos(rotMesa);
    return Math.max(-1.4, Math.min(1.4, Math.atan2(-lx, -lz)));
  }
  function animarEntrega(v, k, t) {
    const g = S.g, T = g.T;
    if (!v.passe) {
      const quem = g.mesas.get(v.para) || null, p = g.posMesa.get(v.para);
      const sentado = !!(quem && quem.agente && quem.agente.corpo.visible && !quem.acao);
      const zz6 = sentado ? quem.agente.corpo.getWorldPosition(new T.Vector3()) : (p ? p.clone() : v.andante.position.clone());
      const dx = zz6.x - v.andante.position.x, dz = zz6.z - v.andante.position.z;
      v.andante.rotation.y = Math.atan2(dx, dz);
      const giro = sentado ? giroParaQuemChega(-dx, -dz, quem.grupo.rotation.y) : 0;
      const mesa = p ? new T.Vector3(p.x - 0.3, TOPO_DA_MESA + 0.005, p.z) : null;
      v.passe = { quem: sentado ? quem : null, giro, mesa, de: null, selo: null, emo: null };
      v.boneco.corpo.position.y = 0;
      v.boneco.corpo.rotation.z = 0;
      for (const pe of v.boneco.pernas) pe.rotation.x = 0;
    }
    const ps = v.passe, [esq, dir] = v.boneco.bracos;
    const estende = naFaixa(k, 0, 0.25), solta = naFaixa(k, 0.3, 0.45), aceno = naFaixa(k, 0.6, 0.7);
    esq.rotation.x = -1.25 - 0.35 * estende + 1.6 * solta;
    dir.rotation.x = -1.25 - 0.35 * estende + 1.6 * solta - 2.7 * aceno;
    dir.rotation.z = aceno ? Math.sin(t * 14) * 0.4 * aceno * (1 - naFaixa(k, 0.92, 1)) : 0;
    const voo = naFaixa(k, 0.3, 0.6);
    if (voo > 0 && ps.mesa) {
      if (!ps.de) { ps.de = v.pilha.getWorldPosition(new T.Vector3()); v.andante.remove(v.pilha); g.grupoViagens.add(v.pilha); }
      const s = suave(voo);
      v.pilha.position.copy(ps.de).lerp(ps.mesa, s);
      v.pilha.position.y += Math.sin(Math.PI * s) * 0.35;
      v.pilha.rotation.y = 0.15 * s + Math.sin(Math.PI * s) * 0.6;
    }
    const q = ps.quem;
    if (q) {
      const vira = naFaixa(k, 0, 0.2) * (1 - naFaixa(k, 0.82, 1));
      q.agente.corpo.rotation.y = ps.giro * suave(vira);
      const pega = naFaixa(k, 0.2, 0.4) * (1 - naFaixa(k, 0.55, 0.75));
      if (pega > 0) q.agente.bracos[1].rotation.x = 0.22 + (1.5 - 0.22) * suave(pega);
    }
    const pulo = naFaixa(k, 0.58, 0.72);
    if (pulo > 0) {
      if (!ps.selo) {
        const dono = g.mesas.get(v.para);
        ps.selo = new T.Sprite(materialDoEmoticon("✓", "certo"));
        const base = dono ? dono.grupo.localToWorld(new T.Vector3(0, ALTO_DO_EMOTICON, LUGAR_DO_AGENTE))
          : v.andante.position.clone().setY(ALTO_DO_EMOTICON_A_PE);
        ps.selo.position.copy(base);
        ps.base = base.y;
        g.grupoViagens.add(ps.selo);
        if (dono && dono.emoticon && dono.emoticon.visible) { ps.emo = dono.emoticon; dono.emoticon.visible = false; }
      }
      const some = naFaixa(k, 0.9, 1);
      ps.selo.scale.setScalar(TAM_EMOTICON * (1 + 0.35 * Math.sin(Math.PI * pulo)) * (1 - some));
      ps.selo.position.y = ps.base + 0.15 * pulo;
    }
    v[HubSite.t("t187")].copy(v.andante.position).setY(ALTO_DA_ETIQUETA_A_PE);
  }
  function fimDaEntrega(v) {
    const g = S.g, ps = v.passe;
    v.entrega = null;
    v.passe = null;
    if (!ps) return;
    if (ps.selo) g.grupoViagens.remove(ps.selo);
    if (ps.emo) ps.emo.visible = true;
    const q = ps.quem;
    if (q && g.mesas.get(q.id) === q) {
      q.agente.corpo.rotation.y = 0;
      posar(q, g.agora ? g.agora / 1000 : 0);
    }
    v.boneco.bracos[1].rotation.z = 0;
  }
  function andarAte(v, d, t) {
    const pts = v.pts;
    let k = 1, resto = Math.max(0, d);
    while (k < pts.length - 1 && resto > pts[k].distanceTo(pts[k - 1])) { resto -= pts[k].distanceTo(pts[k - 1]); k++; }
    const a = pts[k - 1], b = pts[k], L = a.distanceTo(b) || 1;
    v.andante.position.copy(a).lerp(b, Math.min(1, resto / L));
    const rumo = Math.atan2((b.x - a.x) * (v.ida ? 1 : -1), (b.z - a.z) * (v.ida ? 1 : -1));
    v.andante.rotation.y = Math.round(rumo / QUARTO) * QUARTO;
    const passada = Math.sin(t * 9) * 0.6;
    v.boneco.corpo.position.y = Math.abs(Math.sin(t * 9)) * 0.06;
    v.boneco.corpo.rotation.z = Math.sin(t * 9) * 0.05;
    v.boneco.pernas[0].rotation.x = passada;
    v.boneco.pernas[1].rotation.x = -passada;
    v.boneco.bracos[0].rotation.x = v.ida ? -1.25 : -passada * 0.8;
    v.boneco.bracos[1].rotation.x = v.ida ? -1.25 : passada * 0.8;
    v[HubSite.t("t187")].copy(v.andante.position).setY(ALTO_DA_ETIQUETA_A_PE);
  }
  function entregar(v) {
    const g = S.g, p = g.posMesa.get(v.para);
    v.andante.remove(v.pilha);
    if (p) {
      v.pilha.position.set(p.x - 0.3, TOPO_DA_MESA + 0.005, p.z);
      v.pilha.rotation.y = 0.15;
      g.grupoViagens.add(v.pilha);
    }
    for (const l of v.chega) { l.grupo.visible = true; l.etiqueta.hidden = false; }
    v.chega = [];
    v.etiqueta.hidden = true;
    v.ida = false;
  }
  function terminarViagem(v) {
    const g = S.g;
    if (v.passe) fimDaEntrega(v);
    if (v.ida) entregar(v);
    g.grupoViagens.remove(v.andante);
    g.grupoViagens.remove(v.pilha);
    v.etiqueta.remove();
    g.viagens.splice(g.viagens.indexOf(v), 1);
    const o = v.origem;
    if (o && g.mesas.get(v.de) === o) {
      o.fora = Math.max(0, (o.fora || 1) - 1);
      mostrarAgente(o, o.presente !== false && !o.fora);
    }
    g.remedir = true;
  }
  function texturaDoXadrez(larg, prof) {
    const T = S.g.T, px = new Uint8Array(16), rgb = {};
    const [a, b] = paletaDoTema()[HubSite.t("t2254")].map(corDaPaleta);
    [a, b, b, a].forEach((cor, i) => {
      cor.getRGB(rgb, T.SRGBColorSpace);
      px.set([rgb.r, rgb.g, rgb.b, 1].map((v) => Math.round(Math.min(1, Math.max(0, Number(v) || 0)) * 255)), i * 4);
    });
    const tex = new T.DataTexture(px, 2, 2, T.RGBAFormat);
    tex.colorSpace = T.SRGBColorSpace;
    tex.wrapS = T.RepeatWrapping;
    tex.wrapT = T.RepeatWrapping;
    tex.magFilter = T.NearestFilter;
    tex.minFilter = T.NearestFilter;
    tex.generateMipmaps = false;
    tex.repeat.set(larg / LADRILHO / 2, prof / LADRILHO / 2);
    tex.needsUpdate = true;
    return tex;
  }
  function desenharSala(s, x0, larg, prof, primeira, ultima, tapete) {
    const g = S.g, T = g.T, c = g.cores, ap = !s.acesa, pal = paletaDoTema();
    const cx = x0 + larg / 2;
    const branco = new T.Color(1, 1, 1);
    const zz79 = material(HubSite.t("t2458") + r3(larg) + "x" + r3(prof), ap, chapado(branco, { map: texturaDoXadrez(larg, prof) }));
    const matTapete = material("tapete:" + s.id, ap, chapado(corDaPaleta(pal.acento[s.id] || pal.acento.servidor)));
    const matParede = material("parede", ap, chapado(corDaPaleta(pal.parede)));
    const matRodape = material("rodape", ap, chapado(c.linha));
    const matVidro = material("vidro", ap, chapado(c["azul-fundo"], { emissive: c.azul.clone(),
      emissiveIntensity: ap ? 0.05 : 0.22, transparent: true, opacity: 0.55 }));
    const r = g.raiz;
    for (const px of [x0, x0 + larg]) for (const pz of [-prof / 2, prof / 2]) {
      g.pontos.push(new T.Vector3(px, -0.12, pz), new T.Vector3(px, PAREDE, pz));
    }
    g.pontos.push(new T.Vector3(x0 + larg / 2, -0.12, prof / 2 + 1.1));
    r.add(caixa(zz79, larg, 0.12, prof, cx, -0.06, 0));
    if (tapete) r.add(caixa(matTapete, tapete.x1 - tapete.x0, 0.012, tapete.z1 - tapete.z0, (tapete.x0 + tapete.x1) / 2, 0.006, (tapete.z0 + tapete.z1) / 2));
    else r.add(caixa(matTapete, larg * 0.45, 0.012, prof * 0.5, cx, 0.006, 0.15));
    const zf = -prof / 2 + 0.07, jan = Math.min(larg * 0.42, 3.2), peit = 0.5, verga = 1.08;
    r.add(caixa(matParede, larg, peit, 0.14, cx, peit / 2, zf));
    r.add(caixa(matParede, larg, PAREDE - verga, 0.14, cx, (verga + PAREDE) / 2, zf));
    const lado = (larg - jan) / 2;
    r.add(caixa(matParede, lado, verga - peit, 0.14, x0 + lado / 2, (peit + verga) / 2, zf));
    r.add(caixa(matParede, lado, verga - peit, 0.14, x0 + larg - lado / 2, (peit + verga) / 2, zf));
    r.add(caixa(matVidro, jan, verga - peit, 0.04, cx, (peit + verga) / 2, zf));
    r.add(caixa(matRodape, jan + 0.1, 0.04, 0.24, cx, peit + 0.02, zf + 0.02));
    if (primeira) r.add(caixa(matParede, 0.14, PAREDE, prof, x0 + 0.07, PAREDE / 2, 0));
    r.add(caixa(matRodape, larg, 0.05, 0.05, cx, 0.025, prof / 2 - 0.025));
    r.add(caixa(matParede, larg, PAREDE_BAIXA, 0.12, cx, PAREDE_BAIXA / 2, prof / 2 - 0.06));
    if (ultima) r.add(caixa(matParede, 0.12, PAREDE_BAIXA, prof, x0 + larg - 0.06, PAREDE_BAIXA / 2, 0));
    const [nomeSala, conta] = s.legenda.split(": ");
    const etiqueta = el("div", HubSite.t("t2459"), nomeSala);
    if (conta) etiqueta.append(el("span", null, ": " + conta));
    etiqueta.setAttribute("data-sala", s.id);
    S.camada.append(etiqueta);
    g.salas.push({ etiqueta, [HubSite.t("t187")]: new T.Vector3(x0 + larg / 2, 0, prof / 2 + 0.9) });
  }
  const TOPO_DA_MESA = 0.75;
  const ALTURA_DA_PECA = { WaterCup: 0.949, Clock: 1.06, Microwave_New: 0.949, Fruit_Plate: 0.949, Painting: 0.62,
                           Wall_TV: 0.5, AirConditioner_A: 0.95 };
  const linear = (v) => { const x = v / 255; return x <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); };
  function geometriaDoModelo(T, m) {
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(m.pos.map((v) => v * m.escala), 3));
    geo.setAttribute("normal", new T.Float32BufferAttribute(m.nor.map((v) => v / 127), 3));
    geo.setAttribute("color", new T.Float32BufferAttribute(m.cor.map(linear), 3));
    geo.setIndex(m.idx);
    return geo;
  }
  function modelo(k) {
    const g = S.g;
    if (!g.moveis || !g.moveis[k]) return null;
    if (!g.geoModelos.has(k)) g.geoModelos.set(k, geometriaDoModelo(g.T, g.moveis[k]));
    return g.geoModelos.get(k);
  }
  function matMovel(chave, ap, extra) {
    const g = S.g, T = g.T, f = g.cores.escuroTema ? 0.72 : 1;
    return material("movel:" + chave, ap, chapado(new T.Color(f, f, f), Object.assign({ vertexColors: true }, extra || {})));
  }
  function malha(geo, mat, x, y, z, rot) {
    const m = new S.g.T.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.rotation.y = rot || 0;
    return m;
  }
  function desenharPecas(planta, cena) {
    const g = S.g, T = g.T, c = g.cores;
    const acesa = new Map(cena.salas.map((s) => [s.id, !!s.acesa]));
    const porModelo = new Map();
    for (const pc of planta.pecas) {
      const k = pc.modelo + (acesa.get(pc.sala) ? "" : ":apagada");
      if (!porModelo.has(k)) porModelo.set(k, []);
      porModelo.get(k).push(pc);
    }
    const dummy = new T.Object3D();
    for (const [k, pecas] of porModelo) {
      const nome = pecas[0].modelo, ap = !acesa.get(pecas[0].sala), parede = nome.startsWith("Wall_");
      const y0 = ALTURA_DA_PECA[nome] || 0;
      const geo = modelo(nome);
      if (geo) {
        const mat = parede ? matMovel("vidro", ap, { transparent: true, opacity: 0.32, depthWrite: false }) : matMovel("solido", ap);
        const escalaY = parede ? PAREDE / 3 : 1;
        if (pecas.length > 4) {
          const im = new T.InstancedMesh(geo, mat, pecas.length);
          pecas.forEach((pc, i) => {
            dummy.position.set(pc.x, y0, pc.z);
            dummy.rotation.set(0, pc.rot, 0);
            dummy.scale.set(1, escalaY, 1);
            dummy.updateMatrix();
            im.setMatrixAt(i, dummy.matrix);
          });
          g.raiz.add(im);
        } else {
          for (const pc of pecas) {
            const m = malha(geo, mat, pc.x, y0, pc.z, pc.rot);
            m.scale.y = escalaY;
            g.raiz.add(m);
            if (nome.startsWith("Nature_Deco")) g.plantas.push({ obj: m, fase: pc.x * 1.7 + pc.z });
          }
        }
        continue;
      }
      if (nome === "Clock" || nome === "WaterCup" || nome === "Rug_A") continue;
      const med = MEDIDAS_PADRAO[nome.startsWith("Wall_") ? "Wall_Standard" : nome];
      if (!med) continue;
      for (const pc of pecas) {
        if (nome.startsWith("Nature_Deco")) {
          const vaso = new T.Mesh(g.geo.cilindro, material("vaso", ap, chapado(c.grafite.clone().lerp(c.sinal, 0.35))));
          vaso.scale.set(0.42, 0.42, 0.42);
          vaso.position.set(pc.x, 0.21, pc.z);
          const folha = new T.Mesh(g.geo.folha, material("folha", ap, chapado(c.certo.clone().lerp(c.grafite, 0.25))));
          folha.position.set(pc.x, 0.72, pc.z);
          folha.scale.set(1, 1.25, 1);
          g.raiz.add(vaso, folha);
          g.plantas.push({ obj: folha, fase: pc.x * 1.7 + pc.z });
          continue;
        }
        const w = med.max[0] - med.min[0], h = parede ? PAREDE : med.max[1] - med.min[1], d = med.max[2] - med.min[2];
        const quarto = Math.round(pc.rot / (Math.PI / 2)) % 2 !== 0;
        const mat = parede ? material("vidro", ap, chapado(c["azul-fundo"], { emissive: c.azul.clone(),
          emissiveIntensity: 0.1, transparent: true, opacity: 0.4 }))
          : material("movel-caixa", ap, chapado(c.linha.clone().lerp(c.suave, 0.2)));
        g.raiz.add(caixa(mat, quarto ? d : w, h, quarto ? w : d, pc.x, y0 + h / 2, pc.z));
      }
    }
  }
  const COR_DO_LIVRO = ["livro-a", "livro-b", "livro-c", "livro-d", "livro-e"];
  function cilindro(mat, r, h, x, y, z) {
    const m = new S.g.T.Mesh(S.g.geo.cilindro, mat);
    m.scale.set(r * 2, h, r * 2);
    m.position.set(x, y, z);
    return m;
  }
  function vasinho(pai, ap, x, z, escala) {
    const g = S.g, c = g.cores;
    pai.add(cilindro(material("vaso", ap, chapado(c.grafite.clone().lerp(c.sinal, 0.35))), 0.16 * escala, 0.3 * escala, x, 0.15 * escala, z));
    const folha = new g.T.Mesh(g.geo.folha, material("folha", ap, chapado(c.certo.clone().lerp(c.grafite, 0.25))));
    folha.position.set(x, 0.55 * escala, z);
    folha.scale.set(0.75 * escala, 0.95 * escala, 0.75 * escala);
    pai.add(folha);
    return folha;
  }
  function desenharEnfeites(planta, cena) {
    const g = S.g, T = g.T, c = g.cores, pal = paletaDoTema();
    const acesa = new Map(cena.salas.map((s) => [s.id, !!s.acesa]));
    for (const e of planta.enfeites || []) {
      const ap = !acesa.get(e.sala);
      const lado = Math.round(e.rot / (Math.PI / 2)) % 2 !== 0;
      const comp = lado ? e.d : e.w, prof = lado ? e.w : e.d;
      const gr = new T.Group();
      gr.position.set(e.x, 0, e.z);
      gr.rotation.y = e.rot;
      gr.userData.papel = "enfeite";
      gr.userData.tipo = e.tipo;
      const madeira = material("tampo", ap, chapado(c.madeira));
      if (e.tipo === "estante") {
        const h = e.h;
        gr.add(caixa(madeira, 0.03, h, prof, -comp / 2 + 0.015, h / 2, 0), caixa(madeira, 0.03, h, prof, comp / 2 - 0.015, h / 2, 0),
               caixa(madeira, comp, 0.02, prof, 0, h - 0.01, 0), caixa(madeira, comp, h, 0.02, 0, h / 2, -prof / 2 + 0.01));
        [0.02, 0.35, 0.68].forEach((y, k) => {
          gr.add(caixa(madeira, comp, 0.025, prof, 0, y, 0));
          let x = -comp / 2 + 0.06;
          for (let i = 0; x < comp / 2 - 0.12; i++) {
            const n = (i * 7 + k * 3) % 11;
            if (n === 4) { x += 0.12; continue; }
            const larg = 0.035 + (n % 3) * 0.012, alt = 0.18 + (n % 4) * 0.025;
            const livro = caixa(material(COR_DO_LIVRO[n % 5], ap, chapado(corDaPaleta(pal.camisa(COR_DO_LIVRO[n % 5])))),
                                larg, alt, prof * 0.7, x + larg / 2, y + 0.0125 + alt / 2, 0.02);
            if (n === 9) { livro.rotation.z = 0.35; livro.position.x += 0.04; x += 0.05; }
            gr.add(livro);
            x += larg + 0.006;
          }
        });
      } else if (e.tipo === "vaso") {
        g.plantas.push({ obj: vasinho(gr, ap, 0, 0, 1.25), fase: e.x * 1.7 + e.z });
      } else if (e.tipo === "quadro") {
        gr.position.y = 0.6;
        gr.add(caixa(material("moldura", ap, chapado(c.grafite)), comp, e.h, 0.03, 0, e.h / 2, 0),
               caixa(material("papel-quadro", ap, chapado(c.luz)), comp - 0.06, e.h - 0.06, 0.01, 0, e.h / 2, 0.016));
        ["marca", "certo", "sinal"].forEach((tom, i) => {
          const alt = 0.1 + i * 0.09;
          gr.add(caixa(material("barra:" + tom, ap, chapado(c[tom])), 0.1, alt, 0.012, -0.15 + i * 0.15, 0.06 + alt / 2, 0.022));
        });
      } else if (e.tipo === "sofa") {
        const tecido = material("sofa", ap, chapado(corDaPaleta(pal.acento[e.sala] || pal.acento.servidor).lerp(c.grafite, 0.25)));
        const almofada = material("almofada", ap, chapado(corDaPaleta(pal.acento[e.sala] || pal.acento.servidor).lerp(c.luz, 0.25)));
        gr.add(caixa(tecido, comp, 0.24, prof, 0, 0.16, 0), caixa(tecido, comp, 0.5, 0.16, 0, 0.45, -prof / 2 + 0.08),
               caixa(tecido, 0.14, 0.4, prof, -comp / 2 + 0.07, 0.24, 0), caixa(tecido, 0.14, 0.4, prof, comp / 2 - 0.07, 0.24, 0));
        for (const lado2 of [-1, 1]) gr.add(caixa(almofada, comp / 2 - 0.16, 0.08, prof - 0.22, lado2 * (comp / 4 - 0.04), 0.32, 0.04));
        gr.add(caixa(material("tapete-lounge", ap, chapado(c.sinal.clone().lerp(c.luz, 0.55))), comp + 0.3, 0.014, 1.0, 0, 0.007, prof / 2 + 0.5));
      } else if (e.tipo === "mesinha") {
        gr.add(caixa(madeira, comp, 0.04, prof, 0, e.h - 0.02, 0));
        for (const [px, pz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
          gr.add(caixa(material("pe", ap, chapado(c.suave)), 0.03, e.h - 0.04, 0.03, px * (comp / 2 - 0.04), (e.h - 0.04) / 2, pz * (prof / 2 - 0.04)));
        }
        gr.add(caixa(material("revista", ap, chapado(c.marca)), 0.16, 0.015, 0.22, -0.08, e.h + 0.0075, 0.02));
        gr.add(cilindro(material("xicara", ap, chapado(c.luz)), 0.035, 0.07, 0.12, e.h + 0.035, -0.05));
      } else if (e.tipo === "bebedouro") {
        gr.add(caixa(material("bebedouro", ap, chapado(c.superficie.clone().lerp(c.suave, 0.15))), 0.28, 0.8, 0.28, 0, 0.4, 0));
        gr.add(cilindro(material("galao", ap, chapado(c["azul-fundo"], { emissive: c.azul.clone(), emissiveIntensity: 0.15,
          transparent: true, opacity: 0.7 })), 0.12, 0.3, 0, 0.95, 0));
      } else if (e.tipo === "frigobar") {
        const branco = material("frigobar", ap, chapado(c.luz.clone().lerp(c.suave, 0.12)));
        gr.add(caixa(branco, comp - 0.02, e.h, prof - 0.02, 0, e.h / 2, 0),
               caixa(material("rodape", ap, chapado(c.linha)), comp - 0.04, 0.013, 0.013, 0, e.h * 0.68, prof / 2 - 0.005),
               caixa(material("grafite", ap, chapado(c.grafite)), 0.03, 0.2, 0.03, comp / 2 - 0.08, e.h * 0.45, prof / 2));
        ["marca", "sinal"].forEach((tom, i) => {
          gr.add(caixa(material("ima:" + tom, ap, chapado(c[tom])), 0.06, 0.06, 0.012, -0.1 + i * 0.12, e.h * 0.8, prof / 2 - 0.004));
        });
        const topo = new T.Group();
        topo.position.y = e.h;
        gr.add(topo);
        g.plantas.push({ obj: vasinho(topo, ap, 0.12, 0, 0.42), fase: e.x });
      } else if (e.tipo === "fliperama") {
        const n = g.fliperamas.length, tom = n % 2 ? "azul" : "marca";
        const gabinete = material("fliperama:" + tom, ap, chapado(c[tom].clone().lerp(c.grafite, 0.35)));
        const grafite = material("grafite", ap, chapado(c.grafite));
        gr.add(caixa(gabinete, comp, e.h, prof * 0.8, 0, e.h / 2, -prof * 0.1),
               caixa(grafite, comp - 0.12, 0.5, 0.02, 0, 1.12, prof * 0.3 + 0.005),
               caixa(gabinete, comp, 0.08, 0.2, 0, 0.9, prof * 0.38));
        const tela = material("fliperama-tela:" + n, ap, chapado(c["azul-fundo"], { emissive: c[tom === "azul" ? "certo" : "azul"].clone(),
          emissiveIntensity: 0.5 }));
        gr.add(caixa(tela, comp - 0.18, 0.4, 0.012, 0, 1.12, prof * 0.3 + 0.016));
        g.fliperamas.push({ x: e.x, tela });
        gr.add(cilindro(grafite, 0.015, 0.1, -0.12, 0.99, prof * 0.38),
               cilindro(material("botao:erro", ap, chapado(c.erro)), 0.035, 0.03, -0.12, 1.05, prof * 0.38));
        ["sinal", "certo", "marca"].forEach((b, i) => {
          gr.add(cilindro(material("botao:" + b, ap, chapado(c[b])), 0.025, 0.02, 0.04 + i * 0.07, 0.95, prof * 0.38 + (i % 2) * 0.03));
        });
        gr.add(caixa(material("letreiro:" + tom, ap, chapado(c.luz, { emissive: c[tom].clone(), emissiveIntensity: 0.7 })),
                     comp - 0.04, 0.14, 0.04, 0, e.h - 0.1, prof * 0.28));
      } else if (e.tipo === "pingue") {
        const tampo = material("pingue", ap, chapado(c.azul.clone().lerp(c.grafite, 0.3)));
        const linha = material("linha-pingue", ap, chapado(c.luz));
        gr.add(caixa(tampo, comp, 0.04, prof, 0, e.h - 0.02, 0),
               caixa(linha, comp, 0.004, 0.02, 0, e.h + 0.002, 0),
               caixa(linha, 0.02, 0.004, prof, -comp / 2 + 0.01, e.h + 0.002, 0),
               caixa(linha, 0.02, 0.004, prof, comp / 2 - 0.01, e.h + 0.002, 0),
               caixa(material("rede", ap, chapado(c.luz, { transparent: true, opacity: 0.7 })), 0.015, 0.12, prof + 0.06, 0, e.h + 0.06, 0));
        for (const [px, pz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
          gr.add(caixa(material("grafite", ap, chapado(c.grafite)), 0.05, e.h - 0.04, 0.05, px * (comp / 2 - 0.12), (e.h - 0.04) / 2, pz * (prof / 2 - 0.1)));
        }
        for (const lado2 of [-1, 1]) {
          const r = cilindro(material("raquete", ap, chapado(c.erro)), 0.07, 0.013, lado2 * (comp / 2 - 0.22), e.h + 0.006, lado2 * 0.22);
          r.userData.papel = HubSite.t("t2460");
          r.userData.lado = lado2;
          gr.add(r);
          g.raquetes.set(lado2, r);
        }
        const bolinha = new T.Mesh(g.geo.folha, material("bolinha", ap, chapado(c.luz)));
        bolinha.scale.setScalar(0.035);
        bolinha.userData.y0 = e.h + 0.04;
        bolinha.position.set(0, bolinha.userData.y0, 0.1);
        gr.add(bolinha);
        g.bolinha = bolinha;
      } else if (e.tipo === "pufe") {
        const cor = corDaPaleta(pal.camisa("pufe:" + e.x));
        gr.add(cilindro(material("pufe:" + r3(e.x), ap, chapado(cor)), comp / 2 - 0.01, e.h - 0.05, 0, (e.h - 0.05) / 2, 0),
               cilindro(material("pufe-topo:" + r3(e.x), ap, chapado(cor.clone().lerp(c.luz, 0.3))), comp / 2 - 0.03, 0.05, 0, e.h - 0.025, 0));
      } else if (e.tipo === "aquario") {
        const grafite = material("grafite", ap, chapado(c.grafite));
        gr.add(caixa(madeira, comp, 0.5, prof, 0, 0.25, 0),
               caixa(material("cascalho", ap, chapado(c.sinal.clone().lerp(c.luz, 0.4))), comp - 0.08, 0.04, prof - 0.08, 0, 0.52, 0),
               caixa(material("aquario", ap, chapado(c["azul-fundo"], { emissive: c.azul.clone(), emissiveIntensity: 0.2,
                 transparent: true, opacity: 0.45, depthWrite: false })), comp - 0.04, e.h - 0.52, prof - 0.04, 0, (e.h + 0.5) / 2, 0),
               caixa(grafite, comp - 0.02, 0.03, prof - 0.02, 0, e.h, 0));
        for (const px of [-0.28, 0.25]) {
          const alga = new T.Mesh(g.geo.folha, material("folha", ap, chapado(c.certo.clone().lerp(c.grafite, 0.25))));
          alga.position.set(px, 0.64, -0.06);
          alga.scale.set(0.09, 0.2, 0.09);
          gr.add(alga);
          g.plantas.push({ obj: alga, fase: e.x + px });
        }
        ["sinal", "erro", "marca"].forEach((tom, i) => {
          const peixe = new T.Mesh(g.geo.folha, material("peixe:" + tom, ap, chapado(c[tom])));
          peixe.scale.set(0.07, 0.04, 0.03);
          const y = 0.66 + i * 0.07;
          peixe.position.set(0, y, -0.08 + i * 0.08);
          gr.add(peixe);
          g.peixes.push({ obj: peixe, y, amp: comp / 2 - 0.12, fase: i * 2.1 });
        });
      } else if (e.tipo === "neon") {
        gr.position.y = 0.97;
        gr.add(caixa(material("grafite", ap, chapado(c.grafite)), comp, 0.26, 0.02, 0, 0.13, 0));
        const neon = material("neon", ap, chapado(c.luz, { emissive: c.marca.clone(), emissiveIntensity: 1 }));
        const xic = material("neon-xicara", ap, chapado(c.luz, { emissive: c.sinal.clone(), emissiveIntensity: 1 }));
        gr.add(caixa(xic, 0.1, 0.1, 0.015, -comp / 2 + 0.16, 0.11, 0.015), caixa(xic, 0.03, 0.05, 0.015, -comp / 2 + 0.235, 0.12, 0.015),
               caixa(xic, 0.02, 0.05, 0.015, -comp / 2 + 0.14, 0.2, 0.015), caixa(xic, 0.02, 0.05, 0.015, -comp / 2 + 0.18, 0.21, 0.015));
        const pts = [[-0.22, 0.06], [-0.04, 0.12], [0.1, 0.09], [0.32, 0.2]];
        for (let i = 1; i < pts.length; i++) {
          const [ax, ay] = pts[i - 1], [bx, by] = pts[i], L = Math.hypot(bx - ax, by - ay);
          const seg = caixa(neon, L, 0.02, 0.015, (ax + bx) / 2 + 0.08, (ay + by) / 2, 0.015);
          seg.rotation.z = Math.atan2(by - ay, bx - ax);
          gr.add(seg);
        }
        g.neon = neon;
      } else if (e.tipo === "varal") {
        gr.position.y = 1.16;
        gr.add(caixa(material("grafite", ap, chapado(c.grafite)), comp, 0.006, 0.006, 0, 0, 0));
        const tons = ["marca", "sinal", "certo", "azul"];
        const mats = tons.map((tom) => material("luzinha:" + tom, ap, chapado(c.luz, { emissive: c[tom].clone(), emissiveIntensity: 0.6 })));
        g.luzinhas.push(...mats);
        const n = Math.max(2, Math.floor(comp / 0.35));
        for (let i = 0; i < n; i++) {
          const x = -comp / 2 + (i + 0.5) * comp / n;
          const luz = new T.Mesh(g.geo.folha, mats[i % 4]);
          luz.scale.set(0.035, 0.05, 0.035);
          luz.position.set(x, -0.04 - Math.abs(Math.sin((i + 0.5) / n * Math.PI * 3)) * 0.05, 0.01);
          gr.add(luz);
        }
      }
      g.raiz.add(gr);
    }
    const rel = (planta.pecas || []).find((p) => p.modelo === "Clock");
    if (rel) {
      const ap = !acesa.get(rel.sala), y = ALTURA_DA_PECA.Clock + 0.2;
      if (!modelo("Clock")) {
        const face = cilindro(material("papel-quadro", ap, chapado(c.luz)), 0.18, 0.03, rel.x, y, rel.z);
        face.rotation.x = Math.PI / 2;
        g.raiz.add(face);
      }
      const matPonteiro = material("ponteiro", ap, chapado(c.grafite));
      const ponteiro = (papel, comp, larg) => {
        const p = new T.Group();
        p.position.set(rel.x, y, rel.z + 0.035);
        p.userData.papel = papel;
        p.add(caixa(matPonteiro, larg, comp, 0.008, 0, comp / 2 - 0.015, 0));
        g.raiz.add(p);
        return p;
      };
      g.relogio = { h: ponteiro("ponteiro-h", 0.1, 0.018), m: ponteiro("ponteiro-m", 0.15, 0.012) };
    }
    const cafeteira = (planta.pecas || []).find((p) => p.modelo === "CoffeeMachine");
    if (cafeteira) {
      const vapor = new T.Group();
      vapor.position.set(cafeteira.x, 0.68, cafeteira.z + 0.1);
      vapor.visible = false;
      const matVapor = material("vapor", false, () => new T.MeshBasicMaterial({ color: c.luz.clone(), transparent: true,
        opacity: 0.55, depthWrite: false }));
      const bolas = [0, 1, 2].map((i) => {
        const b2 = new T.Mesh(g.geo.folha, matVapor);
        b2.scale.setScalar(0.12);
        b2.position.set((i - 1) * 0.04, i * 0.1, 0);
        vapor.add(b2);
        return b2;
      });
      g.raiz.add(vapor);
      g.vapor = { grupo: vapor, bolas };
    }
  }
  function desenharAspirador(planta, cena) {
    const g = S.g, T = g.T, c = g.cores, doca = planta.doca;
    if (!doca) return;
    const sala = cena.salas.find((s) => s.id === doca.sala);
    const ap = !(sala && sala.acesa);
    const base = { x: doca.x, z: doca.z };
    const grupo = new T.Group();
    grupo.userData.papel = "aspirador";
    grupo.userData.id = "aspirador";
    grupo.position.set(base.x, 0, base.z);
    grupo.add(cilindro(material("aspirador", ap, chapado(c.grafite)), 0.17, 0.06, 0, 0.04, 0),
              cilindro(material("aspirador-tampa", ap, chapado(c.superficie.clone().lerp(c.suave, 0.2))), 0.13, 0.02, 0, 0.08, 0),
              caixa(material("aspirador-luz", ap, chapado(c.certo, { emissive: c.certo.clone(), emissiveIntensity: 0.8 })), 0.05, 0.015, 0.02, 0, 0.09, 0.1));
    const escova = new T.Group();
    escova.position.set(0.12, 0.012, 0.1);
    escova.add(caixa(material("grafite", ap, chapado(c.grafite)), 0.12, 0.01, 0.015, 0, 0, 0),
               caixa(material("grafite", ap, chapado(c.grafite)), 0.015, 0.01, 0.12, 0, 0, 0));
    grupo.add(escova);
    g.raiz.add(grupo);
    g.aspirador = { grupo, escova, base, vez: 0, volta: null };
  }
  function enfeitarMesa(grupo, id, ap) {
    const g = S.g, T = g.T, c = g.cores;
    const gr = new T.Group();
    gr.userData.papel = "mimos";
    gr.userData.id = id;
    let h = 0;
    for (const ch of String(id)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    const y = TOPO_DA_MESA;
    const mimo = (k, x) => {
      if (k === 0) {
        gr.add(cilindro(matCamisaDe(id), 0.04, 0.09, x, y + 0.045, -0.24));
      } else if (k === 1) {
        vasinho(gr, ap, x, -0.24, 0.3).position.y += y;
        gr.children[gr.children.length - 2].position.y += y;
      } else if (k === 2) {
        gr.add(cilindro(material("porta-lapis", ap, chapado(c.suave)), 0.035, 0.1, x, y + 0.05, -0.24));
        for (const [dx, tom] of [[-0.012, "marca"], [0.012, "erro"]]) {
          gr.add(caixa(material("lapis:" + tom, ap, chapado(c[tom])), 0.008, 0.12, 0.008, x + dx, y + 0.1, -0.24));
        }
      } else if (k === 3) {
        const papel = material("papel", ap, chapado(c.luz.clone().lerp(c.superficie, 0.2)));
        gr.add(caixa(papel, 0.16, 0.01, 0.12, x, y + 0.005, -0.24), caixa(papel, 0.16, 0.01, 0.12, x + 0.01, y + 0.015, -0.235));
      } else {
        const moldura = caixa(material("moldura", ap, chapado(c.grafite)), 0.1, 0.13, 0.015, x, y + 0.065, -0.26);
        moldura.rotation.x = -0.15;
        gr.add(moldura, caixa(matCamisaDe(id + ":foto"), 0.08, 0.1, 0.004, x, y + 0.068, -0.25));
      }
    };
    const a = h % 5, b2 = (a + 1 + ((h >>> 3) % 4)) % 5;
    mimo(a, -0.52);
    mimo(b2, 0.52);
    gr.add(cilindro(material("lixeira", ap, chapado(c.suave.clone().lerp(c.grafite, 0.3))), 0.1, 0.24, 0.48, 0.12, -0.12));
    grupo.add(gr);
  }
  function desenharPC(grupo, id, ap, tl) {
    const g = S.g, T = g.T, c = g.cores;
    const pc = new T.Group();
    pc.userData.papel = "pc";
    pc.userData.id = id;
    const peca = (papel) => { const o = new T.Group(); o.userData.papel = papel; pc.add(o); return o; };
    const codigo = peca("codigo"), matCodigo = material("codigo", false, chapado(c.luz, { emissive: c.luz.clone(), emissiveIntensity: 0.5 }));
    const xe = -tl.l / 2 + tl.l * 0.1, passo = tl.a / 7;
    [0.55, 0.35, 0.7, 0.45, 0.6].forEach((f, i) => {
      const w = tl.l * 0.8 * f, recuo = (i % 3) * tl.l * 0.05;
      codigo.add(caixa(matCodigo, w, passo * 0.35, 0.004, xe + recuo + w / 2, tl.y + tl.a / 2 - passo * (i + 1.2), tl.z + 0.008));
    });
    const cursor = caixa(material("cursor", false, chapado(c.sinal, { emissive: c.sinal.clone(), emissiveIntensity: 1 })),
                         tl.l * 0.03, passo * 0.5, 0.004, xe + tl.l * 0.5, tl.y + tl.a / 2 - passo * 5.2, tl.z + 0.009);
    codigo.add(cursor);
    codigo.add(caixa(material("grafite", ap, chapado(c.grafite)), 0.05, 0.025, 0.03, 0, tl.y + tl.a / 2 + 0.035, tl.z - 0.01));
    const teclado = peca("teclado"), y0 = TOPO_DA_MESA + 0.012;
    const matTecla = material("tecla", ap, chapado(c.luz.clone().lerp(c.linha, 0.35)));
    teclado.add(caixa(material("teclado-base", ap, chapado(c.grafite.clone().lerp(c.linha, 0.15))), 0.46, 0.022, 0.16, -0.05, y0, 0.1));
    [-0.045, -0.012, 0.021].forEach((dz, i) => {
      for (let k = 0; k < 11 - i; k++) {
        teclado.add(caixa(matTecla, 0.03, 0.014, 0.025, -0.05 - 0.19 + k * 0.036 + i * 0.012, y0 + 0.016, 0.1 + dz));
      }
    });
    teclado.add(caixa(matTecla, 0.17, 0.014, 0.025, -0.05, y0 + 0.016, 0.154));
    const mouse = peca("mouse");
    mouse.add(caixa(matCamisaDe(id + ":pad"), 0.22, 0.006, 0.18, 0.35, TOPO_DA_MESA + 0.003, 0.11),
              caixa(material("mouse", ap, chapado(c.luz)), 0.06, 0.03, 0.095, 0.35, TOPO_DA_MESA + 0.021, 0.12),
              caixa(material("grafite", ap, chapado(c.grafite)), 0.008, 0.01, 0.022, 0.35, TOPO_DA_MESA + 0.038, 0.098));
    const gabinete = peca("gabinete");
    gabinete.add(caixa(material("gabinete", ap, chapado(c.grafite.clone().lerp(c.suave, 0.15))), 0.2, 0.44, 0.42, -0.42, 0.22, -0.08),
                 caixa(material("led", ap, chapado(c.marca, { emissive: c.marca.clone(), emissiveIntensity: 0.9 })),
                       0.012, 0.3, 0.012, -0.36, 0.25, 0.135));
    grupo.add(pc);
    return { codigo, cursor };
  }
  function desenharMesa(m, p, acesa, rot) {
    const g = S.g, T = g.T, c = g.cores, ap = !acesa;
    const grupo = new T.Group();
    grupo.userData.id = m.id;
    grupo.position.copy(p);
    grupo.rotation.y = rot || 0;
    const matPe = material("pe", ap, chapado(c.suave));
    const matGrafite = material("grafite", ap, chapado(c.grafite));
    const gMesa = modelo("Office_Desk_2"), gMonitor = modelo("Computer_Monitor");
    const gCadeira = modelo(HubSite.t("t2385"));
    const tampo = gMesa ? malha(gMesa, matMovel("solido", ap), 0, 0, 0, 0)
      : caixa(material("tampo", ap, chapado(c.madeira)), 1.3, 0.05, 0.68, 0, TOPO_DA_MESA, 0);
    grupo.add(tampo);
    if (!gMesa) {
      for (const [px, pz] of [[-0.6, -0.29], [0.6, -0.29], [-0.6, 0.29], [0.6, 0.29]]) {
        grupo.add(caixa(matPe, 0.045, 0.73, 0.045, px, 0.365, pz));
      }
    }
    let tela;
    if (gMonitor) {
      grupo.add(malha(gMonitor, matMovel("solido", ap), 0, TOPO_DA_MESA, -0.2, 0));
      tela = caixa(matGrafite, 0.36, 0.22, 0.01, 0, TOPO_DA_MESA + 0.33, -0.11);
    } else {
      grupo.add(caixa(matGrafite, 0.08, 0.2, 0.08, 0, 0.87, -0.2));
      grupo.add(caixa(matGrafite, 0.26, 0.015, 0.18, 0, 0.78, -0.2));
      grupo.add(caixa(matGrafite, 0.7, 0.42, 0.045, 0, 1.15, -0.2));
      tela = caixa(matGrafite, 0.64, 0.36, 0.01, 0, 1.15, -0.172);
    }
    grupo.add(tela);
    const pc = desenharPC(grupo, m.id, ap, gMonitor ? { l: 0.36, a: 0.22, y: TOPO_DA_MESA + 0.33, z: -0.11 }
      : { l: 0.64, a: 0.36, y: 1.15, z: -0.172 });
    enfeitarMesa(grupo, m.id, ap);
    const cadeira = new T.Group();
    const matEstofado = material("estofado", ap, chapado(c.grafite.clone().lerp(c.suave, 0.25)));
    if (gCadeira) cadeira.add(malha(gCadeira, matMovel("solido", ap), 0, 0, 0, Math.PI));
    else {
      cadeira.add(caixa(matEstofado, 0.48, 0.08, 0.46, 0, 0.47, 0), caixa(matEstofado, 0.46, 0.52, 0.07, 0, 0.8, 0.22),
                  caixa(matPe, 0.05, 0.42, 0.05, 0, 0.22, 0), caixa(matPe, 0.5, 0.03, 0.06, 0, 0.03, 0),
                  caixa(matPe, 0.06, 0.03, 0.5, 0, 0.03, 0));
    }
    grupo.add(cadeira);
    g.raiz.add(grupo);
    const etiqueta = el("div", "sl-etiqueta");
    etiqueta.setAttribute("data-id", m.id);
    etiqueta.append(el("strong"), el("span"));
    S.camada.append(etiqueta);
    const r = rot || 0;
    const mesa = { id: m.id, grupo, tampo, tela, cadeira, estado: null, apagada: ap, viva: false, agente: desenharAgente(grupo, m.id),
                   tampoModelo: !!gMesa, emo: null, emoticon: null, codigo: pc.codigo, cursor: pc.cursor,
                   fase: Math.random() * 6, etiqueta,
                   [HubSite.t("t187")]: new T.Vector3(p.x + Math.sin(r) * LUGAR_DO_AGENTE, ALTO_DA_ETIQUETA, p.z + Math.cos(r) * LUGAR_DO_AGENTE) };
    g.mesas.set(m.id, mesa);
    vestirMesa(mesa, m);
  }
  function vestirMesa(mesa, m) {
    const g = S.g, T = g.T, c = g.cores, ap = mesa.apagada;
    mesa.viva = m.viva;
    const cinza = m.estado === "desligado";
    if (m.estado !== "ocioso") mesa.coracao = false;
    else if (mesa.estado === "trabalhando" && !semMovimento()) mesa.coracao = true;
    const levanta = m.estado === "parado" && !!mesa.estado && mesa.estado !== "parado";
    mesa.estado = m.estado;
    if (mesa.tampoModelo) {
      mesa.tampo.material = cinza ? matMovel("cinza", ap, { color: new T.Color(0.5, 0.5, 0.52) }) : matMovel("solido", ap);
    } else {
      mesa.tampo.material = cinza ? material("tampo-cinza", ap, chapado(c.linha.clone().lerp(c.suave, 0.3)))
        : material("tampo", ap, chapado(c.madeira));
    }
    const tom = c[TOM_DO_ESTADO[m.estado] || "suave"];
    const forca = cinza ? 0 : (m.estado === "ausente" ? 0.35 : 1.25);
    mesa.tela.material = material("tela:" + m.estado, false, chapado(c.grafite, { emissive: tom.clone(), emissiveIntensity: forca }));
    mesa.codigo.visible = !cinza && m.estado !== "ausente";
    const ausente = m.estado === "ausente" || cinza;
    mesa.cadeira.position.set(ausente ? 0.25 : 0, 0, ausente ? 0.95 : 0.66);
    mesa.cadeira.rotation.y = ausente ? 0.55 : 0;
    mesa.presente = !ausente;
    mostrarAgente(mesa, !ausente && !mesa.fora);
    if (levanta) iniciarAcao(mesa, "levanta");
    const e = mesa.etiqueta;
    e.setAttribute("data-estado", m.estado);
    e.toggleAttribute("data-atrasado", !!m.atrasado);
    e.querySelector("strong").textContent = nomeCurto(m);
    e.title = nomeInteiro(m);
    mesa.motivo = m.motivo;
    mesa.curto = m.p[HubSite.t("t2346")] && m.estado === "ausente" ? "sem notícia" : m.atrasado ? HubSite.t("t2368") : ESTADO_CURTO[m.estado] || m.motivo;
    e.toggleAttribute("data-novo", !!m.novo);
    vestirEtiqueta(m.id, mesa);
    g.remedir = true;
    posar(mesa, 0);
  }
  function desenharAgente(grupo, id) {
    const g = S.g;
    const corpo = new g.T.Group();
    corpo.position.set(0, ASSENTO, LUGAR_DO_AGENTE);
    const matCamisa = matCamisaDe(id);
    const tronco = new g.T.Mesh(g.geo.corpo, matCamisa);
    tronco.position.y = MEIO_CORPO;
    const cabeca = cabecaChibi(MEIO_CORPO + PESCOCO, -1);
    corpo.add(tronco, cabeca);
    corpo.userData.papel = "sentado";
    corpo.userData.id = id;
    const bracos = [-1, 1].map((lado) => membroChibi(corpo, g.geo.braco, matCamisa, lado * (CORPO_R + 0.03), MEIO_CORPO + 0.12, 0.1));
    grupo.add(corpo);
    const sombra = sombraChibi(LUGAR_DO_AGENTE);
    grupo.add(sombra);
    return { corpo, cabeca, bracos, sombra };
  }
  function posar(mesa, t) {
    const a = mesa.agente;
    if (!a || !a.corpo.visible) return;
    const [esq, dir] = a.bracos;
    const e = mesa.estado;
    a.cabeca.rotation.x = 0;
    esq.rotation.z = dir.rotation.z = 0;
    if (e === "trabalhando") {
      a.corpo.rotation.x = -0.1;
      esq.rotation.x = 1.12 + Math.sin(t * 15 + mesa.fase) * 0.09;
      dir.rotation.x = 1.12 + Math.sin(t * 15 + mesa.fase + 2) * 0.09;
      a.cabeca.rotation.x = 0.05;
    } else if (e === "atencao") {
      a.corpo.rotation.x = 0;
      esq.rotation.x = 0.9;
      dir.rotation.x = 2.75;
      dir.rotation.z = 0.15;
    } else if (e === "erro") {
      a.corpo.rotation.x = -0.32;
      a.cabeca.rotation.x = 0.4;
      esq.rotation.x = dir.rotation.x = 1.35;
    } else {
      a.corpo.rotation.x = 0.16;
      esq.rotation.x = dir.rotation.x = 0.22;
      esq.rotation.z = -0.12;
      dir.rotation.z = 0.12;
    }
  }
  function posicionarRealce() {
    const g = S.g, m = g && gavetaAberta && g.mesas.get(gavetaAberta);
    if (!g || !g.realce) return;
    g.realce.visible = !!m;
    if (m) g.realce.position.set(m.grupo.position.x, 0.02, m.grupo.position.z);
  }
  function medir() {
    const g = S.g;
    if (!g || !g.ext || !S.palco.clientWidth) return;
    const larg = S.palco.clientWidth;
    const e = g.ext;
    const janela = window.innerHeight || 800;
    let alt = 280;
    if (S.cheia) alt = Math.max(220, S.palco.clientHeight || janela);
    else if (!(MQ_ESTREITO && MQ_ESTREITO.matches)) alt = Math.round(Math.min(860, Math.max(500, 0.72 * janela)));
    if (larg === g.largura && alt === g.altura) return;
    g.largura = larg; g.altura = alt;
    g.renderer.setSize(larg, alt);
    const aspecto = larg / alt;
    let mw = (e.x2 - e.x1) / 2, mh = (e.y2 - e.y1) / 2;
    if (mw / mh < aspecto) mw = mh * aspecto; else mh = mw / aspecto;
    g.meio = { mw, mh };
    ajustarQuadro();
  }
  function ajustarQuadro() {
    const g = S.g;
    if (!g) return;
    const cam = g.camera;
    if (g.ext && g.meio) {
      const e = g.ext, { mw, mh } = g.meio;
      const mesa = gavetaAberta && g.mesas.get(gavetaAberta);
      const foco = mesa ? mesa[HubSite.t("t187")].clone().applyMatrix4(cam.matrixWorldInverse) : null;
      const c = centroDoQuadro({ x1: e.x1, x2: e.x2, y1: e.y1, y2: e.y2 }, foco, zoomCamera, zz74);
      const ax = foco ? Number(foco.x) : (e.x1 + e.x2) / 2, ay = foco ? Number(foco.y) : (e.y1 + e.y2) / 2;
      zz74 = zoomCamera > 1 && Number.isFinite(c.x - ax) && Number.isFinite(c.y - ay)
        ? { x: c.x - ax, y: c.y - ay } : { x: 0, y: 0 };
      cam.left = c.x - mw; cam.right = c.x + mw; cam.top = c.y + mh; cam.bottom = c.y - mh;
    }
    cam.zoom = zoomCamera;
    cam.updateProjectionMatrix();
  }
  function orientar() {
    const g = S.g, cam = g.camera, a = CAM_BASE + g.anguloVisto;
    cam.position.set(g.centro.x + CAM_RAIO * Math.sin(a), g.centro.y + CAM_ALTURA, g.centro.z + CAM_RAIO * Math.cos(a));
    cam.lookAt(g.centro);
    cam.updateMatrixWorld();
    if (zoomCamera > 1) ajustarQuadro();
  }
  function enquadrar() {
    const g = S.g, T = g && g.T;
    if (!g || !g.raiz || !g.pontos.length) return;
    const caixa3 = new T.Box3().setFromPoints(g.pontos);
    caixa3.getCenter(g.centro);
    orientar();
    const cam = g.camera;
    const e = { x1: Infinity, x2: -Infinity, y1: Infinity, y2: -Infinity };
    for (const p of g.pontos) {
      const v = p.clone().applyMatrix4(cam.matrixWorldInverse);
      e.x1 = Math.min(e.x1, v.x); e.x2 = Math.max(e.x2, v.x); e.y1 = Math.min(e.y1, v.y); e.y2 = Math.max(e.y2, v.y);
    }
    const fx = (e.x2 - e.x1) * 0.03, fy = (e.y2 - e.y1) * 0.05;
    g.ext = { x1: e.x1 - fx, x2: e.x2 + fx, y1: e.y1 - fy, y2: e.y2 + (e.y2 - e.y1) * (MQ_ESTREITO && MQ_ESTREITO.matches ? 0.05 : 0.16) };
    g.largura = 0;
    medir();
    g.sol.position.copy(g.centro).add(new T.Vector3(-5, 11, 7));
    g.sol.target.position.copy(g.centro);
  }
  function acordar() {
    const g = S.g;
    if (!g || S.rodando || S.perdido || document.hidden || !S.host.isConnected) return;
    S.rodando = true;
    g.renderer.setAnimationLoop(quadro);
  }
  function pausar() {
    S.rodando = false;
    if (S.g) S.g.renderer.setAnimationLoop(null);
  }
  function pararDepoisDoQuadro() {
    S.rodando = false;
    queueMicrotask(() => { if (!S.rodando) pausar(); });
  }
  function quadro(agora) {
    const g = S.g;
    if (!g || !S.host.isConnected || document.hidden) { pararDepoisDoQuadro(); return; }
    try {
      passoDoQuadro(g, agora);
    } catch (e) {
      S.rodando = false;
      queueMicrotask(() => semWebGL(e, true));
    }
  }
  function passoDoQuadro(g, agora) {
    const parado = semMovimento();
    const t = parado ? 0 : agora / 1000;
    let anima = !!S.arrasto;
    g.agora = agora;
    if (!parado && !S.arrasto && !g.remedir && motivoDoQuadro(g) === "digita" && g.ultimoRender != null &&
        agora - g.ultimoRender < QUADRO_DO_DIGITAR) return;
    for (const m of g.mesas.values()) {
      if (m.viva && !parado && m.estado === "trabalhando" && m.agente.corpo.visible) posar(m, t);
      animarAcao(m, agora, parado);
      animarGesto(m, agora, parado);
      animarEmoticon(m, agora, parado);
    }
    for (const v of [...g.viagens]) {
      if (v.t0 === null) v.t0 = agora + v.espera - v.u * v.dur;
      if (parado) { terminarViagem(v); continue; }
      if (agora < v.t0) { v.andante.visible = false; v.etiqueta.hidden = true; v.esperou = true; anima = true; continue; }
      if (v.esperou) { v.esperou = false; v.andante.visible = true; v.etiqueta.hidden = !v.ida; }
      let u = (agora - v.t0) / v.dur;
      if (v.ida && u >= 1 && v.entrega == null) v.entrega = agora;
      if (v.entrega != null) {
        const k = (agora - v.entrega) / DURA_A_ENTREGA;
        if (k < 1) { animarEntrega(v, k, t); anima = true; continue; }
        fimDaEntrega(v);
        entregar(v); v.t0 = agora; u = 0;
      }
      if (!v.ida && u >= 1) { terminarViagem(v); continue; }
      v.u = u;
      andarAte(v, (v.ida ? u : 1 - u) * v.comp, t);
      anima = true;
    }
    if (g.giro) {
      const gi = g.giro;
      if (gi.t0 === null) gi.t0 = agora;
      const u = parado ? 1 : Math.min(1, (agora - gi.t0) / DURACAO_GIRO);
      g.anguloVisto = gi.de + (gi.para - gi.de) * suave(u);
      if (u >= 1) { g.giro = null; g.anguloVisto = gi.para; enquadrar(); } else { orientar(); anima = true; }
    }
    animarAspirador(g, agora, parado);
    animarAmbiente(g, t, parado);
    g.renderer.render(g.scene, g.camera);
    g.ultimoRender = agora;
    posicionarEtiquetas();
    if (!anima && (parado || !precisaDeQuadro(g))) pararDepoisDoQuadro();
  }
  function desenharFios(fios) {
    if (!S.fios || !S.fios.isConnected) {
      S.fios = el("div", "sl-fios");
      S.fios.setAttribute("aria-hidden", "true");
      S.camada.insertBefore(S.fios, S.camada.firstChild);
    }
    while (S.fios.children.length < fios.length) S.fios.append(el("i"));
    [...S.fios.children].forEach((n, k) => {
      const f = fios[k];
      n.hidden = !f;
      if (!f) return;
      const [x, y, px, py] = f;
      n.style.transform = "translate(" + Math.round(x) + "px," + Math.round(y) + "px) rotate(" +
        Math.atan2(py - y, px - x).toFixed(3) + "rad) scaleX(" + Math.round(Math.hypot(px - x, py - y)) + ")";
    });
  }
  function posicionarEtiquetas() {
    const g = S.g, v = g.v, itens = [...g.mesas.values(), ...g.salas, ...g.lotes, ...g.viagens];
    const balao = menuAberto && !S.menu.hidden && !S.menu.classList.contains(HubSite.t("t2461")) ? g.mesas.get(menuAberto) : null;
    if (g.remedir) {
      g.remedir = false;
      for (const it of itens) it.tam = [it.etiqueta.offsetWidth, it.etiqueta.offsetHeight];
      if (balao) S.menuTam = [S.menu.offsetWidth, S.menu.offsetHeight];
    }
    const fios = [];
    const salas = new Set(g.salas), andando = new Set(g.viagens), postas = [];
    if (!(MQ_ESTREITO && MQ_ESTREITO.matches)) postas.push({ x0: g.largura - 290, x1: g.largura, y0: 0, y1: 56 });
    const ordem = itens.map((it) => ({ it, y: v.copy(it[HubSite.t("t187")]).project(g.camera).y })).sort((a, b) => salas.has(b.it) - salas.has(a.it) || a.y - b.y);
    for (const { it } of ordem) {
      const [w, h] = it.tam || [0, 0];
      v.copy(it[HubSite.t("t187")]).project(g.camera);
      const px = (v.x + 1) / 2 * g.largura, py = (1 - v.y) / 2 * g.altura;
      const fora = !salas.has(it) && foraDoQuadro(px, py, g.largura, g.altura);
      it.etiqueta.style.visibility = fora ? "hidden" : "";
      if (fora) continue;
      let x = Math.min(Math.max(px, w / 2 + 4), g.largura - w / 2 - 4);
      let y = Math.min(Math.max(py, h + 4), g.altura - 4);
      const livre = (cx, cy) => cx - w / 2 >= 4 && cx + w / 2 <= g.largura - 4 && cy - h >= 4 && cy <= g.altura - 4
        && !postas.some((r) => cx - w / 2 < r.x1 + 3 && cx + w / 2 > r.x0 - 3 && cy - h < r.y1 + 2 && cy > r.y0 - 2);
      const fixa = w && !salas.has(it) && !andando.has(it);
      if (fixa && !livre(x, y)) {
        let melhor = null;
        for (let k = -4; k <= 12; k++) {
          for (let l = -14; l <= 14; l++) {
            const dy = k * 12, dx = l * 18, zz62 = Math.abs(dx) * 1.1 + (dy < 0 ? -dy * 2.5 : dy);
            if ((!melhor || zz62 < melhor[0]) && livre(x + dx, y - dy)) melhor = [zz62, x + dx, y - dy];
          }
        }
        if (melhor) { x = melhor[1]; y = melhor[2]; }
      }
      if (fixa && Math.hypot(x - px, y - py) > 8) fios.push([x, y, px, py]);
      if (w && !andando.has(it)) postas.push({ x0: x - w / 2, x1: x + w / 2, y0: y - h, y1: y });
      it.etiqueta.style.transform = "translate(" + Math.round(x) + "px," + Math.round(y) + HubSite.t("t2462");
    }
    if (itens.length) desenharFios(fios);
    if (balao) {
      const [w, h] = S.menuTam || [0, 0];
      v.copy(balao[HubSite.t("t187")]).project(g.camera);
      const px = (v.x + 1) / 2 * g.largura, py = (1 - v.y) / 2 * g.altura - ((balao.tam || [0, 0])[1] + 6);
      const x = Math.min(Math.max(px, w / 2 + 4), g.largura - w / 2 - 4);
      const y = Math.min(Math.max(py, h + 4), g.altura - 4);
      S.menu.style.transform = "translate(" + Math.round(x) + "px," + Math.round(y) + HubSite.t("t2462");
    }
  }
  window.Sala = { montar, atualizar, cenaDaSala, mudancas, fichaDaMesa, plantaDoEscritorio, rotaEntre, paginasDaPilha,
                  tarefasDaViagem, planejarViagens, zoomPreso, centroDoQuadro, centroNoPonto, pontoDaTela, foraDoQuadro, nomeCurto, nomeInteiro, [HubSite.t("t2467")]: zz75, modelosValidos,
                  NOME_DO_AGENTE, pausar, menuDoAgente, cicloDoComando, ESTADO_DA_SITUACAO, paletaDaSala, emoticonDoEstado,
                  precisaDeQuadro, rotaAte, rotaDePontos, pontoDeEntrega, rotaAteEntrega, giroParaQuemChega,
                  viagensEmCurso: () => (S.g ? S.g.viagens : []).map((v) => ({ de: v.de, para: v.para,
                    tipo: v.pl.tipo || "lote", ida: v.ida, passando: v.entrega != null, selo: !!(v.passe && v.passe.selo) })),
                  giroDaCadeira: (id) => { const m = S.g && S.g.mesas.get(id); return m && m.agente ? m.agente.corpo.rotation.y : null; },
                  momentosEmCurso: () => (S.g ? [...S.g.mesas.values()] : []).filter((m) => m.acao || m.gesto).map((m) => ({
                    id: m.id, tipo: (m.acao || m.gesto).tipo, [HubSite.t("t2465")]: !!(m.acao && m.acao[HubSite.t("t2465")]),
                    destino: m.acao && m.acao.destino ? { x: m.acao.destino.x, z: m.acao.destino.z, lado: m.acao.destino.lado } : null,
                    braco: m.dePe ? m.dePe.boneco.bracos[1].rotation.x : null, raquete: !!(m.dePe && m.dePe.raquete.visible) })),
                  mesaDoPingue: () => (S.g && S.g.bolinha ? { x: S.g.bolinha.position.x, y: S.g.bolinha.position.y, fase: S.g.bolinha.userData.fase,
                    raquetes: [...S.g.raquetes].map(([lado, r]) => [lado, r.visible]) } : null),
                  momento: (id, tipo) => !!(S.g && (tipo === "aspirador" ? iniciarAspirador()
                    : iniciarMomento(S.g.mesas.get(id), tipo))) };
})();
