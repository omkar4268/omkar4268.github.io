(() => {
  const root = document.documentElement;
  const colorSchemeMeta = document.querySelector('meta[name="color-scheme"]');
  const themeBtn = document.getElementById('theme-toggle');
  const themeLabel = document.getElementById('theme-label');
  const THEME_STORAGE_KEY = 'omkar-portfolio-theme';
  const themes = ['auto', 'dark', 'light'];
  let themeIdx = 0;

  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved && themes.includes(saved)) {
      themeIdx = themes.indexOf(saved);
    }
  } catch {
    // Ignore storage unavailability
  }

  function applyTheme(mode) {
    if (mode === 'auto') {
      root.removeAttribute('data-theme');
      if (colorSchemeMeta) colorSchemeMeta.content = 'light dark';
    } else {
      root.setAttribute('data-theme', mode);
      if (colorSchemeMeta) colorSchemeMeta.content = mode;
    }

    if (themeLabel) {
      themeLabel.textContent = `Theme: ${mode.charAt(0).toUpperCase() + mode.slice(1)}`;
    }
  }

  applyTheme(themes[themeIdx]);

  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      themeIdx = (themeIdx + 1) % themes.length;
      const next = themes[themeIdx];
      applyTheme(next);
      try {
        if (next === 'auto') {
          localStorage.removeItem(THEME_STORAGE_KEY);
        } else {
          localStorage.setItem(THEME_STORAGE_KEY, next);
        }
      } catch {
        // Ignore storage unavailability
      }
    });
  }

  window.addEventListener('storage', (event) => {
    if (event.key !== THEME_STORAGE_KEY) return;
    const next = event.newValue && themes.includes(event.newValue) ? event.newValue : 'auto';
    themeIdx = themes.indexOf(next);
    applyTheme(next);
  });

  // Swap empty preview blueprints with real screenshots once assets/*.png exist
  document.querySelectorAll('.device-frame').forEach((frame) => {
    const img = frame.querySelector('.shot-img');
    if (!img) return;

    const markMissing = () => frame.setAttribute('data-has-image', 'false');
    const markLoaded = () => {
      if (img.naturalWidth > 0) {
        frame.setAttribute('data-has-image', 'true');
      } else {
        markMissing();
      }
    };

    img.addEventListener('error', markMissing);
    img.addEventListener('load', markLoaded);

    if (img.complete) {
      markLoaded();
    }
  });

  // Native <dialog> + closedby="any" fallback for browsers without closedBy
  const archDialog = document.getElementById('architecture-modal');
  const openArchBtn = document.getElementById('open-arch-modal');
  if (archDialog && openArchBtn) {
    openArchBtn.addEventListener('click', () => archDialog.showModal());
    archDialog.addEventListener('close', () => {
      archDialog.returnValue = '';
    });

    if (!('closedBy' in HTMLDialogElement.prototype)) {
      let pressedOutside = false;
      const isOutsideDialog = (event) => {
        const rect = archDialog.getBoundingClientRect();
        return (
          event.clientX < rect.left ||
          event.clientX > rect.right ||
          event.clientY < rect.top ||
          event.clientY > rect.bottom
        );
      };

      archDialog.addEventListener('pointerdown', (event) => {
        pressedOutside = isOutsideDialog(event);
      });

      archDialog.addEventListener('pointerup', (event) => {
        if (pressedOutside && isOutsideDialog(event)) {
          archDialog.close();
        }
        pressedOutside = false;
      });
    }
  }

  // Mutually exclusive <details name="..."> fallback for older browsers
  if (!('name' in HTMLDetailsElement.prototype)) {
    document.addEventListener(
      'toggle',
      (event) => {
        const details = event.target;
        if (!(details instanceof HTMLDetailsElement) || !details.open || !details.hasAttribute('name')) {
          return;
        }
        const groupName = CSS.escape(details.getAttribute('name') || '');
        if (!groupName) return;
        for (const other of document.querySelectorAll(`details[name="${groupName}"]`)) {
          if (other !== details) other.open = false;
        }
      },
      { capture: true }
    );
  }

  // Copy email button with legacy fallback and VoiceOver-safe announcement
  const copyBtn = document.getElementById('copy-email-btn');
  const copyStatus = document.getElementById('copy-status');
  if (copyBtn && copyStatus) {
    const email = 'omkarkore110@gmail.com';
    let clearTimer = null;
    let lastAnnouncement = '';

    const legacyCopy = (text) => {
      const previousFocus = document.activeElement;
      const field = Object.assign(document.createElement('textarea'), { value: text });
      field.setAttribute('readonly', '');
      field.style.cssText = 'position:fixed;inset-block-start:0;opacity:0';
      document.body.append(field);
      field.select();
      try {
        return document.execCommand('copy');
      } finally {
        field.remove();
        if (previousFocus && typeof previousFocus.focus === 'function') {
          previousFocus.focus({ preventScroll: true });
        }
      }
    };

    const announceStatus = (text) => {
      let message = text;
      if (message === lastAnnouncement) {
        message += '\u00A0';
      }
      lastAnnouncement = message;
      copyStatus.textContent = '';
      requestAnimationFrame(() => {
        copyStatus.textContent = message;
      });

      clearTimeout(clearTimer);
      clearTimer = setTimeout(() => {
        copyStatus.textContent = '';
      }, 4500);
    };

    copyBtn.addEventListener('click', async () => {
      try {
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          await navigator.clipboard.writeText(email);
          announceStatus(`Copied ${email} to clipboard.`);
          return;
        }
        throw new Error('Clipboard API unavailable');
      } catch {
        try {
          if (legacyCopy(email)) {
            announceStatus(`Copied ${email} to clipboard.`);
            return;
          }
        } catch {
          // Fall through to manual email display
        }
        announceStatus(`Email: ${email}`);
      }
    });
  }
})();
