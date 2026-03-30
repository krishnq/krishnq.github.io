<script lang="ts">
  import { terminalOpen } from '$lib/stores/ui';

  const navLinks = [
    { href: '#skills',     label: 'Skills'     },
    { href: '#experience', label: 'Experience'  },
    { href: '#projects',   label: 'Projects'    },
    { href: '#about',      label: 'About'       },
    { href: '#contact',    label: 'Contact'     },
  ];

  function openTerminal() {
    terminalOpen.set(true);
  }
</script>

<header class="navbar">
  <a href="#hero" class="logo" aria-label="KQ OS — scroll to top">
    <span class="logo-kq">KQ</span><span class="logo-dot">_</span>
  </a>

  <nav class="nav-links" aria-label="Main navigation">
    {#each navLinks as { href, label }}
      <a {href} class="nav-link">{label}</a>
    {/each}
  </nav>

  <div class="nav-actions">
    <button
      class="terminal-btn"
      on:click={openTerminal}
      title="Open terminal (or press `)"
      aria-label="Open terminal overlay"
    >
      <span class="tb-icon">$_</span>
      <span class="tb-label">terminal</span>
    </button>
  </div>
</header>

<style>
  .navbar {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    z-index: 100;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0.875rem 2rem;
    background: rgba(10, 14, 26, 0.85);
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
    border-bottom: 1px solid var(--color-border);
  }

  .logo {
    font-family: var(--font-mono);
    font-size: 1.1rem;
    font-weight: 700;
    color: var(--color-text);
    display: flex;
    align-items: baseline;
    gap: 0;
    text-decoration: none;
  }

  .logo-kq {
    color: var(--color-accent);
    letter-spacing: -0.05em;
  }

  .logo-dot {
    color: var(--color-accent-2);
    animation: cursor-blink 1.2s step-end infinite;
  }

  .nav-links {
    display: flex;
    align-items: center;
    gap: 0.25rem;
  }

  .nav-link {
    font-size: 0.875rem;
    color: var(--color-text-muted);
    padding: 0.4rem 0.75rem;
    border-radius: var(--radius);
    transition: color var(--transition), background var(--transition);
    text-decoration: none;
  }

  .nav-link:hover {
    color: var(--color-text);
    background: var(--color-surface-2);
  }

  .nav-actions {
    display: flex;
    align-items: center;
    gap: 0.75rem;
  }

  .terminal-btn {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    color: var(--color-accent);
    font-family: var(--font-mono);
    font-size: 0.8rem;
    padding: 0.375rem 0.75rem;
    border-radius: var(--radius);
    cursor: pointer;
    transition: border-color var(--transition), background var(--transition);
  }

  .terminal-btn:hover {
    border-color: var(--color-accent);
    background: var(--color-surface-2);
  }

  .tb-icon {
    font-weight: 700;
    letter-spacing: -0.05em;
  }

  .tb-label {
    color: var(--color-text-muted);
  }

  @media (max-width: 640px) {
    .nav-links {
      display: none;
    }

    .tb-label {
      display: none;
    }
  }
</style>
