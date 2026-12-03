type SearchHit = {
  href: string;
  title: string;
  description: string;
  section: string;
  headings: string[];
  text: string;
};

const mobileNav = window.matchMedia('(max-width: 860px)');

function initNav() {
  const sidebar = document.querySelector<HTMLElement>('[data-sidebar]');
  const scrim = document.querySelector<HTMLButtonElement>('[data-nav-scrim]');
  const opener = document.querySelector<HTMLButtonElement>('[data-nav-open]');
  if (!sidebar || !scrim || !opener) return;

  const sync = () => {
    const open = sidebar.classList.contains('is-open');
    const drawer = mobileNav.matches;
    sidebar.inert = drawer && !open;
    if (!drawer) sidebar.removeAttribute('aria-hidden');
    else sidebar.setAttribute('aria-hidden', open ? 'false' : 'true');
  };

  const close = (restore = true) => {
    sidebar.classList.remove('is-open');
    scrim.hidden = true;
    opener.setAttribute('aria-expanded', 'false');
    document.documentElement.classList.remove('nav-open');
    sync();
    if (restore) opener.focus({ preventScroll: true });
  };

  const open = () => {
    sidebar.classList.add('is-open');
    scrim.hidden = false;
    opener.setAttribute('aria-expanded', 'true');
    document.documentElement.classList.add('nav-open');
    sync();
    sidebar.querySelector<HTMLElement>('a')?.focus({ preventScroll: true });
  };

  opener.addEventListener('click', () => {
    if (sidebar.classList.contains('is-open')) close();
    else open();
  });
  scrim.addEventListener('click', () => close());
  sidebar.addEventListener('click', (event) => {
    if ((event.target as HTMLElement | null)?.closest('a')) close(false);
  });
  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && sidebar.classList.contains('is-open')) close();
  });
  mobileNav.addEventListener('change', () => {
    if (!mobileNav.matches) close(false);
    sync();
  });
  sync();
}

function initProgress() {
  const bar = document.querySelector<HTMLElement>('[data-progress]');
  const article = document.querySelector<HTMLElement>('[data-article]');
  if (!bar || !article) return;

  const update = () => {
    const total = article.offsetHeight - window.innerHeight;
    const scrolled = Math.min(Math.max(-article.getBoundingClientRect().top, 0), Math.max(total, 0));
    const amount = total > 0 ? scrolled / total : 0;
    bar.style.transform = `scaleX(${amount})`;
  };

  update();
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
}

function initToc() {
  const links = [...document.querySelectorAll<HTMLAnchorElement>('[data-toc] a')];
  if (links.length === 0) return;
  const heads = links
    .map((link) => document.getElementById(decodeURIComponent(link.hash.slice(1))))
    .filter((head): head is HTMLElement => Boolean(head));

  const update = () => {
    let current = heads[0];
    for (const head of heads) {
      if (head.getBoundingClientRect().top <= 128) current = head;
    }
    const id = current?.id;
    for (const link of links) {
      link.classList.toggle('is-active', Boolean(id) && decodeURIComponent(link.hash.slice(1)) === id);
    }
  };

  update();
  window.addEventListener('scroll', update, { passive: true });
}

function initAnchors() {
  document.querySelectorAll<HTMLElement>('.prose h2, .prose h3, .prose h4').forEach((heading) => {
    if (!heading.id || heading.querySelector('.anchor')) return;
    const link = document.createElement('a');
    link.className = 'anchor';
    link.href = `#${heading.id}`;
    link.setAttribute('aria-label', 'Link to this section');
    link.textContent = '#';
    heading.append(link);
  });
}

function initCopy() {
  document.querySelectorAll<HTMLElement>('pre').forEach((pre) => {
    if (pre.hasAttribute('data-no-copy') || pre.querySelector('.copy')) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'copy';
    button.textContent = 'Copy';
    pre.append(button);
    button.addEventListener('click', async () => {
      const text = pre.querySelector('code')?.innerText ?? '';
      try {
        await navigator.clipboard.writeText(text);
        button.textContent = 'Copied';
      } catch {
        button.textContent = 'Failed';
      }
      window.setTimeout(() => {
        button.textContent = 'Copy';
      }, 1400);
    });
  });
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function fillText(node: HTMLElement, text: string, terms: string[]) {
  node.replaceChildren();
  const needles = [...new Set(terms.map((term) => term.trim()).filter(Boolean))];
  if (needles.length === 0) {
    node.textContent = text;
    return;
  }
  const lookup = new Set(needles.map((term) => term.toLowerCase()));
  const parts = text.split(new RegExp(`(${needles.map(escapeRegExp).join('|')})`, 'ig'));
  for (const part of parts) {
    if (lookup.has(part.toLowerCase())) {
      const mark = document.createElement('mark');
      mark.textContent = part;
      node.append(mark);
    } else if (part) {
      node.append(part);
    }
  }
}

function snippet(hit: SearchHit, terms: string[]): string {
  const haystack = `${hit.description} ${hit.text}`;
  const lower = haystack.toLowerCase();
  let at = -1;
  for (const term of terms) {
    const found = lower.indexOf(term.toLowerCase());
    if (found >= 0 && (at < 0 || found < at)) at = found;
  }
  if (at < 0) return hit.description;
  let start = Math.max(0, at - 42);
  if (start > 0) {
    const space = haystack.lastIndexOf(' ', start + 16);
    if (space >= start - 20) start = space + 1;
  }
  const cut = haystack.slice(start, start + 150).trim();
  return `${start > 0 ? '…' : ''}${cut}${start + 150 < haystack.length ? '…' : ''}`;
}

function score(hit: SearchHit, terms: string[]): number {
  const title = hit.title.toLowerCase();
  const description = hit.description.toLowerCase();
  const headings = hit.headings.join(' ').toLowerCase();
  const body = hit.text.toLowerCase();
  let total = 0;
  for (const term of terms) {
    const inTitle = title.includes(term);
    const inHead = headings.includes(term);
    const inDescription = description.includes(term);
    const inBody = body.includes(term);
    if (!inTitle && !inHead && !inDescription && !inBody) return 0;
    if (title.startsWith(term)) total += 120;
    else if (inTitle) total += 80;
    if (inHead) total += 40;
    if (inDescription) total += 30;
    if (inBody) total += 10;
  }
  return total;
}

function initSearch() {
  const dialog = document.querySelector<HTMLDialogElement>('[data-search]');
  const input = document.querySelector<HTMLInputElement>('[data-search-input]');
  const results = document.querySelector<HTMLElement>('[data-search-results]');
  const status = document.querySelector<HTMLElement>('[data-search-status]');
  const openers = [...document.querySelectorAll<HTMLElement>('[data-search-open]')];
  if (!dialog || !input || !results || !status || openers.length === 0) return;

  let index: SearchHit[] | null = null;
  let pending: Promise<SearchHit[]> | null = null;
  let active = 0;

  const load = () => {
    if (index) return Promise.resolve(index);
    pending ??= fetch('/search.json')
      .then((response) => {
        if (!response.ok) throw new Error('Search index failed');
        return response.json() as Promise<SearchHit[]>;
      })
      .then((data) => {
        index = data;
        return data;
      });
    return pending;
  };

  const hits = () => [...results.querySelectorAll<HTMLAnchorElement>('.search-hit')];

  const setActive = (next: number) => {
    const rows = hits();
    if (rows.length === 0) return;
    active = (next + rows.length) % rows.length;
    rows.forEach((row, rowIndex) => {
      row.classList.toggle('is-active', rowIndex === active);
      if (rowIndex === active) row.setAttribute('aria-selected', 'true');
      else row.removeAttribute('aria-selected');
    });
    rows[active]?.scrollIntoView({ block: 'nearest' });
  };

  const render = (items: SearchHit[], query: string, emptyLabel: string) => {
    results.replaceChildren();
    if (items.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'search-empty';
      empty.textContent = emptyLabel;
      results.append(empty);
      status.textContent = emptyLabel;
      return;
    }

    const terms = query.trim().split(/\s+/).filter(Boolean);
    for (const hit of items) {
      const link = document.createElement('a');
      link.className = 'search-hit';
      link.href = hit.href;
      const section = document.createElement('small');
      section.textContent = hit.section;
      const title = document.createElement('strong');
      fillText(title, hit.title, terms);
      const blurb = document.createElement('span');
      fillText(blurb, snippet(hit, terms), terms);
      link.append(section, title, blurb);
      results.append(link);
    }
    status.textContent = `${items.length} ${items.length === 1 ? 'page' : 'pages'}`;
    setActive(0);
  };

  const show = async (query: string) => {
    try {
      const data = await load();
      const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
      if (terms.length === 0) {
        render(data.slice(0, 6), '', '');
        status.textContent = 'Suggested pages';
        return;
      }
      const ranked = data
        .map((hit) => ({ hit, score: score(hit, terms) }))
        .filter((item) => item.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, 8)
        .map((item) => item.hit);
      render(ranked, query, 'No pages match that.');
    } catch {
      results.replaceChildren();
      const empty = document.createElement('p');
      empty.className = 'search-empty';
      empty.textContent = 'Search index failed to load.';
      results.append(empty);
      status.textContent = 'Search index failed to load.';
    }
  };

  const openSearch = () => {
    if (dialog.open) return;
    dialog.showModal();
    input.value = '';
    void show('');
    input.focus();
  };

  for (const opener of openers) opener.addEventListener('click', openSearch);

  input.addEventListener('input', () => {
    void show(input.value);
  });

  input.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    dialog.close();
  });

  dialog.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActive(active + 1);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActive(active - 1);
    } else if (event.key === 'Enter') {
      const row = hits()[active];
      if (!row) return;
      event.preventDefault();
      row.click();
    }
  });

  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });

  window.addEventListener('keydown', (event) => {
    const target = event.target as HTMLElement | null;
    const typing = target?.closest('input, textarea, [contenteditable="true"]');
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      if (dialog.open) dialog.close();
      else openSearch();
    } else if (event.key === '/' && !typing && !dialog.open) {
      event.preventDefault();
      openSearch();
    }
  });

  const idle = window.requestIdleCallback ?? ((fn: () => void) => window.setTimeout(fn, 500));
  idle(() => {
    void load();
  });
}

function initKeys() {
  const apple = /Mac|iPhone|iPad/.test(navigator.platform);
  if (!apple) return;
  document.querySelectorAll('[data-kbd]').forEach((node) => {
    node.textContent = '⌘K';
  });
}

initKeys();
initNav();
initProgress();
initToc();
initAnchors();
initCopy();
initSearch();
