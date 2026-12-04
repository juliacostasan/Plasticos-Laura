// Pega os botoes de filtro e os cards da pagina de perfis
const botoes = document.querySelectorAll('.btn-filtro');
const produtos = document.querySelectorAll('.item-perfil');

// Funcao que mostra somente os cards da categoria clicada
function filtrarPerfis(categoria) {
  // Atualiza qual botao fica azul
  for (let i = 0; i < botoes.length; i++) {
    botoes[i].classList.remove('ativo');
    if (botoes[i].getAttribute('data-categoria') === categoria) {
      botoes[i].classList.add('ativo');
    }
  }

  // Esconde ou mostra cada card
  for (let i = 0; i < produtos.length; i++) {
    const catCard = produtos[i].getAttribute('data-categoria');

    if (categoria === 'todos' || catCard === categoria) {
      if (produtos[i].classList.contains('destaque-industrial')) {
        produtos[i].style.display = 'grid';
      } else {
        produtos[i].style.display = 'flex';
      }
    } else {
      produtos[i].style.display = 'none';
    }
  }
}

// Clique nos botoes
for (let i = 0; i < botoes.length; i++) {
  botoes[i].addEventListener('click', function () {
    const cat = this.getAttribute('data-categoria');
    filtrarPerfis(cat);
  });
}

// Se o usuario veio da home clicando em "Ver mais", filtra automatico
const endereco = window.location.search;
if (endereco.includes('cat=')) {
  const catInicial = endereco.split('cat=')[1].split('&')[0];
  filtrarPerfis(catInicial);
}
