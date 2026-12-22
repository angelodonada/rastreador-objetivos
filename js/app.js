/**
 * Progresso semanal
 * ------------------------------------------------------------------
 * Objetivos e progresso ficam no localStorage do navegador.
 *  - rastreador-objetivos:goals     lista de objetivos
 *  - rastreador-objetivos:progress  marcações da semana atual (zera toda segunda)
 */
(function () {
  "use strict";

  /* ---------- Constantes ---------- */
  var K_GOALS = "rastreador-objetivos:goals";
  var K_PROG = "rastreador-objetivos:progress";
  var DAYS = ["DOM", "SEG", "TER", "QUA", "QUI", "SEX", "SÁB"];

  var ICONS = {
    treino:     ["Treino", '<path d="M4 9v6M7 7v10M17 7v10M20 9v6M7 12h10"/>'],
    corrida:    ["Corrida", '<circle cx="15" cy="5" r="2"/><path d="M6 20l3-5 3 2M9 15l2-4 3 1 2 4M11 11l-2-2 3-3"/>'],
    estudo:     ["Estudo", '<path d="M4 6h6a2 2 0 0 1 2 2v11a2 2 0 0 0-2-2H4zM20 6h-6a2 2 0 0 0-2 2v11a2 2 0 0 1 2-2h6z"/>'],
    idioma:     ["Idioma", '<path d="M4 6h10v7H9l-3 3v-3H4z"/><path d="M14 10h6v7h-2v2l-2-2h-2"/>'],
    codigo:     ["Código", '<path d="M8 8l-4 4 4 4M16 8l4 4-4 4M14 5l-4 14"/>'],
    agua:       ["Água", '<path d="M12 4c3 4 6 6.5 6 10.5a6 6 0 0 1-12 0C6 10.5 9 8 12 4z"/>'],
    comida:     ["Comida", '<path d="M7 4v6a2 2 0 0 0 2 2 2 2 0 0 0 2-2V4M9 12v8M17 20V4c-2 1-3 4-3 8h3"/>'],
    sono:       ["Sono", '<path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z"/>'],
    prospeccao: ["Prospecção", '<path d="M20 4L4 11l6 2.5L12.5 20z"/><path d="M10 13.5L20 4"/>'],
    email:      ["E-mail", '<rect x="4" y="6" width="16" height="12" rx="2"/><path d="M4 7l8 6 8-6"/>'],
    chamada:    ["Ligação", '<path d="M7 4h3l1.5 4.5-2 1.5a10 10 0 0 0 4.5 4.5l1.5-2L20 14v3a2 2 0 0 1-2 2A15 15 0 0 1 5 6a2 2 0 0 1 2-2z"/>'],
    reuniao:    ["Reunião", '<circle cx="9" cy="8" r="3"/><path d="M4 19a5 5 0 0 1 10 0"/><circle cx="16.5" cy="9" r="2.5"/><path d="M15 14a4.5 4.5 0 0 1 5 5"/>'],
    tarefa:     ["Tarefa", '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 12l3 3 5-6"/>'],
    dinheiro:   ["Dinheiro", '<circle cx="12" cy="12" r="8"/><path d="M14.5 9.5h-3.8a1.2 1.2 0 0 0 0 2.5h2.6a1.2 1.2 0 0 1 0 2.5H9.5M12 7.5v9"/>'],
    compras:    ["Compras", '<path d="M3 4h2.5l2.5 11h10L20 7H6.5"/><circle cx="9" cy="19" r="1.5"/><circle cx="17" cy="19" r="1.5"/>'],
    vendas:     ["Vendas", '<path d="M5 19V12M12 19V5M19 19v-6M4 19h16"/>'],
    foto:       ["Foto", '<rect x="4" y="6" width="16" height="13" rx="2"/><circle cx="12" cy="12.5" r="3.5"/><path d="M9 6l1.5-2h3L15 6"/>'],
    carro:      ["Carro", '<path d="M4 14l2-5h12l2 5v4H4zM4 14h16"/><path d="M7 18v1M17 18v1"/>'],
    musica:     ["Música", '<path d="M9 17V6l10-2v11"/><circle cx="6.5" cy="17" r="2.5"/><circle cx="16.5" cy="15" r="2.5"/>'],
    saude:      ["Saúde", '<path d="M12 19s-7-4.4-7-9.5A3.8 3.8 0 0 1 12 7a3.8 3.8 0 0 1 7 2.5C19 14.6 12 19 12 19z"/>'],
    calendario: ["Agenda", '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>'],
    projeto:    ["Projeto", '<path d="M4 7a2 2 0 0 1 2-2h4l2 2h6a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/>'],
    casa:       ["Casa", '<path d="M4 11l8-7 8 7M6 10v10h12V10M10 20v-5h4v5"/>'],
    alvo:       ["Alvo", '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/>']
  };

  var SVG_CLOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';
  var SVG_TRASH = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>';
  var SVG_GRIP = '<svg viewBox="0 0 12 18" aria-hidden="true"><circle cx="3" cy="3" r="1.6"/><circle cx="9" cy="3" r="1.6"/><circle cx="3" cy="9" r="1.6"/><circle cx="9" cy="9" r="1.6"/><circle cx="3" cy="15" r="1.6"/><circle cx="9" cy="15" r="1.6"/></svg>';

  /* ---------- Utilidades ---------- */
  function $(id) { return document.getElementById(id); }

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  function iconTile(key, size) {
    var d = el("div", "ico " + size);
    d.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICONS[key][1] + "</svg>";
    return d;
  }

  function uid() {
    return "g" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }

  function load(key) {
    try { var v = localStorage.getItem(key); return v ? JSON.parse(v) : null; }
    catch (e) { return null; }
  }
  function save(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* armazenamento cheio ou bloqueado */ }
  }

  /* ---------- Semana ---------- */
  // A semana começa no domingo
  function weekStart() {
    var d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - d.getDay());
    return d;
  }
  function weekKey() {
    var d = weekStart();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function weekLabel() {
    var s = weekStart(), e = new Date(s);
    e.setDate(s.getDate() + 6);
    var f = function (d) { return String(d.getDate()).padStart(2, "0") + "/" + String(d.getMonth() + 1).padStart(2, "0"); };
    return f(s) + " - " + f(e);
  }

  /* ---------- Validação ---------- */
  function validate(data) {
    if (!Array.isArray(data)) throw new Error("Lista de objetivos inválida.");
    return data.map(function (g, i) {
      if (!g || typeof g.nome !== "string" || !g.nome.trim()) throw new Error("Objetivo " + (i + 1) + ": dê um nome.");
      var v = Number(g.vezes);
      if (!isFinite(v) || v < 1 || v > 99) throw new Error("“" + g.nome.trim() + "”: use uma meta de 1 a 99 vezes por semana.");
      return {
        id: (typeof g.id === "string" && g.id) ? g.id : g.nome.trim(),
        nome: g.nome.trim(),
        descricao: typeof g.descricao === "string" ? g.descricao : "",
        vezes: Math.round(v),
        icone: ICONS[g.icone] ? g.icone : "alvo"
      };
    });
  }

  /* ---------- Estado ---------- */
  var goals;
  try { goals = validate(load(K_GOALS) || []); } catch (e) { goals = []; }

  var prog = load(K_PROG);
  if (!prog || prog.week !== weekKey() || typeof prog.checks !== "object" || !prog.checks) {
    prog = { week: weekKey(), checks: {}, done: {} };
  }
  if (!prog.done) prog.done = {};

  function row(g) {
    var r = prog.checks[g.id];
    if (!Array.isArray(r) || r.length !== 7) r = [0, 0, 0, 0, 0, 0, 0];
    r = r.map(function (v) { return typeof v === "number" ? v : (v ? 1 : 0); });
    prog.checks[g.id] = r;
    return r;
  }
  function saveProg() { save(K_PROG, prog); }

  /* ---------- Lista de objetivos (linhas com colunas por dia) ---------- */
  function render() {
    $("weekLabel").textContent = weekLabel();
    var grid = $("grid"); grid.innerHTML = "";
    var colhead = $("colhead"); colhead.innerHTML = "";
    var today = new Date().getDay(), tot = 0, got = 0, fin = 0;

    // Cabeçalho das colunas e dica só aparecem quando há objetivos
    $("colhead").parentNode.hidden = !goals.length;
    document.querySelector(".content-head .hint").hidden = !goals.length;

    DAYS.forEach(function (lb, i) {
      colhead.appendChild(el("span", i === today ? "today" : null, lb));
    });

    if (!goals.length) {
      grid.appendChild(el("div", "empty empty-full", "Nenhum objetivo ainda. Toque em “Gerenciar objetivos” para criar o primeiro."));
    }

    goals.forEach(function (g) {
      var r = row(g);
      var sum = r.reduce(function (a, b) { return a + b; }, 0);
      var flag = !!prog.done[g.id];
      var complete = flag || sum >= g.vezes;
      var n = flag ? g.vezes : sum;
      tot += g.vezes;
      got += Math.min(n, g.vezes);
      if (complete) fin++;

      var card = el("article", "card" + (complete ? " complete" : ""));

      // Zona 1: ícone, nome, progresso e descrição
      var head = el("div", "head");
      head.appendChild(iconTile(g.icone, "sm"));
      var txt = el("div", "txt");
      var titleRow = el("div", "title-row");
      titleRow.appendChild(el("h2", null, g.nome));
      titleRow.appendChild(el("span", "tag", "Concluído"));
      txt.appendChild(titleRow);
      var meta = el("div", "meta");
      meta.innerHTML = SVG_CLOCK;
      var progress = el("span", "count", n + " / " + g.vezes);
      progress.appendChild(el("small", null, "nesta semana · " + g.vezes + (g.vezes === 1 ? " vez" : " vezes") + " por semana"));
      meta.appendChild(progress);
      txt.appendChild(meta);
      if (g.descricao) txt.appendChild(el("p", null, g.descricao));
      head.appendChild(txt);
      card.appendChild(head);

      // Zona 2: dias da semana (colunas fixas)
      var days = el("div", "days");
      DAYS.forEach(function (lb, i) {
        var v = r[i];
        var cell = el("div", "day" + (v ? " on" : "") + (i === today ? " today" : ""));

        var box = el("button", "box", v === 0 ? "" : (v === 1 ? "✓" : String(v)));
        box.type = "button";
        box.disabled = flag;
        box.setAttribute("aria-label", "Somar 1 em " + g.nome + ", " + lb + " (atual: " + v + ")");
        box.addEventListener("click", function () { if (flag) return; r[i]++; saveProg(); render(); });

        var minus = el("button", "minus", "−");
        minus.type = "button";
        minus.disabled = flag;
        minus.setAttribute("aria-label", "Tirar 1 de " + g.nome + ", " + lb);
        minus.addEventListener("click", function () { if (flag) return; if (r[i] > 0) { r[i]--; saveProg(); render(); } });

        cell.appendChild(box);
        cell.appendChild(el("span", null, lb));
        cell.appendChild(minus);
        days.appendChild(cell);
      });
      card.appendChild(days);

      // Zona 3: ações com posição fixa (o botão principal nunca some)
      var panel = el("div", "panel");
      var main;
      if (flag) {
        main = el("button", "btn sm", "Reabrir");
        main.addEventListener("click", function () { delete prog.done[g.id]; saveProg(); render(); });
      } else if (sum >= g.vezes) {
        main = el("button", "btn sm done-btn", "Concluído");
        main.disabled = true;
      } else {
        main = el("button", "btn sm primary", "Marcar como concluído");
        main.addEventListener("click", function () {
          for (var i = 0; i < 7; i++) r[i] = Math.max(r[i], 1);
          prog.done[g.id] = true;
          saveProg(); render();
        });
      }
      main.type = "button";
      main.classList.add("act-main");
      panel.appendChild(main);

      var resetBtn = el("button", "btn sm act-reset", "Resetar");
      resetBtn.type = "button";
      resetBtn.disabled = !(sum > 0 || flag);
      resetBtn.addEventListener("click", function () {
        prog.checks[g.id] = [0, 0, 0, 0, 0, 0, 0];
        delete prog.done[g.id];
        saveProg(); render();
      });
      panel.appendChild(resetBtn);
      card.appendChild(panel);

      grid.appendChild(card);
    });

    // Resumo lateral: anel, concluídos, marcações e faltantes
    var pct = tot ? Math.round(got / tot * 100) : 0;
    $("pct").textContent = pct + "%";
    var C = 2 * Math.PI * 52, ring = $("ring");
    ring.style.strokeDasharray = C;
    ring.style.strokeDashoffset = C * (1 - pct / 100);
    $("statDone").textContent = goals.length ? fin + " de " + goals.length : "0";
    $("statMarks").textContent = got + " / " + tot;
    $("statLeft").textContent = tot - got;
  }

  /* ---------- Menu de gerenciamento ----------
     Criar, excluir e reordenar valem na hora.
     Editar trabalha num rascunho, gravado só pelo botão Salvar do editor. */
  var openIdx = -1, editDraft = null, drag = null, armAll = null;
  var list = $("menuList");

  function commit() {
    var ids = {};
    goals.forEach(function (g) { ids[g.id] = 1; });
    Object.keys(prog.checks).forEach(function (k) { if (!ids[k]) delete prog.checks[k]; });
    Object.keys(prog.done).forEach(function (k) { if (!ids[k]) delete prog.done[k]; });
    save(K_GOALS, goals);
    saveProg();
    render();
    drawMenu();
  }

  function editor() {
    var d = editDraft;
    var ed = el("div", "edit");
    var form = el("div", "form");
    var err = el("div", "err");
    err.setAttribute("aria-live", "polite");

    // Nome
    var fName = el("div", "full");
    var lName = el("label", null, "Nome");
    var inName = el("input"); inName.type = "text"; inName.maxLength = 60; inName.value = d.nome;
    inName.id = "f-nome-" + d.id; lName.htmlFor = inName.id;
    inName.addEventListener("input", function () { d.nome = inName.value; });
    fName.appendChild(lName); fName.appendChild(inName); form.appendChild(fName);

    // Descrição
    var fDesc = el("div", "full");
    var lDesc = el("label", null, "Descrição (opcional)");
    var inDesc = el("input"); inDesc.type = "text"; inDesc.maxLength = 140; inDesc.value = d.descricao;
    inDesc.id = "f-desc-" + d.id; lDesc.htmlFor = inDesc.id;
    inDesc.addEventListener("input", function () { d.descricao = inDesc.value; });
    fDesc.appendChild(lDesc); fDesc.appendChild(inDesc); form.appendChild(fDesc);

    // Meta semanal (stepper sem setinhas nativas)
    var fMeta = el("div");
    var lMeta = el("span", "lbl", "Meta semanal");
    var stepper = el("div", "stepper");
    var minusBtn = el("button", null, "−");
    var inMeta = el("input"); inMeta.type = "number"; inMeta.min = 1; inMeta.max = 99; inMeta.value = d.vezes;
    inMeta.setAttribute("aria-label", "Vezes por semana");
    var plusBtn = el("button", null, "+");
    minusBtn.type = plusBtn.type = "button";
    minusBtn.setAttribute("aria-label", "Diminuir meta");
    plusBtn.setAttribute("aria-label", "Aumentar meta");

    function setMeta(v) { d.vezes = v; inMeta.value = v; }
    minusBtn.addEventListener("click", function () { setMeta(Math.max(1, d.vezes - 1)); });
    plusBtn.addEventListener("click", function () { setMeta(Math.min(99, d.vezes + 1)); });
    inMeta.addEventListener("input", function () {
      var v = parseInt(inMeta.value, 10);
      if (v >= 1 && v <= 99) d.vezes = v;
    });
    inMeta.addEventListener("blur", function () { inMeta.value = d.vezes; });

    stepper.appendChild(minusBtn); stepper.appendChild(inMeta); stepper.appendChild(plusBtn);
    fMeta.appendChild(lMeta); fMeta.appendChild(stepper);
    fMeta.appendChild(el("div", "stepper-note", "vezes por semana"));
    form.appendChild(fMeta);

    // Ícone
    var fIcon = el("div", "full");
    var lIcon = el("span", "lbl", "Ícone");
    var picker = el("div", "picker");
    Object.keys(ICONS).forEach(function (key) {
      var pick = el("button", "pick");
      pick.type = "button";
      pick.title = ICONS[key][0];
      pick.setAttribute("aria-pressed", d.icone === key ? "true" : "false");
      pick.appendChild(iconTile(key, "xs"));
      pick.appendChild(el("span", null, ICONS[key][0]));
      pick.addEventListener("click", function () { d.icone = key; drawMenu(); });
      picker.appendChild(pick);
    });
    fIcon.appendChild(lIcon); fIcon.appendChild(picker); form.appendChild(fIcon);

    ed.appendChild(form);
    ed.appendChild(err);

    // Ações do editor
    var actions = el("div", "row");
    var cancel = el("button", "btn sm ghost", "Cancelar"); cancel.type = "button";
    cancel.addEventListener("click", function () { openIdx = -1; editDraft = null; drawMenu(); });
    var saveBtn = el("button", "btn sm primary", "Salvar"); saveBtn.type = "button";
    saveBtn.addEventListener("click", function () {
      try {
        goals[openIdx] = validate([d])[0];
        openIdx = -1; editDraft = null;
        commit();
      } catch (e) { err.textContent = e.message; }
    });
    actions.appendChild(cancel); actions.appendChild(saveBtn);
    ed.appendChild(actions);
    return ed;
  }

  function drawMenu() {
    list.innerHTML = "";
    $("delAll").style.visibility = goals.length ? "visible" : "hidden";
    if (!goals.length) list.appendChild(el("div", "empty", "Nenhum objetivo ainda. Clique em “+ Novo objetivo” no rodapé para criar o primeiro."));

    goals.forEach(function (g, i) {
      var item = el("div", "item" + (i === openIdx ? " open" : ""));
      item.dataset.i = i;
      var sum = el("div", "sum");

      var grip = el("button", "grip");
      grip.type = "button";
      grip.innerHTML = SVG_GRIP;
      grip.title = "Arraste para reordenar";
      grip.setAttribute("aria-label", "Arrastar para reordenar " + g.nome);
      grip.addEventListener("pointerdown", function (e) { startDrag(e, item, grip); });

      var text = el("div", "t");
      text.appendChild(el("b", null, g.nome));
      text.appendChild(el("span", null, g.vezes + " por semana"));

      sum.appendChild(grip);
      sum.appendChild(iconTile(g.icone, "sm"));
      sum.appendChild(text);

      var editBtn = el("button", "btn sm", i === openIdx ? "Fechar" : "Editar"); editBtn.type = "button";
      editBtn.addEventListener("click", function () {
        if (openIdx === i) { openIdx = -1; editDraft = null; }
        else { openIdx = i; editDraft = Object.assign({}, goals[i]); }
        drawMenu();
      });

      var trash = el("button", "trash"); trash.type = "button";
      trash.innerHTML = SVG_TRASH;
      trash.title = "Excluir";
      trash.setAttribute("aria-label", "Excluir " + g.nome);
      trash.addEventListener("click", function () {
        goals.splice(i, 1);
        if (openIdx === i) { openIdx = -1; editDraft = null; }
        else if (openIdx > i) openIdx--;
        commit();
      });

      sum.appendChild(editBtn);
      sum.appendChild(trash);
      item.appendChild(sum);

      if (i === openIdx && editDraft) item.appendChild(editor());
      list.appendChild(item);
    });
  }

  /* ---------- Arrastar para reordenar (mouse, toque e caneta) ---------- */
  function startDrag(e, item, grip) {
    if (e.button !== undefined && e.button !== 0) return;
    e.preventDefault();
    try { grip.setPointerCapture(e.pointerId); } catch (err) { /* ignorado */ }
    drag = { el: item, id: e.pointerId };
    item.classList.add("dragging");
  }

  function onMove(e) {
    if (!drag || e.pointerId !== drag.id) return;
    var others = [].filter.call(list.querySelectorAll(".item"), function (x) { return x !== drag.el; });
    var target = null;
    for (var k = 0; k < others.length; k++) {
      var r = others[k].getBoundingClientRect();
      if (e.clientY < r.top + r.height / 2) { target = others[k]; break; }
    }
    if (target) {
      if (drag.el.nextSibling !== target) list.insertBefore(drag.el, target);
    } else if (list.lastElementChild !== drag.el) {
      list.appendChild(drag.el);
    }
  }

  function onUp(e) {
    if (!drag || e.pointerId !== drag.id) return;
    var order = [].map.call(list.querySelectorAll(".item"), function (x) { return +x.dataset.i; });
    var old = goals.slice();
    goals = order.map(function (k) { return old[k]; });
    openIdx = openIdx >= 0 ? order.indexOf(openIdx) : -1;
    drag.el.classList.remove("dragging");
    drag = null;
    commit();
  }

  list.addEventListener("pointermove", onMove);
  list.addEventListener("pointerup", onUp);
  list.addEventListener("pointercancel", onUp);

  /* ---------- Modais ---------- */
  function open(id) { $(id).classList.add("open"); }
  function close(id) { $(id).classList.remove("open"); }

  function resetDelAll() {
    if (armAll) { clearTimeout(armAll); armAll = null; }
    $("delAll").textContent = "Excluir todos";
  }
  function closeMenu() {
    openIdx = -1; editDraft = null;
    resetDelAll();
    close("editOv");
  }

  $("editBtn").addEventListener("click", function () {
    openIdx = -1; editDraft = null;
    resetDelAll(); drawMenu(); open("editOv");
  });
  $("closeMenu").addEventListener("click", closeMenu);

  $("addGoal").addEventListener("click", function () {
    var ng = { id: uid(), nome: "Novo objetivo", descricao: "", vezes: 3, icone: "alvo" };
    goals = goals.concat([ng]);
    openIdx = goals.length - 1;
    editDraft = Object.assign({}, ng);
    commit();
    var input = document.getElementById("f-nome-" + ng.id);
    if (input) { input.focus(); input.select(); }
  });

  // Excluir todos pede uma segunda confirmação (caixas do navegador não funcionam aqui)
  $("delAll").addEventListener("click", function () {
    var btn = $("delAll");
    if (!armAll) {
      btn.textContent = "Confirmar exclusão";
      armAll = setTimeout(function () { armAll = null; btn.textContent = "Excluir todos"; }, 3500);
      return;
    }
    resetDelAll();
    goals = []; prog.checks = {}; prog.done = {};
    openIdx = -1; editDraft = null;
    commit();
  });

  $("clearBtn").addEventListener("click", function () { open("clearOv"); });
  $("clearNo").addEventListener("click", function () { close("clearOv"); });
  $("clearYes").addEventListener("click", function () {
    prog = { week: weekKey(), checks: {}, done: {} };
    try { localStorage.removeItem(K_PROG); } catch (e) { /* ignorado */ }
    close("clearOv");
    render();
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { close("clearOv"); closeMenu(); }
  });
  [].forEach.call(document.querySelectorAll(".overlay"), function (overlay) {
    overlay.addEventListener("click", function (e) {
      if (e.target !== overlay) return;
      if (overlay.id === "editOv") closeMenu(); else overlay.classList.remove("open");
    });
  });

  render();
})();
