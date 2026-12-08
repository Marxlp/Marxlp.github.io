// The HTML contains the last verified counts for offline viewing.
async function refreshCitations() {
  const entries = new Map();
  for (const element of document.querySelectorAll('span[data-arxiv]')) {
    entries.set('10.48550/arxiv.' + element.dataset.arxiv, element);
  }
  if (!entries.size) return;

  const query = new URLSearchParams({
    filter: 'doi:' + [...entries.keys()].join('|'),
    select: 'doi,id,cited_by_count'
  });
  const response = await fetch('https://api.openalex.org/works?' + query);
  if (!response.ok) return;

  const { results } = await response.json();
  for (const { doi, id, cited_by_count: count } of results) {
    const element = entries.get(doi?.toLowerCase().replace('https://doi.org/', ''));
    if (!element || !Number.isSafeInteger(count) || count < 0) continue;
    if (count === 0) {
      element.replaceChildren();
    } else if (/^https:\/\/openalex\.org\/W\d+$/.test(id)) {
      const link = document.createElement('a');
      link.href = id;
      link.title = 'OpenAlex';
      link.textContent = document.documentElement.lang.startsWith('zh')
        ? `引用 ${count} 次` : `Cited by ${count}`;
      element.replaceChildren(' · ', link);
    }
  }
}

refreshCitations().catch(() => { /* Keep the verified counts if OpenAlex is unavailable. */ });
