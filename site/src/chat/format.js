import { SITE_PATHS } from '../../../shared/routes.js';
import { profile } from '../../../content/profile.js';

const EXTERNAL = [
  `https://${profile.contact.github}`,
  `https://${profile.contact.linkedin}`,
  ...profile.projects.map((p) => p.url).filter(Boolean),
];

/** The model writes the links, so only known destinations become clickable. */
export function safeHref(href) {
  if (href === `mailto:${profile.contact.email}`) return href;
  if (href.startsWith('/')) {
    const path = href.endsWith('/') ? href : `${href}/`;
    return SITE_PATHS.includes(path) ? path : null;
  }
  if (!URL.canParse(href)) return null;
  const { href: url } = new URL(href); // resolves '..' before the prefix check
  return EXTERNAL.some((base) => url === base || url.startsWith(`${base}/`)) ? url : null;
}

const INLINE = /\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g;

/** 'a **b** [c](/work/)' → [{text}, {bold}, {text}, {link, href}] */
export function parseInline(text) {
  const parts = [];
  let last = 0;
  for (const m of text.matchAll(INLINE)) {
    if (m.index > last) parts.push({ type: 'text', text: text.slice(last, m.index) });
    if (m[1]) {
      parts.push({ type: 'bold', children: parseInline(m[1]) });
    } else {
      const href = safeHref(m[3]);
      parts.push(href ? { type: 'link', text: m[2], href } : { type: 'text', text: m[2] });
    }
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push({ type: 'text', text: text.slice(last) });
  return parts;
}

/** Groups lines into paragraphs and bullet lists. */
export function parseBlocks(text) {
  return text.split('\n').reduce((blocks, raw) => {
    const line = raw.trim();
    const prev = blocks.at(-1);
    if (!line) return prev?.open ? [...blocks.slice(0, -1), { ...prev, open: false }] : blocks;
    const bullet = line.match(/^[-•*]\s+(.*)/);
    const type = bullet ? 'list' : 'para';
    const item = bullet ? bullet[1] : line;
    // A blank line between bullets does not split a list; it does split paragraphs.
    if (prev?.type === type && (prev.open || type === 'list')) {
      return [...blocks.slice(0, -1), { ...prev, open: true, items: [...prev.items, item] }];
    }
    return [...blocks, { type, items: [item], open: true }];
  }, []).map(({ type, items }) => ({ type, items }));
}

/** Splits the trailing 'Next: a? | b?' line from the reply, hiding it while it streams in. */
export function splitFollowUps(content) {
  const m = content.match(/(?:^|\n)\s*\**Next:\**[ \t]*([^\n]*)\s*$/);
  if (m) {
    const followUps = m[1].split('|').map((q) => q.trim()).filter((q) => q.endsWith('?') && q.length <= 120);
    return { body: content.slice(0, m.index).trimEnd(), followUps: followUps.slice(0, 2) };
  }
  return { body: content.replace(/\n\s*\**N(?:e(?:x(?:t)?)?)?$/, '').trimEnd(), followUps: [] };
}
