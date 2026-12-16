(() => {
  const PHONE = '5519996726439';

  const SLIDES = [
    {
      eyebrow: 'QUER AUMENTAR SUA AUTOESTIMA?',
      title: 'Mãos Impecáveis.<br>Confiança Todo Dia.',
      subtitle: 'Cansada de unhas que quebram fácil ou perdem o brilho? Conquiste unhas quadradas em fibra finas, resistentes e com aparência natural em Rio Claro.',
      image: './assets/quadrada.webp',
      alt: 'Mãos com alongamento em fibra no formato quadrado com acabamento brilhante em luz natural suave',
      ctaText: 'QUERO AGENDAR MEU HORÁRIO',
      waText: 'Oi, Bianca! Vi seu site e quero agendar meu alongamento em fibra no formato Quadrada.'
    },
    {
      eyebrow: 'SINTA-SE AINDA MAIS CONFIANTE',
      title: 'Delicadeza Que<br>Transforma o Olhar.',
      subtitle: 'O formato amendoado alonga visualmente os dedos, combina com tudo e deixa suas mãos sempre prontas sem esforço.',
      image: './assets/amendoada.webp',
      alt: 'Mãos com alongamento em fibra no formato amendoado em tom translúcido sob luz natural',
      ctaText: 'QUERO A AMENDOADA',
      waText: 'Oi, Bianca! Gostei muito do formato Amendoada no seu site e quero consultar horários.'
    },
    {
      eyebrow: 'PRESENÇA EM CADA DETALHE',
      title: 'Unhas Marcantes.<br>Brilho Que Dura.',
      subtitle: 'Estrutura em fibra esculpida sob medida para manter suas unhas firmes, alinhadas e bonitas até o dia da manutenção.',
      image: './assets/bailarina.webp',
      alt: 'Mãos com alongamento em fibra no formato bailarina em acabamento liso sobre travertino',
      ctaText: 'QUERO A BAILARINA',
      waText: 'Oi, Bianca! Gostei muito do formato Bailarina no seu site e quero consultar horários.'
    }
  ];

  const heroImg = document.getElementById('hero-img');
  const heroEyebrow = document.getElementById('hero-eyebrow');
  const heroTitle = document.getElementById('hero-title');
  const heroSubtitle = document.getElementById('hero-subtitle');
  const heroCta = document.getElementById('hero-cta');
  const prevBtn = document.getElementById('hero-prev');
  const nextBtn = document.getElementById('hero-next');
  const catButtons = Array.from(document.querySelectorAll('.cat-circle'));
  const cards = Array.from(document.querySelectorAll('.service-card'));
  const quickForm = document.getElementById('quick-wa-form');
  const quickFeedback = document.getElementById('quick-feedback');

  let currentSlide = 0;

  function showSlide(index) {
    currentSlide = (index + SLIDES.length) % SLIDES.length;
    const s = SLIDES[currentSlide];
    heroImg.style.opacity = '0.55';
    heroImg.src = s.image;
    heroImg.alt = s.alt;
    heroImg.onload = () => {
      heroImg.style.opacity = '1';
    };
    if (heroImg.complete) heroImg.style.opacity = '1';

    heroEyebrow.textContent = s.eyebrow;
    heroTitle.innerHTML = s.title;
    heroSubtitle.textContent = s.subtitle;
    heroCta.textContent = s.ctaText;
    heroCta.href = `https://wa.me/${PHONE}?text=${encodeURIComponent(s.waText)}`;
  }

  if (prevBtn) prevBtn.addEventListener('click', () => showSlide(currentSlide - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => showSlide(currentSlide + 1));

  catButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      catButtons.forEach((b) => b.classList.remove('is-selected'));
      btn.classList.add('is-selected');

      const slideIdx = Number(btn.dataset.slide);
      if (!Number.isNaN(slideIdx)) {
        showSlide(slideIdx);
      }

      const filter = btn.dataset.filter;
      const targetCardKey =
        filter === 'francesinha' ? 'quadrada' : filter === 'natural' ? 'manutencao' : filter;

      cards.forEach((card) => {
        card.classList.toggle('is-highlighted', card.dataset.card === targetCardKey);
      });

      const targetSection = document.getElementById('servicos');
      if (targetSection) {
        targetSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  if (quickForm) {
    quickForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const input = document.getElementById('quick-name');
      const name = (input.value || '').trim();

      if (!name) {
        quickFeedback.textContent = 'Digite seu nome para abrir a conversa no WhatsApp.';
        input.focus();
        return;
      }

      const text = `Oi, Bianca! Aqui é ${name}. Vi seu site e quero agendar meu horário para alongamento em fibra!`;
      const url = `https://wa.me/${PHONE}?text=${encodeURIComponent(text)}`;
      const opened = window.open(url, '_blank', 'noopener,noreferrer');

      quickFeedback.innerHTML = opened
        ? `Conversa aberta no WhatsApp. <a href="${url}" target="_blank" rel="noopener noreferrer">Abrir novamente</a>.`
        : `<a href="${url}" target="_blank" rel="noopener noreferrer">Clique aqui para abrir o WhatsApp</a>.`;
    });
  }
})();
