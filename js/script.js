/*
 * PLANEJAMENTO DO SCRIPT — PAINEL DE DESENVOLVIMENTO PESSOAL
 * Tema: Organização pessoal, hábitos diários, metas de estudo e bem-estar.
 * Entrada: Array inicial de 5+ atividades/hábitos e novos registros via formulário, busca e filtros.
 * Processamento: Classificação de nível de esforço/prioridade, filtragem dinâmica e cálculo de métricas com map, filter e reduce.
 * Saída: Renderização segura no DOM via createElement/textContent e atualização dinâmica do resumo e gráfico SVG.
 */

// Lista inicial de 5 itens com 3+ propriedades cada (array de objetos do tema)
let atividades = [
  { id: 1, titulo: "Estudar Lógica e JavaScript por 1 hora", categoria: "Estudos", pontos: 30, prioridade: "Alta", concluida: true },
  { id: 2, titulo: "Beber 2,5 litros de água ao longo do dia", categoria: "Saúde", pontos: 15, prioridade: "Alta", concluida: true },
  { id: 3, titulo: "Treino de musculação e cardio", categoria: "Saúde", pontos: 25, prioridade: "Média", concluida: false },
  { id: 4, titulo: "Atualizar portfólio e commits no GitHub", categoria: "Carreira", pontos: 20, prioridade: "Alta", concluida: false },
  { id: 5, titulo: "Praticar 10 minutos de leitura e reflexão", categoria: "Bem-estar", pontos: 10, prioridade: "Baixa", concluida: false }
];

// Referências dos elementos do DOM
const listaAtividadesEl = document.getElementById("lista-atividades");
const formAtividadeEl = document.getElementById("form-atividade");
const buscaInputEl = document.getElementById("busca-item");
const filtroCategoriaEl = document.getElementById("filtro-categoria");
const resumoTextoEl = document.getElementById("resumo-texto");
const statTotalEl = document.getElementById("stat-total");
const statConcluidasEl = document.getElementById("stat-concluidas");
const statPendentesEl = document.getElementById("stat-pendentes");
const anelProgressoEl = document.getElementById("anel-progresso");
const textoPercentualSvgEl = document.getElementById("texto-percentual-svg");
const btnAlternarDicasEl = document.getElementById("btn-alternar-dicas");
const painelDicasEl = document.getElementById("painel-dicas");
const btnMenuMobileEl = document.getElementById("btn-menu-mobile");
const navbarEl = document.querySelector(".navbar");

/**
 * Função 1: Classifica a pontuação da atividade usando switch e estruturas condicionais (if / else if / else).
 * Demonstra uso de escopo local com const/let.
 */
function classificarAtividade(pontos, prioridade) {
  const valorNumerico = Number(pontos);
  let nivelEsforco = "";

  if (valorNumerico >= 25) {
    nivelEsforco = "Alto impacto";
  } else if (valorNumerico >= 15) {
    nivelEsforco = "Impacto moderado";
  } else {
    nivelEsforco = "Hábito rápido";
  }

  let seloPrioridade = "";
  switch (prioridade) {
    case "Alta":
      seloPrioridade = "Prioridade Máxima";
      break;
    case "Média":
      seloPrioridade = "Prioridade Normal";
      break;
    default:
      seloPrioridade = "Prioridade Leve";
      break;
  }

  return `${nivelEsforco} • ${seloPrioridade}`;
}

/**
 * Função 2: Processa as métricas gerais usando filter, map, reduce e laço for...of com acumulador.
 */
function calcularResumo(lista) {
  const total = lista.length;
  const concluidasLista = lista.filter((item) => item.concluida);
  const concluidas = concluidasLista.length;
  const pendentes = total - concluidas;

  // Uso de map + reduce para somar os pontos concluídos
  const pontosConcluidos = concluidasLista
    .map((item) => Number(item.pontos))
    .reduce((acumulador, valor) => acumulador + valor, 0);

  // Uso de for...of com acumulador para somar o total de pontos possíveis
  let pontosTotais = 0;
  for (const item of lista) {
    pontosTotais += Number(item.pontos);
  }

  const percentual = pontosTotais > 0 ? Math.round((pontosConcluidos / pontosTotais) * 100) : 0;

  return {
    total,
    concluidas,
    pendentes,
    pontosConcluidos,
    pontosTotais,
    percentual
  };
}

/**
 * Atualiza a área de resumo e o gráfico SVG responsivo.
 */
function atualizarResumoVisual() {
  const metricas = calcularResumo(atividades);

  statTotalEl.textContent = String(metricas.total);
  statConcluidasEl.textContent = String(metricas.concluidas);
  statPendentesEl.textContent = String(metricas.pendentes);
  resumoTextoEl.textContent = `Você conquistou ${metricas.pontosConcluidos} de ${metricas.pontosTotais} pontos hoje (${metricas.percentual}%).`;

  // Atualiza o círculo SVG (perímetro 2 * PI * 50 = 314.16)
  const circunferencia = 314.16;
  const offset = circunferencia - (metricas.percentual / 100) * circunferencia;
  anelProgressoEl.style.strokeDashoffset = String(offset);
  textoPercentualSvgEl.textContent = `${metricas.percentual}%`;
}

/**
 * Renderiza a lista filtrada no DOM utilizando apenas createElement e textContent (sem innerHTML).
 */
function renderizarAtividades() {
  const termoBusca = buscaInputEl.value.trim().toLowerCase();
  const categoriaSelecionada = filtroCategoriaEl.value;

  const filtradas = atividades.filter((item) => {
    const correspondeTexto = item.titulo.toLowerCase().includes(termoBusca);
    const correspondeCategoria = categoriaSelecionada === "Todas" || item.categoria === categoriaSelecionada;
    return correspondeTexto && correspondeCategoria;
  });

  // Limpa os nós filhos existentes de forma segura usando while
  while (listaAtividadesEl.firstChild) {
    listaAtividadesEl.removeChild(listaAtividadesEl.firstChild);
  }

  if (filtradas.length === 0) {
    const avisoVazio = document.createElement("li");
    avisoVazio.className = "item-atividade";
    avisoVazio.textContent = "Nenhuma atividade encontrada para o filtro selecionado.";
    listaAtividadesEl.appendChild(avisoVazio);
    return;
  }

  filtradas.forEach((item) => {
    const li = document.createElement("li");
    li.className = item.concluida ? "item-atividade concluida" : "item-atividade";
    li.dataset.id = String(item.id);

    const topo = document.createElement("div");
    topo.className = "item-topo";

    const badge = document.createElement("span");
    badge.className = "badge-categoria";
    badge.textContent = item.categoria;

    const pontosEl = document.createElement("span");
    pontosEl.className = "item-meta";
    pontosEl.textContent = `${item.pontos} pts`;

    topo.appendChild(badge);
    topo.appendChild(pontosEl);

    const tituloEl = document.createElement("h3");
    tituloEl.className = "item-titulo";
    tituloEl.textContent = item.titulo;

    const classificacaoEl = document.createElement("p");
    classificacaoEl.className = "item-meta";
    classificacaoEl.textContent = classificarAtividade(item.pontos, item.prioridade);

    const acoes = document.createElement("div");
    acoes.className = "item-acoes";

    const btnConcluir = document.createElement("button");
    btnConcluir.type = "button";
    btnConcluir.className = "btn-acao btn-concluir";
    btnConcluir.dataset.acao = "concluir";
    btnConcluir.setAttribute("aria-pressed", String(item.concluida));
    btnConcluir.textContent = item.concluida ? "Concluída ✓" : "Concluir";

    const btnExcluir = document.createElement("button");
    btnExcluir.type = "button";
    btnExcluir.className = "btn-acao btn-excluir";
    btnExcluir.dataset.acao = "excluir";
    btnExcluir.textContent = "Excluir";

    acoes.appendChild(btnConcluir);
    acoes.appendChild(btnExcluir);

    li.appendChild(topo);
    li.appendChild(tituloEl);
    li.appendChild(classificacaoEl);
    li.appendChild(acoes);

    listaAtividadesEl.appendChild(li);
  });
}

// Evento de envio do formulário para adicionar novo item
formAtividadeEl.addEventListener("submit", (evento) => {
  evento.preventDefault();

  const tituloInput = document.getElementById("titulo-item");
  const categoriaInput = document.getElementById("categoria-item");
  const pontosInput = document.getElementById("pontos-item");
  const prioridadeInput = document.getElementById("prioridade-item");

  const novoItem = {
    id: Date.now(),
    titulo: tituloInput.value.trim(),
    categoria: categoriaInput.value,
    pontos: Number(pontosInput.value),
    prioridade: prioridadeInput.value,
    concluida: false
  };

  atividades.unshift(novoItem);
  formAtividadeEl.reset();
  document.getElementById("pontos-item").value = "20";

  renderizarAtividades();
  atualizarResumoVisual();
});

// Delegação de eventos na lista criada por JavaScript (funciona para itens existentes e novos)
listaAtividadesEl.addEventListener("click", (evento) => {
  const botao = evento.target.closest("button[data-acao]");
  if (!botao) return;

  const cardItem = botao.closest(".item-atividade");
  if (!cardItem) return;

  const idItem = Number(cardItem.dataset.id);
  const acao = botao.dataset.acao;

  if (acao === "concluir") {
    atividades = atividades.map((item) =>
      item.id === idItem ? { ...item, concluida: !item.concluida } : item
    );
  } else if (acao === "excluir") {
    atividades = atividades.filter((item) => item.id !== idItem);
  }

  renderizarAtividades();
  atualizarResumoVisual();
});

// Eventos de busca e filtro em tempo real
buscaInputEl.addEventListener("input", renderizarAtividades);
filtroCategoriaEl.addEventListener("change", renderizarAtividades);

// Botão acessível com aria-expanded funcionando pelo teclado e clique
btnAlternarDicasEl.addEventListener("click", () => {
  const expandido = btnAlternarDicasEl.getAttribute("aria-expanded") === "true";
  btnAlternarDicasEl.setAttribute("aria-expanded", String(!expandido));
  painelDicasEl.hidden = expandido;
  btnAlternarDicasEl.textContent = expandido ? "Mostrar Dicas de Foco" : "Ocultar Dicas de Foco";
});

// Menu mobile acessível
btnMenuMobileEl.addEventListener("click", () => {
  const aberto = navbarEl.classList.toggle("aberta");
  btnMenuMobileEl.setAttribute("aria-expanded", String(aberto));
});

// Inicialização da página
renderizarAtividades();
atualizarResumoVisual();