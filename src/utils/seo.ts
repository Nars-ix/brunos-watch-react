import { useEffect } from 'react';
import { WatchProduct } from '../data/watches';
import { SHOP_CITY, SHOP_EMAIL, SHOP_NAME } from '../services/orders';

const rawSiteUrl = (
  (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_SITE_URL ||
  'https://brunos-watch-react.vercel.app'
).replace(/\/$/, '');

export const SITE_URL = rawSiteUrl;
export const DEFAULT_OG_IMAGE = `${SITE_URL}/og-image.jpg`;

export interface PageSeoOptions {
  title: string;
  description: string;
  path: string;
  ogImage?: string;
  ogType?: 'website' | 'product';
  noindex?: boolean;
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
}

export function getWatchSlug(watch: WatchProduct): string {
  if (watch.slug) return watch.slug;
  return (watch.reference || watch.id || watch.name)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function upsertMeta(selector: string, attrs: Record<string, string>, content: string): void {
  let el = document.head.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement('meta');
    Object.entries(attrs).forEach(([k, v]) => el!.setAttribute(k, v));
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string): void {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

export function usePageSeo(options: PageSeoOptions): void {
  const jsonLdStr = options.jsonLd ? JSON.stringify(options.jsonLd) : '';

  useEffect(() => {
    const cleanPath = options.path.startsWith('/') ? options.path : `/${options.path}`;
    const canonicalUrl = `${SITE_URL}${cleanPath === '/' ? '/' : cleanPath}`;
    const resolvedOgImage = options.ogImage
      ? options.ogImage.startsWith('http')
        ? options.ogImage
        : `${SITE_URL}${options.ogImage.startsWith('/') ? '' : '/'}${options.ogImage}`
      : DEFAULT_OG_IMAGE;

    document.title = options.title;
    upsertCanonical(canonicalUrl);

    upsertMeta('meta[name="description"]', { name: 'description' }, options.description);
    upsertMeta(
      'meta[name="robots"]',
      { name: 'robots' },
      options.noindex ? 'noindex, nofollow' : 'index, follow'
    );

    upsertMeta('meta[property="og:site_name"]', { property: 'og:site_name' }, SHOP_NAME);
    upsertMeta('meta[property="og:locale"]', { property: 'og:locale' }, 'fr_BJ');
    upsertMeta('meta[property="og:type"]', { property: 'og:type' }, options.ogType || 'website');
    upsertMeta('meta[property="og:title"]', { property: 'og:title' }, options.title);
    upsertMeta(
      'meta[property="og:description"]',
      { property: 'og:description' },
      options.description
    );
    upsertMeta('meta[property="og:url"]', { property: 'og:url' }, canonicalUrl);
    upsertMeta('meta[property="og:image"]', { property: 'og:image' }, resolvedOgImage);

    upsertMeta('meta[name="twitter:card"]', { name: 'twitter:card' }, 'summary_large_image');
    upsertMeta('meta[name="twitter:title"]', { name: 'twitter:title' }, options.title);
    upsertMeta(
      'meta[name="twitter:description"]',
      { name: 'twitter:description' },
      options.description
    );
    upsertMeta('meta[name="twitter:image"]', { name: 'twitter:image' }, resolvedOgImage);

    document.head
      .querySelectorAll('script[data-seo-jsonld="true"]')
      .forEach((node) => node.remove());

    if (jsonLdStr) {
      const parsed = JSON.parse(jsonLdStr);
      const blocks = Array.isArray(parsed) ? parsed : [parsed];
      blocks.forEach((block) => {
        const script = document.createElement('script');
        script.type = 'application/ld+json';
        script.setAttribute('data-seo-jsonld', 'true');
        script.textContent = JSON.stringify(block);
        document.head.appendChild(script);
      });
    }
  }, [
    options.title,
    options.description,
    options.path,
    options.ogImage,
    options.ogType,
    options.noindex,
    jsonLdStr,
  ]);
}

export function buildStoreJsonLd(): Record<string, unknown>[] {
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'Store',
      name: SHOP_NAME,
      url: `${SITE_URL}/`,
      image: DEFAULT_OG_IMAGE,
      description:
        'Montres homme, femme et mixtes à prix accessibles à Cotonou. Commande en ligne ou sur WhatsApp, livraison rapide partout au Bénin.',
      telephone: '+2290140511967',
      email: SHOP_EMAIL,
      priceRange: 'FCFA',
      currenciesAccepted: 'XOF',
      areaServed: {
        '@type': 'Country',
        name: 'Bénin',
      },
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Cotonou',
        addressCountry: 'BJ',
        streetAddress: SHOP_CITY,
      },
      openingHoursSpecification: [
        {
          '@type': 'OpeningHoursSpecification',
          dayOfWeek: [
            'Monday',
            'Tuesday',
            'Wednesday',
            'Thursday',
            'Friday',
            'Saturday',
            'Sunday',
          ],
          opens: '08:00',
          closes: '20:00',
        },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: SHOP_NAME,
      url: `${SITE_URL}/`,
      inLanguage: 'fr-BJ',
      potentialAction: {
        '@type': 'SearchAction',
        target: `${SITE_URL}/boutique?q={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    },
  ];
}

export function buildBreadcrumbJsonLd(
  items: Array<{ name: string; path: string }>
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: `${SITE_URL}${item.path.startsWith('/') ? item.path : `/${item.path}`}`,
    })),
  };
}

export function buildProductJsonLd(
  watch: WatchProduct,
  slug: string
): Record<string, unknown>[] {
  const productUrl = `${SITE_URL}/montre/${slug}`;
  const images = Array.from(
    new Set(
      [watch.image, ...watch.finishes.map((f) => f.previewImage)]
        .filter((src): src is string => Boolean(src))
        .map((src) => (src.startsWith('http') ? src : `${SITE_URL}${src.startsWith('/') ? '' : '/'}${src}`))
    )
  );

  return [
    {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: watch.name,
      sku: watch.reference,
      description: watch.description,
      image: images.length > 0 ? images : [DEFAULT_OG_IMAGE],
      category: `Montres ${watch.category}`,
      offers: {
        '@type': 'Offer',
        url: productUrl,
        priceCurrency: 'XOF',
        price: watch.priceEur,
        availability:
          watch.isAvailable !== false
            ? 'https://schema.org/InStock'
            : 'https://schema.org/OutOfStock',
        itemCondition: 'https://schema.org/NewCondition',
        seller: {
          '@type': 'Organization',
          name: SHOP_NAME,
        },
      },
    },
    buildBreadcrumbJsonLd([
      { name: 'Accueil', path: '/' },
      { name: 'Boutique', path: '/boutique' },
      { name: watch.name, path: `/montre/${slug}` },
    ]),
  ];
}

export function buildFaqJsonLd(
  items: Array<{ q: string; a: string }>
): Record<string, unknown>[] {
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: items.map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.a,
        },
      })),
    },
    buildBreadcrumbJsonLd([
      { name: 'Accueil', path: '/' },
      { name: 'FAQ', path: '/faq' },
    ]),
  ];
}
