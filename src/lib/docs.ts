import { getCollection, getEntry, type CollectionEntry } from 'astro:content';
import { SECTIONS } from './sections';

export type DocLink = {
  href: string;
  title: string;
  sectionLabel: string;
};

export type DocPage = DocLink & {
  rawId: string;
  id: string;
  description: string;
  section: string;
  order: number;
  badge?: string;
  draft: boolean;
  readingMinutes: number;
  searchHeadings: string[];
  text: string;
  fileLabel: string;
};

export type DocGroup = {
  id: string;
  label: string;
  kicker: string;
  blurb: string;
  pages: DocPage[];
};

function humanize(value: string): string {
  const last = value.split('/').pop() ?? value;
  const words = last.replace(/[-_]+/g, ' ').trim();
  return words.replace(/\b\p{L}/gu, (letter) => letter.toLocaleUpperCase());
}

function withoutFences(body: string): string {
  return body.replace(/```[\s\S]*?```/g, '');
}

function headingFromBody(body: string): string | undefined {
  const match = /^#\s+(.+)$/m.exec(withoutFences(body));
  return match?.[1]?.replace(/[*_`]/g, '').trim();
}

function stripInline(value: string): string {
  return value
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[`*_]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function descriptionFromBody(body: string): string {
  const lines = withoutFences(body).split('\n');
  const parts: string[] = [];
  let started = false;
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) {
      if (started) break;
      continue;
    }
    if (
      trimmed.startsWith('#') ||
      trimmed.startsWith('import ') ||
      trimmed.startsWith('export ') ||
      trimmed.startsWith('<') ||
      trimmed.startsWith('>') ||
      trimmed.startsWith('|') ||
      trimmed.startsWith('---')
    ) {
      continue;
    }
    started = true;
    parts.push(trimmed);
  }
  return stripInline(parts.join(' ')).slice(0, 180);
}

function searchText(body: string): string {
  return body
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/\[!(?:NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]/gi, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_`|-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function searchHeadings(body: string): string[] {
  const headings: string[] = [];
  for (const line of withoutFences(body).split('\n')) {
    const match = /^#{2,3}\s+(.+)$/.exec(line.trim());
    if (match?.[1]) headings.push(match[1].replace(/[*_`]/g, '').trim());
  }
  return headings;
}

function fileLabel(filePath: string | undefined, id: string): string {
  if (filePath) {
    const normalized = filePath.replaceAll('\\', '/');
    const at = normalized.lastIndexOf('/docs/');
    if (at >= 0) return normalized.slice(at + 1);
  }
  return `docs/${id}.md`;
}

function sectionRank(section: string): number {
  const index = Object.keys(SECTIONS).indexOf(section);
  return index >= 0 ? index : 50;
}

function toPage(entry: CollectionEntry<'docs'>): DocPage {
  const id = entry.id.replaceAll('\\', '/');
  const body = entry.body ?? '';
  const parts = id.split('/');
  const section = entry.data.section?.trim() || (parts.length > 1 ? parts[0] : 'notes') || 'notes';
  const title = entry.data.title?.trim() || headingFromBody(body) || humanize(id);
  const description = entry.data.description?.trim() || descriptionFromBody(body) || 'Documentation page.';
  const text = searchText(body);
  const words = text.split(/\s+/).filter(Boolean).length;

  return {
    rawId: entry.id,
    id,
    href: `/docs/${id}`,
    title,
    description,
    section,
    sectionLabel: SECTIONS[section]?.label ?? humanize(section),
    order: entry.data.order ?? 100,
    badge: entry.data.badge,
    draft: entry.data.draft === true,
    readingMinutes: Math.max(1, Math.round(words / 220)),
    searchHeadings: searchHeadings(body),
    text,
    fileLabel: fileLabel(entry.filePath, id),
  };
}

export async function loadDocs(): Promise<DocPage[]> {
  const entries = await getCollection('docs');
  const pages = entries
    .map(toPage)
    .filter((page) => !(import.meta.env.PROD && page.draft));

  pages.sort((a, b) => {
    const rank = sectionRank(a.section) - sectionRank(b.section);
    if (rank !== 0) return rank;
    const section = a.section.localeCompare(b.section);
    if (section !== 0) return section;
    if (a.order !== b.order) return a.order - b.order;
    return a.title.localeCompare(b.title);
  });

  return pages;
}

export async function getDoc(id: string) {
  const pages = await loadDocs();
  const index = pages.findIndex((page) => page.id === id);
  if (index < 0) return undefined;
  const page = pages[index];
  if (!page) return undefined;
  const entry = await getEntry('docs', page.rawId);
  if (!entry) return undefined;
  return {
    entry,
    page,
    prev: pages[index - 1] ?? null,
    next: pages[index + 1] ?? null,
  };
}

export function groupDocs(pages: DocPage[]): DocGroup[] {
  const map = new Map<string, DocPage[]>();
  for (const page of pages) {
    const list = map.get(page.section) ?? [];
    list.push(page);
    map.set(page.section, list);
  }

  const known = Object.keys(SECTIONS).length;
  let unknowns = 0;
  const groups: DocGroup[] = [];
  for (const [id, list] of map) {
    const meta = SECTIONS[id];
    if (!meta) unknowns += 1;
    groups.push({
      id,
      label: meta?.label ?? humanize(id),
      kicker: meta?.kicker ?? String(known + unknowns).padStart(2, '0'),
      blurb: meta?.blurb ?? 'Pages added from Markdown in this folder.',
      pages: list,
    });
  }
  return groups;
}

export function samePath(pathname: string, href: string): boolean {
  const normalize = (value: string) => {
    const path = value.split('?')[0]?.split('#')[0] ?? value;
    if (path.length > 1 && path.endsWith('/')) return path.slice(0, -1);
    return path || '/';
  };
  return normalize(pathname) === normalize(href);
}
