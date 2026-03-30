<script lang="ts">
  import '../app.css';
  import '@fontsource/space-grotesk/400.css';
  import '@fontsource/space-grotesk/500.css';
  import '@fontsource/space-grotesk/700.css';
  import '@fontsource/inter/400.css';
  import '@fontsource/inter/500.css';
  import '@fontsource/inter/600.css';
  import '@fontsource/jetbrains-mono/400.css';
  import '@fontsource/jetbrains-mono/700.css';

  import { onMount } from 'svelte';
  import { terminalOpen, konamiActive } from '$lib/stores/ui';
  import Terminal from '$lib/components/Terminal.svelte';

  const KONAMI = [
    'ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown',
    'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight',
    'b', 'a',
  ];
  let konamiProgress = 0;
  let konamiTimer: ReturnType<typeof setTimeout>;
  let countdownInterval: ReturnType<typeof setInterval>;

  function handleKeydown(e: KeyboardEvent) {
    const tag = (e.target as HTMLElement).tagName;
    if (e.key === '`' && tag !== 'INPUT' && tag !== 'TEXTAREA') {
      e.preventDefault();
      terminalOpen.update(v => !v);
    }

    if (e.key === KONAMI[konamiProgress]) {
      konamiProgress += 1;
      clearTimeout(konamiTimer);
      konamiTimer = setTimeout(() => { konamiProgress = 0; }, 2000);
      if (konamiProgress === KONAMI.length) {
        konamiProgress = 0;
        activateKonami();
      }
    } else {
      konamiProgress = 0;
    }
  }

  function activateKonami() {
    const DURATION = 10;
    konamiActive.set(true);
    document.body.classList.add('konami-active');

    // Remove any existing banner
    document.getElementById('kq-konami-banner')?.remove();
    clearInterval(countdownInterval);

    // Build banner as a raw DOM element — bypasses any Svelte/stacking-context issues
    const banner = document.createElement('div');
    banner.id = 'kq-konami-banner';
    banner.setAttribute('role', 'status');
    banner.setAttribute('aria-live', 'assertive');
    banner.style.cssText = [
      'position: fixed',
      'bottom: 2rem',
      'left: 50%',
      'transform: translateX(-50%)',
      'z-index: 999999',
      'display: flex',
      'align-items: center',
      'gap: 0.75rem',
      'background: #0a0e1a',
      'border: 2px solid #f59e0b',
      'color: #f59e0b',
      'font-family: monospace',
      'font-size: 0.9rem',
      'font-weight: 700',
      'letter-spacing: 0.12em',
      'padding: 0.6rem 1.25rem',
      'border-radius: 4px',
      'box-shadow: 0 0 24px rgba(245,158,11,0.45)',
      'text-transform: uppercase',
      'white-space: nowrap',
      'pointer-events: none',
      'animation: kq-konami-in 0.2s ease both',
    ].join(';');

    // Inject keyframes once
    if (!document.getElementById('kq-konami-styles')) {
      const style = document.createElement('style');
      style.id = 'kq-konami-styles';
      style.textContent = `
        @keyframes kq-konami-in {
          from { opacity:0; transform: translateX(-50%) translateY(16px); }
          to   { opacity:1; transform: translateX(-50%) translateY(0); }
        }
        @keyframes kq-konami-out {
          from { opacity:1; transform: translateX(-50%) translateY(0); }
          to   { opacity:0; transform: translateX(-50%) translateY(16px); }
        }
      `;
      document.head.appendChild(style);
    }

    let remaining = DURATION;
    banner.innerHTML = `<span>🕹</span><span>KONAMI CODE — 8-BIT MODE</span><span id="kq-konami-cd" style="font-size:0.75rem;opacity:0.7;min-width:2ch;text-align:right">${remaining}s</span>`;
    document.documentElement.appendChild(banner);

    countdownInterval = setInterval(() => {
      remaining -= 1;
      const cd = document.getElementById('kq-konami-cd');
      if (cd) cd.textContent = remaining + 's';
      if (remaining <= 0) {
        clearInterval(countdownInterval);
        banner.style.animation = 'kq-konami-out 0.4s ease both';
        setTimeout(() => banner.remove(), 420);
        konamiActive.set(false);
        document.body.classList.remove('konami-active');
      }
    }, 1000);
  }

  onMount(() => {
    window.addEventListener('keydown', handleKeydown);
    return () => {
      window.removeEventListener('keydown', handleKeydown);
      clearTimeout(konamiTimer);
      clearInterval(countdownInterval);
    };
  });
</script>

<slot />
<Terminal />
