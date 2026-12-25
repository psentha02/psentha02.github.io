// Builds the static site into the repo root, which is what GitHub Pages serves.
// `--watch` rebuilds on change and serves http://localhost:8080.
import { createHash } from 'node:crypto';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import * as esbuild from 'esbuild';
import { pageHtml } from './template.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(ROOT, 'site/src');
const CACHE = join(ROOT, 'node_modules/.cache/site');
const PORT = 8080;
const require = createRequire(import.meta.url);

const shared = { bundle: true, jsx: 'automatic', logLevel: 'warning', define: { 'process.env.NODE_ENV': '"production"' } };
const client = {
  ...shared,
  entryPoints: { app: join(SRC, 'main.jsx') },
  outdir: join(ROOT, 'assets'),
  minify: true,
  target: 'es2022',
  legalComments: 'none',
};
const styles = { entryPoints: { app: join(SRC, 'styles.css') }, outdir: join(ROOT, 'assets'), minify: true, logLevel: 'warning' };
const server = { ...shared, entryPoints: [join(SRC, 'prerender.jsx')], outfile: join(CACHE, 'prerender.cjs'), platform: 'node', format: 'cjs' };

async function writePage(file, html) {
  const target = join(ROOT, file);
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, html);
}

async function writePages() {
  const assets = await Promise.all(['app.js', 'app.css'].map((f) => readFile(join(ROOT, 'assets', f))));
  const version = createHash('sha256').update(Buffer.concat(assets)).digest('hex').slice(0, 10);
  delete require.cache[server.outfile]; // watch mode: load the fresh bundle
  const { SITE_PATHS, pageMeta, profile, render } = require(server.outfile);

  const page = (path, extra) => pageHtml({ path, body: render(path), meta: pageMeta(path), profile, version, ...extra });
  await rm(join(ROOT, 'projects'), { recursive: true, force: true }); // drops pages of renamed projects
  await Promise.all([
    ...SITE_PATHS.map((path) => writePage(join(path, 'index.html'), page(path))),
    writePage('404.html', page('/404/', { index: false })),
    writePage('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${SITE_PATHS.map((p) => `<url><loc>${profile.siteUrl}${p}</loc></url>`).join('\n')}\n</urlset>\n`),
    writePage('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${profile.siteUrl}/sitemap.xml\n`),
  ]);
  console.log(`Built ${SITE_PATHS.length + 1} pages (${version})`);
}

await Promise.all([client, styles, server].map((o) => esbuild.build(o)));
if (process.argv.includes('--watch')) {
  const pages = { name: 'pages', setup: (b) => b.onEnd((r) => (r.errors.length ? undefined : writePages())) };
  await Promise.all([client, styles].map(async (o) => (await esbuild.context(o)).watch()));
  await (await esbuild.context({ ...server, plugins: [pages] })).watch();
  const { port } = await (await esbuild.context({})).serve({ servedir: ROOT, port: PORT, host: '127.0.0.1' });
  console.log(`http://localhost:${port}`);
} else {
  await writePages();
}
