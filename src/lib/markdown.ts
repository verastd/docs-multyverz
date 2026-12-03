import { defineHastPlugin } from 'satteri';

const LABELS: Record<string, string> = {
  note: 'Note',
  tip: 'Tip',
  important: 'Important',
  warning: 'Warning',
  caution: 'Caution',
};

const callouts = defineHastPlugin({
  name: 'mvz-callouts',
  element: {
    filter: ['blockquote'],
    visit(node, ctx) {
      const paragraph = node.children.find(
        (child): child is Extract<(typeof node.children)[number], { type: 'element' }> =>
          child.type === 'element' && child.tagName === 'p',
      );
      if (!paragraph) return;
      const text = paragraph.children.find(
        (child): child is Extract<(typeof paragraph.children)[number], { type: 'text' }> =>
          child.type === 'text' && child.value.trim() !== '',
      );
      if (!text) return;
      const match = /^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*/i.exec(text.value);
      const kindName = match?.[1];
      if (!match || !kindName) return;

      const kind = kindName.toLowerCase();
      const rest = text.value.slice(match[0].length).replace(/^\n/, '');
      ctx.setField(node, 'tagName', 'aside');
      ctx.setProperty(node, 'className', ['callout', `callout-${kind}`]);
      if (rest.trim() === '' && paragraph.children.length === 1) ctx.removeNode(paragraph);
      else ctx.setField(text, 'value', rest);
      ctx.prependChild(node, {
        type: 'element',
        tagName: 'p',
        properties: { className: ['callout-kicker'] },
        children: [{ type: 'text', value: LABELS[kind] ?? 'Note' }],
      });
    },
  },
});

const wrapTables = defineHastPlugin({
  name: 'mvz-wrap-tables',
  element: {
    filter: ['table'],
    visit(node, ctx) {
      ctx.wrapNode(node, {
        type: 'element',
        tagName: 'div',
        properties: { className: ['table-wrap'] },
        children: [],
      });
    },
  },
});

function stripFirstH1() {
  let stripped = false;
  return defineHastPlugin({
    name: 'mvz-strip-first-h1',
    element: {
      filter: ['h1'],
      visit(node, ctx) {
        if (stripped) return;
        stripped = true;
        ctx.removeNode(node);
      },
    },
  });
}

export function docsMarkdownPlugins() {
  return [callouts, stripFirstH1(), wrapTables];
}
