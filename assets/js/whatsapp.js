/* ==========================================================================
   PG CLINIC — Assistente de agendamento via WhatsApp
   --------------------------------------------------------------------------
   Sem backend. O paciente escolhe o serviço; a médica responsável é derivada
   automaticamente do serviço (menos fricção que perguntar duas vezes).
   A mensagem é montada e codificada na hora, abrindo o WhatsApp da médica.
   ========================================================================== */

const PG = (() => {
  'use strict';

  /* -------------------------------------------------- Dados das médicas -- */
  const MEDICAS = {
    luiza: {
      nome: 'Dra. Luiza',
      nomeCompleto: 'Dra. Luiza Polidório',
      fone: '5548998477504'
    },
    larissa: {
      nome: 'Dra. Larissa',
      nomeCompleto: 'Dra. Larissa Gomes',
      fone: '5548999110661'
    }
  };

  /* ---------------------------------------------------------- Serviços --- */
  /* As duas médicas realizam praticamente todos os procedimentos — nenhum
     serviço pertence a uma médica específica. 'area' só existe para as
     páginas internas pré-filtrarem a lista pelo assunto da página.        */
  const SERVICOS = [
    { id:'botox',        label:'Toxina botulínica',               area:'harmonizacao' },
    { id:'preenchimento',label:'Preenchimento labial',             area:'harmonizacao' },
    { id:'bioestimulador',label:'Bioestimulador de colágeno',      area:'harmonizacao' },
    { id:'contorno',     label:'Contorno mandibular e malar',      area:'harmonizacao' },
    { id:'fullface',     label:'Planejamento facial completo',     area:'harmonizacao' },
    { id:'alinhadores',  label:'Alinhadores invisíveis',           area:'odontologia' },
    { id:'lentes',       label:'Lentes de contato em cerâmica',    area:'odontologia' },
    { id:'facetas',      label:'Facetas de resina',                area:'odontologia' },
    { id:'clareamento',  label:'Clareamento dental',               area:'odontologia' },
    { id:'avaliacao',    label:'Ainda não sei — quero orientação', area:'ambos' }
  ];

  /* --------------------------------------------- Preferência de médica -- */
  /* O paciente escolhe o SERVIÇO; a médica não aparece na lista, porque as
     duas atendem praticamente o mesmo escopo. No fim ele diz se prefere
     alguma ou se aceita quem estiver disponível primeiro.                  */
  const PREFERENCIAS = [
    { id:'qualquer', label:'Quem estiver disponível primeiro', sub:'Recomendado' },
    { id:'luiza',    label:'Dra. Luiza Polidório' },
    { id:'larissa',  label:'Dra. Larissa Gomes' }
  ];

  /* ------------------------------------------- Construtor do link/texto -- */
  // Quando o paciente não tem preferência, o destino é sorteado uma vez por
  // abertura do assistente (não por serviço — as duas atendem tudo) e mantido
  // estável entre a prévia da mensagem e o envio.
  let semPreferenciaEscolha = null;

  function resolverMedica(pref) {
    if (pref && pref !== 'qualquer') return pref;
    if (!semPreferenciaEscolha) semPreferenciaEscolha = Math.random() < 0.5 ? 'luiza' : 'larissa';
    return semPreferenciaEscolha;
  }

  function montarMensagem(servico, pref, nome) {
    const destino = resolverMedica(pref);
    const m = MEDICAS[destino];
    const temPref = pref && pref !== 'qualquer';

    const saudacao = temPref
      ? (nome && nome.trim() ? `Olá, ${m.nome}! Me chamo ${nome.trim()}.` : `Olá, ${m.nome}!`)
      : (nome && nome.trim() ? `Olá! Me chamo ${nome.trim()}.` : 'Olá!');

    const interesse = servico
      ? ` Vim pelo site da Polidório & Gomes e tenho interesse em ${servico.label.toLowerCase()}.`
      : ' Vim pelo site da Polidório & Gomes e gostaria de saber mais sobre os tratamentos.';

    const disponibilidade = temPref
      ? ''
      : ' Não tenho preferência de profissional — pode ser quem estiver com a agenda disponível primeiro.';

    return `${saudacao}${interesse}${disponibilidade} Poderia me passar mais informações sobre a avaliação?`;
  }

  function buildWhatsAppLink(servico, pref, nome) {
    const m = MEDICAS[resolverMedica(pref)];
    if (!m) return '#';
    return `https://api.whatsapp.com/send?phone=${m.fone}&text=${encodeURIComponent(montarMensagem(servico, pref, nome))}`;
  }

  /* ----------------------------------------------------- Estado do modal - */
  let sel = null;
  let pref = 'qualquer';
  let areaAtiva = 'todos';

  const $ = (s, r = document) => r.querySelector(s);

  function listaFiltrada() {
    if (areaAtiva === 'todos') return SERVICOS;
    return SERVICOS.filter(s => s.area === areaAtiva || s.area === 'ambos');
  }

  function renderServicos() {
    const box = $('#svcList');
    if (!box) return;
    box.innerHTML = '';
    listaFiltrada().forEach(s => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'svc';
      b.setAttribute('aria-pressed', sel && sel.id === s.id ? 'true' : 'false');
      b.innerHTML = `<span class="s-name">${s.label}</span>`;
      b.addEventListener('click', () => { sel = s; renderServicos(); atualizarPreview(); });
      box.appendChild(b);
    });
  }

  function renderPreferencias() {
    const box = $('#prefList');
    if (!box) return;
    box.innerHTML = '';
    PREFERENCIAS.forEach(o => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'svc';
      b.setAttribute('aria-pressed', pref === o.id ? 'true' : 'false');
      b.innerHTML = `<span class="s-name">${o.label}</span>` +
                    (o.sub ? `<span class="s-doc">${o.sub}</span>` : '');
      b.addEventListener('click', () => { pref = o.id; renderPreferencias(); atualizarPreview(); });
      box.appendChild(b);
    });
  }

  function atualizarPreview() {
    const pv = $('#waPreview');
    const btn = $('#waSend');
    const nome = ($('#waNome') || {}).value || '';
    if (!pv || !btn) return;

    if (!sel) {
      pv.innerHTML = '<strong>Sua mensagem</strong>Escolha um tratamento acima para montarmos a mensagem.';
      btn.setAttribute('disabled', '');
      btn.textContent = 'Enviar no WhatsApp';
      return;
    }
    const destino = MEDICAS[resolverMedica(pref)];
    const titulo = (pref === 'qualquer')
      ? 'Sua mensagem'
      : `Sua mensagem para ${destino.nomeCompleto}`;
    pv.innerHTML = `<strong>${titulo}</strong>${montarMensagem(sel, pref, nome)}`;
    btn.removeAttribute('disabled');
    btn.textContent = (pref === 'qualquer') ? 'Enviar no WhatsApp' : `Enviar para ${destino.nome}`;
  }

  /* ---------------------------------------------------------- Abrir/fechar */
  function abrir(area) {
    areaAtiva = area || 'todos';
    sel = null;
    pref = 'qualquer';
    semPreferenciaEscolha = null;
    const pre = document.body.dataset.servicoPadrao;
    if (pre) sel = SERVICOS.find(s => s.id === pre) || null;

    renderServicos();
    renderPreferencias();
    atualizarPreview();
    const m = $('#waModal');
    m.classList.add('open');
    m.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    // O card é o container rolável: focar um campo do fim (o nome) fazia o
    // navegador rolar direto para a última etapa. Abre sempre no topo.
    const card = m.querySelector('.modal-card');
    if (card) card.scrollTop = 0;
    const close = $('#waClose');
    if (close) close.focus({ preventScroll: true });
  }

  function fechar() {
    const m = $('#waModal');
    m.classList.remove('open');
    m.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  /* ------------------------------------------------------------- Init ---- */
  function init() {
    const modal = $('#waModal');
    if (!modal) return;

    document.querySelectorAll('[data-wa-open]').forEach(el => {
      el.addEventListener('click', e => {
        e.preventDefault();
        abrir(el.dataset.waOpen);
      });
    });

    $('#waClose').addEventListener('click', fechar);
    modal.addEventListener('click', e => { if (e.target === modal) fechar(); });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && modal.classList.contains('open')) fechar();
    });

    const nomeInput = $('#waNome');
    if (nomeInput) nomeInput.addEventListener('input', atualizarPreview);

    $('#waSend').addEventListener('click', () => {
      if (!sel) return;
      const nome = nomeInput ? nomeInput.value : '';
      window.open(buildWhatsAppLink(sel, pref, nome), '_blank', 'noopener');
      fechar();
    });

    // Botão flutuante: leva à médica da área da página, ou abre o assistente
    const fab = $('#waFab');
    if (fab) fab.addEventListener('click', e => {
      e.preventDefault();
      abrir(document.body.dataset.area || 'todos');
    });
  }

  return { init, buildWhatsAppLink, MEDICAS, SERVICOS, PREFERENCIAS };
})();

document.addEventListener('DOMContentLoaded', PG.init);
