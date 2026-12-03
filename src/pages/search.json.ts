import type { APIRoute } from 'astro';
import { loadDocs } from '../lib/docs';

export const GET: APIRoute = async () => {
  const pages = await loadDocs();
  const body = pages.map((page) => ({
    href: page.href,
    title: page.title,
    description: page.description,
    section: page.sectionLabel,
    headings: page.searchHeadings,
    text: page.text.slice(0, 5000),
  }));

  return new Response(JSON.stringify(body), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
