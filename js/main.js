(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reducedMotion || !('IntersectionObserver' in window)) return;

  const stamps = document.querySelectorAll('.stamp');
  if (!stamps.length) return;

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
})();
