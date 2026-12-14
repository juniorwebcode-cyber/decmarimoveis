import { initializeApp } from 'firebase/app';
import {
  getFirestore,
  collection,
  getDocs,
  getDoc,
  getDocFromServer,
  doc,
  setDoc,
  deleteDoc,
  query,
  orderBy,
  limit,
} from 'firebase/firestore';
import firebaseConfigData from '../../firebase-applet-config.json';
import { BrokerConfig, Property, Development, LandingPage, Lead } from '../types';

let db: ReturnType<typeof getFirestore> | null = null;
try {
  const app = initializeApp(firebaseConfigData);
  const databaseId = firebaseConfigData.firestoreDatabaseId;
  db = databaseId ? getFirestore(app, databaseId) : getFirestore(app);
} catch (e) {
  console.warn('Firebase init warning:', e);
}

export async function testFirestoreConnection(): Promise<void> {
  if (!db) return;
  try {
    await withTimeout(getDocFromServer(doc(db, 'test', 'connection')), 1500);
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn('Firestore offline mode active, using local state fallback.');
    }
  }
}

void testFirestoreConnection();

export { db };

export const DEFAULT_BROKER_PHOTO =
  'https://i.postimg.cc/brwM6qrm/Retrato-Profissional-em-Escritorio-Aconchegante.png';

// Default Broker Configuration based on Instagram bio & prompt
export const DEFAULT_CONFIG: BrokerConfig = {
  name: 'Decmar Andrade',
  commercialName: 'Decmar Andrade Imóveis',
  creci: 'CRECI 52340',
  experience: '11 anos de experiência em imóveis de médio e alto padrão em Gramado e Canela',
  bio: 'Atuo no mercado imobiliário da Serra gaúcha (Gramado e Canela) há anos, ajudando pessoas a encontrarem não apenas um imóvel, mas um espaço onde possam viver grandes momentos. Acredito que cada cliente tem uma história única, e meu papel é tornar essa jornada mais simples, segura e especial. Com transparência e dedicação, busco oferecer um atendimento próximo e personalizado, sempre focado nas necessidades de quem confia no meu trabalho. O protagonista é sempre o cliente.',
  phone: '(54) 99941-2278',
  whatsappConfirmed: true,
  email: 'contato@decmarandradeimoveis.com.br',
  address: 'Gramado e Canela, RS',
  instagram: '@gramadoecanelaimoveis',
  instagramUrl: 'https://www.instagram.com/gramadoecanelaimoveis/',
  cities: ['Gramado', 'Canela', 'Serra Gaúcha'],
  brokerPhoto: DEFAULT_BROKER_PHOTO,
  logoUrl: '',
  signatureUrl: '',
  entryVideoUrl: '',
  entryPosterUrl: '',
  theme: {
    primaryColor: '#14161A',
    accentColor: '#A9743F',
    fontHeading: 'Cormorant Garamond'
  },
  watermark: {
    enabled: true,
    position: 'bottom-right',
    opacity: 0.25,
    size: 0.15,
    margin: 0.04
  }
};

const CONFIG_DOC_ID = 'main_config';

export const GENERATED_PROPERTY_PHOTOS = {
  exterior: '/src/assets/images/gramado_alpine_villa_exterior_1797267344997.jpg',
  living: '/src/assets/images/gramado_villa_living_1797267346680.jpg',
  terrace: '/src/assets/images/gramado_villa_terrace_1797267347581.jpg',
  canela: '/src/assets/images/canela_forest_retreat_1797267348822.jpg',
  enclave: '/src/assets/images/gramado_enclave_vertical_1797267348873.jpg',
};

// Default test property if none exists
const TEST_PROPERTY: Property = {
  id: 'test_prop_777',
  code: 'DA-777',
  title: 'Residência Alpina em Condomínio Fechado',
  purpose: 'venda',
  type: 'casa',
  price: 3850000,
  city: 'Gramado',
  neighborhood: 'Alphaville Gramado',
  showAddress: true,
  areaBuilt: 420,
  areaTotal: 850,
  bedrooms: 4,
  suites: 4,
  bathrooms: 5,
  parkingSpaces: 4,
  description: 'Magnífica residência de alto padrão em condomínio fechado em Gramado, com arquitetura contemporânea alpina, lareira em pedra natural, calefação instalada, espaçoso living integrado com pé-direito duplo e amplos painéis envidraçados com vista espetacular para o verde da Serra Gaúcha. Acabamento primoroso em madeira nobre e mármore.',
  features: ['Lareira em Pedra', 'Calefação', 'Pé-direito Duplo', 'Suíte Master com Closet', 'Espaço Gourmet', 'Garagem Coberta'],
  differentials: ['Vista Panorâmica', 'Condomínio com Segurança 24h', 'Clube Exclusivo', 'Acabamento Importado'],
  status: 'publicado',
  featured: true,
  order: 1,
  photos: [
    {
      id: 'p1',
      originalUrl: GENERATED_PROPERTY_PHOTOS.exterior,
      publicUrl: GENERATED_PROPERTY_PHOTOS.exterior,
      watermarked: false,
      isCover: true,
      order: 0
    },
    {
      id: 'p2',
      originalUrl: GENERATED_PROPERTY_PHOTOS.living,
      publicUrl: GENERATED_PROPERTY_PHOTOS.living,
      watermarked: false,
      isCover: false,
      order: 1
    },
    {
      id: 'p3',
      originalUrl: GENERATED_PROPERTY_PHOTOS.terrace,
      publicUrl: GENERATED_PROPERTY_PHOTOS.terrace,
      watermarked: false,
      isCover: false,
      order: 2
    },
    {
      id: 'p4',
      originalUrl: GENERATED_PROPERTY_PHOTOS.canela,
      publicUrl: GENERATED_PROPERTY_PHOTOS.canela,
      watermarked: false,
      isCover: false,
      order: 3
    }
  ],
  videoUrl: '',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString()
};

function withTimeout<T>(promise: Promise<T>, ms = 1500): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) =>
      setTimeout(() => reject(new Error('Firestore timeout')), ms)
    ),
  ]);
}

export function getInitialConfig(): BrokerConfig {
  try {
    const local = localStorage.getItem('decmar_config');
    if (local) {
      const parsed = JSON.parse(local);
      return {
        ...DEFAULT_CONFIG,
        ...parsed,
        brokerPhoto: parsed?.brokerPhoto || DEFAULT_BROKER_PHOTO,
      };
    }
  } catch (e) {}
  return DEFAULT_CONFIG;
}

export function getInitialProperties(): Property[] {
  try {
    const local = localStorage.getItem('decmar_properties');
    if (local) {
      const parsed = JSON.parse(local);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return normalizeTestPropertyPhotos(parsed);
      }
    }
  } catch (e) {}
  return [TEST_PROPERTY];
}

export async function fetchConfig(): Promise<BrokerConfig> {
  try {
    if (!db) throw new Error('Firestore not initialized');
    const docRef = doc(db, 'settings', CONFIG_DOC_ID);
    const snap = await withTimeout(getDoc(docRef), 1500);
    if (snap.exists()) {
      const data = snap.data() as BrokerConfig;
      const merged = {
        ...DEFAULT_CONFIG,
        ...data,
        brokerPhoto: data?.brokerPhoto || DEFAULT_BROKER_PHOTO,
      };
      localStorage.setItem('decmar_config', JSON.stringify(merged));
      return merged;
    } else {
      void withTimeout(setDoc(docRef, DEFAULT_CONFIG), 1500).catch(() => {});
      return DEFAULT_CONFIG;
    }
  } catch (err) {
    return getInitialConfig();
  }
}

export async function saveConfig(config: BrokerConfig): Promise<void> {
  localStorage.setItem('decmar_config', JSON.stringify(config));
  try {
    if (db) {
      const docRef = doc(db, 'settings', CONFIG_DOC_ID);
      await withTimeout(setDoc(docRef, config, { merge: true }), 1500);
    }
  } catch (err) {
    console.warn('Config saved locally (offline mode):', err);
  }
}

function normalizeTestPropertyPhotos(props: Property[]): Property[] {
  return props.map((p) => {
    if (
      p.code === 'DA-777' &&
      p.photos?.some((ph) => ph.publicUrl.includes('unsplash.com'))
    ) {
      return { ...p, photos: TEST_PROPERTY.photos };
    }
    return p;
  });
}

// PROPERTIES
export async function fetchProperties(): Promise<Property[]> {
  try {
    if (!db) throw new Error('Firestore not initialized');
    const q = query(collection(db, 'properties'), orderBy('createdAt', 'desc'), limit(100));
    const snapshot = await withTimeout(getDocs(q), 1500);
    const props = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Property));

    if (props.length === 0) {
      void saveProperty(TEST_PROPERTY).catch(() => {});
      return [TEST_PROPERTY];
    }
    const normalized = normalizeTestPropertyPhotos(props);
    localStorage.setItem('decmar_properties', JSON.stringify(normalized));
    return normalized;
  } catch (err) {
    return getInitialProperties();
  }
}

export async function saveProperty(property: Omit<Property, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }): Promise<string> {
  const now = new Date().toISOString();
  const id = property.id || 'prop_' + Math.random().toString(36).substring(2, 9);
  const fullProperty: Property = {
    ...property,
    id,
    createdAt: property.id ? (property as any).createdAt || now : now,
    updatedAt: now
  };

  try {
    const existing = JSON.parse(localStorage.getItem('decmar_properties') || '[]');
    const idx = existing.findIndex((p: Property) => p.id === id);
    if (idx >= 0) {
      existing[idx] = fullProperty;
    } else {
      existing.unshift(fullProperty);
    }
    localStorage.setItem('decmar_properties', JSON.stringify(existing));
  } catch (e) {}

  try {
    if (db) {
      const docRef = doc(db, 'properties', id);
      await withTimeout(setDoc(docRef, fullProperty, { merge: true }), 1500);
    }
  } catch (err) {
    console.warn('Property saved locally (offline mode):', err);
  }

  return id;
}

export async function deleteProperty(id: string): Promise<void> {
  try {
    const existing = JSON.parse(localStorage.getItem('decmar_properties') || '[]');
    const filtered = existing.filter((p: Property) => p.id !== id);
    localStorage.setItem('decmar_properties', JSON.stringify(filtered));
  } catch (e) {}

  try {
    if (db) {
      await withTimeout(deleteDoc(doc(db, 'properties', id)), 1500);
    }
  } catch (err) {
    console.warn('Property deleted locally (offline mode):', err);
  }
}

// DEVELOPMENTS
export async function fetchDevelopments(): Promise<Development[]> {
  try {
    if (!db) throw new Error('Firestore not initialized');
    const q = query(collection(db, 'developments'), orderBy('createdAt', 'desc'));
    const snapshot = await withTimeout(getDocs(q), 1500);
    return snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Development));
  } catch (err) {
    const local = localStorage.getItem('decmar_developments');
    if (local) {
      try { return JSON.parse(local); } catch (e) {}
    }
    return [];
  }
}

export async function saveDevelopment(dev: Omit<Development, 'id' | 'createdAt'> & { id?: string }): Promise<string> {
  const now = new Date().toISOString();
  const id = dev.id || 'dev_' + Math.random().toString(36).substring(2, 9);
  const fullDev = { ...dev, id, createdAt: now };

  try {
    const existing = JSON.parse(localStorage.getItem('decmar_developments') || '[]');
    const idx = existing.findIndex((d: Development) => d.id === id);
    if (idx >= 0) existing[idx] = fullDev;
    else existing.unshift(fullDev);
    localStorage.setItem('decmar_developments', JSON.stringify(existing));
  } catch (e) {}

  try {
    if (db) {
      await withTimeout(setDoc(doc(db, 'developments', id), fullDev, { merge: true }), 1500);
    }
  } catch (err) {}

  return id;
}

export async function deleteDevelopment(id: string): Promise<void> {
  try {
    const existing = JSON.parse(localStorage.getItem('decmar_developments') || '[]');
    localStorage.setItem('decmar_developments', JSON.stringify(existing.filter((d: Development) => d.id !== id)));
  } catch (e) {}

  try {
    if (db) await withTimeout(deleteDoc(doc(db, 'developments', id)), 1500);
  } catch (err) {}
}

// LANDING PAGES
export async function fetchLandingPages(): Promise<LandingPage[]> {
  try {
    if (!db) throw new Error('Firestore not initialized');
    const snapshot = await withTimeout(getDocs(collection(db, 'landingPages')), 1500);
    return snapshot.docs.map(d => ({ id: d.id, ...d.data() } as LandingPage));
  } catch (err) {
    const local = localStorage.getItem('decmar_landing_pages');
    if (local) {
      try { return JSON.parse(local); } catch (e) {}
    }
    return [];
  }
}

export async function saveLandingPage(lp: Omit<LandingPage, 'id' | 'createdAt'> & { id?: string }): Promise<string> {
  const now = new Date().toISOString();
  const id = lp.id || 'lp_' + Math.random().toString(36).substring(2, 9);
  const fullLp = { ...lp, id, views: 0, leadsCount: 0, createdAt: now };

  try {
    const existing = JSON.parse(localStorage.getItem('decmar_landing_pages') || '[]');
    const idx = existing.findIndex((l: LandingPage) => l.id === id);
    if (idx >= 0) existing[idx] = fullLp;
    else existing.unshift(fullLp);
    localStorage.setItem('decmar_landing_pages', JSON.stringify(existing));
  } catch (e) {}

  try {
    if (db) {
      await withTimeout(setDoc(doc(db, 'landingPages', id), fullLp, { merge: true }), 1500);
    }
  } catch (err) {}

  return id;
}

export async function deleteLandingPage(id: string): Promise<void> {
  try {
    const existing = JSON.parse(localStorage.getItem('decmar_landing_pages') || '[]');
    localStorage.setItem('decmar_landing_pages', JSON.stringify(existing.filter((l: LandingPage) => l.id !== id)));
  } catch (e) {}

  try {
    if (db) await withTimeout(deleteDoc(doc(db, 'landingPages', id)), 1500);
  } catch (err) {}
}

// LEADS
export async function fetchLeads(): Promise<Lead[]> {
  try {
    if (!db) throw new Error('Firestore not initialized');
    const q = query(collection(db, 'leads'), orderBy('createdAt', 'desc'));
    const snapshot = await withTimeout(getDocs(q), 1500);
    return snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Lead));
  } catch (err) {
    const local = localStorage.getItem('decmar_leads');
    if (local) {
      try { return JSON.parse(local); } catch (e) {}
    }
    return [];
  }
}

export async function saveLead(lead: Omit<Lead, 'id' | 'createdAt' | 'status'>): Promise<string> {
  const now = new Date().toISOString();
  const id = 'lead_' + Math.random().toString(36).substring(2, 9);
  const fullLead: Lead = { ...lead, id, status: 'novo', createdAt: now };

  try {
    const existing = JSON.parse(localStorage.getItem('decmar_leads') || '[]');
    existing.unshift(fullLead);
    localStorage.setItem('decmar_leads', JSON.stringify(existing));
  } catch (e) {}

  try {
    if (db) {
      await withTimeout(
        setDoc(
          doc(db, 'leads', id),
          { ...lead, id, status: 'novo', createdAt: now },
          { merge: true }
        ),
        1500
      );
    }
  } catch (err) {}

  return id;
}

export async function updateLeadStatus(id: string, status: Lead['status'], notes?: string): Promise<void> {
  try {
    const existing = JSON.parse(localStorage.getItem('decmar_leads') || '[]');
    const idx = existing.findIndex((l: Lead) => l.id === id);
    if (idx >= 0) {
      existing[idx].status = status;
      if (notes !== undefined) existing[idx].notes = notes;
      localStorage.setItem('decmar_leads', JSON.stringify(existing));
    }
  } catch (e) {}

  try {
    if (db) {
      await withTimeout(
        setDoc(
          doc(db, 'leads', id),
          { status, ...(notes !== undefined ? { notes } : {}) },
          { merge: true }
        ),
        1500
      );
    }
  } catch (err) {}
}
