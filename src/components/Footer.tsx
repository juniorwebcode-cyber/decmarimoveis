import React, { useState } from 'react';
import { BrokerConfig } from '../types';
import { Lock, Instagram, MessageCircle, X } from 'lucide-react';
import { BrandLogoMark } from './BrandLogoMark';

interface FooterProps {
  config: BrokerConfig;
  onOpenAdmin: () => void;
}

export const Footer: React.FC<FooterProps> = ({ config, onOpenAdmin }) => {
  const [privacyOpen, setPrivacyOpen] = useState(false);

  const whatsappNumber = config.phone.replace(/\D/g, '');
  const contactUrl =
    config.whatsappConfirmed && whatsappNumber
      ? `https://wa.me/55${whatsappNumber}`
      : `tel:+55${whatsappNumber}`;

  return (
    <footer className="bg-[#F2ECE0] text-[#14161A] pt-20 pb-12 px-6 lg:px-12 border-t border-[#E5DCC8]">
      <div className="max-w-7xl mx-auto space-y-16">
        {/* Signature Header */}
        <div className="border-b border-[#DED4C0] pb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <div className="flex items-center gap-4 sm:gap-5">
              {config.logoUrl ? (
                <img
                  src={config.logoUrl}
                  alt=""
                  decoding="async"
                  className="h-14 sm:h-16 w-auto object-contain shrink-0"
                />
              ) : (
                <BrandLogoMark className="w-12 h-12 sm:w-16 sm:h-16 shrink-0" />
              )}
              <div
                className="font-serif-display font-light text-[#14161A] tracking-tight leading-none"
                style={{ fontSize: 'clamp(2.2rem, 5.5vw, 4.8rem)' }}
              >
                {config.name.toUpperCase()}
              </div>
            </div>
            <div className="text-xs uppercase tracking-[0.24em] text-[#A9743F] mt-3 font-semibold">
              Imóveis de Médio e Alto Padrão · Gramado e Canela · {config.creci}
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenAdmin}
            className="btn-fx inline-flex items-center space-x-2 bg-[#FFFDF9] border border-[#DED4C0] px-5 py-2.5 rounded-full text-xs uppercase tracking-[0.2em] text-[#59534A] hover:border-[#A9743F] hover:text-[#14161A] cursor-pointer self-start md:self-auto"
          >
            <Lock className="w-3.5 h-3.5 text-[#A9743F]" />
            <span>Admin</span>
          </button>
        </div>

        {/* Columns Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 text-sm text-[#59534A]">
          <div className="space-y-3 md:col-span-2">
            <h4 className="font-serif-display text-xl text-[#14161A] font-medium">
              Atuação na Serra Gaúcha
            </h4>
            <p className="font-light text-[#59534A] max-w-md leading-relaxed">
              {config.experience}. Atendimento próximo, transparente e personalizado para quem busca imóveis exclusivos em Gramado e Canela.
            </p>
          </div>

          <div className="space-y-3">
            <h4 className="font-serif-display text-xl text-[#14161A] font-medium">
              Contato Direto
            </h4>
            <ul className="space-y-2 font-light">
              <li>{config.phone}</li>
              {config.email && <li>{config.email}</li>}
              <li>{config.address}</li>
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="font-serif-display text-xl text-[#14161A] font-medium">
              Canais Oficiais
            </h4>
            <div className="flex items-center space-x-3 pt-1">
              <a
                href={config.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-fx p-3 rounded-full bg-[#FFFDF9] border border-[#DED4C0] hover:border-[#A9743F] text-[#14161A]"
                aria-label="Instagram oficial"
              >
                <Instagram className="w-5 h-5 text-[#A9743F]" />
              </a>
              <a
                href={contactUrl}
                target={config.whatsappConfirmed ? '_blank' : undefined}
                rel={config.whatsappConfirmed ? 'noopener noreferrer' : undefined}
                className="btn-fx p-3 rounded-full bg-[#FFFDF9] border border-[#DED4C0] hover:border-[#A9743F] text-[#14161A]"
                aria-label="WhatsApp ou telefone"
              >
                <MessageCircle className="w-5 h-5 text-[#14424A]" />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="pt-8 border-t border-[#DED4C0] flex flex-col sm:flex-row items-center justify-between text-xs text-[#6B655B] gap-4">
          <div>
            © {new Date().getFullYear()} {config.name} ({config.creci}). Todos os direitos reservados.
          </div>
          <button
            type="button"
            onClick={() => setPrivacyOpen(true)}
            className="underline decoration-[#A9743F]/50 hover:text-[#14161A] transition-colors cursor-pointer"
          >
            Política de Privacidade (LGPD)
          </button>
        </div>
      </div>

      {/* LGPD Privacy Notice Modal */}
      {privacyOpen && (
        <div className="fixed inset-0 z-50 bg-[#14161A]/70 flex items-center justify-center p-6">
          <div className="bg-[#FFFDF9] border border-[#E5DCC8] max-w-lg w-full p-8 space-y-4 shadow-xl relative">
            <button
              type="button"
              onClick={() => setPrivacyOpen(false)}
              className="absolute right-4 top-4 p-2 text-[#6B655B] hover:text-[#14161A] cursor-pointer"
              aria-label="Fechar política de privacidade"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="font-serif-display text-2xl text-[#14161A]">
              Política de Privacidade e LGPD
            </h3>
            <p className="text-sm text-[#59534A] leading-relaxed">
              Os dados enviados através dos formulários de contato e agendamento de visitas são utilizados exclusivamente para atendimento personalizado por {config.name} ({config.creci}) referente aos imóveis de interesse.
            </p>
            <p className="text-sm text-[#59534A] leading-relaxed">
              Não compartilhamos informações pessoais com terceiros sem autorização. Você pode solicitar a atualização ou exclusão dos seus dados a qualquer momento pelo telefone {config.phone}.
            </p>
          </div>
        </div>
      )}
    </footer>
  );
};
