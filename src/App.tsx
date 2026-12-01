/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import PersonasPage from './pages/PersonasPage';
import OrganizacionesPage from './pages/OrganizacionesPage';
import SobreMiPage from './pages/SobreMiPage';
import MetodoRaizPage from './pages/MetodoRaizPage';
import CursosRetosPage from './pages/CursosRetosPage';
import MapaRaizPage from './pages/MapaRaizPage';
import ViajeRaizPage from './pages/ViajeRaizPage';
import BitacoraRaizPage from './pages/BitacoraRaizPage';
import ContactoPage from './pages/ContactoPage';
import PoliticaPrivacidadPage from './pages/PoliticaPrivacidadPage';
import LibroReclamacionesPage from './pages/LibroReclamacionesPage';
import NotFoundPage from './pages/NotFoundPage';
import {
  PageId,
  PAGE_METADATA,
  NOT_FOUND_METADATA,
  OFFICIAL_OG_IMAGE_ALT,
  SITE_URL,
} from './data/content';

export type AppRoute = PageId | 'not-found';

export const VALID_PAGES: Record<string, PageId> = {
  personas: 'personas',
  organizaciones: 'organizaciones',
  'sobre-mi': 'sobre-mi',
  'metodo-raiz': 'metodo-raiz',
  'cursos-retos': 'cursos-retos',
  'mapa-raiz': 'mapa-raiz',
  'viaje-raiz': 'viaje-raiz',
  'bitacora-raiz': 'bitacora-raiz',
  contacto: 'contacto',
  'politica-de-privacidad': 'politica-de-privacidad',
  'libro-de-reclamaciones': 'libro-de-reclamaciones',
};

export function resolvePageFromUrl(): AppRoute {
  if (typeof window === 'undefined') return 'home';

  // 1. Check legacy hash routes and form anchor links (#/personas, #formulario-organizaciones, etc.)
  const rawHash = window.location.hash.replace(/^#/, '').trim();
  if (rawHash) {
    if (rawHash === 'formulario-organizaciones' || rawHash.endsWith('#formulario-organizaciones')) {
      return 'organizaciones';
    }
    if (rawHash === 'formulario-personas' || rawHash.endsWith('#formulario-personas')) {
      return 'personas';
    }
    if (rawHash.startsWith('/')) {
      const mainHashPart = rawHash
        .replace(/^\/+/, '')
        .split('#')[0]
        .split('?')[0]
        .replace(/\/+$/, '');
      if (mainHashPart === '') return 'home';
      if (mainHashPart === 'formulario-organizaciones') return 'organizaciones';
      if (mainHashPart === 'formulario-personas') return 'personas';
      if (VALID_PAGES[mainHashPart]) {
        return VALID_PAGES[mainHashPart];
      }
      return 'not-found';
    }
  }

  // 2. Check clean HTML5 pathname (e.g. /, /metodo-raiz/, /viaje-raiz/, /mapa-raiz/)
  const cleanPathname = window.location.pathname.replace(/^\/+|\/+$/g, '');
  if (!cleanPathname) {
    return 'home';
  }

  if (VALID_PAGES[cleanPathname]) {
    return VALID_PAGES[cleanPathname];
  }

  return 'not-found';
}

function getAnchorTargetFromHash(): string | null {
  if (typeof window === 'undefined') return null;
  const rawHash = window.location.hash.replace(/^#/, '').trim();
  if (!rawHash) return null;
  if (rawHash === 'formulario-organizaciones' || rawHash.endsWith('formulario-organizaciones')) {
    return 'formulario-organizaciones';
  }
  if (rawHash === 'formulario-personas' || rawHash.endsWith('formulario-personas')) {
    return 'formulario-personas';
  }
  if (rawHash === 'formulario-mensaje' || rawHash.endsWith('formulario-mensaje')) {
    return 'formulario-mensaje';
  }
  if (rawHash === 'faqs' || rawHash.endsWith('faqs')) {
    return 'faqs';
  }
  return null;
}

export default function App() {
  const [currentPage, setCurrentPage] = useState<AppRoute>(resolvePageFromUrl);

  const handleNavigate = useCallback((page: PageId) => {
    setCurrentPage(page);
    if (typeof window !== 'undefined') {
      const newPath = page === 'home' ? '/' : `/${page}/`;
      const hashRoute = window.location.hash.replace(/^#\/?/, '').replace(/\/+$/, '');
      const callerJustSetMatchingHash =
        (page === 'home' && window.location.hash === '#/') || hashRoute === page;

      if (window.location.pathname !== newPath || window.location.hash !== '') {
        try {
          if (callerJustSetMatchingHash) {
            window.history.replaceState({ page }, '', newPath);
          } else {
            window.history.pushState({ page }, '', newPath);
          }
        } catch {
          window.location.hash = page === 'home' ? '#/' : `#/${page}`;
        }
      }
    }
  }, []);

  // Scroll to anchor on initial mount if present
  useEffect(() => {
    const anchor = getAnchorTargetFromHash();
    if (anchor) {
      setTimeout(() => {
        document.getElementById(anchor)?.scrollIntoView({ behavior: 'smooth' });
      }, 150);
    }
  }, []);

  // Sync on browser forward/back (popstate & hashchange)
  useEffect(() => {
    const handleRouteChange = () => {
      const page = resolvePageFromUrl();
      setCurrentPage(page);

      const anchor = getAnchorTargetFromHash();
      if (anchor) {
        setTimeout(() => {
          document.getElementById(anchor)?.scrollIntoView({ behavior: 'smooth' });
        }, 120);
      } else {
        window.scrollTo({ top: 0, behavior: 'instant' });
      }
    };

    window.addEventListener('popstate', handleRouteChange);
    window.addEventListener('hashchange', handleRouteChange);
    return () => {
      window.removeEventListener('popstate', handleRouteChange);
      window.removeEventListener('hashchange', handleRouteChange);
    };
  }, []);

  // Sync SEO Metadata in client hydration
  useEffect(() => {
    const setMetaTag = (selector: string, attr: string, value: string) => {
      let el = document.querySelector(selector);
      if (!el) {
        const tagName = selector.startsWith('link') ? 'link' : 'meta';
        el = document.createElement(tagName);
        if (tagName === 'meta') {
          const propMatch = selector.match(/property="([^"]+)"/);
          const nameMatch = selector.match(/name="([^"]+)"/);
          if (propMatch) el.setAttribute('property', propMatch[1]);
          if (nameMatch) el.setAttribute('name', nameMatch[1]);
        } else {
          const relMatch = selector.match(/rel="([^"]+)"/);
          if (relMatch) el.setAttribute('rel', relMatch[1]);
        }
        document.head.appendChild(el);
      }
      el.setAttribute(attr, value);
    };

    if (currentPage === 'not-found') {
      document.title = NOT_FOUND_METADATA.title;
      setMetaTag('meta[name="description"]', 'content', NOT_FOUND_METADATA.description);
      setMetaTag('meta[name="robots"]', 'content', 'noindex, follow');
      const canonicalEl = document.querySelector('link[rel="canonical"]');
      if (canonicalEl) canonicalEl.remove();
      setMetaTag('meta[property="og:title"]', 'content', NOT_FOUND_METADATA.title);
      setMetaTag('meta[property="og:description"]', 'content', NOT_FOUND_METADATA.description);
      setMetaTag('meta[property="og:url"]', 'content', `${SITE_URL}/404.html`);
      setMetaTag('meta[property="og:image"]', 'content', NOT_FOUND_METADATA.ogImage);
      setMetaTag('meta[name="twitter:title"]', 'content', NOT_FOUND_METADATA.title);
      setMetaTag('meta[name="twitter:description"]', 'content', NOT_FOUND_METADATA.description);
      setMetaTag('meta[name="twitter:image"]', 'content', NOT_FOUND_METADATA.ogImage);
      return;
    }

    const robotsMeta = document.querySelector('meta[name="robots"]');
    if (robotsMeta) robotsMeta.remove();

    const meta = PAGE_METADATA[currentPage] || PAGE_METADATA.home;
    document.title = meta.title;

    setMetaTag('meta[name="description"]', 'content', meta.description);
    setMetaTag('link[rel="canonical"]', 'href', meta.canonical);
    setMetaTag('meta[property="og:title"]', 'content', meta.title);
    setMetaTag('meta[property="og:description"]', 'content', meta.description);
    setMetaTag('meta[property="og:url"]', 'content', meta.canonical);
    setMetaTag('meta[property="og:image"]', 'content', meta.ogImage);
    setMetaTag('meta[property="og:image:secure_url"]', 'content', meta.ogImage);
    setMetaTag('meta[property="og:image:type"]', 'content', 'image/jpeg');
    setMetaTag('meta[property="og:image:width"]', 'content', '1200');
    setMetaTag('meta[property="og:image:height"]', 'content', '630');
    setMetaTag('meta[property="og:image:alt"]', 'content', OFFICIAL_OG_IMAGE_ALT);
    setMetaTag('meta[property="og:type"]', 'content', meta.ogType || 'website');
    setMetaTag('meta[property="og:site_name"]', 'content', 'RAÍZ · Anatolia Zapata');
    setMetaTag('meta[property="og:locale"]', 'content', 'es_PE');
    setMetaTag('meta[name="twitter:card"]', 'content', 'summary_large_image');
    setMetaTag('meta[name="twitter:title"]', 'content', meta.title);
    setMetaTag('meta[name="twitter:description"]', 'content', meta.description);
    setMetaTag('meta[name="twitter:image"]', 'content', meta.ogImage);
  }, [currentPage]);

  // Intercept internal same-origin links without custom onClick so SPA transitions stay instant
  const handleRootClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    const target = (e.target as HTMLElement | null)?.closest('a');
    if (!target || target.target === '_blank' || target.hasAttribute('download')) return;
    const href = target.getAttribute('href');
    if (!href || href.startsWith('http') || href.startsWith('mailto:') || href.startsWith('tel:')) {
      return;
    }
    if (href.startsWith('/')) {
      const clean = href.replace(/^\/+|\/+$/g, '').split('#')[0];
      if (!clean) {
        e.preventDefault();
        handleNavigate('home');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else if (VALID_PAGES[clean]) {
        e.preventDefault();
        handleNavigate(VALID_PAGES[clean]);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  };

  return (
    <div
      onClick={handleRootClick}
      className="min-h-screen flex flex-col bg-[#F2EBDD] text-[#363D28] font-sans antialiased selection:bg-[#363D28] selection:text-[#F2EBDD]"
    >
      {/* Primary Header with official horizontal logo and prominent CTA */}
      <Header
        currentPage={currentPage === 'not-found' ? 'home' : currentPage}
        onNavigate={handleNavigate}
      />

      {/* Main Content View with Semantic Structure */}
      <main id="contenido-principal" className="flex-1">
        {currentPage === 'home' && <HomePage onNavigate={handleNavigate} />}
        {currentPage === 'personas' && <PersonasPage onNavigate={handleNavigate} />}
        {currentPage === 'organizaciones' && <OrganizacionesPage onNavigate={handleNavigate} />}
        {currentPage === 'sobre-mi' && <SobreMiPage onNavigate={handleNavigate} />}
        {currentPage === 'metodo-raiz' && <MetodoRaizPage onNavigate={handleNavigate} />}
        {currentPage === 'cursos-retos' && <CursosRetosPage onNavigate={handleNavigate} />}
        {currentPage === 'mapa-raiz' && <MapaRaizPage onNavigate={handleNavigate} />}
        {currentPage === 'viaje-raiz' && <ViajeRaizPage onNavigate={handleNavigate} />}
        {currentPage === 'bitacora-raiz' && <BitacoraRaizPage onNavigate={handleNavigate} />}
        {currentPage === 'contacto' && <ContactoPage onNavigate={handleNavigate} />}
        {currentPage === 'politica-de-privacidad' && <PoliticaPrivacidadPage onNavigate={handleNavigate} />}
        {currentPage === 'libro-de-reclamaciones' && <LibroReclamacionesPage onNavigate={handleNavigate} />}
        {currentPage === 'not-found' && <NotFoundPage onNavigate={handleNavigate} />}
      </main>

      {/* Footer */}
      <Footer
        onNavigate={handleNavigate}
        currentPage={currentPage === 'not-found' ? 'home' : currentPage}
      />
    </div>
  );
}
