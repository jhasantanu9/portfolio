(() => {
  const isReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Direct Email Ticket Form via FormSubmit AJAX
  document.addEventListener('submit', async (event) => {
    const form = event.target;
    if (!form || form.id !== 'ticket-form') return;

    event.preventDefault();
    const statusEl = document.getElementById('form-status');
    const data = new FormData(form);
    if (String(data.get('_honey') || '').trim() !== '') return;

    const submitBtn = form.querySelector('button[type="submit"]');
    if (submitBtn) submitBtn.disabled = true;
    if (statusEl) {
      statusEl.className = 'mono form-status';
      statusEl.textContent = 'Sending ticket...';
    }

    try {
      const res = await fetch(form.dataset.ajaxAction || form.getAttribute('action'), {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: data,
      });

      const payload = await res.json().catch(() => ({}));
      const ok = res.ok && payload.success !== 'false' && payload.success !== false;

      if (ok) {
        form.reset();
        if (statusEl) {
          statusEl.className = 'mono form-status is-ok';
          statusEl.textContent = 'Ticket sent to jhasantanu9@gmail.com. I will reply soon.';
        }
      } else if (statusEl) {
        const msg = String(payload.message || '');
        statusEl.className = 'mono form-status is-err';
        if (/activat/i.test(msg)) {
          statusEl.textContent = 'Form awaiting 1-click inbox activation on jhasantanu9@gmail.com — check email or message directly.';
        } else {
          statusEl.textContent = msg || 'Could not deliver right now — please email jhasantanu9@gmail.com directly.';
        }
      }
    } catch {
      if (statusEl) {
        statusEl.className = 'mono form-status is-err';
        statusEl.textContent = 'Network error — please email jhasantanu9@gmail.com directly.';
      }
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });

  // 2. Closed Tickets Interactive Spotlight Board inside #fixed
  const tickets = [
    {
      num: 'TICKET #01',
      metric: '60%+ drop-off found at KYC',
      detail: '8-step UUID agent registration funnel across email verification, KYC, and license validation.'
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
    },
    {
      num: 'TICKET #08',
      metric: '1.4M+ marketplace records synced',
      detail: 'Traced MySQL, OpenSearch & JSON count mismatches to regex bugs; extended 15-min MLS + Redis feeds.'
    }
  ];

  let currentIdx = 0;
  let stageIdx = 2;

  function renderTicket(idx) {
    const numEl = document.getElementById('hb-num');
    const bodyEl = document.getElementById('hb-body');
    const metricEl = document.getElementById('hb-metric');
    const detailEl = document.getElementById('hb-detail');
    if (!numEl || !metricEl || !detailEl || !bodyEl) return;

    const item = tickets[(idx + tickets.length) % tickets.length];
    if (!isReducedMotion()) {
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
    const stepEls = document.querySelectorAll('.pipeline-step');
    stepEls.forEach((el, i) => {
      el.classList.toggle('is-active', i === s && s < 2);
      el.classList.toggle('is-done', i === 2 && s === 2);
    });
  }

  document.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target.closest('#hb-prev, #hb-next') : null;
    if (!target) return;
    currentIdx = target.id === 'hb-prev'
      ? (currentIdx - 1 + tickets.length) % tickets.length
      : (currentIdx + 1) % tickets.length;
    stageIdx = 2;
    highlightStage(stageIdx);
    renderTicket(currentIdx);
  });

  // 3. Scroll Reveal, Stamp Pop & Background Cycling (activated only on scroll or idle)
  let initialized = false;
  let phaseTimer = null;
  let boardTimer = null;

  function startCycles() {
    if (initialized) return;
    initialized = true;
    if (isReducedMotion()) return;

    const phaseEls = document.querySelectorAll('.workbench-phase');
    let phaseIdx = 0;
    if (phaseEls.length) {
      phaseTimer = window.setInterval(() => {
        if (document.hidden) return;
        phaseIdx = (phaseIdx + 1) % phaseEls.length;
        phaseEls.forEach((el, i) => el.classList.toggle('is-active', i === phaseIdx));
      }, 2200);
    }

    const board = document.getElementById('ticket-spotlight');
    if (board) {
      let paused = false;
      board.addEventListener('mouseenter', () => { paused = true; });
      board.addEventListener('mouseleave', () => { paused = false; });
      board.addEventListener('focusin', () => { paused = true; });
      board.addEventListener('focusout', () => { paused = false; });

      boardTimer = window.setInterval(() => {
        if (paused || document.hidden) return;
        stageIdx = (stageIdx + 1) % 3;
        highlightStage(stageIdx);
        if (stageIdx === 0) {
          currentIdx = (currentIdx + 1) % tickets.length;
          renderTicket(currentIdx);
        }
      }, 1600);
    }
  }

  let revealsInitialized = false;
  function initScrollAnimations() {
    if (revealsInitialized) return;
    revealsInitialized = true;
    startCycles();
    if (isReducedMotion() || !('IntersectionObserver' in window)) return;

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

  if (window.scrollY > 0) {
    initScrollAnimations();
  } else {
    window.addEventListener('scroll', initScrollAnimations, { passive: true, once: true });
    window.addEventListener('load', () => setTimeout(startCycles, 4500), { once: true });
  }

  window.addEventListener('beforeunload', () => {
    if (phaseTimer) clearInterval(phaseTimer);
    if (boardTimer) clearInterval(boardTimer);
  });
})();
