// Menu e rodapé compartilhados pelas páginas do cliente.
// Cada página informa quem ela é em <body data-pagina="..."> para marcar o item ativo.

const MENU = [
  ["Início", "inicio.html", "inicio"],
  ["A Empresa", "empresa.html", "empresa"],
  ["Perfis Plásticos", "perfis.html", "perfis"],
  ["Sob Medida", "medida.html", "medida"],
  ["Contato", "contato.html", "contato"],
  ["Feedback", "feedback.html", "feedback"],
];

const atual = document.body.dataset.pagina;

document.getElementById("topo").innerHTML = `
  <a class="marca" href="inicio.html">PLÁSTICOS LUARA</a>
  <nav>
    ${MENU.map(([nome, link, id]) => `<a href="${link}"${id === atual ? ' class="ativo"' : ""}>${nome}</a>`).join("")}
  </nav>
  <a class="btn-area" href="index.html">Área do Cliente</a>`;

document.getElementById("rodape").innerHTML = `
  <div class="rodape-grade">
    <div>
      <h4>PLÁSTICOS LUARA</h4>
      <p>Extrusão de perfis termoplásticos em Guarulhos - SP.</p>
    </div>
    <div>
      <h4>Páginas</h4>
      <a href="inicio.html">Início</a><a href="empresa.html">A Empresa</a><a href="perfis.html">Perfis Plásticos</a><a href="medida.html">Sob Medida</a><a href="contato.html">Contato</a>
    </div>
    <div>
      <h4>Contato</h4>
      <p>Rua Rosa, 17 - Guarulhos - SP</p>
      <p>Tel: (11) 2358-8749</p>
      <a class="mail" href="mailto:vendas@plasticoluara.com">vendas@plasticoluara.com</a>
    </div>
  </div>
  <p class="copy">© 2026 Plásticos Luara. Todos os direitos reservados.</p>`;
