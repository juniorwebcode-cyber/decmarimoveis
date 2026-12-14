import { BrokerConfig } from '../types';

/**
 * Checks if an image file has transparent pixels (Alpha channel < 255).
 */
export async function checkImageTransparency(fileOrUrl: File | string): Promise<boolean> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = Math.min(img.width, 200);
      canvas.height = Math.min(img.height, 200);
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(false);
        return;
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      try {
        const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imgData.data;
        let transparentPixels = 0;
        for (let i = 3; i < data.length; i += 4) {
          if (data[i] < 250) {
            transparentPixels++;
          }
        }
        // If more than 0.5% pixels are transparent, consider it transparent logo
        resolve(transparentPixels > (canvas.width * canvas.height * 0.005));
      } catch (e) {
        // CORS or security restriction fallback
        resolve(true);
      }
    };
    img.onerror = () => resolve(false);
    if (typeof fileOrUrl === 'string') {
      img.src = fileOrUrl;
    } else {
      img.src = URL.createObjectURL(fileOrUrl);
    }
  });
}

/**
 * Applies watermark to an image using Canvas and returns a base64 / blob URL or DataUrl.
 */
export async function applyWatermarkToImage(
  imageFileOrUrl: File | string,
  logoUrl: string,
  config: BrokerConfig['watermark']
): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';

    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');

      if (!ctx) {
        reject(new Error('Could not get canvas context'));
        return;
      }

      // Draw base image
      ctx.drawImage(img, 0, 0);

      // If watermark is disabled or no logo, return original data url
      if (!config.enabled || !logoUrl) {
        resolve(canvas.toDataURL('image/jpeg', 0.92));
        return;
      }

      const logo = new Image();
      logo.crossOrigin = 'anonymous';
      logo.onload = () => {
        // Calculate watermark dimensions
        const baseWidth = img.width;
        const baseHeight = img.height;
        const logoWidth = baseWidth * config.size;
        const logoHeight = logoWidth * (logo.height / logo.width);

        const margin = Math.min(baseWidth, baseHeight) * config.margin;

        let x = margin;
        let y = margin;

        switch (config.position) {
          case 'bottom-right':
            x = baseWidth - logoWidth - margin;
            y = baseHeight - logoHeight - margin;
            break;
          case 'bottom-left':
            x = margin;
            y = baseHeight - logoHeight - margin;
            break;
          case 'top-right':
            x = baseWidth - logoWidth - margin;
            y = margin;
            break;
          case 'top-left':
            x = margin;
            y = margin;
            break;
          case 'center':
            x = (baseWidth - logoWidth) / 2;
            y = (baseHeight - logoHeight) / 2;
            break;
        }

        ctx.save();
        ctx.globalAlpha = config.opacity;
        ctx.drawImage(logo, x, y, logoWidth, logoHeight);
        ctx.restore();

        resolve(canvas.toDataURL('image/jpeg', 0.92));
      };

      logo.onerror = () => {
        // If logo fails to load, resolve with original image
        resolve(canvas.toDataURL('image/jpeg', 0.92));
      };

      logo.src = logoUrl;
    };

    img.onerror = (err) => reject(err);

    if (typeof imageFileOrUrl === 'string') {
      img.src = imageFileOrUrl;
    } else {
      img.src = URL.createObjectURL(imageFileOrUrl);
    }
  });
}
