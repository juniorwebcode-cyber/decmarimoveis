import React from 'react';
import { Development, BrokerConfig } from '../types';
import { MapPin } from 'lucide-react';
import { GENERATED_PROPERTY_PHOTOS } from '../services/firebaseService';

interface DevelopmentsSectionProps {
  developments: Development[];
  config: BrokerConfig;
}

export const DevelopmentsSection: React.FC<DevelopmentsSectionProps> = ({ developments }) => {
  const publishedDevs = developments.filter(d => d.status === 'publicado');

  if (publishedDevs.length === 0) {
    return null; // Hide section if no developments published
  }

  return (
    <section id="empreendimentos" className="py-24 lg:py-32 px-6 lg:px-12 bg-[#FFFDF9] border-t border-[#EFE7DA]">
      <div className="max-w-7xl mx-auto space-y-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between border-b border-[#EFE7DA] pb-8 gap-6">
          <div className="space-y-3">
            <div className="text-xs uppercase tracking-[0.25em] text-[#A9743F] font-semibold">
              Lançamentos Exclusivos
            </div>
            <h2 className="font-serif-display text-4xl lg:text-5xl font-normal text-[#14161A]">
              Empreendimentos na <span className="italic text-[#A9743F]">Serra Gaúcha</span>
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {publishedDevs.map((dev) => {
            const cover = dev.photos[0]?.publicUrl || GENERATED_PROPERTY_PHOTOS.exterior;
            const priceText = dev.priceFrom !== null ? `A partir de R$ ${dev.priceFrom.toLocaleString('pt-BR')}` : 'Sob consulta';
            const statusLabel = dev.constructionStatus === 'lancamento' ? 'Lançamento' : dev.constructionStatus === 'em_obras' ? 'Em Obras' : 'Pronto para Morar';

            return (
              <div key={dev.id} className="bg-[#FAF7F1] border border-[#E5DCC8] flex flex-col overflow-hidden group">
                <div className="relative aspect-[16/10] overflow-hidden bg-[#EFE7DA]">
                  <img src={cover} alt={dev.name} referrerPolicy="no-referrer" loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#14161A]/55 via-transparent to-transparent" />
                  <div className="absolute bottom-3 left-4 text-white text-[11px] uppercase tracking-[0.18em] font-semibold">
                    {statusLabel}
                  </div>
                </div>
                <div className="p-6 space-y-4 flex-1 flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="text-[11px] uppercase tracking-widest text-[#8A8378] flex items-center space-x-1">
                      <MapPin className="w-3.5 h-3.5 text-[#A9743F]" />
                      <span>{dev.neighborhood}, {dev.city}</span>
                    </div>
                    <h3 className="font-serif-display text-2xl font-medium text-[#14161A]">{dev.name}</h3>
                    <p className="text-xs text-[#A9743F] font-semibold uppercase tracking-wider">{dev.builder}</p>
                    <p className="text-sm text-[#6B655B] line-clamp-2 font-light">{dev.description}</p>
                  </div>

                  <div className="pt-4 border-t border-[#EFE7DA] flex items-center justify-between">
                    <div>
                      <div className="text-[10px] uppercase tracking-wider text-[#8A8378]">Investimento</div>
                      <div className="font-serif-display text-lg font-bold text-[#A9743F]">{priceText}</div>
                    </div>
                    <div className="text-xs text-[#14161A] uppercase tracking-wider font-semibold flex items-center space-x-1 group-hover:text-[#A9743F] transition-colors">
                      <span>Entrega: {dev.deliveryDate}</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
