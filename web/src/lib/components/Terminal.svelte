<script lang="ts">
  import { terminalOpen } from '$lib/stores/ui';
  import { onMount, onDestroy } from 'svelte';

  // Dragging
  let x = 60;
  let y = 80;
  let dragging = false;
  let dragOffX = 0;
  let dragOffY = 0;

  // Terminal state
  let input = '';
  let history: string[] = [];
  let historyIndex = -1;
  let outputLines: { text: string; type: 'input' | 'output' | 'error' | 'info' }[] = [
    { text: 'KQ OS v7.0 — type `help` for available commands', type: 'info' },
  ];
  let inputEl: HTMLInputElement;
  let outputEl: HTMLElement;

  const COMMANDS = ['whoami', 'ls', 'ssh', 'sudo', 'git', 'ping', 'uname', 'help', 'exit', 'clear'];

  function processCommand(cmd: string): { text: string; type: 'output' | 'error' | 'info' }[] {
    const parts = cmd.trim().split(/\s+/);
    const base = parts[0].toLowerCase();
    const args = parts.slice(1).join(' ');

    if (base === 'whoami') {
      return [
        { text: 'sai-krishna-kodali', type: 'output' },
        { text: 'Software Engineer @ Amazon, Berlin', type: 'output' },
        { text: 'IIT Kharagpur CS (2018) · 7+ years building distributed systems', type: 'output' },
        { text: 'AWS CSA · K8s · Node.js · TypeScript · Java · C++', type: 'output' },
      ];
    }

    if (base === 'ls') {
      if (args === 'skills/' || args === 'skills') {
        return [
          { text: 'aws/      cdk/      kubernetes/  docker/  terraform/', type: 'output' },
          { text: 'linux/    git/      nodejs/      react/   angular/', type: 'output' },
          { text: 'java/     kotlin/   c++/         sql/     firebase/', type: 'output' },
          { text: 'openstack/', type: 'output' },
        ];
      }
      if (args === 'experience/' || args === 'experience') {
        return [
          { text: 'amazon/              dec-2021–present/', type: 'output' },
          { text: 'microland/           jul-2018–dec-2021/', type: 'output' },
          { text: 'mrittica-tech/       jul-2019–oct-2020/', type: 'output' },
          { text: 'axxonet-intern/      may-2017–jul-2017/', type: 'output' },
        ];
      }
      return [
        { text: 'skills/    experience/   projects/   README.md', type: 'output' },
      ];
    }

    if (base === 'ssh') {
      if (args === 'amazon') return [{ text: 'Permission granted. Still employed.', type: 'info' }];
      if (args === 'iit-kgp') return [{ text: 'ssh: connect to host iit-kgp port 22: Connection timed out (graduated)', type: 'error' }];
      return [{ text: `ssh: could not resolve hostname ${args || '[host]'}: try 'ssh amazon'`, type: 'error' }];
    }

    if (base === 'sudo') {
      if (args.startsWith('make coffee')) {
        return [
          { text: '[sudo] password for krishna: ••••••••', type: 'output' },
          { text: 'Error: No coffee machine found in Berlin apartment', type: 'error' },
          { text: 'Hint: try sudo make tea', type: 'info' },
        ];
      }
      if (args.startsWith('make tea')) {
        return [
          { text: 'Making tea...', type: 'info' },
          { text: '[OK] Kettle boiled. Bergamot Earl Grey. You\'re welcome.', type: 'output' },
        ];
      }
      if (args === 'rm -rf /') {
        return [
          { text: 'rm: refusing. I like this website.', type: 'error' },
        ];
      }
      return [{ text: `sudo: ${args}: command not found`, type: 'error' }];
    }

    if (base === 'git') {
      if (args === 'log --oneline') {
        return [
          { text: 'a3f9d21 (HEAD) feat: senior engineer at amazon — build distributed systems', type: 'output' },
          { text: '7d4f3aa feat: contract at mrittica — ship features fast', type: 'output' },
          { text: 'c82b1e0 feat: engineer at microland — cloud management + openstack', type: 'output' },
          { text: '2e8c945 feat: intern at axxonet — first real git commit, no --amend needed', type: 'output' },
          { text: 'init:    born: 1996, location: india', type: 'output' },
        ];
      }
      if (args.startsWith('blame')) {
        return [{ text: 'git blame: it was definitely a previous engineer', type: 'output' }];
      }
      return [{ text: `git: '${args}' is not a git command. See 'git log --oneline'`, type: 'error' }];
    }

    if (base === 'ping') {
      const host = args || 'krishnq';
      return [
        { text: `PING ${host} (saikrishna@kodali.co): 56 data bytes`, type: 'output' },
        { text: `64 bytes from saikrishna@kodali.co: icmp_seq=0 ttl=64 time=42.0 ms`, type: 'output' },
        { text: `64 bytes from saikrishna@kodali.co: icmp_seq=1 ttl=64 time=41.3 ms`, type: 'output' },
        { text: `--- ${host} ping statistics ---`, type: 'output' },
        { text: '2 packets transmitted, 2 received, 0% packet loss', type: 'output' },
        { text: 'round-trip min/avg/max = 41.3/41.7/42.0 ms', type: 'output' },
      ];
    }

    if (base === 'uname') {
      return [
        { text: 'KQ OS 7.0 Berlin x86_64 IIT-Kharagpur GNU/Linux', type: 'output' },
      ];
    }

    if (base === 'help') {
      return [
        { text: 'Available commands:', type: 'info' },
        { text: '  whoami             — who am I?', type: 'output' },
        { text: '  ls skills/         — list all skills', type: 'output' },
        { text: '  ls experience/     — list work history', type: 'output' },
        { text: '  ssh amazon         — try to ssh into work', type: 'output' },
        { text: '  sudo make coffee   — attempt caffeine', type: 'output' },
        { text: '  git log --oneline  — career as git log', type: 'output' },
        { text: '  ping krishnq       — ping me', type: 'output' },
        { text: '  uname -a           — system info', type: 'output' },
        { text: '  clear              — clear terminal', type: 'output' },
        { text: '  exit               — close terminal', type: 'output' },
      ];
    }

    if (base === 'clear') return [];
    if (base === 'exit') return [];

    // Unknown
    return [{ text: `${base}: command not found — try 'help'`, type: 'error' }];
  }

  function submit() {
    if (!input.trim()) return;
    const cmd = input.trim();
    history = [cmd, ...history];
    historyIndex = -1;

    outputLines = [...outputLines, { text: `$ ${cmd}`, type: 'input' }];

    if (cmd === 'clear') {
      outputLines = [];
      input = '';
      return;
    }
    if (cmd === 'exit') {
      terminalOpen.set(false);
      input = '';
      return;
    }

    const results = processCommand(cmd);
    outputLines = [...outputLines, ...results];
    input = '';

    // Scroll to bottom
    setTimeout(() => {
      if (outputEl) outputEl.scrollTop = outputEl.scrollHeight;
    }, 10);
  }

  function onKeydown(e: KeyboardEvent) {
    if (e.key === 'Enter') {
      submit();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (historyIndex < history.length - 1) {
        historyIndex += 1;
        input = history[historyIndex];
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex > 0) {
        historyIndex -= 1;
        input = history[historyIndex];
      } else if (historyIndex === 0) {
        historyIndex = -1;
        input = '';
      }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const partial = input.trim().split(/\s+/)[0];
      if (!partial) return;
      const match = COMMANDS.find(c => c.startsWith(partial) && c !== partial);
      if (match) input = match;
    }
  }

  function onGlobalKeydown(e: KeyboardEvent) {
    if (e.key === 'Escape' && $terminalOpen) {
      terminalOpen.set(false);
    }
  }

  function startDrag(e: MouseEvent) {
    dragging = true;
    dragOffX = e.clientX - x;
    dragOffY = e.clientY - y;
  }

  function onMouseMove(e: MouseEvent) {
    if (!dragging) return;
    x = Math.max(0, e.clientX - dragOffX);
    y = Math.max(0, e.clientY - dragOffY);
  }

  function endDrag() { dragging = false; }

  function focusInput() {
    if (inputEl) inputEl.focus();
  }

  $: if ($terminalOpen && inputEl) {
    setTimeout(() => inputEl?.focus(), 50);
  }
</script>

<svelte:window
  on:keydown={onGlobalKeydown}
  on:mousemove={onMouseMove}
  on:mouseup={endDrag}
/>

{#if $terminalOpen}
  <!-- svelte-ignore a11y-click-events-have-key-events a11y-no-static-element-interactions -->
  <div
    class="terminal"
    style="left: {x}px; top: {y}px"
    on:click={focusInput}
    role="dialog"
    aria-label="Terminal overlay"
    aria-modal="true"
  >
    <!-- Title bar (drag handle) -->
    <!-- svelte-ignore a11y-no-static-element-interactions -->
    <div
      class="term-bar"
      on:mousedown={startDrag}
    >
      <div class="term-dots">
        <button class="tdot red" on:click|stopPropagation={() => terminalOpen.set(false)} aria-label="Close terminal" title="Close"></button>
        <span class="tdot yellow"></span>
        <span class="tdot green"></span>
      </div>
      <span class="term-title font-mono">krishna@kq-os: ~</span>
      <span class="term-hint font-mono">Esc to close</span>
    </div>

    <!-- Output area -->
    <div class="term-output font-mono" bind:this={outputEl} aria-live="polite">
      {#each outputLines as line}
        <div class="term-line" class:line-input={line.type === 'input'} class:line-error={line.type === 'error'} class:line-info={line.type === 'info'}>
          {line.text}
        </div>
      {/each}
    </div>

    <!-- Input row -->
    <div class="term-input-row font-mono">
      <span class="term-prompt">$</span>
      <input
        bind:this={inputEl}
        bind:value={input}
        on:keydown={onKeydown}
        class="term-input font-mono"
        autocomplete="off"
        autocorrect="off"
        autocapitalize="off"
        spellcheck="false"
        aria-label="Terminal input"
        placeholder=""
      />
    </div>
  </div>
{/if}

<style>
  .terminal {
    position: fixed;
    z-index: 1000;
    width: min(560px, calc(100vw - 40px));
    max-height: min(420px, 70vh);
    background: #0a0d14;
    border: 1px solid var(--color-border);
    border-radius: 0.75rem;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    box-shadow: 0 24px 64px rgba(0,0,0,0.6), 0 0 0 1px rgba(0,212,255,0.08);
    user-select: none;
  }

  .term-bar {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.5rem 0.75rem;
    background: var(--color-surface);
    border-bottom: 1px solid var(--color-border);
    cursor: grab;
    flex-shrink: 0;
  }

  .term-bar:active { cursor: grabbing; }

  .term-dots { display: flex; gap: 0.35rem; align-items: center; }

  .tdot {
    width: 12px;
    height: 12px;
    border-radius: 50%;
    border: none;
    flex-shrink: 0;
    cursor: default;
  }

  .tdot.red    { background: #ef4444; cursor: pointer; }
  .tdot.yellow { background: #f59e0b; }
  .tdot.green  { background: #10b981; }

  .term-title {
    flex: 1;
    text-align: center;
    font-size: 0.75rem;
    color: var(--color-text-muted);
    pointer-events: none;
  }

  .term-hint {
    font-size: 0.65rem;
    color: var(--color-text-muted);
    opacity: 0.5;
    pointer-events: none;
  }

  .term-output {
    flex: 1;
    overflow-y: auto;
    padding: 0.75rem 1rem;
    font-size: 0.82rem;
    line-height: 1.65;
    user-select: text;
  }

  .term-line { color: var(--color-success); }
  .term-line.line-input  { color: var(--color-accent); }
  .term-line.line-error  { color: var(--color-error); }
  .term-line.line-info   { color: var(--color-text-muted); }

  .term-input-row {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.5rem 1rem;
    border-top: 1px solid var(--color-border);
    background: #0a0d14;
    flex-shrink: 0;
  }

  .term-prompt {
    color: var(--color-accent);
    font-size: 0.875rem;
    font-weight: 700;
    flex-shrink: 0;
  }

  .term-input {
    flex: 1;
    background: transparent;
    border: none;
    outline: none;
    color: var(--color-text);
    font-size: 0.82rem;
    caret-color: var(--color-accent);
    user-select: text;
  }
</style>
