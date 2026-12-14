import React, { useState, useEffect } from 'react';
import {
  BrokerConfig,
  Property,
  Development,
  LandingPage,
  Lead,
  PropertyPhoto,
} from '../types';
import { checkImageTransparency } from '../services/watermarkService';
import {
  uploadMediaToVercelBlob,
  deleteMediaFromVercelBlob,
  AdminSessionExpiredError,
} from '../services/mediaUploadService';
import {
  Lock,
  X,
  Plus,
  Trash2,
  Edit,
  Save,
  CheckCircle2,
  Building2,
  Home,
  FileText,
  Users,
  Settings,
  LogOut,
  Sparkles,
  CloudUpload,
  AlertCircle,
  Star,
  Video,
} from 'lucide-react';

interface AdminPanelProps {
  config: BrokerConfig;
  properties: Property[];
  developments: Development[];
  landingPages: LandingPage[];
  leads: Lead[];
  onClose: () => void;
  onSaveConfig: (newConfig: BrokerConfig) => Promise<void>;
  onSaveProperty: (property: any) => Promise<void>;
  onDeleteProperty: (id: string) => Promise<void>;
  onSaveDevelopment: (dev: any) => Promise<void>;
  onDeleteDevelopment: (id: string) => Promise<void>;
  onSaveLandingPage: (lp: any) => Promise<void>;
  onDeleteLandingPage: (id: string) => Promise<void>;
  onUpdateLeadStatus: (
    id: string,
    status: Lead['status'],
    notes?: string
  ) => Promise<void>;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  config,
  properties,
  developments,
  landingPages,
  leads,
  onClose,
  onSaveConfig,
  onSaveProperty,
  onDeleteProperty,
  onSaveDevelopment,
  onDeleteDevelopment,
  onSaveLandingPage,
  onDeleteLandingPage,
  onUpdateLeadStatus,
}) => {
  // Server-issued Bearer token held exclusively in React memory
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [authStatusLoading, setAuthStatusLoading] = useState(true);
  const [authConfigured, setAuthConfigured] = useState<boolean>(true);
  const [blobConfigured, setBlobConfigured] = useState<boolean>(false);

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [activeTab, setActiveTab] = useState<
    'dashboard' | 'properties' | 'developments' | 'landingpages' | 'leads' | 'settings'
  >('dashboard');

  // Property Form State
  const [editingProperty, setEditingProperty] = useState<Partial<Property> | null>(null);
  const [propertyModalOpen, setPropertyModalOpen] = useState(false);
  const [uploadStatusMsg, setUploadStatusMsg] = useState<string | null>(null);
  const [uploadErrorMsg, setUploadErrorMsg] = useState<string | null>(null);
  const [uploadingMedia, setUploadingMedia] = useState(false);

  // Development & Landing Page Quick Modal States
  const [editingDev, setEditingDev] = useState<Partial<Development> | null>(null);
  const [devModalOpen, setDevModalOpen] = useState(false);
  const [editingLp, setEditingLp] = useState<Partial<LandingPage> | null>(null);
  const [lpModalOpen, setLpModalOpen] = useState(false);

  // Config State
  const [currentConfig, setCurrentConfig] = useState<BrokerConfig>(config);
  const [configSaved, setConfigSaved] = useState(false);
  const [settingsUploadMsg, setSettingsUploadMsg] = useState<string | null>(null);
  const [settingsUploadError, setSettingsUploadError] = useState<string | null>(null);
  const [uploadingSettingsMedia, setUploadingSettingsMedia] = useState(false);
  const [logoTransparent, setLogoTransparent] = useState<boolean | null>(null);

  useEffect(() => {
    setCurrentConfig(config);
    if (config.logoUrl) {
      checkImageTransparency(config.logoUrl).then(setLogoTransparent);
    }
  }, [config]);

  useEffect(() => {
    let active = true;
    fetch('/api/admin/status')
      .then(async (res) => {
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        return res.json();
      })
      .then((data) => {
        if (!active) return;
        setAuthConfigured(!!data?.configured);
        setBlobConfigured(!!data?.blobConfigured);
      })
      .catch(() => {
        if (!active) return;
        setAuthError(
          'Não foi possível conectar à API do painel administrativo. Verifique se o deploy na Vercel concluiu corretamente.'
        );
      })
      .finally(() => {
        if (active) setAuthStatusLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleUploadFailure = (
    err: unknown,
    setErrMsg: (msg: string | null) => void,
    fallback: string
  ) => {
    if (err instanceof AdminSessionExpiredError) {
      setAdminToken(null);
      setAuthError(err.message);
      return;
    }
    setErrMsg(err instanceof Error ? err.message : fallback);
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    if (!authConfigured) {
      if (password.length < 6) {
        setAuthError('A senha inicial deve ter no mínimo 6 caracteres.');
        return;
      }
      if (password !== confirmPassword) {
        setAuthError('As senhas digitadas não coincidem.');
        return;
      }
    }

    setAuthSubmitting(true);
    try {
      const endpoint = authConfigured ? '/api/admin/login' : '/api/admin/setup';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data?.needsSetup) {
          setAuthConfigured(false);
        }
        setAuthError(data?.error || 'Não foi possível autenticar.');
        return;
      }
      setAdminToken(data.token);
      setAuthConfigured(true);
      setPassword('');
      setConfirmPassword('');
    } catch {
      setAuthError('Erro de conexão com o servidor.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  // Settings Device Uploads -> Compressed & Stored on Vercel Blob
  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !adminToken) return;
    setUploadingSettingsMedia(true);
    setSettingsUploadError(null);
    setSettingsUploadMsg('Comprimindo logo mantendo transparência e enviando para Vercel Blob...');
    try {
      const isTransparent = await checkImageTransparency(file);
      setLogoTransparent(isTransparent);

      const uploaded = await uploadMediaToVercelBlob(file, {
        folder: 'brand',
        authToken: adminToken,
        compress: {
          maxDimension: 900,
          targetMaxBytes: 220 * 1024,
          initialQuality: 0.9,
          minQuality: 0.8,
          preserveTransparency: true,
        },
      });
      setCurrentConfig((prev) => ({ ...prev, logoUrl: uploaded.url }));
      setSettingsUploadMsg(
        `Logo salva no Vercel Blob (${Math.round(uploaded.uploadedSize / 1024)} KB · economia de ${uploaded.savingsPct}%).`
      );
    } catch (err: unknown) {
      handleUploadFailure(
        err,
        setSettingsUploadError,
        'Erro ao enviar logo para Vercel Blob.'
      );
      setSettingsUploadMsg(null);
    } finally {
      setUploadingSettingsMedia(false);
      e.target.value = '';
    }
  };

  const handleBrokerPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !adminToken) return;
    setUploadingSettingsMedia(true);
    setSettingsUploadError(null);
    setSettingsUploadMsg('Otimizando retrato do corretor e enviando para Vercel Blob...');
    try {
      const uploaded = await uploadMediaToVercelBlob(file, {
        folder: 'brand',
        authToken: adminToken,
        compress: {
          maxDimension: 1600,
          targetMaxBytes: 380 * 1024,
          initialQuality: 0.86,
          minQuality: 0.76,
          preserveTransparency: file.type === 'image/png' || file.type === 'image/webp',
        },
      });
      setCurrentConfig((prev) => ({ ...prev, brokerPhoto: uploaded.url }));
      setSettingsUploadMsg(
        `Foto do corretor salva no Vercel Blob (${Math.round(uploaded.uploadedSize / 1024)} KB · -${uploaded.savingsPct}%).`
      );
    } catch (err: unknown) {
      handleUploadFailure(
        err,
        setSettingsUploadError,
        'Erro ao enviar retrato para Vercel Blob.'
      );
      setSettingsUploadMsg(null);
    } finally {
      setUploadingSettingsMedia(false);
      e.target.value = '';
    }
  };

  const handleSignatureUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !adminToken) return;
    setUploadingSettingsMedia(true);
    setSettingsUploadError(null);
    setSettingsUploadMsg('Otimizando assinatura e enviando para Vercel Blob...');
    try {
      const uploaded = await uploadMediaToVercelBlob(file, {
        folder: 'brand',
        authToken: adminToken,
        compress: {
          maxDimension: 800,
          targetMaxBytes: 150 * 1024,
          initialQuality: 0.9,
          minQuality: 0.8,
          preserveTransparency: true,
        },
      });
      setCurrentConfig((prev) => ({ ...prev, signatureUrl: uploaded.url }));
      setSettingsUploadMsg(
        `Assinatura salva no Vercel Blob (${Math.round(uploaded.uploadedSize / 1024)} KB).`
      );
    } catch (err: unknown) {
      handleUploadFailure(
        err,
        setSettingsUploadError,
        'Erro ao enviar assinatura para Vercel Blob.'
      );
      setSettingsUploadMsg(null);
    } finally {
      setUploadingSettingsMedia(false);
      e.target.value = '';
    }
  };

  const handleEntryVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !adminToken) return;
    setUploadingSettingsMedia(true);
    setSettingsUploadError(null);
    setSettingsUploadMsg('Enviando vídeo para Vercel Blob Storage...');
    try {
      const uploaded = await uploadMediaToVercelBlob(file, {
        folder: 'brand',
        authToken: adminToken,
        onProgress: (pct) =>
          setSettingsUploadMsg(`Enviando vídeo para Vercel Blob Storage (${pct}%)...`),
      });
      setCurrentConfig((prev) => ({ ...prev, entryVideoUrl: uploaded.url }));
      setSettingsUploadMsg('Vídeo enviado para o Vercel Blob com sucesso.');
    } catch (err: unknown) {
      handleUploadFailure(
        err,
        setSettingsUploadError,
        'Erro ao enviar vídeo para Vercel Blob.'
      );
      setSettingsUploadMsg(null);
    } finally {
      setUploadingSettingsMedia(false);
      e.target.value = '';
    }
  };

  // Property Photos Upload -> Maximum Quality-Preserving WebP Compression + Watermark + Vercel Blob
  const handlePropertyPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || !files.length || !editingProperty || !adminToken) return;

    setUploadingMedia(true);
    setUploadErrorMsg(null);

    const existingPhotos: PropertyPhoto[] = [...(editingProperty.photos || [])];
    const uploadedPhotos: PropertyPhoto[] = [];
    let totalOriginal = 0;
    let totalUploaded = 0;

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        setUploadStatusMsg(
          `Comprimindo e enviando foto ${i + 1} de ${files.length} para o Vercel Blob...`
        );

        const result = await uploadMediaToVercelBlob(file, {
          folder: 'properties',
          authToken: adminToken,
          compress: {
            maxDimension: 2048,
            targetMaxBytes: 460 * 1024,
            initialQuality: 0.86,
            minQuality: 0.74,
            watermark:
              currentConfig.watermark.enabled && currentConfig.logoUrl
                ? {
                    logoUrl: currentConfig.logoUrl,
                    config: currentConfig.watermark,
                  }
                : undefined,
          },
        });

        totalOriginal += result.originalSize;
        totalUploaded += result.uploadedSize;

        uploadedPhotos.push({
          id: 'photo_' + Math.random().toString(36).substring(2, 9),
          originalUrl: result.url,
          publicUrl: result.url,
          watermarked: currentConfig.watermark.enabled && !!currentConfig.logoUrl,
          isCover: existingPhotos.length === 0 && uploadedPhotos.length === 0,
          order: existingPhotos.length + uploadedPhotos.length,
        });
      }

      setEditingProperty({
        ...editingProperty,
        photos: [...existingPhotos, ...uploadedPhotos],
      });

      const savingsPct =
        totalOriginal > 0
          ? Math.max(0, Math.round(((totalOriginal - totalUploaded) / totalOriginal) * 100))
          : 0;
      setUploadStatusMsg(
        `${uploadedPhotos.length} foto(s) salvas no Vercel Blob · compressão média de ${savingsPct}% (${Math.round(
          totalUploaded / 1024
        )} KB total).`
      );
    } catch (err: unknown) {
      handleUploadFailure(
        err,
        setUploadErrorMsg,
        'Não foi possível concluir o envio para o Vercel Blob.'
      );
      setUploadStatusMsg(null);
    } finally {
      setUploadingMedia(false);
      e.target.value = '';
    }
  };

  // Property Video Upload -> Direct to Vercel Blob
  const handlePropertyVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingProperty || !adminToken) return;

    setUploadingMedia(true);
    setUploadErrorMsg(null);
    setUploadStatusMsg('Enviando vídeo do imóvel para o Vercel Blob...');

    try {
      const result = await uploadMediaToVercelBlob(file, {
        folder: 'properties',
        authToken: adminToken,
        onProgress: (pct) =>
          setUploadStatusMsg(`Enviando vídeo do imóvel para o Vercel Blob (${pct}%)...`),
      });
      setEditingProperty({ ...editingProperty, videoUrl: result.url });
      setUploadStatusMsg('Vídeo do imóvel salvo no Vercel Blob com sucesso.');
    } catch (err: unknown) {
      handleUploadFailure(
        err,
        setUploadErrorMsg,
        'Erro ao enviar vídeo para Vercel Blob.'
      );
      setUploadStatusMsg(null);
    } finally {
      setUploadingMedia(false);
      e.target.value = '';
    }
  };

  const handleSavePropertySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProperty) return;
    await onSaveProperty({
      code: editingProperty.code || 'DA-' + Math.floor(100 + Math.random() * 900),
      title: editingProperty.title || 'Imóvel Exclusivo',
      purpose: editingProperty.purpose || 'venda',
      type: editingProperty.type || 'casa',
      price: editingProperty.price !== undefined ? editingProperty.price : null,
      city: editingProperty.city || 'Gramado',
      neighborhood: editingProperty.neighborhood || 'Centro',
      showAddress: editingProperty.showAddress ?? true,
      areaBuilt: editingProperty.areaBuilt || 250,
      areaTotal: editingProperty.areaTotal || 500,
      bedrooms: editingProperty.bedrooms || 3,
      suites: editingProperty.suites || 1,
      bathrooms: editingProperty.bathrooms || 3,
      parkingSpaces: editingProperty.parkingSpaces || 2,
      description: editingProperty.description || '',
      features: editingProperty.features || [],
      differentials: editingProperty.differentials || [],
      status: editingProperty.status || 'publicado',
      featured: editingProperty.featured || false,
      order: editingProperty.order || 0,
      photos: editingProperty.photos || [],
      videoUrl: editingProperty.videoUrl || '',
      ...(editingProperty.id ? { id: editingProperty.id } : {}),
    });
    setPropertyModalOpen(false);
    setEditingProperty(null);
    setUploadStatusMsg(null);
    setUploadErrorMsg(null);
  };

  const handleSaveDevSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDev) return;
    await onSaveDevelopment({
      name: editingDev.name || 'Novo Empreendimento',
      builder: editingDev.builder || 'Construtora Parceira',
      city: editingDev.city || 'Gramado',
      neighborhood: editingDev.neighborhood || 'Centro',
      constructionStatus: editingDev.constructionStatus || 'lancamento',
      deliveryDate: editingDev.deliveryDate || '2027',
      priceFrom: editingDev.priceFrom ?? null,
      description: editingDev.description || '',
      differentials: editingDev.differentials || [],
      photos: editingDev.photos || [],
      floorPlans: editingDev.floorPlans || [],
      status: editingDev.status || 'publicado',
      featured: editingDev.featured ?? true,
      ...(editingDev.id ? { id: editingDev.id } : {}),
    });
    setDevModalOpen(false);
    setEditingDev(null);
  };

  const handleSaveLpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingLp) return;
    await onSaveLandingPage({
      slug: editingLp.slug || 'oferta-exclusiva',
      title: editingLp.title || 'Oportunidade Exclusiva',
      subtitle: editingLp.subtitle || 'Atendimento privado na Serra Gaúcha',
      targetType: editingLp.targetType || 'imovel',
      targetId: editingLp.targetId || '',
      bannerUrl: editingLp.bannerUrl || '',
      published: editingLp.published ?? true,
      ...(editingLp.id ? { id: editingLp.id } : {}),
    });
    setLpModalOpen(false);
    setEditingLp(null);
  };

  if (!adminToken) {
    return (
      <div className="fixed inset-0 z-50 bg-[#14161A]/85 flex items-center justify-center p-6">
        <div className="bg-[#FFFDF9] border border-[#EFE7DA] w-full max-w-md p-8 shadow-2xl relative space-y-6">
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar login administrativo"
            className="absolute right-4 top-4 text-[#8A8378] hover:text-[#14161A] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="text-center space-y-2">
            <div className="w-14 h-14 bg-[#FAF7F1] border border-[#EFE7DA] mx-auto flex items-center justify-center text-[#A9743F]">
              <Lock className="w-6 h-6" />
            </div>
            <h3 className="font-serif-display text-2xl font-medium text-[#14161A]">
              {authConfigured ? 'Painel Administrativo' : 'Configurar Senha do Painel'}
            </h3>
            <p className="text-xs text-[#8A8378] uppercase tracking-wider">
              {config.name} · {config.creci}
            </p>
          </div>

          {authStatusLoading ? (
            <div className="py-6 text-center text-xs text-[#8A8378] uppercase tracking-widest">
              Verificando servidor...
            </div>
          ) : (
            <form onSubmit={handleAuthSubmit} className="space-y-4">
              {!authConfigured && (
                <div className="p-3.5 bg-[#FAF7F1] border border-[#E5DCC8] text-xs text-[#59534A] leading-relaxed">
                  Primeiro acesso: defina uma senha administrativa segura para proteger seus imóveis e uploads no Vercel Blob.
                </div>
              )}

              <div>
                <label className="block text-[11px] uppercase tracking-wider text-[#8A8378] mb-1.5 font-medium">
                  {authConfigured ? 'Senha de Acesso' : 'Nova Senha (mín. 6 caracteres)'}
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Digite a senha..."
                  className="w-full bg-[#FAF7F1] border border-[#EFE7DA] p-3.5 text-sm text-[#14161A] focus:outline-none focus:border-[#A9743F]"
                />
              </div>

              {!authConfigured && (
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#8A8378] mb-1.5 font-medium">
                    Confirmar Senha
                  </label>
                  <input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repita a senha..."
                    className="w-full bg-[#FAF7F1] border border-[#EFE7DA] p-3.5 text-sm text-[#14161A] focus:outline-none focus:border-[#A9743F]"
                  />
                </div>
              )}

              {authError && <p className="text-xs text-red-600">{authError}</p>}

              <button
                type="submit"
                disabled={authSubmitting}
                className="btn-fx w-full rounded-full bg-[#A9743F] text-white py-3.5 text-xs uppercase tracking-[0.2em] font-medium hover:bg-[#8e5f33] cursor-pointer disabled:opacity-60"
              >
                {authSubmitting
                  ? 'Validando...'
                  : authConfigured
                  ? 'Entrar no Painel'
                  : 'Definir Senha e Entrar'}
              </button>
            </form>
          )}

          <div className="text-[11px] text-center text-[#8A8378] pt-2 border-t border-[#EFE7DA]">
            Autenticação validada no servidor com armazenamento em nuvem.
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-[#FAF7F1] overflow-y-auto flex flex-col">
      {/* Top Admin Header */}
      <header className="bg-[#FFFDF9] border-b border-[#EFE7DA] px-6 lg:px-8 py-4 flex items-center justify-between sticky top-0 z-30 shadow-sm">
        <div className="flex items-center space-x-4">
          <div className="font-serif-display text-xl font-bold text-[#14161A]">
            {config.name}{' '}
            <span className="text-xs text-[#A9743F] uppercase tracking-widest font-sans font-semibold">
              Admin
            </span>
          </div>
          <span
            className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] uppercase tracking-wider border ${
              blobConfigured
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-amber-50 border-amber-200 text-amber-800'
            }`}
          >
            <CloudUpload className="w-3 h-3" />
            <span>
              {blobConfigured
                ? 'Vercel Blob Conectado'
                : 'Configurar BLOB_READ_WRITE_TOKEN'}
            </span>
          </span>
        </div>

        <div className="flex items-center space-x-4">
          <button
            type="button"
            onClick={() => setAdminToken(null)}
            className="btn-fx flex items-center space-x-2 text-xs uppercase tracking-wider text-[#8A8378] hover:text-[#14161A] px-4 py-2 rounded-full border border-[#E5DCC8] cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sair</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="btn-fx flex items-center space-x-2 rounded-full bg-[#14424A] text-white px-6 py-2.5 text-xs uppercase tracking-widest hover:bg-[#14161A] cursor-pointer"
          >
            <span>Ver Site Público</span>
          </button>
        </div>
      </header>

      {/* Main Admin Layout */}
      <div className="flex-1 flex flex-col md:flex-row max-w-7xl mx-auto w-full p-6 lg:p-10 gap-8">
        {/* Sidebar Nav */}
        <aside className="w-full md:w-64 space-y-2 flex-shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('dashboard')}
            className={`w-full text-left px-5 py-3 text-xs uppercase tracking-widest font-semibold flex items-center space-x-3 transition-colors cursor-pointer ${
              activeTab === 'dashboard'
                ? 'bg-[#14161A] text-white'
                : 'bg-[#FFFDF9] text-[#6B655B] border border-[#EFE7DA] hover:border-[#A9743F]'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>Dashboard</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('properties')}
            className={`w-full text-left px-5 py-3 text-xs uppercase tracking-widest font-semibold flex items-center space-x-3 transition-colors cursor-pointer ${
              activeTab === 'properties'
                ? 'bg-[#14161A] text-white'
                : 'bg-[#FFFDF9] text-[#6B655B] border border-[#EFE7DA] hover:border-[#A9743F]'
            }`}
          >
            <Home className="w-4 h-4" />
            <span>Imóveis ({properties.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('developments')}
            className={`w-full text-left px-5 py-3 text-xs uppercase tracking-widest font-semibold flex items-center space-x-3 transition-colors cursor-pointer ${
              activeTab === 'developments'
                ? 'bg-[#14161A] text-white'
                : 'bg-[#FFFDF9] text-[#6B655B] border border-[#EFE7DA] hover:border-[#A9743F]'
            }`}
          >
            <Building2 className="w-4 h-4" />
            <span>Empreendimentos ({developments.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('landingpages')}
            className={`w-full text-left px-5 py-3 text-xs uppercase tracking-widest font-semibold flex items-center space-x-3 transition-colors cursor-pointer ${
              activeTab === 'landingpages'
                ? 'bg-[#14161A] text-white'
                : 'bg-[#FFFDF9] text-[#6B655B] border border-[#EFE7DA] hover:border-[#A9743F]'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Landing Pages ({landingPages.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('leads')}
            className={`w-full text-left px-5 py-3 text-xs uppercase tracking-widest font-semibold flex items-center space-x-3 transition-colors cursor-pointer ${
              activeTab === 'leads'
                ? 'bg-[#14161A] text-white'
                : 'bg-[#FFFDF9] text-[#6B655B] border border-[#EFE7DA] hover:border-[#A9743F]'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Leads ({leads.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('settings')}
            className={`w-full text-left px-5 py-3 text-xs uppercase tracking-widest font-semibold flex items-center space-x-3 transition-colors cursor-pointer ${
              activeTab === 'settings'
                ? 'bg-[#14161A] text-white'
                : 'bg-[#FFFDF9] text-[#6B655B] border border-[#EFE7DA] hover:border-[#A9743F]'
            }`}
          >
            <Settings className="w-4 h-4" />
            <span>Configurações &amp; Mídia</span>
          </button>
        </aside>

        {/* Content Area */}
        <main className="flex-1 space-y-8">
          {/* DASHBOARD TAB */}
          {activeTab === 'dashboard' && (
            <div className="space-y-8">
              <div className="bg-[#FFFDF9] border border-[#EFE7DA] p-8 space-y-4">
                <div className="text-xs uppercase tracking-[0.2em] text-[#A9743F] font-semibold">
                  Visão Geral
                </div>
                <h2 className="font-serif-display text-3xl font-normal text-[#14161A]">
                  Painel de Controle Decmar Andrade
                </h2>
                <p className="text-sm text-[#6B655B]">
                  Todos os uploads de fotos e vídeos de dispositivos internos são comprimidos automaticamente com preservação máxima de qualidade para o Vercel Blob Storage.
                </p>
              </div>

              {!blobConfigured && (
                <div className="bg-amber-50 border border-amber-200 p-5 flex items-start gap-3 text-xs text-amber-900">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
                  <div>
                    <strong className="font-semibold block mb-1">
                      Token do Vercel Blob pendente nas variáveis de ambiente
                    </strong>
                    Para liberar uploads de fotos e vídeos na Vercel, configure a variável de servidor <code className="font-mono">BLOB_READ_WRITE_TOKEN</code> (e defina <code className="font-mono">ADMIN_PASSCODE</code> + <code className="font-mono">SESSION_SECRET</code>) nas Environment Variables do projeto.
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-6 tabular-nums">
                <div className="bg-[#FFFDF9] border border-[#EFE7DA] p-6 space-y-2">
                  <div className="text-xs text-[#8A8378] uppercase tracking-widest">
                    Imóveis Publicados
                  </div>
                  <div className="font-serif-display text-4xl font-bold text-[#14161A]">
                    {properties.filter((p) => p.status === 'publicado').length}
                  </div>
                </div>
                <div className="bg-[#FFFDF9] border border-[#EFE7DA] p-6 space-y-2">
                  <div className="text-xs text-[#8A8378] uppercase tracking-widest">
                    Empreendimentos
                  </div>
                  <div className="font-serif-display text-4xl font-bold text-[#14161A]">
                    {developments.length}
                  </div>
                </div>
                <div className="bg-[#FFFDF9] border border-[#EFE7DA] p-6 space-y-2">
                  <div className="text-xs text-[#8A8378] uppercase tracking-widest">
                    Landing Pages
                  </div>
                  <div className="font-serif-display text-4xl font-bold text-[#14161A]">
                    {landingPages.length}
                  </div>
                </div>
                <div className="bg-[#FFFDF9] border border-[#EFE7DA] p-6 space-y-2">
                  <div className="text-xs text-[#8A8378] uppercase tracking-widest">
                    Leads Recebidos
                  </div>
                  <div className="font-serif-display text-4xl font-bold text-[#A9743F]">
                    {leads.length}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* PROPERTIES TAB */}
          {activeTab === 'properties' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between gap-4 flex-wrap">
                <div>
                  <h2 className="font-serif-display text-3xl font-normal text-[#14161A]">
                    Imóveis Cadastrados
                  </h2>
                  <p className="text-xs text-[#8A8378] uppercase tracking-widest">
                    Fotos e vídeos enviados direto para Vercel Blob com compressão WebP de alta fidelidade
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setUploadStatusMsg(null);
                    setUploadErrorMsg(null);
                    setEditingProperty({
                      purpose: 'venda',
                      type: 'casa',
                      city: 'Gramado',
                      neighborhood: 'Centro',
                      showAddress: true,
                      status: 'publicado',
                      featured: false,
                      photos: [],
                      features: [],
                      differentials: [],
                    });
                    setPropertyModalOpen(true);
                  }}
                  className="btn-fx flex items-center space-x-2 rounded-full bg-[#A9743F] text-white px-6 py-3 text-xs uppercase tracking-widest hover:bg-[#8e5f33] cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Novo Imóvel</span>
                </button>
              </div>

              <div className="bg-[#FFFDF9] border border-[#EFE7DA] overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#EFE7DA] text-[11px] uppercase tracking-widest text-[#8A8378] bg-[#FAF7F1]">
                      <th className="p-4">Cód / Título</th>
                      <th className="p-4">Local</th>
                      <th className="p-4">Valor</th>
                      <th className="p-4">Status</th>
                      <th className="p-4 text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFE7DA] text-sm text-[#14161A]">
                    {properties.map((p) => (
                      <tr key={p.id} className="hover:bg-[#FAF7F1]/50">
                        <td className="p-4">
                          <div className="font-semibold">{p.code}</div>
                          <div className="text-xs text-[#6B655B] line-clamp-1">
                            {p.title}
                          </div>
                        </td>
                        <td className="p-4 text-xs">
                          {p.neighborhood}, {p.city}
                        </td>
                        <td className="p-4 font-serif-display font-bold text-[#A9743F] tabular-nums">
                          {p.price !== null
                            ? `R$ ${p.price.toLocaleString('pt-BR')}`
                            : 'Sob consulta'}
                        </td>
                        <td className="p-4">
                          <span
                            className={`inline-block px-2.5 py-1 text-[10px] uppercase tracking-wider font-semibold ${
                              p.status === 'publicado'
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {p.status}
                          </span>
                        </td>
                        <td className="p-4 text-right space-x-2 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => {
                              setUploadStatusMsg(null);
                              setUploadErrorMsg(null);
                              setEditingProperty(p);
                              setPropertyModalOpen(true);
                            }}
                            className="p-2 bg-[#FAF7F1] border border-[#EFE7DA] text-[#14161A] hover:border-[#A9743F] cursor-pointer"
                            title="Editar"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteProperty(p.id)}
                            className="p-2 bg-[#FAF7F1] border border-[#EFE7DA] text-red-600 hover:border-red-600 cursor-pointer"
                            title="Excluir"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                    {properties.length === 0 && (
                      <tr>
                        <td colSpan={5} className="p-12 text-center text-[#8A8378]">
                          Nenhum imóvel cadastrado ainda. Clique em &ldquo;Novo Imóvel&rdquo; para começar.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* DEVELOPMENTS TAB */}
          {activeTab === 'developments' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-serif-display text-3xl font-normal text-[#14161A]">
                    Empreendimentos
                  </h2>
                  <p className="text-xs text-[#8A8378] uppercase tracking-widest">
                    Lançamentos e prédios na Serra Gaúcha
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setEditingDev({
                      constructionStatus: 'lancamento',
                      city: 'Gramado',
                      neighborhood: 'Centro',
                      status: 'publicado',
                      photos: [],
                      floorPlans: [],
                    });
                    setDevModalOpen(true);
                  }}
                  className="btn-fx flex items-center space-x-2 rounded-full bg-[#A9743F] text-white px-6 py-3 text-xs uppercase tracking-widest hover:bg-[#8e5f33] cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Novo Empreendimento</span>
                </button>
              </div>

              <div className="bg-[#FFFDF9] border border-[#EFE7DA] p-6 space-y-4">
                {developments.map((d) => (
                  <div
                    key={d.id}
                    className="flex items-center justify-between border-b border-[#EFE7DA] pb-4"
                  >
                    <div>
                      <h4 className="font-serif-display text-xl font-medium">{d.name}</h4>
                      <p className="text-xs text-[#8A8378]">
                        {d.builder} · {d.neighborhood}, {d.city}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteDevelopment(d.id)}
                      className="p-2 text-red-600 border border-[#EFE7DA] hover:border-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                {developments.length === 0 && (
                  <p className="text-center text-xs text-[#8A8378] py-8">
                    Nenhum empreendimento cadastrado.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* LANDING PAGES TAB */}
          {activeTab === 'landingpages' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-serif-display text-3xl font-normal text-[#14161A]">
                    Landing Pages
                  </h2>
                  <p className="text-xs text-[#8A8378] uppercase tracking-widest">
                    Páginas de conversão /oferta/[slug]
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setEditingLp({
                      slug: 'loteamento-' + Math.floor(Math.random() * 1000),
                      title: 'Oportunidade Exclusiva em Gramado',
                      published: true,
                    });
                    setLpModalOpen(true);
                  }}
                  className="btn-fx flex items-center space-x-2 rounded-full bg-[#A9743F] text-white px-6 py-3 text-xs uppercase tracking-widest hover:bg-[#8e5f33] cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Nova Landing Page</span>
                </button>
              </div>

              <div className="bg-[#FFFDF9] border border-[#EFE7DA] p-6 space-y-4">
                {landingPages.map((lp) => (
                  <div
                    key={lp.id}
                    className="flex items-center justify-between border-b border-[#EFE7DA] pb-4"
                  >
                    <div>
                      <h4 className="font-serif-display text-xl font-medium">
                        {lp.title}
                      </h4>
                      <p className="text-xs text-[#8A8378]">
                        /oferta/{lp.slug} · {lp.published ? 'Publicada' : 'Rascunho'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteLandingPage(lp.id)}
                      className="p-2 text-red-600 border border-[#EFE7DA] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                {landingPages.length === 0 && (
                  <p className="text-center text-xs text-[#8A8378] py-8">
                    Nenhuma landing page criada.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* LEADS TAB */}
          {activeTab === 'leads' && (
            <div className="space-y-6">
              <div>
                <h2 className="font-serif-display text-3xl font-normal text-[#14161A]">
                  Leads e Contatos
                </h2>
                <p className="text-xs text-[#8A8378] uppercase tracking-widest">
                  Histórico privado de interessados
                </p>
              </div>

              <div className="bg-[#FFFDF9] border border-[#EFE7DA] overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#EFE7DA] text-[11px] uppercase tracking-widest text-[#8A8378] bg-[#FAF7F1]">
                      <th className="p-4">Nome / Contato</th>
                      <th className="p-4">Interesse</th>
                      <th className="p-4">Mensagem</th>
                      <th className="p-4">Status</th>
                      <th className="p-4 text-right">Data</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFE7DA] text-sm text-[#14161A]">
                    {leads.map((l) => (
                      <tr key={l.id} className="hover:bg-[#FAF7F1]/50">
                        <td className="p-4">
                          <div className="font-semibold">{l.name}</div>
                          <div className="text-xs text-[#A9743F]">
                            {l.phone} · {l.email}
                          </div>
                        </td>
                        <td className="p-4 text-xs font-medium">
                          {l.interestType}{' '}
                          {l.propertyName ? `(${l.propertyName})` : ''}
                        </td>
                        <td className="p-4 text-xs text-[#6B655B] max-w-xs truncate">
                          {l.message}
                        </td>
                        <td className="p-4">
                          <select
                            value={l.status}
                            onChange={(e) =>
                              onUpdateLeadStatus(l.id, e.target.value as any)
                            }
                            className="bg-[#FAF7F1] border border-[#EFE7DA] text-xs p-1.5 focus:outline-none"
                          >
                            <option value="novo">Novo</option>
                            <option value="em_atendimento">Em Atendimento</option>
                            <option value="agendado">Agendado</option>
                            <option value="convertido">Convertido</option>
                            <option value="perdido">Perdido</option>
                          </select>
                        </td>
                        <td className="p-4 text-right text-xs text-[#8A8378] tabular-nums">
                          {new Date(l.createdAt).toLocaleDateString('pt-BR')}
                        </td>
                      </tr>
                    ))}
                    {leads.length === 0 && (
                      <tr>
                        <td colSpan={5} className="p-12 text-center text-[#8A8378]">
                          Nenhum lead recebido ainda.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* SETTINGS TAB */}
          {activeTab === 'settings' && (
            <div className="space-y-8 bg-[#FFFDF9] border border-[#EFE7DA] p-8">
              <div>
                <h2 className="font-serif-display text-3xl font-normal text-[#14161A]">
                  Configurações &amp; Mídia (Vercel Blob)
                </h2>
                <p className="text-xs text-[#8A8378] uppercase tracking-widest">
                  Identidade do corretor, logotipo transparente e armazenamento otimizado
                </p>
              </div>

              {settingsUploadMsg && (
                <div className="p-4 bg-[#FAF7F1] border border-[#A9743F] text-xs text-[#14161A]">
                  {settingsUploadMsg}
                </div>
              )}
              {settingsUploadError && (
                <div className="p-4 bg-red-50 border border-red-200 text-xs text-red-700">
                  {settingsUploadError}
                </div>
              )}

              <div className="space-y-6 pt-4 border-t border-[#EFE7DA]">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-[#8A8378] mb-1 font-medium">
                      Nome do Corretor
                    </label>
                    <input
                      type="text"
                      value={currentConfig.name}
                      onChange={(e) =>
                        setCurrentConfig({ ...currentConfig, name: e.target.value })
                      }
                      className="w-full bg-[#FAF7F1] border border-[#EFE7DA] p-3 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-[#8A8378] mb-1 font-medium">
                      CRECI
                    </label>
                    <input
                      type="text"
                      value={currentConfig.creci}
                      onChange={(e) =>
                        setCurrentConfig({ ...currentConfig, creci: e.target.value })
                      }
                      className="w-full bg-[#FAF7F1] border border-[#EFE7DA] p-3 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-[#8A8378] mb-1 font-medium">
                      WhatsApp / Telefone Público
                    </label>
                    <input
                      type="text"
                      value={currentConfig.phone}
                      onChange={(e) =>
                        setCurrentConfig({ ...currentConfig, phone: e.target.value })
                      }
                      className="w-full bg-[#FAF7F1] border border-[#EFE7DA] p-3 text-sm"
                    />
                  </div>
                  <div className="flex items-center space-x-3 pt-6">
                    <input
                      type="checkbox"
                      id="waConfirmed"
                      checked={currentConfig.whatsappConfirmed}
                      onChange={(e) =>
                        setCurrentConfig({
                          ...currentConfig,
                          whatsappConfirmed: e.target.checked,
                        })
                      }
                      className="w-4 h-4 accent-[#A9743F]"
                    />
                    <label
                      htmlFor="waConfirmed"
                      className="text-xs uppercase tracking-wider font-medium text-[#14161A]"
                    >
                      Este número é WhatsApp confirmado (ativa botões wa.me)
                    </label>
                  </div>
                </div>

                {/* Broker Portrait & Signature Uploads via Vercel Blob */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6 border-t border-[#EFE7DA]">
                  <div className="space-y-2">
                    <label className="block text-[11px] uppercase tracking-wider text-[#8A8378] font-medium">
                      Retrato do Corretor (Upload Interno → Vercel Blob)
                    </label>
                    <input
                      type="file"
                      accept="image/*"
                      disabled={uploadingSettingsMedia}
                      onChange={handleBrokerPhotoUpload}
                      className="text-xs"
                    />
                    {currentConfig.brokerPhoto && (
                      <div className="pt-2">
                        <img
                          src={currentConfig.brokerPhoto}
                          alt="Retrato atual"
                          className="h-24 w-auto object-contain border border-[#EFE7DA]"
                        />
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label className="block text-[11px] uppercase tracking-wider text-[#8A8378] font-medium">
                      Assinatura Digital (Transparente → Vercel Blob)
                    </label>
                    <input
                      type="file"
                      accept="image/png, image/webp"
                      disabled={uploadingSettingsMedia}
                      onChange={handleSignatureUpload}
                      className="text-xs"
                    />
                    {currentConfig.signatureUrl && (
                      <div className="pt-2">
                        <img
                          src={currentConfig.signatureUrl}
                          alt="Assinatura"
                          className="h-14 w-auto object-contain"
                        />
                      </div>
                    )}
                  </div>
                </div>

                {/* Logo & Watermark Settings */}
                <div className="space-y-4 pt-6 border-t border-[#EFE7DA]">
                  <h3 className="font-serif-display text-2xl font-medium text-[#14161A]">
                    Logotipo Transparente &amp; Marca d&apos;Água Automática
                  </h3>
                  <p className="text-xs text-[#6B655B]">
                    O site já conta com um emblema exclusivo com fundo transparente. Caso deseje substituí-lo ou aplicar marca d&apos;água personalizada nas fotos, envie um arquivo transparente abaixo (comprimido em WebP preservando transparência para o Vercel Blob).
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-center">
                    <div>
                      <label className="block text-[11px] uppercase tracking-wider text-[#8A8378] mb-2 font-medium">
                        Arquivo da Logo (PNG / WebP Transparente → Vercel Blob)
                      </label>
                      <input
                        type="file"
                        accept="image/png, image/webp"
                        disabled={uploadingSettingsMedia}
                        onChange={handleLogoUpload}
                        className="text-xs"
                      />
                      {currentConfig.logoUrl && (
                        <div className="mt-4 p-4 bg-[#FAF7F1] border border-[#EFE7DA] inline-block space-y-2">
                          <div className="text-[10px] uppercase text-[#8A8378]">
                            Prévia da Logo (Fundo Xadrez):
                          </div>
                          <div className="w-32 h-16 bg-[linear-gradient(45deg,#ccc_25%,transparent_25%),linear-gradient(-45deg,#ccc_25%,transparent_25%),linear-gradient(45deg,transparent_75%,#ccc_75%),linear-gradient(-45deg,transparent_75%,#ccc_75%)] bg-[size:16px_16px] bg-[position:0_0,0_8px,8px_-8px,-8px_0px] flex items-center justify-center p-2">
                            <img
                              src={currentConfig.logoUrl}
                              alt="Logo"
                              className="max-h-full object-contain"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setCurrentConfig({ ...currentConfig, logoUrl: '' })
                            }
                            className="block text-[10px] uppercase tracking-wider text-[#A9743F] underline cursor-pointer"
                          >
                            Restaurar Emblema Exclusivo do Site
                          </button>
                          {logoTransparent === false && (
                            <p className="text-xs text-amber-600 font-medium">
                              Atenção: Esta imagem não possui canal transparente real.
                            </p>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="space-y-4">
                      <div className="flex items-center space-x-3">
                        <input
                          type="checkbox"
                          id="wmEnabled"
                          checked={currentConfig.watermark.enabled}
                          onChange={(e) =>
                            setCurrentConfig({
                              ...currentConfig,
                              watermark: {
                                ...currentConfig.watermark,
                                enabled: e.target.checked,
                              },
                            })
                          }
                          className="w-4 h-4 accent-[#A9743F]"
                        />
                        <label
                          htmlFor="wmEnabled"
                          className="text-xs uppercase tracking-wider font-semibold"
                        >
                          Ativar marca d&apos;água automática nas fotos
                        </label>
                      </div>

                      <div>
                        <label className="block text-[11px] uppercase tracking-wider text-[#8A8378] mb-1">
                          Posição da Marca d&apos;Água
                        </label>
                        <select
                          value={currentConfig.watermark.position}
                          onChange={(e) =>
                            setCurrentConfig({
                              ...currentConfig,
                              watermark: {
                                ...currentConfig.watermark,
                                position: e.target.value as any,
                              },
                            })
                          }
                          className="w-full bg-[#FAF7F1] border border-[#EFE7DA] p-2.5 text-xs"
                        >
                          <option value="bottom-right">Inferior Direito</option>
                          <option value="bottom-left">Inferior Esquerdo</option>
                          <option value="top-right">Superior Direito</option>
                          <option value="top-left">Superior Esquerdo</option>
                          <option value="center">Centro</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] uppercase tracking-wider text-[#8A8378] mb-1">
                          Vídeo Institucional Opcional (Vercel Blob)
                        </label>
                        <input
                          type="file"
                          accept="video/mp4, video/webm, video/quicktime"
                          disabled={uploadingSettingsMedia}
                          onChange={handleEntryVideoUpload}
                          className="text-xs"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-6 border-t border-[#EFE7DA]">
                  <button
                    type="button"
                    disabled={uploadingSettingsMedia}
                    onClick={async () => {
                      await onSaveConfig(currentConfig);
                      setConfigSaved(true);
                      setTimeout(() => setConfigSaved(false), 3000);
                    }}
                    className="btn-fx inline-flex items-center space-x-2 rounded-full bg-[#A9743F] text-white px-8 py-3.5 text-xs uppercase tracking-[0.2em] hover:bg-[#8e5f33] cursor-pointer disabled:opacity-60"
                  >
                    <Save className="w-4 h-4" />
                    <span>Salvar Configurações</span>
                  </button>
                  {configSaved && (
                    <span className="text-xs text-emerald-600 font-medium ml-4 inline-flex items-center space-x-1">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Salvo com sucesso!</span>
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* PROPERTY EDIT/CREATE MODAL */}
          {propertyModalOpen && editingProperty && (
            <div className="fixed inset-0 z-50 bg-black/75 flex justify-center p-4 sm:p-6 overflow-y-auto">
              <div className="bg-[#FFFDF9] border border-[#EFE7DA] w-full max-w-3xl my-auto p-6 sm:p-8 shadow-2xl space-y-6">
                <div className="flex items-center justify-between border-b border-[#EFE7DA] pb-4">
                  <h3 className="font-serif-display text-2xl font-medium text-[#14161A]">
                    {editingProperty.id ? 'Editar Imóvel' : 'Novo Imóvel'}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setPropertyModalOpen(false)}
                    className="text-[#8A8378] hover:text-[#14161A] cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <form onSubmit={handleSavePropertySubmit} className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-[11px] uppercase tracking-wider text-[#8A8378] mb-1">
                        Título do Imóvel
                      </label>
                      <input
                        type="text"
                        required
                        value={editingProperty.title || ''}
                        onChange={(e) =>
                          setEditingProperty({
                            ...editingProperty,
                            title: e.target.value,
                          })
                        }
                        placeholder="Ex: Residência de Alto Padrão"
                        className="w-full bg-[#FAF7F1] border border-[#EFE7DA] p-3 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] uppercase tracking-wider text-[#8A8378] mb-1">
                        Código
                      </label>
                      <input
                        type="text"
                        required
                        value={editingProperty.code || ''}
                        onChange={(e) =>
                          setEditingProperty({ ...editingProperty, code: e.target.value })
                        }
                        placeholder="Ex: DA-101"
                        className="w-full bg-[#FAF7F1] border border-[#EFE7DA] p-3 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] uppercase tracking-wider text-[#8A8378] mb-1">
                        Finalidade
                      </label>
                      <select
                        value={editingProperty.purpose || 'venda'}
                        onChange={(e) =>
                          setEditingProperty({
                            ...editingProperty,
                            purpose: e.target.value as any,
                          })
                        }
                        className="w-full bg-[#FAF7F1] border border-[#EFE7DA] p-3 text-sm"
                      >
                        <option value="venda">Venda</option>
                        <option value="aluguel">Locação</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-[11px] uppercase tracking-wider text-[#8A8378] mb-1">
                        Tipo
                      </label>
                      <select
                        value={editingProperty.type || 'casa'}
                        onChange={(e) =>
                          setEditingProperty({
                            ...editingProperty,
                            type: e.target.value as any,
                          })
                        }
                        className="w-full bg-[#FAF7F1] border border-[#EFE7DA] p-3 text-sm"
                      >
                        <option value="casa">Casa</option>
                        <option value="apartamento">Apartamento</option>
                        <option value="terreno">Terreno</option>
                        <option value="rural">Rural / Chácara</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] uppercase tracking-wider text-[#8A8378] mb-1">
                        Valor (R$ ou vazio)
                      </label>
                      <input
                        type="number"
                        value={
                          editingProperty.price !== null &&
                          editingProperty.price !== undefined
                            ? editingProperty.price
                            : ''
                        }
                        onChange={(e) =>
                          setEditingProperty({
                            ...editingProperty,
                            price: e.target.value ? Number(e.target.value) : null,
                          })
                        }
                        placeholder="Ex: 2500000"
                        className="w-full bg-[#FAF7F1] border border-[#EFE7DA] p-3 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] uppercase tracking-wider text-[#8A8378] mb-1">
                        Cidade
                      </label>
                      <input
                        type="text"
                        required
                        value={editingProperty.city || 'Gramado'}
                        onChange={(e) =>
                          setEditingProperty({ ...editingProperty, city: e.target.value })
                        }
                        className="w-full bg-[#FAF7F1] border border-[#EFE7DA] p-3 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] uppercase tracking-wider text-[#8A8378] mb-1">
                        Bairro / Região
                      </label>
                      <input
                        type="text"
                        required
                        value={editingProperty.neighborhood || ''}
                        onChange={(e) =>
                          setEditingProperty({
                            ...editingProperty,
                            neighborhood: e.target.value,
                          })
                        }
                        placeholder="Ex: Alphaville, Centro"
                        className="w-full bg-[#FAF7F1] border border-[#EFE7DA] p-3 text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                    <div>
                      <label className="block text-[11px] uppercase tracking-wider text-[#8A8378] mb-1">
                        Área Priv. (m²)
                      </label>
                      <input
                        type="number"
                        value={editingProperty.areaBuilt || ''}
                        onChange={(e) =>
                          setEditingProperty({
                            ...editingProperty,
                            areaBuilt: Number(e.target.value),
                          })
                        }
                        className="w-full bg-[#FAF7F1] border border-[#EFE7DA] p-3 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] uppercase tracking-wider text-[#8A8378] mb-1">
                        Terreno (m²)
                      </label>
                      <input
                        type="number"
                        value={editingProperty.areaTotal || ''}
                        onChange={(e) =>
                          setEditingProperty({
                            ...editingProperty,
                            areaTotal: Number(e.target.value),
                          })
                        }
                        className="w-full bg-[#FAF7F1] border border-[#EFE7DA] p-3 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] uppercase tracking-wider text-[#8A8378] mb-1">
                        Dormitórios
                      </label>
                      <input
                        type="number"
                        value={editingProperty.bedrooms || ''}
                        onChange={(e) =>
                          setEditingProperty({
                            ...editingProperty,
                            bedrooms: Number(e.target.value),
                          })
                        }
                        className="w-full bg-[#FAF7F1] border border-[#EFE7DA] p-3 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] uppercase tracking-wider text-[#8A8378] mb-1">
                        Suítes
                      </label>
                      <input
                        type="number"
                        value={editingProperty.suites || ''}
                        onChange={(e) =>
                          setEditingProperty({
                            ...editingProperty,
                            suites: Number(e.target.value),
                          })
                        }
                        className="w-full bg-[#FAF7F1] border border-[#EFE7DA] p-3 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] uppercase tracking-wider text-[#8A8378] mb-1">
                        Vagas
                      </label>
                      <input
                        type="number"
                        value={editingProperty.parkingSpaces || ''}
                        onChange={(e) =>
                          setEditingProperty({
                            ...editingProperty,
                            parkingSpaces: Number(e.target.value),
                          })
                        }
                        className="w-full bg-[#FAF7F1] border border-[#EFE7DA] p-3 text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-[#8A8378] mb-1">
                      Descrição Completa
                    </label>
                    <textarea
                      rows={4}
                      value={editingProperty.description || ''}
                      onChange={(e) =>
                        setEditingProperty({
                          ...editingProperty,
                          description: e.target.value,
                        })
                      }
                      placeholder="Descreva os detalhes arquitetônicos, vista e acabamentos do imóvel..."
                      className="w-full bg-[#FAF7F1] border border-[#EFE7DA] p-3 text-sm"
                    />
                  </div>

                  {/* Vercel Blob Photo Upload + Compression */}
                  <div className="space-y-3 bg-[#FAF7F1] border border-[#E5DCC8] p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label className="flex items-center gap-2 text-xs uppercase tracking-wider text-[#14161A] font-semibold">
                        <CloudUpload className="w-4 h-4 text-[#A9743F]" />
                        <span>Fotos do Dispositivo → Compressão WebP + Vercel Blob</span>
                      </label>
                      <span className="text-[11px] text-[#8A8378]">
                        Qualidade preservada · Máx. 2048px
                      </span>
                    </div>

                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      disabled={uploadingMedia}
                      onChange={handlePropertyPhotoUpload}
                      className="text-xs block w-full"
                    />

                    {uploadStatusMsg && (
                      <p className="text-xs text-[#14424A] font-medium">
                        {uploadStatusMsg}
                      </p>
                    )}
                    {uploadErrorMsg && (
                      <p className="text-xs text-red-600 font-medium">{uploadErrorMsg}</p>
                    )}

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                      {editingProperty.photos?.map((p) => (
                        <div
                          key={p.id}
                          className={`relative aspect-[4/3] bg-gray-100 border-2 overflow-hidden ${
                            p.isCover ? 'border-[#A9743F]' : 'border-[#EFE7DA]'
                          }`}
                        >
                          <img
                            src={p.publicUrl}
                            alt=""
                            className="w-full h-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const updated = editingProperty.photos?.map((item) => ({
                                ...item,
                                isCover: item.id === p.id,
                              }));
                              setEditingProperty({ ...editingProperty, photos: updated });
                            }}
                            title="Definir como capa"
                            className={`absolute bottom-1 left-1 px-1.5 py-0.5 text-[10px] uppercase tracking-wider inline-flex items-center gap-1 cursor-pointer ${
                              p.isCover
                                ? 'bg-[#A9743F] text-white'
                                : 'bg-[#14161A]/75 text-white hover:bg-[#A9743F]'
                            }`}
                          >
                            <Star className="w-2.5 h-2.5" />
                            <span>{p.isCover ? 'Capa' : 'Usar capa'}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              void deleteMediaFromVercelBlob(p.publicUrl, adminToken);
                              const updated = editingProperty.photos?.filter(
                                (item) => item.id !== p.id
                              );
                              setEditingProperty({ ...editingProperty, photos: updated });
                            }}
                            aria-label="Remover foto"
                            className="absolute top-1 right-1 bg-red-600 text-white p-1 text-xs cursor-pointer"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Vercel Blob Property Video Upload */}
                  <div className="space-y-3 bg-[#FAF7F1] border border-[#E5DCC8] p-5">
                    <label className="flex items-center gap-2 text-xs uppercase tracking-wider text-[#14161A] font-semibold">
                      <Video className="w-4 h-4 text-[#A9743F]" />
                      <span>Vídeo Oficial do Imóvel (Dispositivo → Vercel Blob)</span>
                    </label>
                    <input
                      type="file"
                      accept="video/mp4, video/webm, video/quicktime"
                      disabled={uploadingMedia}
                      onChange={handlePropertyVideoUpload}
                      className="text-xs block w-full"
                    />
                    {editingProperty.videoUrl && (
                      <div className="flex items-center justify-between gap-3 pt-1 text-xs">
                        <span className="truncate text-[#14424A]">
                          Vídeo hospedado no Vercel Blob pronto para exibição
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            if (editingProperty.videoUrl) {
                              void deleteMediaFromVercelBlob(
                                editingProperty.videoUrl,
                                adminToken
                              );
                            }
                            setEditingProperty({ ...editingProperty, videoUrl: '' });
                          }}
                          className="text-red-600 underline shrink-0 cursor-pointer"
                        >
                          Remover vídeo
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="flex justify-end space-x-4 pt-4 border-t border-[#EFE7DA]">
                    <button
                      type="button"
                      onClick={() => setPropertyModalOpen(false)}
                      className="btn-fx px-6 py-3 rounded-full text-xs uppercase tracking-widest border border-[#EFE7DA] cursor-pointer"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      disabled={uploadingMedia}
                      className="btn-fx px-8 py-3 rounded-full text-xs uppercase tracking-widest bg-[#A9743F] text-white hover:bg-[#8e5f33] cursor-pointer disabled:opacity-60"
                    >
                      {uploadingMedia ? 'Enviando mídia...' : 'Salvar Imóvel'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* DEVELOPMENT MODAL */}
          {devModalOpen && editingDev && (
            <div className="fixed inset-0 z-50 bg-black/75 flex justify-center p-6 overflow-y-auto">
              <div className="bg-[#FFFDF9] border border-[#EFE7DA] w-full max-w-lg my-auto p-8 shadow-2xl space-y-5">
                <div className="flex items-center justify-between border-b border-[#EFE7DA] pb-3">
                  <h3 className="font-serif-display text-2xl text-[#14161A]">
                    Novo Empreendimento
                  </h3>
                  <button
                    type="button"
                    onClick={() => setDevModalOpen(false)}
                    className="text-[#8A8378] cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <form onSubmit={handleSaveDevSubmit} className="space-y-4">
                  <input
                    type="text"
                    required
                    placeholder="Nome do Empreendimento"
                    value={editingDev.name || ''}
                    onChange={(e) =>
                      setEditingDev({ ...editingDev, name: e.target.value })
                    }
                    className="w-full bg-[#FAF7F1] border border-[#EFE7DA] p-3 text-sm"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Construtora"
                    value={editingDev.builder || ''}
                    onChange={(e) =>
                      setEditingDev({ ...editingDev, builder: e.target.value })
                    }
                    className="w-full bg-[#FAF7F1] border border-[#EFE7DA] p-3 text-sm"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      placeholder="Bairro"
                      value={editingDev.neighborhood || ''}
                      onChange={(e) =>
                        setEditingDev({ ...editingDev, neighborhood: e.target.value })
                      }
                      className="w-full bg-[#FAF7F1] border border-[#EFE7DA] p-3 text-sm"
                    />
                    <input
                      type="text"
                      placeholder="Cidade"
                      value={editingDev.city || 'Gramado'}
                      onChange={(e) =>
                        setEditingDev({ ...editingDev, city: e.target.value })
                      }
                      className="w-full bg-[#FAF7F1] border border-[#EFE7DA] p-3 text-sm"
                    />
                  </div>
                  <div className="space-y-2 bg-[#FAF7F1] border border-[#E5DCC8] p-4">
                    <label className="block text-[11px] uppercase tracking-wider text-[#8A8378] font-medium">
                      Foto de Capa do Empreendimento (Vercel Blob)
                    </label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file || !adminToken) return;
                        try {
                          const res = await uploadMediaToVercelBlob(file, {
                            folder: 'developments',
                            authToken: adminToken,
                            compress: { maxDimension: 1920, targetMaxBytes: 420 * 1024 },
                          });
                          setEditingDev((prev) => {
                            const existing = prev?.photos || [];
                            const newPhoto: PropertyPhoto = {
                              id: 'dev_photo_' + Math.random().toString(36).substring(2, 9),
                              originalUrl: res.url,
                              publicUrl: res.url,
                              watermarked: false,
                              isCover: existing.length === 0,
                              order: existing.length,
                            };
                            return {
                              ...prev,
                              photos: [newPhoto, ...existing],
                            };
                          });
                        } catch (err) {
                          if (err instanceof AdminSessionExpiredError) {
                            setAdminToken(null);
                            setAuthError(err.message);
                          }
                        } finally {
                          e.target.value = '';
                        }
                      }}
                      className="text-xs block w-full"
                    />
                    {editingDev.photos && editingDev.photos.length > 0 && (
                      <div className="flex gap-2 pt-1 overflow-x-auto">
                        {editingDev.photos.map((photo) => (
                          <img
                            key={photo.id}
                            src={photo.publicUrl}
                            alt=""
                            className="h-14 w-20 object-cover border border-[#EFE7DA]"
                          />
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="flex justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setDevModalOpen(false)}
                      className="btn-fx rounded-full px-5 py-2.5 text-xs uppercase border border-[#EFE7DA] cursor-pointer"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="btn-fx rounded-full px-6 py-2.5 text-xs uppercase bg-[#A9743F] text-white cursor-pointer"
                    >
                      Salvar
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* LANDING PAGE MODAL */}
          {lpModalOpen && editingLp && (
            <div className="fixed inset-0 z-50 bg-black/75 flex justify-center p-6 overflow-y-auto">
              <div className="bg-[#FFFDF9] border border-[#EFE7DA] w-full max-w-lg my-auto p-8 shadow-2xl space-y-5">
                <div className="flex items-center justify-between border-b border-[#EFE7DA] pb-3">
                  <h3 className="font-serif-display text-2xl text-[#14161A]">
                    Nova Landing Page
                  </h3>
                  <button
                    type="button"
                    onClick={() => setLpModalOpen(false)}
                    className="text-[#8A8378] cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <form onSubmit={handleSaveLpSubmit} className="space-y-4">
                  <input
                    type="text"
                    required
                    placeholder="Título da Página"
                    value={editingLp.title || ''}
                    onChange={(e) =>
                      setEditingLp({ ...editingLp, title: e.target.value })
                    }
                    className="w-full bg-[#FAF7F1] border border-[#EFE7DA] p-3 text-sm"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Slug (ex: condominio-gramado)"
                    value={editingLp.slug || ''}
                    onChange={(e) =>
                      setEditingLp({ ...editingLp, slug: e.target.value })
                    }
                    className="w-full bg-[#FAF7F1] border border-[#EFE7DA] p-3 text-sm"
                  />
                  <div className="space-y-2 bg-[#FAF7F1] border border-[#E5DCC8] p-4">
                    <label className="block text-[11px] uppercase tracking-wider text-[#8A8378] font-medium">
                      Banner da Página (Vercel Blob)
                    </label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file || !adminToken) return;
                        try {
                          const res = await uploadMediaToVercelBlob(file, {
                            folder: 'landingpages',
                            authToken: adminToken,
                            compress: { maxDimension: 1920, targetMaxBytes: 420 * 1024 },
                          });
                          setEditingLp((prev) => ({ ...prev, bannerUrl: res.url }));
                        } catch (err) {
                          if (err instanceof AdminSessionExpiredError) {
                            setAdminToken(null);
                            setAuthError(err.message);
                          }
                        } finally {
                          e.target.value = '';
                        }
                      }}
                      className="text-xs block w-full"
                    />
                  </div>
                  <div className="flex justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setLpModalOpen(false)}
                      className="btn-fx rounded-full px-5 py-2.5 text-xs uppercase border border-[#EFE7DA] cursor-pointer"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="btn-fx rounded-full px-6 py-2.5 text-xs uppercase bg-[#A9743F] text-white cursor-pointer"
                    >
                      Salvar
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
