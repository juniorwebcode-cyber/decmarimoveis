import React from 'react';
import { BrokerConfig } from '../types';

interface FloatingSocialButtonsProps {
  config: BrokerConfig;
}

export const OfficialInstagramIcon: React.FC<{ className?: string }> = ({
  className = 'w-6 h-6',
}) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <defs>
      <radialGradient id="igGrad" cx="30%" cy="107%" r="150%">
        <stop offset="0%" stopColor="#FDF497" />
        <stop offset="10%" stopColor="#FDF497" />
        <stop offset="45%" stopColor="#FD5949" />
        <stop offset="65%" stopColor="#D6249F" />
        <stop offset="90%" stopColor="#285AEB" />
      </radialGradient>
    </defs>
    <rect x="2" y="2" width="20" height="20" rx="5.5" fill="url(#igGrad)" />
    <rect
      x="5.5"
      y="5.5"
      width="13"
      height="13"
      rx="3.6"
      stroke="white"
      strokeWidth="1.7"
    />
    <circle cx="12" cy="12" r="3.1" stroke="white" strokeWidth="1.7" />
    <circle cx="16.2" cy="7.8" r="1" fill="white" />
  </svg>
);

export const OfficialWhatsAppIcon: React.FC<{ className?: string }> = ({
  className = 'w-6 h-6',
}) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M12 2C6.477 2 2 6.477 2 12c0 1.89.525 3.658 1.438 5.168L2.2 21.8l4.756-1.21A9.95 9.95 0 0 0 12 22c5.523 0 10-4.477 10-10S17.523 2 12 2Z"
      fill="#25D366"
    />
    <path
      d="M16.95 14.37c-.27-.14-1.6-.79-1.85-.88-.25-.09-.43-.14-.61.14-.18.27-.7.88-.86 1.06-.16.18-.32.2-.59.07-.27-.14-1.15-.42-2.19-1.35-.81-.72-1.36-1.61-1.52-1.88-.16-.27-.02-.42.12-.55.12-.12.27-.32.41-.48.14-.16.18-.27.27-.45.09-.18.05-.34-.02-.48-.07-.14-.61-1.47-.84-2.01-.22-.53-.44-.46-.61-.47h-.52c-.18 0-.48.07-.73.34-.25.27-.96.94-.96 2.29 0 1.35.98 2.65 1.12 2.83.14.18 1.93 2.95 4.68 4.13.65.28 1.16.45 1.56.57.65.21 1.25.18 1.72.11.52-.08 1.6-.65 1.83-1.28.23-.63.23-1.17.16-1.28-.07-.11-.25-.18-.52-.32Z"
      fill="white"
    />
  </svg>
);

export const FloatingSocialButtons: React.FC<FloatingSocialButtonsProps> = ({
  config,
}) => {
  const whatsappNumber = config.phone.replace(/\D/g, '');
  const whatsappUrl =
    config.whatsappConfirmed && whatsappNumber
      ? `https://wa.me/55${whatsappNumber}?text=Olá%20Decmar,%20vim%20pelo%20site%20e%20gostaria%20de%20conversar%20sobre%20imóveis%20em%20Gramado%20e%20Canela.`
      : `tel:+55${whatsappNumber}`;

  const instagramUrl =
    config.instagramUrl || 'https://www.instagram.com/gramadoecanelaimoveis/';

  return (
    <div
      className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 flex flex-col items-end gap-3"
      aria-label="Canais sociais diretos"
    >
      {/* Official Instagram Floating Pill Button */}
      <a
        href={instagramUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Instagram oficial"
        className="group btn-fx inline-flex items-center gap-2.5 bg-[#FFFDF9] border border-[#E5DCC8] rounded-full p-2.5 sm:pl-3.5 sm:pr-4 sm:py-2.5 shadow-[0_14px_30px_-10px_rgba(20,22,26,0.22)] hover:border-[#A9743F]"
      >
        <span className="hidden md:inline text-[11px] uppercase tracking-[0.14em] font-semibold text-[#14161A] group-hover:text-[#A9743F] transition-colors">
          Instagram
        </span>
        <OfficialInstagramIcon className="w-7 h-7 shrink-0" />
      </a>

      {/* Official WhatsApp Floating Pill Button */}
      <a
        href={whatsappUrl}
        target={config.whatsappConfirmed ? '_blank' : undefined}
        rel={config.whatsappConfirmed ? 'noopener noreferrer' : undefined}
        aria-label="WhatsApp oficial"
        className="group btn-fx inline-flex items-center gap-2.5 bg-[#FFFDF9] border border-[#E5DCC8] rounded-full p-2.5 sm:pl-3.5 sm:pr-4 sm:py-2.5 shadow-[0_14px_30px_-10px_rgba(20,22,26,0.25)] hover:border-[#25D366]"
      >
        <span className="hidden md:inline text-[11px] uppercase tracking-[0.14em] font-semibold text-[#14161A] group-hover:text-[#14424A] transition-colors">
          WhatsApp
        </span>
        <OfficialWhatsAppIcon className="w-7 h-7 shrink-0" />
      </a>
    </div>
  );
};
