# Togglio website

One page that runs like a 25 minute session: scrolling takes the clock from 25:00 to 00:00 while Togg travels through
the app. The 3D scene is [three.js](https://threejs.org); the rest is plain HTML, CSS and JavaScript, built with Vite.
The page asks nothing of other hosts: fonts, pictures and code are all its own.

```bash
npm install
npm run dev      # work on it
npm run build    # write the site to dist/
npm run preview  # look at the built site
```

`dist/` can be served from any static host, at a domain's root or in a folder.

A push to `develop` that changes this folder publishes the site to GitHub Pages (`.github/workflows/website.yml`). The
repository's Settings, Pages, Source must be set to GitHub Actions.

## Write a post

Add a file to `posts/`, such as `posts/my-post.md`; its name becomes the address, `/blog/my-post/`. It starts with:

```
---
title: The headline
description: One or two sentences for the card and for search results.
date: 2026-12-25
cover: tiles
alt: What the cover picture shows
color: "#b9c7f2"
---
```

`cover` is a picture in `public/covers/` (1200 by 800, without `.jpg`) and `color` is that picture's background, so the two
blend. Add `dark: true` when the colour needs light text. When you change a post later, add `updated: 2027-01-31`
so search engines see the new date. The rest is Markdown. The newest three posts show on the homepage.

## Where things are

| Path | What it holds |
|---|---|
| `index.html` | All the words, one `<section>` per scene |
| `src/style.css` | Layout and section colours |
| `src/main.js` | The session bar and the press-and-hold button |
| `src/scene/index.js` | The scenes, Togg's place in each, and what scrolling does |
| `src/scene/togg.js` | Togg |
| `src/screens/` | App captures shown on the devices. Replace them when the app's screens change |
| `posts/` | The blog's posts |
| `scripts/blog.js` | Turns the posts into pages (`blog/`, generated) and writes the sitemap |
| `.env` | `VITE_SITE_URL`, the site's address, for the link preview and the canonical link. Set it before going live |

The order of the sections in `index.html` must match the groups, poses and moods in `src/scene/index.js`.

## Good to know

- With Reduce Motion on, nothing moves by itself; the scenes follow the scroll only.
- Without WebGL or JavaScript, the words and links still work.
- App blocking is on iPhone and iPad only: do not let the copy say the Mac blocks apps.
