import React from 'react';
import { BrokerConfig } from '../types';
import { Compass, Key, Shield, ArrowRight } from 'lucide-react';

interface AssessoriaSectionProps {
  config: BrokerConfig;
}

export const AssessoriaSection: React.FC<AssessoriaSectionProps> = ({ config }) => {
  const steps = [
    {
      num: '01',
      title: 'Seleção Sob Medida',
      desc: 'Entendimento profundo do seu perfil, expectativas e estilo de vida para selecionar apenas as melhores oportunidades na Serra Gaúcha.'
    },
    {
      num: '02',
      title: 'Visitas Privadas e Seguras',
      desc: 'Atendimento discreto e personalizado, com acompanhamento em todas as etapas da visita aos imóveis e empreendimentos escolhidos.'
    },
    {
      num: '03',
      title: 'Segurança Jurídica e Legado',
      desc: 'Suporte completo na negociação, due diligence e documentação, garantindo uma transação transparente e segura para o seu patrimônio.'
    }
  ];

  return (
    <section id="assessoria" className="py-24 px-6 lg:px-12 bg-[#FFFDF9] border-t border-[#EFE7DA]">
      <div className="max-w-7xl mx-auto space-y-16">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="text-xs uppercase tracking-[0.25em] text-[#A9743F] font-semibold">
            Assessoria Imobiliária
          </div>
          <h2 className="font-serif-display text-4xl lg:text-5xl font-normal text-[#14161A]">
            Uma jornada transparente até o seu <span className="italic text-[#A9743F]">novo endereço</span>
          </h2>
          <p className="text-sm text-[#6B655B] font-light">
            Com 11 anos de experiência, Decmar Andrade oferece assessoria completa para compra e venda em Gramado e Canela.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {steps.map((st, i) => (
            <div key={i} className="bg-[#FAF7F1] border border-[#EFE7DA] p-8 space-y-6 relative">
              <div className="font-serif-display text-5xl font-light text-[#A9743F] opacity-60">
                {st.num}
              </div>
              <h3 className="font-serif-display text-2xl font-medium text-[#14161A]">
                {st.title}
              </h3>
              <p className="text-sm text-[#6B655B] font-light leading-relaxed">
                {st.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
