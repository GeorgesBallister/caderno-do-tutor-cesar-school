// Ajudantes das ilustrações Humaaans (kit em dashboard/assets/humaaans).
// Tudo devolve HTML pronto para innerHTML; os nomes recebidos já passam por escape antes de chegar aqui.
(function () {
    const BASE = '/assets/humaaans/';

    // Tons de pele e cabelo tirados das próprias ilustrações
    const PELES = ['#B28B67', '#997659', '#915B3C', '#D4A181', '#784931', '#57331F', '#BA8B72'];
    const CABELOS = ['#191847', '#2C2C2C', '#57331F', '#2F3676', '#784931'];
    const CABELOS_EDITOR = CABELOS.concat(['#C8321E', '#F2F2F7']); // + ruivo e branco, só no editor
    const FUNDOS = ['#E1E5FF', '#FFE6C2', '#D0EDE8', '#FFDCD8', '#C1DEE2', '#EDE4F7'];
    const CABECAS = ['afro', 'airy', 'caesar', 'chongo', 'curly', 'hijab-1', 'hijab2', 'long', 'no-hair',
        'pony', 'rad', 'short-1', 'short-2', 'short-beard', 'top', 'turban-1', 'turban2', 'wavy'];

    // O sprite (gerado por scripts/gerar_sprite_avatares.js) entra inline no documento antes do primeiro avatar.
    function garantirSprite() {
        if (document.getElementById('hm-sprite') || !document.body || !window.HM_SPRITE) return;
        const caixa = document.createElement('div');
        caixa.id = 'hm-sprite';
        caixa.hidden = true;
        caixa.innerHTML = window.HM_SPRITE;
        document.body.insertBefore(caixa, document.body.firstChild);
    }

    function hash(texto) {
        let h = 2166136261;
        const s = String(texto || '');
        for (let i = 0; i < s.length; i++) {
            h ^= s.charCodeAt(i);
            h = Math.imul(h, 16777619);
        }
        return h >>> 0;
    }

    // Mesmo nome sempre gera a mesma pessoa
    function avatar(nome, tamanho) {
        garantirSprite();
        const h = hash(nome);
        const cabeca = CABECAS[h % CABECAS.length];
        const pele = PELES[(h >>> 3) % PELES.length];
        const cabelo = CABELOS[(h >>> 6) % CABELOS.length];
        const fundo = FUNDOS[(h >>> 9) % FUNDOS.length];
        const medida = tamanho ? `--s:${tamanho};` : '';
        return `<span class="hm-avatar" role="img" aria-hidden="true" style="${medida}background:${fundo};--hm-skin:${pele};--hm-hair:${cabelo}">`
            + `<svg viewBox="0 0 88 84"><use href="#h-${cabeca}"></use></svg></span>`;
    }

    // Personagem completo: pessoa('standing-5', 'h-48') ou pessoa('sitting-2')
    function pessoa(arquivo, classes) {
        return `<img src="${BASE}pessoas/${arquivo}.svg" alt="" aria-hidden="true" draggable="false" class="${classes || ''}">`;
    }

    function cena(arquivo, classes) {
        return `<img src="${BASE}cenas/${arquivo}.svg" alt="" aria-hidden="true" draggable="false" class="${classes || ''}">`;
    }

    // Bloco de “nada por aqui”: personagem + título + frase
    function vazio(arquivo, titulo, texto, extra) {
        return `<div class="hm-empty">${pessoa(arquivo)}<h4>${titulo}</h4>${texto ? `<p>${texto}</p>` : ''}${extra || ''}</div>`;
    }

    // ---------- Hora do dia: saudação e arte da boas-vindas ----------
    function periodo(data) {
        const h = (data || new Date()).getHours();
        return h < 12 ? 'manha' : (h < 18 ? 'tarde' : 'noite');
    }
    const SAUDACAO = { manha: 'Bom dia', tarde: 'Boa tarde', noite: 'Boa noite' };

    // Cada período tem o seu par de personagens
    const ARTE_HERO = {
        manha: ['standing-3', 'standing-13'],
        tarde: ['standing-9', 'sitting-1'],
        noite: ['standing-14', 'sitting-6']
    };
    // Personagens do aviso do Classroom: nunca os da boas-vindas (nem os fixos da barra lateral e dos modais)
    const ARTE_CLASSROOM = ['standing-15', 'standing-8', 'standing-22', 'standing-1', 'standing-7'];

    function arteHero(p) { return ARTE_HERO[p || periodo()]; }
    function arteClassroom(p) {
        const emUso = arteHero(p);
        const livres = ARTE_CLASSROOM.filter(a => !emUso.includes(a));
        return livres[0];
    }

    // ---------- Avatar personalizável do usuário ----------
    const PELES_EDITOR = ['#F3D2B3', '#D4A181', '#B28B67', '#915B3C', '#784931', '#57331F'];
    const CHAVE_AVATAR = 'cesar_avatar_usuario';

    function avatarSalvo() {
        try {
            const bruto = localStorage.getItem(CHAVE_AVATAR);
            return bruto ? JSON.parse(bruto) : null;
        } catch (_) { return null; }
    }
    function salvarAvatar(cfg) {
        try { localStorage.setItem(CHAVE_AVATAR, JSON.stringify(cfg)); } catch (_) { /* sem armazenamento: vale só nesta sessão */ }
    }
    function avatarPadrao() {
        const h = hash('tutor');
        return { cabeca: CABECAS[h % CABECAS.length], pele: PELES_EDITOR[2], cabelo: CABELOS[0], fundo: FUNDOS[0] };
    }
    function avatarConfig(cfg, tamanho) {
        garantirSprite();
        const c = Object.assign(avatarPadrao(), cfg || {});
        const medida = tamanho ? `--s:${tamanho};` : '';
        return `<span class="hm-avatar" role="img" aria-hidden="true" style="${medida}background:${c.fundo};--hm-skin:${c.pele};--hm-hair:${c.cabelo}">`
            + `<svg viewBox="0 0 88 84"><use href="#h-${c.cabeca}"></use></svg></span>`;
    }

    window.HM = {
        avatar, pessoa, cena, vazio, hash,
        periodo, SAUDACAO, arteHero, arteClassroom,
        CABECAS, CABELOS, CABELOS_EDITOR, FUNDOS, PELES_EDITOR, avatarSalvo, salvarAvatar, avatarPadrao, avatarConfig
    };
})();
