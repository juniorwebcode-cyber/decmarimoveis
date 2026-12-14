import React, { useState, useMemo, useEffect } from 'react';
import { Property, BrokerConfig } from '../types';
import { PropertyCard } from './PropertyCard';
import { Search, RotateCcw } from 'lucide-react';

export interface PropertySearchFilters {
  purpose: string;
  type: string;
  query: string;
  city: string;
  minBedrooms?: number;
  maxPrice?: number;
}

interface PropertyListProps {
  properties: Property[];
  config: BrokerConfig;
  onSelectProperty: (property: Property) => void;
  initialFilters?: PropertySearchFilters;
}

export const PropertyList: React.FC<PropertyListProps> = ({
  properties,
  config,
  onSelectProperty,
  initialFilters,
}) => {
  const [purpose, setPurpose] = useState(initialFilters?.purpose || 'todos');
  const [type, setType] = useState(initialFilters?.type || 'todos');
  const [city, setCity] = useState(initialFilters?.city || 'todos');
  const [searchQuery, setSearchQuery] = useState(initialFilters?.query || '');
  const [minBedrooms, setMinBedrooms] = useState<number>(
    initialFilters?.minBedrooms || 0
  );
  const [maxPrice, setMaxPrice] = useState<number>(
    initialFilters?.maxPrice || 0
  );
  const [sortBy, setSortBy] = useState<'recent' | 'price_desc' | 'price_asc' | 'area_desc'>('recent');

  useEffect(() => {
    if (!initialFilters) return;
    setPurpose(initialFilters.purpose || 'todos');
    setType(initialFilters.type || 'todos');
    setCity(initialFilters.city || 'todos');
    setSearchQuery(initialFilters.query || '');
    setMinBedrooms(initialFilters.minBedrooms || 0);
    setMaxPrice(initialFilters.maxPrice || 0);
  }, [initialFilters]);

  const publishedProperties = useMemo(() => {
    return properties.filter((p) => p.status === 'publicado');
  }, [properties]);

  const filteredProperties = useMemo(() => {
    const filtered = publishedProperties.filter((p) => {
      if (purpose !== 'todos' && p.purpose !== purpose) return false;
      if (type !== 'todos' && p.type !== type) return false;
      if (city !== 'todos' && p.city.toLowerCase() !== city.toLowerCase())
        return false;
      if (minBedrooms > 0 && p.bedrooms < minBedrooms) return false;
      if (maxPrice > 0 && p.price !== null && p.price > maxPrice) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = p.title.toLowerCase().includes(q);
        const matchCode = p.code.toLowerCase().includes(q);
        const matchNeighborhood = p.neighborhood.toLowerCase().includes(q);
        const matchCity = p.city.toLowerCase().includes(q);
        if (!matchTitle && !matchCode && !matchNeighborhood && !matchCity)
          return false;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'price_desc') return (b.price || 0) - (a.price || 0);
      if (sortBy === 'price_asc')
        return (a.price || Number.MAX_SAFE_INTEGER) - (b.price || Number.MAX_SAFE_INTEGER);
      if (sortBy === 'area_desc')
        return (b.areaTotal || b.areaBuilt) - (a.areaTotal || a.areaBuilt);
      return (a.order || 0) - (b.order || 0);
    });
  }, [publishedProperties, purpose, type, city, minBedrooms, maxPrice, searchQuery, sortBy]);

  const handleResetFilters = () => {
    setPurpose('todos');
    setType('todos');
    setCity('todos');
    setSearchQuery('');
    setMinBedrooms(0);
    setMaxPrice(0);
    setSortBy('recent');
  };

  return (
    <section id="portfolio" className="py-20 lg:py-28 px-6 lg:px-12 bg-[#FAF7F1] border-t border-[#EFE7DA]">
      <div className="max-w-7xl mx-auto space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between border-b border-[#EFE7DA] pb-8 gap-6">
          <div className="space-y-3">
            <div className="text-xs uppercase tracking-[0.25em] text-[#A9743F] font-semibold">
              Portfólio Exclusivo
            </div>
            <h2 className="font-serif-display text-4xl lg:text-5xl font-normal text-[#14161A] [text-wrap:balance]">
              Imóveis em <span className="italic text-[#A9743F]">Destaque</span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs text-[#6B655B] mr-2 tabular-nums">
              {filteredProperties.length}{' '}
              {filteredProperties.length === 1 ? 'imóvel' : 'imóveis'}
            </span>
            {['todos', 'venda', 'aluguel'].map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPurpose(p)}
                className={`btn-fx px-5 py-2.5 rounded-full text-xs uppercase tracking-[0.15em] border cursor-pointer whitespace-nowrap ${
                  purpose === p
                    ? 'bg-[#14161A] text-white border-[#14161A] shadow-sm'
                    : 'bg-[#FFFDF9] text-[#6B655B] border-[#E5DCC8] hover:border-[#A9743F]'
                }`}
              >
                {p === 'todos' ? 'Todos' : p === 'venda' ? 'Venda' : 'Locação'}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-[#FFFDF9] p-6 border border-[#E5DCC8] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-[11px] uppercase tracking-[0.15em] text-[#8A8378] mb-1.5 font-semibold">
              Buscar por Código ou Bairro
            </label>
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Ex: Alphaville, Centro, DA-777"
                className="w-full bg-[#FAF7F1] border border-[#E5DCC8] px-4 py-2.5 text-sm text-[#14161A] focus:outline-none focus:border-[#A9743F] pl-10"
              />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8A8378]" />
            </div>
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-[0.15em] text-[#8A8378] mb-1.5 font-semibold">
              Tipologia
            </label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full bg-[#FAF7F1] border border-[#E5DCC8] px-4 py-2.5 text-sm text-[#14161A] focus:outline-none focus:border-[#A9743F]"
            >
              <option value="todos">Todos os Tipos</option>
              <option value="casa">Casa</option>
              <option value="apartamento">Apartamento</option>
              <option value="terreno">Terreno</option>
              <option value="rural">Rural / Chácara</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-[0.15em] text-[#8A8378] mb-1.5 font-semibold">
              Cidade
            </label>
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full bg-[#FAF7F1] border border-[#E5DCC8] px-4 py-2.5 text-sm text-[#14161A] focus:outline-none focus:border-[#A9743F]"
            >
              <option value="todos">Gramado e Canela</option>
              <option value="Gramado">Gramado</option>
              <option value="Canela">Canela</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-[0.15em] text-[#8A8378] mb-1.5 font-semibold">
              Ordenar por
            </label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="w-full bg-[#FAF7F1] border border-[#E5DCC8] px-4 py-2.5 text-sm text-[#14161A] focus:outline-none focus:border-[#A9743F]"
            >
              <option value="recent">Mais Recentes</option>
              <option value="price_desc">Maior Valor</option>
              <option value="price_asc">Menor Valor</option>
              <option value="area_desc">Maior Área</option>
            </select>
          </div>
        </div>

        {filteredProperties.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredProperties.map((property) => (
              <PropertyCard
                key={property.id}
                property={property}
                config={config}
                onSelect={onSelectProperty}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-[#FFFDF9] border border-[#E5DCC8] p-10 space-y-5">
            <h3 className="font-serif-display text-3xl font-normal text-[#14161A]">
              {publishedProperties.length === 0
                ? 'Portfólio Exclusivo em Preparação'
                : 'Nenhum imóvel encontrado com estes critérios'}
            </h3>
            <p className="text-sm text-[#6B655B] max-w-md mx-auto">
              {publishedProperties.length === 0
                ? 'Novas oportunidades de médio e alto padrão em Gramado e Canela serão publicadas em breve. Fale diretamente com Decmar.'
                : 'Ajuste os filtros aplicados ou limpe a busca para visualizar todo o portfólio disponível.'}
            </p>
            {publishedProperties.length > 0 && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="btn-fx inline-flex items-center gap-2 border border-[#14161A] text-[#14161A] px-7 py-3 rounded-full text-xs uppercase tracking-[0.2em] hover:bg-[#14161A] hover:text-white cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Limpar Filtros</span>
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
