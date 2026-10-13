const fs = require('fs');
const { PATHS, carregarTurmasConfig, chaveAluno } = require('../config/constants');
const { extractTurmaReal } = require('./scraper');
const { processExtractedData } = require('./matrix');

/**
 * Atualização de turmas em segundo plano, uma turma por vez, com o progresso
 * real da extração para a tela de carregamento do painel.
 * Guarda só o estado da última atualização, em memória.
 */
let atual = null;
let sequencia = 0;

const copiar = obj => JSON.parse(JSON.stringify(obj));

function lerJson(arquivo) {
    if (!fs.existsSync(arquivo)) return null;
    try { return JSON.parse(fs.readFileSync(arquivo, 'utf8')); } catch (_) { return null; }
}

function iniciarAtualizacao(nomes, escopo = 'uma') {
    if (atual && atual.status === 'executando') {
        return { emAndamento: true, atualizacao: copiar(atual) };
    }

    sequencia += 1;
    atual = {
        id: sequencia,
        escopo: escopo === 'todas' ? 'todas' : 'uma', // define o cabeçalho da tela de carregamento
        codigo: null,         // 'sessao-expirada' quando o Google pediu login: a atualização para e o painel mostra como reconectar
        status: 'executando', // executando | concluida | concluida-com-avisos | erro
        etapa: 'Preparando a atualização',
        detalhe: '',
        turmaAtual: '',
        indiceTurma: 0,
        totalTurmas: nomes.length,
        turmas: nomes.map(nome => ({
            nome,
            status: 'aguardando', // aguardando | executando | concluida | sem-formularios | erro
            codigo: null,         // 'sessao-expirada' quando a turma não pôde ser lida por falta de login
            etapa: '',            // buscando-dados | detectando-desafios | lendo-formularios | alunos-encontrados | salvando-resultados
            detalhe: '',
            desafios: null,       // desafios/miniprojetos detectados no Classroom
            lidos: null,          // formulários já lidos
            totalFormularios: null,
            alunos: null,         // alunos da lista do Classroom
            semEmail: 0,          // alunos da lista sem e-mail identificado
            postadas: null,       // desafios postados no Classroom
            rascunhos: null,      // desafios em rascunho (Draft) no Classroom, fora do cálculo "Somente Atribuídas"
            emailsNaoCadastrados: 0,
            novidades: null,      // diferenças em relação à última atualização
            formularios: null,
            mensagem: ''
        })),
        iniciadoEm: new Date().toISOString(),
        finalizadoEm: null,
        erro: null
    };

    executar(atual).catch(err => {
        atual.status = 'erro';
        atual.erro = err.message;
        atual.etapa = 'Falhou';
        atual.finalizadoEm = new Date().toISOString();
    });

    return { emAndamento: false, atualizacao: copiar(atual) };
}

function obterAtualizacaoAtual() {
    return atual ? copiar(atual) : null;
}

// Foto do estado da turma antes da atualização, para calcular as novidades depois
function fotoAnterior(nome) {
    const matriz = lerJson(PATHS.matrizJson);
    const extracao = lerJson(PATHS.extracaoRealJson);
    const turmaMatriz = matriz && matriz.turmas ? matriz.turmas[nome] : null;
    const formsAnteriores = (extracao && extracao.turmas && extracao.turmas[nome]) || [];
    return {
        existia: Boolean(turmaMatriz) || formsAnteriores.length > 0,
        alunos: new Set(Object.keys((turmaMatriz && turmaMatriz.alunos) || {})),
        titulos: new Set(formsAnteriores.map(f => f.titulo)),
        respostas: formsAnteriores.reduce((total, f) => total + (f.totalRespostas || 0), 0)
    };
}

function calcularNovidades(nome, formsMapeados, anterior) {
    const chavesCadastradas = ((carregarTurmasConfig().estudantes || {})[nome] || []).map(chaveAluno);
    const alunosNovos = chavesCadastradas.filter(c => !anterior.alunos.has(c)).length;
    const desafiosNovos = formsMapeados.filter(f => !anterior.titulos.has(f.titulo)).length;
    const respostasAgora = formsMapeados.reduce((total, f) => total + (f.totalRespostas || 0), 0);
    const primeira = !anterior.existia;
    return {
        primeira,
        alunosNovos,
        desafiosNovos,
        atividadesAtualizadas: !primeira && desafiosNovos === 0 && respostasAgora !== anterior.respostas
    };
}

function aplicarEvento(item, evento) {
    item.etapa = evento.etapa;
    item.detalhe = evento.detalhe || '';
    if (evento.desafios !== undefined) item.desafios = evento.desafios;
    if (evento.postadas !== undefined) item.postadas = evento.postadas;
    if (evento.rascunhos !== undefined) item.rascunhos = evento.rascunhos;
    if (evento.totalFormularios !== undefined) {
        item.totalFormularios = evento.totalFormularios;
        item.lidos = evento.lidos !== undefined ? evento.lidos : item.lidos;
    }
    if (evento.alunos !== undefined) item.alunos = evento.alunos;
    if (evento.semEmail !== undefined) item.semEmail = evento.semEmail;
    if (evento.emailsNaoCadastrados !== undefined) item.emailsNaoCadastrados = evento.emailsNaoCadastrados;
}

async function executar(estado) {
    const configuracao = carregarTurmasConfig().turmas || {};

    for (let i = 0; i < estado.turmas.length; i++) {
        const item = estado.turmas[i];
        estado.indiceTurma = i;
        estado.turmaAtual = item.nome;
        estado.etapa = `Atualizando ${item.nome}`;
        estado.detalhe = '';
        item.status = 'executando';
        item.etapa = 'buscando-dados';
        const anterior = fotoAnterior(item.nome);

        try {
            const resultado = await extractTurmaReal(item.nome, configuracao[item.nome].url, null, evento => aplicarEvento(item, evento));
            const resumo = resultado.resumo || {};
            item.alunos = resumo.alunosCadastrados !== undefined ? resumo.alunosCadastrados : item.alunos;
            item.emailsNaoCadastrados = resumo.emailsNaoCadastrados || 0;
            item.semEmail = resumo.alunosSemEmail || 0;

            if (resultado.semFormularios) {
                item.status = 'sem-formularios';
                item.mensagem = 'Nenhum desafio encontrado. Confirme se a URL é a aba Atividades e se a conexão com o Google está ativa.';
            } else {
                item.status = 'concluida';
                item.formularios = resultado.formsMapeados.length;
                item.novidades = calcularNovidades(item.nome, resultado.formsMapeados, anterior);
            }
        } catch (err) {
            item.status = 'erro';
            item.mensagem = err.message;
            if (err.codigo === 'sessao-expirada') {
                // Sem sessão, as turmas seguintes também falhariam: para aqui e explica como reconectar
                estado.codigo = 'sessao-expirada';
                item.codigo = 'sessao-expirada';
                item.mensagem = 'A conexão com o Google expirou. Entre de novo para continuar.';
                estado.turmas.slice(i + 1).forEach(outra => {
                    outra.status = 'erro';
                    outra.codigo = 'sessao-expirada';
                    outra.mensagem = 'Não atualizada: a conexão com o Google expirou.';
                });
                break;
            }
        }
    }

    estado.indiceTurma = estado.turmas.length;
    estado.turmaAtual = '';
    estado.etapa = 'Organizando a matriz';
    estado.detalhe = '';
    await processExtractedData();

    const concluidas = estado.turmas.filter(t => t.status === 'concluida').length;
    estado.status = concluidas === 0 ? 'erro' : (concluidas < estado.turmas.length ? 'concluida-com-avisos' : 'concluida');
    estado.etapa = concluidas === 0 ? 'Não foi possível atualizar' : 'Atualização concluída';
    estado.detalhe = `${concluidas} de ${estado.turmas.length} turma(s) atualizada(s)`;
    estado.finalizadoEm = new Date().toISOString();
}

module.exports = { iniciarAtualizacao, obterAtualizacaoAtual };
