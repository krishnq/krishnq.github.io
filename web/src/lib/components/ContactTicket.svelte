<script lang="ts">
  type Priority = 'P0' | 'P1' | 'P2' | 'P3';

  let issueType = 'Job Offer';
  let priority: Priority = 'P2';
  let subject = '';
  let description = '';

  let submitting = false;
  let ticketId = '';
  let submitted = false;

  const issueTypes = ['Job Offer', 'Collaboration', 'Just saying hi', 'Other'];
  const priorities: { value: Priority; label: string; desc: string; color: string }[] = [
    { value: 'P0', label: 'P0', desc: 'CRITICAL', color: '#ef4444' },
    { value: 'P1', label: 'P1', desc: 'HIGH',     color: '#f59e0b' },
    { value: 'P2', label: 'P2', desc: 'MEDIUM',   color: '#00d4ff' },
    { value: 'P3', label: 'P3', desc: 'LOW',      color: '#64748b' },
  ];

  async function submit(e: Event) {
    e.preventDefault();
    if (!subject.trim()) return;
    submitting = true;
    await new Promise(r => setTimeout(r, 1800));
    submitting = false;
    ticketId = 'KQ-' + String(Math.floor(1000 + Math.random() * 9000));
    submitted = true;
  }

  function reset() {
    submitted = false;
    subject = '';
    description = '';
    priority = 'P2';
    issueType = 'Job Offer';
    ticketId = '';
  }

  $: p0Active = priority === 'P0';
</script>

<section id="contact" class="section">
  <p class="section-label">// new_ticket.jira</p>
  <h2 class="section-title">Contact</h2>

  <div class="ticket-card" class:p0={p0Active}>
    <div class="ticket-header">
      <span class="ticket-project font-mono">KQ</span>
      <span class="ticket-divider">/</span>
      <span class="ticket-title">New Issue</span>
      <span class="ticket-status font-mono">OPEN</span>
    </div>

    {#if submitted}
      <div class="ticket-success">
        <div class="success-icon">✓</div>
        <div class="success-title font-mono">Ticket {ticketId} created</div>
        <p class="success-desc">
          Routing to on-call engineer...<br />
          (That's me. I'll get back to you at <a href="mailto:saikrishna@kodali.co">saikrishna@kodali.co</a>.)
        </p>
        <button class="btn-secondary" on:click={reset}>Create another</button>
      </div>
    {:else}
      <form class="ticket-form" on:submit={submit}>
        <div class="form-row">
          <div class="form-field">
            <label class="form-label" for="issue-type">Issue Type</label>
            <select id="issue-type" class="form-select font-mono" bind:value={issueType}>
              {#each issueTypes as t}
                <option value={t}>{t}</option>
              {/each}
            </select>
          </div>

          <div class="form-field">
            <label class="form-label">Priority</label>
            <div class="priority-row" role="radiogroup" aria-label="Priority">
              {#each priorities as p}
                <button
                  type="button"
                  class="priority-btn font-mono"
                  class:active={priority === p.value}
                  style="--p-color: {p.color}"
                  on:click={() => priority = p.value}
                  aria-pressed={priority === p.value}
                  title="{p.label} — {p.desc}"
                >
                  {p.label}
                </button>
              {/each}
            </div>
          </div>
        </div>

        <div class="form-field">
          <label class="form-label" for="subject">
            Subject <span class="required">*</span>
          </label>
          <input
            id="subject"
            type="text"
            class="form-input"
            placeholder="Brief description of your message"
            bind:value={subject}
            required
            maxlength="120"
          />
        </div>

        <div class="form-field">
          <label class="form-label" for="desc">Description</label>
          <textarea
            id="desc"
            class="form-textarea"
            placeholder="Add context, links, or whatever's on your mind..."
            bind:value={description}
            rows="5"
          ></textarea>
        </div>

        <div class="ticket-footer">
          <span class="reporter font-mono">Reporter: anonymous</span>
          <button
            type="submit"
            class="submit-btn"
            disabled={submitting || !subject.trim()}
          >
            {#if submitting}
              <span class="spinner" aria-hidden="true"></span>
              Routing to on-call...
            {:else}
              Submit Ticket
            {/if}
          </button>
        </div>
      </form>
    {/if}
  </div>

  <p class="direct-contact text-muted">
    Prefer direct? <a href="mailto:saikrishna@kodali.co">saikrishna@kodali.co</a>
  </p>
</section>

<style>
  .ticket-card {
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius);
    overflow: hidden;
    max-width: 680px;
    transition: border-color 0.2s;
  }

  .ticket-card.p0 {
    animation: p0-pulse 1.2s ease-in-out infinite;
  }

  .ticket-header {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.75rem 1.25rem;
    background: var(--color-surface-2);
    border-bottom: 1px solid var(--color-border);
  }

  .ticket-project {
    font-size: 0.8rem;
    font-weight: 700;
    color: var(--color-accent);
    background: rgba(0, 212, 255, 0.12);
    padding: 0.1em 0.5em;
    border-radius: 3px;
  }

  .ticket-divider { color: var(--color-border); font-size: 1rem; }

  .ticket-title {
    font-size: 0.875rem;
    color: var(--color-text);
    flex: 1;
  }

  .ticket-status {
    font-size: 0.65rem;
    font-weight: 700;
    color: var(--color-success);
    background: rgba(16, 185, 129, 0.12);
    border: 1px solid rgba(16, 185, 129, 0.3);
    padding: 0.15em 0.5em;
    border-radius: 3px;
    letter-spacing: 0.08em;
  }

  .ticket-form {
    padding: 1.5rem 1.25rem;
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
  }

  .form-row {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 1.25rem;
  }

  .form-field {
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
  }

  .form-label {
    font-size: 0.75rem;
    font-weight: 600;
    color: var(--color-text-muted);
    text-transform: uppercase;
    letter-spacing: 0.08em;
  }

  .required { color: var(--color-error); }

  .form-select,
  .form-input,
  .form-textarea {
    background: var(--color-bg);
    border: 1px solid var(--color-border);
    border-radius: var(--radius);
    color: var(--color-text);
    font-size: 0.875rem;
    padding: 0.5rem 0.75rem;
    transition: border-color var(--transition);
    outline: none;
    font-family: inherit;
  }

  .form-select:focus,
  .form-input:focus,
  .form-textarea:focus {
    border-color: var(--color-accent);
  }

  .form-textarea {
    resize: vertical;
    min-height: 100px;
  }

  .priority-row {
    display: flex;
    gap: 0.4rem;
  }

  .priority-btn {
    flex: 1;
    background: var(--color-bg);
    border: 1px solid var(--color-border);
    color: var(--color-text-muted);
    font-size: 0.75rem;
    font-weight: 700;
    padding: 0.4rem 0;
    border-radius: var(--radius);
    cursor: pointer;
    transition: all 0.15s;
  }

  .priority-btn.active {
    border-color: var(--p-color);
    color: var(--p-color);
    background: color-mix(in srgb, var(--p-color) 12%, transparent);
  }

  .priority-btn:hover:not(.active) {
    border-color: var(--p-color);
    color: var(--p-color);
  }

  .ticket-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-top: 0.5rem;
    border-top: 1px solid var(--color-border);
  }

  .reporter {
    font-size: 0.72rem;
    color: var(--color-text-muted);
  }

  .submit-btn {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    background: var(--color-accent);
    color: var(--color-bg);
    font-weight: 700;
    font-size: 0.875rem;
    padding: 0.5rem 1.25rem;
    border: none;
    border-radius: var(--radius);
    cursor: pointer;
    transition: background var(--transition), opacity var(--transition);
  }

  .submit-btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .submit-btn:not(:disabled):hover {
    background: var(--color-accent-hover);
  }

  .spinner {
    width: 14px;
    height: 14px;
    border: 2px solid rgba(10, 14, 26, 0.3);
    border-top-color: var(--color-bg);
    border-radius: 50%;
    animation: spin 0.7s linear infinite;
    flex-shrink: 0;
  }

  /* Success state */
  .ticket-success {
    padding: 3rem 1.5rem;
    text-align: center;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.75rem;
    animation: fade-in 0.3s ease;
  }

  .success-icon {
    width: 48px;
    height: 48px;
    border-radius: 50%;
    background: rgba(16, 185, 129, 0.15);
    border: 2px solid var(--color-success);
    color: var(--color-success);
    font-size: 1.5rem;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .success-title {
    font-size: 1rem;
    font-weight: 700;
    color: var(--color-accent);
  }

  .success-desc {
    color: var(--color-text-muted);
    font-size: 0.875rem;
    line-height: 1.6;
  }

  .btn-secondary {
    margin-top: 0.5rem;
    background: transparent;
    border: 1px solid var(--color-border);
    color: var(--color-text-muted);
    font-size: 0.825rem;
    padding: 0.4rem 1rem;
    border-radius: var(--radius);
    cursor: pointer;
    transition: border-color var(--transition), color var(--transition);
  }

  .btn-secondary:hover {
    border-color: var(--color-accent);
    color: var(--color-accent);
  }

  .direct-contact {
    margin-top: 1rem;
    font-size: 0.875rem;
  }

  @media (max-width: 560px) {
    .form-row { grid-template-columns: 1fr; }
  }
</style>
