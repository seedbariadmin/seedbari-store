/**
 * Client-side image processing: resize to max dimensions + apply SEED BARI branding watermark.
 * Uses Canvas API — no external packages required.
 */

export type WatermarkSettings = {
  enabled?: boolean;
  logoUrl?: string;
  opacity?: number;
  size?: number;
  position?: 'center';
};

export type ProcessOptions = {
  maxWidth?: number;
  maxHeight?: number;
  format?: 'image/jpeg' | 'image/webp' | 'image/png';
  quality?: number;
  watermark?: WatermarkSettings;
};

const DEFAULTS: Required<Omit<ProcessOptions, 'watermark'>> & { watermark: Required<WatermarkSettings> } = {
  maxWidth: 1200,
  maxHeight: 1200,
  format: 'image/jpeg',
  quality: 0.85,
  watermark: {
    enabled: true,
    logoUrl: '/seed-bari-logo.webp',
    opacity: 0.25,
    size: 0.3,
    position: 'center',
  },
};

function loadImageFromFile(file: File | Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Failed to load image')); };
    img.src = url;
  });
}

function loadImageFromUrl(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to load image from URL'));
    img.src = src;
  });
}

function loadLogo(src: string): Promise<HTMLImageElement> {
  const isSameOrigin = typeof window === 'undefined' || src.startsWith('/') || src.startsWith(window.location.origin);
  if (isSameOrigin) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('Failed to load SEED BARI branding logo'));
      img.src = src;
    });
  }
  return loadImageFromUrl(src).catch(() => {
    throw new Error('Failed to load SEED BARI branding logo');
  });
}

async function drawWatermark(
  ctx: CanvasRenderingContext2D,
  canvasW: number,
  canvasH: number,
  settings: Required<WatermarkSettings>,
) {
  if (!settings.enabled) return;

  let logo: HTMLImageElement;
  try {
    logo = await loadLogo(settings.logoUrl);
  } catch (err) {
    console.warn('Watermark logo failed to load, skipping watermark:', err);
    return;
  }
  const targetWidth = Math.max(96, Math.round(Math.min(canvasW, canvasH) * settings.size));
  const logoRatio = logo.naturalWidth / logo.naturalHeight || 2.8;
  const targetHeight = Math.round(targetWidth / logoRatio);
  const x = Math.round((canvasW - targetWidth) / 2);
  const y = Math.round((canvasH - targetHeight) / 2);

  ctx.save();
  ctx.globalAlpha = Math.min(1, Math.max(0, settings.opacity));
  ctx.globalCompositeOperation = 'source-over';
  ctx.drawImage(logo, x, y, targetWidth, targetHeight);
  ctx.restore();
}

async function processImageElement(
  img: HTMLImageElement,
  opts: Required<Omit<ProcessOptions, 'watermark'>> & { watermark: Required<WatermarkSettings> },
): Promise<Blob> {
  let { width, height } = img;
  const ratio = Math.min(opts.maxWidth / width, opts.maxHeight / height, 1);
  if (ratio < 1) {
    width = Math.round(width * ratio);
    height = Math.round(height * ratio);
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas not supported');

  ctx.drawImage(img, 0, 0, width, height);
  await drawWatermark(ctx, width, height, opts.watermark);

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => blob ? resolve(blob) : reject(new Error('Failed to create processed image')),
      opts.format,
      opts.quality,
    );
  });
}

async function resolveOptions(options?: ProcessOptions): Promise<Required<Omit<ProcessOptions, 'watermark'>> & { watermark: Required<WatermarkSettings> }> {
  let savedWatermark: WatermarkSettings = {};
  try {
    const { supabase } = await import('@/lib/supabase/client');
    const { data } = await supabase
      .from('site_settings')
      .select('watermark_enabled, watermark_logo_url, watermark_opacity, watermark_size, watermark_position')
      .eq('id', 1)
      .maybeSingle();
    if (data) {
      savedWatermark = {
        enabled: data.watermark_enabled ?? true,
        logoUrl: data.watermark_logo_url || DEFAULTS.watermark.logoUrl,
        opacity: data.watermark_opacity ?? DEFAULTS.watermark.opacity,
        size: data.watermark_size ?? DEFAULTS.watermark.size,
        position: 'center',
      };
    }
  } catch {
    savedWatermark = {};
  }

  return {
    ...DEFAULTS,
    ...options,
    watermark: { ...DEFAULTS.watermark, ...savedWatermark, ...options?.watermark },
  };
}

function createProcessedFile(blob: Blob, opts: Awaited<ReturnType<typeof resolveOptions>>, prefix: string): File {
  const ext = opts.format === 'image/png' ? 'png' : opts.format === 'image/webp' ? 'webp' : 'jpg';
  return new File([blob], `${prefix}-${Date.now()}-${Math.random().toString(36).substring(7)}.${ext}`, { type: opts.format });
}

export async function processLocalImage(file: File, options?: ProcessOptions): Promise<File> {
  const opts = await resolveOptions(options);
  const img = await loadImageFromFile(file);
  return createProcessedFile(await processImageElement(img, opts), opts, 'processed');
}

export async function processUrlImage(url: string, options?: ProcessOptions): Promise<File> {
  const opts = await resolveOptions(options);
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Failed to fetch image (HTTP ${res.status})`);
    const blob = await res.blob();
    if (!blob.type.startsWith('image/')) throw new Error('URL does not point to a valid image');
    const imgEl = await loadImageFromFile(blob);
    return createProcessedFile(await processImageElement(imgEl, opts), opts, 'imported');
  } catch (err) {
    const imgEl = await loadImageFromUrl(url);
    return createProcessedFile(await processImageElement(imgEl, opts), opts, 'imported');
  }
}

export async function uploadProcessedFile(
  file: File,
  bucket: string,
  supabaseClient: import('@supabase/supabase-js').SupabaseClient,
): Promise<string> {
  const ext = file.name.split('.').pop();
  const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${ext}`;
  const { error } = await supabaseClient.storage
    .from(bucket)
    .upload(fileName, file, { cacheControl: '3600', upsert: false });
  if (error) throw new Error(`Upload failed: ${error.message}`);
  const { data } = supabaseClient.storage.from(bucket).getPublicUrl(fileName);
  return data.publicUrl;
}
