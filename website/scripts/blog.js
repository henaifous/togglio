// The blog: turns posts/*.md into pages under blog/ (generated, not committed), fills in the homepage's list, and
// writes sitemap.xml.
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { marked } from 'marked';

const APP = 'https://apps.apple.com/app/id6746730743';
const esc = text => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const day = date => new Date(`${date}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

function readPosts() {
  return readdirSync('posts').filter(name => name.endsWith('.md')).map(name => {
    const [, head, body] = readFileSync(`posts/${name}`, 'utf8').match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
    const post = Object.fromEntries(head.split('\n').map(line => { const i = line.indexOf(':'); return [line.slice(0, i), line.slice(i + 1).trim().replace(/^"(.*)"$/, '$1')]; }));
    for (const key of ['title', 'description', 'date', 'cover', 'alt', 'color']) if (!post[key]) throw new Error(`posts/${name}: "${key}" is missing`);
    return { ...post, slug: name.slice(0, -3), html: marked.parse(body).replaceAll('<table>', '<div class="table"><table>').replaceAll('</table>', '</table></div>'), minutes: Math.max(1, Math.round(body.split(/\s+/).length / 220)) };
  }).sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
}

const card = (post, path, level) => `<li class="card">
  <img src="/covers/${post.cover}.jpg" alt="" width="1200" height="800" loading="lazy">
  <h${level}><a href="${path}${post.slug}/">${esc(post.title)}</a></h${level}>
  <p>${esc(post.description)}</p>
  <p class="meta">${post.minutes} min read</p>
</li>`;
const cards = (posts, path, level) => `<ul class="cards">\n${posts.map(post => card(post, path, level)).join('\n')}\n</ul>`;

const page = ({ title, description, path, root, image, type, extra = '', body }) => `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <meta name="apple-itunes-app" content="app-id=6746730743">
  <meta property="og:type" content="${type}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:image" content="%VITE_SITE_URL%/${image}">
  <meta property="og:url" content="%VITE_SITE_URL%/${path}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="canonical" href="%VITE_SITE_URL%/${path}">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="/apple-touch-icon.png">${extra}
  <script type="module" src="/src/blog.js"></script>
</head>
<body class="blog">
  <header class="top">
    <a class="pill brand" href="${root}">
      <svg width="30" height="30" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="22" fill="none" stroke="#17190f" stroke-width="7.5" stroke-linecap="round" stroke-dasharray="110 138.3" transform="rotate(-60 32 32)"/><circle cx="32" cy="10" r="4.8" fill="#17190f"/></svg>
      Togglio
    </a>
    <nav class="links" aria-label="Main">
      <a class="pill" href="${root}blog/">Blog</a>
      <a class="pill" href="${APP}">Get the app</a>
    </nav>
  </header>
${body}
  <footer class="foot">
    <p>Togglio, for iPhone, iPad, Apple Watch and Mac.</p>
    <p><a href="${root}">Home</a> <a href="${root}blog/">Blog</a> <a href="https://github.com/henaifous/togglio/blob/develop/README.md">Privacy</a></p>
  </footer>
</body>
</html>
`;

const SITE = '%VITE_SITE_URL%'; // Vite fills this in
const article = (post, others) => page({
  title: `${post.title} | Togglio`, description: post.description, path: `blog/${post.slug}/`, root: '../../', image: `covers/${post.cover}.jpg`, type: 'article',
  extra: `\n  <script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'BlogPosting', headline: post.title, description: post.description, image: `${SITE}/covers/${post.cover}.jpg`, url: `${SITE}/blog/${post.slug}/`, mainEntityOfPage: `${SITE}/blog/${post.slug}/`, datePublished: post.date, dateModified: post.updated ?? post.date, author: { '@type': 'Organization', name: 'Togglio', url: `${SITE}/` } }).replace(/</g, '\\u003c')}</script>`,
  body: `  <main>
    <article>
      <header class="opening${post.dark ? ' dark' : ''}" style="--ground: ${post.color}">
        <div class="opening-words">
          <h1>${esc(post.title)}</h1>
          <p><time datetime="${post.date}">${day(post.date)}</time> · ${post.minutes} min read</p>
        </div>
        <img src="/covers/${post.cover}.jpg" alt="${esc(post.alt)}" width="1200" height="800">
      </header>
      <div class="prose">
${post.html}
      </div>
    </article>
    <section class="try">
      <h2>Make the next 25 minutes count.</h2>
      <p>Togglio is a Pomodoro timer that blocks the apps pulling you away, on iPhone and iPad. It needs a plan to start: yearly, monthly or one-time lifetime.</p>
      <a class="button" href="${APP}">Get it on the App Store</a>
    </section>
    <section class="more">
      <h2>Read next</h2>
      ${cards(others, '../', 3)}
    </section>
  </main>`,
});

const list = posts => page({
  title: 'Break reading: the Togglio blog', description: 'Short reads on focus, phone habits, study sessions and better breaks, from the makers of Togglio.', path: 'blog/', root: '../', image: 'og.jpg', type: 'website',
  body: `  <main class="index">
    <h1>Break reading.</h1>
    <p class="lead">Short reads on focus, phone habits and better breaks. Each one fits in a five minute pause.</p>
    ${cards(posts, '', 2)}
  </main>`,
});

export function writePages() {
  const posts = readPosts();
  rmSync('blog', { recursive: true, force: true });
  const write = (folder, html) => { mkdirSync(folder, { recursive: true }); writeFileSync(`${folder}/index.html`, html); };
  write('blog', list(posts));
  posts.forEach((post, i) => write(`blog/${post.slug}`, article(post, [...posts.slice(i + 1), ...posts.slice(0, i)].slice(0, 3))));
  return ['index.html', 'blog/index.html', ...posts.map(post => `blog/${post.slug}/index.html`)];
}

export const blog = site => ({
  name: 'togglio-blog',
  transformIndexHtml: { order: 'pre', handler: html => html.replace('<!-- latest posts -->', () => cards(readPosts().slice(0, 3), './blog/', 3)) },
  generateBundle() {
    const urls = ['', 'blog/', ...readPosts().map(post => `blog/${post.slug}/`)];
    this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(url => `  <url><loc>${site}/${url}</loc></url>`).join('\n')}\n</urlset>\n` });
  },
  configureServer(server) {
    server.watcher.on('all', (_, file) => { if (file.includes('/posts/')) { writePages(); server.ws.send({ type: 'full-reload' }); } });
  },
});
