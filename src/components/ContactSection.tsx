import React, { useState } from 'react';
import { BrokerConfig } from '../types';
import { MessageCircle, Phone, Mail, MapPin, CheckCircle2, ShieldCheck } from 'lucide-react';

interface ContactSectionProps {
  config: BrokerConfig;
  onLeadSubmit: (lead: { name: string; phone: string; email: string; message: string; interestType: string; sourcePage: string }) => void;
}

export const ContactSection: React.FC<ContactSectionProps> = ({ config, onLeadSubmit }) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [interestType, setInterestType] = useState('Comprar Imóvel');
  const [submitted, setSubmitted] = useState(false);

  const whatsappNumber = config.phone.replace(/\D/g, '');
  const whatsappUrl = config.whatsappConfirmed && whatsappNumber
    ? `https://wa.me/55${whatsappNumber}?text=Olá%20Decmar,%20gostaria%20de%20conversar%20sobre%20imóveis%20em%20Gramado%20e%20Canela.`
    : `tel:+55${whatsappNumber}`;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLeadSubmit({
      name,
      phone,
      email,
      message,
      interestType,
      sourcePage: 'Contato Site'
    });
    setSubmitted(true);
  };

  return (
    <section id="atendimento" className="py-24 px-6 lg:px-12 bg-[#FAF7F1] border-t border-[#EFE7DA]">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Left Info */}
        <div className="lg:col-span-5 space-y-8">
          <div className="space-y-3">
            <div className="text-xs uppercase tracking-[0.25em] text-[#A9743F] font-semibold">
              Atendimento Personalizado
            </div>
            <h2 className="font-serif-display text-4xl lg:text-5xl font-normal text-[#14161A]">
              Vamos conversar sobre o seu <span className="italic text-[#A9743F]">próximo passo</span>?
            </h2>
            <p className="text-sm text-[#6B655B] font-light leading-relaxed">
              Entre em contato direto pelo WhatsApp ou preencha o formulário. Atendimento ágil, confidencial e focado em suas necessidades.
            </p>
          </div>

          <div className="space-y-4 pt-4">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-fx flex items-center space-x-4 p-5 rounded-full bg-[#14424A] text-white hover:bg-[#14161A] shadow-sm"
            >
              <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center shrink-0">
                <MessageCircle className="w-6 h-6 text-[#D4AF37]" />
              </div>
              <div>
                <div className="text-xs uppercase tracking-[0.18em] text-[#EFE7DA]">WhatsApp Direto</div>
                <div className="font-serif-display text-2xl font-bold">{config.phone}</div>
              </div>
            </a>

            <div className="bg-[#FFFDF9] border border-[#EFE7DA] p-6 space-y-4">
              <div className="flex items-center space-x-3 text-[#14161A]">
                <MapPin className="w-5 h-5 text-[#A9743F]" />
                <span className="text-sm font-medium">{config.address}</span>
              </div>
              <div className="flex items-center space-x-3 text-[#14161A]">
                <ShieldCheck className="w-5 h-5 text-[#A9743F]" />
                <span className="text-sm font-medium">{config.creci} · {config.name}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Form */}
        <div className="lg:col-span-7 bg-[#FFFDF9] border border-[#EFE7DA] p-8 lg:p-10 shadow-sm">
          {submitted ? (
            <div className="py-16 text-center space-y-4">
              <CheckCircle2 className="w-16 h-16 text-[#A9743F] mx-auto" />
              <h3 className="font-serif-display text-3xl font-medium text-[#14161A]">Mensagem Recebida</h3>
              <p className="text-sm text-[#6B655B] max-w-md mx-auto">
                Obrigado pelo contato. Decmar Andrade retornará em breve com total prioridade e discrição.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <h3 className="font-serif-display text-2xl font-medium text-[#14161A]">Envie sua Mensagem</h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#8A8378] mb-1.5 font-medium">Seu Nome</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Nome completo"
                    className="w-full bg-[#FAF7F1] border border-[#EFE7DA] p-3.5 text-sm text-[#14161A] focus:outline-none focus:border-[#A9743F]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#8A8378] mb-1.5 font-medium">WhatsApp / Telefone</label>
                  <input
                    type="text"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="(54) 99999-9999"
                    className="w-full bg-[#FAF7F1] border border-[#EFE7DA] p-3.5 text-sm text-[#14161A] focus:outline-none focus:border-[#A9743F]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#8A8378] mb-1.5 font-medium">E-mail</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="seu@email.com"
                    className="w-full bg-[#FAF7F1] border border-[#EFE7DA] p-3.5 text-sm text-[#14161A] focus:outline-none focus:border-[#A9743F]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#8A8378] mb-1.5 font-medium">Objetivo</label>
                  <select
                    value={interestType}
                    onChange={(e) => setInterestType(e.target.value)}
                    className="w-full bg-[#FAF7F1] border border-[#EFE7DA] p-3.5 text-sm text-[#14161A] focus:outline-none focus:border-[#A9743F]"
                  >
                    <option value="Comprar Imóvel">Comprar Imóvel</option>
                    <option value="Vender Imóvel">Vender meu Imóvel</option>
                    <option value="Investir em Gramado e Canela">Investir em Gramado e Canela</option>
                    <option value="Outros Assuntos">Outros Assuntos</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-wider text-[#8A8378] mb-1.5 font-medium">Mensagem</label>
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Conte um pouco sobre o que você procura na Serra Gaúcha..."
                  className="w-full bg-[#FAF7F1] border border-[#EFE7DA] p-3.5 text-sm text-[#14161A] focus:outline-none focus:border-[#A9743F]"
                />
              </div>

              <button
                type="submit"
                className="btn-fx w-full bg-[#A9743F] text-white py-4 rounded-full text-xs uppercase tracking-[0.2em] font-medium hover:bg-[#8e5f33] cursor-pointer shadow-sm"
              >
                Enviar Mensagem com Sigilo
              </button>

              <p className="text-[11px] text-center text-[#8A8378]">
                Suas informações são tratadas com total confidencialidade em conformidade com a LGPD.
              </p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};
