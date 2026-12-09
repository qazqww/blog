import MarkdownIt from 'markdown-it';

const markdown = new MarkdownIt({ html: false });
const defaultImage = markdown.renderer.rules.image;

markdown.renderer.rules.image = (tokens, idx, options, env, self) => {
  const token = tokens[idx];
  token?.attrSet('fetchpriority', 'high');
  token?.attrSet('referrerpolicy', 'no-referrer');
  return defaultImage!(tokens, idx, options, env, self);
};

export function renderMarkdown(source: string): string {
  return markdown.render(source, { imageCount: 0 });
}

export function createSummary(source: string, maxLength = 160): string {
  const texts: string[] = [];
  let inHeading = false;

  for (const token of markdown.parse(source, {})) {
    if (token.type === 'heading_open') {
      inHeading = true;
    } else if (token.type === 'heading_close') {
      inHeading = false;
    } else if (token.type === 'inline' && !inHeading) {
      const text = (token.children ?? [])
        .filter((child) => child.type === 'text' || child.type === 'code_inline')
        .map((child) => child.content)
        .join('');
      texts.push(text);
    }
  }

  const summary = texts.join(' ').replace(/\s+/g, ' ').trim();
  const chars = [...summary];
  if (chars.length <= maxLength) {
    return summary;
  }
  return chars.slice(0, maxLength).join('').trimEnd() + '…';
}
