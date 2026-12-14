import React, { useState, useEffect, useMemo } from 'react';
import { BrokerConfig, Property } from '../types';
import { Search, ArrowRight, SlidersHorizontal, ChevronDown, ArrowUpRight } from 'lucide-react';
import { GENERATED_PROPERTY_PHOTOS } from '../services/firebaseService';

interface HeroProps {
  config: BrokerConfig;
  properties: Property[];
  onSearchSubmit: (filters: {
    purpose: string;
    type: string;
    query: string;
    city: string;
    minBedrooms?: number;
    maxPrice?: number;
  }) => void;
  onSelectProperty?: (property: Property) => void;
}

interface SlideItem {
  url: string;
  title: string;
  location: string;
  property?: Property;
}

export const Hero: React.FC<HeroProps> = ({
  config,
  properties,
  onSearchSubmit,
  onSelectProperty,
}) => {
  const [purpose, setPurpose] = useState('venda');
  const [type, setType] = useState('todos');
  const [city, setCity] = useState('todos');
  const [query, setQuery] = useState('');
  const [showMoreFilters, setShowMoreFilters] = useState(false);
  const [minBedrooms, setMinBedrooms] = useState<number>(0);
  const [maxPrice, setMaxPrice] = useState<number>(0);

  const slides: SlideItem[] = useMemo(() => {
    const publishedSlides = properties
      .filter((p) => p.status === 'publicado' && p.photos.length > 0)
      .flatMap((p) =>
        p.photos.map((ph) => ({
          url: ph.publicUrl,
          title: p.title,
          location: `${p.neighborhood} · ${p.city}`,
          property: p,
        }))
      );

    if (publishedSlides.length > 0) return publishedSlides;

    return [
      {
        url: GENERATED_PROPERTY_PHOTOS.exterior,
        title: 'Residências Alpinas na Serra Gaúcha',
        location: 'Gramado · Rio Grande do Sul',
      },
      {
        url: GENERATED_PROPERTY_PHOTOS.living,
        title: 'Arquitetura Contemporânea e Conforto',
        location: 'Gramado & Canela · Alto Padrão',
      },
      {
        url: GENERATED_PROPERTY_PHOTOS.terrace,
        title: 'Refúgios Privativos com Vista para o Vale',
        location: 'Serra Gaúcha · Rio Grande do Sul',
      },
    ];
  }, [properties]);

  const [currentSlideIdx, setCurrentSlideIdx] = useState(0);

  useEffect(() => {
    if (slides.length <= 1) return;
    const interval = window.setInterval(() => {
      setCurrentSlideIdx((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => window.clearInterval(interval);
  }, [slides.length]);

  useEffect(() => {
    if (currentSlideIdx >= slides.length) {
      setCurrentSlideIdx(0);
    }
  }, [slides.length, currentSlideIdx]);

  const currentSlide = slides[currentSlideIdx] || slides[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchSubmit({
      purpose,
      type,
      query,
      city,
      minBedrooms: minBedrooms || undefined,
      maxPrice: maxPrice || undefined,
    });
    const el = document.getElementById('portfolio');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="hero"
      className="relative min-h-[92vh] flex flex-col justify-between pt-28 sm:pt-32 pb-10 px-4 sm:px-6 lg:px-12 bg-[#FAF7F1] overflow-hidden"
    >
      {/* Background Video or Lightweight CSS Opacity Slideshow (Zero scale/blur thrashing) */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        {config.entryVideoUrl ? (
          <video
            autoPlay
            muted
            loop
            playsInline
            poster={config.entryPosterUrl || GENERATED_PROPERTY_PHOTOS.exterior}
            className="w-full h-full object-cover opacity-55"
          >
            <source src={config.entryVideoUrl} type="video/mp4" />
          </video>
        ) : (
          slides.map((slide, idx) => (
            <img
              key={slide.url + idx}
              src={slide.url}
              alt={slide.title}
              referrerPolicy="no-referrer"
              decoding="async"
              className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ease-in-out ${
                idx === currentSlideIdx ? 'opacity-60' : 'opacity-0'
              }`}
            />
          ))
        )}

        {/* Luminous Ivory Contrast Scrim */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(250,247,241,0.88) 0%, rgba(250,247,241,0.52) 45%, rgba(250,247,241,0.88) 84%, #FAF7F1 100%)',
          }}
        />
      </div>

      {/* Main Centered Editorial Content */}
      <div className="relative z-10 max-w-6xl mx-auto w-full my-auto pt-4 space-y-6 sm:space-y-8 text-center">
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[11px] sm:text-xs uppercase tracking-[0.26em] text-[#A9743F] font-semibold">
          <span>Gramado &amp; Canela</span>
          <span aria-hidden="true">·</span>
          <span>Serra Gaúcha</span>
          <span aria-hidden="true">·</span>
          <span className="text-[#14161A]">{config.creci}</span>
        </div>

        <h1
          className="font-serif-display font-normal text-[#14161A] tracking-[-0.015em] leading-[1.04] max-w-4xl mx-auto [text-wrap:balance]"
          style={{ fontSize: 'clamp(2.4rem, 6vw, 5.4rem)' }}
        >
          Imóveis que serão parte do seu{' '}
          <span className="italic font-light text-[#A9743F]">legado</span>
        </h1>

        <p className="max-w-2xl mx-auto text-sm sm:text-base lg:text-lg text-[#3D3A34] font-normal leading-relaxed">
          {config.experience}. Atendimento personalizado, discrição e assessoria completa na Serra Gaúcha.
        </p>

        {/* Search Card (Solid warm ivory, zero backdrop-blur lag) */}
        <div className="w-full max-w-4xl mx-auto mt-6 bg-[#FFFDF9]/98 shadow-[0_20px_50px_-20px_rgba(20,22,26,0.16)] border border-[#E5DCC8] rounded-3xl p-5 sm:p-8 text-left">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EFE7DA] pb-3.5">
              <div className="flex items-center gap-2 text-xs uppercase tracking-[0.16em]">
                <button
                  type="button"
                  onClick={() => setPurpose('venda')}
                  className={`btn-fx px-4 py-1.5 rounded-full font-semibold cursor-pointer whitespace-nowrap ${
                    purpose === 'venda'
                      ? 'bg-[#14161A] text-white shadow-sm'
                      : 'bg-[#FAF7F1] text-[#6B655B] hover:text-[#14161A]'
                  }`}
                >
                  Comprar
                </button>
                <button
                  type="button"
                  onClick={() => setPurpose('aluguel')}
                  className={`btn-fx px-4 py-1.5 rounded-full font-semibold cursor-pointer whitespace-nowrap ${
                    purpose === 'aluguel'
                      ? 'bg-[#14161A] text-white shadow-sm'
                      : 'bg-[#FAF7F1] text-[#6B655B] hover:text-[#14161A]'
                  }`}
                >
                  Locação
                </button>
                <button
                  type="button"
                  onClick={() => setPurpose('todos')}
                  className={`btn-fx px-4 py-1.5 rounded-full font-semibold cursor-pointer whitespace-nowrap ${
                    purpose === 'todos'
                      ? 'bg-[#14161A] text-white shadow-sm'
                      : 'bg-[#FAF7F1] text-[#6B655B] hover:text-[#14161A]'
                  }`}
                >
                  Todos
                </button>
              </div>

              <button
                type="button"
                onClick={() => setShowMoreFilters(!showMoreFilters)}
                className="btn-fx inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#FAF7F1] border border-[#E5DCC8] text-[11px] uppercase tracking-[0.16em] text-[#6B655B] hover:text-[#A9743F] hover:border-[#A9743F] cursor-pointer"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>{showMoreFilters ? 'Menos filtros' : 'Mais filtros'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-[11px] uppercase tracking-[0.15em] text-[#8A8378] mb-1.5 font-semibold">
                  Cidade
                </label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full bg-[#FAF7F1] border border-[#E5DCC8] px-4 py-3 text-sm text-[#14161A] focus:outline-none focus:border-[#A9743F]"
                >
                  <option value="todos">Gramado, Canela e Região</option>
                  <option value="Gramado">Gramado</option>
                  <option value="Canela">Canela</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-[0.15em] text-[#8A8378] mb-1.5 font-semibold">
                  Tipologia
                </label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="w-full bg-[#FAF7F1] border border-[#E5DCC8] px-4 py-3 text-sm text-[#14161A] focus:outline-none focus:border-[#A9743F]"
                >
                  <option value="todos">Todos os Tipos</option>
                  <option value="casa">Casa em Condomínio / Residência</option>
                  <option value="apartamento">Apartamento de Alto Padrão</option>
                  <option value="terreno">Terreno / Lote</option>
                  <option value="rural">Área Rural / Chácara</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-[0.15em] text-[#8A8378] mb-1.5 font-semibold">
                  Código ou Bairro
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Ex: Alphaville, Centro, DA-777"
                    className="w-full bg-[#FAF7F1] border border-[#E5DCC8] px-4 py-3 text-sm text-[#14161A] focus:outline-none focus:border-[#A9743F] pr-11"
                  />
                  <Search className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8A8378] pointer-events-none" />
                </div>
              </div>
            </div>

            {showMoreFilters && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#EFE7DA]">
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.15em] text-[#8A8378] mb-1.5 font-semibold">
                    Dormitórios Mínimos
                  </label>
                  <select
                    value={minBedrooms}
                    onChange={(e) => setMinBedrooms(Number(e.target.value))}
                    className="w-full bg-[#FAF7F1] border border-[#E5DCC8] px-4 py-3 text-sm text-[#14161A] focus:outline-none focus:border-[#A9743F]"
                  >
                    <option value={0}>Qualquer quantidade</option>
                    <option value={2}>2+ dormitórios</option>
                    <option value={3}>3+ dormitórios</option>
                    <option value={4}>4+ dormitórios</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-[0.15em] text-[#8A8378] mb-1.5 font-semibold">
                    Investimento Máximo
                  </label>
                  <select
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(Number(e.target.value))}
                    className="w-full bg-[#FAF7F1] border border-[#E5DCC8] px-4 py-3 text-sm text-[#14161A] focus:outline-none focus:border-[#A9743F]"
                  >
                    <option value={0}>Sem limite definido</option>
                    <option value={1500000}>Até R$ 1.500.000</option>
                    <option value={3000000}>Até R$ 3.000.000</option>
                    <option value={5000000}>Até R$ 5.000.000</option>
                    <option value={10000000}>Até R$ 10.000.000</option>
                  </select>
                </div>
              </div>
            )}

            <div className="pt-1 flex flex-col sm:flex-row items-center justify-between gap-4">
              <span className="text-xs text-[#6B655B]">
                Portfólio de médio e alto padrão em Gramado e Canela
              </span>
              <button
                type="submit"
                className="btn-fx w-full sm:w-auto inline-flex items-center justify-center gap-2.5 bg-[#14424A] text-white px-8 py-3.5 rounded-full text-xs uppercase tracking-[0.2em] font-medium hover:bg-[#14161A] shadow-sm cursor-pointer whitespace-nowrap"
              >
                <span>Buscar Imóveis</span>
                <ArrowRight className="w-4 h-4 text-[#D4AF37]" />
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Bottom Slide Caption + Scroll Cue */}
      <div className="relative z-10 max-w-7xl mx-auto w-full pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#59534A]">
        <div className="flex items-center gap-4">
          {slides.length > 1 && (
            <div className="flex items-center gap-1.5" role="tablist" aria-label="Fotos do destaque">
              {slides.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={`Ver foto ${i + 1}`}
                  onClick={() => setCurrentSlideIdx(i)}
                  className={`h-[3px] transition-all duration-300 cursor-pointer ${
                    i === currentSlideIdx ? 'w-7 bg-[#A9743F]' : 'w-2.5 bg-[#14161A]/25 hover:bg-[#14161A]/50'
                  }`}
                />
              ))}
            </div>
          )}
          {currentSlide.property && onSelectProperty ? (
            <button
              type="button"
              onClick={() => onSelectProperty(currentSlide.property!)}
              className="inline-flex items-center gap-1.5 text-left hover:text-[#A9743F] transition-colors cursor-pointer"
            >
              <span className="font-medium text-[#14161A]">{currentSlide.title}</span>
              <span aria-hidden="true">·</span>
              <span>{currentSlide.location}</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#A9743F]" />
            </button>
          ) : (
            <span>
              {currentSlide.title} · {currentSlide.location}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            const el = document.getElementById('portfolio');
            if (el) el.scrollIntoView({ behavior: 'smooth' });
          }}
          className="hidden sm:inline-flex items-center gap-2 uppercase tracking-[0.2em] text-[11px] text-[#6B655B] hover:text-[#14161A] transition-colors cursor-pointer"
        >
          <span>Explorar portfólio</span>
          <ChevronDown className="w-3.5 h-3.5 text-[#A9743F]" />
        </button>
      </div>
    </section>
  );
};
