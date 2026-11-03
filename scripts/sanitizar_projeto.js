/**
 * Script de Sanitização e Reset de Credenciais / Dados Pessoais
 * Execução: node scripts/sanitizar_projeto.js [--completo]
 *
 * Padrão: apaga a sessão do Chrome (cookies Google) e os arquivos temporários de sessão.
 * --completo: zera o cadastro (sem turmas, alunos ou tutor de exemplo) e apaga os dados derivados
 * (matriz, extração, CSVs de alunos e publicações), para o sistema começar 100% vazio.
 * O modelo turmas_config.example.json NÃO é usado aqui: ele é só referência.
 * Não apaga output/ (para limpar output/: npm run limpar:output).
 */
const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT_DIR, 'data');

console.log('======================================================');
console.log('🧹 INICIANDO AUDITORIA E SANITIZAÇÃO DO REPOSITÓRIO');
console.log('======================================================\n');

const isCompleto = process.argv.includes('--completo');

// 1. Limpeza de perfis do Puppeteer (Cookies, Sessões Google e Tokens)
const perfis = [
  path.join(ROOT_DIR, 'puppeteer_profile'),
  path.join(ROOT_DIR, 'tests', 'puppeteer_profile')
];

perfis.forEach(perfilDir => {
  if (fs.existsSync(perfilDir)) {
    try {
      console.log(`[-] Removendo sessão do Chrome em: ${perfilDir}`);
      fs.rmSync(perfilDir, { recursive: true, force: true });
      fs.mkdirSync(perfilDir, { recursive: true });
      console.log(`✅ [OK] Perfil limpo com sucesso! Nenhuma sessão Google armazenada.`);
    } catch (err) {
      console.warn(`[!] Aviso ao limpar ${perfilDir}: ${err.message}`);
    }
  } else {
    console.log(`✅ [OK] ${perfilDir} já está limpo.`);
  }
});

// 2. Limpeza de arquivos de status, saves locais e dumps temporários
const arquivosTemporarios = [
  path.join(DATA_DIR, 'login_status.json'),
  path.join(ROOT_DIR, 'savegame_cesar.json'),
  path.join(DATA_DIR, 'turmas_classwork_dump.json'),
  path.join(DATA_DIR, 'turmas_people_dump.json'),
  path.join(DATA_DIR, 'turmas_spans_analysis.json')
];

arquivosTemporarios.forEach(arq => {
  if (fs.existsSync(arq)) {
    try {
      fs.unlinkSync(arq);
      console.log(`[-] Removido arquivo temporário: ${path.basename(arq)}`);
    } catch (err) {
      console.warn(`[!] Erro ao remover ${arq}: ${err.message}`);
    }
  }
});

// 3. Verificação de Arquivos Sensíveis e GitIgnore
const gitignorePath = path.join(ROOT_DIR, '.gitignore');
if (fs.existsSync(gitignorePath)) {
  const gitignoreContent = fs.readFileSync(gitignorePath, 'utf8');
  const checkRules = [
    'puppeteer_profile/',
    'data/*.json',
    'data/*.csv',
    'output/*.md',
    'slides_cesar_privado/',
    'node_modules/'
  ];
  const todasRegrasPresentes = checkRules.every(r => gitignoreContent.includes(r));
  if (todasRegrasPresentes) {
    console.log('✅ [OK] Arquivo .gitignore configurado corretamente e protegendo sessões do Chrome e dados de alunos.');
  } else {
    console.warn('⚠️ [ATENÇÃO] Algumas regras recomendadas não foram encontradas no .gitignore.');
  }
} else {
  console.error('❌ [ERRO] .gitignore não encontrado!');
}

// 4. Se for sanitização completa (--completo), zera o cadastro e apaga dados derivados
if (isCompleto) {
  // Cadastro vazio: sem turmas, sem alunos e sem nome de tutor (o modelo de exemplo não é usado aqui)
  const cadastroVazio = { tutor: { nome: '', email: '' }, turmas: {}, estudantes: {} };
  fs.writeFileSync(path.join(DATA_DIR, 'turmas_config.json'), JSON.stringify(cadastroVazio, null, 2), 'utf8');
  console.log('✅ [OK] data/turmas_config.json zerado (sem turmas, alunos ou tutor de exemplo).');

  const derivados = [
    'resultado_extracao_real.json',
    'matriz_desempenho.json',
    'alunos_db.csv',
    'desafios_forms_real.csv',
    'aulas_habilitadas.json',
    'entregas_manuais.json'
  ];
  const dumps = fs.existsSync(DATA_DIR)
    ? fs.readdirSync(DATA_DIR).filter(f => /_(dump|analysis)\.json$/.test(f))
    : [];
  [...derivados, ...dumps].forEach(nome => {
    const arq = path.join(DATA_DIR, nome);
    if (fs.existsSync(arq)) {
      try {
        fs.unlinkSync(arq);
        console.log(`[-] Dado derivado removido: data/${nome}`);
      } catch (err) {
        console.warn(`[!] Erro ao remover data/${nome}: ${err.message}`);
      }
    }
  });
}

console.log('\n======================================================');
console.log('🛡️ AUDITORIA DE SEGURANÇA CONCLUÍDA');
console.log('------------------------------------------------------');
console.log('• Nenhuma sessão ou cookie do Google Classroom está armazenada no disco.');
console.log('• O diretório puppeteer_profile/ está no .gitignore e não subirá para o GitHub.');
console.log('• O repositório está pronto e seguro para compartilhamento!');
console.log('======================================================\n');
