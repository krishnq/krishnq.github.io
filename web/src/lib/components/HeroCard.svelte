<script lang="ts">
  import { onMount } from 'svelte';

  let card: HTMLDivElement;
  let rotX = 0;
  let rotY = 0;
  let levelAnimating = false;
  let levelClicks = 0;

  function onMouseMove(e: MouseEvent) {
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    rotY = x * 18;
    rotX = -y * 18;
  }

  function onMouseLeave() {
    rotX = 0;
    rotY = 0;
  }

  function onLevelClick() {
    if (levelAnimating) return;
    levelClicks += 1;
    levelAnimating = true;
    setTimeout(() => { levelAnimating = false; }, 700);
  }

  const socials = [
    {
      label: 'GitHub',
      href: 'https://github.com/krishnq',
      icon: `<svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18" aria-hidden="true"><path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2z"/></svg>`,
    },
    {
      label: 'LinkedIn',
      href: 'https://linkedin.com/in/krishnq',
      icon: `<svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18" aria-hidden="true"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>`,
    },
    {
      label: 'Email',
      href: 'mailto:saikrishna@kodali.co',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="18" height="18" aria-hidden="true"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>`,
    },
  ];
</script>

<div class="hero-wrapper" id="hero">
  <div
    bind:this={card}
    class="hero-card"
    style="transform: perspective(900px) rotateX({rotX}deg) rotateY({rotY}deg)"
    on:mousemove={onMouseMove}
    on:mouseleave={onMouseLeave}
    role="presentation"
  >
    <!-- Card shine layer -->
    <div class="card-shine" style="transform: perspective(900px) rotateX({rotX * -0.3}deg) rotateY({rotY * -0.3}deg)"></div>

    <div class="card-top">
      <div class="photo-wrap">
        <img src="/resume_pic.jpeg" alt="Sai Krishna Kodali" class="photo" />
        <div class="photo-ring"></div>
      </div>

      <div class="card-badges">
        <button
          class="level-badge"
          class:animating={levelAnimating}
          on:click={onLevelClick}
          title="Click me!"
          aria-label="Level 7 engineer — click for surprise"
        >
          ⚔ LVL 7
        </button>
        <span class="aws-badge" title="AWS Certified Solutions Architect – Associate">
          <span class="aws-icon">☁</span> AWS CSA
        </span>
      </div>
    </div>

    <div class="card-body">
      <h1 class="name">Sai Krishna Kodali</h1>
      <div class="title-line">Software Engineer</div>
      <div class="location">
        <span class="loc-dot">🌧</span>
        <span>Berlin, Germany</span>
        <span class="divider">·</span>
        <span>Amazon</span>
      </div>

      <div class="xp-section">
        <div class="xp-label">
          <span>XP</span>
          <span class="xp-val">7 yrs</span>
        </div>
        <div class="xp-track">
          <div class="xp-bar"></div>
        </div>
      </div>

      <div class="social-row">
        {#each socials as { label, href, icon }}
          <a {href} target="_blank" rel="noopener noreferrer" class="social-link" aria-label={label}>
            {@html icon}
          </a>
        {/each}
      </div>
    </div>
  </div>

  <div class="hero-text">
    <p class="section-label">// init</p>
    <h2 class="hero-heading">
      Building scalable systems<br />
      <span class="accent">one commit at a time.</span>
    </h2>
    <p class="hero-desc">
      7+ years shipping distributed systems, cloud infrastructure, and the occasional
      front-end. Currently at Amazon, previously at Microland & Mrittica Technologies.
      IIT Kharagpur CS grad. Based in Berlin — yes, I've tried the Club Mate.
    </p>
    <p class="hint font-mono">
      <span class="hint-key">`</span> open terminal &nbsp;·&nbsp;
      <span class="hint-key">↑↑↓↓←→←→BA</span> ???
    </p>
  </div>
</div>

<style>
  .hero-wrapper {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4rem;
    padding: 7rem 2rem 5rem;
    max-width: 1100px;
    margin: 0 auto;
    min-height: 100vh;
  }

  .hero-card {
    position: relative;
    flex-shrink: 0;
    width: 280px;
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: 1.25rem;
    padding: 1.5rem;
    transition: transform 0.1s ease;
    will-change: transform;
    overflow: hidden;
  }

  .card-shine {
    position: absolute;
    inset: 0;
    background: radial-gradient(
      circle at 50% 0%,
      rgba(0, 212, 255, 0.06) 0%,
      transparent 70%
    );
    pointer-events: none;
    transition: transform 0.15s ease;
    border-radius: inherit;
  }

  .card-top {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 1rem;
  }

  .photo-wrap {
    position: relative;
    width: 72px;
    height: 72px;
  }

  .photo {
    width: 72px;
    height: 72px;
    border-radius: 50%;
    object-fit: cover;
    border: 2px solid var(--color-accent);
  }

  .photo-ring {
    position: absolute;
    inset: -4px;
    border-radius: 50%;
    border: 2px solid var(--color-accent);
    opacity: 0.3;
    animation: node-pulse 2.5s ease-in-out infinite;
  }

  .card-badges {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 0.5rem;
  }

  .level-badge {
    background: linear-gradient(135deg, #f59e0b22, #f59e0b44);
    border: 1px solid var(--color-accent-2);
    color: var(--color-accent-2);
    font-family: var(--font-mono);
    font-size: 0.7rem;
    font-weight: 700;
    padding: 0.25rem 0.6rem;
    border-radius: 4px;
    cursor: pointer;
    letter-spacing: 0.05em;
    transition: background 0.15s, transform 0.15s;
  }

  .level-badge:hover {
    background: linear-gradient(135deg, #f59e0b33, #f59e0b66);
  }

  .level-badge.animating {
    animation: level-up 0.7s ease both;
  }

  .aws-badge {
    font-family: var(--font-mono);
    font-size: 0.65rem;
    color: var(--color-accent);
    background: rgba(0, 212, 255, 0.08);
    border: 1px solid rgba(0, 212, 255, 0.25);
    padding: 0.2rem 0.5rem;
    border-radius: 4px;
  }

  .aws-icon {
    font-size: 0.8em;
  }

  .name {
    font-family: var(--font-heading);
    font-size: 1.15rem;
    font-weight: 700;
    color: var(--color-text);
    margin-bottom: 0.15rem;
  }

  .title-line {
    font-family: var(--font-mono);
    font-size: 0.75rem;
    color: var(--color-accent);
    margin-bottom: 0.5rem;
  }

  .location {
    display: flex;
    align-items: center;
    gap: 0.35rem;
    font-size: 0.8rem;
    color: var(--color-text-muted);
    margin-bottom: 1.25rem;
  }

  .divider {
    opacity: 0.4;
  }

  .xp-section {
    margin-bottom: 1.25rem;
  }

  .xp-label {
    display: flex;
    justify-content: space-between;
    font-family: var(--font-mono);
    font-size: 0.65rem;
    color: var(--color-text-muted);
    margin-bottom: 0.35rem;
    text-transform: uppercase;
    letter-spacing: 0.1em;
  }

  .xp-val {
    color: var(--color-accent-2);
  }

  .xp-track {
    height: 6px;
    background: var(--color-surface-2);
    border-radius: 3px;
    overflow: hidden;
  }

  .xp-bar {
    height: 100%;
    background: linear-gradient(90deg, var(--color-accent-2), #fbbf24);
    border-radius: 3px;
    animation: xp-fill 4s ease-in-out infinite;
  }

  .social-row {
    display: flex;
    gap: 0.5rem;
  }

  .social-link {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 2rem;
    height: 2rem;
    border: 1px solid var(--color-border);
    border-radius: var(--radius);
    color: var(--color-text-muted);
    transition: border-color var(--transition), color var(--transition);
  }

  .social-link:hover {
    border-color: var(--color-accent);
    color: var(--color-accent);
  }

  /* Hero text side */
  .hero-text {
    flex: 1;
    min-width: 280px;
  }

  .section-label {
    font-family: var(--font-mono);
    font-size: 0.75rem;
    color: var(--color-accent);
    text-transform: uppercase;
    letter-spacing: 0.15em;
    margin-bottom: 0.75rem;
  }

  .hero-heading {
    font-family: var(--font-heading);
    font-size: clamp(1.75rem, 4vw, 2.75rem);
    font-weight: 700;
    line-height: 1.2;
    margin-bottom: 1.25rem;
    color: var(--color-text);
  }

  .accent {
    color: var(--color-accent);
  }

  .hero-desc {
    font-size: 1rem;
    color: var(--color-text-muted);
    line-height: 1.75;
    max-width: 52ch;
    margin-bottom: 1.5rem;
  }

  .hint {
    font-size: 0.78rem;
    color: var(--color-text-muted);
    opacity: 0.6;
  }

  .hint-key {
    display: inline-block;
    background: var(--color-surface-2);
    border: 1px solid var(--color-border);
    border-radius: 3px;
    padding: 0.1em 0.4em;
    font-size: 0.85em;
    color: var(--color-accent);
  }

  @media (max-width: 700px) {
    .hero-wrapper {
      flex-direction: column;
      padding-top: 5rem;
      gap: 2.5rem;
    }

    .hero-card {
      width: 100%;
      max-width: 320px;
      margin: 0 auto;
    }
  }
</style>
