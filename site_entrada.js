(function () {
  "use strict";
  const CONFIG = window.HUB_CONFIG || {};
  const PASTAS = { estado: null, pedidos: null };
  let textos = null, dono = false, aberto = false;
  const $ = (id) => document.getElementById(id);
  function mensagem(texto, erro) {
    const p = $("site-login-msg");
    p.textContent = texto || "";
    p.classList.toggle("erro", erro === true);
  }
  function carregarScript(src) {
    return new Promise((ok, falha) => {
      const s = document.createElement("script");
      s.src = src;
      s.onload = () => ok();
      s.onerror = () => falha(new Error("o arquivo " + src + " não carregou"));
      document.head.append(s);
    });
  }
  function t(chave) {
    if (!textos || !(chave in textos)) throw new Error("texto " + chave + " ausente no arquivo de textos do site");
    return textos[chave];
  }
  function semPedidos(est) {
    if (est && typeof est === "object") est.pedidos_disponiveis = [];
    return est;
  }
  function aviso(nome) {
    const s = document.createElement("section"), h = document.createElement("h2"), p = document.createElement("p");
    s.className = "h-bloco";
    p.className = "h-msg sinal";
    h.textContent = nome;
    p.textContent = "Esta aba continua no Hub atual até o servidor passar a calcular estes dados. As outras abas já funcionam aqui.";
    s.append(h, p);
    return s;
  }
  window.HubSite = { t: t, pastas: PASTAS, semPedidos: semPedidos, aviso: aviso, MOTIVO: window.LoginGoogle.MOTIVO_LEITURA };
  window.Operacao = { montar: (host) => { host.replaceChildren(aviso("Operação")); },
    resumo: async () => ({ estado: "no_hub_atual" }) };
  async function salvar(arquivo) {
    const url = URL.createObjectURL(new Blob([arquivo.data], { type: "text/plain;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = arquivo.filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  }
  const PONTES = { user: { isOwner: async () => dono, id: async () => null }, downloads: { save: salvar } };
  window.claude = { use: async (nome) => PONTES[nome] || null };
  async function abrir() {
    const achado = await window.DriveInv._acharEstado(CONFIG.arquivo_estado);
    if (!achado) {
      window.LoginGoogle.sair();
      throw new Error("esta conta não tem acesso ao Hub no Google Drive: peça acesso a quem cuida do Hub ou entre com outra conta");
    }
    PASTAS.estado = achado.pasta;
    dono = achado.dono;
    const arq = await window.DriveInv.listar(achado.pasta, CONFIG.textos);
    if (!arq.length) throw new Error("os textos desta versão do site ainda não estão no Drive (" + CONFIG.textos + ")");
    textos = await window.DriveInv.lerJson(arq[0].id);
    document.querySelectorAll("[data-t]").forEach((no) => { no.textContent = t(no.getAttribute("data-t")); });
    $("site-login").hidden = true;
    $("site-app").hidden = false;
    try { await carregarScript("hub.js"); }
    catch (e) { $("site-app").hidden = true; $("site-login").hidden = false; throw e; }
    aberto = true;
  }
  async function entrar() {
    const botoes = [$("site-entrar"), $("site-reentrar")];
    botoes.forEach((b) => { b.disabled = true; });
    mensagem("Esperando o Google…");
    try {
      await window.LoginGoogle.entrar();
      if (aberto) {
        $("site-vencido").hidden = true;
        $("hub-atualizar").click();
      } else {
        mensagem("Abrindo o Hub…");
        await abrir();
      }
    } catch (e) {
      const texto = window.DriveInv.explicar(e);
      mensagem("Não deu para entrar: " + texto + ".", true);
      $("site-vencido-msg").textContent = "Não deu para entrar: " + texto + ".";
    } finally { botoes.forEach((b) => { b.disabled = false; }); }
  }
  $("site-so-leitura").textContent = "Só leitura: pedidos, aprovações e comandos continuam no Hub atual.";
  $("site-entrar").addEventListener("click", entrar);
  $("site-reentrar").addEventListener("click", entrar);
  function vencido() {
    if (!aberto) return;
    $("site-vencido-msg").textContent = "A sua sessão do Google venceu: os números na tela são da última leitura.";
    $("site-vencido").hidden = false;
  }
  (async () => {
    $("site-entrar").disabled = true;
    try {
      if (!CONFIG.client_id) throw Object.assign(new Error("sem client id"), { code: "sem_client_id" });
      if (!window.google) await carregarScript("https://accounts.google.com/gsi/client").catch(() => {});
      window.LoginGoogle.configurar(CONFIG.client_id, vencido);
      $("site-entrar").disabled = false;
    } catch (e) { mensagem("Sem acesso por enquanto: " + window.DriveInv.explicar(e) + ".", true); }
  })();
})();
