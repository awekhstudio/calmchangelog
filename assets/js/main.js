(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const header = document.querySelector('[data-header]');
  const menuButton = document.querySelector('.menu-toggle');
  const navigation = document.querySelector('[data-navigation]');
  const yearEl = document.querySelector('[data-current-year]');

  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  const updateHeader = () => {
    header?.classList.toggle('is-scrolled', window.scrollY > 8);
  };
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  const closeMenu = ({ returnFocus = false } = {}) => {
    if (!menuButton || !navigation) return;
    const wasOpen = menuButton.getAttribute('aria-expanded') === 'true';
    menuButton.setAttribute('aria-expanded', 'false');
    navigation.classList.remove('is-open');
    if (returnFocus && wasOpen) menuButton.focus();
  };

  if (menuButton && navigation) {
    menuButton.addEventListener('click', () => {
      const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
      menuButton.setAttribute('aria-expanded', String(!isOpen));
      navigation.classList.toggle('is-open', !isOpen);
    });

    navigation.addEventListener('click', event => {
      if (event.target.closest('a, button')) closeMenu();
    });

    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') closeMenu({ returnFocus: true });
    });

    window.matchMedia('(min-width: 48rem)').addEventListener('change', event => {
      if (event.matches) closeMenu();
    });
  }

  // Smooth scrolling
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', event => {
      const selector = link.getAttribute('href');
      if (!selector || selector === '#') return;
      const target = document.querySelector(selector);
      if (!target) return;
      event.preventDefault();
      closeMenu();
      target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
      history.pushState(null, '', selector);
    });
  });

  // Active nav highlight
  const navLinks = [...document.querySelectorAll('.primary-nav a[href^="#"]')];
  const sections = [...document.querySelectorAll('main > section[id]')];
  if ('IntersectionObserver' in window && navLinks.length && sections.length) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        navLinks.forEach(link => link.removeAttribute('aria-current'));
        document.querySelector(`.primary-nav a[href="#${entry.target.id}"]`)?.setAttribute('aria-current', 'true');
      });
    }, { rootMargin: '-25% 0px -65% 0px' });

    sections.forEach(section => observer.observe(section));
  }

  // Release search & tag filtering
  const searchInput = document.querySelector('#release-search');
  const filterButtons = [...document.querySelectorAll('[data-tag-filter]')];
  const releases = [...document.querySelectorAll('.release-entry')];
  const filterStatus = document.querySelector('#release-filter-status');
  const emptyState = document.querySelector('#releases-empty');

  if (releases.length && (searchInput || filterButtons.length)) {
    let activeTag = 'all';
    let announceTimer = null;

    const applyFilters = () => {
      const query = (searchInput?.value || '').trim().toLowerCase();
      let visibleCount = 0;

      releases.forEach(entry => {
        const tags = (entry.dataset.tags || '').toLowerCase().split(/\s+/);
        const text = (entry.textContent || '').toLowerCase();
        const matchesTag = activeTag === 'all' || tags.includes(activeTag);
        const matchesQuery = !query || text.includes(query);
        const visible = matchesTag && matchesQuery;
        entry.hidden = !visible;
        if (visible) visibleCount += 1;
      });

      if (emptyState) {
        emptyState.hidden = visibleCount > 0;
      }

      if (filterStatus) {
        window.clearTimeout(announceTimer);
        announceTimer = window.setTimeout(() => {
          filterStatus.textContent = `Showing ${visibleCount} of ${releases.length} releases.`;
        }, 120);
      }
    };

    searchInput?.addEventListener('input', applyFilters);

    filterButtons.forEach(button => {
      button.addEventListener('click', () => {
        activeTag = button.dataset.tagFilter || 'all';
        filterButtons.forEach(btn => btn.setAttribute('aria-pressed', String(btn === button)));
        applyFilters();
      });
    });
  }

  // Copy code blocks
  document.querySelectorAll('[data-copy-code]').forEach(button => {
    button.addEventListener('click', () => {
      const code = button.closest('.code-figure')?.querySelector('pre code');
      if (!code || !navigator.clipboard) return;
      navigator.clipboard.writeText(code.textContent || '').then(() => {
        const original = button.textContent;
        button.textContent = 'Copied';
        window.setTimeout(() => {
          button.textContent = original;
        }, 1800);
      }).catch(() => {
        button.textContent = 'Select manually';
      });
    });
  });

  // Copy release permalink
  const releaseFeedback = document.querySelector('#release-copy-feedback');
  document.querySelectorAll('[data-copy-release]').forEach(button => {
    button.addEventListener('click', () => {
      const id = button.dataset.copyRelease;
      const url = `${window.location.href.split('#')[0]}#${id}`;
      if (!navigator.clipboard) {
        if (releaseFeedback) releaseFeedback.textContent = `Link: ${url}`;
        return;
      }
      navigator.clipboard.writeText(url).then(() => {
        if (releaseFeedback) releaseFeedback.textContent = `Copied link to ${id}.`;
      }).catch(() => {
        if (releaseFeedback) releaseFeedback.textContent = `Copy from address bar: ${url}`;
      });
    });
  });

  document.querySelectorAll('[data-print]').forEach(button => {
    button.addEventListener('click', () => window.print());
  });
})();
