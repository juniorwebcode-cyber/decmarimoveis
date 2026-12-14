import React, { useState, useRef, useEffect } from 'react';
import { BrokerConfig, Property } from '../types';
import { X, Send, MessageCircle } from 'lucide-react';
import {
  OfficialInstagramIcon,
  OfficialWhatsAppIcon,
} from './FloatingSocialButtons';

interface VirtualAssistantProps {
  config: BrokerConfig;
  properties: Property[];
}

interface ChatMessage {
  id: string;
  sender: 'assistant' | 'user';
  text: string;
  showSocialLinks?: boolean;
}

const HELENA_PORTRAIT =
  '/src/assets/images/assistant_helena_portrait_1797272220200.jpg';

export const VirtualAssistant: React.FC<VirtualAssistantProps> = ({
  config,
  properties,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'assistant',
      text: `Olá! Eu sou a Helena, assistente digital de ${config.name}. Posso tirar dúvidas rápidas sobre os imóveis em Gramado e Canela ou levar você direto para nossas redes sociais.`,
      showSocialLinks: true,
    },
  ]);

  const scrollEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen && scrollEndRef.current) {
      scrollEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const whatsappNumber = config.phone.replace(/\D/g, '');
  const whatsappUrl =
    config.whatsappConfirmed && whatsappNumber
      ? `https://wa.me/55${whatsappNumber}?text=Olá%20Decmar,%20conversei%20com%20a%20Helena%20no%20site%20e%20gostaria%20de%20atendimento.`
      : `tel:+55${whatsappNumber}`;

  const instagramUrl =
    config.instagramUrl || 'https://www.instagram.com/gramadoecanelaimoveis/';

  const publishedCount = properties.filter((p) => p.status === 'publicado').length;

  const generateReply = (question: string): { text: string; showSocialLinks: boolean } => {
    const q = question.toLowerCase();

    if (
      q.includes('instagram') ||
      q.includes('rede') ||
      q.includes('whatsapp') ||
      q.includes('contato') ||
      q.includes('telefone') ||
      q.includes('falar')
    ) {
      return {
        text: `Será um prazer atender você diretamente! No Instagram (${config.instagram}) mostramos bastidores e lançamentos da Serra Gaúcha, e pelo WhatsApp (${config.phone}) você fala direto com ${config.name}.`,
        showSocialLinks: true,
      };
    }

    if (q.includes('visita') || q.includes('agendar') || q.includes('horário') || q.includes('horario')) {
      return {
        text: `As visitas em Gramado e Canela são privadas e agendadas com hora marcada conforme sua disponibilidade, inclusive aos finais de semana. Clique abaixo para alinhar o melhor horário direto no WhatsApp.`,
        showSocialLinks: true,
      };
    }

    if (
      q.includes('regi') ||
      q.includes('gramado') ||
      q.includes('canela') ||
      q.includes('onde') ||
      q.includes('bairro') ||
      q.includes('condomínio') ||
      q.includes('condominio')
    ) {
      return {
        text: `Atuamos em condomínios fechados e bairros nobres de Gramado e Canela, como Alphaville Gramado e regiões arborizadas da Serra Gaúcha. Quer receber opções personalizadas no seu WhatsApp ou acompanhar novidades no Instagram?`,
        showSocialLinks: true,
      };
    }

    if (
      q.includes('valor') ||
      q.includes('preço') ||
      q.includes('preco') ||
      q.includes('financ') ||
      q.includes('imóve') ||
      q.includes('imove') ||
      q.includes('casa') ||
      q.includes('apartamento')
    ) {
      return {
        text: `Temos atualmente ${publishedCount > 0 ? `${publishedCount} imóvel(is) em destaque` : 'oportunidades selecionadas'} de médio e alto padrão, além de opções reservadas sob consulta. No WhatsApp enviamos o dossiê completo e condições de negociação.`,
        showSocialLinks: true,
      };
    }

    if (q.includes('creci') || q.includes('decmar') || q.includes('quem') || q.includes('experi')) {
      return {
        text: `${config.name} (${config.creci}) atua há 11 anos no mercado imobiliário de Gramado e Canela com atendimento direto, transparente e personalizado. Acompanhe também nosso dia a dia no Instagram ou chame no WhatsApp!`,
        showSocialLinks: true,
      };
    }

    return {
      text: `Entendi! Para uma resposta sob medida sobre valores, disponibilidade ou visita privada na Serra Gaúcha, recomendo falar diretamente com ${config.name} pelo WhatsApp ou conferir nossos lançamentos no Instagram.`,
      showSocialLinks: true,
    };
  };

  const handleSend = (customText?: string) => {
    const text = (customText ?? input).trim();
    if (!text) return;

    const userMsg: ChatMessage = {
      id: 'u_' + Date.now(),
      sender: 'user',
      text,
    };

    const reply = generateReply(text);
    const botMsg: ChatMessage = {
      id: 'a_' + (Date.now() + 1),
      sender: 'assistant',
      text: reply.text,
      showSocialLinks: reply.showSocialLinks,
    };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    if (!customText) setInput('');
  };

  const quickPrompts = [
    'Quais regiões vocês atendem?',
    'Como agendar uma visita?',
    'Imóveis disponíveis e valores',
    'Instagram e WhatsApp',
  ];

  return (
    <div className="fixed bottom-4 left-4 sm:bottom-6 sm:left-6 z-40">
      {!isOpen ? (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Abrir atendimento da assistente virtual Helena"
          className="btn-fx flex items-center gap-3 bg-[#FFFDF9] border border-[#E5DCC8] hover:border-[#A9743F] rounded-full p-1.5 sm:pr-5 shadow-[0_14px_34px_-10px_rgba(20,22,26,0.24)] cursor-pointer"
        >
          <img
            src={HELENA_PORTRAIT}
            alt="Helena - Assistente Virtual"
            referrerPolicy="no-referrer"
            decoding="async"
            className="w-11 h-11 rounded-full object-cover object-top border border-[#A9743F]/40 shrink-0"
          />
          <div className="hidden sm:block text-left pr-1">
            <div className="text-xs font-semibold text-[#14161A] leading-tight">
              Helena · Assistente
            </div>
            <div className="text-[11px] text-[#A9743F] leading-tight mt-0.5">
              Dúvidas e redes sociais
            </div>
          </div>
          <MessageCircle className="sm:hidden w-4 h-4 text-[#A9743F] mr-1.5" />
        </button>
      ) : (
        <div
          role="dialog"
          aria-label="Assistente Virtual Helena"
          className="w-[calc(100vw-2rem)] sm:w-[375px] bg-[#FFFDF9] border border-[#E5DCC8] rounded-3xl shadow-[0_24px_60px_-15px_rgba(20,22,26,0.28)] overflow-hidden flex flex-col"
        >
          {/* Header with Humanized Photo & Name */}
          <div className="bg-[#FAF7F1] border-b border-[#E5DCC8] px-5 py-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={HELENA_PORTRAIT}
                alt="Helena"
                referrerPolicy="no-referrer"
                decoding="async"
                className="w-12 h-12 rounded-full object-cover object-top border border-[#A9743F]/50 shrink-0"
              />
              <div className="min-w-0">
                <div className="font-serif-display text-xl font-semibold text-[#14161A] leading-none truncate">
                  Helena
                </div>
                <div className="text-[11px] uppercase tracking-[0.14em] text-[#A9743F] font-medium mt-1 truncate">
                  Assistente · {config.name}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Fechar assistente"
              className="btn-fx w-9 h-9 rounded-full bg-[#FFFDF9] border border-[#E5DCC8] flex items-center justify-center text-[#59534A] hover:text-[#14161A] hover:border-[#A9743F] cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Conversation Messages */}
          <div className="p-4 space-y-3.5 max-h-[300px] overflow-y-auto bg-[#FAF7F1]/50">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.sender === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[88%] px-4 py-3 text-xs sm:text-[13px] leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-[#14424A] text-white rounded-2xl rounded-br-sm'
                      : 'bg-[#FFFDF9] border border-[#E5DCC8] text-[#14161A] rounded-2xl rounded-bl-sm'
                  }`}
                >
                  {msg.text}
                </div>

                {msg.sender === 'assistant' && msg.showSocialLinks && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    <a
                      href={whatsappUrl}
                      target={config.whatsappConfirmed ? '_blank' : undefined}
                      rel={config.whatsappConfirmed ? 'noopener noreferrer' : undefined}
                      className="btn-fx inline-flex items-center gap-1.5 bg-[#FFFDF9] border border-[#25D366]/50 hover:border-[#25D366] text-[#14161A] px-3.5 py-1.5 rounded-full text-[11px] font-semibold"
                    >
                      <OfficialWhatsAppIcon className="w-4 h-4" />
                      <span>WhatsApp</span>
                    </a>
                    <a
                      href={instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-fx inline-flex items-center gap-1.5 bg-[#FFFDF9] border border-[#E5DCC8] hover:border-[#A9743F] text-[#14161A] px-3.5 py-1.5 rounded-full text-[11px] font-semibold"
                    >
                      <OfficialInstagramIcon className="w-4 h-4" />
                      <span>{config.instagram || 'Instagram'}</span>
                    </a>
                  </div>
                )}
              </div>
            ))}
            <div ref={scrollEndRef} />
          </div>

          {/* Quick Suggestion Buttons */}
          <div className="px-4 py-2.5 bg-[#FFFDF9] border-t border-[#EFE7DA] flex flex-wrap gap-1.5">
            {quickPrompts.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => handleSend(prompt)}
                className="btn-fx px-3 py-1.5 rounded-full bg-[#FAF7F1] border border-[#E5DCC8] hover:border-[#A9743F] text-[11px] text-[#59534A] hover:text-[#14161A] cursor-pointer"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Input Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="p-3 bg-[#FFFDF9] border-t border-[#E5DCC8] flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Pergunte sobre imóveis ou visita..."
              className="flex-1 bg-[#FAF7F1] border border-[#E5DCC8] rounded-full px-4 py-2.5 text-xs text-[#14161A] focus:outline-none focus:border-[#A9743F]"
            />
            <button
              type="submit"
              aria-label="Enviar mensagem"
              className="btn-fx w-10 h-10 rounded-full bg-[#A9743F] text-white flex items-center justify-center hover:bg-[#8e5f33] cursor-pointer shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
