(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Live Hero Workbench Ticket Switcher
  const tickets = [
    {
      num: 'TICKET #01',
      metric: '60%+ drop-off found at KYC',
      detail: '8-step UUID agent registration funnel across email, KYC, and license validation.'
    },
    {
      num: 'TICKET #02',
      metric: '100+ shared events across 4 apps',
      detail: 'One Mixpanel taxonomy covering Consumer Web, Consumer App, Agent Web, and Agent App.'
    },
    {
      num: 'TICKET #03',
      metric: '2,351 historical events recovered',
      detail: 'Python + Mixpanel Import API backfill, QA vs production split, and 6-channel UTM tags.'
    },
    {
      num: 'TICKET #04',
      metric: '400K+ POS records, 2x faster',
      detail: 'AWS Python FTP pipeline across 4 restaurant locations feeding DOMO dashboards.'
    },
    {
      num: 'TICKET #05',
      metric: '30–100+ leads/day, zero loss',
      detail: 'Redis round-robin distribution capped at 5 per loan officer with auto connection requests.'
    },
    {
      num: 'TICKET #06',
      metric: 'Factory AI vision handover',
      detail: 'On-site installation, camera ROI & exposure trials, and operator/manager training.'
    },
    {
      num: 'TICKET #07',
      metric: 'Docker VPS website chatbot',
      detail: 'Cron-scheduled site content extraction into a live Q&A bot built with Claude Code.'
    }
  ];

  const board = document.getElementById('hero-board');
  const numEl = document.getElementById('hb-num');
  const bodyEl = document.getElementById('hb-body');
  const metricEl = document.getElementById('hb-metric');
  const detailEl = document.getElementById('hb-detail');
  const nextBtn = document.getElementById('hb-next');
  const stepEls = document.querySelectorAll('.pipeline-step');

  let currentIdx = 0;
  let stageIdx = 2;
  let autoTimer = null;

  function renderTicket(idx) {
    if (!numEl || !metricEl || !detailEl || !bodyEl) return;
    const item = tickets[idx % tickets.length];
    if (!reducedMotion) {
      bodyEl.classList.add('is-switching');
      setTimeout(() => {
        numEl.textContent = item.num;
        metricEl.textContent = item.metric;
        detailEl.textContent = item.detail;
        bodyEl.classList.remove('is-switching');
      }, 170);
    } else {
      numEl.textContent = item.num;
      metricEl.textContent = item.metric;
      detailEl.textContent = item.detail;
    }
  }

  function highlightStage(s) {
    stepEls.forEach((el, i) => {
      el.classList.toggle('is-active', i === s && s < 2);
      el.classList.toggle('is-done', i === 2 && s === 2);
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      currentIdx = (currentIdx + 1) % tickets.length;
      stageIdx = 2;
      highlightStage(stageIdx);
      renderTicket(currentIdx);
    });
  }

  if (!reducedMotion && board) {
    let paused = false;
    board.addEventListener('mouseenter', () => { paused = true; });
    board.addEventListener('mouseleave', () => { paused = false; });
    board.addEventListener('focusin', () => { paused = true; });
    board.addEventListener('focusout', () => { paused = false; });

    const startCycle = () => {
      autoTimer = window.setInterval(() => {
        if (paused || document.hidden) return;
        stageIdx = (stageIdx + 1) % 3;
        highlightStage(stageIdx);
        if (stageIdx === 0) {
          currentIdx = (currentIdx + 1) % tickets.length;
          renderTicket(currentIdx);
        }
      }, 1500);
    };

    if (document.readyState === 'complete') {
      setTimeout(startCycle, 2200);
    } else {
      window.addEventListener('load', () => setTimeout(startCycle, 2200), { once: true });
    }
  }

  // 2. Scroll Reveal & Stamp Pop (deferred until scroll so initial paint stays instant)
  function initScrollAnimations() {
    if (reducedMotion || !('IntersectionObserver' in window)) return;

    const revealTargets = [...document.querySelectorAll('[data-reveal]')];
    const stamps = [...document.querySelectorAll('.stamp')];

    const revealAboveAndInView = () => {
      for (const el of revealTargets) {
        if (el.classList.contains('is-revealed')) continue;
        if (el.getBoundingClientRect().top <= window.innerHeight * 0.98) {
          el.classList.add('is-revealed');
        }
      }
    };

    const pendingReveals = revealTargets.filter((el) => {
      return el.getBoundingClientRect().top > window.innerHeight * 0.96;
    });

    if (pendingReveals.length) {
      document.documentElement.classList.add('reveal-ready');
      revealAboveAndInView();

      const revealObserver = new IntersectionObserver(
        (entries) => {
          let hit = false;
          for (const entry of entries) {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-revealed');
              revealObserver.unobserve(entry.target);
              hit = true;
            }
          }
          if (hit) revealAboveAndInView();
        },
        { threshold: 0.05, rootMargin: '0px 0px -10px 0px' }
      );

      for (const el of pendingReveals) {
        revealObserver.observe(el);
      }

      window.addEventListener('scroll', revealAboveAndInView, { passive: true });
    }

    if (stamps.length) {
      const stampObserver = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-pop');
              stampObserver.unobserve(entry.target);
            }
          }
        },
        { threshold: 0.3 }
      );

      for (const stamp of stamps) {
        stampObserver.observe(stamp);
      }
    }
  }

  function onFirstScroll() {
    window.removeEventListener('scroll', onFirstScroll);
    initScrollAnimations();
  }

  if (window.scrollY > 0) {
    initScrollAnimations();
  } else {
    window.addEventListener('scroll', onFirstScroll, { passive: true, once: true });
  }

  // 3. Contact Ticket Form (Formspree + automatic mailto fallback)
  const form = document.getElementById('ticket-form');
  const statusEl = document.getElementById('form-status');
  if (!form || !statusEl) return;

  function openMailtoFallback(name, email, message, note) {
    const targetEmail = (form.dataset.mailto || 'jhasantanu9@gmail.com').trim();
    const subject = encodeURIComponent(`New ticket from ${name}`);
    const body = encodeURIComponent(`From: ${name} (${email})\n\n${message}`);
    statusEl.className = 'mono form-status is-ok';
    statusEl.textContent = note;
    window.location.href = `mailto:${targetEmail}?subject=${subject}&body=${body}`;
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const data = new FormData(form);
    if (String(data.get('_gotcha') || '').trim() !== '') return;

    const name = String(data.get('name') || '').trim();
    const email = String(data.get('email') || '').trim();
    const message = String(data.get('message') || '').trim();
    const action = form.getAttribute('action') || '';

    if (action.includes('[YOUR FORMSPREE ID]')) {
      openMailtoFallback(
        name,
        email,
        message,
        'Opened your email app with this ticket pre-filled.'
      );
      return;
    }

    const submitBtn = form.querySelector('button[type="submit"]');
    if (submitBtn) submitBtn.disabled = true;
    statusEl.className = 'mono form-status';
    statusEl.textContent = 'Sending ticket...';

    try {
      const res = await fetch(action, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: data,
      });

      if (res.ok) {
        form.reset();
        statusEl.className = 'mono form-status is-ok';
        statusEl.textContent = 'Ticket sent. Thanks — I will reply by email.';
      } else {
        openMailtoFallback(
          name,
          email,
          message,
          'Could not submit online — opened your email app instead.'
        );
      }
    } catch {
      openMailtoFallback(
        name,
        email,
        message,
        'Network error — opened your email app with your message.'
      );
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });

  window.addEventListener('beforeunload', () => {
    if (autoTimer) clearInterval(autoTimer);
  });
})();
