export interface BrokerConfig {
  name: string;
  commercialName: string;
  creci: string;
  experience: string;
  bio: string;
  phone: string;
  whatsappConfirmed: boolean;
  email: string;
  address: string;
  instagram: string;
  instagramUrl: string;
  cities: string[];
  brokerPhoto: string;
  logoUrl: string;
  signatureUrl: string;
  entryVideoUrl: string;
  entryPosterUrl: string;
  theme: {
    primaryColor: string;
    accentColor: string;
    fontHeading: string;
  };
  watermark: {
    enabled: boolean;
    position: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left' | 'center';
    opacity: number; // 0.12 - 0.35
    size: number; // 0.10 - 0.20
    margin: number; // 0.035
  };
}

export interface PropertyPhoto {
  id: string;
  originalUrl: string;
  publicUrl: string;
  watermarked: boolean;
  isCover: boolean;
  order: number;
}

export interface Property {
  id: string;
  code: string;
  title: string;
  purpose: 'venda' | 'aluguel';
  type: 'casa' | 'apartamento' | 'terreno' | 'comercial' | 'rural' | 'chacara';
  price: number | null; // null means "Sob consulta"
  city: string;
  neighborhood: string;
  address?: string;
  showAddress: boolean;
  areaBuilt: number;
  areaTotal: number;
  bedrooms: number;
  suites: number;
  bathrooms: number;
  parkingSpaces: number;
  condoFee?: number;
  iptu?: number;
  description: string;
  features: string[];
  differentials: string[];
  status: 'rascunho' | 'publicado' | 'oculto';
  featured: boolean;
  order: number;
  photos: PropertyPhoto[];
  videoUrl?: string;
  virtualTourUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Development {
  id: string;
  name: string;
  builder: string;
  city: string;
  neighborhood: string;
  constructionStatus: 'lancamento' | 'em_obras' | 'pronto';
  deliveryDate: string;
  priceFrom: number | null;
  description: string;
  differentials: string[];
  photos: PropertyPhoto[];
  videoUrl?: string;
  floorPlans: { name: string; bedrooms: number; suites: number; area: number; priceFrom?: number }[];
  status: 'rascunho' | 'publicado' | 'oculto';
  featured: boolean;
  createdAt: string;
}

export interface LandingPage {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  targetType: 'imovel' | 'empreendimento';
  targetId: string;
  bannerUrl: string;
  published: boolean;
  views: number;
  leadsCount: number;
  createdAt: string;
}

export interface Lead {
  id: string;
  name: string;
  phone: string;
  email: string;
  message: string;
  interestType: string;
  propertyId?: string;
  propertyName?: string;
  sourcePage: string;
  utm?: string;
  status: 'novo' | 'em_atendimento' | 'agendado' | 'convertido' | 'perdido';
  createdAt: string;
  notes?: string;
}
