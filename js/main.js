(() => {
  const isReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Ticket form: Netlify Forms (no third-party service). Falls back to the visitor's email app.
  const TO_EMAIL = 'jhasantanu9@gmail.com';
  // Web3Forms public access key (safe to publish). When set, tickets go straight to the inbox.
  const W3F_KEY = 'b315abd7-e1aa-4c81-b214-4aa5b92d8c11';
  function fallbackToEmail(data, statusEl) {
    const body = 'Name: ' + (data.get('name') || '') + '\nEmail: ' + (data.get('email') || '') + '\n\n' + (data.get('message') || '');
    const href = 'mailto:' + TO_EMAIL + '?subject=' + encodeURIComponent('New portfolio ticket') + '&body=' + encodeURIComponent(body);
    if (statusEl) {
      statusEl.className = 'mono form-status is-err';
      statusEl.textContent = 'Could not send from the page. Your email app should open with the ticket ready. If not, write to ' + TO_EMAIL + '.';
    }
    window.location.href = href;
  }

  document.addEventListener('submit', async (event) => {
    const form = event.target;
    if (!form || form.id !== 'ticket-form') return;

    event.preventDefault();
    const statusEl = document.getElementById('form-status');
    const data = new FormData(form);
    if (String(data.get('bot-field') || '').trim() !== '') return;

    const submitBtn = form.querySelector('button[type="submit"]');
    if (submitBtn) submitBtn.disabled = true;
    if (statusEl) {
      statusEl.className = 'mono form-status';
      statusEl.textContent = 'Sending ticket...';
    }

    try {
      let res;
      if (W3F_KEY) {
        const w3 = new URLSearchParams({
          access_key: W3F_KEY,
          subject: 'New portfolio ticket',
          name: String(data.get('name') || ''),
          email: String(data.get('email') || ''),
          message: String(data.get('message') || ''),
        });
        res = await fetch('https://api.web3forms.com/submit', { method: 'POST', body: w3 });
      } else {
        res = await fetch('/', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams(data).toString(),
        });
      }
      if (res.ok) {
        form.reset();
        if (statusEl) {
          statusEl.className = 'mono form-status is-ok';
          statusEl.textContent = 'Ticket sent. I will reply soon.';
        }
      } else {
        fallbackToEmail(data, statusEl);
      }
    } catch {
      fallbackToEmail(data, statusEl);
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });

  // 2. Closed Tickets Interactive Board (250ms slide + fade swap)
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
      fix: 'Set up Redis round-robin assignment for 30 to 100+ leads a day with zero loss, a cap of 5 per loan officer, and automatic connection requests.'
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

    if (isReducedMotion()) {
      numEl.textContent = item.num;
      problemEl.textContent = item.problem;
      fixEl.textContent = item.fix;
      return;
    }

    bodyEl.classList.add('is-leaving');
    setTimeout(() => {
      numEl.textContent = item.num;
      problemEl.textContent = item.problem;
      fixEl.textContent = item.fix;
      bodyEl.classList.remove('is-leaving');
      bodyEl.classList.add('is-entering');
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          bodyEl.classList.remove('is-entering');
        });
      });
    }, 130);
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

  // 3. Progressive Observers (section reveals, stamps, right-edge dots, walkthrough highlight)
  let cyclesStarted = false;
  let phaseTimer = null;
  let boardTimer = null;

  function startCycles() {
    if (cyclesStarted) return;
    cyclesStarted = true;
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
      }, 1900);
    }
  }

  function setupObservers() {
    const sections = [...document.querySelectorAll('.snap-section')];
    const dotLinks = [...document.querySelectorAll('.section-dot')];
    const walkSteps = [...document.querySelectorAll('.walk-step')];
    const badgeEl = document.getElementById('story-active-badge');
    const dateEl = document.getElementById('story-active-date');
    const titleEl = document.getElementById('story-active-title');
    const fillEl = document.getElementById('story-progress-fill');

    function setActiveDot(sectionId) {
      dotLinks.forEach((dot) => {
        const match = dot.getAttribute('data-dot-target') === sectionId;
        dot.classList.toggle('is-current', match);
        if (match) {
          dot.setAttribute('aria-current', 'true');
        } else {
          dot.removeAttribute('aria-current');
        }
      });
    }

    function setActiveWalkStep(stepEl) {
      const idx = Number(stepEl.getAttribute('data-step') || '0');
      walkSteps.forEach((el) => el.classList.toggle('is-active', el === stepEl));
      if (badgeEl) badgeEl.textContent = stepEl.getAttribute('data-step-badge') || '';
      if (dateEl) dateEl.textContent = stepEl.getAttribute('data-step-date') || '';
      if (titleEl) titleEl.textContent = stepEl.getAttribute('data-step-title') || '';
      if (fillEl) {
        const ratio = (idx + 1) / Math.max(1, walkSteps.length);
        fillEl.style.transform = `scaleX(${ratio})`;
      }
    }

    // Smooth anchor jumps bypass intermediate scroll-snap-stop: always traps
    let jumpClearTimer = null;
    let activeJumpId = null;

    function syncActiveDot() {
      if (activeJumpId || !sections.length) return;
      if (window.scrollY <= 24) {
        setActiveDot(sections[0].id);
        return;
      }
      if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 24) {
        setActiveDot(sections[sections.length - 1].id);
        return;
      }
      const midY = window.innerHeight * 0.45;
      let currentId = sections[0].id;
      for (const sec of sections) {
        if (sec.getBoundingClientRect().top <= midY) {
          currentId = sec.id;
        }
      }
      setActiveDot(currentId);
    }

    function syncActiveWalkStep() {
      if (!walkSteps.length) return;
      const midY = window.innerHeight * 0.48;
      let activeStep = walkSteps[0];
      let bestDist = Infinity;
      for (const step of walkSteps) {
        const rect = step.getBoundingClientRect();
        if (rect.top <= midY && rect.bottom >= midY) {
          activeStep = step;
          bestDist = 0;
          break;
        }
        const dist = Math.min(Math.abs(rect.top - midY), Math.abs(rect.bottom - midY));
        if (dist < bestDist) {
          bestDist = dist;
          activeStep = step;
        }
      }
      setActiveWalkStep(activeStep);
    }

    function finishJump() {
      document.documentElement.classList.remove('is-jumping');
      activeJumpId = null;
      if (jumpClearTimer) {
        clearTimeout(jumpClearTimer);
        jumpClearTimer = null;
      }
      syncActiveDot();
      syncActiveWalkStep();
    }

    function jumpToSection(targetId) {
      const target = document.getElementById(targetId);
      if (!target) return;

      if (jumpClearTimer) clearTimeout(jumpClearTimer);
      activeJumpId = targetId;
      document.documentElement.classList.add('is-jumping');
      target.classList.add('is-in');
      target.querySelectorAll('.stamp').forEach((s) => s.classList.add('is-pop'));
      setActiveDot(targetId);

      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      const rawTop = target.getBoundingClientRect().top + window.scrollY;
      const expectedTop = Math.min(maxScroll, Math.max(0, Math.round(rawTop)));

      window.scrollTo({
        top: expectedTop,
        behavior: isReducedMotion() ? 'auto' : 'smooth',
      });

      const onScrollEnd = () => {
        window.removeEventListener('scrollend', onScrollEnd);
        finishJump();
      };
      window.addEventListener('scrollend', onScrollEnd, { once: true });

      const startedAt = performance.now();
      const pollArrival = () => {
        if (activeJumpId !== targetId) return;
        const arrived = Math.abs(window.scrollY - expectedTop) <= 2;
        const timedOut = performance.now() - startedAt > (isReducedMotion() ? 60 : 1800);
        if (arrived || timedOut) {
          window.removeEventListener('scrollend', onScrollEnd);
          finishJump();
          return;
        }
        jumpClearTimer = window.setTimeout(pollArrival, 120);
      };
      jumpClearTimer = window.setTimeout(pollArrival, isReducedMotion() ? 40 : 180);
    }

    document.querySelectorAll('a[href^="#"]').forEach((link) => {
      link.addEventListener('click', (event) => {
        const href = link.getAttribute('href');
        if (!href || href.length < 2) return;
        const targetId = href.slice(1);
        const target = document.getElementById(targetId);
        if (!target) return;
        event.preventDefault();
        jumpToSection(targetId);
        if (history.replaceState) {
          history.replaceState(null, '', location.pathname + location.search);
        }
      });
    });

    if (location.hash && history.replaceState) {
      history.replaceState(null, '', location.pathname + location.search);
    }

    if ('IntersectionObserver' in window) {
      if (!isReducedMotion()) {
        document.documentElement.classList.add('anim-ready');
      }

      // Section reveal + sticky walkthrough + progress dots synced deterministically
      const sectionObserver = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-in');
              entry.target.querySelectorAll('.stamp').forEach((s) => s.classList.add('is-pop'));
            }
          }
        },
        { threshold: [0.01, 0.12] }
      );

      for (const sec of sections) {
        sectionObserver.observe(sec);
      }

      let scrollTicking = false;
      const scheduleSync = () => {
        if (scrollTicking) return;
        scrollTicking = true;
        window.requestAnimationFrame(() => {
          scrollTicking = false;
          syncActiveDot();
          syncActiveWalkStep();
        });
      };

      window.addEventListener('scroll', scheduleSync, { passive: true });
      window.addEventListener('resize', scheduleSync, { passive: true });
      window.addEventListener('scrollend', scheduleSync, { passive: true });
      syncActiveDot();
      syncActiveWalkStep();
    } else {
      sections.forEach((sec) => sec.classList.add('is-in'));
    }
  }

  let observersStarted = false;
  function bootOnce() {
    if (observersStarted) return;
    observersStarted = true;
    setupObservers();
    window.addEventListener('scroll', startCycles, { once: true, passive: true });
    setTimeout(startCycles, 3500);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootOnce, { once: true });
  } else {
    bootOnce();
  }

  window.addEventListener('beforeunload', () => {
    if (phaseTimer) clearInterval(phaseTimer);
    if (boardTimer) clearInterval(boardTimer);
  });
})();
