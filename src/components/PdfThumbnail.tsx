import React, { useEffect, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { FileText } from 'lucide-react';

pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrl;

const thumbnailCache = new Map<string, string>();

interface PdfThumbnailProps {
  url: string;
  alt: string;
  pageNumber?: number;
  className?: string;
}

export const PdfThumbnail: React.FC<PdfThumbnailProps> = ({
  url,
  alt,
  pageNumber = 1,
  className = '',
}) => {
  const cacheKey = `${url}#p${pageNumber}`;
  const [dataUrl, setDataUrl] = useState<string | null>(() => thumbnailCache.get(cacheKey) ?? null);
  const [failed, setFailed] = useState(false);
  const activeRef = useRef(true);

  useEffect(() => {
    activeRef.current = true;
    const cached = thumbnailCache.get(cacheKey);
    if (cached) {
      setDataUrl(cached);
      return;
    }

    let cancelled = false;
    setFailed(false);

    (async () => {
      try {
        const loadingTask = pdfjsLib.getDocument({ url, verbosity: 0 });
        const pdf = await loadingTask.promise;
        if (cancelled) return;
        const page = await pdf.getPage(Math.min(pageNumber, pdf.numPages));
        const viewport = page.getViewport({ scale: 1.35 });
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Canvas unavailable');
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        await page.render({ canvasContext: ctx, viewport }).promise;
        const rendered = canvas.toDataURL('image/jpeg', 0.88);
        thumbnailCache.set(cacheKey, rendered);
        if (!cancelled && activeRef.current) {
          setDataUrl(rendered);
        }
        await pdf.destroy();
      } catch {
        if (!cancelled && activeRef.current) setFailed(true);
      }
    })();

    return () => {
      cancelled = true;
      activeRef.current = false;
    };
  }, [url, pageNumber, cacheKey]);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-slate-900 to-indigo-950/80 text-slate-300 ${className}`}
      >
        <FileText className="h-10 w-10 text-cyan-400/80 mb-2" />
        <span className="font-mono text-[10px] tracking-widest uppercase text-slate-400">
          PDF Document
        </span>
      </div>
    );
  }

  if (!dataUrl) {
    return (
      <div
        className={`animate-pulse bg-gradient-to-br from-slate-900 via-blue-950/50 to-slate-900 flex items-center justify-center ${className}`}
      >
        <span className="font-mono text-[10px] tracking-widest text-cyan-300/70">
          RENDERING PDF...
        </span>
      </div>
    );
  }

  return (
    <img
      src={dataUrl}
      alt={alt}
      className={`object-contain bg-white ${className}`}
      loading="lazy"
    />
  );
};
