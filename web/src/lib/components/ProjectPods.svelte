<script lang="ts">
  import { onMount, onDestroy } from 'svelte';

  interface Pod {
    name: string;
    namespace: string;
    status: 'Running' | 'Pending';
    ready: string;
    restarts: number;
    startTimestamp: number;
    description: string;
    details: string[];
    labels: Record<string, string>;
    expanded: boolean;
    uptime: string;
  }

  const pods: Pod[] = [
    {
      name: 'personal-website',
      namespace: 'krishnq',
      status: 'Running',
      ready: '1/1',
      restarts: 3,
      startTimestamp: Date.now() - 1000 * 60 * 60 * 24 * 7,
      description: 'This site. SvelteKit static site hosted on S3 + CloudFront, deployed via AWS CDK.',
      details: [
        'Image: sveltekit:v7.0',
        'Tech: SvelteKit, TypeScript, AWS CDK, S3, CloudFront',
        'Source: github.com/krishnq/personal-website',
        'Build: vite build → S3 sync → CloudFront invalidation',
        "Note: Those 3 restarts were CSS resets I'm not proud of.",
      ],
      labels: { stack: 'svelte', cloud: 'aws', type: 'frontend' },
      expanded: false,
      uptime: '',
    },
    {
      name: 'vr-steel-plant',
      namespace: 'iit-kgp',
      status: 'Running',
      ready: '1/1',
      restarts: 0,
      startTimestamp: Date.now() - 1000 * 60 * 60 * 24 * 365 * 4,
      description: 'Virtual Reality simulation of a steel plant for training and safety. Built with Unreal Engine 4 as B.Tech project at IIT Kharagpur.',
      details: [
        'Image: unreal-engine:4.26',
        'Tech: Unreal Engine 4, C++, VR SDK (HTC Vive)',
        'Platform: Windows / VR Headset',
        'Features: Immersive plant walkthrough, safety scenario simulations',
        'Award: Best Final Year Project — Dept. of Computer Science',
      ],
      labels: { engine: 'unreal', type: 'vr', platform: 'windows' },
      expanded: false,
      uptime: '',
    },
    {
      name: 'glove-gesture-recognition',
      namespace: 'iit-kgp',
      status: 'Running',
      ready: '1/1',
      restarts: 12,
      startTimestamp: Date.now() - 1000 * 60 * 60 * 24 * 365 * 4.5,
      description: 'Smart glove that classifies hand gestures using accelerometer and gyroscope data with an ML classifier.',
      details: [
        'Image: embedded-ml:1.0',
        'Hardware: MPU-6050 (accel/gyro), Arduino Mega',
        'Tech: Python, scikit-learn, C++, serial communication',
        'Accuracy: 94.3% on 12-gesture vocabulary',
        'Note: Those 12 restarts = 12 times the glove fell off the prototype rig.',
      ],
      labels: { type: 'embedded', ml: 'sklearn', hardware: 'arduino' },
      expanded: false,
      uptime: '',
    },
  ];

  let interval: ReturnType<typeof setInterval>;

  function formatUptime(startTs: number): string {
    const s = Math.floor((Date.now() - startTs) / 1000);
    const d = Math.floor(s / 86400);
    const h = Math.floor((s % 86400) / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    if (d > 0) return `${d}d ${h}h ${m}m`;
    if (h > 0) return `${h}h ${m}m ${sec}s`;
    return `${m}m ${sec}s`;
  }

  function refreshUptimes() {
    for (const pod of pods) {
      pod.uptime = formatUptime(pod.startTimestamp);
    }
    pods.length; // noop to trigger; real reactivity via the component update
  }

  let uptimeTick = 0;

  onMount(() => {
    refreshUptimes();
    interval = setInterval(() => {
      uptimeTick += 1;
    }, 1000);
  });

  onDestroy(() => clearInterval(interval));

  $: uptimeTick, refreshUptimes();

  function toggle(i: number) {
    pods[i].expanded = !pods[i].expanded;
  }
</script>

<section id="projects" class="section">
  <p class="section-label">$ kubectl get pods -n krishnq</p>
  <h2 class="section-title">Projects</h2>

  <div class="kubectl-header font-mono">
    <span class="col-name">NAME</span>
    <span class="col-ready">READY</span>
    <span class="col-status">STATUS</span>
    <span class="col-restarts">RESTARTS</span>
    <span class="col-age">AGE</span>
  </div>

  {#each pods as pod, i}
    <div class="pod-wrap">
      <div class="pod-row font-mono" class:active={pod.expanded}>
        <button class="pod-name-btn" on:click={() => toggle(i)} aria-expanded={pod.expanded}>
          <span class="pod-name">{pod.name}</span>
        </button>
        <span class="col-ready">{pod.ready}</span>
        <span class="col-status status-running">{pod.status}</span>
        <span class="col-restarts" class:has-restarts={pod.restarts > 0}>{pod.restarts}</span>
        <span class="col-age">{pods[i].uptime || '…'}</span>

        <button class="describe-btn" on:click={() => toggle(i)} aria-label="kubectl describe {pod.name}">
          kubectl describe
        </button>
      </div>

      {#if pod.expanded}
        <div class="pod-detail font-mono" aria-label="Pod details for {pod.name}">
          <div class="detail-section">
            <div class="detail-header">Name: <span class="dv">{pod.name}</span></div>
            <div class="detail-header">Namespace: <span class="dv">{pod.namespace}</span></div>
            <div class="detail-header">Status: <span class="dv status-running">{pod.status}</span></div>
          </div>

          <div class="detail-section">
            <div class="detail-label">Labels:</div>
            {#each Object.entries(pod.labels) as [k, v]}
              <div class="detail-indent"><span class="dk">{k}</span>=<span class="dv">{v}</span></div>
            {/each}
          </div>

          <div class="detail-section">
            <div class="detail-label">Description:</div>
            <div class="detail-desc">{pod.description}</div>
          </div>

          <div class="detail-section">
            <div class="detail-label">Events:</div>
            {#each pod.details as d}
              <div class="detail-event">
                <span class="event-bullet">▸</span>
                <span class="dv">{d}</span>
              </div>
            {/each}
          </div>
        </div>
      {/if}
    </div>
  {/each}
</section>

<style>
  .kubectl-header {
    display: grid;
    grid-template-columns: 1fr 60px 90px 90px 1fr;
    gap: 0.5rem;
    padding: 0.4rem 1rem;
    font-size: 0.7rem;
    color: var(--color-text-muted);
    text-transform: uppercase;
    letter-spacing: 0.08em;
    border-bottom: 1px solid var(--color-border);
    margin-bottom: 0.25rem;
  }

  .pod-wrap {
    border: 1px solid var(--color-border);
    border-radius: var(--radius);
    margin-bottom: 0.5rem;
    overflow: hidden;
    transition: border-color var(--transition);
  }

  .pod-wrap:hover {
    border-color: var(--color-accent);
  }

  .pod-row {
    display: grid;
    grid-template-columns: 1fr 60px 90px 90px 1fr auto;
    gap: 0.5rem;
    align-items: center;
    padding: 0.65rem 1rem;
    font-size: 0.825rem;
    background: var(--color-surface);
    transition: background var(--transition);
  }

  .pod-row.active {
    background: var(--color-surface-2);
  }

  .pod-name-btn {
    background: none;
    border: none;
    padding: 0;
    cursor: pointer;
    text-align: left;
  }

  .pod-name {
    color: var(--color-text);
    font-weight: 600;
    font-size: 0.875rem;
  }

  .col-ready     { color: var(--color-success); font-size: 0.775rem; }
  .col-status    { font-size: 0.775rem; }
  .col-restarts  { color: var(--color-text-muted); font-size: 0.775rem; }
  .col-age       { color: var(--color-text-muted); font-size: 0.775rem; }

  .has-restarts { color: var(--color-accent-2) !important; }

  .status-running { color: var(--color-success); }

  .describe-btn {
    background: transparent;
    border: 1px solid var(--color-border);
    color: var(--color-accent);
    font-family: var(--font-mono);
    font-size: 0.7rem;
    padding: 0.25rem 0.6rem;
    border-radius: 4px;
    cursor: pointer;
    white-space: nowrap;
    transition: border-color var(--transition), background var(--transition);
  }

  .describe-btn:hover {
    border-color: var(--color-accent);
    background: rgba(0, 212, 255, 0.08);
  }

  .pod-detail {
    padding: 1rem 1.25rem;
    background: var(--color-bg);
    border-top: 1px solid var(--color-border);
    font-size: 0.8rem;
    line-height: 1.8;
    animation: fade-in 0.2s ease;
  }

  .detail-section {
    margin-bottom: 0.75rem;
  }

  .detail-header {
    color: var(--color-text-muted);
  }

  .detail-label {
    color: var(--color-text-muted);
    font-weight: 600;
    margin-bottom: 0.15rem;
  }

  .detail-indent {
    padding-left: 1.5rem;
    color: var(--color-text-muted);
  }

  .detail-event {
    display: flex;
    gap: 0.5rem;
    padding-left: 0.5rem;
  }

  .event-bullet {
    color: var(--color-accent);
    flex-shrink: 0;
  }

  .dk { color: var(--color-accent); }
  .dv { color: var(--color-text); }

  .detail-desc {
    color: var(--color-text-muted);
    font-family: var(--font-body);
    font-size: 0.85rem;
    line-height: 1.6;
    padding-left: 1rem;
  }

  @media (max-width: 640px) {
    .kubectl-header { display: none; }
    .pod-row {
      grid-template-columns: 1fr auto;
      grid-template-rows: auto auto;
    }
    .col-ready, .col-status, .col-restarts, .col-age { display: none; }
    .describe-btn { grid-column: 2; grid-row: 1; }
  }
</style>
