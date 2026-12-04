'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT, 'dist', 'angular-tetris');
const INDEX_PATH = path.join(DIST_DIR, 'index.html');
const APP_TEMPLATE_PATH = path.join(ROOT, 'src', 'app', 'app.component.html');

function extractBlock(source, openMarker, closeMarker) {
  const start = source.indexOf(openMarker);
  if (start === -1) return '';
  const end = source.indexOf(closeMarker, start);
  if (end === -1) return '';
  return source.slice(start + openMarker.length, end);
}

function buildStaticAppRoot(templateHtml) {
  // Replace Angular dynamic bindings inside the template with clean static HTML equivalents
  // while preserving exact semantic markup, headings, tables, and <details> FAQs.
  let html = templateHtml;

  // Replace sound button ngIf/ng-template with static speaker icon
  html = html.replace(
    /<button([^>]*?)\(click\)="toggleSound\(\)"[\s\S]*?<\/button>/,
    `<button type="button" class="utility-btn" aria-label="Mute sound" title="Toggle sound (S / M)">
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M11 5L6 9H3v6h3l5 4V5z"/>
        <path d="M15.54 8.46a5 5 0 0 1 0 7.07" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        <path d="M18.36 5.64a9 9 0 0 1 0 12.73" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
      </svg>
    </button>`
  );

  // Replace dark-mode button ngIf/ng-template with static moon icon
  html = html.replace(
    /<button([^>]*?)\(click\)="toggleDarkMode\(\)"[\s\S]*?<\/button>/,
    `<button type="button" class="utility-btn" aria-label="Switch to dark mode" title="Toggle dark mode">
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M20.354 15.354A9 9 0 0 1 8.646 3.646 9.003 9.003 0 0 0 12 21a9.003 9.003 0 0 0 8.354-5.646z"/>
      </svg>
    </button>`
  );

  // Clean remaining Angular attribute directives on static shell elements
  html = html
    .replace(/\s+\(click\)="[^"]*"/g, '')
    .replace(/\s+\[attr\.[^\]]+\]="[^"]*"/g, '')
    .replace(/\s+\[class\.[^\]]+\]="[^"]*"/g, '');

  // Keep game initialization strictly client-side inside <angular-tetris></angular-tetris>
  // while prerendering the full static page shell, header, shortcuts, and editorial SEO content.
  html = html.replace(
    '<angular-tetris></angular-tetris>',
    '<angular-tetris aria-label="Classic Brick Game handheld console"></angular-tetris>'
  );

  return html.trim();
}

function prerender() {
  if (!fs.existsSync(INDEX_PATH)) {
    throw new Error(`Build output not found at ${INDEX_PATH}. Run ng build first.`);
  }
  const indexHtml = fs.readFileSync(INDEX_PATH, 'utf8');
  const appTemplate = fs.readFileSync(APP_TEMPLATE_PATH, 'utf8');
  const prerenderedRoot = buildStaticAppRoot(appTemplate);

  const updated = indexHtml.replace(
    /<app-root[^>]*>[\s\S]*?<\/app-root>/,
    `<app-root ng-version="10.0.2">${prerenderedRoot}</app-root>`
  );

  if (updated === indexHtml) {
    throw new Error('Failed to inject prerendered <app-root> into index.html.');
  }

  fs.writeFileSync(INDEX_PATH, updated, 'utf8');

  // Verify crawlability assets exist in dist output
  for (const asset of ['robots.txt', 'sitemap.xml']) {
    const assetPath = path.join(DIST_DIR, asset);
    if (!fs.existsSync(assetPath)) {
      throw new Error(`Missing expected crawlability asset in build output: ${assetPath}`);
    }
  }

  console.log(`Prerendered static index.html (${updated.length} bytes) -> ${INDEX_PATH}`);
}

prerender();
