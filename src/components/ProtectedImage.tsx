import { useEffect, useRef, useState } from 'react';

interface ProtectedImageProps {
  src: string;
  alt: string;
  className?: string;
  fit?: 'cover' | 'contain';
  onError?: () => void;
}

type DecodedSource = ImageBitmap | HTMLImageElement;

const decodedCache = new Map<string, Promise<DecodedSource>>();
const resolvedCache = new Map<string, DecodedSource>();

export function preloadProtectedImages(urls: readonly string[]): void {
  for (const url of urls) {
    if (url) {
      void loadProtectedImage(url).catch(() => {});
    }
  }
}

function loadProtectedImage(src: string): Promise<DecodedSource> {
  const cached = decodedCache.get(src);
  if (cached) return cached;

  const promise = (async (): Promise<DecodedSource> => {
    const response = await fetch(src, {
      method: 'GET',
      credentials: 'same-origin',
      headers: {
        'X-Media-Request': '1',
      },
    });

    if (!response.ok) {
      throw new Error(`Media load failed (${response.status})`);
    }

    const blob = await response.blob();

    let decoded: DecodedSource;
    if (typeof createImageBitmap === 'function') {
      try {
        decoded = await createImageBitmap(blob);
      } catch {
        decoded = await decodeViaImageElement(blob);
      }
    } else {
      decoded = await decodeViaImageElement(blob);
    }

    resolvedCache.set(src, decoded);
    return decoded;
  })();

  promise.catch(() => {
    decodedCache.delete(src);
  });

  decodedCache.set(src, promise);
  return promise;
}

function decodeViaImageElement(blob: Blob): Promise<HTMLImageElement> {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const objectUrl = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Image decode failed'));
    };
    img.src = objectUrl;
  });
}

function getSourceDimensions(source: DecodedSource): { width: number; height: number } {
  if ('naturalWidth' in source) {
    return { width: source.naturalWidth, height: source.naturalHeight };
  }
  return { width: source.width, height: source.height };
}

function drawToCanvas(
  canvas: HTMLCanvasElement,
  source: DecodedSource,
  fit: 'cover' | 'contain',
): void {
  const rect = canvas.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const targetWidth = Math.max(1, Math.round(rect.width * dpr));
  const targetHeight = Math.max(1, Math.round(rect.height * dpr));

  if (canvas.width !== targetWidth || canvas.height !== targetHeight) {
    canvas.width = targetWidth;
    canvas.height = targetHeight;
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.clearRect(0, 0, targetWidth, targetHeight);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  const { width: srcW, height: srcH } = getSourceDimensions(source);
  if (srcW <= 0 || srcH <= 0) return;

  const srcRatio = srcW / srcH;
  const dstRatio = targetWidth / targetHeight;

  if (fit === 'contain') {
    let drawW = targetWidth;
    let drawH = targetHeight;
    if (srcRatio > dstRatio) {
      drawH = targetWidth / srcRatio;
    } else {
      drawW = targetHeight * srcRatio;
    }
    const dx = (targetWidth - drawW) / 2;
    const dy = (targetHeight - drawH) / 2;
    ctx.drawImage(source, dx, dy, drawW, drawH);
  } else {
    let cropW = srcW;
    let cropH = srcH;
    let sx = 0;
    let sy = 0;

    if (srcRatio > dstRatio) {
      cropW = srcH * dstRatio;
      sx = (srcW - cropW) / 2;
    } else {
      cropH = srcW / dstRatio;
      sy = (srcH - cropH) / 2;
    }
    ctx.drawImage(source, sx, sy, cropW, cropH, 0, 0, targetWidth, targetHeight);
  }
}

/**
 * Renders protected graduation photos onto a HiDPI <canvas> hidden inside a
 * closed Shadow DOM so document.querySelector('canvas') cannot locate it,
 * paired with locked-down canvas export APIs and authenticated /api/media fetches.
 */
export function ProtectedImage({
  src,
  alt,
  className = 'h-full w-full',
  fit = 'cover',
  onError,
}: ProtectedImageProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const preloaded = resolvedCache.get(src) ?? null;
  const sourceRef = useRef<DecodedSource | null>(preloaded);
  const [loaded, setLoaded] = useState(Boolean(preloaded));

  // Mount canvas inside a closed Shadow Root once
  useEffect(() => {
    const host = hostRef.current;
    if (!host || canvasRef.current) return;

    const shadow = host.attachShadow({ mode: 'closed' });
    const style = document.createElement('style');
    style.textContent = `
      :host { display: block; width: 100%; height: 100%; }
      canvas {
        display: block;
        width: 100%;
        height: 100%;
        user-select: none;
        -webkit-user-select: none;
        -webkit-touch-callout: none;
        pointer-events: none;
      }
    `;
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    shadow.appendChild(style);
    shadow.appendChild(canvas);
    canvasRef.current = canvas;

    if (sourceRef.current) {
      drawToCanvas(canvas, sourceRef.current, fit);
    }
  }, [fit]);

  useEffect(() => {
    let cancelled = false;
    const cached = resolvedCache.get(src);
    if (cached) {
      sourceRef.current = cached;
      setLoaded(true);
      if (canvasRef.current) {
        drawToCanvas(canvasRef.current, cached, fit);
      }
      return;
    }

    setLoaded(false);

    loadProtectedImage(src)
      .then((source) => {
        if (cancelled) return;
        sourceRef.current = source;
        setLoaded(true);
        if (canvasRef.current) {
          drawToCanvas(canvasRef.current, source, fit);
        }
      })
      .catch(() => {
        if (!cancelled) {
          onError?.();
        }
      });

    return () => {
      cancelled = true;
    };
  }, [src, fit, onError]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || typeof ResizeObserver === 'undefined') return;

    const observer = new ResizeObserver(() => {
      if (sourceRef.current && canvasRef.current) {
        drawToCanvas(canvasRef.current, sourceRef.current, fit);
      }
    });

    observer.observe(host);
    return () => observer.disconnect();
  }, [fit]);

  return (
    <div
      ref={hostRef}
      role="img"
      aria-label={alt}
      onContextMenu={(e) => e.preventDefault()}
      className={`block select-none pointer-events-none transition-opacity duration-300 ${
        loaded ? 'opacity-100' : 'opacity-0'
      } ${className}`}
    />
  );
}
