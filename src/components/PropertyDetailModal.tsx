import React, { useState, useEffect, useRef } from 'react';
import { Property, BrokerConfig } from '../types';
import {
  X,
  ArrowLeft,
  MapPin,
  MessageCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Video,
  Maximize2,
  Share2,
  Check,
  BedDouble,
  Bath,
  Car,
  Maximize,
  Calendar,
  ShieldCheck,
  Calculator,
  Camera,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { GENERATED_PROPERTY_PHOTOS } from '../services/firebaseService';

interface PropertyDetailModalProps {
  property: Property;
  allProperties?: Property[];
  config: BrokerConfig;
  onClose: () => void;
  onSelectProperty?: (property: Property) => void;
  onLeadSubmit: (lead: {
    name: string;
    phone: string;
    email: string;
    message: string;
    interestType: string;
    propertyId: string;
    propertyName: string;
    sourcePage: string;
  }) => void;
}

export const PropertyDetailModal: React.FC<PropertyDetailModalProps> = ({
  property,
  allProperties = [],
  config,
  onClose,
  onSelectProperty,
  onLeadSubmit,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLDivElement>(null);

  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxZoomed, setLightboxZoomed] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // Financial Simulator State (Illustrative)
  const [downPaymentPct, setDownPaymentPct] = useState(30);
  const [years, setYears] = useState(20);
  const [annualRate, setAnnualRate] = useState(9.9);

  // Lead Form State
  const [leadName, setLeadName] = useState('');
  const [leadPhone, setLeadPhone] = useState('');
  const [leadEmail, setLeadEmail] = useState('');
  const [visitPeriod, setVisitPeriod] = useState('Manhã (09h - 12h)');
  const [leadMsg, setLeadMsg] = useState('');
  const [lgpdAccepted, setLgpdAccepted] = useState(true);
  const [submitted, setSubmitted] = useState(false);

  const photos =
    property.photos.length > 0
      ? property.photos
      : [
          {
            id: 'fallback',
            originalUrl: '',
            publicUrl: GENERATED_PROPERTY_PHOTOS.exterior,
            watermarked: false,
            isCover: true,
            order: 0,
          },
        ];

  useEffect(() => {
    setActivePhotoIdx(0);
    setSubmitted(false);
    setLightboxOpen(false);
    setLightboxZoomed(false);
    if (containerRef.current) {
      containerRef.current.scrollTop = 0;
    }
  }, [property.id]);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (lightboxOpen) {
          setLightboxOpen(false);
          setLightboxZoomed(false);
        } else {
          onClose();
        }
      } else if (e.key === 'ArrowLeft' && photos.length > 1) {
        setActivePhotoIdx((prev) => (prev === 0 ? photos.length - 1 : prev - 1));
      } else if (e.key === 'ArrowRight' && photos.length > 1) {
        setActivePhotoIdx((prev) => (prev === photos.length - 1 ? 0 : prev + 1));
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [lightboxOpen, onClose, photos.length]);

  const formattedPrice =
    property.price !== null
      ? new Intl.NumberFormat('pt-BR', {
          style: 'currency',
          currency: 'BRL',
          maximumFractionDigits: 0,
        }).format(property.price)
      : 'Sob consulta';

  const typeLabel =
    property.type === 'casa'
      ? 'Residência em Condomínio'
      : property.type === 'apartamento'
      ? 'Apartamento de Alto Padrão'
      : property.type === 'terreno'
      ? 'Terreno / Lote'
      : property.type === 'rural'
      ? 'Área Rural / Chácara'
      : property.type;

  const whatsappNumber = config.phone.replace(/\D/g, '');
  const contactUrl =
    config.whatsappConfirmed && whatsappNumber
      ? `https://wa.me/55${whatsappNumber}?text=Olá%20Decmar,%20gostaria%20de%20receber%20o%20dossiê%20completo%20e%20agendar%20uma%20visita%20no%20imóvel%20${property.code}%20-%20${encodeURIComponent(
          property.title
        )}`
      : `tel:+55${whatsappNumber}`;

  const handleCopyShare = async () => {
    const shareText = `${property.title} (${property.code}) - ${property.neighborhood}, ${property.city} | ${config.name} (${config.creci})`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: property.title,
          text: shareText,
          url: window.location.href,
        });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(`${shareText} - ${window.location.href}`);
        setCopiedLink(true);
        setTimeout(() => setCopiedLink(false), 2500);
      }
    } catch {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!lgpdAccepted) return;
    onLeadSubmit({
      name: leadName,
      phone: leadPhone,
      email: leadEmail,
      message: `${visitPeriod ? `[Período: ${visitPeriod}] ` : ''}${
        leadMsg || 'Solicito agendamento de visita privada e mais informações.'
      }`,
      interestType: 'Visita Privada / Dossiê',
      propertyId: property.id,
      propertyName: `${property.code} - ${property.title}`,
      sourcePage: `Dossiê ${property.code}`,
    });
    setSubmitted(true);
  };

  // Financial calculation (Price table estimate)
  const priceValue = property.price || 0;
  const downPaymentValue = Math.round((priceValue * downPaymentPct) / 100);
  const financedValue = Math.max(0, priceValue - downPaymentValue);
  const monthlyRate = annualRate / 100 / 12;
  const months = years * 12;
  const monthlyInstallment =
    financedValue > 0 && monthlyRate > 0
      ? Math.round(
          (financedValue * (monthlyRate * Math.pow(1 + monthlyRate, months))) /
            (Math.pow(1 + monthlyRate, months) - 1)
        )
      : 0;

  const formatBRL = (val: number) =>
    new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      maximumFractionDigits: 0,
    }).format(val);

  const similarProperties = allProperties
    .filter((p) => p.id !== property.id && p.status === 'publicado')
    .slice(0, 3);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-50 bg-[#FAF7F1] overflow-y-auto text-[#14161A]"
      role="dialog"
      aria-modal="true"
      aria-label={`Dossiê do imóvel ${property.title}`}
    >
      {/* Top Sticky Editorial Navigation Bar */}
      <header className="sticky top-0 z-40 bg-[#FAF7F1] border-b border-[#E5DCC8] px-4 sm:px-8 lg:px-12 py-3.5">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onClose}
            className="btn-fx inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] font-semibold text-[#14161A] hover:text-[#A9743F] bg-[#FFFDF9] border border-[#E5DCC8] hover:border-[#A9743F] rounded-full px-4 py-2 cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-4 h-4 text-[#A9743F]" />
            <span>Voltar ao Portfólio</span>
          </button>

          {/* Center Anchor Links on Desktop */}
          <nav className="hidden lg:flex items-center gap-7 text-[11px] uppercase tracking-[0.18em] text-[#6B655B] font-medium">
            <button
              type="button"
              onClick={() => scrollToSection('dossier-gallery')}
              className="hover:text-[#14161A] transition-colors cursor-pointer"
            >
              Galeria
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('dossier-specs')}
              className="hover:text-[#14161A] transition-colors cursor-pointer"
            >
              Especificações
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('dossier-details')}
              className="hover:text-[#14161A] transition-colors cursor-pointer"
            >
              Memorial
            </button>
            {property.price !== null && (
              <button
                type="button"
                onClick={() => scrollToSection('dossier-simulator')}
                className="hover:text-[#14161A] transition-colors cursor-pointer"
              >
                Simulação
              </button>
            )}
          </nav>

          {/* Right Quick Actions */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleCopyShare}
              className="btn-fx inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#E5DCC8] bg-[#FFFDF9] text-[11px] uppercase tracking-[0.16em] text-[#59534A] hover:border-[#A9743F] hover:text-[#14161A] cursor-pointer"
            >
              {copiedLink ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-700" />
                  <span className="hidden sm:inline">Link copiado</span>
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5 text-[#A9743F]" />
                  <span className="hidden sm:inline">Compartilhar</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar apresentação"
              className="btn-fx p-2.5 min-w-[40px] min-h-[40px] rounded-full flex items-center justify-center bg-[#FFFDF9] border border-[#E5DCC8] text-[#14161A] hover:bg-[#14161A] hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Dossier Body */}
      <main className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 pt-8 pb-28 lg:pb-20 space-y-12">
        {/* 1. Editorial Property Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#E5DCC8] pb-8">
          <div className="space-y-3 max-w-3xl">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs uppercase tracking-[0.22em] text-[#A9743F] font-semibold">
              <span>{property.purpose === 'venda' ? 'Venda' : 'Locação'}</span>
              <span aria-hidden="true">·</span>
              <span>{typeLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#14161A]">{property.code}</span>
            </div>

            <h1
              className="font-serif-display font-normal text-[#14161A] leading-[1.06] [text-wrap:balance]"
              style={{ fontSize: 'clamp(2rem, 4.2vw, 3.6rem)' }}
            >
              {property.title}
            </h1>

            <div className="flex items-center gap-2 text-sm text-[#59534A]">
              <MapPin className="w-4 h-4 text-[#A9743F] shrink-0" />
              <span>
                {property.neighborhood} · {property.city}, Serra Gaúcha — RS
              </span>
            </div>
          </div>

          <div className="lg:text-right space-y-1 shrink-0">
            <div className="text-[11px] uppercase tracking-[0.2em] text-[#8A8378] font-semibold">
              Valor de Investimento
            </div>
            <div className="font-serif-display text-4xl lg:text-5xl font-semibold text-[#A9743F] tabular-nums">
              {formattedPrice}
            </div>
            {(property.condoFee || property.iptu) && (
              <div className="text-xs text-[#6B655B] tabular-nums">
                {property.condoFee ? `Cond. ${formatBRL(property.condoFee)}/mês` : ''}
                {property.condoFee && property.iptu ? ' · ' : ''}
                {property.iptu ? `IPTU ${formatBRL(property.iptu)}/ano` : ''}
              </div>
            )}
          </div>
        </div>

        {/* 2. Architectural Mosaic Gallery (Sotheby's / Compass Luxury Style) */}
        <section id="dossier-gallery" className="space-y-4">
          {/* Official Video Presentation First when uploaded */}
          {property.videoUrl && (
            <div className="bg-[#FFFDF9] border border-[#E5DCC8] p-4 sm:p-6 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#A9743F] font-semibold">
                  <Video className="w-4 h-4" />
                  <span>Filme Oficial da Propriedade</span>
                </div>
                <span className="text-[11px] text-[#8A8378]">
                  Apresentação em alta definição
                </span>
              </div>
              <div className="aspect-video bg-[#14161A] overflow-hidden">
                <video
                  src={property.videoUrl}
                  controls
                  controlsList="nodownload"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          )}

          {/* Desktop 12-Col Mosaic + Mobile Active Slider */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
            {/* Primary Active Image (8 cols on desktop) */}
            <div className="lg:col-span-8 relative aspect-[16/10] bg-[#EFE7DA] overflow-hidden group">
              <img
                src={photos[activePhotoIdx]?.publicUrl || photos[0]?.publicUrl}
                alt={`${property.title} - foto ${activePhotoIdx + 1}`}
                referrerPolicy="no-referrer"
                decoding="async"
                onClick={() => setLightboxOpen(true)}
                className="w-full h-full object-cover cursor-zoom-in transition-transform duration-500 group-hover:scale-[1.015]"
              />

              {photos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setActivePhotoIdx((prev) =>
                        prev === 0 ? photos.length - 1 : prev - 1
                      )
                    }
                    aria-label="Foto anterior"
                    className="btn-fx absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 p-2.5 sm:p-3 rounded-full bg-[#FAF7F1]/95 text-[#14161A] hover:bg-[#14161A] hover:text-white cursor-pointer shadow-sm"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setActivePhotoIdx((prev) =>
                        prev === photos.length - 1 ? 0 : prev + 1
                      )
                    }
                    aria-label="Próxima foto"
                    className="btn-fx absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 p-2.5 sm:p-3 rounded-full bg-[#FAF7F1]/95 text-[#14161A] hover:bg-[#14161A] hover:text-white cursor-pointer shadow-sm"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}

              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between pointer-events-none">
                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  className="btn-fx pointer-events-auto inline-flex items-center gap-2 rounded-full bg-[#FAF7F1]/95 text-[#14161A] px-5 py-2 text-[11px] uppercase tracking-[0.18em] font-semibold hover:bg-[#14161A] hover:text-white cursor-pointer"
                >
                  <Camera className="w-3.5 h-3.5 text-[#A9743F]" />
                  <span>Tour Fotográfico ({photos.length} fotos)</span>
                </button>

                <span className="bg-[#14161A]/85 text-white text-[11px] px-3.5 py-1.5 rounded-full uppercase tracking-widest tabular-nums">
                  {activePhotoIdx + 1} / {photos.length}
                </span>
              </div>
            </div>

            {/* Right Mosaic Stack on Desktop (4 cols) */}
            <div className="hidden lg:grid lg:col-span-4 grid-rows-2 gap-3">
              {[1, 2].map((offset) => {
                const targetIdx = (activePhotoIdx + offset) % photos.length;
                const photo = photos[targetIdx];
                if (!photo) return null;
                return (
                  <button
                    key={photo.id + offset}
                    type="button"
                    onClick={() => setActivePhotoIdx(targetIdx)}
                    className="relative w-full h-full overflow-hidden bg-[#EFE7DA] group cursor-pointer"
                  >
                    <img
                      src={photo.publicUrl}
                      alt={`${property.title} - detalhe ${targetIdx + 1}`}
                      referrerPolicy="no-referrer"
                      decoding="async"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    {offset === 2 && (
                      <div
                        onClick={(e) => {
                          e.stopPropagation();
                          setLightboxOpen(true);
                        }}
                        className="absolute inset-0 bg-[#14161A]/45 hover:bg-[#14161A]/35 transition-colors flex flex-col items-center justify-center text-white space-y-1"
                      >
                        <Maximize2 className="w-5 h-5 text-[#D4AF37]" />
                        <span className="text-xs uppercase tracking-[0.2em] font-semibold">
                          Abrir Galeria Completa
                        </span>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Interactive Filmstrip */}
          {photos.length > 1 && (
            <div className="flex gap-2.5 overflow-x-auto pb-1">
              {photos.map((photo, idx) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => setActivePhotoIdx(idx)}
                  className={`relative w-24 sm:w-28 aspect-[4/3] shrink-0 border-2 overflow-hidden cursor-pointer transition-opacity ${
                    activePhotoIdx === idx
                      ? 'border-[#A9743F] opacity-100'
                      : 'border-transparent opacity-65 hover:opacity-100'
                  }`}
                >
                  <img
                    src={photo.publicUrl}
                    alt=""
                    referrerPolicy="no-referrer"
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </section>

        {/* 3. Key Architectural Metrics Strip */}
        <section
          id="dossier-specs"
          className="bg-[#FFFDF9] border border-[#E5DCC8] grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 divide-y sm:divide-y-0 sm:divide-x divide-[#EFE7DA] tabular-nums"
        >
          <div className="p-5 sm:p-6 space-y-1">
            <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] text-[#8A8378]">
              <Maximize className="w-3.5 h-3.5 text-[#A9743F]" />
              <span>Área Privativa</span>
            </div>
            <div className="font-serif-display text-2xl sm:text-3xl font-semibold text-[#14161A]">
              {property.areaBuilt} m²
            </div>
          </div>

          <div className="p-5 sm:p-6 space-y-1">
            <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] text-[#8A8378]">
              <Maximize2 className="w-3.5 h-3.5 text-[#A9743F]" />
              <span>Terreno Total</span>
            </div>
            <div className="font-serif-display text-2xl sm:text-3xl font-semibold text-[#14161A]">
              {property.areaTotal} m²
            </div>
          </div>

          <div className="p-5 sm:p-6 space-y-1">
            <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] text-[#8A8378]">
              <BedDouble className="w-3.5 h-3.5 text-[#A9743F]" />
              <span>Dormitórios</span>
            </div>
            <div className="font-serif-display text-2xl sm:text-3xl font-semibold text-[#14161A]">
              {property.bedrooms}
            </div>
          </div>

          <div className="p-5 sm:p-6 space-y-1">
            <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] text-[#8A8378]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#A9743F]" />
              <span>Suítes</span>
            </div>
            <div className="font-serif-display text-2xl sm:text-3xl font-semibold text-[#14161A]">
              {property.suites}
            </div>
          </div>

          <div className="p-5 sm:p-6 space-y-1">
            <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] text-[#8A8378]">
              <Bath className="w-3.5 h-3.5 text-[#A9743F]" />
              <span>Banheiros</span>
            </div>
            <div className="font-serif-display text-2xl sm:text-3xl font-semibold text-[#14161A]">
              {property.bathrooms}
            </div>
          </div>

          <div className="p-5 sm:p-6 space-y-1">
            <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] text-[#8A8378]">
              <Car className="w-3.5 h-3.5 text-[#A9743F]" />
              <span>Vagas</span>
            </div>
            <div className="font-serif-display text-2xl sm:text-3xl font-semibold text-[#14161A]">
              {property.parkingSpaces}
            </div>
          </div>
        </section>

        {/* 4. Two-Column Dossier Content + Sticky Concierge */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left 8 Columns: Narrative, Features, Differentials, Financial Simulator */}
          <div className="lg:col-span-8 space-y-10">
            {/* Memorial Descritivo */}
            <section
              id="dossier-details"
              className="bg-[#FFFDF9] border border-[#E5DCC8] p-6 sm:p-10 space-y-6"
            >
              <div className="space-y-2 border-b border-[#EFE7DA] pb-5">
                <div className="text-xs uppercase tracking-[0.22em] text-[#A9743F] font-semibold">
                  Memorial Descritivo
                </div>
                <h2 className="font-serif-display text-3xl font-normal text-[#14161A]">
                  Arquitetura, Conceito e Experiência
                </h2>
              </div>

              <div className="text-base text-[#4A463F] leading-[1.8] whitespace-pre-line font-light max-w-[68ch]">
                {property.description}
              </div>

              {/* Características & Diferenciais Split */}
              {((property.features && property.features.length > 0) ||
                (property.differentials && property.differentials.length > 0)) && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6 border-t border-[#EFE7DA]">
                  {property.features && property.features.length > 0 && (
                    <div className="space-y-4">
                      <h3 className="font-serif-display text-2xl font-normal text-[#14161A]">
                        Características Internas
                      </h3>
                      <ul className="space-y-2.5">
                        {property.features.map((feat, idx) => (
                          <li
                            key={idx}
                            className="flex items-start gap-2.5 text-sm text-[#4A463F]"
                          >
                            <CheckCircle2 className="w-4 h-4 text-[#A9743F] shrink-0 mt-0.5" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {property.differentials && property.differentials.length > 0 && (
                    <div className="space-y-4">
                      <h3 className="font-serif-display text-2xl font-normal text-[#14161A]">
                        Diferenciais Exclusivos
                      </h3>
                      <ul className="space-y-2.5">
                        {property.differentials.map((diff, idx) => (
                          <li
                            key={idx}
                            className="flex items-start gap-2.5 text-sm text-[#4A463F]"
                          >
                            <CheckCircle2 className="w-4 h-4 text-[#14424A] shrink-0 mt-0.5" />
                            <span>{diff}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </section>

            {/* Interactive Investment & Acquisition Simulator */}
            {property.price !== null && property.price > 0 && (
              <section
                id="dossier-simulator"
                className="bg-[#FFFDF9] border border-[#E5DCC8] p-6 sm:p-10 space-y-6"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#EFE7DA] pb-5">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-[#A9743F] font-semibold">
                      <Calculator className="w-4 h-4" />
                      <span>Planejamento Patrimonial</span>
                    </div>
                    <h2 className="font-serif-display text-3xl font-normal text-[#14161A]">
                      Estimativa Referencial de Aquisição
                    </h2>
                  </div>
                  <span className="text-[11px] uppercase tracking-wider text-[#8A8378]">
                    Simulação ilustrativa
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <div className="flex justify-between text-xs mb-2">
                      <span className="uppercase tracking-wider text-[#8A8378]">
                        Entrada
                      </span>
                      <span className="font-semibold text-[#14161A] tabular-nums">
                        {downPaymentPct}% ({formatBRL(downPaymentValue)})
                      </span>
                    </div>
                    <input
                      type="range"
                      min={20}
                      max={80}
                      step={5}
                      value={downPaymentPct}
                      onChange={(e) => setDownPaymentPct(Number(e.target.value))}
                      className="w-full accent-[#A9743F] cursor-pointer"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs mb-2">
                      <span className="uppercase tracking-wider text-[#8A8378]">
                        Prazo
                      </span>
                      <span className="font-semibold text-[#14161A] tabular-nums">
                        {years} anos ({years * 12}x)
                      </span>
                    </div>
                    <input
                      type="range"
                      min={5}
                      max={30}
                      step={5}
                      value={years}
                      onChange={(e) => setYears(Number(e.target.value))}
                      className="w-full accent-[#A9743F] cursor-pointer"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs mb-2">
                      <span className="uppercase tracking-wider text-[#8A8378]">
                        Taxa Anual Ref.
                      </span>
                      <span className="font-semibold text-[#14161A] tabular-nums">
                        {annualRate.toFixed(1)}% a.a.
                      </span>
                    </div>
                    <input
                      type="range"
                      min={7.5}
                      max={13.5}
                      step={0.3}
                      value={annualRate}
                      onChange={(e) => setAnnualRate(Number(e.target.value))}
                      className="w-full accent-[#A9743F] cursor-pointer"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-[#FAF7F1] border border-[#EFE7DA] p-5 tabular-nums">
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-[#8A8378]">
                      Saldo Financiado
                    </div>
                    <div className="font-serif-display text-2xl font-semibold text-[#14161A]">
                      {formatBRL(financedValue)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-[#8A8378]">
                      Parcela Estimada
                    </div>
                    <div className="font-serif-display text-2xl font-semibold text-[#A9743F]">
                      {formatBRL(monthlyInstallment)}/mês
                    </div>
                  </div>
                  <div className="flex items-center">
                    <p className="text-[11px] text-[#6B655B] leading-relaxed">
                      Consulte condições personalizadas de fluxo direto, permuta ou crédito imobiliário com Decmar.
                    </p>
                  </div>
                </div>
              </section>
            )}

            {/* Localização & Privacidade */}
            <section className="bg-[#FFFDF9] border border-[#E5DCC8] p-6 sm:p-10 space-y-4">
              <div className="text-xs uppercase tracking-[0.22em] text-[#A9743F] font-semibold">
                Localização e Privacidade
              </div>
              <h2 className="font-serif-display text-3xl font-normal text-[#14161A]">
                {property.neighborhood} · {property.city}
              </h2>
              <p className="text-sm text-[#59534A] leading-relaxed">
                {property.address && property.showAddress
                  ? `Endereço de referência: ${property.address}.`
                  : 'Por protocolo de discrição e segurança dos proprietários, o endereço exato e a matrícula são compartilhados mediante agendamento prévio de visita privada.'}
              </p>
            </section>
          </div>

          {/* Right 4 Columns: Sticky Private Concierge & Visit Form */}
          <aside ref={formRef} className="lg:col-span-4 lg:sticky lg:top-24 space-y-6">
            <div className="bg-[#FFFDF9] border border-[#E5DCC8] p-6 sm:p-8 space-y-6">
              {/* Broker Header */}
              <div className="flex items-center gap-4 border-b border-[#EFE7DA] pb-5">
                {config.brokerPhoto ? (
                  <img
                    src={config.brokerPhoto}
                    alt={config.name}
                    className="w-14 h-14 object-cover border border-[#E5DCC8] shrink-0"
                  />
                ) : (
                  <div className="w-14 h-14 bg-[#FAF7F1] border border-[#A9743F]/40 flex items-center justify-center font-serif-display text-xl font-semibold text-[#A9743F] shrink-0">
                    DA
                  </div>
                )}
                <div>
                  <h3 className="font-serif-display text-2xl font-medium text-[#14161A] leading-tight">
                    {config.name}
                  </h3>
                  <div className="text-[11px] uppercase tracking-[0.18em] text-[#8A8378] mt-0.5">
                    {config.creci} · 11 Anos Serra Gaúcha
                  </div>
                </div>
              </div>

              {/* Direct WhatsApp / Phone Action */}
              <a
                href={contactUrl}
                target={config.whatsappConfirmed ? '_blank' : undefined}
                rel={config.whatsappConfirmed ? 'noopener noreferrer' : undefined}
                className="btn-fx w-full flex items-center justify-center gap-2.5 rounded-full bg-[#14424A] text-white py-4 text-xs uppercase tracking-[0.2em] font-semibold hover:bg-[#14161A] shadow-sm"
              >
                <MessageCircle className="w-4 h-4 text-[#D4AF37]" />
                <span>
                  {config.whatsappConfirmed
                    ? 'Conversar no WhatsApp'
                    : 'Ligar / Falar com Decmar'}
                </span>
              </a>

              {/* Private Visit Form */}
              <div className="border-t border-[#EFE7DA] pt-6 space-y-4">
                <div className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#A9743F] font-semibold">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Agendar Visita Privada</span>
                </div>

                {submitted ? (
                  <div className="p-6 bg-[#FAF7F1] border border-[#A9743F] text-center space-y-2">
                    <CheckCircle2 className="w-8 h-8 text-[#A9743F] mx-auto" />
                    <div className="font-serif-display text-xl font-medium text-[#14161A]">
                      Solicitação Confirmada
                    </div>
                    <p className="text-xs text-[#6B655B] leading-relaxed">
                      Decmar Andrade retornará com prioridade para alinhar os detalhes da visita.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleFormSubmit} className="space-y-3.5">
                    <div>
                      <label className="block text-[11px] uppercase tracking-wider text-[#8A8378] mb-1">
                        Nome Completo
                      </label>
                      <input
                        type="text"
                        required
                        value={leadName}
                        onChange={(e) => setLeadName(e.target.value)}
                        placeholder="Seu nome"
                        className="w-full bg-[#FAF7F1] border border-[#E5DCC8] p-3 text-sm focus:outline-none focus:border-[#A9743F]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] uppercase tracking-wider text-[#8A8378] mb-1">
                        WhatsApp / Telefone
                      </label>
                      <input
                        type="text"
                        required
                        value={leadPhone}
                        onChange={(e) => setLeadPhone(e.target.value)}
                        placeholder="(54) 99999-9999"
                        className="w-full bg-[#FAF7F1] border border-[#E5DCC8] p-3 text-sm focus:outline-none focus:border-[#A9743F]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] uppercase tracking-wider text-[#8A8378] mb-1">
                        E-mail
                      </label>
                      <input
                        type="email"
                        required
                        value={leadEmail}
                        onChange={(e) => setLeadEmail(e.target.value)}
                        placeholder="seu@email.com"
                        className="w-full bg-[#FAF7F1] border border-[#E5DCC8] p-3 text-sm focus:outline-none focus:border-[#A9743F]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] uppercase tracking-wider text-[#8A8378] mb-1">
                        Preferência de Horário
                      </label>
                      <select
                        value={visitPeriod}
                        onChange={(e) => setVisitPeriod(e.target.value)}
                        className="w-full bg-[#FAF7F1] border border-[#E5DCC8] p-3 text-sm focus:outline-none focus:border-[#A9743F]"
                      >
                        <option value="Manhã (09h - 12h)">Manhã (09h - 12h)</option>
                        <option value="Tarde (14h - 18h)">Tarde (14h - 18h)</option>
                        <option value="Final de Semana">Final de Semana</option>
                        <option value="Atendimento por Vídeo">Atendimento por Vídeo</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] uppercase tracking-wider text-[#8A8378] mb-1">
                        Observações
                      </label>
                      <textarea
                        rows={2}
                        value={leadMsg}
                        onChange={(e) => setLeadMsg(e.target.value)}
                        placeholder="Dúvidas sobre o imóvel ou proposta..."
                        className="w-full bg-[#FAF7F1] border border-[#E5DCC8] p-3 text-sm focus:outline-none focus:border-[#A9743F]"
                      />
                    </div>

                    <label className="flex items-start gap-2 text-[11px] text-[#6B655B] cursor-pointer">
                      <input
                        type="checkbox"
                        required
                        checked={lgpdAccepted}
                        onChange={(e) => setLgpdAccepted(e.target.checked)}
                        className="mt-0.5 accent-[#A9743F]"
                      />
                      <span>
                        Autorizo contato para este atendimento com sigilo (LGPD).
                      </span>
                    </label>

                    <button
                      type="submit"
                      className="btn-fx w-full rounded-full bg-[#A9743F] text-white py-3.5 text-xs uppercase tracking-[0.2em] font-semibold hover:bg-[#8e5f33] shadow-sm cursor-pointer"
                    >
                      Solicitar Visita Privada
                    </button>
                  </form>
                )}
              </div>
            </div>
          </aside>
        </div>

        {/* 5. Similar Published Properties */}
        {similarProperties.length > 0 && onSelectProperty && (
          <section className="pt-12 border-t border-[#E5DCC8] space-y-8">
            <div className="space-y-2">
              <div className="text-xs uppercase tracking-[0.22em] text-[#A9743F] font-semibold">
                Explore Outras Oportunidades
              </div>
              <h2 className="font-serif-display text-3xl font-normal text-[#14161A]">
                Imóveis Semelhantes na Serra Gaúcha
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {similarProperties.map((item) => {
                const thumb =
                  item.photos.find((p) => p.isCover)?.publicUrl ||
                  item.photos[0]?.publicUrl ||
                  GENERATED_PROPERTY_PHOTOS.exterior;
                const pPrice =
                  item.price !== null ? formatBRL(item.price) : 'Sob consulta';
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectProperty(item)}
                    className="text-left bg-[#FFFDF9] border border-[#E5DCC8] hover:border-[#A9743F] transition-colors overflow-hidden cursor-pointer group"
                  >
                    <div className="aspect-[16/10] overflow-hidden bg-[#EFE7DA]">
                      <img
                        src={thumb}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        decoding="async"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                    <div className="p-5 space-y-1.5">
                      <div className="text-[11px] uppercase tracking-[0.16em] text-[#8A8378]">
                        {item.neighborhood} · {item.code}
                      </div>
                      <div className="font-serif-display text-xl text-[#14161A] line-clamp-1">
                        {item.title}
                      </div>
                      <div className="font-serif-display text-lg font-semibold text-[#A9743F] tabular-nums">
                        {pPrice}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        )}
      </main>

      {/* Mobile Fixed Action Bar (< 1024px, concise <= 64px height) */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#FFFDF9] border-t border-[#E5DCC8] px-4 py-3 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="text-[10px] uppercase tracking-widest text-[#8A8378]">
            {property.code}
          </div>
          <div className="font-serif-display text-lg font-semibold text-[#A9743F] truncate tabular-nums">
            {formattedPrice}
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <a
            href={contactUrl}
            target={config.whatsappConfirmed ? '_blank' : undefined}
            rel={config.whatsappConfirmed ? 'noopener noreferrer' : undefined}
            className="btn-fx inline-flex items-center gap-1.5 rounded-full bg-[#14424A] text-white px-4 py-2.5 text-[11px] uppercase tracking-wider font-semibold"
          >
            <MessageCircle className="w-3.5 h-3.5 text-[#D4AF37]" />
            <span>WhatsApp</span>
          </a>
          <button
            type="button"
            onClick={() => formRef.current?.scrollIntoView({ behavior: 'smooth' })}
            className="btn-fx rounded-full bg-[#A9743F] text-white px-4 py-2.5 text-[11px] uppercase tracking-wider font-semibold cursor-pointer"
          >
            Agendar
          </button>
        </div>
      </div>

      {/* Fullscreen Lightbox Gallery */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-[70] bg-[#FAF7F1] flex flex-col justify-between p-4 sm:p-8"
          role="dialog"
          aria-label="Galeria em tela cheia"
        >
          <div className="flex items-center justify-between gap-4">
            <div className="text-xs uppercase tracking-[0.2em] text-[#59534A] tabular-nums">
              {property.title} · {activePhotoIdx + 1} / {photos.length}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setLightboxZoomed(!lightboxZoomed)}
                aria-label={lightboxZoomed ? 'Reduzir zoom' : 'Ampliar zoom'}
                className="btn-fx p-2.5 rounded-full bg-[#FFFDF9] border border-[#E5DCC8] text-[#14161A] hover:border-[#A9743F] cursor-pointer"
              >
                {lightboxZoomed ? (
                  <ZoomOut className="w-4 h-4" />
                ) : (
                  <ZoomIn className="w-4 h-4" />
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  setLightboxOpen(false);
                  setLightboxZoomed(false);
                }}
                aria-label="Fechar tela cheia"
                className="btn-fx p-2.5 rounded-full bg-[#14161A] text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="relative flex-1 flex items-center justify-center overflow-auto my-4">
            <img
              src={photos[activePhotoIdx]?.publicUrl || photos[0]?.publicUrl}
              alt={property.title}
              decoding="async"
              className={`max-h-[76vh] transition-transform duration-300 ${
                lightboxZoomed ? 'scale-150 cursor-zoom-out' : 'max-w-full object-contain cursor-zoom-in'
              }`}
              onClick={() => setLightboxZoomed(!lightboxZoomed)}
            />

            {photos.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setActivePhotoIdx((prev) =>
                      prev === 0 ? photos.length - 1 : prev - 1
                    )
                  }
                  aria-label="Foto anterior"
                  className="btn-fx absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-[#FFFDF9] border border-[#E5DCC8] text-[#14161A] hover:bg-[#14161A] hover:text-white cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setActivePhotoIdx((prev) =>
                      prev === photos.length - 1 ? 0 : prev + 1
                    )
                  }
                  aria-label="Próxima foto"
                  className="btn-fx absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-[#FFFDF9] border border-[#E5DCC8] text-[#14161A] hover:bg-[#14161A] hover:text-white cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}
          </div>

          {photos.length > 1 && (
            <div className="flex justify-center gap-2 overflow-x-auto py-1">
              {photos.map((photo, idx) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => setActivePhotoIdx(idx)}
                  className={`w-16 sm:w-20 aspect-[4/3] shrink-0 border-2 overflow-hidden cursor-pointer ${
                    activePhotoIdx === idx
                      ? 'border-[#A9743F]'
                      : 'border-transparent opacity-55 hover:opacity-100'
                  }`}
                >
                  <img
                    src={photo.publicUrl}
                    alt=""
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
