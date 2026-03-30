<script lang="ts">
  import { onMount, onDestroy } from 'svelte';

  interface ReadmeBlock {
    type: 'h2' | 'h3' | 'p' | 'code' | 'ul';
    content: string | string[];
    typed: boolean;
    displayContent: string | string[];
  }

  let blocks: ReadmeBlock[] = [
    { type: 'h2', content: '## About me', typed: false, displayContent: '' },
    { type: 'p',  content: "I'm Krishna — a software engineer who genuinely enjoys the craft. I like distributed systems, clean APIs, and infrastructure that doesn't page you at 3am. I believe good software is thoughtful software.", typed: false, displayContent: '' },
    { type: 'h3', content: '### Currently learning', typed: false, displayContent: '' },
    { type: 'code', content: '# Shouting at Duolingo — German A1\n[▓░░░░░░░░░] 10%  ← progress is… progress', typed: false, displayContent: '' },
    { type: 'h3', content: '### Based in Berlin', typed: false, displayContent: '' },
    { type: 'p',  content: "Berlin is a great city to be an engineer in — good coffee, great tech scene, terrible weather (I've adapted). I'm not looking for relocation but very open to interesting problems.", typed: false, displayContent: '' },
    { type: 'h3', content: '### Interests', typed: false, displayContent: '' },
    { type: 'ul',  content: ['⚡ High-performance distributed systems', '🎮 VR/AR engineering (see: steel plant sim)', '🤖 ML at the edge (see: gesture glove)', '♟  Chess (1400 lichess, improving slowly)', '🏔  Hiking — Alpine trails preferred'], typed: false, displayContent: [] },
    { type: 'h3', content: '### Open Source', typed: false, displayContent: '' },
    { type: 'p',  content: 'Occasional contributor. Opinionated about README files. You can reach me at saikrishna@kodali.co if you want to collaborate on something interesting.', typed: false, displayContent: '' },
  ];

  let container: HTMLElement;
  let observer: IntersectionObserver;
  let running = false;
  let copiedIndex = -1;

  async function sleep(ms: number) {
    return new Promise(r => setTimeout(r, ms));
  }

  async function typeBlock(block: ReadmeBlock) {
    if (typeof block.content === 'string') {
      const full = block.content;
      let s = '';
      for (let i = 0; i < full.length; i++) {
        s += full[i];
        block.displayContent = s;
        blocks[blocks.indexOf(block)] = block;
        blocks = blocks;
        await sleep(18 + Math.random() * 15);
      }
    } else {
      block.displayContent = [];
      for (const item of block.content) {
        let s = '';
        for (let i = 0; i < item.length; i++) {
          s += item[i];
          (block.displayContent as string[]) = [...(block.displayContent as string[]).slice(0, -1), s];
          if (i === 0) (block.displayContent as string[]).push('');
          blocks = blocks;
          await sleep(12 + Math.random() * 10);
        }
        (block.displayContent as string[]) = [...(block.displayContent as string[]).slice(0, -1)];
        blocks = blocks;
        await sleep(80);
      }
    }
    block.typed = true;
    blocks = blocks;
  }

  async function typeAll() {
    if (running) return;
    running = true;
    for (const block of blocks) {
      if (!block.typed) {
        await typeBlock(block);
        await sleep(120);
      }
    }
  }

  function blockContentStr(content: string | string[]): string {
    return typeof content === 'string' ? content : content.join('\n');
  }

  function copyCode(content: string, i: number) {
    navigator.clipboard?.writeText(content).catch(() => {});
    copiedIndex = i;
    setTimeout(() => { copiedIndex = -1; }, 2000);
  }

  onMount(() => {
    observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          typeAll();
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    if (container) observer.observe(container);
  });

  onDestroy(() => observer?.disconnect());
</script>

<section bind:this={container} id="about" class="section">
  <p class="section-label">// README.md</p>
  <h2 class="section-title">About</h2>

  <div class="readme-card">
    <div class="readme-header">
      <span class="readme-dot red"></span>
      <span class="readme-dot yellow"></span>
      <span class="readme-dot green"></span>
      <span class="readme-filename font-mono">README.md</span>
    </div>

    <div class="readme-body">
      {#each blocks as block, i}
        {#if block.type === 'h2'}
          <h2 class="r-h2">{block.displayContent}<span class="cursor" aria-hidden="true">█</span></h2>
        {:else if block.type === 'h3'}
          <h3 class="r-h3">{block.displayContent}<span class="cursor" aria-hidden="true">█</span></h3>
        {:else if block.type === 'p'}
          <p class="r-p">{block.displayContent}<span class="cursor" aria-hidden="true">█</span></p>
        {:else if block.type === 'code'}
          <div class="r-code-wrap">
            <button
              class="copy-btn font-mono"
              on:click={() => copyCode(blockContentStr(block.content), i)}
              aria-label="Copy code block"
            >
              {copiedIndex === i ? 'Copied! (nothing to run though)' : 'copy'}
            </button>
            <pre class="r-code font-mono">{block.displayContent}<span class="cursor" aria-hidden="true">█</span></pre>
          </div>
        {:else if block.type === 'ul'}
          <ul class="r-ul">
            {#each Array.isArray(block.displayContent) ? block.displayContent : [] as item}
              <li class="r-li">{item}</li>
            {/each}
          </ul>
        {/if}
      {/each}
    </div>
  </div>
</section>

<style>
  .readme-card {
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius);
    overflow: hidden;
    max-width: 800px;
  }

  .readme-header {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    padding: 0.65rem 1rem;
    background: var(--color-surface-2);
    border-bottom: 1px solid var(--color-border);
  }

  .readme-dot {
    width: 12px;
    height: 12px;
    border-radius: 50%;
    flex-shrink: 0;
  }
  .readme-dot.red    { background: #ef4444; }
  .readme-dot.yellow { background: #f59e0b; }
  .readme-dot.green  { background: #10b981; }

  .readme-filename {
    margin-left: 0.5rem;
    font-size: 0.78rem;
    color: var(--color-text-muted);
  }

  .readme-body {
    padding: 1.5rem 2rem;
    min-height: 300px;
  }

  .r-h2 {
    font-family: var(--font-heading);
    font-size: 1.35rem;
    font-weight: 700;
    color: var(--color-text);
    margin: 1.25rem 0 0.6rem;
    border-bottom: 1px solid var(--color-border);
    padding-bottom: 0.4rem;
  }

  .r-h2:first-child { margin-top: 0; }

  .r-h3 {
    font-family: var(--font-heading);
    font-size: 1.05rem;
    font-weight: 600;
    color: var(--color-text);
    margin: 1rem 0 0.4rem;
  }

  .r-p {
    color: var(--color-text-muted);
    font-size: 0.9375rem;
    line-height: 1.75;
    margin-bottom: 0.75rem;
  }

  .r-code-wrap {
    position: relative;
    margin: 0.75rem 0;
  }

  .r-code {
    background: var(--color-bg);
    border: 1px solid var(--color-border);
    border-radius: var(--radius);
    padding: 1rem 1rem 1rem;
    font-size: 0.825rem;
    color: var(--color-success);
    white-space: pre-wrap;
    line-height: 1.6;
  }

  .copy-btn {
    position: absolute;
    top: 0.5rem;
    right: 0.5rem;
    background: var(--color-surface-2);
    border: 1px solid var(--color-border);
    color: var(--color-text-muted);
    font-size: 0.7rem;
    padding: 0.2rem 0.5rem;
    border-radius: 3px;
    cursor: pointer;
    transition: color var(--transition), border-color var(--transition);
  }

  .copy-btn:hover {
    color: var(--color-accent);
    border-color: var(--color-accent);
  }

  .r-ul {
    list-style: none;
    padding: 0;
    margin: 0.5rem 0;
  }

  .r-li {
    color: var(--color-text-muted);
    font-size: 0.9375rem;
    line-height: 1.75;
    padding-left: 1.25rem;
    position: relative;
  }

  .r-li::before {
    content: '·';
    position: absolute;
    left: 0;
    color: var(--color-accent);
  }

  .cursor {
    display: inline-block;
    color: var(--color-accent);
    animation: cursor-blink 0.9s step-end infinite;
    font-size: 0.85em;
    margin-left: 1px;
  }
</style>
