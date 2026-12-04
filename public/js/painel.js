// Lógica do painel administrativo
// Seções: utilitários | carregar dados | tabelas | janela (novo/editar) | sair

const $ = (s) => document.querySelector(s);
const esc = (t) =>
  String(t).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const STATUS = ["Aberto", "Em Andamento", "Concluído"];
const classeStatus = (s) =>
  ({ "Em Andamento": "andamento", Concluído: "concluido" })[s] || "aberto";
const fmtKg = (n) =>
  n.toLocaleString("pt-BR", { maximumFractionDigits: 2 }) + " kg";
const vazio = (cols, txt) =>
  `<tr><td colspan="${cols}" class="vazio">${txt}</td></tr>`;

let dados = null,
  tipoDlg = null,
  editando = null;

// ---------- carregar dados ----------
async function carregar() {
  const r = await fetch("/api/admin/dados");
  if (r.status === 401) {
    location.href = "index.html";
    return;
  } // só o administrador entra
  dados = await r.json();
  const k = dados.kpis;

  $("#kChamados").textContent = k.chamados;
  $("#kAbertos").textContent = k.abertos;
  $("#kConcluidos").textContent = k.concluidos;
  $("#kKg").textContent = fmtKg(k.kg);
  $("#kMedia").textContent =
    (k.total_feedbacks ? k.media.toFixed(1) : "–") + " / 5.0";
  $("#kAval").textContent =
    `${k.total_feedbacks} ${k.total_feedbacks === 1 ? "avaliação" : "avaliações"}`;
  $("#kEmpresas").textContent = k.empresas;

  // ---------- tabelas ----------
  $("#tChamados tbody").innerHTML =
    dados.atendimentos
      .map(
        (a) => `
    <tr>
      <td class="id">#AT-${a.id}</td>
      <td><b>#${a.cadastro_id} - ${esc(a.cliente)}</b></td>
      <td>${esc(a.assunto)}</td>
      <td class="desc" title="${esc(a.descricao)}">${esc(a.descricao)}</td>
      <td><span class="status ${classeStatus(a.status)}">${esc(a.status)}</span></td>
      <td><a href="#" data-editar="${a.id}">Editar →</a></td>
    </tr>`,
      )
      .join("") || vazio(6, "Nenhum chamado registrado.");
  $("#infoChamados").textContent =
    `Exibindo ${dados.atendimentos.length} de ${k.chamados} chamados`;

  $("#tSust tbody").innerHTML =
    dados.indicadores
      .map(
        (i) => `
    <tr>
      <td class="id">#${i.id} / #PRJ-${i.projeto_id}</td>
      <td>${esc(i.material)}</td>
      <td class="verde-txt">${fmtKg(i.kg)}</td>
      <td>${i.data}</td>
    </tr>`,
      )
      .join("") || vazio(4, "Nenhum lançamento.");

  $("#tFeed tbody").innerHTML =
    dados.feedbacks
      .map(
        (f) => `
    <tr>
      <td><b>#${f.cadastro_id} - ${esc(f.cliente)}</b></td>
      <td><span class="estrela">★</span> ${f.nota}.0</td>
      <td class="desc" title="${esc(f.comentario || "")}">${f.comentario ? '"' + esc(f.comentario) + '"' : "–"}</td>
      <td>${f.data}</td>
    </tr>`,
      )
      .join("") || vazio(4, "Nenhum feedback ainda.");
}

// ---------- janela (novo / editar) ----------
const CAMPOS = {
  chamado: [
    ["cadastro_id", "Cliente", "select"],
    ["assunto", "Assunto", "text"],
    ["descricao", "Descrição do chamado", "textarea"],
    ["status", "Status", "select"],
  ],
  resina: [
    ["projeto_id", "Projeto (número)", "number"],
    ["material", "Material reaproveitado", "text"],
    ["kg", "Quantidade (kg)", "number"],
    ["data", "Data do registro", "date"],
  ],
};

function campoHtml([nome, rotulo, tipo], v) {
  const padrao =
    nome === "status"
      ? "Aberto"
      : nome === "data"
        ? new Date().toLocaleDateString("sv-SE")
        : "";
  const val = v[nome] ?? padrao;
  let el;
  if (tipo === "textarea") {
    el = `<textarea name="${nome}" maxlength="500" required>${esc(val)}</textarea>`;
  } else if (nome === "cadastro_id") {
    el = `<select name="${nome}" ${v.id ? "disabled" : ""} required>${dados.clientes
      .map(
        (c) =>
          `<option value="${c.id}" ${c.id == val ? "selected" : ""}>#${c.id} - ${esc(c.nome)}</option>`,
      )
      .join("")}</select>`;
  } else if (nome === "status") {
    el = `<select name="${nome}">${STATUS.map((s) => `<option ${s === val ? "selected" : ""}>${s}</option>`).join("")}</select>`;
  } else {
    el = `<input name="${nome}" type="${tipo}" value="${esc(val)}" ${tipo === "number" ? 'step="any" min="0"' : 'maxlength="150"'} required>`;
  }
  return `<label class="rotulo">${rotulo}${el}</label>`;
}

function abrirDialogo(tipo, v = {}) {
  tipoDlg = tipo;
  editando = v.id || null;
  $("#dlgTitulo").textContent =
    tipo === "resina"
      ? "Lançar resina reciclada"
      : editando
        ? `Editar atendimento #AT-${v.id}`
        : "Novo atendimento";
  $("#dlgCampos").innerHTML = CAMPOS[tipo].map((c) => campoHtml(c, v)).join("");
  $("#dlgMsg").textContent = "";
  $("#dlg").showModal();
}

$("#novoChamado").onclick = () => abrirDialogo("chamado");
$("#novaResina").onclick = () =>
  abrirDialogo("resina", { material: "Resina Reciclada" });
$("#dlgCancelar").onclick = () => $("#dlg").close();
$("#tChamados").onclick = (e) => {
  const a = e.target.closest("[data-editar]");
  if (!a) return;
  e.preventDefault();
  abrirDialogo(
    "chamado",
    dados.atendimentos.find((x) => x.id == a.dataset.editar),
  );
};

$("#fDlg").onsubmit = async (e) => {
  e.preventDefault();
  const fd = new FormData(e.target);
  if (editando) fd.append("id", editando);
  const msg = $("#dlgMsg");
  try {
    const r = await fetch(
      tipoDlg === "chamado"
        ? "/api/admin/atendimento"
        : "/api/admin/sustentabilidade",
      { method: "POST", body: fd },
    );
    if (r.status === 401) {
      location.href = "index.html";
      return;
    }
    const j = await r.json();
    if (j.ok) {
      $("#dlg").close();
      carregar();
    } else {
      msg.textContent = j.msg;
    }
  } catch {
    msg.textContent = "Não foi possível conectar ao servidor.";
  }
};

// ---------- sair ----------
$("#btnSair").onclick = async () => {
  await fetch("/api/logout", { method: "POST" });
  location.href = "index.html";
};

carregar();
