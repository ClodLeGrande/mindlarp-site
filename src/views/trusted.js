export function trustedStrip({ id = 'project-note' } = {}) {
  return `<section class="trusted-strip" aria-labelledby="${id}-title"><h2 id="${id}-title">An independent project in development</h2><p>MindLarp is being built by the ClodLeGrande team.</p></section>`;
}
