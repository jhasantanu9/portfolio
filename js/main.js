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
      problem: 'Nobody knew where agents quit.',
      fix: 'Built an 8-step registration funnel with UUID tracking across email verification, KYC, and license validation. Found a 60%+ drop-off at KYC.'
    },
    {
      num: 'TICKET #02',
      problem: 'Every team named events differently.',
      fix: 'Set up one shared taxonomy of 100+ events across Consumer Web, Consumer App, Agent Web, and Agent App covering 6 core workflows.'
    },
    {
      num: 'TICKET #03',
      problem: 'Tracking data had holes and test noise.',
      fix: 'Built a Python pipeline on the Mixpanel Import API that recovered 2,351 historical events, split QA from production data, and tracked UTMs across 6 channels.'
    },
    {
      num: 'TICKET #04',
      problem: 'Sales data lived in four places.',
      fix: 'Built an AWS-hosted Python ETL pulling 400K+ POS records from 4 restaurant locations via FTP, merging dimensions so DOMO dashboards ran 2x faster.'
    },
    {
      num: 'TICKET #05',
      problem: 'Leads were slipping through.',
      fix: 'Set up Redis round-robin assignment for 30–100+ leads a day with zero loss, a cap of 5 per loan officer, and automatic connection requests.'
    },
    {
      num: 'TICKET #06',
      problem: 'AI vision cameras on a noisy factory floor.',
      fix: 'Commissioned the systems on-site: handled installation, tuned camera ROI and exposure in trials, then trained operators and managers for handover.'
    },
    {
      num: 'TICKET #07',
      problem: 'Visitors had no instant answers on the site.',
      fix: 'Deployed a company-website chatbot on a VPS using Docker and cron-scheduled content extraction, built with Claude Code.'
    },
    {
      num: 'TICKET #08',
      problem: 'Listing counts did not match across databases.',
      fix: 'Traced mismatches across MySQL, OpenSearch, API, and JSON feeds (1.4M+ records) to faulty regex category filters; extended 15-min MLS + Redis pipelines.'
    }
  ];

  let currentIdx = 0;
  let stageIdx = 2;

  function renderTicket(idx) {
    const numEl = document.getElementById('hb-num');
    const bodyEl = document.getElementById('hb-body');
    const problemEl = document.getElementById('hb-problem');
    const fixEl = document.getElementById('hb-fix');
    const pills = document.querySelectorAll('.ticket-pill');
    if (!numEl || !problemEl || !fixEl || !bodyEl) return;

    const safeIdx = ((idx % tickets.length) + tickets.length) % tickets.length;
    const item = tickets[safeIdx];

    pills.forEach((p, i) => {
      const active = i === safeIdx;
      p.classList.toggle('is-current', active);
      p.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    if (!isReducedMotion()) {
      bodyEl.classList.add('is-switching');
      setTimeout(() => {
        numEl.textContent = item.num;
        problemEl.textContent = item.problem;
        fixEl.textContent = item.fix;
        bodyEl.classList.remove('is-switching');
      }, 170);
    } else {
      numEl.textContent = item.num;
      problemEl.textContent = item.problem;
      fixEl.textContent = item.fix;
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
    const el = event.target instanceof Element ? event.target : null;
    if (!el) return;

    const pill = el.closest('.ticket-pill[data-ticket]');
    if (pill) {
      const idx = Number(pill.getAttribute('data-ticket'));
      if (!Number.isNaN(idx)) {
        currentIdx = idx;
        stageIdx = 2;
        highlightStage(stageIdx);
        renderTicket(currentIdx);
      }
      return;
    }

    const navBtn = el.closest('#hb-prev, #hb-next');
    if (navBtn) {
      currentIdx = navBtn.id === 'hb-prev'
        ? (currentIdx - 1 + tickets.length) % tickets.length
        : (currentIdx + 1) % tickets.length;
      stageIdx = 2;
      highlightStage(stageIdx);
      renderTicket(currentIdx);
    }
  });

  // 3. Scroll Reveal, Stamp Pop & Background Cycling (activated on scroll or idle)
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
      }, 1700);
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

  // 4. Section-by-section wheel stepper (works at all widths; allows free scroll inside tall sections)
  let snapCooldownUntil = 0;
  function animateSectionEntrance(section) {
    if (!section || isReducedMotion()) return;
    section.classList.remove('is-entering');
    void section.offsetWidth;
    section.classList.add('is-entering');
    section.querySelectorAll('[data-reveal]').forEach((el) => el.classList.add('is-revealed'));
  }

  window.addEventListener(
    'wheel',
    (event) => {
      if (isReducedMotion()) return;
      if (event.ctrlKey || Math.abs(event.deltaY) < 8) return;
      const targetEl = event.target instanceof Element ? event.target : null;
      if (targetEl && targetEl.closest('textarea')) return;

      const now = Date.now();
      if (now < snapCooldownUntil) {
        event.preventDefault();
        return;
      }

      const sections = [...document.querySelectorAll('.snap-section')];
      if (!sections.length) return;

      const vh = window.innerHeight;
      const dir = event.deltaY > 0 ? 1 : -1;

      let activeIdx = 0;
      for (let i = 0; i < sections.length; i++) {
        const r = sections[i].getBoundingClientRect();
        if (r.top <= vh * 0.45 && r.bottom >= vh * 0.2) {
          activeIdx = i;
        }
      }

      const activeRect = sections[activeIdx].getBoundingClientRect();

      // If current section extends past the viewport in the scroll direction, let it scroll freely inside
      if (dir > 0 && activeRect.bottom > vh + 18) return;
      if (dir < 0 && activeRect.top < -18) return;

      const nextIdx = activeIdx + dir;
      if (nextIdx < 0 || nextIdx >= sections.length) return;

      event.preventDefault();
      snapCooldownUntil = now + 700;
      initScrollAnimations();

      const nextSection = sections[nextIdx];
      let targetTop;
      if (nextIdx === 0) {
        targetTop = 0;
      } else if (dir < 0 && nextSection.offsetHeight > vh) {
        // When scrolling UP into a tall section, land at its bottom so you scroll upward through it naturally
        targetTop = nextSection.getBoundingClientRect().bottom + window.scrollY - vh + 12;
      } else {
        targetTop = nextSection.getBoundingClientRect().top + window.scrollY - 12;
      }

      animateSectionEntrance(nextSection);
      window.scrollTo({ top: Math.max(0, targetTop), behavior: 'smooth' });
    },
    { passive: false }
  );

  window.addEventListener('beforeunload', () => {
    if (phaseTimer) clearInterval(phaseTimer);
    if (boardTimer) clearInterval(boardTimer);
  });
})();
