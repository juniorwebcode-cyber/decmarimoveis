import React, { useMemo } from 'react';
import { Property } from '../types';
import { ArrowUpRight } from 'lucide-react';
import { GENERATED_PROPERTY_PHOTOS } from '../services/firebaseService';

interface RegionsSectionProps {
  properties: Property[];
  onSelectRegion: (city: string, query?: string) => void;
}

export const RegionsSection: React.FC<RegionsSectionProps> = ({
  properties,
  onSelectRegion,
}) => {
  const published = useMemo(
    () => properties.filter((p) => p.status === 'publicado'),
    [properties]
  );

  const regions = useMemo(() => {
    const gramadoCount = published.filter(
      (p) => p.city.toLowerCase() === 'gramado'
    ).length;
    const canelaCount = published.filter(
      (p) => p.city.toLowerCase() === 'canela'
    ).length;

    const uniqueNeighborhoods = Array.from(
      new Set(published.map((p) => p.neighborhood).filter(Boolean))
    );

    const cards = [
      {
        title: 'Gramado',
        subtitle: 'Arquitetura europeia, condomínios fechados e alamedas arborizadas.',
        image: GENERATED_PROPERTY_PHOTOS.enclave,
        count: gramadoCount,
        city: 'Gramado',
        query: '',
      },
      {
        title: 'Canela',
        subtitle: 'Refúgios em meio às araucárias, natureza preservada e serenidade.',
        image: GENERATED_PROPERTY_PHOTOS.canela,
        count: canelaCount,
        city: 'Canela',
        query: '',
      },
    ];

    if (uniqueNeighborhoods.length > 0) {
      const topNeighborhood = uniqueNeighborhoods[0];
      const matchProp = published.find((p) => p.neighborhood === topNeighborhood);
      cards.push({
        title: topNeighborhood,
        subtitle: `Destinos exclusivos em ${matchProp?.city || 'Serra Gaúcha'} para viver ou investir.`,
        image:
          matchProp?.photos?.[0]?.publicUrl || GENERATED_PROPERTY_PHOTOS.terrace,
        count: published.filter((p) => p.neighborhood === topNeighborhood).length,
        city: matchProp?.city || 'todos',
        query: topNeighborhood,
      });
    }

    return cards;
  }, [published]);

  return (
    <section
      id="regioes"
      className="py-20 lg:py-28 px-6 lg:px-12 bg-[#FAF7F1] border-t border-[#EFE7DA]"
    >
      <div className="max-w-7xl mx-auto space-y-14">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#EFE7DA] pb-8">
          <div className="space-y-3">
            <div className="text-xs uppercase tracking-[0.25em] text-[#A9743F] font-semibold">
              Capítulos da Serra Gaúcha
            </div>
            <h2 className="font-serif-display text-4xl lg:text-5xl font-normal text-[#14161A] [text-wrap:balance]">
              Explore por <span className="italic text-[#A9743F]">localização</span>
            </h2>
          </div>
          <p className="text-sm text-[#6B655B] max-w-md font-light">
            Endereços de prestígio em Gramado e Canela escolhidos pelo estilo de vida, segurança e valorização patrimonial.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {regions.map((region) => (
            <button
              key={region.title}
              type="button"
              onClick={() => {
                onSelectRegion(region.city, region.query);
                const el = document.getElementById('portfolio');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
              className="group text-left bg-[#FFFDF9] border border-[#EFE7DA] hover:border-[#A9743F] transition-colors overflow-hidden cursor-pointer flex flex-col"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#EFE7DA]">
                <img
                  src={region.image}
                  alt={region.title}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#14161A]/60 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-5 right-5 flex items-center justify-between text-white">
                  <span className="font-serif-display text-3xl font-normal">
                    {region.title}
                  </span>
                  <ArrowUpRight className="w-5 h-5 text-[#D4AF37] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </div>
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                <p className="text-sm text-[#59534A] font-light leading-relaxed">
                  {region.subtitle}
                </p>
                <div className="text-[11px] uppercase tracking-[0.2em] text-[#A9743F] font-semibold tabular-nums">
                  {region.count > 0
                    ? `${region.count} ${region.count === 1 ? 'imóvel disponível' : 'imóveis disponíveis'}`
                    : 'Atendimento sob consulta'}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};
