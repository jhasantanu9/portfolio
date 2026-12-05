(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function initStamps() {
    const stamps = document.querySelectorAll('.stamp');
    if (reducedMotion || !('IntersectionObserver' in window) || !stamps.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-pop');
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.4 }
    );

    for (const stamp of stamps) {
      observer.observe(stamp);
    }
  }

  function setupOnScroll() {
    window.removeEventListener('scroll', setupOnScroll);
    initStamps();
  }

  if (window.scrollY > 0) {
    initStamps();
  } else {
    window.addEventListener('scroll', setupOnScroll, { passive: true, once: true });
  }

  const form = document.getElementById('ticket-form');
  const statusEl = document.getElementById('form-status');
  if (!form || !statusEl) return;

  function openMailtoFallback(name, email, message, note) {
    const targetEmail = (form.dataset.mailto || 'YOUR-EMAIL').trim();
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
})();
