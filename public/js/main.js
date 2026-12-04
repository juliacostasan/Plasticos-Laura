// Lógica da página de login e cadastro
// Seções: atalhos | trocar tela | máscaras | envio ao servidor | login | cadastro | lembrar de mim

const $ = (s) => document.querySelector(s),
  card = $("#card");
const dig = (v) => v.replace(/\D/g, "");

// alterna entre login e cadastro
document.querySelectorAll("[data-go]").forEach(
  (a) =>
    (a.onclick = (e) => {
      e.preventDefault();
      card.classList.toggle("cad", a.dataset.go === "cad");
      $("#msgL").textContent = $("#msgC").textContent = "";
    }),
);

// máscaras
$("#cnpj").oninput = (e) => {
  e.target.value = dig(e.target.value)
    .slice(0, 14)
    .replace(/^(\d{2})(\d)/, "$1.$2")
    .replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3")
    .replace(/\.(\d{3})(\d)/, ".$1/$2")
    .replace(/(\d{4})(\d)/, "$1-$2");
};
$("#tel").oninput = (e) => {
  const d = dig(e.target.value).slice(0, 11);
  e.target.value =
    d.length < 3
      ? d
      : d.length < 7
        ? `(${d.slice(0, 2)}) ${d.slice(2)}`
        : d.length < 11
          ? `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`
          : `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
};

// envio ao servidor (Flask)
async function post(url, dados, btn, el) {
  btn.disabled = true;
  el.className = "msg";
  el.textContent = "Aguarde...";
  try {
    const r = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams(dados),
    });
    const j = await r.json();
    el.textContent = j.msg;
    el.className = "msg " + (j.ok ? "ok" : "err");
    return j;
  } catch {
    el.textContent = "Não foi possível conectar ao servidor.";
    el.className = "msg err";
  } finally {
    btn.disabled = false;
  }
}

$("#fLogin").onsubmit = async (e) => {
  e.preventDefault();
  const login = $("#login").value.trim(),
    senha = $("#senhaL").value;
  if (!login || !senha) {
    $("#msgL").textContent = "Preencha e-mail ou CNPJ e a senha.";
    $("#msgL").className = "msg err";
    return;
  }
  const j = await post("/api/login", { login, senha }, e.submitter, $("#msgL"));
  if (j && j.ok) {
    $("#lembrar").checked
      ? localStorage.setItem("login", login)
      : localStorage.removeItem("login");
    sessionStorage.setItem("usuario", j.nome);
    setTimeout(
      () => (location.href = j.admin ? "painel.html" : "feedback.html"),
      800,
    );
  }
};

$("#fCad").onsubmit = async (e) => {
  e.preventDefault();
  const msg = $("#msgC"),
    erro = (t) => {
      msg.textContent = t;
      msg.className = "msg err";
    };
  if (dig($("#cnpj").value).length !== 14) return erro("CNPJ incompleto.");
  if (dig($("#tel").value).length < 10) return erro("Telefone incompleto.");
  if ($("#senhaC").value.length < 8)
    return erro("A senha precisa ter ao menos 8 caracteres.");
  const j = await post(
    "/api/cadastro",
    {
      nome: $("#nome").value.trim(),
      cnpj: $("#cnpj").value,
      telefone: $("#tel").value,
      email: $("#email").value.trim(),
      senha: $("#senhaC").value,
    },
    e.submitter,
    msg,
  );
  if (j && j.ok) {
    $("#login").value = $("#email").value;
    e.target.reset();
    setTimeout(() => {
      card.classList.remove("cad");
      msg.textContent = "";
    }, 1500);
  }
};

// "lembrar de mim"
const salvo = localStorage.getItem("login");
if (salvo) {
  $("#login").value = salvo;
  $("#lembrar").checked = true;
}
