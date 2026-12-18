import { PageId } from '../data/content';
import { ArrowLeft, Compass, Map, Sparkles, Mail } from 'lucide-react';

interface NotFoundPageProps {
  onNavigate: (page: PageId) => void;
}

export default function NotFoundPage({ onNavigate }: NotFoundPageProps) {
  const goTo = (page: PageId, e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    onNavigate(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section className="bg-[#FAF5EE] text-[#222918] min-h-[75vh] flex items-center justify-center pt-32 pb-20 px-5 sm:px-8">
      <div className="max-w-2xl mx-auto text-center space-y-6">
        <div className="inline-block bg-[#D3E07C] text-[#222918] text-xs font-black uppercase tracking-widest px-4 py-1.5 rounded-full">
          Error 404
        </div>

        <h1 className="text-3xl sm:text-5xl font-black uppercase tracking-tight text-[#222918] leading-tight">
          No encontramos esta página.
        </h1>

        <p className="text-base sm:text-lg text-[#363D28]/85 leading-relaxed max-w-xl mx-auto">
          Es posible que el enlace haya cambiado o que la dirección esté mal escrita. Puedes volver al inicio o continuar explorando los espacios de RAÍZ.
        </p>

        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
          <a
            href="/"
            onClick={(e) => goTo('home', e)}
            className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-[#5A6836] hover:bg-[#222918] text-[#FAF7F2] font-bold text-xs sm:text-sm uppercase tracking-wider shadow-sm transition-colors w-full sm:w-auto"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Volver al inicio</span>
          </a>

          <a
            href="/mapa-raiz/"
            onClick={(e) => goTo('mapa-raiz', e)}
            className="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-full border border-[#363D28]/30 hover:border-[#363D28] hover:bg-[#363D28]/5 text-[#222918] font-bold text-xs sm:text-sm uppercase tracking-wider transition-colors w-full sm:w-auto"
          >
            <Map className="w-4 h-4" aria-hidden="true" />
            <span>Explorar Mapa RAÍZ</span>
          </a>
        </div>

        <nav
          aria-label="Enlaces útiles de RAÍZ"
          className="pt-8 border-t border-[#363D28]/12 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-sm font-medium text-[#363D28]"
        >
          <a
            href="/metodo-raiz/"
            onClick={(e) => goTo('metodo-raiz', e)}
            className="inline-flex items-center gap-1.5 hover:text-[#5A6836] underline underline-offset-4"
          >
            <Compass className="w-4 h-4" aria-hidden="true" />
            <span>Método RAÍZ</span>
          </a>
          <a
            href="/viaje-raiz/"
            onClick={(e) => goTo('viaje-raiz', e)}
            className="inline-flex items-center gap-1.5 hover:text-[#5A6836] underline underline-offset-4"
          >
            <Sparkles className="w-4 h-4" aria-hidden="true" />
            <span>Viaje RAÍZ</span>
          </a>
          <a
            href="/agenda/"
            onClick={(e) => goTo('agenda', e)}
            className="inline-flex items-center gap-1.5 hover:text-[#5A6836] underline underline-offset-4"
          >
            <span>Sesión de claridad</span>
          </a>
          <a
            href="/contacto/"
            onClick={(e) => goTo('contacto', e)}
            className="inline-flex items-center gap-1.5 hover:text-[#5A6836] underline underline-offset-4"
          >
            <Mail className="w-4 h-4" aria-hidden="true" />
            <span>Contacto</span>
          </a>
        </nav>
      </div>
    </section>
  );
}
