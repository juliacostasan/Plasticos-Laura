// Lógica da página de feedback
// Seções: dados fixos | usuário logado | notas (estrelas) | foto | resumo | envio

const $ = (s) => document.querySelector(s);
const DESCRICAO = {
  1: "Ruim",
  2: "Regular",
  3: "Bom",
  4: "Muito bom",
  5: "Excelente",
};
const LIMITE_FOTO = 5 * 1024 * 1024;
const esc = (t) =>
  t.replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const estrelas = (n) => "★".repeat(n) + "☆".repeat(5 - n);
const notaAtual = () =>
  +document.querySelector("input[name=nota]:checked").value;
const aviso = (txt, tipo = "") => {
  $("#msg").textContent = txt;
  $("#msg").className = "msg " + tipo;
};

// ---------- usuário logado ----------
async function carregarUsuario() {
  const r = await fetch("/api/me");
  if (!r.ok) {
    location.href = "index.html";
    return;
  } // sem login, volta para a tela de login
  const u = await r.json();
  $("#cliente").value = `#${u.id} - ${u.nome}`;
}

// ---------- notas ----------
function atualizarNotas() {
  const sel = notaAtual();
  document.querySelectorAll(".nota span").forEach((s, i) => {
    const n = i + 1;
    s.textContent =
      n === sel ? `${"★".repeat(n)} ${n} (${DESCRICAO[n]})` : `★ ${n}`;
  });
}

function montarNotas() {
  const caixa = $("#notas");
  for (let n = 1; n <= 5; n++) {
    caixa.insertAdjacentHTML(
      "beforeend",
      `<label class="nota"><input type="radio" name="nota" value="${n}"${n === 5 ? " checked" : ""}><span></span></label>`,
    );
  }
  caixa.onchange = atualizarNotas;
  atualizarNotas();
}

// ---------- foto (pré-visualização e última foto enviada) ----------
const imagem = $("#foto-img"),
  textoFoto = $("#foto-texto");
let previa = null;

const fotoEnviada = () => `/api/feedback/foto?t=${Date.now()}`; // sempre busca a mais recente
imagem.onload = () => {
  imagem.hidden = false;
  textoFoto.hidden = true;
};
imagem.onerror = () => {
  imagem.hidden = true;
  textoFoto.hidden = false;
}; // ainda não há foto

$("#foto").onchange = (e) => {
  if (previa) URL.revokeObjectURL(previa);
  const arquivo = e.target.files[0];
  if (!arquivo) {
    imagem.src = fotoEnviada();
    return;
  }
  if (arquivo.size > LIMITE_FOTO) {
    e.target.value = "";
    aviso("A foto pode ter no máximo 5 MB.", "err");
    return;
  }
  aviso("");
  previa = URL.createObjectURL(arquivo);
  imagem.src = previa; // aparece na hora, antes de enviar
};

// ---------- resumo (média + recentes) ----------
async function carregarResumo() {
  const j = await (await fetch("/api/feedback/resumo")).json();
  if (!j.ok) return;

  $("#media").textContent = j.total
    ? j.media.toFixed(1).replace(".", ",")
    : "–";
  $("#estrelasMedia").textContent = estrelas(Math.round(j.media));
  $("#total").textContent = j.total
    ? `Baseado em ${j.total} ${j.total === 1 ? "avaliação" : "avaliações"} de clientes`
    : "Ainda não há avaliações.";

  $("#recentes").innerHTML = j.recentes.length
    ? j.recentes
        .map(
          (f) => `
        <article class="recente">
          <div class="recente-topo">
            <span class="nota-tag ${f.nota >= 5 ? "alta" : ""}">NOTA ${f.nota}.0</span>
            <span class="data-rec">${f.data}</span>
          </div>
          <p>"${esc(f.comentario)}"</p>
        </article>`,
        )
        .join("")
    : '<p class="vazio">Nenhum comentário ainda.</p>';
}

// ---------- envio ----------
$("#fFeedback").onsubmit = async (e) => {
  e.preventDefault();
  const btn = e.submitter;
  btn.disabled = true;
  aviso("Enviando...");

  const dados = new FormData(); // FormData permite enviar o arquivo junto
  dados.append("nota", notaAtual());
  dados.append("comentario", $("#comentario").value.trim());
  const arquivo = $("#foto").files[0];
  if (arquivo) dados.append("foto", arquivo);

  try {
    const r = await fetch("/api/feedback", { method: "POST", body: dados });
    if (r.status === 401) {
      location.href = "index.html";
      return;
    }
    const j = await r.json();
    aviso(j.msg, j.ok ? "ok" : "err");
    if (j.ok) {
      $("#comentario").value = "";
      $("#foto").value = "";
      imagem.src = fotoEnviada();
      carregarResumo();
    }
  } catch {
    aviso("Não foi possível conectar ao servidor.", "err");
  } finally {
    btn.disabled = false;
  }
};

// ---------- início ----------
$("#data").value = new Date().toLocaleString("pt-BR").replace(",", ""); // a data real é gravada pelo servidor
montarNotas();
carregarUsuario();
carregarResumo();
imagem.src = fotoEnviada();
