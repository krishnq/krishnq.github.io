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

  function handleKeydown(e: KeyboardEvent) {
    // Backtick opens terminal (unless user is typing in an input)
    const tag = (e.target as HTMLElement).tagName;
    if (e.key === '`' && tag !== 'INPUT' && tag !== 'TEXTAREA') {
      e.preventDefault();
      terminalOpen.update(v => !v);
    }

    // Konami code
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
    konamiActive.set(true);
    document.body.classList.add('konami-active');
    setTimeout(() => {
      konamiActive.set(false);
      document.body.classList.remove('konami-active');
    }, 10000);
  }

  onMount(() => {
    window.addEventListener('keydown', handleKeydown);
    return () => {
      window.removeEventListener('keydown', handleKeydown);
      clearTimeout(konamiTimer);
    };
  });
</script>

<slot />
<Terminal />
