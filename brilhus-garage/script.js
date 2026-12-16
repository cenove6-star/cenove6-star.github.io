(() => {
  const PHONE = '5516992306983';

  const state = {
    vehicle: 'Carro',
    service: 'Vitrificação cerâmica',
    model: ''
  };

  const menuToggle = document.getElementById('menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const filterButtons = Array.from(document.querySelectorAll('.filter-pill'));
  const serviceCards = Array.from(document.querySelectorAll('.service-card'));
  const cardActions = Array.from(document.querySelectorAll('.card-action[data-select-service]'));
  const vehicleChips = Array.from(document.querySelectorAll('[data-q-vehicle]'));
  const serviceChips = Array.from(document.querySelectorAll('[data-q-service]'));
  const modelInput = document.getElementById('quote-model');
  const quoteForm = document.getElementById('quote-form');
  const quotePreview = document.getElementById('quote-preview');

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', () => {
      const open = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!open));
      mobileDrawer.hidden = open;
    });

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        menuToggle.setAttribute('aria-expanded', 'false');
        mobileDrawer.hidden = true;
      });
    });
  }

  function buildMessage() {
    const vehicleLabel = state.vehicle === 'Moto' ? 'minha moto' : 'meu carro';
    const modelPart = state.model.trim() ? ` (${state.model.trim()})` : '';
    return `Olá! Vi o site da Brilhus Garage e quero um orçamento de ${state.service} para ${vehicleLabel}${modelPart}.`;
  }

  function syncQuoteUI() {
    vehicleChips.forEach((btn) => {
      const active = btn.dataset.qVehicle === state.vehicle;
      btn.classList.toggle('is-selected', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    serviceChips.forEach((btn) => {
      const active = btn.dataset.qService === state.service;
      btn.classList.toggle('is-selected', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    if (quotePreview) {
      quotePreview.textContent = `Mensagem pronta: “${buildMessage()}”`;
    }
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      filterButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });

      serviceCards.forEach((card) => {
        if (filter === 'todos') {
          card.classList.remove('is-hidden');
          return;
        }
        const cats = (card.dataset.categories || '').split(' ');
        card.classList.toggle('is-hidden', !cats.includes(filter));
      });
    });
  });

  cardActions.forEach((btn) => {
    btn.addEventListener('click', () => {
      const svc = btn.dataset.selectService;
      const veh = btn.dataset.selectVehicle;
      if (veh) state.vehicle = veh;
      if (svc) {
        const match = serviceChips.find((c) => c.dataset.qService === svc);
        state.service = match ? match.dataset.qService : svc;
      }
      syncQuoteUI();

      const target = document.getElementById('orcamento');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  vehicleChips.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.vehicle = btn.dataset.qVehicle;
      syncQuoteUI();
    });
  });

  serviceChips.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.service = btn.dataset.qService;
      syncQuoteUI();
    });
  });

  if (modelInput) {
    modelInput.addEventListener('input', () => {
      state.model = modelInput.value;
      syncQuoteUI();
    });
  }

  if (quoteForm) {
    quoteForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const url = `https://wa.me/${PHONE}?text=${encodeURIComponent(buildMessage())}`;
      window.open(url, '_blank', 'noopener,noreferrer');
    });
  }

  syncQuoteUI();
})();
