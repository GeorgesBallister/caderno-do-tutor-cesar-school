const fs = require('fs');
const path = require('path');
const createCsvWriter = require('csv-writer').createObjectCsvWriter;
const { PATHS, carregarTurmasConfig, salvarTurmasConfig, normalizeStudentEmail, chaveAluno } = require('../config/constants');
const { carregarAulasHabilitadas, isAtividadeHabilitada, renomearTurmaHabilitadas, removerTurmaHabilitadas } = require('./habilitadas');
const { carregarEntregasManuais, normalizarChaveAluno, renomearTurmaEntregasManuais, removerTurmaEntregasManuais } = require('./entregas_manuais');

/**
 * Processa e compila as matrizes de todas as turmas, separando por 1º e 2º Ano
 */
async function processExtractedData(turmaSelecionada = null) {
    console.log(`\n======================================================`);
    console.log(`[*] PROCESSANDO MATRIZES ACADÊMICAS (1º & 2º ANO)`);
    console.log(`======================================================`);

    // Carregar configuração dinamicamente a cada execução (evita cache estático)
    const dbConfig = carregarTurmasConfig();
    const tutorNomePadrao = (dbConfig.tutor && dbConfig.tutor.nome && dbConfig.tutor.nome.trim()) || 'Tutor';
    const turmasConfigMap = dbConfig.turmas || {};
    const turmaStudentsMap = dbConfig.estudantes || {};

    // 1. Carregar dados brutos se existirem
    let rawData = {};
    if (fs.existsSync(PATHS.extracaoRealJson)) {
        try {
            rawData = JSON.parse(fs.readFileSync(PATHS.extracaoRealJson, 'utf8'));
        } catch (e) {
            rawData = {};
        }
    }

    const formsPorTurma = rawData.turmas || {};
    // Compatibilidade com extração de turma única
    if (rawData.turmaNome && rawData.formsMapeados) {
        formsPorTurma[rawData.turmaNome] = rawData.formsMapeados;
    }

    // 2. Gerar banco consolidado de alunos com ANO (1º ou 2º ano)
    const todosAlunosList = [];
    const emailsCadastrados = new Set();

    Object.keys(turmasConfigMap).forEach(nomeTurma => {
        const config = turmasConfigMap[nomeTurma];
        const matriculados = turmaStudentsMap[nomeTurma] || [];

        matriculados.forEach(st => {
            const canonicalEmail = (st.email || '').toLowerCase();
            const chaveUnica = `${chaveAluno(st)}_${nomeTurma}`;
            if (!emailsCadastrados.has(chaveUnica)) {
                emailsCadastrados.add(chaveUnica);
                todosAlunosList.push({
                    nome: st.nome,
                    email: canonicalEmail,
                    turma: nomeTurma,
                    ano: config.ano || (nomeTurma.toUpperCase().includes('EJA') ? 'EJA' : (nomeTurma.includes('2º') ? '2º Ano' : '1º Ano')),
                    modulo: config.modulo || ''
                });
            }
        });
    });

    // Salvar alunos_db.csv com coluna ANO
    const csvAlunos = createCsvWriter({
        path: PATHS.alunosDbCsv,
        header: [
            { id: 'nome', title: 'NOME DO ALUNO' },
            { id: 'email', title: 'E-MAIL' },
            { id: 'turma', title: 'TURMA' },
            { id: 'ano', title: 'ANO' }
        ]
    });
    await csvAlunos.writeRecords(todosAlunosList);
    console.log(`[+] ${PATHS.alunosDbCsv} gerado com ${todosAlunosList.length} estudantes organizados por 1º e 2º Ano!`);

    // 3. Montar a Matriz Consolidada de todas as turmas
    const turmasNomesDisponiveis = Object.keys(turmasConfigMap);
    const turmaAtivaDefinida = (turmaSelecionada && turmasConfigMap[turmaSelecionada])
        ? turmaSelecionada
        : (turmasNomesDisponiveis[0] || "");

    const matrizGlobal = {
        atualizadoEm: new Date().toISOString(),
        turmaAtiva: turmaAtivaDefinida,
        turmas: {},
        alunosGlobal: []
    };

    const todosRegistrosCsvForms = [];

    for (const [nomeTurma, config] of Object.entries(turmasConfigMap)) {
        const alunosTurma = turmaStudentsMap[nomeTurma] || [];
        const alunosMap = new Map();
        const alunosPorNomeNorm = new Map();
        const normalizarNomeChave = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase();
        alunosTurma.forEach(a => {
            const chave = chaveAluno(a);
            alunosMap.set(chave, a);
            const nomeNorm = normalizarNomeChave(a.nome);
            if (nomeNorm) alunosPorNomeNorm.set(nomeNorm, chave);
        });

        // Formulários raspados do Classroom para esta turma (sem dados, a turma fica sem atividades)
        const forms = formsPorTurma[nomeTurma] || [];

        const configHabilitadas = carregarAulasHabilitadas();
        const entregasManuaisMap = carregarEntregasManuais();
        const entregasTurma = entregasManuaisMap[nomeTurma] || {};

        // Deduplicar e processar respostas de cada form (incluindo fallback por nome do Classroom e entregas manuais)
        const processedForms = forms.map(f => {
            const rawResponses = f.emailsResponderam || [];
            const rawNomesResponses = f.nomesResponderam || [];
            const uniqueStudentsSet = new Set();
            const entregasManuaisDoForm = {};

            rawResponses.forEach(r => {
                const canonical = normalizeStudentEmail(r, nomeTurma);
                if (canonical && alunosMap.has(canonical)) {
                    uniqueStudentsSet.add(canonical);
                }
            });

            rawNomesResponses.forEach(nomeResp => {
                const chave = alunosPorNomeNorm.get(normalizarNomeChave(nomeResp));
                if (chave && alunosMap.has(chave)) {
                    uniqueStudentsSet.add(chave);
                }
            });

            // Adicionar entregas manuais confirmadas para esta turma
            alunosTurma.forEach(st => {
                const chaveA = normalizarChaveAluno(chaveAluno(st));
                const emailA = normalizarChaveAluno(st.email);
                const manualInfo = (entregasTurma[chaveA] && entregasTurma[chaveA][f.titulo]) ||
                                   (emailA && entregasTurma[emailA] && entregasTurma[emailA][f.titulo]);
                if (manualInfo && manualInfo.entregue) {
                    const ident = chaveAluno(st);
                    uniqueStudentsSet.add(ident);
                    entregasManuaisDoForm[ident] = manualInfo;
                    if (st.email) {
                        entregasManuaisDoForm[st.email.toLowerCase()] = manualInfo;
                    }
                }
            });

            const uniqueList = Array.from(uniqueStudentsSet);
            const habilitada = isAtividadeHabilitada(nomeTurma, f, configHabilitadas);

            todosRegistrosCsvForms.push({
                turma: nomeTurma,
                ano: config.ano,
                aula: f.aula ? `Aula ${f.aula}` : 'Geral',
                categoria: f.categoria || 'Geral',
                titulo: f.titulo,
                link: (f.formUrl || f.link || '').replace('#responses', ''),
                status: habilitada ? 'Publicada' : 'Não Publicada',
                totalRespostas: uniqueList.length,
                emails: uniqueList.join('; ')
            });

            return {
                ...f,
                habilitada,
                statusPublicacao: habilitada ? 'Publicada' : 'Não Publicada',
                emailsResponderam: uniqueList,
                entregasManuais: entregasManuaisDoForm,
                totalRespostas: uniqueList.length
            };
        });

        // Montar dados dos alunos da turma
        const alunosObj = {};
        alunosTurma.forEach(st => {
            alunosObj[chaveAluno(st)] = {
                nome: st.nome,
                email: (st.email || '').toLowerCase(),
                turma: nomeTurma,
                ano: config.ano,
                modulo: config.modulo,
                atividadesFeitas: [],
                entregasManuais: {},
                detalhesPorAula: {},
                totalEntregas: 0,
                totalEntregasHabilitadas: 0,
                progresso: "0.00",
                progressoHabilitadas: "0.00"
            };
        });

        processedForms.forEach(form => {
            const responded = form.emailsResponderam || [];
            responded.forEach(emailOuChave => {
                const al = alunosObj[emailOuChave.toLowerCase()];
                if (al) {
                    const jaExiste = al.atividadesFeitas.some(a => a.titulo === form.titulo);
                    if (!jaExiste) {
                        const manualInfo = form.entregasManuais && (form.entregasManuais[emailOuChave.toLowerCase()] || (al.email && form.entregasManuais[al.email.toLowerCase()]));
                        const isManual = Boolean(manualInfo && manualInfo.entregue);
                        al.atividadesFeitas.push({
                            titulo: form.titulo,
                            categoria: form.categoria || 'Geral',
                            tipo: form.tipo || 'Desafio',
                            habilitada: form.habilitada !== false,
                            link: form.formUrl || form.link || '',
                            manual: isManual,
                            atribuidoPor: isManual ? (manualInfo.atribuidoPor || tutorNomePadrao) : null,
                            dataAtribuicao: isManual ? manualInfo.data : null,
                            motivo: isManual ? (manualInfo.motivo || `Atribuída de forma manual por ${tutorNomePadrao}`) : null
                        });
                        al.detalhesPorAula[form.categoria || form.titulo] = true;
                        if (isManual) {
                            al.entregasManuais[form.titulo] = manualInfo;
                        }
                    }
                }
            });
        });

        const formsHabilitados = processedForms.filter(f => f.habilitada !== false);
        const totalAtividades = processedForms.length;
        const totalAtividadesHabilitadas = formsHabilitados.length;
        let somaProgresso = 0;
        let somaProgressoHabilitadas = 0;

        Object.keys(alunosObj).forEach(email => {
            const al = alunosObj[email];
            al.totalEntregas = al.atividadesFeitas.length;
            al.progresso = totalAtividades > 0 ? ((al.totalEntregas / totalAtividades) * 100).toFixed(2) : "0.00";
            somaProgresso += parseFloat(al.progresso);

            const feitasHabilitadas = al.atividadesFeitas.filter(a => formsHabilitados.some(fh => fh.titulo === a.titulo));
            al.totalEntregasHabilitadas = feitasHabilitadas.length;
            al.progressoHabilitadas = totalAtividadesHabilitadas > 0 
                ? ((al.totalEntregasHabilitadas / totalAtividadesHabilitadas) * 100).toFixed(2) 
                : "0.00";
            somaProgressoHabilitadas += parseFloat(al.progressoHabilitadas);

            matrizGlobal.alunosGlobal.push({
                nome: al.nome,
                email: al.email,
                turma: nomeTurma,
                ano: config.ano,
                modulo: config.modulo,
                progresso: al.progresso,
                progressoHabilitadas: al.progressoHabilitadas,
                totalEntregas: al.totalEntregas,
                totalEntregasHabilitadas: al.totalEntregasHabilitadas,
                totalAtividades: totalAtividades,
                totalAtividadesHabilitadas: totalAtividadesHabilitadas
            });
        });

        const mediaTurma = alunosTurma.length > 0 ? (somaProgresso / alunosTurma.length).toFixed(1) : "0.0";
        const mediaTurmaHabilitadas = alunosTurma.length > 0 ? (somaProgressoHabilitadas / alunosTurma.length).toFixed(1) : "0.0";

        matrizGlobal.turmas[nomeTurma] = {
            nome: nomeTurma,
            ano: config.ano,
            modulo: config.modulo,
            cor: config.cor,
            badge: config.badge,
            totalAtividadesMapeadas: totalAtividades,
            totalAtividadesHabilitadas: totalAtividadesHabilitadas,
            totalAlunos: alunosTurma.length,
            mediaProgresso: mediaTurma,
            mediaProgressoHabilitadas: mediaTurmaHabilitadas,
            alunos: alunosObj,
            forms: processedForms
        };

        console.log(`[+] Turma processada: ${nomeTurma} (${config.ano}) -> ${alunosTurma.length} alunos, ${totalAtividades} ativ (${totalAtividadesHabilitadas} publicadas)`);
    }

    // 4. Salvar CSV de Formulários consolidado
    const csvForms = createCsvWriter({
        path: PATHS.desafiosFormsCsv,
        header: [
            { id: 'turma', title: 'TURMA' },
            { id: 'ano', title: 'ANO' },
            { id: 'aula', title: 'AULA' },
            { id: 'categoria', title: 'CATEGORIA (AULA/MINIPROJETO)' },
            { id: 'titulo', title: 'NOME DO DESAFIO' },
            { id: 'link', title: 'LINK DO FORM' },
            { id: 'totalRespostas', title: 'TOTAL ENTREGAS' },
            { id: 'emails', title: 'EMAILS DOS ESTUDANTES QUE RESPONDERAM' }
        ]
    });
    await csvForms.writeRecords(todosRegistrosCsvForms);
    console.log(`[+] ${PATHS.desafiosFormsCsv} gerado com ${todosRegistrosCsvForms.length} linhas de atividades!`);

    // 5. Configurar compatibilidade com o formato anterior para a turma ativa
    const turmaAtivaNome = matrizGlobal.turmaAtiva;
    const turmaAtivaObj = matrizGlobal.turmas[turmaAtivaNome] || Object.values(matrizGlobal.turmas)[0];
    matrizGlobal.turma = turmaAtivaNome || "";
    if (turmaAtivaObj) {
        matrizGlobal.totalAtividadesMapeadas = turmaAtivaObj.totalAtividadesMapeadas || 0;
        matrizGlobal.alunos = turmaAtivaObj.alunos || {};
    } else {
        matrizGlobal.totalAtividadesMapeadas = 0;
        matrizGlobal.alunos = {};
    }

    // Salvar matriz_desempenho.json completo
    fs.writeFileSync(PATHS.matrizJson, JSON.stringify(matrizGlobal, null, 2));
    const totalTurmasQtd = Object.keys(matrizGlobal.turmas).length;
    console.log(`[+] ${PATHS.matrizJson} gerado com sucesso (${totalTurmasQtd} turmas, 1º & 2º ano)!`);

    return { matriz: matrizGlobal, todosAlunosList, todosRegistrosCsvForms };
}

/**
 * Exclui uma turma em cascata de todas as bases de dados e arquivos do sistema:
 * 1. Remove de turmas_config.json (turma e estudantes)
 * 2. Remove de aulas_habilitadas.json
 * 3. Remove de resultado_extracao_real.json
 * 4. Remove de dumps de scraping
 * 5. Remove de matriz_desempenho.json diretamente
 * 6. Reprocessa a matriz acadêmica com processExtractedData() para re-sincronizar alunos_db.csv,
 *    desafios_forms_real.csv e matriz_desempenho.json contendo apenas estudantes de turmas ativas.
 */
async function excluirTurmaCascata(nomeTurma) {
    if (!nomeTurma) {
        throw new Error('Nome da turma é obrigatório para exclusão.');
    }

    console.log(`\n======================================================`);
    console.log(`🗑️ INICIANDO EXCLUSÃO EM CASCATA DA TURMA: ${nomeTurma}`);
    console.log(`======================================================`);

    // 1. Remover do turmas_config.json
    const config = carregarTurmasConfig();
    let encontrada = false;
    if (config.turmas && config.turmas[nomeTurma]) {
        delete config.turmas[nomeTurma];
        encontrada = true;
    }
    if (config.estudantes && config.estudantes[nomeTurma]) {
        delete config.estudantes[nomeTurma];
        encontrada = true;
    }
    salvarTurmasConfig(config);
    console.log(`[-] Turma removida de ${PATHS.turmasConfigJson}`);

    // 2. Remover de aulas_habilitadas.json e entregas_manuais.json
    try {
        removerTurmaHabilitadas(nomeTurma);
        console.log(`[-] Turma removida de aulas_habilitadas.json`);
    } catch (e) {
        console.warn(`[!] Erro ao remover de aulas_habilitadas.json:`, e.message);
    }
    try {
        removerTurmaEntregasManuais(nomeTurma);
        console.log(`[-] Turma removida de entregas_manuais.json`);
    } catch (e) {
        console.warn(`[!] Erro ao remover de entregas_manuais.json:`, e.message);
    }

    // 3. Remover de resultado_extracao_real.json
    try {
        if (fs.existsSync(PATHS.extracaoRealJson)) {
            const raw = JSON.parse(fs.readFileSync(PATHS.extracaoRealJson, 'utf8'));
            let modificado = false;
            if (raw.turmas && raw.turmas[nomeTurma]) {
                delete raw.turmas[nomeTurma];
                modificado = true;
            }
            if (raw.turmaNome === nomeTurma) {
                raw.turmaNome = Object.keys(config.turmas || {})[0] || "";
                raw.formsMapeados = [];
                modificado = true;
            }
            if (modificado) {
                fs.writeFileSync(PATHS.extracaoRealJson, JSON.stringify(raw, null, 2), 'utf8');
                console.log(`[-] Turma removida de ${PATHS.extracaoRealJson}`);
            }
        }
    } catch (e) {
        console.warn(`[!] Erro ao limpar resultado_extracao_real.json:`, e.message);
    }

    // 4. Remover de dumps auxiliares se existirem
    const dumps = ['turmas_people_dump.json', 'turmas_classwork_dump.json', 'turmas_spans_analysis.json'];
    dumps.forEach(dumpFile => {
        try {
            const dPath = path.join(PATHS.dataDir, dumpFile);
            if (fs.existsSync(dPath)) {
                const dump = JSON.parse(fs.readFileSync(dPath, 'utf8'));
                if (dump[nomeTurma]) {
                    delete dump[nomeTurma];
                    fs.writeFileSync(dPath, JSON.stringify(dump, null, 2), 'utf8');
                    console.log(`[-] Turma removida de ${dumpFile}`);
                }
            }
        } catch (_) {}
    });

    // 5. Limpar diretamente de matriz_desempenho.json (garantia imediata)
    const turmasRestantes = Object.keys(config.turmas || {});
    const novaTurmaAtiva = turmasRestantes[0] || "";

    try {
        if (fs.existsSync(PATHS.matrizJson)) {
            const m = JSON.parse(fs.readFileSync(PATHS.matrizJson, 'utf8'));
            if (m.turmas && m.turmas[nomeTurma]) {
                delete m.turmas[nomeTurma];
            }
            if (m.turmaAtiva === nomeTurma) {
                m.turmaAtiva = novaTurmaAtiva;
            }
            if (m.turma === nomeTurma) {
                m.turma = novaTurmaAtiva;
            }
            if (m.alunosGlobal && Array.isArray(m.alunosGlobal)) {
                m.alunosGlobal = m.alunosGlobal.filter(a => a.turma !== nomeTurma);
            }
            if (novaTurmaAtiva && m.turmas && m.turmas[novaTurmaAtiva]) {
                m.alunos = m.turmas[novaTurmaAtiva].alunos || {};
                m.totalAtividadesMapeadas = m.turmas[novaTurmaAtiva].totalAtividadesMapeadas || 0;
            } else {
                m.alunos = {};
                m.totalAtividadesMapeadas = 0;
            }
            fs.writeFileSync(PATHS.matrizJson, JSON.stringify(m, null, 2), 'utf8');
            console.log(`[-] Turma removida diretamente de ${PATHS.matrizJson}`);
        }
    } catch (e) {
        console.warn(`[!] Erro na limpeza direta da matriz:`, e.message);
    }

    // 6. Reprocessar dados acadêmicos com as turmas restantes
    // Isso garante que alunos_db.csv só terá alunos de turmas ativas/habilitadas e que os CSVs fiquem 100% íntegros
    await processExtractedData(novaTurmaAtiva);

    console.log(`[🎉] Turma "${nomeTurma}" expurgada com sucesso de todas as bases de dados! Restam ${turmasRestantes.length} turmas.\n`);

    return {
        success: true,
        message: `Turma "${nomeTurma}" e todos os seus dados e estudantes foram excluídos definitivamente do sistema!`,
        turmaExcluida: nomeTurma,
        totalTurmas: turmasRestantes.length,
        turmasRestantes: turmasRestantes,
        turmaAtiva: novaTurmaAtiva
    };
}

/**
 * Migra todos os registros locais (habilitadas, entregas manuais, extração bruta e matriz)
 * quando uma turma é renomeada nas configurações.
 */
function renomearTurmaCascata(nomeAntigo, nomeNovo) {
    if (!nomeAntigo || !nomeNovo || nomeAntigo === nomeNovo) return;

    try { renomearTurmaHabilitadas(nomeAntigo, nomeNovo); } catch (_) {}
    try { renomearTurmaEntregasManuais(nomeAntigo, nomeNovo); } catch (_) {}

    try {
        if (fs.existsSync(PATHS.extracaoRealJson)) {
            const raw = JSON.parse(fs.readFileSync(PATHS.extracaoRealJson, 'utf8'));
            let modificado = false;
            if (raw.turmas && raw.turmas[nomeAntigo]) {
                const migrados = (raw.turmas[nomeAntigo] || []).map(f => ({ ...f, turma: nomeNovo }));
                raw.turmas[nomeNovo] = [...(raw.turmas[nomeNovo] || []), ...migrados];
                delete raw.turmas[nomeAntigo];
                modificado = true;
            }
            if (raw.turmaNome === nomeAntigo) {
                raw.turmaNome = nomeNovo;
                if (Array.isArray(raw.formsMapeados)) {
                    raw.formsMapeados = raw.formsMapeados.map(f => ({ ...f, turma: nomeNovo }));
                }
                modificado = true;
            }
            if (modificado) {
                fs.writeFileSync(PATHS.extracaoRealJson, JSON.stringify(raw, null, 2), 'utf8');
            }
        }
    } catch (e) {
        console.warn(`[!] Erro ao migrar resultado_extracao_real.json:`, e.message);
    }

    try {
        if (fs.existsSync(PATHS.matrizJson)) {
            const m = JSON.parse(fs.readFileSync(PATHS.matrizJson, 'utf8'));
            if (m.turmas && m.turmas[nomeAntigo]) {
                m.turmas[nomeNovo] = { ...m.turmas[nomeAntigo], nome: nomeNovo };
                delete m.turmas[nomeAntigo];
                if (m.turmaAtiva === nomeAntigo) m.turmaAtiva = nomeNovo;
                if (m.turma === nomeAntigo) m.turma = nomeNovo;
                if (Array.isArray(m.alunosGlobal)) {
                    m.alunosGlobal = m.alunosGlobal.map(a => a.turma === nomeAntigo ? { ...a, turma: nomeNovo } : a);
                }
                fs.writeFileSync(PATHS.matrizJson, JSON.stringify(m, null, 2), 'utf8');
            }
        }
    } catch (e) {
        console.warn(`[!] Erro ao migrar matriz_desempenho.json:`, e.message);
    }
}

module.exports = {
    processExtractedData,
    excluirTurmaCascata,
    renomearTurmaCascata
};

if (require.main === module) {
    processExtractedData().catch(console.error);
}
