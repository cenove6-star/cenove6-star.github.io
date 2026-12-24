(() => {
  'use strict';

  const INSTAGRAM_DM_URL = 'https://ig.me/m/ncar.esteticaauto';
  const WHATSAPP_NUMBER = '5512991852423';

  // 1. Mobile navigation drawer
  const menuToggle = document.querySelector('.menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');

  const closeMenu = () => {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Abrir menu');
    mobileMenu.hidden = true;
  };

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', () => {
      const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!expanded));
      menuToggle.setAttribute('aria-label', expanded ? 'Abrir menu' : 'Fechar menu');
      mobileMenu.hidden = expanded;
    });

    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });
  }

  // 2. Interactive before/after comparison slider (pointer capture + keyboard)
  const compareStage = document.querySelector('[data-compare]');
  if (compareStage) {
    const clipEl = compareStage.querySelector('[data-compare-clip]');
    const handleEl = compareStage.querySelector('[data-compare-handle]');
    let currentPct = 52;
    let dragging = false;

    const applyPct = (pct) => {
      const clamped = Math.max(8, Math.min(92, pct));
      currentPct = Math.round(clamped);
      if (clipEl) clipEl.style.clipPath = `inset(0 ${100 - currentPct}% 0 0)`;
      if (handleEl) {
        handleEl.style.left = `${currentPct}%`;
        handleEl.setAttribute('aria-valuenow', String(currentPct));
      }
    };

    const updateFromClientX = (clientX) => {
      const rect = compareStage.getBoundingClientRect();
      if (!rect.width) return;
      const pct = ((clientX - rect.left) / rect.width) * 100;
      applyPct(pct);
    };

    compareStage.addEventListener('pointerdown', (e) => {
      if (dragging) return;
      dragging = true;
      compareStage.setPointerCapture(e.pointerId);
      updateFromClientX(e.clientX);
    });

    compareStage.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      updateFromClientX(e.clientX);
    });

    const stopDrag = () => {
      dragging = false;
    };

    compareStage.addEventListener('pointerup', stopDrag);
    compareStage.addEventListener('pointercancel', stopDrag);

    if (handleEl) {
      handleEl.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          applyPct(currentPct - 5);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          applyPct(currentPct + 5);
        } else if (e.key === 'Home') {
          e.preventDefault();
          applyPct(8);
        } else if (e.key === 'End') {
          e.preventDefault();
          applyPct(92);
        }
      });
    }

    applyPct(52);
  }

  // 3. Service tabs
  const serviceTabs = Array.from(document.querySelectorAll('[data-service-tab]'));
  const servicePanels = Array.from(document.querySelectorAll('.service-panel'));

  const activateTab = (tabId) => {
    serviceTabs.forEach((tab) => {
      const active = tab.dataset.serviceTab === tabId;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    });
    servicePanels.forEach((panel) => {
      const active = panel.id === `panel-${tabId}`;
      panel.classList.toggle('is-active', active);
      panel.hidden = !active;
    });
  };

  serviceTabs.forEach((tab) => {
    tab.addEventListener('click', () => activateTab(tab.dataset.serviceTab));
  });

  // 4. Lightbox for real NCAR works
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  let lastFocused = null;

  const closeLightbox = () => {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.style.overflow = '';
    if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus();
    }
  };

  document.querySelectorAll('[data-lightbox-src]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!lightbox || !lightboxImg || !lightboxCaption) return;
      lastFocused = btn;
      lightboxImg.src = btn.dataset.lightboxSrc || '';
      lightboxImg.alt = btn.dataset.lightboxCaption || 'Trabalho NCAR Estética Automotiva';
      lightboxCaption.textContent = btn.dataset.lightboxCaption || '';
      lightbox.hidden = false;
      document.body.style.overflow = 'hidden';
      const closeBtn = lightbox.querySelector('.lightbox-close');
      if (closeBtn) closeBtn.focus();
    });
  });

  document.querySelectorAll('[data-lightbox-close]').forEach((el) => {
    el.addEventListener('click', closeLightbox);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeLightbox();
      closeMenu();
    }
  });

  // 5. Toast feedback (Sonner-style)
  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  const showToast = (text) => {
    if (!toastEl) return;
    toastEl.textContent = text;
    toastEl.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 4200);
  };

  // 6. Booking configurator + live Instagram DM & WhatsApp message builder
  const form = document.getElementById('booking-form');
  const previewEl = document.getElementById('message-preview');
  const serviceErrorEl = document.getElementById('service-error');
  const dataInput = document.getElementById('data-input');
  const btnSendIg = document.getElementById('btn-send-ig');
  const btnCopyMsg = document.getElementById('btn-copy-msg');
  const btnSendWa = document.getElementById('btn-send-wa');

  // Set default date to tomorrow in local browser timezone
  if (dataInput && !dataInput.value) {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const yyyy = tomorrow.getFullYear();
    const mm = String(tomorrow.getMonth() + 1).padStart(2, '0');
    const dd = String(tomorrow.getDate()).padStart(2, '0');
    dataInput.min = `${yyyy}-${mm}-${dd}`;
    dataInput.value = `${yyyy}-${mm}-${dd}`;
  }

  const formatDatePt = (iso) => {
    if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return 'A combinar';
    const [y, m, d] = iso.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    try {
      return new Intl.DateTimeFormat('pt-BR', {
        weekday: 'short',
        day: '2-digit',
        month: '2-digit',
      }).format(dt);
    } catch {
      return `${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}`;
    }
  };

  const getSelectedServices = () => {
    if (!form) return [];
    return Array.from(form.querySelectorAll('input[name="servico"]:checked')).map((el) => el.value);
  };

  const buildMessage = () => {
    const services = getSelectedServices();
    const porte = form?.querySelector('input[name="porte"]:checked')?.value || 'Hatch';
    const modelo = (document.getElementById('modelo-carro')?.value || '').trim();
    const cidade = document.getElementById('cidade-select')?.value || 'Tremembé';
    const localTipo = document.getElementById('local-tipo')?.value || 'Casa / Garagem residencial';
    const bairro = (document.getElementById('bairro-input')?.value || '').trim();
    const dataFmt = formatDatePt(dataInput?.value || '');
    const horario = document.getElementById('horario-select')?.value || 'A combinar';
    const nome = (document.getElementById('nome-cliente')?.value || '').trim();
    const obs = (document.getElementById('obs-cliente')?.value || '').trim();

    const greeting = nome
      ? `Olá, pessoal da NCAR! Aqui é ${nome}. Quero agendar um atendimento:`
      : 'Olá, pessoal da NCAR! Vi o site de vocês e quero agendar um atendimento:';

    const servicoTxt = services.length ? services.join(' + ') : 'A definir';
    const veiculoTxt = modelo ? `${porte} (${modelo})` : porte;
    const localTxt = bairro ? `${cidade} — ${bairro} (${localTipo})` : `${cidade} (${localTipo})`;

    const lines = [
      greeting,
      '',
      `• Serviço: ${servicoTxt}`,
      `• Veículo: ${veiculoTxt}`,
      `• Local: ${localTxt}`,
      `• Dia e horário preferido: ${dataFmt}, ${horario}`,
    ];

    if (obs) {
      lines.push(`• Observação: ${obs}`);
    }

    lines.push('', 'Vocês têm disponibilidade nesse horário? Qual fica o valor certinho?');
    return lines.join('\n');
  };

  const updatePreview = () => {
    const services = getSelectedServices();
    if (serviceErrorEl) {
      serviceErrorEl.hidden = services.length > 0;
    }
    const msg = buildMessage();
    if (previewEl) {
      previewEl.textContent = msg;
    }
    if (btnSendWa) {
      btnSendWa.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
    }
  };

  const copyText = async (text) => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {
      // Fallback below
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch {
      return false;
    }
  };

  if (form) {
    form.addEventListener('input', updatePreview);
    form.addEventListener('change', updatePreview);
  }

  // Buttons from Services section pre-select the service and jump smoothly to booking
  document.querySelectorAll('[data-pick-service]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetName = btn.dataset.pickService;
      if (form && targetName) {
        const boxes = Array.from(form.querySelectorAll('input[name="servico"]'));
        boxes.forEach((box) => {
          box.checked = box.value === targetName;
        });
        updatePreview();
      }
      const agendar = document.getElementById('agendar');
      if (agendar) agendar.scrollIntoView({ behavior: 'smooth' });
      showToast(`“${targetName}” selecionado no seu agendamento.`);
    });
  });

  if (btnCopyMsg) {
    btnCopyMsg.addEventListener('click', async () => {
      if (getSelectedServices().length === 0) {
        if (serviceErrorEl) serviceErrorEl.hidden = false;
        showToast('Selecione pelo menos um serviço antes de copiar.');
        return;
      }
      const msg = buildMessage();
      const ok = await copyText(msg);
      if (ok) {
        const original = btnCopyMsg.textContent;
        btnCopyMsg.textContent = 'Mensagem copiada!';
        showToast('Mensagem copiada. Agora é só colar no Instagram da NCAR.');
        setTimeout(() => {
          btnCopyMsg.textContent = original;
        }, 2000);
      } else {
        showToast('Selecione e copie o texto da prévia acima.');
      }
    });
  }

  if (btnSendIg) {
    btnSendIg.addEventListener('click', async () => {
      if (getSelectedServices().length === 0) {
        if (serviceErrorEl) serviceErrorEl.hidden = false;
        showToast('Escolha pelo menos um serviço antes de abrir o Instagram.');
        return;
      }
      const msg = buildMessage();
      const copied = await copyText(msg);
      showToast(
        copied
          ? 'Mensagem copiada! Abrindo o Direct da @ncar.esteticaauto — é só colar e enviar.'
          : 'Abrindo o Direct da @ncar.esteticaauto. Copie a mensagem na prévia ao lado.'
      );
      window.open(INSTAGRAM_DM_URL, '_blank', 'noopener,noreferrer');
    });
  }

  updatePreview();
})();
