import React, { useState, useEffect } from 'react';
import { BrokerConfig } from '../types';
import { MessageCircle, Menu, X, Lock, Phone } from 'lucide-react';
import { BrandLogoMark } from './BrandLogoMark';

interface NavbarProps {
  config: BrokerConfig;
  onOpenAdmin: () => void;
  activeSection: string;
  setActiveSection: (sec: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  config,
  onOpenAdmin,
  activeSection,
  setActiveSection,
}) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          setScrolled(window.scrollY > 40);
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleNavClick = (id: string) => {
    setActiveSection(id);
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const whatsappNumber = config.phone.replace(/\D/g, '');
  const contactUrl =
    config.whatsappConfirmed && whatsappNumber
      ? `https://wa.me/55${whatsappNumber}?text=Olá%20Decmar,%20vi%20seu%20site%20e%20gostaria%20de%20mais%20informações.`
      : `tel:+55${whatsappNumber}`;

  const navItems = [
    { id: 'portfolio', label: 'Imóveis' },
    { id: 'empreendimentos', label: 'Empreendimentos' },
    { id: 'regioes', label: 'Regiões' },
    { id: 'assessoria', label: 'Assessoria' },
    { id: 'sobre', label: 'Sobre' },
    { id: 'atendimento', label: 'Contato' },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-200 ${
        scrolled
          ? 'bg-[#FAF7F1] border-b border-[#E5DCC8] py-3.5 shadow-sm'
          : 'bg-[#FAF7F1]/90 py-4'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-12 flex items-center justify-between gap-8">
        {/* Zone 1: Transparent Emblem + Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNavClick('hero')}
          className="inline-flex items-center gap-3 group cursor-pointer whitespace-nowrap shrink-0"
        >
          {config.logoUrl ? (
            <img
              src={config.logoUrl}
              alt=""
              decoding="async"
              className="h-9 w-auto object-contain shrink-0"
            />
          ) : (
            <BrandLogoMark className="w-9 h-9 shrink-0 transition-transform duration-300 group-hover:scale-105" />
          )}
          <span className="font-serif-display text-2xl lg:text-[26px] font-semibold tracking-[0.06em] text-[#14161A] group-hover:text-[#A9743F] transition-colors">
            {config.name.toUpperCase()}
          </span>
        </button>

        {/* Zone 2: Clean Single-Line Nav Links */}
        <nav
          aria-label="Navegação principal"
          className="hidden lg:flex items-center gap-7 text-xs uppercase tracking-[0.16em] font-medium text-[#14161A]"
        >
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              className={`group relative py-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                activeSection === item.id ? 'text-[#A9743F]' : 'hover:text-[#A9743F]'
              }`}
            >
              <span>{item.label}</span>
              <span
                className={`absolute left-0 bottom-0 h-[1px] bg-[#A9743F] transition-all duration-200 ${
                  activeSection === item.id ? 'w-full' : 'w-0 group-hover:w-full'
                }`}
              />
            </button>
          ))}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href={contactUrl}
            target={config.whatsappConfirmed ? '_blank' : undefined}
            rel={config.whatsappConfirmed ? 'noopener noreferrer' : undefined}
            className="btn-fx hidden sm:inline-flex items-center gap-2 bg-[#14424A] text-white px-6 py-2.5 rounded-full text-xs uppercase tracking-[0.16em] font-medium hover:bg-[#14161A] shadow-sm whitespace-nowrap shrink-0"
          >
            {config.whatsappConfirmed ? (
              <MessageCircle className="w-3.5 h-3.5 text-[#D4AF37]" />
            ) : (
              <Phone className="w-3.5 h-3.5 text-[#D4AF37]" />
            )}
            <span>{config.whatsappConfirmed ? 'WhatsApp' : 'Falar com Decmar'}</span>
          </a>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label={mobileMenuOpen ? 'Fechar menu' : 'Abrir menu'}
            className="btn-fx lg:hidden p-2.5 min-w-[44px] min-h-[44px] rounded-full border border-[#E5DCC8] bg-[#FFFDF9] flex items-center justify-center text-[#14161A] cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#FAF7F1] border-b border-[#E5DCC8] px-6 py-5 flex flex-col space-y-1 shadow-lg">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              className="text-left text-xs uppercase tracking-[0.2em] font-medium py-3.5 min-h-[44px] border-b border-[#EFE7DA] text-[#14161A] hover:text-[#A9743F] transition-colors"
            >
              {item.label}
            </button>
          ))}
          <div className="pt-4 flex items-center justify-between gap-3">
            <a
              href={contactUrl}
              target={config.whatsappConfirmed ? '_blank' : undefined}
              rel={config.whatsappConfirmed ? 'noopener noreferrer' : undefined}
              className="btn-fx flex-1 inline-flex items-center justify-center gap-2 bg-[#14424A] text-white py-3.5 rounded-full text-xs uppercase tracking-[0.18em] font-medium"
            >
              <MessageCircle className="w-4 h-4 text-[#D4AF37]" />
              <span>{config.whatsappConfirmed ? 'WhatsApp' : 'Ligar'}</span>
            </a>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenAdmin();
              }}
              className="btn-fx inline-flex items-center gap-1.5 px-5 py-3.5 rounded-full border border-[#E5DCC8] text-xs uppercase tracking-widest text-[#6B655B]"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Admin</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
