import React from 'react';
import { PageId } from '../data/content';

interface ConsentCheckboxesProps {
  idPrefix: string;
  privacyChecked: boolean;
  onPrivacyChange: (checked: boolean) => void;
  privacyError?: string;
  marketingChecked: boolean;
  onMarketingChange: (checked: boolean) => void;
  disabled?: boolean;
  onNavigate?: (page: PageId) => void;
  variant?: 'compact' | 'boxed';
}

export default function ConsentCheckboxes({
  idPrefix,
  privacyChecked,
  onPrivacyChange,
  privacyError,
  marketingChecked,
  onMarketingChange,
  disabled = false,
  onNavigate,
  variant = 'compact',
}: ConsentCheckboxesProps) {
  const privacyId = `${idPrefix}-privacy-consent`;
  const privacyErrorId = `${idPrefix}-privacy-error`;
  const marketingId = `${idPrefix}-marketing-consent`;

  const handleOpenPolicy = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    if (onNavigate) {
      onNavigate('politica-de-privacidad');
    } else {
      window.history.pushState(null, '', '/politica-de-privacidad/');
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const containerClass =
    variant === 'boxed'
      ? 'rounded-xl bg-[#F2EBDD]/65 border border-[#363D28]/14 p-3.5 sm:p-4 space-y-3'
      : 'space-y-3 pt-1';

  return (
    <div className={containerClass}>
      {/* 1. Consentimiento obligatorio de Política de Privacidad */}
      <div>
        <label
          htmlFor={privacyId}
          className="flex items-start gap-2.5 cursor-pointer select-none"
        >
          <input
            id={privacyId}
            type="checkbox"
            checked={privacyChecked}
            onChange={(e) => onPrivacyChange(e.target.checked)}
            disabled={disabled}
            aria-invalid={Boolean(privacyError)}
            aria-describedby={privacyError ? privacyErrorId : undefined}
            className="mt-0.5 h-4 w-4 rounded border-[#363D28]/35 text-[#363D28] accent-[#363D28] focus:ring-[#363D28] cursor-pointer shrink-0"
          />
          <span className="text-xs sm:text-[13px] font-sans text-[#363D28] leading-snug">
            He leído y acepto la{' '}
            <a
              href="/politica-de-privacidad/"
              onClick={handleOpenPolicy}
              className="text-[#222719] font-semibold underline underline-offset-2 hover:text-[#4E5A38] transition-colors"
            >
              Política de Privacidad
            </a>{' '}
            para el tratamiento de mis datos con el fin de atender mi consulta.{' '}
            <span className="text-[#9E2A2B]" aria-hidden="true">
              *
            </span>
          </span>
        </label>
        {privacyError && (
          <p
            id={privacyErrorId}
            role="alert"
            className="mt-1.5 text-xs text-red-700 font-sans pl-6.5"
          >
            {privacyError}
          </p>
        )}
      </div>

      {/* 2. Consentimiento opcional e independiente de comunicaciones comerciales */}
      <div className="pt-2 border-t border-[#363D28]/10">
        <label
          htmlFor={marketingId}
          className="flex items-start gap-2.5 cursor-pointer select-none"
        >
          <input
            id={marketingId}
            type="checkbox"
            checked={marketingChecked}
            onChange={(e) => onMarketingChange(e.target.checked)}
            disabled={disabled}
            className="mt-0.5 h-4 w-4 rounded border-[#363D28]/35 text-[#363D28] accent-[#363D28] focus:ring-[#363D28] cursor-pointer shrink-0"
          />
          <span className="text-xs sm:text-[13px] font-sans text-[#363D28]/90 leading-snug">
            Quiero recibir reflexiones, novedades y recursos de RAÍZ por correo (opcional).
            <span className="block text-[11px] text-[#463F37] mt-0.5">
              No es obligatorio para consultar ni para coordinar tu sesión.
            </span>
          </span>
        </label>
      </div>
    </div>
  );
}
