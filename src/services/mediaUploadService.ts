import { upload as uploadViaVercelClient } from '@vercel/blob/client';
import { BrokerConfig } from '../types';

export class AdminSessionExpiredError extends Error {
  constructor(message = 'Sessão administrativa expirada. Faça login novamente.') {
    super(message);
    this.name = 'AdminSessionExpiredError';
  }
}

export interface CompressionResult {
  blob: Blob;
  filename: string;
  contentType: string;
  originalSize: number;
  compressedSize: number;
  width: number;
  height: number;
  savingsPct: number;
}

export interface VercelBlobUploadResult {
  url: string;
  pathname: string;
  contentType: string;
  originalSize: number;
  uploadedSize: number;
  savingsPct: number;
}

export interface CompressOptions {
  maxDimension?: number;
  targetMaxBytes?: number;
  minQuality?: number;
  initialQuality?: number;
  preserveTransparency?: boolean;
  watermark?: {
    logoUrl: string;
    config: BrokerConfig['watermark'];
  };
}

// Keep direct serverless uploads safely below Vercel's 4.5 MB payload limit;
// anything larger routes directly from browser to Vercel Blob via client token.
const VERCEL_DIRECT_BODY_LIMIT = 3.5 * 1024 * 1024;

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality: number
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, quality);
  });
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (!src.startsWith('blob:') && !src.startsWith('data:')) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => resolve(img);
    img.onerror = () =>
      reject(new Error('Falha ao carregar imagem para compressão.'));
    img.src = src;
  });
}

function replaceExtension(filename: string, mimeType: string): string {
  const base = filename.replace(/\.[^.]+$/, '') || 'imagem';
  if (mimeType === 'image/webp') return `${base}.webp`;
  if (mimeType === 'image/png') return `${base}.png`;
  return `${base}.jpg`;
}

function sanitizeClientPathname(
  folder: string,
  filename: string,
  contentType: string
): string {
  const ext =
    contentType === 'video/mp4'
      ? '.mp4'
      : contentType === 'video/webm'
      ? '.webm'
      : contentType === 'video/quicktime'
      ? '.mov'
      : contentType === 'image/webp'
      ? '.webp'
      : contentType === 'image/png'
      ? '.png'
      : contentType === 'image/avif'
      ? '.avif'
      : '.jpg';

  const base =
    filename
      .replace(/\.[^.]+$/, '')
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .slice(0, 64) || 'media';

  return `decmar-imoveis/${folder}/${Date.now()}-${base}${ext}`;
}

/**
 * Compresses an image file cleanly to high-fidelity WebP (preserving transparency if needed)
 * and optionally composites the watermark in a single high-quality Canvas pass (no double compression).
 */
export async function compressImageForVercelBlob(
  file: File,
  options: CompressOptions = {}
): Promise<CompressionResult> {
  const {
    maxDimension = 2048,
    targetMaxBytes = 460 * 1024,
    initialQuality = 0.86,
    minQuality = 0.74,
    preserveTransparency = false,
    watermark,
  } = options;

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadImageElement(objectUrl);

    const naturalMax = Math.max(
      img.naturalWidth || img.width,
      img.naturalHeight || img.height
    );
    const scale = naturalMax > maxDimension ? maxDimension / naturalMax : 1;
    const width = Math.max(
      1,
      Math.round((img.naturalWidth || img.width) * scale)
    );
    const height = Math.max(
      1,
      Math.round((img.naturalHeight || img.height) * scale)
    );

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Contexto gráfico indisponível no navegador.');
    }

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, width, height);

    if (watermark?.config?.enabled && watermark.logoUrl) {
      try {
        const logo = await loadImageElement(watermark.logoUrl);
        const logoWidth = width * watermark.config.size;
        const logoHeight = logoWidth * (logo.height / Math.max(1, logo.width));
        const margin = Math.min(width, height) * watermark.config.margin;

        let x = margin;
        let y = margin;
        switch (watermark.config.position) {
          case 'bottom-right':
            x = width - logoWidth - margin;
            y = height - logoHeight - margin;
            break;
          case 'bottom-left':
            x = margin;
            y = height - logoHeight - margin;
            break;
          case 'top-right':
            x = width - logoWidth - margin;
            y = margin;
            break;
          case 'top-left':
            x = margin;
            y = margin;
            break;
          case 'center':
            x = (width - logoWidth) / 2;
            y = (height - logoHeight) / 2;
            break;
        }

        ctx.save();
        ctx.globalAlpha = watermark.config.opacity;
        ctx.drawImage(logo, x, y, logoWidth, logoHeight);
        ctx.restore();
      } catch {
        // Skip watermark silently if external logo fails CORS
      }
    }

    let mimeType = 'image/webp';
    let quality = initialQuality;
    let bestBlob = await canvasToBlob(canvas, mimeType, quality);

    if (!bestBlob || bestBlob.type !== 'image/webp') {
      mimeType = preserveTransparency ? 'image/png' : 'image/jpeg';
      bestBlob = await canvasToBlob(canvas, mimeType, quality);
    }

    if (!bestBlob) {
      throw new Error('Não foi possível comprimir a imagem.');
    }

    while (
      mimeType !== 'image/png' &&
      bestBlob.size > targetMaxBytes &&
      quality - 0.04 >= minQuality
    ) {
      quality = Number((quality - 0.04).toFixed(2));
      const candidate = await canvasToBlob(canvas, mimeType, quality);
      if (candidate && candidate.size < bestBlob.size) {
        bestBlob = candidate;
      } else {
        break;
      }
    }

    const watermarkApplied = !!(watermark?.config?.enabled && watermark.logoUrl);
    if (
      !watermarkApplied &&
      scale === 1 &&
      file.size <= bestBlob.size &&
      ['image/webp', 'image/jpeg', 'image/png', 'image/avif'].includes(file.type)
    ) {
      return {
        blob: file,
        filename: file.name,
        contentType: file.type,
        originalSize: file.size,
        compressedSize: file.size,
        width,
        height,
        savingsPct: 0,
      };
    }

    const savingsPct =
      file.size > 0
        ? Math.max(0, Math.round(((file.size - bestBlob.size) / file.size) * 100))
        : 0;

    return {
      blob: bestBlob,
      filename: replaceExtension(file.name, bestBlob.type || mimeType),
      contentType: bestBlob.type || mimeType,
      originalSize: file.size,
      compressedSize: bestBlob.size,
      width,
      height,
      savingsPct,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export async function uploadMediaToVercelBlob(
  file: File,
  options: {
    folder: 'properties' | 'brand' | 'developments' | 'landingpages' | 'media';
    authToken: string;
    compress?: CompressOptions;
    onProgress?: (pct: number) => void;
  }
): Promise<VercelBlobUploadResult> {
  const { folder, authToken, compress, onProgress } = options;
  if (!authToken) {
    throw new AdminSessionExpiredError(
      'Faça login no painel administrativo para enviar arquivos.'
    );
  }

  let uploadBody: Blob = file;
  let contentType = file.type;
  let filename = file.name;
  let originalSize = file.size;
  let savingsPct = 0;

  if (file.type.startsWith('image/')) {
    const result = await compressImageForVercelBlob(file, compress);
    uploadBody = result.blob;
    contentType = result.contentType;
    filename = result.filename;
    originalSize = result.originalSize;
    savingsPct = result.savingsPct;
  } else if (file.type.startsWith('video/')) {
    const allowedVideos = ['video/mp4', 'video/webm', 'video/quicktime'];
    if (!allowedVideos.includes(file.type)) {
      throw new Error('Formato de vídeo não suportado. Use MP4, WebM ou MOV.');
    }
    if (file.size > 60 * 1024 * 1024) {
      throw new Error('O vídeo excede o limite de 60 MB para upload direto.');
    }
  } else {
    throw new Error(
      'Tipo de arquivo não suportado. Selecione uma imagem ou vídeo.'
    );
  }

  // Use direct browser-to-Vercel-Blob upload for videos or larger blobs to bypass Vercel's 4.5MB body cap
  if (
    contentType.startsWith('video/') ||
    uploadBody.size > VERCEL_DIRECT_BODY_LIMIT
  ) {
    const pathname = sanitizeClientPathname(folder, filename, contentType);
    try {
      const blob = await uploadViaVercelClient(pathname, uploadBody, {
        access: 'public',
        contentType,
        handleUploadUrl: '/api/blob/client-upload',
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
        multipart: uploadBody.size > 8 * 1024 * 1024,
        onUploadProgress: onProgress
          ? (evt) => onProgress(Math.round(evt.percentage))
          : undefined,
      });

      return {
        url: blob.url,
        pathname: blob.pathname,
        contentType: blob.contentType || contentType,
        originalSize,
        uploadedSize: uploadBody.size,
        savingsPct,
      };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : '';
      if (
        msg.toLowerCase().includes('expirada') ||
        msg.includes('401') ||
        msg.toLowerCase().includes('autenticada')
      ) {
        throw new AdminSessionExpiredError();
      }
      throw new Error(
        msg ||
          'Erro ao enviar mídia para o Vercel Blob. Verifique BLOB_READ_WRITE_TOKEN nas variáveis da Vercel.'
      );
    }
  }

  const res = await fetch('/api/blob/upload', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${authToken}`,
      'Content-Type': contentType,
      'x-file-name': encodeURIComponent(filename),
      'x-upload-folder': folder,
    },
    body: uploadBody,
  });

  if (res.status === 401) {
    throw new AdminSessionExpiredError();
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(
      data?.error || 'Falha ao enviar arquivo para o Vercel Blob.'
    );
  }

  return {
    url: data.url,
    pathname: data.pathname,
    contentType: data.contentType || contentType,
    originalSize,
    uploadedSize: uploadBody.size,
    savingsPct,
  };
}

export async function deleteMediaFromVercelBlob(
  url: string,
  authToken: string
): Promise<void> {
  if (!url || !authToken) return;
  if (!url.includes('public.blob.vercel-storage.com')) return;

  await fetch('/api/blob/delete', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${authToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ url }),
  }).catch(() => {});
}
