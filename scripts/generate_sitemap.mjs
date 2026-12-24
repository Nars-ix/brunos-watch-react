/**
 * Génère public/sitemap.xml depuis Supabase (si VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY sont définis).
 * Usage : node scripts/generate_sitemap.mjs
 */
import fs from 'fs';
import path from 'path';

const SITE_URL = (process.env.VITE_SITE_URL || 'https://brunos-watch-react.vercel.app').replace(/\/$/, '');
const SUPABASE_URL = (process.env.VITE_SUPABASE_URL || '').replace(/\/$/, '');
const SUPABASE_ANON_KEY = process.env.VITE_SUPABASE_ANON_KEY || '';
const today = new Date().toISOString().slice(0, 10);

const staticRoutes = [
  { loc: '/', changefreq: 'weekly', priority: '1.0' },
  { loc: '/boutique', changefreq: 'daily', priority: '0.9' },
  { loc: '/nos-atouts', changefreq: 'monthly', priority: '0.7' },
  { loc: '/livraison', changefreq: 'monthly', priority: '0.7' },
  { loc: '/suivi', changefreq: 'monthly', priority: '0.6' },
  { loc: '/faq', changefreq: 'monthly', priority: '0.7' },
  { loc: '/contact', changefreq: 'monthly', priority: '0.7' },
  { loc: '/mentions-legales', changefreq: 'yearly', priority: '0.3' },
  { loc: '/cgv', changefreq: 'yearly', priority: '0.3' },
  { loc: '/confidentialite', changefreq: 'yearly', priority: '0.3' },
];

async function fetchSlugsFromSupabase() {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) return [];
  try {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/watches?select=slug,created_at&is_available=eq.true&order=position.asc`,
      {
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Accept: 'application/json',
        },
      }
    );
    if (!res.ok) return [];
    const rows = await res.json();
    return Array.isArray(rows) ? rows : [];
  } catch {
    return [];
  }
}

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

async function main() {
  const outPath = path.resolve(import.meta.dirname, '..', 'public', 'sitemap.xml');
  const watches = await fetchSlugsFromSupabase();
  if (watches.length === 0 && fs.existsSync(outPath)) {
    console.log('Variables Supabase absentes : conservation du sitemap existant.');
    return;
  }
  const entries = [
    ...staticRoutes.map((r) => ({
      loc: `${SITE_URL}${r.loc}`,
      lastmod: today,
      changefreq: r.changefreq,
      priority: r.priority,
    })),
    ...watches
      .filter((w) => w && w.slug)
      .map((w) => ({
        loc: `${SITE_URL}/montre/${encodeURIComponent(w.slug)}`,
        lastmod: w.created_at ? String(w.created_at).slice(0, 10) : today,
        changefreq: 'weekly',
        priority: '0.8',
      })),
  ];

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries.map(
      (e) =>
        `  <url>\n    <loc>${escapeXml(e.loc)}</loc>\n    <lastmod>${e.lastmod}</lastmod>\n    <changefreq>${e.changefreq}</changefreq>\n    <priority>${e.priority}</priority>\n  </url>`
    ),
    '</urlset>',
    '',
  ].join('\n');

  fs.writeFileSync(outPath, xml, 'utf-8');
  console.log(`Sitemap généré (${entries.length} URLs) -> ${outPath}`);
}

main();
