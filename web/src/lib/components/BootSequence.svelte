<script lang="ts">
  import { onMount, onDestroy } from 'svelte';
  import { createEventDispatcher } from 'svelte';

  const dispatch = createEventDispatcher();

  let visible = true;
  let opacity = 1;
  let lines: string[] = [];
  let showSkip = false;
  let ctrlCIntercepted = false;
  let done = false;

  const bootLines = [
    'KQ OS v7.0 — booting...',
    '[  0.001] Initializing kernel modules...',
    '[  0.042] Loading CPU: IIT-Kharagpur Cortex-A72 @ 4.2GHz',
    '[  0.108] Mounting /career/history ... OK',
    '[  0.234] Loading skill modules: aws, k8s, docker, terraform',
    '[  0.311] Loading skill modules: react, angular, node, c++',
    '[  0.389] Checking certificates... AWS Solutions Architect found',
    '[  0.421] Starting services: personal-website, coffee-daemon',
    '[  0.500] coffee-daemon: FAILED (Error: no espresso machine in Berlin apt)',
    '[  0.501] Retrying coffee-daemon with Moka pot...',
    '[  0.502] coffee-daemon: FAILED (Error: still no coffee)',
    '[  0.600] Loading /etc/personality.conf ... friendly, verbose, caffeinated',
    '[  0.712] Mounting filesystem: 7 years of experience',
    '[  0.813] Running fsck on /career/amazon ... clean',
    '[  0.901] Establishing connection to Berlin... OK (latency: 42ms)',
    '[  0.999] All systems operational.',
    '[OK] KQ OS v7.0 ready',
  ];

  let running = false;
  let keyHandler: (e: KeyboardEvent) => void;

  async function sleep(ms: number) {
    return new Promise(res => setTimeout(res, ms));
  }

  function jitter(base: number) {
    return base + Math.random() * 50 - 25;
  }

  async function typeLines() {
    running = true;
    for (let i = 0; i < bootLines.length; i++) {
      if (!running) break;
      const line = bootLines[i];
      lines = [...lines, ''];
      for (let c = 0; c < line.length; c++) {
        if (!running) break;
        lines[lines.length - 1] = line.slice(0, c + 1);
        lines = lines; // trigger reactivity
        await sleep(jitter(35));
      }
      await sleep(jitter(80));
    }
    if (running) {
      await sleep(400);
      finishBoot();
    }
  }

  function finishBoot() {
    done = true;
    sessionStorage.setItem('kq-boot-seen', '1');
    opacity = 0;
    setTimeout(() => {
      visible = false;
      dispatch('complete');
    }, 600);
  }

  function skipBoot() {
    running = false;
    finishBoot();
  }

  onMount(() => {
    if (sessionStorage.getItem('kq-boot-seen')) {
      visible = false;
      dispatch('complete');
      return;
    }

    setTimeout(() => { showSkip = true; }, 1500);

    keyHandler = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key === 'c' && !done) {
        e.preventDefault();
        ctrlCIntercepted = true;
        lines = [...lines, '^C — Booting anyway.'];
      }
    };
    window.addEventListener('keydown', keyHandler);

    typeLines();
  });

  onDestroy(() => {
    running = false;
    if (keyHandler) window.removeEventListener('keydown', keyHandler);
  });
</script>

{#if visible}
  <div class="boot" style="opacity: {opacity}; transition: opacity 0.6s ease">
    <div class="boot-inner">
      <div class="boot-output" aria-live="polite" aria-label="Boot sequence">
        {#each lines as line, i}
          <div
            class="boot-line"
            class:ok={line.includes('[OK]')}
            class:err={line.includes('FAILED') || line.includes('^C')}
            class:warn={line.includes('Retrying')}
          >
            {line}{#if i === lines.length - 1 && !done}<span class="cursor">█</span>{/if}
          </div>
        {/each}
      </div>

      {#if showSkip && !done}
        <button class="skip-btn" on:click={skipBoot}>
          Press <kbd>Enter</kbd> or click to skip
        </button>
      {/if}
    </div>
  </div>
{/if}

<style>
  .boot {
    position: fixed;
    inset: 0;
    background: var(--color-bg);
    z-index: 9999;
    display: flex;
    align-items: flex-start;
    justify-content: flex-start;
    padding: 3rem 2rem;
    overflow: hidden;
  }

  .boot::before {
    content: '';
    position: absolute;
    inset: 0;
    background: repeating-linear-gradient(
      0deg,
      transparent,
      transparent 2px,
      rgba(0, 212, 255, 0.015) 2px,
      rgba(0, 212, 255, 0.015) 4px
    );
    pointer-events: none;
  }

  .boot-inner {
    max-width: 720px;
    width: 100%;
  }

  .boot-output {
    font-family: var(--font-mono);
    font-size: clamp(0.75rem, 1.5vw, 0.9rem);
    line-height: 1.7;
    color: var(--color-success);
    white-space: pre-wrap;
    word-break: break-all;
  }

  .boot-line {
    animation: fade-in 0.1s ease both;
  }

  .boot-line.ok {
    color: var(--color-accent);
    font-weight: 700;
  }

  .boot-line.err {
    color: var(--color-error);
  }

  .boot-line.warn {
    color: var(--color-accent-2);
  }

  .cursor {
    display: inline-block;
    animation: cursor-blink 0.8s step-end infinite;
    color: var(--color-accent);
    margin-left: 1px;
  }

  .skip-btn {
    margin-top: 2.5rem;
    background: transparent;
    border: 1px solid var(--color-border);
    color: var(--color-text-muted);
    font-family: var(--font-mono);
    font-size: 0.8rem;
    padding: 0.5rem 1rem;
    border-radius: var(--radius);
    cursor: pointer;
    transition: border-color var(--transition), color var(--transition);
    animation: fade-in 0.4s ease both;
  }

  .skip-btn:hover {
    border-color: var(--color-accent);
    color: var(--color-accent);
  }

  kbd {
    font-family: var(--font-mono);
    background: var(--color-surface-2);
    border: 1px solid var(--color-border);
    border-radius: 3px;
    padding: 0.1em 0.4em;
    font-size: 0.85em;
  }
</style>
