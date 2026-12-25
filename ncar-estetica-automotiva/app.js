(() => {
  'use strict';

  const WHATSAPP_NUMBER = '5512991852423';
  const INSTAGRAM_URL = 'https://www.instagram.com/ncar.esteticaauto/';

  /* ========================================================================
     1. MENU MOBILE
     ======================================================================== */
  const navToggle = document.querySelector('.nav-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');

  if (navToggle && mobileDrawer) {
    const closeMenu = () => {
      navToggle.setAttribute('aria-expanded', 'false');
      mobileDrawer.hidden = true;
    };

    navToggle.addEventListener('click', () => {
      const open = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!open));
      mobileDrawer.hidden = open;
    });

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !mobileDrawer.hidden) closeMenu();
    });
  }

  /* ========================================================================
     2. HERO INTERATIVO 4 ESTÁGIOS (SCROLL + CLIQUE + ARRASTE)
     ======================================================================== */
  const heroTrack = document.getElementById('hero-track');
  const heroViewport = document.getElementById('hero-viewport');
  const imgFoam = document.getElementById('hero-img-foam');
  const imgRinse = document.getElementById('hero-img-rinse');
  const imgClean = document.getElementById('hero-img-clean');
  const scanner = document.getElementById('hero-scanner');
  const scannerPillText = document.getElementById('scanner-pill-text');
  const heroHeadline = document.getElementById('hero-headline');
  const heroProgressFill = document.getElementById('hero-progress-fill');
  const heroStepBtns = Array.from(document.querySelectorAll('[data-hero-step]'));

  const HERO_STAGES = [
    { headline: 'VOLTE A SE APAIXONAR PELO SEU CARRO.', pill: '01 SUJO' },
    { headline: 'ESPUMA ATIVA SOLTA CADA GRÃO DE SUJEIRA.', pill: '02 ESPUMA' },
    { headline: 'ENXÁGUE SEGURO SEM RISCAR O VERNIZ.', pill: '03 ENXÁGUE' },
    { headline: 'BRILHO EM QUE VOCÊ SE ENXERGA.', pill: '04 BRILHO NCAR' },
  ];

  let currentHeadlineIndex = 0;
  let manualOverride = false;
  let heroProgress = 0;

  function renderHeroProgress(p) {
    const clamped = Math.max(0, Math.min(1, p));
    heroProgress = clamped;

    // 3 transições suaves: [0..0.333] dirty->foam, [0.333..0.666] foam->rinse, [0.666..1] rinse->clean
    const seg1 = Math.max(0, Math.min(1, clamped / 0.3333));
    const seg2 = Math.max(0, Math.min(1, (clamped - 0.3333) / 0.3333));
    const seg3 = Math.max(0, Math.min(1, (clamped - 0.6666) / 0.3334));

    if (imgFoam) imgFoam.style.clipPath = `inset(0 ${(1 - seg1) * 100}% 0 0)`;
    if (imgRinse) imgRinse.style.clipPath = `inset(0 ${(1 - seg2) * 100}% 0 0)`;
    if (imgClean) imgClean.style.clipPath = `inset(0 ${(1 - seg3) * 100}% 0 0)`;

    let activeSegPos = 0;
    let stageIndex = 0;
    let pillLabel = '02 ESPUMA';
    let showBeam = false;

    if (clamped < 0.3333) {
      activeSegPos = seg1 * 100;
      stageIndex = seg1 > 0.55 ? 1 : 0;
      pillLabel = '02 ESPUMA';
      showBeam = seg1 > 0.015 && seg1 < 0.985;
    } else if (clamped < 0.6666) {
      activeSegPos = seg2 * 100;
      stageIndex = seg2 > 0.55 ? 2 : 1;
      pillLabel = '03 ENXÁGUE';
      showBeam = seg2 > 0.015 && seg2 < 0.985;
    } else {
      activeSegPos = seg3 * 100;
      stageIndex = seg3 > 0.5 ? 3 : 2;
      pillLabel = '04 BRILHO NCAR';
      showBeam = seg3 > 0.015 && seg3 < 0.985;
    }

    if (scanner) {
      scanner.style.left = `${activeSegPos}%`;
      scanner.classList.toggle('is-visible', showBeam);
    }
    if (scannerPillText) scannerPillText.textContent = pillLabel;
    if (heroProgressFill) heroProgressFill.style.width = `${clamped * 100}%`;

    if (stageIndex !== currentHeadlineIndex && heroHeadline) {
      currentHeadlineIndex = stageIndex;
      heroHeadline.textContent = HERO_STAGES[stageIndex].headline;
    }

    heroStepBtns.forEach((btn, idx) => {
      btn.classList.toggle('is-active', idx === stageIndex);
    });
  }

  function updateHeroFromScroll() {
    if (!heroTrack || manualOverride) return;
    const rect = heroTrack.getBoundingClientRect();
    const scrollable = heroTrack.offsetHeight - window.innerHeight;
    if (scrollable <= 0) return;
    const progress = -rect.top / scrollable;
    renderHeroProgress(progress);
  }

  let scrollRaf = 0;
  window.addEventListener('scroll', () => {
    manualOverride = false;
    if (!scrollRaf) {
      scrollRaf = requestAnimationFrame(() => {
        scrollRaf = 0;
        updateHeroFromScroll();
      });
    }
  }, { passive: true });

  // Clique direto nos 4 passos
  heroStepBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.heroStep || 0);
      const targetProgress = idx / 3;
      if (heroTrack) {
        const scrollable = heroTrack.offsetHeight - window.innerHeight;
        const targetY = heroTrack.offsetTop + scrollable * targetProgress;
        window.scrollTo({ top: targetY, behavior: 'smooth' });
      }
      renderHeroProgress(targetProgress);
    });
  });

  // Arraste horizontal direto no palco hero
  if (heroViewport) {
    let draggingHero = false;
    const applyPointerHero = (clientX) => {
      const rect = heroViewport.getBoundingClientRect();
      const xRatio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      manualOverride = true;
      renderHeroProgress(xRatio);
    };

    heroViewport.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button, a')) return;
      draggingHero = true;
      heroViewport.setPointerCapture(e.pointerId);
      applyPointerHero(e.clientX);
    });
    heroViewport.addEventListener('pointermove', (e) => {
      if (!draggingHero) return;
      applyPointerHero(e.clientX);
    });
    heroViewport.addEventListener('pointerup', () => { draggingHero = false; });
    heroViewport.addEventListener('pointercancel', () => { draggingHero = false; });
  }

  renderHeroProgress(0.08);

  /* ========================================================================
     3. AGENDAMENTO INTERATIVO + LINKS WHATSAPP / INSTAGRAM
     ======================================================================== */
  const form = document.getElementById('booking-form');
  const msgPreview = document.getElementById('message-preview');
  const serviceError = document.getElementById('service-error');
  const btnSubmitWa = document.getElementById('btn-submit-wa');
  const btnSubmitIg = document.getElementById('btn-submit-ig');
  const btnCopyMini = document.getElementById('btn-copy-mini');
  const dateInput = document.getElementById('input-date');

  // Definir data padrão para amanhã
  if (dateInput && !dateInput.value) {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const iso = tomorrow.toISOString().split('T')[0];
    dateInput.value = iso;
    dateInput.min = new Date().toISOString().split('T')[0];
  }

  function formatDateBR(iso) {
    if (!iso || !iso.includes('-')) return 'A combinar';
    const [y, m, d] = iso.split('-');
    return `${d}/${m}/${y}`;
  }

  function buildMessage() {
    if (!form) return '';
    const services = Array.from(form.querySelectorAll('input[name="servico"]:checked')).map((el) => el.value);
    const pkg = form.querySelector('input[name="pacote"]:checked')?.value || 'Serviços avulsos';
    const modalidade = form.querySelector('input[name="modalidade"]:checked')?.value || 'Atendimento a domicílio';
    const periodo = form.querySelector('input[name="periodo"]:checked')?.value || 'A combinar';
    const data = formatDateBR(dateInput?.value);
    const nome = document.getElementById('input-name')?.value.trim();
    const cidade = document.getElementById('input-city')?.value || 'Tremembé';
    const carro = document.getElementById('input-car')?.value.trim();
    const bairro = document.getElementById('input-neighborhood')?.value.trim();
    const obs = document.getElementById('input-notes')?.value.trim();

    const lines = [
      nome ? `Olá, NCAR! Meu nome é ${nome} e quero agendar um atendimento:` : 'Olá, NCAR! Quero agendar um atendimento:',
      '',
    ];

    if (pkg && pkg !== 'Serviços avulsos') {
      lines.push(`• Nível: ${pkg}`);
    }
    if (services.length > 0) {
      lines.push(`• Serviços: ${services.join(', ')}`);
    } else if (pkg === 'Serviços avulsos') {
      lines.push('• Serviços: A definir na avaliação');
    }

    lines.push(`• Atendimento: ${modalidade}`);
    lines.push(`• Cidade: ${cidade}${bairro ? ` (${bairro})` : ''}`);
    if (carro) lines.push(`• Veículo: ${carro}`);
    lines.push(`• Dia e período: ${data} · ${periodo}`);
    if (obs) lines.push(`• Observações: ${obs}`);
    lines.push('', 'Pode me passar o orçamento e a disponibilidade?');

    return lines.join('\n');
  }

  function syncBookingUI() {
    if (!form) return;
    const services = form.querySelectorAll('input[name="servico"]:checked');
    const pkg = form.querySelector('input[name="pacote"]:checked')?.value || 'Serviços avulsos';
    const valid = services.length > 0 || pkg !== 'Serviços avulsos';
    if (serviceError) serviceError.hidden = valid;

    const text = buildMessage();
    if (msgPreview) msgPreview.textContent = text;
    if (btnSubmitWa) {
      btnSubmitWa.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
    }
  }

  if (form) {
    form.addEventListener('input', syncBookingUI);
    form.addEventListener('change', syncBookingUI);
    syncBookingUI();
  }

  // Botões nos cards de pacotes e serviços selecionam automaticamente e rolam pro agendamento
  document.querySelectorAll('[data-choose-package]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const pkgName = btn.dataset.choosePackage;
      const radio = form?.querySelector(`input[name="pacote"][value="${pkgName}"]`);
      if (radio) {
        radio.checked = true;
        syncBookingUI();
      }
      document.getElementById('agendar')?.scrollIntoView({ behavior: 'smooth' });
      showToast(`Nível selecionado: ${pkgName.split('—')[0].trim()}`);
    });
  });

  document.querySelectorAll('[data-select-service]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const srvName = btn.dataset.selectService;
      const cb = form?.querySelector(`input[name="servico"][value="${srvName}"]`);
      if (cb) {
        cb.checked = true;
        syncBookingUI();
      }
      document.getElementById('agendar')?.scrollIntoView({ behavior: 'smooth' });
      showToast(`Serviço adicionado: ${srvName}`);
    });
  });

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    }
  }

  btnCopyMini?.addEventListener('click', async () => {
    await copyText(buildMessage());
    showToast('Mensagem copiada! Só colar no WhatsApp ou Direct.');
  });

  btnSubmitIg?.addEventListener('click', async () => {
    await copyText(buildMessage());
    showToast('Resumo copiado! Abrindo Instagram @ncar.esteticaauto…');
    window.open(INSTAGRAM_URL, '_blank', 'noopener,noreferrer');
  });

  /* ========================================================================
     4. LIGHTBOX DOS TRABALHOS REAIS
     ======================================================================== */
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');

  document.querySelectorAll('[data-lightbox-src]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      if (!lightbox || !lightboxImg) return;
      lightboxImg.src = trigger.dataset.lightboxSrc || '';
      lightboxImg.alt = trigger.dataset.lightboxCaption || 'Trabalho real NCAR';
      if (lightboxCaption) lightboxCaption.textContent = trigger.dataset.lightboxCaption || '';
      lightbox.hidden = false;
      document.body.style.overflow = 'hidden';
    });
  });

  const closeLightbox = () => {
    if (!lightbox) return;
    lightbox.hidden = true;
    document.body.style.overflow = '';
  };

  lightbox?.querySelectorAll('[data-lightbox-close]').forEach((el) => {
    el.addEventListener('click', closeLightbox);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightbox && !lightbox.hidden) closeLightbox();
  });

  /* ========================================================================
     5. TOAST
     ======================================================================== */
  const toastEl = document.getElementById('toast');
  let toastTimer = 0;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.hidden = true;
    }, 3200);
  }
})();
