import React from 'react';
import { BrokerConfig } from '../types';
import {
  ShieldCheck,
  MapPin,
  FileCheck2,
  Compass,
  KeyRound,
  MessageCircle,
  ArrowUpRight,
} from 'lucide-react';
import { DEFAULT_BROKER_PHOTO } from '../services/firebaseService';

interface AboutSectionProps {
  config: BrokerConfig;
}

export const AboutSection: React.FC<AboutSectionProps> = ({ config }) => {
  const portraitSrc = config.brokerPhoto || DEFAULT_BROKER_PHOTO;
  const whatsappNumber = config.phone.replace(/\D/g, '');
  const contactUrl =
    config.whatsappConfirmed && whatsappNumber
      ? `https://wa.me/55${whatsappNumber}?text=Olá%20Decmar,%20gostaria%20de%20conversar%20sobre%20imóveis%20em%20Gramado%20e%20Canela.`
      : `tel:+55${whatsappNumber}`;

  const pillars = [
    {
      icon: ShieldCheck,
      title: 'Credenciamento Oficial',
      subtitle: config.creci,
      description:
        'Atuação regular e especializada no mercado imobiliário de médio e alto padrão em Gramado e Canela.',
    },
    {
      icon: FileCheck2,
      title: 'Segurança Documental',
      subtitle: 'Due Diligence Completa',
      description:
        'Conferência rigorosa de matrículas, certidões e contratos para tranquilidade absoluta em cada etapa.',
    },
    {
      icon: Compass,
      title: 'Seleção Sob Medida',
      subtitle: 'Visitas Privativas',
      description:
        'Roteiros personalizados nos melhores condomínios fechados e bairros nobres conforme seu objetivo patrimonial.',
    },
    {
      icon: KeyRound,
      title: 'Acompanhamento Integral',
      subtitle: 'Ponta a Ponta',
      description:
        'Assessoria próxima desde a prospecção inicial e negociação até a escritura e entrega das chaves.',
    },
  ];

  return (
    <section
      id="sobre"
      className="py-24 lg:py-32 px-6 lg:px-12 bg-[#FAF7F1] border-t border-[#EFE7DA]"
    >
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
        {/* Left: Free, unboxed full portrait photograph */}
        <div className="lg:col-span-5 flex flex-col items-center lg:items-start">
          <div className="w-full max-w-[520px]">
            <img
              src={portraitSrc}
              alt={`${config.name} - Corretor de Imóveis na Serra Gaúcha`}
              referrerPolicy="no-referrer"
              decoding="async"
              className="w-full h-auto block object-contain object-top shadow-[0_28px_60px_-28px_rgba(20,22,26,0.22)]"
            />

            {/* Minimal unboxed typographic caption directly on the editorial canvas */}
            <div className="mt-5 pt-4 border-t border-[#E5DCC8] flex flex-wrap items-center justify-between gap-2 text-xs uppercase tracking-[0.2em]">
              <span className="font-semibold text-[#14161A]">
                {config.name} · {config.creci}
              </span>
              <span className="text-[#A9743F] flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5" />
                <span>Gramado &amp; Canela, RS</span>
              </span>
            </div>
          </div>
        </div>

        {/* Right: Executive Bio, Authority Metrics & Pillars */}
        <div className="lg:col-span-7 flex flex-col justify-center space-y-8">
          <div className="space-y-3">
            <div className="text-xs uppercase tracking-[0.25em] text-[#A9743F] font-semibold">
              Corretor Titular · Serra Gaúcha
            </div>
            <h2 className="font-serif-display text-4xl lg:text-5xl font-normal text-[#14161A] leading-[1.08] [text-wrap:balance]">
              Compromisso, transparência e{' '}
              <span className="italic text-[#A9743F]">atendimento exclusivo</span>
            </h2>
          </div>

          <blockquote className="border-l-2 border-[#A9743F] pl-5 font-serif-display italic text-xl sm:text-2xl text-[#14161A] leading-snug">
            &ldquo;O protagonista é sempre o cliente — cada patrimônio exige escuta ativa, clareza técnica e condução discreta.&rdquo;
          </blockquote>

          <p className="text-base sm:text-lg text-[#59534A] font-light leading-relaxed max-w-[65ch]">
            {config.bio}
          </p>

          {/* Authority Metrics Strip */}
          <div className="grid grid-cols-3 border-y border-[#E5DCC8] py-5 gap-4 tabular-nums">
            <div>
              <div className="font-serif-display text-2xl sm:text-3xl font-semibold text-[#14161A]">
                11+ Anos
              </div>
              <div className="text-[11px] uppercase tracking-[0.16em] text-[#8A8378] mt-1">
                Mercado Serrano
              </div>
            </div>
            <div className="border-l border-[#E5DCC8] pl-4">
              <div className="font-serif-display text-2xl sm:text-3xl font-semibold text-[#A9743F]">
                {config.creci}
              </div>
              <div className="text-[11px] uppercase tracking-[0.16em] text-[#8A8378] mt-1">
                Registro Oficial
              </div>
            </div>
            <div className="border-l border-[#E5DCC8] pl-4">
              <div className="font-serif-display text-2xl sm:text-3xl font-semibold text-[#14161A]">
                Direto
              </div>
              <div className="text-[11px] uppercase tracking-[0.16em] text-[#8A8378] mt-1">
                Sem Intermediários
              </div>
            </div>
          </div>

          {/* 4-Pillar Advisory Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {pillars.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="bg-[#FFFDF9] border border-[#E5DCC8] p-5 space-y-2 hover:border-[#A9743F] transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-[#A9743F] font-semibold text-[11px] uppercase tracking-[0.16em]">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{pillar.title}</span>
                    </div>
                  </div>
                  <div className="font-serif-display text-xl font-medium text-[#14161A]">
                    {pillar.subtitle}
                  </div>
                  <p className="text-xs text-[#6B655B] leading-relaxed">
                    {pillar.description}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Executive Actions & Optional Signature */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 pt-2">
            <div className="flex flex-wrap items-center gap-4">
              <a
                href={contactUrl}
                target={config.whatsappConfirmed ? '_blank' : undefined}
                rel={config.whatsappConfirmed ? 'noopener noreferrer' : undefined}
                className="btn-fx inline-flex items-center gap-2.5 bg-[#14424A] text-white px-7 py-4 rounded-full text-xs uppercase tracking-[0.2em] font-semibold hover:bg-[#14161A] shadow-sm"
              >
                <MessageCircle className="w-4 h-4 text-[#D4AF37]" />
                <span>Agendar Conversa Direta</span>
              </a>

              <a
                href="#imoveis"
                className="btn-fx inline-flex items-center gap-1.5 border border-[#E5DCC8] bg-[#FFFDF9] px-6 py-4 rounded-full text-xs uppercase tracking-[0.18em] font-semibold text-[#14161A] hover:text-[#A9743F] hover:border-[#A9743F]"
              >
                <span>Ver Imóveis Selecionados</span>
                <ArrowUpRight className="w-4 h-4 text-[#A9743F]" />
              </a>
            </div>

            {config.signatureUrl && (
              <img
                src={config.signatureUrl}
                alt={`Assinatura ${config.name}`}
                decoding="async"
                className="h-12 object-contain"
              />
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
