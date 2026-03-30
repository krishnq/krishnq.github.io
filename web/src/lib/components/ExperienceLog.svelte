<script lang="ts">
  interface ExpEntry {
    sha: string;
    role: string;
    company: string;
    period: string;
    type: 'commit' | 'merge';
    badge?: string;
    expanded: boolean;
    diff: string[];
  }

  let entries: ExpEntry[] = [
    {
      sha: 'a3f9d21',
      role: 'Software Development Engineer',
      company: 'Amazon',
      period: 'Dec 2021 – Present',
      type: 'commit',
      expanded: false,
      diff: [
        '+ Designed and shipped microservices on EKS serving millions of requests/day',
        '+ Reduced p99 latency by 40% via query optimization and caching strategies',
        '+ Led cross-team API integrations across 5 service owners',
        '+ Mentored junior engineers, conducted 50+ technical interviews',
        '+ Drove oncall culture improvements — MTTD reduced by 30%',
        '+ Technologies: Java, Kotlin, AWS (EKS, Lambda, DynamoDB, SQS, SNS, CDK)',
      ]
    },
    {
      sha: 'c82b1e0',
      role: 'Software Engineer',
      company: 'Microland',
      period: 'Jul 2018 – Dec 2021',
      type: 'commit',
      expanded: false,
      diff: [
        '+ Built and maintained cloud management portal for enterprise clients',
        '+ Developed REST APIs integrating OpenStack private cloud infrastructure',
        '+ Automated provisioning workflows — cut manual ops time by 60%',
        '+ Worked on Angular frontend for internal NOC dashboard',
        '+ Technologies: Node.js, Angular, Python, OpenStack, Jenkins, Docker',
      ]
    },
    {
      sha: '7d4f3aa',
      role: 'Software Engineer (Contract)',
      company: 'Mrittica Technologies',
      period: 'Jul 2019 – Oct 2020',
      type: 'merge',
      badge: 'MERGE CONFLICT RESOLVED',
      expanded: false,
      diff: [
        '+ Delivered e-commerce platform features under tight deadlines',
        '+ Integrated Firebase authentication and real-time database',
        '+ Resolved critical production bugs — zero downtime deployments',
        '+ Technologies: React, Firebase, Node.js, PostgreSQL',
      ]
    },
    {
      sha: '2e8c945',
      role: 'Software Engineering Intern',
      company: 'Axxonet System Technologies',
      period: 'May 2017 – Jul 2017',
      type: 'commit',
      expanded: false,
      diff: [
        '+ First real-world codebase — survived with git intact',
        '+ Built internal tooling for network monitoring dashboards',
        '+ Technologies: Python, JavaScript, Linux',
      ]
    },
  ];

  function toggle(i: number) {
    entries[i].expanded = !entries[i].expanded;
    entries = entries;
  }
</script>

<section id="experience" class="section">
  <p class="section-label">// git log --pretty=career</p>
  <h2 class="section-title">Experience</h2>

  <div class="log">
    {#each entries as entry, i}
      <div class="commit" class:expanded={entry.expanded}>
        <div class="commit-line">
          <!-- Vertical connector -->
          <div class="connector">
            <div class="dot" class:merge={entry.type === 'merge'}></div>
            {#if i < entries.length - 1}<div class="line"></div>{/if}
          </div>

          <!-- Commit header -->
          <button class="commit-header" on:click={() => toggle(i)} aria-expanded={entry.expanded}>
            <div class="commit-left">
              <span
                class="sha font-mono"
                title="You wouldn't understand this"
              >{entry.sha}</span>
              {#if entry.badge}
                <span class="badge-merge">{entry.badge}</span>
              {/if}
              <span class="commit-role">{entry.role}</span>
              <span class="commit-sep">@</span>
              <span class="commit-company">{entry.company}</span>
            </div>
            <div class="commit-right">
              <span class="commit-period font-mono">{entry.period}</span>
              <span class="expand-icon" aria-hidden="true">{entry.expanded ? '▾' : '▸'}</span>
            </div>
          </button>
        </div>

        {#if entry.expanded}
          <div class="diff-block font-mono" aria-label="Job details as diff">
            <div class="diff-header">
              <span class="diff-file">--- /dev/null</span>
              <span class="diff-file">+++ b/{entry.company.toLowerCase().replace(/\s+/g, '-')}/{entry.role.toLowerCase().replace(/\s+/g, '-')}.md</span>
            </div>
            {#each entry.diff as line}
              <div class="diff-line add">{line}</div>
            {/each}
          </div>
        {/if}
      </div>
    {/each}
  </div>
</section>

<style>
  .log {
    position: relative;
  }

  .commit {
    margin-bottom: 0;
  }

  .commit-line {
    display: flex;
    align-items: flex-start;
    gap: 1rem;
  }

  .connector {
    display: flex;
    flex-direction: column;
    align-items: center;
    flex-shrink: 0;
    padding-top: 0.85rem;
  }

  .dot {
    width: 12px;
    height: 12px;
    border-radius: 50%;
    background: var(--color-accent);
    border: 2px solid var(--color-bg);
    box-shadow: 0 0 6px var(--color-accent);
    flex-shrink: 0;
    z-index: 1;
  }

  .dot.merge {
    background: var(--color-accent-2);
    box-shadow: 0 0 6px var(--color-accent-2);
  }

  .line {
    width: 2px;
    flex: 1;
    min-height: 3rem;
    background: var(--color-border);
    margin-top: 4px;
  }

  .commit-header {
    flex: 1;
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    flex-wrap: wrap;
    gap: 0.5rem;
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius);
    padding: 0.875rem 1rem;
    cursor: pointer;
    text-align: left;
    transition: border-color var(--transition), background var(--transition);
    margin-bottom: 0.5rem;
  }

  .commit-header:hover {
    border-color: var(--color-accent);
    background: var(--color-surface-2);
  }

  .commit-left {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
  }

  .sha {
    font-size: 0.75rem;
    color: var(--color-accent);
    background: rgba(0, 212, 255, 0.08);
    padding: 0.1em 0.5em;
    border-radius: 3px;
    cursor: help;
  }

  .badge-merge {
    font-family: var(--font-mono);
    font-size: 0.65rem;
    font-weight: 700;
    color: var(--color-accent-2);
    background: rgba(245, 158, 11, 0.12);
    border: 1px solid rgba(245, 158, 11, 0.3);
    padding: 0.1em 0.5em;
    border-radius: 3px;
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }

  .commit-role {
    font-weight: 600;
    font-size: 0.9375rem;
    color: var(--color-text);
  }

  .commit-sep {
    color: var(--color-text-muted);
    font-size: 0.875rem;
  }

  .commit-company {
    font-weight: 600;
    font-size: 0.9375rem;
    color: var(--color-accent);
  }

  .commit-right {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    flex-shrink: 0;
  }

  .commit-period {
    font-size: 0.75rem;
    color: var(--color-text-muted);
  }

  .expand-icon {
    color: var(--color-text-muted);
    font-size: 0.85rem;
    transition: transform var(--transition);
  }

  .diff-block {
    margin-left: calc(12px + 1rem);
    margin-bottom: 0.75rem;
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-top: none;
    border-radius: 0 0 var(--radius) var(--radius);
    overflow: hidden;
    animation: fade-in 0.2s ease;
  }

  .diff-header {
    display: flex;
    flex-direction: column;
    gap: 0.1rem;
    padding: 0.5rem 1rem;
    background: var(--color-surface-2);
    border-bottom: 1px solid var(--color-border);
  }

  .diff-file {
    font-size: 0.72rem;
    color: var(--color-text-muted);
  }

  .diff-line {
    padding: 0.2rem 1rem;
    font-size: 0.825rem;
    line-height: 1.7;
  }

  .diff-line.add {
    color: var(--color-success);
    background: rgba(16, 185, 129, 0.05);
  }

  @media (max-width: 600px) {
    .commit-right {
      flex-direction: column;
      align-items: flex-end;
      gap: 0.25rem;
    }

    .commit-header {
      flex-direction: column;
    }
  }
</style>
