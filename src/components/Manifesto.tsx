import React from 'react';
import { BrokerConfig } from '../types';

interface ManifestoProps {
  config: BrokerConfig;
}

export const Manifesto: React.FC<ManifestoProps> = ({ config }) => {
  return (
    <section className="py-24 px-6 lg:px-12 bg-[#FFFDF9] border-y border-[#EFE7DA]">
      <div className="max-w-4xl mx-auto text-center space-y-10">
        <div className="text-xs uppercase tracking-[0.25em] text-[#A9743F] font-semibold">
          Manifesto · Experiência Sob Medida
        </div>

        <blockquote className="font-serif-display text-3xl sm:text-4xl lg:text-5xl font-light text-[#14161A] leading-[1.3] italic">
          "Acredito que cada cliente tem uma história única, e meu papel é tornar essa jornada mais simples, segura e especial. O protagonista é sempre o cliente."
        </blockquote>

        <div className="flex flex-col items-center justify-center space-y-2">
          <div className="font-serif-display text-xl font-bold tracking-wide text-[#14161A]">
            {config.name}
          </div>
          <div className="text-xs tracking-[0.2em] text-[#8A8378] uppercase">
            {config.creci} · {config.experience}
          </div>
        </div>
      </div>
    </section>
  );
};
