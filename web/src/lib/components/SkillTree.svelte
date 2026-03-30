<script lang="ts">
  import { onMount, onDestroy } from 'svelte';

  type Level = 'expert' | 'proficient' | 'familiar';

  interface SkillNode {
    id: string;
    name: string;
    x: number;
    y: number;
    level: Level;
    blurb: string;
    lit: boolean;
    hovered: boolean;
  }

  interface Cluster {
    id: string;
    name: string;
    cx: number;
    cy: number;
    color: string;
    skills: SkillNode[];
  }

  const cx = 450, cy = 280;

  let clusters: Cluster[] = [
    {
      id: 'cloud', name: 'Cloud', cx: 175, cy: 130, color: '#00d4ff',
      skills: [
        { id: 'aws',       name: 'AWS',        x: 65,  y: 65,  level: 'expert',     blurb: '5+ yrs · EC2, Lambda, EKS, S3, CDK, IAM', lit: false, hovered: false },
        { id: 'cdk',       name: 'CDK',        x: 70,  y: 190, level: 'expert',     blurb: 'Infrastructure as code — TypeScript CDK for prod deployments', lit: false, hovered: false },
        { id: 'firebase',  name: 'Firebase',   x: 210, y: 55,  level: 'proficient', blurb: 'Real-time DB, Auth, Hosting', lit: false, hovered: false },
        { id: 'openstack', name: 'OpenStack',  x: 225, y: 195, level: 'familiar',   blurb: 'Private cloud experience at Microland', lit: false, hovered: false },
      ]
    },
    {
      id: 'devops', name: 'DevOps', cx: 725, cy: 130, color: '#f59e0b',
      skills: [
        { id: 'k8s',       name: 'K8s',        x: 825, y: 65,  level: 'expert',     blurb: 'Kubernetes — EKS, Helm, pods, ingress, HPA', lit: false, hovered: false },
        { id: 'docker',    name: 'Docker',     x: 825, y: 195, level: 'expert',     blurb: 'Containerisation at all stages, multi-stage builds', lit: false, hovered: false },
        { id: 'terraform', name: 'Terraform',  x: 665, y: 55,  level: 'proficient', blurb: 'IaC for multi-cloud infra orchestration', lit: false, hovered: false },
        { id: 'linux',     name: 'Linux',      x: 655, y: 195, level: 'expert',     blurb: 'Daily driver since college; bash, systemd, networking', lit: false, hovered: false },
        { id: 'git',       name: 'Git',        x: 745, y: 250, level: 'expert',     blurb: '7 years of git history, rebases, and the occasional force-push regret', lit: false, hovered: false },
      ]
    },
    {
      id: 'frontend', name: 'Frontend', cx: 175, cy: 430, color: '#10b981',
      skills: [
        { id: 'react',   name: 'React',   x: 65,  y: 370, level: 'proficient', blurb: 'Hooks, context, custom components, Next.js', lit: false, hovered: false },
        { id: 'angular', name: 'Angular', x: 70,  y: 490, level: 'proficient', blurb: 'TypeScript, RxJS, Angular 12+', lit: false, hovered: false },
        { id: 'nodejs',  name: 'Node.js', x: 220, y: 505, level: 'expert',     blurb: 'REST APIs, Express, serverless functions, npm wizard', lit: false, hovered: false },
      ]
    },
    {
      id: 'systems', name: 'Systems', cx: 725, cy: 430, color: '#a78bfa',
      skills: [
        { id: 'cpp', name: 'C++',  x: 825, y: 370, level: 'proficient', blurb: 'Data structures, algorithms, embedded systems (IIT KGP thesis)', lit: false, hovered: false },
        { id: 'sql', name: 'SQL',  x: 825, y: 490, level: 'proficient', blurb: 'MySQL, PostgreSQL, query optimisation', lit: false, hovered: false },
      ]
    },
  ];

  const levelColors: Record<Level, string> = {
    expert:     '#00d4ff',
    proficient: '#f59e0b',
    familiar:   '#64748b',
  };

  let container: HTMLElement;
  let observer: IntersectionObserver;
  let illuminating = false;

  function getAllNodes(): SkillNode[] {
    return clusters.flatMap(c => c.skills);
  }

  async function illuminateAll() {
    if (illuminating) return;
    illuminating = true;
    const all = getAllNodes();
    for (const node of all) {
      await new Promise(res => setTimeout(res, 90));
      node.lit = true;
      clusters = clusters; // trigger reactivity
    }
  }

  onMount(() => {
    observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          illuminateAll();
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    if (container) observer.observe(container);
  });

  onDestroy(() => observer?.disconnect());

  function setHover(clusterId: string, nodeId: string, val: boolean) {
    clusters = clusters.map(c => {
      if (c.id !== clusterId) return c;
      return {
        ...c,
        skills: c.skills.map(s => s.id === nodeId ? { ...s, hovered: val } : s)
      };
    });
  }
</script>

<section bind:this={container} id="skills" class="section skills-section">
  <p class="section-label">// skill_tree.svg</p>
  <h2 class="section-title">Skill Tree</h2>

  <div class="tree-wrap">
    <svg viewBox="0 0 900 560" xmlns="http://www.w3.org/2000/svg" class="tree-svg" aria-label="Skill tree diagram">
      <!-- Lines from center to cluster hubs -->
      {#each clusters as cluster}
        <line
          x1={cx} y1={cy}
          x2={cluster.cx} y2={cluster.cy}
          stroke="var(--color-border)"
          stroke-width="1.5"
          stroke-dasharray="4 4"
          opacity="0.6"
        />
        <!-- Lines from cluster hub to skill nodes -->
        {#each cluster.skills as skill}
          <line
            x1={cluster.cx} y1={cluster.cy}
            x2={skill.x} y2={skill.y}
            stroke={skill.lit ? cluster.color : 'var(--color-border)'}
            stroke-width="1"
            stroke-dasharray="3 3"
            opacity={skill.lit ? 0.5 : 0.3}
            style="transition: stroke 0.4s ease, opacity 0.4s ease"
          />
        {/each}
      {/each}

      <!-- Central hub -->
      <circle cx={cx} cy={cy} r="28" fill="var(--color-surface)" stroke="var(--color-accent)" stroke-width="2" />
      <text x={cx} y={cy - 5}  text-anchor="middle" fill="var(--color-accent)" font-family="var(--font-mono)" font-size="10" font-weight="700">KQ</text>
      <text x={cx} y={cy + 8}  text-anchor="middle" fill="var(--color-text-muted)" font-family="var(--font-mono)" font-size="8">OS v7</text>

      <!-- Cluster hubs -->
      {#each clusters as cluster}
        <circle cx={cluster.cx} cy={cluster.cy} r="22" fill="var(--color-surface)" stroke={cluster.color} stroke-width="1.5" opacity="0.85" />
        <text x={cluster.cx} y={cluster.cy + 4} text-anchor="middle" fill={cluster.color} font-family="var(--font-mono)" font-size="9" font-weight="700">
          {cluster.name}
        </text>
      {/each}

      <!-- Skill nodes -->
      {#each clusters as cluster}
        {#each cluster.skills as skill}
          <g
            class="skill-node"
            role="button"
            tabindex="0"
            aria-label="{skill.name}: {skill.blurb}"
            on:mouseenter={() => setHover(cluster.id, skill.id, true)}
            on:mouseleave={() => setHover(cluster.id, skill.id, false)}
            on:focus={() => setHover(cluster.id, skill.id, true)}
            on:blur={() => setHover(cluster.id, skill.id, false)}
          >
            <circle
              cx={skill.x} cy={skill.y} r="18"
              fill={skill.lit ? 'var(--color-surface)' : '#0a0e1a'}
              stroke={skill.lit ? levelColors[skill.level] : '#1e293b'}
              stroke-width={skill.hovered ? 2.5 : 1.5}
              style="transition: all 0.4s ease; filter: {skill.hovered ? `drop-shadow(0 0 8px ${levelColors[skill.level]})` : 'none'}"
            />
            <text
              x={skill.x} y={skill.y + 4}
              text-anchor="middle"
              fill={skill.lit ? 'var(--color-text)' : 'var(--color-text-muted)'}
              font-family="var(--font-mono)"
              font-size={skill.name.length > 5 ? '7' : '8'}
              font-weight="600"
              style="transition: fill 0.4s ease; pointer-events: none"
            >
              {skill.name}
            </text>

            {#if skill.hovered}
              <foreignObject x={skill.x - 85} y={skill.y + 24} width="170" height="60">
                <div xmlns="http://www.w3.org/1999/xhtml" class="tooltip">
                  <span class="tooltip-name">{skill.name}</span>
                  <span class="tooltip-level" style="color: {levelColors[skill.level]}">{skill.level}</span>
                  <span class="tooltip-blurb">{skill.blurb}</span>
                </div>
              </foreignObject>
            {/if}
          </g>
        {/each}
      {/each}
    </svg>

    <div class="legend" aria-label="Skill level legend">
      {#each Object.entries(levelColors) as [level, color]}
        <div class="legend-item">
          <span class="legend-dot" style="background: {color}; box-shadow: 0 0 6px {color}"></span>
          <span>{level}</span>
        </div>
      {/each}
    </div>
  </div>
</section>

<style>
  .skills-section {
    padding: 5rem 2rem;
    max-width: 1100px;
    margin: 0 auto;
  }

  .tree-wrap {
    position: relative;
  }

  .tree-svg {
    width: 100%;
    height: auto;
    overflow: visible;
  }

  .skill-node {
    cursor: pointer;
    outline: none;
  }

  :global(.tooltip) {
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: 6px;
    padding: 6px 8px;
    display: flex;
    flex-direction: column;
    gap: 2px;
    pointer-events: none;
    animation: fade-in 0.15s ease;
  }

  :global(.tooltip-name) {
    font-family: var(--font-mono);
    font-size: 11px;
    font-weight: 700;
    color: var(--color-text);
  }

  :global(.tooltip-level) {
    font-family: var(--font-mono);
    font-size: 9px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.1em;
  }

  :global(.tooltip-blurb) {
    font-size: 10px;
    color: var(--color-text-muted);
    line-height: 1.4;
  }

  .legend {
    display: flex;
    gap: 1.5rem;
    justify-content: center;
    margin-top: 1rem;
    flex-wrap: wrap;
  }

  .legend-item {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    font-family: var(--font-mono);
    font-size: 0.75rem;
    color: var(--color-text-muted);
    text-transform: capitalize;
  }

  .legend-dot {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    flex-shrink: 0;
  }
</style>
