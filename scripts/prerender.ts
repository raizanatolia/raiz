/**
 * Static Pre-rendering & SEO/AEO Engine for Custom Domain (https://anatoliazapata.com/)
 * RAÍZ · Anatolia Zapata
 *
 * Generates:
 * - dist/index.html (Prerendered Home)
 * - dist/[page]/index.html for each public route with unique metadata, canonical, OG, Twitter, Schema.org JSON-LD, and semantic body
 * - dist/404.html (Branded 404 fallback served directly with compiled Vite assets)
 * - dist/sitemap.xml & public/sitemap.xml (Clean canonical URLs on https://anatoliazapata.com without fabricated lastmod)
 * - dist/robots.txt & public/robots.txt (Allows root crawling and declares custom domain sitemap)
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  BRAND,
  CONTACT,
  FAQ_ITEMS,
  FUNDAMENTAL_RESOURCES,
  NOT_FOUND_METADATA,
  OFFICIAL_OG_HEIGHT,
  OFFICIAL_OG_IMAGE,
  OFFICIAL_OG_IMAGE_ALT,
  OFFICIAL_OG_TYPE,
  OFFICIAL_OG_WIDTH,
  PAGE_METADATA,
  PageId,
  SENSE_OF_RAIZ_CONCEPTS,
  SITE_URL,
} from '../src/data/content';
import { CLARITY_SESSION_CONFIG } from '../src/config/claritySession';
import { formatWhatsAppNumber } from '../src/config/forms';
import { LEGAL_ENTITY } from '../src/config/legal';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const distDir = path.resolve(rootDir, 'dist');

interface RouteConfig {
  id: PageId;
  path: string;
  title: string;
  description: string;
  canonical: string;
  ogImage: string;
  ogType: string;
  h1: string;
  priority: string;
  changefreq: string;
  getStaticBody: () => string;
  getSchemaJson: () => object[];
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const SHARED_NAV_LINKS: Array<{ label: string; href: string }> = [
  { label: 'Inicio', href: '/' },
  { label: 'Método RAÍZ', href: '/metodo-raiz/' },
  { label: 'Cursos y Retos', href: '/cursos-retos/' },
  { label: 'Organizaciones', href: '/organizaciones/' },
  { label: 'Viaje RAÍZ', href: '/viaje-raiz/' },
  { label: 'Sesión de claridad', href: '/agenda/' },
  { label: 'Mapa RAÍZ', href: '/mapa-raiz/' },
  { label: 'Sobre mí', href: '/sobre-mi/' },
  { label: 'Contacto', href: '/contacto/' },
];

function renderStaticShell(mainHtml: string): string {
  const navItems = SHARED_NAV_LINKS.map(
    (item) =>
      `<a href="${item.href}" class="text-sm font-medium text-[#363D28] hover:underline">${escapeHtml(item.label)}</a>`
  ).join('\n          ');

  return `
    <div class="min-h-screen bg-[#F2EBDD] text-[#363D28] font-sans">
      <header class="border-b border-[#363D28]/15 bg-[#F2EBDD]">
        <div class="max-w-6xl mx-auto px-5 py-4 flex flex-wrap items-center justify-between gap-4">
          <a href="/" class="font-serif text-2xl font-semibold text-[#363D28]">RAÍZ · Anatolia Zapata</a>
          <nav aria-label="Navegación principal" class="flex flex-wrap items-center gap-4">
          ${navItems}
          </nav>
        </div>
      </header>
      <main id="main-content" class="max-w-5xl mx-auto px-5 py-12 space-y-10">
        ${mainHtml}
      </main>
      <footer class="border-t border-[#363D28]/15 bg-[#363D28] text-[#F2EBDD] px-5 py-10">
        <div class="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-4 text-sm">
          <p>${escapeHtml(LEGAL_ENTITY.brandName)} · ${escapeHtml(LEGAL_ENTITY.legalName)} · RUC ${escapeHtml(LEGAL_ENTITY.ruc)}</p>
          <div class="flex flex-wrap gap-4">
            <a href="/contacto/" class="underline">Contacto (${escapeHtml(CONTACT.email)})</a>
            <a href="/terminos-y-condiciones/" class="underline">Términos y condiciones</a>
            <a href="/politica-de-privacidad/" class="underline">Política de Privacidad</a>
            <a href="/libro-de-reclamaciones/" class="underline">Libro de Reclamaciones</a>
          </div>
        </div>
      </footer>
    </div>
  `.trim();
}

const SHARED_ORG_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': `${SITE_URL}/#organization`,
  name: 'RAÍZ',
  alternateName: LEGAL_ENTITY.brandName,
  legalName: LEGAL_ENTITY.legalName,
  taxID: LEGAL_ENTITY.ruc,
  url: `${SITE_URL}/`,
  logo: 'https://res.cloudinary.com/rus3f4tb/image/upload/v1792767322/RAIZ_HorizontalLogoTransparente.png',
  image: OFFICIAL_OG_IMAGE,
  email: LEGAL_ENTITY.corporateEmail,
  telephone: LEGAL_ENTITY.whatsappDisplay,
  address: {
    '@type': 'PostalAddress',
    streetAddress: LEGAL_ENTITY.postalAddress.streetAddress,
    addressLocality: LEGAL_ENTITY.postalAddress.addressLocality,
    addressRegion: LEGAL_ENTITY.postalAddress.addressRegion,
    addressCountry: LEGAL_ENTITY.postalAddress.addressCountry,
  },
  sameAs: [
    CONTACT.socials.instagram,
    CONTACT.socials.tiktok,
    CONTACT.socials.youtube,
    CONTACT.socials.linkedin,
  ],
  founder: {
    '@id': `${SITE_URL}/#person`,
  },
};

const SHARED_PERSON_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  '@id': `${SITE_URL}/#person`,
  name: 'Anatolia Zapata',
  alternateName: 'Anatolia Úrsula Zapata Paiva',
  jobTitle: 'Ingeniera industrial, Coach y Creadora del Método RAÍZ',
  description:
    'Mamá de dos, ingeniera industrial, coach y fundadora de RAÍZ. Acompaña procesos de toma de decisiones conscientes, liderazgo y bienestar personal y organizacional.',
  email: CONTACT.email,
  url: `${SITE_URL}/sobre-mi/`,
  image: 'https://res.cloudinary.com/rus3f4tb/image/upload/f_auto,q_auto/v1792769718/Anatolia-Zapata-Coach-RAIZ.png',
  sameAs: [
    CONTACT.socials.instagram,
    CONTACT.socials.tiktok,
    CONTACT.socials.youtube,
    CONTACT.socials.linkedin,
  ],
  worksFor: {
    '@id': `${SITE_URL}/#organization`,
  },
};

const SHARED_WEBSITE_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': `${SITE_URL}/#website`,
  name: 'RAÍZ · Anatolia Zapata',
  url: `${SITE_URL}/`,
  description: PAGE_METADATA.home.description,
  publisher: {
    '@id': `${SITE_URL}/#organization`,
  },
  inLanguage: 'es-PE',
};

function makeWebPage(id: PageId, type = 'WebPage') {
  const meta = PAGE_METADATA[id];
  return {
    '@context': 'https://schema.org',
    '@type': type,
    '@id': `${meta.canonical}#webpage`,
    url: meta.canonical,
    name: meta.title,
    description: meta.description,
    isPartOf: { '@id': `${SITE_URL}/#website` },
    about: { '@id': `${SITE_URL}/#organization` },
    inLanguage: 'es-PE',
  };
}

function makeBreadcrumbs(pageName: string, pageUrl: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Inicio',
        item: `${SITE_URL}/`,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: pageName,
        item: pageUrl,
      },
    ],
  };
}

const FAQ_AEO_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQ_ITEMS.map((item) => ({
    '@type': 'Question',
    name: item.question,
    acceptedAnswer: {
      '@type': 'Answer',
      text: item.answer,
    },
  })),
};

function createRoute(
  id: PageId,
  slug: string,
  priority: string,
  changefreq: string,
  getStaticBody: () => string,
  getSchemaJson: () => object[]
): RouteConfig {
  const meta = PAGE_METADATA[id];
  return {
    id,
    path: slug,
    title: meta.title,
    description: meta.description,
    canonical: meta.canonical,
    ogImage: meta.ogImage,
    ogType: meta.ogType || 'website',
    h1: meta.h1,
    priority,
    changefreq,
    getStaticBody,
    getSchemaJson,
  };
}

const ROUTES: RouteConfig[] = [
  createRoute(
    'home',
    '',
    '1.0',
    'weekly',
    () =>
      renderStaticShell(`
        <section class="space-y-6">
          <p class="text-xs uppercase tracking-widest text-[#7A5F2B] font-semibold">RAÍZ · ANATOLIA ZAPATA</p>
          <h1 class="text-4xl md:text-5xl font-black text-[#222918] leading-tight">${escapeHtml(PAGE_METADATA.home.h1)}</h1>
          <p class="text-lg text-[#363D28]/90 leading-relaxed max-w-2xl">
            Descubre qué influye en tus decisiones y empieza a construir lo que sí quieres con el acompañamiento de Anatolia Zapata.
          </p>
          <div class="flex flex-wrap gap-4">
            <a href="/mapa-raiz/" class="inline-block bg-[#5A6836] text-[#FAF7F2] font-bold text-sm uppercase px-6 py-3 rounded-full">Explorar mi Mapa RAÍZ</a>
            <a href="/viaje-raiz/" class="inline-block border border-[#363D28] text-[#363D28] font-semibold text-sm px-6 py-3 rounded-full">Conocer Viaje RAÍZ</a>
            <a href="/organizaciones/" class="inline-block border border-[#363D28] text-[#363D28] font-semibold text-sm px-6 py-3 rounded-full">RAÍZ para Organizaciones</a>
          </div>
        </section>
        <section class="space-y-4">
          <h2 class="text-2xl font-serif text-[#363D28]">El sentido de RAÍZ</h2>
          <ul class="grid gap-4 md:grid-cols-3">
            ${SENSE_OF_RAIZ_CONCEPTS.map(
              (c) => `
              <li class="p-4 rounded-xl bg-[#FAF7F2] border border-[#363D28]/10">
                <h3 class="font-semibold text-[#363D28]">${escapeHtml(c.number)}. ${escapeHtml(c.title)}</h3>
                <p class="text-sm text-[#363D28]/80 mt-1">${escapeHtml(c.description)}</p>
              </li>`
            ).join('')}
          </ul>
        </section>
        <section id="faqs" class="space-y-4">
          <h2 class="text-2xl font-serif text-[#363D28]">Preguntas frecuentes</h2>
          <dl class="space-y-3">
            ${FAQ_ITEMS.map(
              (faq) => `
              <div class="p-4 rounded-xl bg-[#FAF7F2] border border-[#363D28]/10">
                <dt class="font-semibold text-[#363D28]">${escapeHtml(faq.question)}</dt>
                <dd class="text-sm text-[#363D28]/85 mt-1">${escapeHtml(faq.answer)}</dd>
              </div>`
            ).join('')}
          </dl>
        </section>
      `),
    () => [
      SHARED_ORG_SCHEMA,
      SHARED_PERSON_SCHEMA,
      SHARED_WEBSITE_SCHEMA,
      FAQ_AEO_SCHEMA,
      makeWebPage('home'),
    ]
  ),
  createRoute(
    'metodo-raiz',
    'metodo-raiz',
    '0.85',
    'monthly',
    () =>
      renderStaticShell(`
        <section class="space-y-6">
          <p class="text-xs uppercase tracking-widest text-[#5A6836] font-bold">MÉTODO RAÍZ · ENFOQUE Y METODOLOGÍA</p>
          <h1 class="text-4xl md:text-5xl font-black text-[#222918] leading-tight">${escapeHtml(PAGE_METADATA['metodo-raiz'].h1)}</h1>
          <p class="text-lg text-[#363D28]/90 leading-relaxed max-w-2xl">
            Anatolia te cuenta cómo nació el Método RAÍZ y qué puedes observar en tu vida para salir del piloto automático y tomar decisiones más conscientes.
          </p>
          <p class="text-base text-[#363D28]/85 max-w-2xl">
            ¿Te has sentido en piloto automático, haciendo de todo para todos, menos lo que realmente quieres?
          </p>
        </section>
        <section class="space-y-4">
          <h2 class="text-2xl font-black text-[#222918]">Los 5 recursos que explora el Método RAÍZ</h2>
          <ul class="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            ${FUNDAMENTAL_RESOURCES.map(
              (r) => `
              <li class="p-4 rounded-xl bg-[#FAF7F2] border border-[#363D28]/10">
                <h3 class="font-bold text-[#222918]">${escapeHtml(r.name)}</h3>
                <p class="text-sm text-[#363D28]/85 mt-1">${escapeHtml(r.description)}</p>
              </li>`
            ).join('')}
          </ul>
          <div class="pt-4 flex flex-wrap gap-4">
            <a href="/mapa-raiz/" class="inline-block bg-[#5A6836] text-[#FAF7F2] font-bold text-sm uppercase px-6 py-3 rounded-full">Quiero mi Mapa RAÍZ</a>
            <a href="/viaje-raiz/" class="inline-block border border-[#363D28] text-[#363D28] font-semibold text-sm px-6 py-3 rounded-full">Explorar Viaje RAÍZ</a>
          </div>
        </section>
      `),
    () => [
      SHARED_ORG_SCHEMA,
      makeWebPage('metodo-raiz'),
      makeBreadcrumbs('Método RAÍZ', PAGE_METADATA['metodo-raiz'].canonical),
    ]
  ),
  createRoute(
    'cursos-retos',
    'cursos-retos',
    '0.85',
    'monthly',
    () =>
      renderStaticShell(`
        <section class="space-y-6">
          <p class="text-xs uppercase tracking-widest text-[#7A5F2B] font-semibold">CURSOS Y RETOS · RAÍZ</p>
          <h1 class="text-4xl md:text-5xl font-serif text-[#363D28] leading-tight">${escapeHtml(PAGE_METADATA['cursos-retos'].h1)}</h1>
          <p class="text-lg text-[#363D28]/85 leading-relaxed max-w-2xl">
            Talleres, retos prácticos y espacios de autoexploración guiados por Anatolia Zapata para fortalecer tus cinco recursos internos y elegir con serenidad a tu propio ritmo.
          </p>
          <div class="flex flex-wrap gap-4">
            <a href="/mapa-raiz/" class="inline-block bg-[#5A6836] text-[#FAF7F2] font-bold text-sm uppercase px-6 py-3 rounded-full">Descubrir mi Mapa RAÍZ</a>
            <a href="/contacto/" class="inline-block border border-[#363D28] text-[#363D28] font-semibold text-sm px-6 py-3 rounded-full">Consultar por próximos talleres</a>
          </div>
        </section>
      `),
    () => [
      SHARED_ORG_SCHEMA,
      makeWebPage('cursos-retos'),
      makeBreadcrumbs('Cursos y Retos', PAGE_METADATA['cursos-retos'].canonical),
    ]
  ),
  createRoute(
    'organizaciones',
    'organizaciones',
    '0.85',
    'monthly',
    () =>
      renderStaticShell(`
        <section class="space-y-6">
          <p class="text-xs uppercase tracking-widest text-[#7A5F2B] font-semibold">PARA ORGANIZACIONES</p>
          <h1 class="text-4xl md:text-5xl font-serif text-[#363D28] leading-tight">${escapeHtml(PAGE_METADATA.organizaciones.h1)}</h1>
          <p class="text-lg text-[#363D28]/85 leading-relaxed max-w-2xl">
            Programas y experiencias que fortalecen el liderazgo consciente, el desarrollo de equipos y el bienestar y cultura de cuidado laboral.
          </p>
          <ul class="grid gap-4 md:grid-cols-3">
            <li class="p-4 rounded-xl bg-[#FAF7F2] border border-[#363D28]/10">
              <h2 class="font-semibold text-[#363D28]">Talleres prácticos</h2>
              <p class="text-sm text-[#363D28]/80 mt-1">Dinámicas participativas para reflexionar, aplicar herramientas y generar acuerdos.</p>
            </li>
            <li class="p-4 rounded-xl bg-[#FAF7F2] border border-[#363D28]/10">
              <h2 class="font-semibold text-[#363D28]">Conferencias</h2>
              <p class="text-sm text-[#363D28]/80 mt-1">Ideas que abren conversaciones sobre liderazgo, bienestar y decisiones conscientes.</p>
            </li>
            <li class="p-4 rounded-xl bg-[#FAF7F2] border border-[#363D28]/10">
              <h2 class="font-semibold text-[#363D28]">Programas de acompañamiento</h2>
              <p class="text-sm text-[#363D28]/80 mt-1">Procesos para fortalecer hábitos, comunicación y colaboración en los equipos.</p>
            </li>
          </ul>
          <a href="/#formulario-organizaciones" class="inline-block bg-[#5A6836] text-[#FAF7F2] font-bold text-sm uppercase px-6 py-3 rounded-full">Solicitar propuesta</a>
        </section>
      `),
    () => [
      SHARED_ORG_SCHEMA,
      makeWebPage('organizaciones'),
      makeBreadcrumbs('Organizaciones', PAGE_METADATA.organizaciones.canonical),
      {
        '@context': 'https://schema.org',
        '@type': 'Service',
        name: 'RAÍZ para Organizaciones',
        serviceType: 'Talleres, Conferencias y Programas de Desarrollo Humano, Bienestar y Liderazgo Consciente',
        provider: { '@id': `${SITE_URL}/#organization` },
        url: PAGE_METADATA.organizaciones.canonical,
        description: PAGE_METADATA.organizaciones.description,
      },
    ]
  ),
  createRoute(
    'viaje-raiz',
    'viaje-raiz',
    '0.9',
    'monthly',
    () =>
      renderStaticShell(`
        <section class="space-y-6">
          <p class="text-xs uppercase tracking-widest text-[#7A5F2B] font-semibold">ACOMPAÑAMIENTO PERSONALIZADO</p>
          <h1 class="text-4xl md:text-5xl font-black text-[#222918] leading-tight">${escapeHtml(PAGE_METADATA['viaje-raiz'].h1)}</h1>
          <p class="text-lg text-[#363D28]/90 leading-relaxed max-w-2xl">
            Un proceso personalizado de 12 sesiones individuales durante 3 meses con Anatolia Zapata para comprender tu historia, reconocer tus recursos y diseñar un camino que puedas sostener.
          </p>
        </section>
        <section class="space-y-4">
          <h2 class="text-2xl font-serif text-[#363D28]">Modalidades e inversión</h2>
          <ul class="grid gap-4 md:grid-cols-3">
            <li class="p-5 rounded-xl bg-[#FAF7F2] border border-[#363D28]/10">
              <h3 class="font-bold text-[#363D28]">Viaje RAÍZ Base · US$1,200</h3>
              <p class="text-sm text-[#363D28]/80 mt-1">12 sesiones individuales (3 meses), lectura personalizada de tu Mapa RAÍZ, Bitácora RAÍZ y kit de bienvenida.</p>
            </li>
            <li class="p-5 rounded-xl bg-[#FAF7F2] border border-[#363D28]/10">
              <h3 class="font-bold text-[#363D28]">Con Sesión Estratégica · US$1,350</h3>
              <p class="text-sm text-[#363D28]/80 mt-1">Incluye el plan base más una sesión estratégica adicional para concretar tu plan de acción 10-10-10-1.</p>
            </li>
            <li class="p-5 rounded-xl bg-[#FAF7F2] border border-[#363D28]/10">
              <h3 class="font-bold text-[#363D28]">Con Continuidad 6 y 12 meses · US$1,600</h3>
              <p class="text-sm text-[#363D28]/80 mt-1">Incluye las 12 sesiones, sesión estratégica y dos sesiones de seguimiento a los 6 y 12 meses.</p>
            </li>
          </ul>
          <div class="pt-4 flex flex-wrap gap-4">
            <a href="/contacto/" class="inline-block bg-[#5A6836] text-[#FAF7F2] font-bold text-sm uppercase px-6 py-3 rounded-full">Postular o conversar sobre Viaje RAÍZ</a>
            <a href="/bitacora-raiz/" class="inline-block border border-[#363D28] text-[#363D28] font-semibold text-sm px-6 py-3 rounded-full">Conocer la Bitácora RAÍZ</a>
          </div>
        </section>
      `),
    () => [
      SHARED_ORG_SCHEMA,
      SHARED_PERSON_SCHEMA,
      makeWebPage('viaje-raiz'),
      makeBreadcrumbs('Viaje RAÍZ', PAGE_METADATA['viaje-raiz'].canonical),
      {
        '@context': 'https://schema.org',
        '@type': 'Service',
        name: 'Viaje RAÍZ · Acompañamiento personalizado de 12 sesiones',
        serviceType: 'Acompañamiento individual para la toma de decisiones conscientes',
        provider: { '@id': `${SITE_URL}/#person` },
        url: PAGE_METADATA['viaje-raiz'].canonical,
        description: PAGE_METADATA['viaje-raiz'].description,
        offers: [
          {
            '@type': 'Offer',
            name: 'Viaje RAÍZ Base',
            price: '1200.00',
            priceCurrency: 'USD',
            description: '12 sesiones individuales para comprender tu historia y elegir qué quieres construir.',
            availability: 'https://schema.org/InStock',
          },
          {
            '@type': 'Offer',
            name: 'Viaje RAÍZ + Sesión estratégica',
            price: '1350.00',
            priceCurrency: 'USD',
            description: '12 sesiones individuales + una sesión estratégica para convertir tus descubrimientos en un plan de acción.',
            availability: 'https://schema.org/InStock',
          },
          {
            '@type': 'Offer',
            name: 'Viaje RAÍZ + Continuidad (6 y 12 meses)',
            price: '1600.00',
            priceCurrency: 'USD',
            description: '12 sesiones individuales + sesión estratégica + dos sesiones de seguimiento a los 6 y 12 meses.',
            availability: 'https://schema.org/InStock',
          },
        ],
      },
    ]
  ),
  createRoute(
    'mapa-raiz',
    'mapa-raiz',
    '0.9',
    'monthly',
    () =>
      renderStaticShell(`
        <section class="space-y-6">
          <p class="text-xs uppercase tracking-widest text-[#54662E] font-bold">RECURSO GRATUITO DE AUTOEXPLORACIÓN</p>
          <h1 class="text-4xl md:text-5xl font-serif text-[#1E2415] leading-tight">${escapeHtml(PAGE_METADATA['mapa-raiz'].h1)}</h1>
          <p class="text-lg text-[#363D28]/90 leading-relaxed max-w-2xl">
            Tu historia influye en cómo interpretas lo que pasa, lo que sientes y las decisiones que tomas. El Mapa RAÍZ es una herramienta gratuita y confidencial de 10 minutos para reconocer tu punto de partida.
          </p>
        </section>
        <section class="space-y-4">
          <h2 class="text-2xl font-black text-[#222918]">Los 5 recursos que exploras en el Mapa RAÍZ</h2>
          <ul class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            ${FUNDAMENTAL_RESOURCES.map(
              (r) => `
              <li class="p-4 rounded-xl bg-white border border-[#222918]/10">
                <h3 class="font-bold text-[#222918]">${escapeHtml(r.number)}. ${escapeHtml(r.name)}</h3>
                <p class="text-sm text-[#363D28]/85 mt-1">${escapeHtml(r.description)}</p>
              </li>`
            ).join('')}
          </ul>
          <p class="text-xs text-[#363D28]/75">
            Nota de transparencia y rigor: el Mapa RAÍZ es una herramienta reflexiva y no constituye prueba psicométrica ni diagnóstico psicológico o clínico.
          </p>
          <a href="/viaje-raiz/" class="inline-block border border-[#363D28] text-[#363D28] font-semibold text-sm px-6 py-3 rounded-full">¿Ya hiciste tu Mapa? Conoce Viaje RAÍZ</a>
        </section>
      `),
    () => [
      SHARED_ORG_SCHEMA,
      makeWebPage('mapa-raiz'),
      makeBreadcrumbs('Mapa RAÍZ', PAGE_METADATA['mapa-raiz'].canonical),
      {
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: 'Mapa RAÍZ',
        applicationCategory: 'LifestyleApplication',
        browserRequirements: 'Requires JavaScript. Requires HTML5.',
        description:
          'Herramienta digital gratuita de autoexploración consciente sobre tus cinco recursos cotidianos: Perspectiva, Gestión emocional, Dirección, Energía vital y Acción consistente. Herramienta reflexiva sin carácter clínico ni diagnóstico médico.',
        url: PAGE_METADATA['mapa-raiz'].canonical,
        provider: { '@id': `${SITE_URL}/#organization` },
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
      },
    ]
  ),
  createRoute(
    'bitacora-raiz',
    'bitacora-raiz',
    '0.85',
    'monthly',
    () =>
      renderStaticShell(`
        <section class="space-y-6">
          <p class="text-xs uppercase tracking-widest text-[#5A6836] font-bold">BITÁCORA RAÍZ</p>
          <h1 class="text-4xl md:text-5xl font-black text-[#222918] leading-tight">${escapeHtml(PAGE_METADATA['bitacora-raiz'].h1)}</h1>
          <p class="text-lg text-[#363D28]/90 leading-relaxed max-w-2xl">
            Una herramienta de escritura y reflexión personal creada para hacer una pausa, ordenar pensamientos y transformar tus reflexiones en decisiones más conscientes.
          </p>
          <ul class="grid gap-4 sm:grid-cols-2 max-w-2xl">
            <li class="p-4 rounded-xl bg-[#FAF7F2] border border-[#363D28]/10">
              <h2 class="font-bold text-[#222918]">Edición Física (Perú) · US$33</h2>
              <p class="text-sm text-[#363D28]/80 mt-1">Cuaderno impreso para acompañar tus momentos de pausa cotidiana.</p>
            </li>
            <li class="p-4 rounded-xl bg-[#FAF7F2] border border-[#363D28]/10">
              <h2 class="font-bold text-[#222918]">Edición Digital (PDF) · US$17</h2>
              <p class="text-sm text-[#363D28]/80 mt-1">Versión descargable internacional para escribir en tu dispositivo o imprimir.</p>
            </li>
          </ul>
          <a href="/viaje-raiz/" class="inline-block border border-[#363D28] text-[#363D28] font-semibold text-sm px-6 py-3 rounded-full">Incluida en Viaje RAÍZ</a>
        </section>
      `),
    () => [
      SHARED_ORG_SCHEMA,
      makeWebPage('bitacora-raiz'),
      makeBreadcrumbs('Bitácora RAÍZ', PAGE_METADATA['bitacora-raiz'].canonical),
      {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: 'Bitácora RAÍZ',
        description: PAGE_METADATA['bitacora-raiz'].description,
        brand: { '@id': `${SITE_URL}/#organization` },
        image: `${SITE_URL}/assets/cards/bitacora_mockup_clean.png`,
        offers: [
          {
            '@type': 'Offer',
            name: 'Bitácora Física (Perú)',
            price: '33.00',
            priceCurrency: 'USD',
            availability: 'https://schema.org/InStock',
            url: PAGE_METADATA['bitacora-raiz'].canonical,
          },
          {
            '@type': 'Offer',
            name: 'Bitácora Digital (PDF)',
            price: '17.00',
            priceCurrency: 'USD',
            availability: 'https://schema.org/InStock',
            url: PAGE_METADATA['bitacora-raiz'].canonical,
          },
        ],
      },
    ]
  ),
  createRoute(
    'sobre-mi',
    'sobre-mi',
    '0.85',
    'monthly',
    () =>
      renderStaticShell(`
        <section class="space-y-6">
          <p class="text-xs uppercase tracking-widest text-[#7A5F2B] font-semibold">CONOCE MI HISTORIA</p>
          <h1 class="text-4xl md:text-5xl font-black text-[#222918] leading-tight">${escapeHtml(PAGE_METADATA['sobre-mi'].h1)}</h1>
          <p class="text-lg text-[#363D28]/90 leading-relaxed max-w-2xl">
            Mamá de dos, ingeniera industrial, coach y creadora del Método RAÍZ. Aprendí que cuidar a quienes amas no debería significar dejar de elegirte a ti misma.
          </p>
          <div class="flex flex-wrap gap-4">
            <a href="/metodo-raiz/" class="inline-block bg-[#5A6836] text-[#FAF7F2] font-bold text-sm uppercase px-6 py-3 rounded-full">Conocer el Método RAÍZ</a>
            <a href="/contacto/" class="inline-block border border-[#363D28] text-[#363D28] font-semibold text-sm px-6 py-3 rounded-full">Conversemos</a>
          </div>
        </section>
      `),
    () => [
      SHARED_PERSON_SCHEMA,
      SHARED_ORG_SCHEMA,
      makeWebPage('sobre-mi', 'AboutPage'),
      makeBreadcrumbs('Sobre mí', PAGE_METADATA['sobre-mi'].canonical),
    ]
  ),
  createRoute(
    'agenda',
    'agenda',
    '0.9',
    'weekly',
    () => `
      <div class="min-h-screen bg-[#F2EBDD] text-[#363D28] font-sans">
        <header class="border-b border-[#363D28]/15 bg-[#F2EBDD]">
          <div class="max-w-6xl mx-auto px-5 py-4 flex items-center justify-between gap-4">
            <a href="/" class="font-serif text-2xl font-semibold text-[#363D28]">RAÍZ · Anatolia Zapata</a>
            <a href="/" class="text-sm font-medium text-[#363D28] hover:underline">← Volver al inicio</a>
          </div>
        </header>
        <main id="main-content" class="max-w-5xl mx-auto px-5 py-12 space-y-10">
          <section class="space-y-5">
            <p class="text-xs uppercase tracking-widest text-[#7A5F2B] font-semibold">SESIÓN DE CLARIDAD · ANATOLIA ZAPATA</p>
            <h1 class="text-4xl md:text-5xl font-bold text-[#222719] leading-tight">${escapeHtml(PAGE_METADATA.agenda.h1)}</h1>
            <p class="text-lg text-[#363D28]/90 leading-relaxed max-w-2xl">
              En esta sesión individual vamos a conversar sobre lo que estás viviendo, qué te gustaría cambiar y cuál podría ser tu siguiente paso.
            </p>
            <div class="rounded-2xl bg-[#FBF8F2] border border-[#363D28]/14 p-5 max-w-xl space-y-1.5">
              <p class="text-sm font-bold text-[#222719]">${escapeHtml(CLARITY_SESSION_CONFIG.summaryLine)}</p>
              <p class="text-sm font-semibold text-[#5A6836]">${escapeHtml(CLARITY_SESSION_CONFIG.investmentLine)}</p>
              <p class="text-xs text-[#463F37]">${escapeHtml(CLARITY_SESSION_CONFIG.viajeRaizDiscountNote)}</p>
            </div>
            <ol class="space-y-2 text-sm text-[#363D28] max-w-xl">
              <li>1. Cuéntame qué te gustaría trabajar.</li>
              <li>2. Coordinamos el pago por WhatsApp.</li>
              <li>3. Una vez confirmado el pago, te envío el enlace para que elijas tu horario.</li>
            </ol>
          </section>
          <section id="formulario-sesion-claridad" class="p-6 rounded-2xl bg-[#FBF8F2] border border-[#363D28]/15 space-y-4">
            <h2 class="text-2xl font-bold text-[#222719]">Responde estas preguntas breves</h2>
            <p class="text-sm text-[#463F37]">
              Completa tus datos y respuestas en esta página para habilitar el paso de coordinación de pago por WhatsApp al ${escapeHtml(formatWhatsAppNumber())}.
            </p>
            <noscript>
              <p class="text-sm text-[#222719]">
                Habilita JavaScript para completar y enviar el formulario previo, o escríbenos a <a href="mailto:${escapeHtml(CONTACT.email)}" class="underline">${escapeHtml(CONTACT.email)}</a>.
              </p>
            </noscript>
          </section>
          <section class="p-6 rounded-2xl bg-[#EAE2D2]/50 border border-[#363D28]/10 space-y-2">
            <h2 class="text-xl font-bold text-[#222719]">¿Ya tienes tu Mapa RAÍZ?</h2>
            <p class="text-sm text-[#363D28]">
              Si ya realizaste tu mapa, tenlo a la mano. Podemos conversar sobre lo que descubriste, los recursos que hoy te sostienen y aquello que te gustaría fortalecer.
            </p>
            <p class="text-sm text-[#463F37]">
              Si todavía no lo has hecho, también podemos empezar desde lo que estás viviendo hoy.
            </p>
          </section>
        </main>
        <footer class="border-t border-[#363D28]/15 bg-[#242A1A] text-[#F2EBDD] px-5 py-8">
          <div class="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-4 text-sm">
            <p>${escapeHtml(LEGAL_ENTITY.brandName)} · ${escapeHtml(LEGAL_ENTITY.legalName)} · RUC ${escapeHtml(LEGAL_ENTITY.ruc)}</p>
            <div class="flex flex-wrap gap-4">
              <a href="/terminos-y-condiciones/" class="underline">Términos y condiciones</a>
              <a href="/politica-de-privacidad/" class="underline">Política de privacidad</a>
              <a href="/libro-de-reclamaciones/" class="underline">Libro de reclamaciones</a>
              <a href="/contacto/" class="underline">Contacto</a>
            </div>
          </div>
        </footer>
      </div>
    `.trim(),
    () => [
      SHARED_ORG_SCHEMA,
      SHARED_PERSON_SCHEMA,
      makeWebPage('agenda'),
      makeBreadcrumbs('Sesión de claridad', PAGE_METADATA.agenda.canonical),
      {
        '@context': 'https://schema.org',
        '@type': 'Service',
        name: 'Sesión de claridad con Anatolia Zapata',
        serviceType: `Sesión individual online de ${CLARITY_SESSION_CONFIG.durationLabel}`,
        provider: { '@id': `${SITE_URL}/#person` },
        url: PAGE_METADATA.agenda.canonical,
        description: PAGE_METADATA.agenda.description,
        offers: {
          '@type': 'Offer',
          price: String(CLARITY_SESSION_CONFIG.priceAmount),
          priceCurrency: CLARITY_SESSION_CONFIG.priceCurrency,
          url: PAGE_METADATA.agenda.canonical,
          availability: 'https://schema.org/InStock',
        },
      },
    ]
  ),
  createRoute(
    'contacto',
    'contacto',
    '0.85',
    'monthly',
    () =>
      renderStaticShell(`
        <section class="space-y-6">
          <p class="text-xs uppercase tracking-widest text-[#7A5F2B] font-semibold">CONTACTO DIRECTO</p>
          <h1 class="text-4xl md:text-5xl font-serif text-[#363D28] leading-tight">${escapeHtml(PAGE_METADATA.contacto.h1)}</h1>
          <p class="text-lg text-[#363D28]/85 leading-relaxed max-w-2xl">
            Si quieres explorar cómo puedo acompañarte de manera individual en Viaje RAÍZ o diseñar una experiencia para tu organización, será un gusto leerte.
          </p>
          <p class="text-base text-[#363D28]">
            Correo oficial: <a href="mailto:${escapeHtml(CONTACT.email)}" class="underline font-semibold">${escapeHtml(CONTACT.email)}</a>
          </p>
          <div class="flex flex-wrap gap-4">
            <a href="/viaje-raiz/" class="inline-block border border-[#363D28] text-[#363D28] font-semibold text-sm px-6 py-3 rounded-full">Ver Viaje RAÍZ</a>
            <a href="/organizaciones/" class="inline-block border border-[#363D28] text-[#363D28] font-semibold text-sm px-6 py-3 rounded-full">Ver Organizaciones</a>
          </div>
        </section>
      `),
    () => [
      SHARED_ORG_SCHEMA,
      makeWebPage('contacto', 'ContactPage'),
      makeBreadcrumbs('Contacto', PAGE_METADATA.contacto.canonical),
    ]
  ),
  createRoute(
    'personas',
    'personas',
    '0.85',
    'monthly',
    () =>
      renderStaticShell(`
        <section class="space-y-6">
          <p class="text-xs uppercase tracking-widest text-[#7A5F2B] font-semibold">RAÍZ PARA PERSONAS</p>
          <h1 class="text-4xl md:text-5xl font-serif text-[#363D28] leading-tight">${escapeHtml(PAGE_METADATA.personas.h1)}</h1>
          <p class="text-lg text-[#363D28]/85 leading-relaxed max-w-2xl">
            Acompaño a mujeres que desean comprender qué influye en sus decisiones, reconocer sus recursos y avanzar hacia lo que consideran importante.
          </p>
          <div class="flex flex-wrap gap-4">
            <a href="/mapa-raiz/" class="inline-block bg-[#5A6836] text-[#FAF7F2] font-bold text-sm uppercase px-6 py-3 rounded-full">Descubre tu Mapa RAÍZ</a>
            <a href="/viaje-raiz/" class="inline-block border border-[#363D28] text-[#363D28] font-semibold text-sm px-6 py-3 rounded-full">Conocer Viaje RAÍZ</a>
          </div>
        </section>
      `),
    () => [
      SHARED_ORG_SCHEMA,
      SHARED_PERSON_SCHEMA,
      makeWebPage('personas'),
      makeBreadcrumbs('Personas', PAGE_METADATA.personas.canonical),
      {
        '@context': 'https://schema.org',
        '@type': 'Service',
        name: 'RAÍZ para Personas · Acompañamiento Individual',
        serviceType: 'Acompañamiento para toma de decisiones y transiciones personales',
        provider: { '@id': `${SITE_URL}/#person` },
        url: PAGE_METADATA.personas.canonical,
        description: PAGE_METADATA.personas.description,
      },
    ]
  ),
  createRoute(
    'terminos-y-condiciones',
    'terminos-y-condiciones',
    '0.3',
    'yearly',
    () =>
      renderStaticShell(`
        <section class="space-y-4 max-w-3xl">
          <p class="text-xs uppercase tracking-widest text-[#7A5F2B] font-semibold">CONDICIONES DE USO Y CONTRATACIÓN</p>
          <h1 class="text-3xl md:text-4xl font-serif text-[#363D28] leading-tight">${escapeHtml(PAGE_METADATA['terminos-y-condiciones'].h1)}</h1>
          <p class="text-base text-[#363D28]/85">
            Condiciones aplicables al sitio web, Mapa RAÍZ, Sesión de claridad de 40 minutos (US$25, descontable de Viaje RAÍZ), reprogramaciones solicitadas por WhatsApp oficial con al menos 4 horas de anticipación, cancelaciones conforme a la normativa peruana y programas de acompañamiento de ${escapeHtml(LEGAL_ENTITY.legalName)} (RUC ${escapeHtml(LEGAL_ENTITY.ruc)}).
          </p>
          <p class="text-sm text-[#363D28]">Domicilio fiscal: ${escapeHtml(LEGAL_ENTITY.fiscalAddress)} · Contacto: <a href="mailto:${escapeHtml(LEGAL_ENTITY.corporateEmail)}" class="underline">${escapeHtml(LEGAL_ENTITY.corporateEmail)}</a></p>
        </section>
      `),
    () => [
      SHARED_ORG_SCHEMA,
      makeWebPage('terminos-y-condiciones'),
      makeBreadcrumbs('Términos y Condiciones', PAGE_METADATA['terminos-y-condiciones'].canonical),
    ]
  ),
  createRoute(
    'politica-de-privacidad',
    'politica-de-privacidad',
    '0.3',
    'yearly',
    () =>
      renderStaticShell(`
        <section class="space-y-4 max-w-3xl">
          <p class="text-xs uppercase tracking-widest text-[#7A5F2B] font-semibold">TRANSPARENCIA Y PROTECCIÓN DE DATOS</p>
          <h1 class="text-3xl md:text-4xl font-serif text-[#363D28] leading-tight">${escapeHtml(PAGE_METADATA['politica-de-privacidad'].h1)}</h1>
          <p class="text-base text-[#363D28]/85">
            Información sobre el tratamiento de datos personales por ${escapeHtml(LEGAL_ENTITY.legalName)} (RUC ${escapeHtml(LEGAL_ENTITY.ruc)}), recepción segura de formularios mediante Cloudflare Workers, Turnstile y D1, gestión operativa mínima en Brevo, herramienta Mapa RAÍZ en Zite, consentimiento libre y separado para comunicaciones, coordinación voluntaria por WhatsApp y preferencias opt-in de medición conforme a la Ley N.º 29733 y su Reglamento D.S. N.º 016-2024-JUS.
          </p>
          <p class="text-sm text-[#363D28]">Contacto comercial: <a href="mailto:${escapeHtml(LEGAL_ENTITY.corporateEmail)}" class="underline">${escapeHtml(LEGAL_ENTITY.corporateEmail)}</a> · Derechos ARCO: <a href="mailto:${escapeHtml(LEGAL_ENTITY.privacyAndClaimsEmail)}" class="underline">${escapeHtml(LEGAL_ENTITY.privacyAndClaimsEmail)}</a></p>
        </section>
      `),
    () => [
      SHARED_ORG_SCHEMA,
      makeWebPage('politica-de-privacidad'),
      makeBreadcrumbs('Política de Privacidad', PAGE_METADATA['politica-de-privacidad'].canonical),
    ]
  ),
  createRoute(
    'libro-de-reclamaciones',
    'libro-de-reclamaciones',
    '0.3',
    'yearly',
    () =>
      renderStaticShell(`
        <section class="space-y-4 max-w-3xl">
          <p class="text-xs uppercase tracking-widest text-[#7A5F2B] font-semibold">ATENCIÓN AL CONSUMIDOR · LEY N.º 29571</p>
          <h1 class="text-3xl md:text-4xl font-serif text-[#363D28] leading-tight">${escapeHtml(PAGE_METADATA['libro-de-reclamaciones'].h1)}</h1>
          <p class="text-base text-[#363D28]/85">
            Información oficial del proveedor ${escapeHtml(LEGAL_ENTITY.legalName)} (RUC ${escapeHtml(LEGAL_ENTITY.ruc)}) y canal habilitado para la presentación de reclamos y quejas conforme al Código de Protección y Defensa del Consumidor (Ley N.º 29571) de Perú.
          </p>
          <p class="text-sm text-[#363D28]">Domicilio fiscal: ${escapeHtml(LEGAL_ENTITY.fiscalAddress)} · Correo de atención: <a href="mailto:${escapeHtml(LEGAL_ENTITY.privacyAndClaimsEmail)}" class="underline">${escapeHtml(LEGAL_ENTITY.privacyAndClaimsEmail)}</a></p>
        </section>
      `),
    () => [
      SHARED_ORG_SCHEMA,
      makeWebPage('libro-de-reclamaciones'),
      makeBreadcrumbs('Libro de Reclamaciones', PAGE_METADATA['libro-de-reclamaciones'].canonical),
    ]
  ),
];

function stripHeadMetadata(html: string): string {
  let cleaned = html;
  cleaned = cleaned.replace(/^[ \t]*<base\s+[^>]*>\r?\n?/gim, '');
  cleaned = cleaned.replace(/^[ \t]*<meta\s+name=["']description["'][^>]*>\r?\n?/gim, '');
  cleaned = cleaned.replace(/^[ \t]*<meta\s+name=["']robots["'][^>]*>\r?\n?/gim, '');
  cleaned = cleaned.replace(/^[ \t]*<link\s+rel=["']canonical["'][^>]*>\r?\n?/gim, '');
  cleaned = cleaned.replace(/^[ \t]*<meta\s+property=["']og:[^"']*["'][^>]*>\r?\n?/gim, '');
  cleaned = cleaned.replace(/^[ \t]*<meta\s+name=["']twitter:[^"']*["'][^>]*>\r?\n?/gim, '');
  cleaned = cleaned.replace(/^[ \t]*<!--\s*(?:Open Graph Oficial|Twitter Card)\s*-->\r?\n?/gim, '');
  cleaned = cleaned.replace(/<script\s+type=["']application\/ld\+json["'][\s\S]*?<\/script>/gi, '');
  cleaned = cleaned.replace(/\n{3,}/g, '\n\n');
  return cleaned;
}

function buildHtmlDocument(
  baseHtml: string,
  options: {
    title: string;
    description: string;
    canonical?: string;
    ogUrl: string;
    ogType: string;
    robots?: string;
    schemas: object[];
    staticBody: string;
  }
): string {
  let html = stripHeadMetadata(baseHtml);

  html = html.replace(/<html(\s+[^>]*)?lang=["'][^"']*["']/i, '<html$1lang="es-PE"');
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(options.title)}</title>`);

  const jsonLdScripts = options.schemas
    .map(
      (schema) =>
        `  <script type="application/ld+json">\n${JSON.stringify(schema, null, 2)}\n  </script>`
    )
    .join('\n');

  const metaTagsBlock = [
    `  <meta name="description" content="${escapeHtml(options.description)}" />`,
    options.robots ? `  <meta name="robots" content="${escapeHtml(options.robots)}" />` : '',
    options.canonical ? `  <link rel="canonical" href="${escapeHtml(options.canonical)}" />` : '',
    `  <meta property="og:title" content="${escapeHtml(options.title)}" />`,
    `  <meta property="og:description" content="${escapeHtml(options.description)}" />`,
    `  <meta property="og:url" content="${escapeHtml(options.ogUrl)}" />`,
    `  <meta property="og:image" content="${escapeHtml(OFFICIAL_OG_IMAGE)}" />`,
    `  <meta property="og:image:secure_url" content="${escapeHtml(OFFICIAL_OG_IMAGE)}" />`,
    `  <meta property="og:image:type" content="${OFFICIAL_OG_TYPE}" />`,
    `  <meta property="og:image:width" content="${OFFICIAL_OG_WIDTH}" />`,
    `  <meta property="og:image:height" content="${OFFICIAL_OG_HEIGHT}" />`,
    `  <meta property="og:image:alt" content="${escapeHtml(OFFICIAL_OG_IMAGE_ALT)}" />`,
    `  <meta property="og:type" content="${escapeHtml(options.ogType)}" />`,
    `  <meta property="og:site_name" content="RAÍZ · Anatolia Zapata" />`,
    `  <meta property="og:locale" content="es_PE" />`,
    `  <meta name="twitter:card" content="summary_large_image" />`,
    `  <meta name="twitter:title" content="${escapeHtml(options.title)}" />`,
    `  <meta name="twitter:description" content="${escapeHtml(options.description)}" />`,
    `  <meta name="twitter:image" content="${escapeHtml(OFFICIAL_OG_IMAGE)}" />`,
    jsonLdScripts,
  ]
    .filter(Boolean)
    .join('\n');

  html = html.replace('</head>', `${metaTagsBlock}\n</head>`);
  html = html.replace('<div id="root"></div>', `<div id="root">${options.staticBody}</div>`);
  return html;
}

async function runPrerender() {
  const templatePath = path.resolve(distDir, 'index.html');
  if (!fs.existsSync(templatePath)) {
    console.error('Error: dist/index.html does not exist. Run "vite build" first.');
    process.exit(1);
  }

  const baseHtml = fs.readFileSync(templatePath, 'utf8');

  console.log(`Prerendering ${ROUTES.length} routes for ${SITE_URL}/...`);

  for (const route of ROUTES) {
    const html = buildHtmlDocument(baseHtml, {
      title: route.title,
      description: route.description,
      canonical: route.canonical,
      ogUrl: route.canonical,
      ogType: route.ogType,
      robots: 'index, follow',
      schemas: route.getSchemaJson(),
      staticBody: route.getStaticBody(),
    });

    if (route.path === '') {
      fs.writeFileSync(templatePath, html, 'utf8');
      console.log('  ✓ dist/index.html (Home)');
    } else {
      const pageDir = path.resolve(distDir, route.path);
      fs.mkdirSync(pageDir, { recursive: true });
      fs.writeFileSync(path.resolve(pageDir, 'index.html'), html, 'utf8');
      console.log(`  ✓ dist/${route.path}/index.html`);
    }
  }

  // Generate dist/404.html using the compiled Vite shell (root-relative /assets/*)
  const notFoundHtml = buildHtmlDocument(baseHtml, {
    title: NOT_FOUND_METADATA.title,
    description: NOT_FOUND_METADATA.description,
    ogUrl: `${SITE_URL}/`,
    ogType: 'website',
    robots: 'noindex, follow',
    schemas: [SHARED_ORG_SCHEMA],
    staticBody: renderStaticShell(`
      <section class="py-12 max-w-2xl space-y-6">
        <p class="text-xs uppercase tracking-widest text-[#7A5F2B] font-semibold">ERROR 404</p>
        <h1 class="text-4xl md:text-5xl font-serif text-[#363D28] leading-tight">${escapeHtml(NOT_FOUND_METADATA.h1)}</h1>
        <p class="text-lg text-[#363D28]/85 leading-relaxed">
          Puede que el enlace haya cambiado o que la dirección tenga un error de escritura. Puedes volver al inicio o explorar alguno de los espacios principales de RAÍZ.
        </p>
        <div class="flex flex-wrap gap-4">
          <a href="/" class="inline-block bg-[#5A6836] text-[#FAF7F2] font-bold text-sm uppercase px-6 py-3 rounded-full">Volver al inicio</a>
          <a href="/mapa-raiz/" class="inline-block border border-[#363D28] text-[#363D28] font-semibold text-sm px-6 py-3 rounded-full">Explorar Mapa RAÍZ</a>
          <a href="/viaje-raiz/" class="inline-block border border-[#363D28] text-[#363D28] font-semibold text-sm px-6 py-3 rounded-full">Viaje RAÍZ</a>
          <a href="/agenda/" class="inline-block border border-[#363D28] text-[#363D28] font-semibold text-sm px-6 py-3 rounded-full">Sesión de claridad</a>
        </div>
      </section>
    `),
  });
  fs.writeFileSync(path.resolve(distDir, '404.html'), notFoundHtml, 'utf8');
  console.log('  ✓ dist/404.html (Branded 404 without /raiz/ redirect)');

  // Generate sitemap.xml (omits lastmod where no true modification timestamp is tracked)
  const sitemapUrls = ROUTES.map(
    (r) => `  <url>
    <loc>${r.canonical}</loc>
    <changefreq>${r.changefreq}</changefreq>
    <priority>${r.priority}</priority>
  </url>`
  ).join('\n');

  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapUrls}
</urlset>
`;
  fs.writeFileSync(path.resolve(distDir, 'sitemap.xml'), sitemapXml, 'utf8');

  const publicDir = path.resolve(rootDir, 'public');
  if (fs.existsSync(publicDir)) {
    fs.writeFileSync(path.resolve(publicDir, 'sitemap.xml'), sitemapXml, 'utf8');
  }
  console.log('  ✓ dist/sitemap.xml (Clean URLs on anatoliazapata.com)');

  // Generate robots.txt allowing root /
  const robotsTxt = `User-agent: *
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml
`;
  fs.writeFileSync(path.resolve(distDir, 'robots.txt'), robotsTxt, 'utf8');
  if (fs.existsSync(publicDir)) {
    fs.writeFileSync(path.resolve(publicDir, 'robots.txt'), robotsTxt, 'utf8');
  }
  console.log('  ✓ dist/robots.txt (Allow: / + Sitemap)');

  console.log('Static pre-rendering complete!');
}

runPrerender().catch((err) => {
  console.error('Prerender failed:', err);
  process.exit(1);
});
