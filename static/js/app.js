
/* =========================================================
   KMA-DIAG
   NAVEGAÇÃO + QUESTIONÁRIO + RESULTADOS
   + DIAGNÓSTICO IA + PLANO DE MELHORIA
========================================================= */


/* =========================
   1. QUESTÕES
========================= */

const questions = [
    {
        dimension: "Liderança e estratégia",
        text: "A organização possui uma estratégia definida para gerir, preservar e partilhar o conhecimento, apoiada pela liderança?"
    },
    {
        dimension: "Cultura e pessoas",
        text: "Os colaboradores partilham regularmente conhecimentos, experiências e boas práticas entre si?"
    },
    {
        dimension: "Processos",
        text: "A organização documenta e organiza conhecimentos, procedimentos e experiências importantes para evitar a perda de informação?"
    },
    {
        dimension: "Tecnologia",
        text: "A organização dispõe de ferramentas tecnológicas adequadas para armazenar, localizar e partilhar conhecimento?"
    },
    {
        dimension: "Aprendizagem e melhoria",
        text: "A organização promove formação, aprendizagem contínua e utilização das experiências adquiridas para melhorar o trabalho?"
    },
    {
        dimension: "Cultura e pessoas",
        text: "Quando um colaborador adquire conhecimento importante, esse conhecimento é transmitido ou partilhado com os restantes membros da organização?"
    },
    {
        dimension: "Processos",
        text: "A organização utiliza o conhecimento e as experiências anteriores para tomar decisões, resolver problemas e melhorar os seus processos?"
    }
];


/* =========================
   2. ESCALA DE AVALIAÇÃO
========================= */

const scale = [
    { value: 1, label: "Muito insuficiente" },
    { value: 2, label: "Insuficiente" },
    { value: 3, label: "Moderado" },
    { value: 4, label: "Bom" },
    { value: 5, label: "Excelente" }
];


/* =========================
   3. ESTADO DA APLICAÇÃO
========================= */

let currentPage = "home";
let currentQuestion = 0;

let answers = Array(questions.length).fill(null);

let assessmentCompleted = false;

let diagnosisData = null;
let diagnosisLoading = false;

let improvementData = null;
let improvementLoading = false;


/* =========================
   4. ELEMENTOS PRINCIPAIS
========================= */

const pageTitle = document.getElementById("pageTitle");

const homeView = document.getElementById("homeView");
const assessmentView = document.getElementById("assessmentView");
const resultsView = document.getElementById("resultsView");
const diagnosisView = document.getElementById("diagnosisView");
const improvementView = document.getElementById("improvementView");

const resultsContent = document.getElementById("resultsContent");
const assessmentContent = document.getElementById("assessmentContent");

const navigationItems = document.querySelectorAll(".nav-item");

const startButton = document.getElementById("startButton");


/* =========================
   5. PÁGINAS
========================= */

const pages = {

    home: {
        title: "Início",
        view: homeView
    },

    assessment: {
        title: "Avaliação",
        view: assessmentView
    },

    results: {
        title: "Resultados",
        view: resultsView
    },

    diagnosis: {
        title: "Diagnóstico IA",
        view: diagnosisView
    },

    improvement: {
        title: "Plano de melhoria",
        view: improvementView
    }

};


/* =========================
   6. NAVEGAÇÃO
========================= */

function navigateTo(page) {

    if (!pages[page]) return;

    const restrictedPages = [
        "results",
        "diagnosis",
        "improvement"
    ];

    if (restrictedPages.includes(page) && !assessmentCompleted) {

        page = "assessment";

    }

    currentPage = page;


    /* Esconde todas as páginas */

    Object.values(pages).forEach(pageData => {

        if (pageData.view) {

            pageData.view.hidden = true;

        }

    });


    /* Mostra a página seleccionada */

    if (pages[currentPage].view) {

        pages[currentPage].view.hidden = false;

    }


    /* Actualiza o título */

    if (pageTitle) {

        pageTitle.textContent = pages[currentPage].title;

    }


    /* Actualiza a sidebar */

    navigationItems.forEach(item => {

        item.classList.remove("active");

        if (item.dataset.page === currentPage) {

            item.classList.add("active");

        }

    });


    /* Renderização das páginas */

    if (currentPage === "assessment") {

        renderQuestion();

    }

    if (currentPage === "results") {

        renderResults();

    }

    if (currentPage === "diagnosis") {

        renderDiagnosis();

    }

    if (currentPage === "improvement") {

        renderImprovement();

    }

}


/* =========================
   7. EVENTOS DA SIDEBAR
========================= */

navigationItems.forEach(item => {

    item.addEventListener("click", function(event) {

        event.preventDefault();

        const page = this.dataset.page;

        navigateTo(page);

    });

});


/* =========================
   8. BOTÃO INICIAR AVALIAÇÃO
========================= */

if (startButton) {

    startButton.addEventListener("click", function() {

        navigateTo("assessment");

    });

}


/* =========================================================
   9. RENDERIZAR QUESTIONÁRIO
========================================================= */

function renderQuestion() {

    if (!assessmentContent) return;


    /* Ecrã de conclusão */

    if (assessmentCompleted) {

        renderCompletion();

        return;

    }


    const question = questions[currentQuestion];

    const progress = ((currentQuestion + 1) / questions.length) * 100;


    assessmentContent.innerHTML = `

        <div class="kma-survey-container">

            <div class="kma-survey-header">

                <div>

                    <span class="kma-survey-brand">
                        KMA-DIAG
                    </span>

                    <h2>
                        Avaliação da Gestão do Conhecimento
                    </h2>

                </div>

                <button
                    class="kma-close-btn"
                    id="exitAssessment"
                    title="Voltar à página inicial"
                >
                    &times;
                </button>

            </div>


            <div class="kma-progress-info">

                <span>
                    Pergunta ${currentQuestion + 1} de ${questions.length}
                </span>

                <span>
                    ${Math.round(progress)}%
                </span>

            </div>


            <div class="kma-progress-bar">

                <div
                    class="kma-progress-fill"
                    style="width: ${progress}%"
                ></div>

            </div>


            <div class="kma-question-content">

                <span class="kma-dimension-label">
                    ${question.dimension}
                </span>


                <h3>
                    ${question.text}
                </h3>


                <p class="kma-question-instruction">
                    Seleccione a opção que melhor representa
                    a realidade da organização.
                </p>


                <div class="kma-options">

                    ${scale.map(option => `

                        <button
                            class="kma-option ${
                                answers[currentQuestion] === option.value
                                ? "selected"
                                : ""
                            }"
                            data-value="${option.value}"
                        >

                            <span class="kma-option-number">
                                ${option.value}
                            </span>

                            <span class="kma-option-label">
                                ${option.label}
                            </span>

                        </button>

                    `).join("")}

                </div>

            </div>


            <div class="kma-survey-footer">

                <button
                    class="kma-navigation-btn kma-prev"
                    id="prevQuestion"
                    ${currentQuestion === 0 ? "disabled" : ""}
                >

                    ← Anterior

                </button>


                <button
                    class="kma-navigation-btn kma-next"
                    id="nextQuestion"
                    ${answers[currentQuestion] === null ? "disabled" : ""}
                >

                    ${
                        currentQuestion === questions.length - 1
                        ? "Concluir avaliação"
                        : "Próxima →"
                    }

                </button>

            </div>

        </div>

    `;


    /* Selecção de respostas */

    assessmentContent
        .querySelectorAll(".kma-option")
        .forEach(button => {

            button.addEventListener("click", function() {

                answers[currentQuestion] = Number(this.dataset.value);

                renderQuestion();

            });

        });


    /* Botão anterior */

    const prevButton = document.getElementById("prevQuestion");

    prevButton.addEventListener("click", function() {

        if (currentQuestion > 0) {

            currentQuestion--;

            renderQuestion();

        }

    });


    /* Botão próxima */

    const nextButton = document.getElementById("nextQuestion");

    nextButton.addEventListener("click", function() {

        if (answers[currentQuestion] === null) return;


        if (currentQuestion < questions.length - 1) {

            currentQuestion++;

            renderQuestion();

        } else {

            completeAssessment();

        }

    });


    /* Sair da avaliação */

    const exitButton = document.getElementById("exitAssessment");

    exitButton.addEventListener("click", function() {

        navigateTo("home");

    });

}


/* =========================================================
   10. CONCLUIR A AVALIAÇÃO
========================================================= */

function completeAssessment() {

    const unanswered = answers.some(answer => answer === null);

    if (unanswered) return;


    assessmentCompleted = true;

    diagnosisData = null;
    improvementData = null;

    renderCompletion();

}


/* =========================================================
   11. ECRÃ DE CONCLUSÃO
========================================================= */

function renderCompletion() {

    assessmentContent.innerHTML = `

        <div class="kma-survey-container kma-completion">

            <div class="kma-completion-icon">
                ✓
            </div>


            <span class="kma-survey-brand">
                KMA-DIAG
            </span>


            <h2>
                Avaliação concluída!
            </h2>


            <p>

                Todas as ${questions.length} perguntas foram respondidas.

                A avaliação foi concluída com sucesso.
                As respostas estão prontas para a análise
                e geração dos resultados.

            </p>


            <button
                class="kma-navigation-btn kma-next"
                id="reviewAnswers"
            >

                Rever respostas

            </button>


            <button
                class="kma-navigation-btn kma-prev"
                id="viewResults"
            >

                Ir para resultados

            </button>


            <button
                class="kma-navigation-btn kma-prev"
                id="exitCompleted"
            >

                Voltar à página inicial

            </button>

        </div>

    `;


    /* Rever respostas */

    document.getElementById("reviewAnswers")
        .addEventListener("click", function() {

            assessmentCompleted = false;

            diagnosisData = null;
            improvementData = null;

            currentQuestion = 0;

            navigateTo("assessment");

        });


    /* Ir para resultados */

    document.getElementById("viewResults")
        .addEventListener("click", function() {

            navigateTo("results");

        });


    /* Voltar à página inicial */

    document.getElementById("exitCompleted")
        .addEventListener("click", function() {

            navigateTo("home");

        });

}


/* =========================================================
   12. MOTOR DE CÁLCULO DOS RESULTADOS
========================================================= */

function calculateResults() {

    const dimensions = {

        "Liderança e estratégia":
            answers[0],

        "Cultura e pessoas":
            (answers[1] + answers[5]) / 2,

        "Processos":
            (answers[2] + answers[6]) / 2,

        "Tecnologia":
            answers[3],

        "Aprendizagem e melhoria":
            answers[4]

    };


    /* Média global */

    const dimensionValues = Object.values(dimensions);

    const globalAverage = dimensionValues.reduce(
        (total, value) => total + value,
        0
    ) / dimensionValues.length;


    /* Percentagem */

    const maturityPercentage =
        ((globalAverage - 1) / 4) * 100;


    /* Nível de maturidade */

    let maturityLevel;


    if (globalAverage <= 1.80) {

        maturityLevel = "Muito baixo";

    }

    else if (globalAverage <= 2.60) {

        maturityLevel = "Baixo";

    }

    else if (globalAverage <= 3.40) {

        maturityLevel = "Moderado";

    }

    else if (globalAverage <= 4.20) {

        maturityLevel = "Alto";

    }

    else {

        maturityLevel = "Muito alto";

    }


    return {

        dimensions,

        globalAverage,

        maturityPercentage,

        maturityLevel

    };

}


/* =========================================================
   13. APRESENTAÇÃO DOS RESULTADOS
========================================================= */

function renderResults() {

    if (!resultsContent) return;


    if (!assessmentCompleted) {

        navigateTo("assessment");

        return;

    }


    const results = calculateResults();

    const dimensionEntries = Object.entries(results.dimensions);


    resultsContent.innerHTML = `

        <div class="kma-results-container">


            <div class="kma-results-header">

                <div>

                    <span class="kma-survey-brand">
                        KMA-DIAG
                    </span>

                    <h2>
                        Resultados da avaliação
                    </h2>

                    <p>
                        Análise da maturidade da Gestão do Conhecimento
                        na organização.
                    </p>

                </div>

            </div>


            <div class="kma-global-result">


                <div class="kma-global-score">

                    <span class="kma-score-label">
                        Pontuação global
                    </span>


                    <h3>
                        ${results.globalAverage.toFixed(2)}
                        <small>/ 5</small>
                    </h3>


                    <p>
                        ${results.maturityPercentage.toFixed(1)}%
                        de maturidade
                    </p>

                </div>


                <div class="kma-maturity-level">

                    <span>
                        Nível de maturidade
                    </span>


                    <h3>
                        ${results.maturityLevel}
                    </h3>

                </div>


            </div>


            <div class="kma-dimensions-results">


                <h3>
                    Resultados por dimensão
                </h3>


                <div class="kma-dimensions-list">


                    ${dimensionEntries.map(([name, score]) => `

                        <div class="kma-dimension-result">


                            <div class="kma-dimension-info">

                                <span class="kma-dimension-name">
                                    ${name}
                                </span>


                                <span class="kma-dimension-score">
                                    ${score.toFixed(2)} / 5
                                </span>

                            </div>


                            <div class="kma-dimension-progress">

                                <div
                                    class="kma-dimension-progress-fill"
                                    style="width: ${
                                        ((score - 1) / 4) * 100
                                    }%"
                                ></div>

                            </div>


                        </div>

                    `).join("")}


                </div>


            </div>


            <div class="kma-results-actions">


                <button
                    class="kma-navigation-btn kma-prev"
                    id="backToHomeResults"
                >

                    ← Página inicial

                </button>


                <button
                    class="kma-navigation-btn kma-next"
                    id="goToDiagnosis"
                >

                    Continuar para diagnóstico IA →

                </button>


            </div>


        </div>

    `;


    /* Página inicial */

    document.getElementById("backToHomeResults")
        .addEventListener("click", function() {

            navigateTo("home");

        });


    /* Diagnóstico IA */

    document.getElementById("goToDiagnosis")
        .addEventListener("click", function() {

            navigateTo("diagnosis");

        });

}


/* =========================================================
   14. DIAGNÓSTICO IA
========================================================= */


/* =========================
   14.1 ESCAPE DE HTML
========================= */

function escapeHTML(value) {

    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");

}


/* =========================
   14.2 FORMATAR LISTAS
========================= */

function formatList(items) {

    if (!Array.isArray(items)) {

        if (typeof items === "string") {

            return `<p>${escapeHTML(items)}</p>`;

        }

        return "<p>Não foram disponibilizados elementos.</p>";

    }


    if (items.length === 0) {

        return "<p>Não foram identificados elementos.</p>";

    }


    return `

        <ul>

            ${items.map(item => {

                if (typeof item === "object" && item !== null) {

                    return `<li>${escapeHTML(
                        JSON.stringify(item)
                    )}</li>`;

                }

                return `<li>${escapeHTML(item)}</li>`;

            }).join("")}

        </ul>

    `;

}


/* =========================
   14.3 ECRÃ DE CARREGAMENTO
========================= */

function renderDiagnosisLoading() {

    diagnosisView.innerHTML = `

        <div class="kma-results-container">

            <div class="kma-results-header">

                <span class="kma-survey-brand">
                    KMA-DIAG
                </span>

                <h2>
                    Diagnóstico IA
                </h2>

            </div>


            <div style="padding: 30px 10px; text-align: center;">

                <h3>
                    A analisar os resultados...
                </h3>

                <p>

                    A Inteligência Artificial está a analisar
                    os resultados da avaliação e a elaborar
                    o diagnóstico da Gestão do Conhecimento.

                </p>

                <p>
                    Aguarde alguns instantes.
                </p>

            </div>

        </div>

    `;

}


/* =========================
   14.4 ECRÃ DE ERRO
========================= */

function renderDiagnosisError(message) {

    diagnosisView.innerHTML = `

        <div class="kma-results-container">

            <div class="kma-results-header">

                <span class="kma-survey-brand">
                    KMA-DIAG
                </span>

                <h2>
                    Diagnóstico IA
                </h2>

            </div>


            <div style="padding: 20px 10px;">

                <h3>
                    Não foi possível gerar o diagnóstico
                </h3>

                <p>
                    ${escapeHTML(message)}
                </p>


                <button
                    class="kma-navigation-btn kma-next"
                    id="retryDiagnosis"
                >

                    Tentar novamente

                </button>

            </div>

        </div>

    `;


    const retryButton = document.getElementById("retryDiagnosis");

    if (retryButton) {

        retryButton.addEventListener("click", function() {

            diagnosisData = null;

            renderDiagnosis();

        });

    }

}


/* =========================
   14.5 APRESENTAR DIAGNÓSTICO
========================= */

function renderDiagnosisContent(diagnosis) {

    if (!diagnosisView) return;


    const dimensionAnalysis =
        Array.isArray(diagnosis.analise_dimensoes)
        ? diagnosis.analise_dimensoes
        : [];


    diagnosisView.innerHTML = `

        <div class="kma-results-container">


            <div class="kma-results-header">

                <span class="kma-survey-brand">
                    KMA-DIAG
                </span>

                <h2>
                    Diagnóstico IA
                </h2>

                <p>
                    Diagnóstico gerado com base nos resultados
                    da avaliação da Gestão do Conhecimento.
                </p>

            </div>


            <section style="margin-top: 25px;">

                <h3>
                    Diagnóstico geral
                </h3>

                <p>
                    ${escapeHTML(diagnosis.diagnostico_geral)}
                </p>

            </section>


            <section style="margin-top: 25px;">

                <h3>
                    Pontos fortes
                </h3>

                ${formatList(diagnosis.pontos_fortes)}

            </section>


            <section style="margin-top: 25px;">

                <h3>
                    Fragilidades identificadas
                </h3>

                ${formatList(diagnosis.fragilidades)}

            </section>


            <section style="margin-top: 25px;">

                <h3>
                    Análise das dimensões
                </h3>


                ${
                    dimensionAnalysis.length > 0

                    ? dimensionAnalysis.map(dimension => `

                        <div style="margin-bottom: 20px;">

                            <h4>
                                ${escapeHTML(dimension.nome)}
                            </h4>

                            <p>
                                Pontuação:
                                ${escapeHTML(dimension.pontuacao)}
                            </p>

                            <p>
                                ${escapeHTML(dimension.interpretacao)}
                            </p>

                            <p>
                                ${escapeHTML(dimension.analise)}
                            </p>

                        </div>

                    `).join("")

                    : "<p>Não foi disponibilizada análise individual das dimensões.</p>"
                }


            </section>


            <section style="margin-top: 25px;">

                <h3>
                    Análise crítica
                </h3>

                <p>
                    ${escapeHTML(diagnosis.analise_critica)}
                </p>

            </section>


            <section style="margin-top: 25px;">

                <h3>
                    Conclusão
                </h3>

                <p>
                    ${escapeHTML(diagnosis.conclusao)}
                </p>

            </section>


            <section style="margin-top: 25px;">

                <h3>
                    Recomendações iniciais
                </h3>

                ${formatList(diagnosis.recomendacoes_iniciais)}

            </section>


            <div class="kma-results-actions" style="margin-top: 30px;">


                <button
                    class="kma-navigation-btn kma-prev"
                    id="backToResultsDiagnosis"
                >

                    ← Voltar aos resultados

                </button>


                <button
                    class="kma-navigation-btn kma-prev"
                    id="retryDiagnosisContent"
                >

                    Regenerar diagnóstico

                </button>


                <button
                    class="kma-navigation-btn kma-next"
                    id="goToImprovement"
                >

                    Gerar plano de melhoria →

                </button>


            </div>


        </div>

    `;


    /* Voltar aos resultados */

    document.getElementById("backToResultsDiagnosis")
        .addEventListener("click", function() {

            navigateTo("results");

        });


    /* Regenerar diagnóstico */

    document.getElementById("retryDiagnosisContent")
        .addEventListener("click", function() {

            diagnosisData = null;
            improvementData = null;

            renderDiagnosis();

        });


    /* Gerar plano de melhoria */

    document.getElementById("goToImprovement")
        .addEventListener("click", function() {

            navigateTo("improvement");

        });

}


/* =========================
   14.6 PEDIDO À API
========================= */

async function generateDiagnosis() {

    if (diagnosisLoading) return;

    diagnosisLoading = true;

    renderDiagnosisLoading();


    try {

        const response = await fetch("/api/diagnostico", {

            method: "POST",

            headers: {

                "Content-Type": "application/json"

            },

            body: JSON.stringify({

                answers: answers

            })

        });


        const data = await response.json();


        if (!response.ok || !data.success) {

            throw new Error(

                data.error ||
                data.message ||
                "O servidor não conseguiu gerar o diagnóstico."

            );

        }


        if (!data.diagnosis) {

            throw new Error(
                "A resposta do servidor não contém o diagnóstico."
            );

        }


        diagnosisData = data.diagnosis;

        improvementData = null;


        renderDiagnosisContent(diagnosisData);


    }

    catch (error) {

        console.error(
            "Erro ao gerar diagnóstico:",
            error
        );


        renderDiagnosisError(

            error.message ||
            "Ocorreu um erro de comunicação com o servidor."

        );

    }

    finally {

        diagnosisLoading = false;

    }

}


/* =========================
   14.7 ENTRADA NA PÁGINA
========================= */

function renderDiagnosis() {

    if (!diagnosisView) return;


    if (!assessmentCompleted) {

        navigateTo("assessment");

        return;

    }


    /* Apresenta diagnóstico já existente */

    if (diagnosisData) {

        renderDiagnosisContent(diagnosisData);

        return;

    }


    /* Inicia pedido à API */

    generateDiagnosis();

}


/* =========================================================
   15. PLANO DE MELHORIA
========================================================= */


/* =========================
   15.1 CARREGAMENTO
========================= */

function renderImprovementLoading() {

    improvementView.innerHTML = `

        <div class="kma-results-container">

            <div class="kma-results-header">

                <span class="kma-survey-brand">
                    KMA-DIAG
                </span>

                <h2>
                    Plano de melhoria
                </h2>

            </div>


            <div style="padding: 30px 10px; text-align: center;">

                <h3>
                    A elaborar o plano de melhoria...
                </h3>

                <p>

                    A Inteligência Artificial está a transformar
                    o diagnóstico em acções práticas,
                    organizadas por prioridades.

                </p>

                <p>
                    Aguarde alguns instantes.
                </p>

            </div>

        </div>

    `;

}


/* =========================
   15.2 ERRO
========================= */

function renderImprovementError(message) {

    improvementView.innerHTML = `

        <div class="kma-results-container">

            <div class="kma-results-header">

                <span class="kma-survey-brand">
                    KMA-DIAG
                </span>

                <h2>
                    Plano de melhoria
                </h2>

            </div>


            <div style="padding: 20px 10px;">

                <h3>
                    Não foi possível gerar o plano
                </h3>

                <p>
                    ${escapeHTML(message)}
                </p>


                <button
                    class="kma-navigation-btn kma-next"
                    id="retryImprovement"
                >

                    Tentar novamente

                </button>


                <button
                    class="kma-navigation-btn kma-prev"
                    id="backToDiagnosisError"
                    style="margin-top: 10px;"
                >

                    ← Voltar ao diagnóstico

                </button>

            </div>

        </div>

    `;


    const retryButton = document.getElementById("retryImprovement");

    if (retryButton) {

        retryButton.addEventListener("click", function() {

            improvementData = null;

            generateImprovement();

        });

    }


    const backButton = document.getElementById("backToDiagnosisError");

    if (backButton) {

        backButton.addEventListener("click", function() {

            navigateTo("diagnosis");

        });

    }

}


/* =========================
   15.3 PRIORIDADES
========================= */

function getPriorityClass(priority) {

    const normalized = String(priority ?? "")
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");


    if (normalized.includes("alta")) {

        return "high";

    }

    if (normalized.includes("media")) {

        return "medium";

    }

    if (normalized.includes("baixa")) {

        return "low";

    }

    return "default";

}


/* =========================
   15.4 APRESENTAR ACÇÕES
========================= */

function renderImprovementContent(plan) {

    if (!improvementView) return;


    const actions = Array.isArray(plan.acoes)
        ? plan.acoes
        : [];


    improvementView.innerHTML = `

        <div class="kma-results-container">


            <div class="kma-results-header">

                <span class="kma-survey-brand">
                    KMA-DIAG
                </span>

                <h2>
                    Plano de melhoria
                </h2>

                <p>
                    Plano de acções baseado no diagnóstico
                    da Gestão do Conhecimento.
                </p>

            </div>


            <section style="margin-top: 25px;">

                <h3>
                    Resumo do plano
                </h3>

                <p>
                    ${escapeHTML(plan.resumo_plano)}
                </p>

            </section>


            <section style="margin-top: 25px;">

                <h3>
                    Objectivo global
                </h3>

                <p>
                    ${escapeHTML(plan.objetivo_global)}
                </p>

            </section>


            <section style="margin-top: 25px;">

                <h3>
                    Horizonte temporal
                </h3>

                <p>
                    ${escapeHTML(plan.horizonte_temporal)}
                </p>

            </section>


            <section style="margin-top: 30px;">

                <h3>
                    Acções propostas
                </h3>

                <p>
                    Foram identificadas ${actions.length}
                    acções de melhoria.
                </p>

            </section>


            ${
                actions.length > 0

                ? actions.map((action, index) => `

                    <article
                        class="kma-improvement-action"
                        style="
                            margin-top: 25px;
                            padding: 22px;
                            border: 1px solid var(--border-color, #ddd);
                            border-radius: 12px;
                        "
                    >


                        <div style="margin-bottom: 15px;">

                            <span style="
                                display: inline-block;
                                margin-bottom: 10px;
                                font-weight: 600;
                            ">

                                Acção ${index + 1}

                            </span>


                            <span class="kma-priority kma-priority-${getPriorityClass(action.prioridade)}">

                                ${escapeHTML(action.prioridade)}

                            </span>

                        </div>


                        <h3>
                            ${escapeHTML(action.titulo)}
                        </h3>


                        <p>

                            <strong>Dimensão:</strong>

                            ${escapeHTML(action.dimensao)}

                        </p>


                        <section style="margin-top: 18px;">

                            <h4>
                                Problema identificado
                            </h4>

                            <p>
                                ${escapeHTML(action.problema_identificado)}
                            </p>

                        </section>


                        <section style="margin-top: 18px;">

                            <h4>
                                Objectivo
                            </h4>

                            <p>
                                ${escapeHTML(action.objetivo)}
                            </p>

                        </section>


                        <section style="margin-top: 18px;">

                            <h4>
                                Descrição da acção
                            </h4>

                            <p>
                                ${escapeHTML(action.descricao)}
                            </p>

                        </section>


                        <section style="margin-top: 18px;">

                            <h4>
                                Tarefas a executar
                            </h4>

                            ${formatList(action.tarefas)}

                        </section>


                        <section style="margin-top: 18px;">

                            <h4>
                                Responsável sugerido
                            </h4>

                            <p>
                                ${escapeHTML(action.responsavel_sugerido)}
                            </p>

                        </section>


                        <section style="margin-top: 18px;">

                            <h4>
                                Prazo sugerido
                            </h4>

                            <p>
                                ${escapeHTML(action.prazo_sugerido)}
                            </p>

                        </section>


                        <section style="margin-top: 18px;">

                            <h4>
                                Indicador de acompanhamento
                            </h4>

                            <p>
                                ${escapeHTML(action.indicador)}
                            </p>

                        </section>


                        <section style="margin-top: 18px;">

                            <h4>
                                Meta proposta
                            </h4>

                            <p>
                                ${escapeHTML(action.meta)}
                            </p>

                        </section>


                        <section style="margin-top: 18px;">

                            <h4>
                                Critério de sucesso
                            </h4>

                            <p>
                                ${escapeHTML(action.criterio_sucesso)}
                            </p>

                        </section>


                    </article>

                `).join("")

                : "<p>Não foram disponibilizadas acções de melhoria.</p>"

            }


            <div class="kma-results-actions" style="margin-top: 30px;">


                <button
                    class="kma-navigation-btn kma-prev"
                    id="backToDiagnosisPlan"
                >

                    ← Voltar ao diagnóstico

                </button>


                <button
                    class="kma-navigation-btn kma-next"
                    id="regenerateImprovement"
                >

                    Regenerar plano

                </button>


            </div>


        </div>

    `;


    /* Voltar ao diagnóstico */

    const backButton = document.getElementById("backToDiagnosisPlan");

    if (backButton) {

        backButton.addEventListener("click", function() {

            navigateTo("diagnosis");

        });

    }


    /* Regenerar plano */

    const regenerateButton = document.getElementById("regenerateImprovement");

    if (regenerateButton) {

        regenerateButton.addEventListener("click", function() {

            improvementData = null;

            generateImprovement();

        });

    }

}


/* =========================
   15.5 PEDIDO À API
========================= */

async function generateImprovement() {

    if (improvementLoading) return;

    if (!assessmentCompleted) {

        navigateTo("assessment");

        return;

    }


    if (!diagnosisData) {

        renderImprovementError(
            "É necessário gerar o diagnóstico antes de elaborar o plano de melhoria."
        );

        return;

    }


    improvementLoading = true;

    renderImprovementLoading();


    try {


        /* Calcula os resultados */

        const results = calculateResults();


        /* Estrutura esperada pelo backend */

        const payload = {

            results: {

                dimensoes: results.dimensions,

                pontuacao_global: results.globalAverage,

                percentagem_maturidade: results.maturityPercentage,

                nivel_maturidade: results.maturityLevel

            },

            diagnosis: diagnosisData

        };


        /* Pedido ao servidor */

        const response = await fetch("/api/plano-melhoria", {

            method: "POST",

            headers: {

                "Content-Type": "application/json"

            },

            body: JSON.stringify(payload)

        });


        const data = await response.json();


        if (!response.ok || !data.success) {

            throw new Error(

                data.error ||
                data.message ||
                "O servidor não conseguiu gerar o plano de melhoria."

            );

        }


        if (!data.plan) {

            throw new Error(
                "A resposta do servidor não contém o plano de melhoria."
            );

        }


        improvementData = data.plan;


        renderImprovementContent(improvementData);


    }

    catch (error) {

        console.error(
            "Erro ao gerar plano de melhoria:",
            error
        );


        renderImprovementError(

            error.message ||
            "Ocorreu um erro de comunicação com o servidor."

        );

    }

    finally {

        improvementLoading = false;

    }

}


/* =========================
   15.6 ENTRADA NA PÁGINA
========================= */

function renderImprovement() {

    if (!improvementView) return;


    if (!assessmentCompleted) {

        navigateTo("assessment");

        return;

    }


    /* Exige diagnóstico */

    if (!diagnosisData) {

        navigateTo("diagnosis");

        return;

    }


    /* Apresenta plano existente */

    if (improvementData) {

        renderImprovementContent(improvementData);

        return;

    }


    /* Gera o plano */

    generateImprovement();

}


/* =========================================================
   16. INICIALIZAÇÃO
========================================================= */

navigateTo("home");
