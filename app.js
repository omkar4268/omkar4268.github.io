(() => {
  const root = document.documentElement;
  const themeBtn = document.getElementById('theme-toggle');
  const themeLabel = document.getElementById('theme-label');
  const themes = ['auto', 'dark', 'light'];
  let themeIdx = 0;

  try {
    const saved = localStorage.getItem('omkar-portfolio-theme');
    if (saved && themes.includes(saved)) {
      themeIdx = themes.indexOf(saved);
    }
  } catch {
    // Ignore storage unavailability
  }

  function applyTheme(mode) {
    if (mode === 'auto') {
      root.removeAttribute('data-theme');
    } else {
      root.setAttribute('data-theme', mode);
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
        localStorage.setItem('omkar-portfolio-theme', next);
      } catch {
        // Ignore storage unavailability
      }
    });
  }

  // Graceful screenshot slot handling (shows crisp vector schematic until assets/*.png exists)
  document.querySelectorAll('.shot-slot').forEach((slot) => {
    const img = slot.querySelector('.shot-img');
    if (!img) return;
    const markMissing = () => slot.setAttribute('data-has-image', 'false');
    const markLoaded = () => slot.setAttribute('data-has-image', 'true');
    img.addEventListener('error', markMissing);
    img.addEventListener('load', markLoaded);
    if (img.complete && img.naturalWidth === 0) {
      markMissing();
    } else if (img.complete && img.naturalWidth > 0) {
      markLoaded();
    }
  });

  // Native <dialog> modal + closedby="any" progressive fallback
  const archDialog = document.getElementById('architecture-modal');
  const openArchBtn = document.getElementById('open-arch-modal');
  if (archDialog && openArchBtn) {
    openArchBtn.addEventListener('click', () => archDialog.showModal());
    archDialog.addEventListener('close', () => {
      archDialog.returnValue = '';
    });

    if (!('closedBy' in HTMLDialogElement.prototype)) {
      let pressedOutside = false;
      const outside = (e) => {
        const r = archDialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      archDialog.addEventListener('pointerdown', (e) => {
        pressedOutside = outside(e);
      });
      archDialog.addEventListener('pointerup', (e) => {
        if (pressedOutside && outside(e)) archDialog.close();
      });
    }
  }

  // Copy email helper
  const copyBtn = document.getElementById('copy-email-btn');
  const copyStatus = document.getElementById('copy-status');
  if (copyBtn && copyStatus) {
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText('omkarkore110@gmail.com');
        copyStatus.textContent = 'Copied omkarkore110@gmail.com to clipboard.';
      } catch {
        copyStatus.textContent = 'Email: omkarkore110@gmail.com';
      }
    });
  }
})();
