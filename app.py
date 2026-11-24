
import os
import json

from flask import Flask, render_template, request, jsonify
from dotenv import load_dotenv
from groq import Groq


# =========================================================
# 1. CONFIGURAÇÃO
# =========================================================

load_dotenv()

app = Flask(__name__)

api_key = os.getenv("GROQ_API_KEY")

client = Groq(api_key=api_key) if api_key else None


# =========================================================
# 2. PÁGINA PRINCIPAL
# =========================================================

@app.route("/")
def home():
    return render_template("index.html")


# =========================================================
# 3. CLASSIFICAÇÃO DA MATURIDADE
# =========================================================

def classify_maturity(score):

    if score <= 1.80:
        return "Muito baixo"

    elif score <= 2.60:
        return "Baixo"

    elif score <= 3.40:
        return "Moderado"

    elif score <= 4.20:
        return "Alto"

    else:
        return "Muito alto"


# =========================================================
# 4. ENDPOINT DO DIAGNÓSTICO IA
# =========================================================

@app.route("/api/diagnostico", methods=["POST"])
def generate_diagnosis():

    # -----------------------------------------------------
    # 4.1 VERIFICAR API KEY
    # -----------------------------------------------------

    if client is None:

        return jsonify({
            "error": "A chave da API Groq não está configurada no servidor."
        }), 500


    # -----------------------------------------------------
    # 4.2 RECEBER DADOS
    # -----------------------------------------------------

    data = request.get_json(silent=True)

    if not data:

        return jsonify({
            "error": "Não foram recebidos dados válidos."
        }), 400


    answers = data.get("answers")


    # -----------------------------------------------------
    # 4.3 VALIDAR RESPOSTAS
    # -----------------------------------------------------

    if not isinstance(answers, list) or len(answers) != 7:

        return jsonify({
            "error": "A avaliação deve conter exactamente 7 respostas."
        }), 400


    try:

        converted_answers = []

        for value in answers:

            if isinstance(value, bool):
                raise ValueError

            numeric_value = float(value)

            if not numeric_value.is_integer():
                raise ValueError

            converted_answers.append(int(numeric_value))

        answers = converted_answers

    except (TypeError, ValueError):

        return jsonify({
            "error": "As respostas devem ser valores numéricos inteiros."
        }), 400


    if any(value < 1 or value > 5 for value in answers):

        return jsonify({
            "error": "As respostas devem estar entre 1 e 5."
        }), 400


    # -----------------------------------------------------
    # 4.4 CALCULAR DIMENSÕES NO BACKEND
    # -----------------------------------------------------

    dimensions = {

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

    }


    global_average = sum(dimensions.values()) / 5

    maturity_percentage = ((global_average - 1) / 4) * 100

    maturity_level = classify_maturity(global_average)


    # -----------------------------------------------------
    # 4.5 PREPARAR DADOS PARA A IA
    # -----------------------------------------------------

    assessment_data = {

        "respostas": answers,

        "dimensoes": {
            name: round(score, 2)
            for name, score in dimensions.items()
        },

        "pontuacao_global": round(global_average, 2),

        "percentagem_maturidade": round(
            maturity_percentage, 2
        ),

        "nivel_maturidade": maturity_level

    }


    # -----------------------------------------------------
    # 4.6 INSTRUÇÕES DO DIAGNÓSTICO
    # -----------------------------------------------------

    system_prompt = """

    És um especialista em Gestão do Conhecimento,
    gestão organizacional, transformação digital
    e diagnóstico de maturidade organizacional.

    A tua tarefa é elaborar um diagnóstico analítico
    da Gestão do Conhecimento de uma organização,
    utilizando exclusivamente os resultados da avaliação
    fornecidos.

    A avaliação contempla cinco dimensões:

    1. Liderança e estratégia
    2. Cultura e pessoas
    3. Processos
    4. Tecnologia
    5. Aprendizagem e melhoria

    A escala de avaliação vai de 1 a 5.

    Interpretação dos níveis:

    1.00 a 1.80: Muito baixo
    1.81 a 2.60: Baixo
    2.61 a 3.40: Moderado
    3.41 a 4.20: Alto
    4.21 a 5.00: Muito alto

    Produz um diagnóstico em português,
    utilizando linguagem formal, clara,
    analítica e adequada a um relatório organizacional.

    O diagnóstico deve conter:

    1. diagnostico_geral:
       Interpretação da maturidade global,
       significado do resultado e implicações
       para a Gestão do Conhecimento.

    2. pontos_fortes:
       Identifica as dimensões com melhores pontuações.
       Explica por que podem representar pontos fortes.
       Não inventes práticas que não foram avaliadas.

    3. fragilidades:
       Identifica as dimensões com menores pontuações.
       Explica os possíveis riscos e limitações.
       Não afirmes que existem problemas específicos
       que não estejam comprovados pelas respostas.

    4. analise_dimensoes:
       Analisa individualmente as cinco dimensões.
       Para cada dimensão, apresenta:
       - nome;
       - pontuação;
       - interpretação;
       - análise.

    5. analise_critica:
       Relaciona as dimensões entre si.
       Identifica desequilíbrios e possíveis implicações.
       Evita repetir simplesmente as pontuações.

    6. conclusao:
       Apresenta uma síntese final do estado da
       Gestão do Conhecimento na organização.

    7. recomendacoes_iniciais:
       Apresenta entre 3 e 5 recomendações estratégicas.
       Cada recomendação deve ser específica,
       realista, fundamentada nos resultados
       e orientada para a melhoria.

    Não inventes dados.
    Não alteres as pontuações.
    Não atribuas características específicas à organização
    que não estejam presentes nos dados.
    Não apresentes o diagnóstico como auditoria
    ou certificação formal.

    Devolve exclusivamente um JSON válido,
    sem Markdown e sem texto exterior ao JSON,
    com a seguinte estrutura:

    {
        "diagnostico_geral": "texto",
        "pontos_fortes": ["texto"],
        "fragilidades": ["texto"],
        "analise_dimensoes": [
            {
                "nome": "texto",
                "pontuacao": 0,
                "interpretacao": "texto",
                "analise": "texto"
            }
        ],
        "analise_critica": "texto",
        "conclusao": "texto",
        "recomendacoes_iniciais": ["texto"]
    }

    """


    # -----------------------------------------------------
    # 4.7 ENVIAR PEDIDO À GROQ
    # -----------------------------------------------------

    try:

        user_prompt = (
            "Analisa os seguintes resultados "
            "da avaliação de Gestão do Conhecimento:\n\n"
            + json.dumps(
                assessment_data,
                ensure_ascii=False,
                indent=2
            )
        )


        response = client.chat.completions.create(

            model="openai/gpt-oss-120b",

            messages=[

                {
                    "role": "system",
                    "content": system_prompt
                },

                {
                    "role": "user",
                    "content": user_prompt
                }

            ],

            response_format={
                "type": "json_object"
            },

            temperature=0.3

        )


        # -------------------------------------------------
        # 4.8 PROCESSAR RESPOSTA
        # -------------------------------------------------

        diagnosis_text = response.choices[0].message.content

        if not diagnosis_text:

            raise ValueError(
                "A API devolveu uma resposta vazia."
            )

        diagnosis = json.loads(diagnosis_text)


        # -------------------------------------------------
        # 4.9 DEVOLVER RESULTADO
        # -------------------------------------------------

        return jsonify({

            "success": True,

            "results": assessment_data,

            "diagnosis": diagnosis

        })


    # -----------------------------------------------------
    # 4.10 TRATAMENTO DE ERROS
    # -----------------------------------------------------

    except json.JSONDecodeError:

        app.logger.exception(
            "A IA devolveu uma resposta JSON inválida."
        )

        return jsonify({

            "error": (
                "A IA devolveu uma resposta "
                "que não pôde ser interpretada."
            )

        }), 502


    except Exception as error:

        app.logger.exception(
            "Erro durante a geração do diagnóstico."
        )

        return jsonify({

            "error": (
                "Não foi possível gerar o diagnóstico "
                "através da API Groq. "
                "Verifica a ligação ou tenta novamente."
            )

        }), 502



# =========================================================
# 5. ENDPOINT DO PLANO DE MELHORIA
# =========================================================

@app.route("/api/plano-melhoria", methods=["POST"])
def generate_improvement_plan():

    # -----------------------------------------------------
    # 5.1 VERIFICAR API KEY
    # -----------------------------------------------------

    if client is None:

        return jsonify({
            "error": "A chave da API Groq não está configurada no servidor."
        }), 500


    # -----------------------------------------------------
    # 5.2 RECEBER DADOS
    # -----------------------------------------------------

    data = request.get_json(silent=True)

    if not isinstance(data, dict):

        return jsonify({
            "error": "Não foram recebidos dados válidos."
        }), 400


    results = data.get("results")
    diagnosis = data.get("diagnosis")


    # -----------------------------------------------------
    # 5.3 VALIDAR DADOS
    # -----------------------------------------------------

    if not isinstance(results, dict):

        return jsonify({
            "error": "Os resultados da avaliação não foram fornecidos."
        }), 400


    if not isinstance(diagnosis, dict):

        return jsonify({
            "error": "O diagnóstico IA não foi fornecido."
        }), 400


    required_result_fields = [
        "dimensoes",
        "pontuacao_global",
        "percentagem_maturidade",
        "nivel_maturidade"
    ]


    for field in required_result_fields:

        if field not in results:

            return jsonify({
                "error": (
                    "Dados da avaliação incompletos. "
                    f"Campo em falta: {field}"
                )
            }), 400


    required_diagnosis_fields = [
        "diagnostico_geral",
        "fragilidades",
        "analise_dimensoes",
        "analise_critica",
        "recomendacoes_iniciais"
    ]


    for field in required_diagnosis_fields:

        if field not in diagnosis:

            return jsonify({
                "error": (
                    "Diagnóstico incompleto. "
                    f"Campo em falta: {field}"
                )
            }), 400


    if not isinstance(results["dimensoes"], dict):

        return jsonify({
            "error": "As dimensões da avaliação são inválidas."
        }), 400


    if not isinstance(diagnosis["fragilidades"], list):

        return jsonify({
            "error": "As fragilidades do diagnóstico são inválidas."
        }), 400


    if not isinstance(diagnosis["analise_dimensoes"], list):

        return jsonify({
            "error": "A análise das dimensões é inválida."
        }), 400


    if not isinstance(diagnosis["recomendacoes_iniciais"], list):

        return jsonify({
            "error": "As recomendações iniciais são inválidas."
        }), 400


    # -----------------------------------------------------
    # 5.4 INSTRUÇÕES PARA GERAÇÃO DO PLANO
    # -----------------------------------------------------

    system_prompt = """

    És um consultor especialista em Gestão do Conhecimento,
    desenvolvimento organizacional, planeamento estratégico,
    melhoria contínua e implementação de projectos.

    A tua tarefa é elaborar um Plano de Melhoria da
    Gestão do Conhecimento, fundamentado exclusivamente
    nos resultados da avaliação e no diagnóstico IA
    fornecidos pelo utilizador.

    O plano deve transformar as fragilidades identificadas
    em acções concretas, realistas, executáveis,
    mensuráveis e organizadas por prioridade.

    A avaliação contempla cinco dimensões:

    1. Liderança e estratégia
    2. Cultura e pessoas
    3. Processos
    4. Tecnologia
    5. Aprendizagem e melhoria

    A escala de maturidade é de 1 a 5.

    =====================================================
    PRINCÍPIOS DE ELABORAÇÃO DO PLANO
    =====================================================

    1. Fundamenta as acções nas pontuações, fragilidades,
       análises e recomendações fornecidas.

    2. Prioriza as dimensões com menores pontuações,
       sem ignorar desequilíbrios relevantes entre dimensões.

    3. Não inventes problemas específicos, recursos,
       colaboradores, sistemas, orçamento ou características
       da organização que não estejam nos dados.

    4. As acções devem ser práticas e suficientemente
       detalhadas para que uma organização consiga
       compreender como implementá-las.

    5. Evita recomendações vagas, como:
       "melhorar a comunicação",
       "promover a inovação" ou
       "investir na Gestão do Conhecimento".

       Em vez disso, explica concretamente o que deve
       ser feito, como deve ser feito e o resultado esperado.

    6. Cada acção deve estar associada a uma dimensão
       específica da Gestão do Conhecimento.

    7. Não repitas a mesma acção com palavras diferentes.

    8. Cria entre 5 e 8 acções de melhoria.

    9. Distribui as acções pelas dimensões de acordo
       com as necessidades reais identificadas.

    10. Quando uma dimensão apresenta maturidade elevada,
        não proponhas intervenções desnecessárias.
        Podes propor acções de consolidação quando
        devidamente justificadas.

    =====================================================
    PRIORIDADES
    =====================================================

    Cada acção deve receber uma das seguintes prioridades:

    - Alta: intervenção urgente ou fundamental para
      corrigir fragilidades significativas.

    - Média: intervenção importante para consolidar
      práticas ou resolver limitações moderadas.

    - Baixa: intervenção complementar, preventiva
      ou de consolidação.

    A prioridade deve ser fundamentada na avaliação.

    =====================================================
    ESTRUTURA DE CADA ACÇÃO
    =====================================================

    Cada acção deve conter:

    1. titulo:
       Nome curto, profissional e claro da acção.

    2. dimensao:
       Dimensão da Gestão do Conhecimento relacionada.

    3. problema_identificado:
       Fragilidade ou oportunidade de melhoria
       sustentada nos resultados.

    4. prioridade:
       Alta, Média ou Baixa.

    5. objetivo:
       Resultado que se pretende alcançar.

    6. descricao:
       Explicação concreta da intervenção proposta.

    7. tarefas:
       Lista de tarefas práticas para implementar a acção.
       Apresenta entre 3 e 5 tarefas.

    8. responsavel_sugerido:
       Perfil funcional ou departamento que poderá
       assumir a responsabilidade.
       Não inventes nomes de pessoas.

    9. prazo_sugerido:
       Prazo estimado para implementação.
       Utiliza períodos como:
       "30 dias", "60 dias", "90 dias" ou
       "3 a 6 meses".
       Os prazos devem ser realistas.

    10. indicador:
        Indicador que permite avaliar a execução
        ou o impacto da acção.

    11. meta:
        Resultado mensurável que se pretende atingir.
        Quando não existirem dados suficientes para
        estabelecer uma meta numérica realista,
        propõe uma meta qualitativa verificável.

    12. criterio_sucesso:
        Explicação de como será possível confirmar
        que a acção foi implementada com sucesso.

    =====================================================
    RESUMO DO PLANO
    =====================================================

    O plano deve incluir também:

    resumo_plano:
        Síntese da abordagem de melhoria,
        explicando o foco principal de intervenção.

    objetivo_global:
        Objectivo geral do Plano de Melhoria.

    horizonte_temporal:
        Período global estimado para a implementação
        das acções propostas.

    =====================================================
    FORMATO DE RESPOSTA
    =====================================================

    Devolve exclusivamente um JSON válido.

    Não devolvas Markdown.

    Não escrevas texto fora do JSON.

    Utiliza a seguinte estrutura:

    {
        "resumo_plano": "texto",
        "objetivo_global": "texto",
        "horizonte_temporal": "texto",
        "acoes": [
            {
                "titulo": "texto",
                "dimensao": "texto",
                "problema_identificado": "texto",
                "prioridade": "Alta",
                "objetivo": "texto",
                "descricao": "texto",
                "tarefas": [
                    "texto",
                    "texto",
                    "texto"
                ],
                "responsavel_sugerido": "texto",
                "prazo_sugerido": "texto",
                "indicador": "texto",
                "meta": "texto",
                "criterio_sucesso": "texto"
            }
        ]
    }

    """


    # -----------------------------------------------------
    # 5.5 PREPARAR PEDIDO
    # -----------------------------------------------------

    user_prompt = (

        "Elabora um Plano de Melhoria da Gestão "
        "do Conhecimento com base nos seguintes dados:\n\n"

        + json.dumps({

            "resultados_avaliacao": results,

            "diagnostico_ia": diagnosis

        }, ensure_ascii=False, indent=2)

    )


    # -----------------------------------------------------
    # 5.6 ENVIAR PEDIDO À GROQ
    # -----------------------------------------------------

    try:

        response = client.chat.completions.create(

            model="openai/gpt-oss-120b",

            messages=[

                {
                    "role": "system",
                    "content": system_prompt
                },

                {
                    "role": "user",
                    "content": user_prompt
                }

            ],

            response_format={
                "type": "json_object"
            },

            temperature=0.3

        )


        # -------------------------------------------------
        # 5.7 PROCESSAR RESPOSTA
        # -------------------------------------------------

        plan_text = response.choices[0].message.content

        if not plan_text:

            raise ValueError(
                "A API devolveu uma resposta vazia."
            )


        improvement_plan = json.loads(plan_text)


        # -------------------------------------------------
        # 5.8 VALIDAR ESTRUTURA DA RESPOSTA
        # -------------------------------------------------

        required_plan_fields = [

            "resumo_plano",

            "objetivo_global",

            "horizonte_temporal",

            "acoes"

        ]


        for field in required_plan_fields:

            if field not in improvement_plan:

                raise ValueError(
                    f"Campo ausente no plano: {field}"
                )


        if not isinstance(
            improvement_plan["acoes"],
            list
        ):

            raise ValueError(
                "A lista de acções do plano é inválida."
            )


        if not improvement_plan["acoes"]:

            raise ValueError(
                "A IA não apresentou nenhuma acção."
            )


        # -------------------------------------------------
        # 5.9 DEVOLVER RESULTADO
        # -------------------------------------------------

        return jsonify({

            "success": True,

            "plan": improvement_plan

        })


    # -----------------------------------------------------
    # 5.10 TRATAMENTO DE ERROS
    # -----------------------------------------------------

    except json.JSONDecodeError:

        app.logger.exception(
            "A IA devolveu um JSON inválido no plano."
        )

        return jsonify({

            "error": (
                "A IA devolveu uma resposta "
                "que não pôde ser interpretada."
            )

        }), 502


    except Exception as error:

        app.logger.exception(
            "Erro durante a geração do plano de melhoria."
        )

        return jsonify({

            "error": (
                "Não foi possível gerar o Plano de Melhoria "
                "através da API Groq. "
                "Verifica a ligação ou tenta novamente."
            )

        }), 502

    
# =========================================================
# 5. EXECUÇÃO
# =========================================================

if __name__ == "__main__":

    app.run(debug=True)
