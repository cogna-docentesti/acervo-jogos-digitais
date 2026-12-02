(function () {
  "use strict";

  var ACESSOS = [
    { id: "", nome: "Todos" },
    { id: "Navegador", nome: "Navegador" },
    { id: "Mobile", nome: "Mobile" },
    { id: "Download", nome: "Download" }
  ];
  var PLATAFORMAS = ["", "Web", "Android", "iOS", "Desktop"];

  var estado = { eixo: "", disc: "", acesso: "", plataforma: "", q: "" };
  var A = null;          // dados do acervo
  var discPorCodigo = {};
  var eixoPorId = {};

  function $(sel) { return document.querySelector(sel); }
  function el(tag, attrs, filhos) {
    var n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === "text") n.textContent = attrs[k];
      else if (k === "class") n.className = attrs[k];
      else n.setAttribute(k, attrs[k]);
    });
    (filhos || []).forEach(function (f) { n.appendChild(f); });
    return n;
  }
  function norm(s) {
    return (s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  }
  var CLASSE_ACESSO = {
    "Navegador": "acesso-Navegador",
    "Mobile": "acesso-Mobile",
    "Download leve": "acesso-Download-leve",
    "Download médio": "acesso-Download-medio"
  };
  function classeAcesso(a) { return CLASSE_ACESSO[a] || ""; }

  // ---------- filtro ----------
  function passa(j, ignorar) {
    if (ignorar !== "eixo" && estado.eixo && j.eixo !== estado.eixo) return false;
    if (ignorar !== "disc" && estado.disc && j.disciplinas.indexOf(estado.disc) < 0) return false;
    if (estado.acesso) {
      if (estado.acesso === "Download") { if (j.acesso.indexOf("Download") !== 0) return false; }
      else if (j.acesso !== estado.acesso) return false;
    }
    if (estado.plataforma && j.plataformas.indexOf(estado.plataforma) < 0) return false;
    if (estado.q) {
      var alvo = norm([j.nome, j.o_que_e, j.foco, j.feito_com, j.obs,
        j.disciplinas.map(function (d) { return d + " " + (discPorCodigo[d] || {}).nome; }).join(" ")].join(" "));
      var termos = norm(estado.q).split(/\s+/).filter(Boolean);
      for (var i = 0; i < termos.length; i++) if (alvo.indexOf(termos[i]) < 0) return false;
    }
    return true;
  }

  // ---------- URL ----------
  function lerURL() {
    var p = new URLSearchParams(location.search);
    estado.eixo = p.get("eixo") || "";
    estado.disc = (p.get("disciplina") || "").toUpperCase();
    estado.acesso = p.get("acesso") || "";
    estado.plataforma = p.get("plataforma") || "";
    estado.q = p.get("q") || "";
    if (estado.eixo && !eixoPorId[estado.eixo]) estado.eixo = "";
    if (estado.disc && !discPorCodigo[estado.disc]) estado.disc = "";
  }
  function urlAtual() {
    var p = new URLSearchParams();
    if (estado.disc) p.set("disciplina", estado.disc);
    if (estado.eixo) p.set("eixo", estado.eixo);
    if (estado.acesso) p.set("acesso", estado.acesso);
    if (estado.plataforma) p.set("plataforma", estado.plataforma);
    if (estado.q) p.set("q", estado.q);
    var s = p.toString();
    return location.origin + location.pathname + (s ? "?" + s : "") ;
  }
  function gravarURL() {
    try { history.replaceState(null, "", urlAtual() + "#resultados"); } catch (e) { /* preview sem history */ }
  }

  // ---------- render ----------
  var ICONES = {
    jogos: '<path d="M6.5 8h11A4.5 4.5 0 0 1 22 12.5v.5a4 4 0 0 1-7.2 2.4L14 14.5h-4l-.8.9A4 4 0 0 1 2 13v-.5A4.5 4.5 0 0 1 6.5 8z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
    web: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18" fill="none" stroke="currentColor" stroke-width="2"/>',
    eixos: '<path d="M12 3 3 8l9 5 9-5-9-5zM3 13l9 5 9-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
    disc: '<path d="M4 5h6a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H4zM20 5h-6a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h6z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>'
  };
  function icone(nome) {
    var s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    s.setAttribute("viewBox", "0 0 24 24");
    s.setAttribute("width", "18");
    s.setAttribute("height", "18");
    s.setAttribute("aria-hidden", "true");
    s.innerHTML = ICONES[nome];
    return s;
  }

  function renderNumeros() {
    var nav = A.jogos.filter(function (j) { return j.acesso === "Navegador"; }).length;
    var itens = [
      ["jogos", "Jogos", A.jogos.length],
      ["web", "No navegador", nav],
      ["eixos", "Eixos", A.eixos.length],
      ["disc", "Disciplinas", A.disciplinas.length]
    ];
    var ul = $("#numeros");
    ul.innerHTML = "";
    itens.forEach(function (it) {
      var li = el("li");
      li.appendChild(icone(it[0]));
      li.appendChild(document.createTextNode(it[1] + " "));
      li.appendChild(el("strong", { text: String(it[2]) }));
      ul.appendChild(li);
    });
  }

  function botaoDisc(d) {
    var n = A.jogos.filter(function (j) { return j.disciplinas.indexOf(d.codigo) >= 0 && passa(j, "disc"); }).length;
    var b = el("button", { type: "button", class: "disc", "aria-pressed": String(estado.disc === d.codigo), title: d.codigo + " · " + d.nome },
      [el("span", { text: d.nome }), el("span", { class: "n", text: String(n) })]);
    b.addEventListener("click", function () {
      estado.disc = estado.disc === d.codigo ? "" : d.codigo;
      atualizar(true);
      if (estado.disc) irParaResultados();
    });
    return b;
  }

  function renderMapa() {
    var g = $("#mapa-grid");
    g.innerHTML = "";
    var ac = el("div", { class: "sem sem-ac" }, [el("h3", { text: "Transversal" })]);
    A.disciplinas.filter(function (d) { return d.semestre === 0; }).forEach(function (d) { ac.appendChild(botaoDisc(d)); });
    g.appendChild(ac);
    for (var s = 1; s <= 5; s++) {
      var col = el("div", { class: "sem" });
      var h = el("h3", { text: s + "º semestre" });
      col.appendChild(h);
      var grupoAtual = null;
      A.disciplinas.filter(function (d) { return d.semestre === s; })
        .sort(function (a, b) { return (a.grupo ? 1 : 0) - (b.grupo ? 1 : 0); })
        .forEach(function (d) {
          if (d.grupo && d.grupo !== grupoAtual) { col.appendChild(el("p", { class: "grupo", text: d.grupo })); grupoAtual = d.grupo; }
          col.appendChild(botaoDisc(d));
        });
      g.appendChild(col);
    }
  }

  function renderEixos() {
    var box = $("#eixos");
    box.innerHTML = "";
    var todos = el("button", { type: "button", class: "eixo-btn", "aria-pressed": String(!estado.eixo) },
      [el("span", { text: "Todos" })]);
    todos.addEventListener("click", function () { estado.eixo = ""; atualizar(true); });
    box.appendChild(todos);
    A.eixos.forEach(function (e) {
      var n = A.jogos.filter(function (j) { return j.eixo === e.id && passa(j, "eixo"); }).length;
      var b = el("button", { type: "button", class: "eixo-btn", "aria-pressed": String(estado.eixo === e.id), title: e.nome },
        [el("span", { text: e.curto || e.nome }), el("span", { class: "q", text: String(n) })]);
      b.addEventListener("click", function () { estado.eixo = estado.eixo === e.id ? "" : e.id; atualizar(true); });
      box.appendChild(b);
    });
  }

  function renderSeg(id, opcoes, chave) {
    var box = $(id);
    box.innerHTML = "";
    opcoes.forEach(function (o) {
      var valor = typeof o === "string" ? o : o.id;
      var nome = typeof o === "string" ? (o || "Todas") : o.nome;
      var b = el("button", { type: "button", "aria-pressed": String(estado[chave] === valor), text: nome });
      b.addEventListener("click", function () { estado[chave] = valor; atualizar(true); });
      box.appendChild(b);
    });
  }

  function renderAtivos() {
    var box = $("#ativos");
    box.innerHTML = "";
    var itens = [];
    if (estado.disc) itens.push(["disc", "Disciplina: " + discPorCodigo[estado.disc].nome]);
    if (estado.eixo) itens.push(["eixo", "Eixo: " + eixoPorId[estado.eixo].nome]);
    if (estado.acesso) itens.push(["acesso", "Acesso: " + estado.acesso]);
    if (estado.plataforma) itens.push(["plataforma", "Plataforma: " + estado.plataforma]);
    if (estado.q) itens.push(["q", "Busca: " + estado.q]);
    itens.forEach(function (it) {
      var b = el("button", { type: "button", class: "chip-ativo", text: it[1], "aria-label": "Remover filtro " + it[1] });
      b.addEventListener("click", function () { estado[it[0]] = ""; if (it[0] === "q") $("#busca").value = ""; atualizar(true); });
      box.appendChild(b);
    });
    if (itens.length > 1) {
      var l = el("button", { type: "button", class: "limpar", text: "Limpar tudo" });
      l.addEventListener("click", function () { estado = { eixo: "", disc: "", acesso: "", plataforma: "", q: "" }; $("#busca").value = ""; atualizar(true); });
      box.appendChild(l);
    }
  }

  function renderCards(lista) {
    var box = $("#cards");
    box.innerHTML = "";
    var tpl = $("#tpl-card");
    if (!lista.length) {
      box.appendChild(el("p", { class: "vazio", text: "Nenhum jogo com esses filtros. Remova algum filtro acima." }));
      return;
    }
    lista.forEach(function (j) {
      var c = tpl.content.firstElementChild.cloneNode(true);
      var eixo = eixoPorId[j.eixo];
            c.id = "jogo-" + j.id;
      c.querySelector(".eixo-rotulo").textContent = (A.eixos.indexOf(eixo) + 1) + ". " + eixo.nome;
      var ac = c.querySelector(".acesso");
      ac.textContent = j.acesso;
      ac.className = "tag acesso " + classeAcesso(j.acesso);
      c.querySelector(".card-nome").textContent = j.nome;
      var meta = [j.plataformas.join(", "), j.modelo];
      if (j.feito_com) meta.push("Feito com " + j.feito_com);
      c.querySelector(".card-meta").textContent = meta.join(" · ");
      c.querySelector(".o-que-e").textContent = j.o_que_e;
      c.querySelector(".foco").textContent = j.foco;
      if (j.obs) { var av = c.querySelector(".aviso"); av.hidden = false; av.textContent = j.obs; }
      var ul = c.querySelector(".card-disc");
      j.disciplinas.forEach(function (cod) {
        var d = discPorCodigo[cod];
        var b = el("button", { type: "button", text: cod + " · S" + d.semestre, title: d.nome + (d.grupo ? " (" + d.grupo + ")" : ""), class: estado.disc === cod ? "ativa" : "" });
        b.addEventListener("click", function () { estado.disc = cod; atualizar(true); });
        ul.appendChild(el("li", null, [b]));
      });
      var a = c.querySelector(".btn-primario");
      a.href = j.link;
      a.textContent = j.acesso === "Navegador" ? "Jogar no navegador" : "Ver jogo";
      a.setAttribute("aria-label", a.textContent + ": " + j.nome);
      if (j.link_alt) { var alt = c.querySelector(".link-alt"); alt.hidden = false; alt.href = j.link_alt; }
      box.appendChild(c);
    });
  }

  var PRIOR = { "Navegador": 0, "Mobile": 1, "Download leve": 2, "Download médio": 3 };
  function ordenar(l) {
    return l.map(function (j, i) { return [j, i]; }).sort(function (a, b) {
      var ea = a[0].eixo.localeCompare(b[0].eixo);
      if (ea) return ea;
      var pa = (a[0].acesso in PRIOR ? PRIOR[a[0].acesso] : 9) - (b[0].acesso in PRIOR ? PRIOR[b[0].acesso] : 9);
      return pa || a[1] - b[1];
    }).map(function (x) { return x[0]; });
  }

  function atualizar(gravar) {
    var lista = ordenar(A.jogos.filter(function (j) { return passa(j); }));
    renderMapa();
    renderEixos();
    renderSeg("#acesso", ACESSOS, "acesso");
    renderSeg("#plataforma", PLATAFORMAS, "plataforma");
    renderAtivos();
    renderCards(lista);
    var t = "Jogos";
    if (estado.disc) t = discPorCodigo[estado.disc].nome;
    else if (estado.eixo) t = eixoPorId[estado.eixo].nome;
    $("#res-titulo").textContent = t;
    $("#res-eixo").textContent = estado.disc ? (discPorCodigo[estado.disc].semestre ? discPorCodigo[estado.disc].semestre + "º semestre" : "Transversal") + (estado.eixo ? " · " + eixoPorId[estado.eixo].nome : "") : (estado.eixo ? "Eixo " + (A.eixos.indexOf(eixoPorId[estado.eixo]) + 1) : "Todos os eixos");
    var navs = lista.filter(function (j) { return j.acesso === "Navegador"; }).length;
    $("#res-dica").textContent = lista.length + (lista.length === 1 ? " jogo" : " jogos") +
      (lista.length ? " · " + navs + " no navegador" : "");
    if (gravar) gravarURL();
  }

  function renderRoteiro() {
    var ol = $("#roteiro-lista");
    (A.roteiro || []).forEach(function (r) {
      var li = el("li");
      li.appendChild(el("strong", { text: r[0] }));
      li.appendChild(document.createTextNode(r[1]));
      ol.appendChild(li);
    });
    var f = $("#roteiro-form");
    if (A.config && A.config.formulario) {
      f.appendChild(document.createTextNode("Responda no formulário: "));
      f.appendChild(el("a", { href: A.config.formulario, target: "_blank", rel: "noopener", text: "abrir formulário" }));
    } else {
      f.textContent = "O link do formulário oficial pode ser configurado no campo config.formulario do arquivo de dados.";
    }
  }

  function irParaResultados(imediato) {
    var alvo = $("#resultados");
    var barra = document.querySelector(".painel-filtros");
    var y = alvo.getBoundingClientRect().top + window.scrollY - (barra && getComputedStyle(barra).position === "sticky" ? barra.offsetHeight : 0) - 8;
    window.scrollTo({ top: y, behavior: imediato ? "instant" : "smooth" });
  }

  function toast(msg) {
    var t = el("div", { class: "toast", role: "status", text: msg });
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 2200);
  }

  function copiar() {
    var u = urlAtual();
    function ok() { toast("Link copiado"); }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(u).then(ok, function () { prompt("Copie o link:", u); });
    } else { prompt("Copie o link:", u); }
  }

  function baixarCSV() {
    var lista = ordenar(A.jogos.filter(function (j) { return passa(j); }));
    var cab = ["EIXO", "DISCIPLINAS", "JOGO", "O QUE É", "FOCO DIDÁTICO", "LINK", "ACESSO", "PLATAFORMAS", "MODELO", "OBSERVAÇÕES"];
    function q(v) { return '"' + String(v || "").replace(/"/g, '""') + '"'; }
    var linhas = [cab.map(q).join(";")];
    lista.forEach(function (j) {
      linhas.push([
        eixoPorId[j.eixo].nome,
        j.disciplinas.map(function (d) { return discPorCodigo[d].nome; }).join(" | "),
        j.nome, j.o_que_e, j.foco, j.link, j.acesso, j.plataformas.join(", "), j.modelo, j.obs
      ].map(q).join(";"));
    });
    var blob = new Blob(["﻿" + linhas.join("\r\n")], { type: "text/csv;charset=utf-8" });
    var a = el("a", { href: URL.createObjectURL(blob), download: "acervo-jogos" + (estado.disc ? "-" + estado.disc : "") + ".csv" });
    document.body.appendChild(a); a.click(); a.remove();
  }

  function iniciar(dados) {
    A = dados;
    A.disciplinas.forEach(function (d) { discPorCodigo[d.codigo] = d; });
    A.eixos.forEach(function (e) { eixoPorId[e.id] = e; });
    lerURL();
    $("#busca").value = estado.q;
    var t;
    $("#busca").addEventListener("input", function (ev) {
      clearTimeout(t);
      t = setTimeout(function () { estado.q = ev.target.value.trim(); atualizar(true); }, 180);
    });
    $("#copiar").addEventListener("click", copiar);
    $("#csv").addEventListener("click", baixarCSV);
    var dt = A.verificado_em.split("-");
    $("#verificado").textContent = "Links e gratuidade verificados em " + dt[2] + "/" + dt[1] + "/" + dt[0] + ". Disponibilidade e preços podem mudar; confira antes da aula.";
    if (A.config && A.config.repo) $("#link-repo").href = A.config.repo;
    $("#exemplo-link").textContent = location.origin + location.pathname + "?disciplina=FIS";
    renderNumeros();
    renderRoteiro();
    atualizar(false);
    if (location.search) {
      if ("scrollRestoration" in history) history.scrollRestoration = "manual";
      var ir = function () { irParaResultados(true); };
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(ir); else setTimeout(ir, 50);
    }
  }

  if (window.ACERVO) iniciar(window.ACERVO);
  else fetch("acervo.json", { cache: "no-cache" })
    .then(function (r) { return r.json(); })
    .then(iniciar, function () {
      $("#cards").innerHTML = '<p class="vazio">Não foi possível carregar acervo.json. Abra o site por um servidor (GitHub Pages ou servidor local).</p>';
    });
})();
