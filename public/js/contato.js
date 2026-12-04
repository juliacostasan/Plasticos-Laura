// Lógica da página de contato
// Seções: dados do cliente | envio da mensagem

const $ = (s) => document.querySelector(s);

// ---------- dados do cliente logado ----------
async function carregarPerfil() {
  const r = await fetch("/api/contato/perfil");
  if (!r.ok) {
    location.href = "index.html";
    return;
  } // sem login, volta para a tela de login
  const p = await r.json();
  $("#nome").value = p.nome;
  $("#telefone").value = p.telefone;
  $("#email").value = p.email;
}

// ---------- envio ----------
$("#fContato").onsubmit = async (e) => {
  e.preventDefault();
  const msg = $("#msg"),
    btn = e.submitter;
  btn.disabled = true;
  msg.className = "msg";
  msg.textContent = "Enviando...";
  try {
    const r = await fetch("/api/contato", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        assunto: $("#assunto").value.trim(),
        mensagem: $("#mensagem").value.trim(),
      }),
    });
    if (r.status === 401) {
      location.href = "index.html";
      return;
    }
    const j = await r.json();
    msg.textContent = j.msg;
    msg.className = "msg " + (j.ok ? "ok" : "err");
    if (j.ok) {
      $("#assunto").value = "";
      $("#mensagem").value = "";
    }
  } catch {
    msg.textContent = "Não foi possível conectar ao servidor.";
    msg.className = "msg err";
  } finally {
    btn.disabled = false;
  }
};

carregarPerfil();
