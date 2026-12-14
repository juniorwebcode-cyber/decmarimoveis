import React from 'react';
import { Property, BrokerConfig } from '../types';
import { ArrowRight, MessageCircle, MapPin } from 'lucide-react';
import { GENERATED_PROPERTY_PHOTOS } from '../services/firebaseService';

interface SignatureSpotlightProps {
  properties: Property[];
  config: BrokerConfig;
  onSelectProperty: (property: Property) => void;
}

export const SignatureSpotlight: React.FC<SignatureSpotlightProps> = ({
  properties,
  config,
  onSelectProperty,
}) => {
  const featured = properties.find((p) => p.status === 'publicado' && p.featured);
  if (!featured) return null;

  const coverUrl =
    featured.photos.find((ph) => ph.isCover)?.publicUrl ||
    featured.photos[0]?.publicUrl ||
    GENERATED_PROPERTY_PHOTOS.exterior;

  const formattedPrice =
    featured.price !== null
      ? new Intl.NumberFormat('pt-BR', {
          style: 'currency',
          currency: 'BRL',
          maximumFractionDigits: 0,
        }).format(featured.price)
      : 'Sob consulta';

  const whatsappNumber = config.phone.replace(/\D/g, '');
  const contactUrl =
    config.whatsappConfirmed && whatsappNumber
      ? `https://wa.me/55${whatsappNumber}?text=Olá%20Decmar,%20gostaria%20de%20informações%20sobre%20o%20imóvel%20assinatura%20${featured.code}%20-%20${encodeURIComponent(
          featured.title
        )}`
      : `tel:+55${whatsappNumber}`;

  return (
    <section className="py-20 lg:py-28 px-6 lg:px-12 bg-[#FFFDF9] border-t border-[#EFE7DA]">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
        {/* Left Editorial Photography (7 Columns) */}
        <div
          className="lg:col-span-7 relative group cursor-pointer overflow-hidden bg-[#FAF7F1] min-h-[320px] lg:min-h-[520px]"
          onClick={() => onSelectProperty(featured)}
        >
          <img
            src={coverUrl}
            alt={featured.title}
            referrerPolicy="no-referrer"
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#14161A]/60 via-transparent to-transparent" />
          <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between text-white">
            <div className="text-xs uppercase tracking-[0.2em] text-[#FAF7F1] flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>
                {featured.neighborhood} · {featured.city}
              </span>
            </div>
            <span className="text-xs uppercase tracking-[0.2em] text-[#D4AF37] font-semibold">
              {featured.code}
            </span>
          </div>
        </div>

        {/* Right Architectural Details (5 Columns) */}
        <div className="lg:col-span-5 flex flex-col justify-between py-2 space-y-8">
          <div className="space-y-5">
            <div className="flex items-center gap-3 text-xs uppercase tracking-[0.25em] text-[#A9743F] font-semibold">
              <span>Imóvel Assinatura</span>
              <span aria-hidden="true">·</span>
              <span>{featured.purpose === 'venda' ? 'Venda' : 'Locação'}</span>
            </div>

            <h2 className="font-serif-display text-4xl lg:text-5xl font-normal text-[#14161A] leading-[1.1] [text-wrap:balance]">
              {featured.title}
            </h2>

            <div className="font-serif-display text-3xl font-semibold text-[#A9743F] tabular-nums">
              {formattedPrice}
            </div>

            <p className="text-sm sm:text-base text-[#59534A] font-light leading-relaxed line-clamp-4">
              {featured.description}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-y-5 gap-x-6 py-6 border-y border-[#EFE7DA] tabular-nums">
            <div>
              <div className="text-[11px] uppercase tracking-[0.16em] text-[#8A8378]">
                Área Privativa
              </div>
              <div className="font-serif-display text-2xl font-semibold text-[#14161A] mt-0.5">
                {featured.areaBuilt} m²
              </div>
            </div>
            <div>
              <div className="text-[11px] uppercase tracking-[0.16em] text-[#8A8378]">
                Terreno Total
              </div>
              <div className="font-serif-display text-2xl font-semibold text-[#14161A] mt-0.5">
                {featured.areaTotal} m²
              </div>
            </div>
            <div>
              <div className="text-[11px] uppercase tracking-[0.16em] text-[#8A8378]">
                Dormitórios
              </div>
              <div className="font-serif-display text-2xl font-semibold text-[#14161A] mt-0.5">
                {featured.bedrooms} ({featured.suites} suítes)
              </div>
            </div>
            <div>
              <div className="text-[11px] uppercase tracking-[0.16em] text-[#8A8378]">
                Vagas Privativas
              </div>
              <div className="font-serif-display text-2xl font-semibold text-[#14161A] mt-0.5">
                {featured.parkingSpaces}
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={() => onSelectProperty(featured)}
              className="btn-fx flex-1 inline-flex items-center justify-center gap-2 bg-[#14161A] text-white px-7 py-4 rounded-full text-xs uppercase tracking-[0.2em] font-medium hover:bg-[#A9743F] shadow-sm cursor-pointer whitespace-nowrap"
            >
              <span>Ver Dossiê Completo</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <a
              href={contactUrl}
              target={config.whatsappConfirmed ? '_blank' : undefined}
              rel={config.whatsappConfirmed ? 'noopener noreferrer' : undefined}
              className="btn-fx inline-flex items-center justify-center gap-2 border border-[#14424A] text-[#14424A] px-7 py-4 rounded-full text-xs uppercase tracking-[0.18em] font-semibold hover:bg-[#14424A] hover:text-white whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Visita Privada</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
