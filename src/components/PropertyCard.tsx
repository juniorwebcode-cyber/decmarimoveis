import React, { useState } from 'react';
import { Property, BrokerConfig } from '../types';
import { MessageCircle, ArrowUpRight, Home } from 'lucide-react';
import { GENERATED_PROPERTY_PHOTOS } from '../services/firebaseService';

interface PropertyCardProps {
  property: Property;
  config: BrokerConfig;
  onSelect: (property: Property) => void;
}

export const PropertyCard: React.FC<PropertyCardProps> = ({
  property,
  config,
  onSelect,
}) => {
  const [imgError, setImgError] = useState(false);

  const coverPhoto =
    property.photos.find((p) => p.isCover)?.publicUrl ||
    property.photos[0]?.publicUrl ||
    GENERATED_PROPERTY_PHOTOS.exterior;

  const secondaryPhoto =
    property.photos.find((p) => p.publicUrl !== coverPhoto)?.publicUrl || null;

  const formattedPrice =
    property.price !== null
      ? new Intl.NumberFormat('pt-BR', {
          style: 'currency',
          currency: 'BRL',
          maximumFractionDigits: 0,
        }).format(property.price)
      : 'Sob consulta';

  const whatsappNumber = config.phone.replace(/\D/g, '');
  const contactUrl =
    config.whatsappConfirmed && whatsappNumber
      ? `https://wa.me/55${whatsappNumber}?text=Olá%20Decmar,%20tenho%20interesse%20no%20imóvel%20${property.code}%20-%20${encodeURIComponent(
          property.title
        )}`
      : `tel:+55${whatsappNumber}`;

  const typeLabel =
    property.type === 'casa'
      ? 'Casa'
      : property.type === 'apartamento'
      ? 'Apartamento'
      : property.type === 'terreno'
      ? 'Terreno'
      : property.type === 'rural'
      ? 'Área Rural'
      : property.type;

  return (
    <article
      onClick={() => onSelect(property)}
      className="group bg-[#FFFDF9] border border-[#E5DCC8] hover:border-[#A9743F] transition-colors duration-300 flex flex-col cursor-pointer overflow-hidden"
    >
      {/* Editorial 4:5 Gallery Image Container */}
      <div className="relative aspect-[4/5] overflow-hidden bg-[#EFE7DA]">
        {!imgError ? (
          <>
            <img
              src={coverPhoto}
              alt={property.title}
              referrerPolicy="no-referrer"
              loading="lazy"
              decoding="async"
              onError={() => setImgError(true)}
              className={`w-full h-full object-cover transition-opacity duration-500 ${
                secondaryPhoto ? 'group-hover:opacity-0' : ''
              }`}
            />
            {secondaryPhoto && (
              <img
                src={secondaryPhoto}
                alt={`${property.title} - vista interna`}
                referrerPolicy="no-referrer"
                loading="lazy"
                decoding="async"
                className="absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-100 transition-opacity duration-500"
              />
            )}
          </>
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-[#F3EDE2] text-[#8A8378]">
            <Home className="w-8 h-8 text-[#A9743F] mb-2" />
            <span className="font-serif-display text-lg text-[#14161A]">
              {property.title}
            </span>
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-[#14161A]/65 via-transparent to-transparent pointer-events-none" />

        {/* Quiet Bottom Overlay */}
        <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between text-white pointer-events-none">
          <div className="text-[11px] uppercase tracking-[0.18em] text-[#FAF7F1]/90">
            <span>{property.purpose === 'venda' ? 'Venda' : 'Locação'}</span>
            <span className="mx-1.5" aria-hidden="true">·</span>
            <span>{typeLabel}</span>
            <span className="mx-1.5" aria-hidden="true">·</span>
            <span className="text-[#D4AF37] font-semibold">{property.code}</span>
          </div>
          <ArrowUpRight className="w-4 h-4 text-[#D4AF37] opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>
      </div>

      {/* Unboxed Typography & Hairline Details */}
      <div className="p-6 flex-1 flex flex-col justify-between space-y-5">
        <div className="space-y-2">
          <div className="text-[11px] uppercase tracking-[0.18em] text-[#8A8378] truncate">
            {property.neighborhood} · {property.city}
          </div>
          <h3 className="font-serif-display text-2xl font-normal text-[#14161A] group-hover:text-[#A9743F] transition-colors line-clamp-2 leading-snug">
            {property.title}
          </h3>
          <div className="font-serif-display text-2xl font-semibold text-[#A9743F] pt-1 tabular-nums">
            {formattedPrice}
          </div>
        </div>

        <div className="pt-4 border-t border-[#EFE7DA] flex items-center justify-between gap-3">
          <div className="text-xs text-[#59534A] tabular-nums flex items-center gap-2 truncate">
            <span>{property.areaBuilt || property.areaTotal} m²</span>
            <span aria-hidden="true">·</span>
            <span>{property.bedrooms} qtos</span>
            {property.suites > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span>{property.suites} suítes</span>
              </>
            )}
          </div>

          <a
            href={contactUrl}
            target={config.whatsappConfirmed ? '_blank' : undefined}
            rel={config.whatsappConfirmed ? 'noopener noreferrer' : undefined}
            onClick={(e) => e.stopPropagation()}
            aria-label={`Conversar sobre ${property.title}`}
            className="btn-fx p-2.5 min-w-[42px] min-h-[42px] rounded-full flex items-center justify-center bg-[#14424A] text-white hover:bg-[#14161A] shadow-sm shrink-0"
          >
            <MessageCircle className="w-4 h-4 text-[#D4AF37]" />
          </a>
        </div>
      </div>
    </article>
  );
};
