(() => {
  const PHONE = '5516992306983';

  const VEHICLES = {
    carro: {
      label: 'Carro',
      image: './assets/higienizacao.webp',
      isInterior: true,
      alt: 'Interior automotivo higienizado com bancos de couro escuros e acabamento fosco limpo',
      caption: 'Cuidado completo por fora e por dentro para carros de passeio, SUVs, picapes e esportivos em Franca.',
      services: [
        {
          name: 'Vitrificação',
          featured: true,
          tag: 'Destaque',
          meta: 'Proteção cerâmica & brilho',
          description: 'Preparação técnica e revestimento cerâmico para brilho profundo, proteção do verniz e facilidade nas lavagens.'
        },
        {
          name: 'Polimento técnico',
          meta: 'Correção de verniz',
          description: 'Correção de marcas leves e opacidade para devolver reflexão nítida e uniformidade à pintura.'
        },
        {
          name: 'Lavagem detalhada',
          meta: 'Carroceria & rodas',
          description: 'Limpeza minuciosa de carroceria, rodas, caixas de roda, cantos e pneus sem agressão ao verniz.'
        },
        {
          name: 'Higienização interna',
          meta: 'Couro, bancos & painel',
          description: 'Limpeza profunda de bancos, painéis, carpetes e pontos de contato para renovar o ambiente interno.'
        }
      ]
    },
    moto: {
      label: 'Moto',
      image: './assets/moto-detalhamento.webp',
      isInterior: false,
      alt: 'Moto esportiva limpa e brilhante em estúdio de estética automotiva após detalhamento e proteção',
      caption: 'Atenção redobrada em carenagens, tanque, motor exposto e acabamentos metálicos da sua moto.',
      services: [
        {
          name: 'Vitrificação',
          featured: true,
          tag: 'Destaque',
          meta: 'Tanque & carenagens',
          description: 'Proteção cerâmica em tanque e carenagens para manter o brilho intenso e facilitar a limpeza após rodagem.'
        },
        {
          name: 'Lavagem detalhada',
          meta: 'Motor & peças expostas',
          description: 'Limpeza técnica de carenagens, motor, suspensões, rodas e áreas de difícil acesso com produtos adequados.'
        },
        {
          name: 'Polimento e realce de brilho',
          meta: 'Pintura & bolha',
          description: 'Tratamento dedicado a tanques, bolhas e peças pintadas para reduzir marcas de uso e realçar o acabamento.'
        }
      ]
    }
  };

  let state = {
    vehicleKey: 'carro',
    serviceName: 'Vitrificação',
    model: ''
  };

  // Interactive Before / After Slider
  const compareStage = document.getElementById('compare-stage');
  const compareSlider = document.getElementById('compare-slider');

  if (compareStage && compareSlider) {
    const syncSplit = (val) => {
      compareStage.style.setProperty('--split', `${val}%`);
    };
    syncSplit(compareSlider.value);
    compareSlider.addEventListener('input', () => syncSplit(compareSlider.value));
  }

  // Vehicle Atelier Tabs + Service Rows
  const tabs = Array.from(document.querySelectorAll('.vehicle-tab'));
  const panel = document.getElementById('panel-veiculo');
  const frameEl = document.getElementById('vehicle-frame');
  const imgEl = document.getElementById('vehicle-img');
  const captionEl = document.getElementById('vehicle-caption');
  const listEl = document.getElementById('service-list');

  // Configurator Elements
  const configVehicleBtns = Array.from(document.querySelectorAll('[data-config-vehicle]'));
  const configServicesEl = document.getElementById('config-services');
  const modelInput = document.getElementById('quote-model');
  const form = document.getElementById('quote-form');
  const summaryVehicle = document.getElementById('summary-vehicle');
  const summaryService = document.getElementById('summary-service');
  const summaryModel = document.getElementById('summary-model');
  const previewEl = document.getElementById('quote-preview');

  function buildMessage() {
    const data = VEHICLES[state.vehicleKey] || VEHICLES.carro;
    const article = state.vehicleKey === 'moto' ? 'minha moto' : 'meu carro';
    const modelClean = state.model.trim();
    const vehicleDesc = modelClean ? `${article} (${modelClean})` : article;
    return `Olá! Vim pelo site da Brilhus Garage e quero um orçamento de ${state.serviceName} para ${vehicleDesc}.`;
  }

  function renderSummary() {
    const data = VEHICLES[state.vehicleKey] || VEHICLES.carro;
    summaryVehicle.textContent = data.label;
    summaryService.textContent = state.serviceName;
    summaryModel.textContent = state.model.trim() || 'Não informado';
    previewEl.textContent = `“${buildMessage()}”`;
  }

  function renderConfigServices() {
    const data = VEHICLES[state.vehicleKey] || VEHICLES.carro;
    if (!data.services.some((s) => s.name === state.serviceName)) {
      state.serviceName = data.services[0].name;
    }

    configVehicleBtns.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.configVehicle === state.vehicleKey));
    });

    configServicesEl.innerHTML = data.services
      .map(
        (s) => `
          <button
            type="button"
            class="select-tile"
            data-config-service="${s.name}"
            aria-pressed="${String(s.name === state.serviceName)}"
          >
            <span class="tile-title">${s.name}</span>
            <span class="tile-meta">${s.meta}</span>
          </button>
        `
      )
      .join('');

    configServicesEl.querySelectorAll('[data-config-service]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.serviceName = btn.dataset.configService;
        configServicesEl.querySelectorAll('[data-config-service]').forEach((item) => {
          item.setAttribute('aria-pressed', String(item.dataset.configService === state.serviceName));
        });
        renderSummary();
      });
    });

    renderSummary();
  }

  function selectVehicle(key, { updateUrl = true, focusTab = false, preferredService = null } = {}) {
    const activeKey = VEHICLES[key] ? key : 'carro';
    const data = VEHICLES[activeKey];
    state.vehicleKey = activeKey;
    if (preferredService && data.services.some((s) => s.name === preferredService)) {
      state.serviceName = preferredService;
    } else if (!data.services.some((s) => s.name === state.serviceName)) {
      state.serviceName = data.services[0].name;
    }

    tabs.forEach((tab) => {
      const isActive = tab.dataset.vehicle === activeKey;
      tab.setAttribute('aria-selected', String(isActive));
      tab.tabIndex = isActive ? 0 : -1;
      if (isActive) {
        panel.setAttribute('aria-labelledby', tab.id);
        if (focusTab) tab.focus();
      }
    });

    imgEl.style.opacity = '0.5';
    frameEl.classList.toggle('is-interior', Boolean(data.isInterior));
    imgEl.src = data.image;
    imgEl.alt = data.alt;
    imgEl.onload = () => {
      imgEl.style.opacity = '1';
    };
    if (imgEl.complete) imgEl.style.opacity = '1';

    captionEl.textContent = data.caption;

    listEl.innerHTML = data.services
      .map(
        (service) => `
          <li class="service-row">
            <div class="service-info">
              <div class="service-head">
                <h3>${service.name}</h3>
                ${service.tag ? `<span class="service-flag">${service.tag}</span>` : ''}
              </div>
              <p>${service.description}</p>
            </div>
            <button type="button" class="service-pick" data-pick-service="${service.name}">Orçar</button>
          </li>
        `
      )
      .join('');

    listEl.querySelectorAll('.service-pick').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.serviceName = btn.dataset.pickService;
        renderConfigServices();
        document.getElementById('orcamento').scrollIntoView({ behavior: 'smooth' });
        modelInput.focus({ preventScroll: true });
      });
    });

    renderConfigServices();

    if (updateUrl && window.history && window.history.replaceState) {
      const url = new URL(window.location.href);
      url.searchParams.set('veiculo', activeKey);
      window.history.replaceState(null, '', url.toString());
    }
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => selectVehicle(tab.dataset.vehicle));
    tab.addEventListener('keydown', (event) => {
      let nextIndex = null;
      if (event.key === 'ArrowRight') nextIndex = (index + 1) % tabs.length;
      if (event.key === 'ArrowLeft') nextIndex = (index - 1 + tabs.length) % tabs.length;
      if (nextIndex !== null) {
        event.preventDefault();
        selectVehicle(tabs[nextIndex].dataset.vehicle, { focusTab: true });
      }
    });
  });

  configVehicleBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      selectVehicle(btn.dataset.configVehicle);
    });
  });

  modelInput.addEventListener('input', () => {
    state.model = modelInput.value;
    renderSummary();
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const url = `https://wa.me/${PHONE}?text=${encodeURIComponent(buildMessage())}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  });

  const initial = new URLSearchParams(window.location.search).get('veiculo');
  selectVehicle(initial && VEHICLES[initial] ? initial : 'carro', { updateUrl: false });
})();
