import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import type { BadgePlacement, CertificateData } from './types';

interface GenerateOptions {
  templateImage: string;
  templateWidth: number;
  templateHeight: number;
  placements: BadgePlacement[];
  data: CertificateData[];
  exportFormat: 'png' | 'jpeg' | 'pdf';
  onProgress: (current: number, total: number) => void;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function drawTextOnCanvas(
  ctx: CanvasRenderingContext2D,
  text: string,
  placement: BadgePlacement,
  canvasWidth: number,
  canvasHeight: number
) {
  const x = (placement.xPercent / 100) * canvasWidth;
  const y = (placement.yPercent / 100) * canvasHeight;

  ctx.fillStyle = placement.fontColor || '#000000';
  ctx.font = `${placement.fontWeight || '400'} ${placement.fontSize || 24}px ${placement.fontFamily || 'Inter'}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
}

function drawImageOnCanvas(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  placement: BadgePlacement,
  canvasWidth: number,
  canvasHeight: number
) {
  const x = (placement.xPercent / 100) * canvasWidth;
  const y = (placement.yPercent / 100) * canvasHeight;

  // Signature width is computed as a percentage of the A4 canvas width
  const width = ((placement.widthPercent || 15) / 100) * canvasWidth;
  const height = (width / img.width) * img.height;

  ctx.drawImage(img, x - width / 2, y - height / 2, width, height);
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  format: 'png' | 'jpeg'
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const mimeType = format === 'jpeg' ? 'image/jpeg' : 'image/png';
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Canvas toBlob returned null'));
      },
      mimeType,
      0.95
    );
  });
}

async function canvasToPdfBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  // Dynamic import to avoid SSR issues with DOMMatrix
  const { jsPDF } = await import('jspdf');

  const width = canvas.width;
  const height = canvas.height;
  const mmWidth = (width / 96) * 25.4;
  const mmHeight = (height / 96) * 25.4;

  const orientation = mmWidth > mmHeight ? 'landscape' : 'portrait';
  const pdf = new jsPDF({
    orientation,
    unit: 'mm',
    format: [mmWidth, mmHeight],
  });

  const imgData = canvas.toDataURL('image/jpeg', 0.95);
  pdf.addImage(imgData, 'JPEG', 0, 0, mmWidth, mmHeight);

  return pdf.output('blob');
}

export async function generateCertificates(
  options: GenerateOptions
): Promise<void> {
  const {
    templateImage,
    templateWidth,
    templateHeight,
    placements,
    data,
    exportFormat,
    onProgress,
  } = options;

  const zip = new JSZip();
  const img = await loadImage(templateImage);

  // Pre-load all visible signature images once before the loop to guarantee maximum processing performance
  const imageCache: Record<string, HTMLImageElement> = {};
  const imagePlacements = placements.filter((p) => p.isImage && p.visible && p.imageSrc);
  for (const p of imagePlacements) {
    if (p.imageSrc) {
      try {
        imageCache[p.id] = await loadImage(p.imageSrc);
      } catch (err) {
        console.error(`Failed to load image for placement ${p.id}:`, err);
      }
    }
  }

  const canvas = document.createElement('canvas');
  canvas.width = templateWidth;
  canvas.height = templateHeight;
  const ctx = canvas.getContext('2d');

  if (!ctx) throw new Error('Could not create canvas context');

  const visiblePlacements = placements.filter((p) => p.visible);
  const total = data.length;
  const ext = exportFormat === 'pdf' ? 'pdf' : exportFormat;

  for (let i = 0; i < total; i++) {
    const row = data[i];

    ctx.clearRect(0, 0, templateWidth, templateHeight);
    
    // JPEG & PDF require a solid white background since transparent pixels are compressed to black by browser canvas engines.
    // PNG preserves full transparency to keep transparent template borders clean without adding a white background behind them.
    if (exportFormat === 'jpeg' || exportFormat === 'pdf') {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, templateWidth, templateHeight);
    }

    // Draw background canvas template
    ctx.drawImage(img, 0, 0, templateWidth, templateHeight);

    for (const placement of visiblePlacements) {
      if (placement.isImage) {
        const signatureImg = imageCache[placement.id];
        if (signatureImg) {
          drawImageOnCanvas(ctx, signatureImg, placement, templateWidth, templateHeight);
        }
        continue;
      }

      let text = '';
      switch (placement.id) {
        case 'name':
          text = row.name;
          break;
        case 'certificateId':
          text = row.certificateId;
          break;
        case 'role':
          text = row.role;
          break;
        default:
          text = row[placement.id] || placement.testValue || '';
          break;
      }
      if (text) {
        drawTextOnCanvas(ctx, text, placement, templateWidth, templateHeight);
      }
    }

    let blob: Blob;
    const safeName = row.name.replace(/[^a-zA-Z0-9_-]/g, '_') || `cert_${i + 1}`;
    const fileName = `${safeName}_${row.certificateId}.${ext}`;

    if (exportFormat === 'pdf') {
      blob = await canvasToPdfBlob(canvas);
    } else {
      blob = await canvasToBlob(canvas, exportFormat);
    }

    zip.file(fileName, blob);

    onProgress(i + 1, total);
    if (i % 5 === 0) {
      await new Promise((r) => setTimeout(r, 0));
    }
  }

  const zipBlob = await zip.generateAsync({
    type: 'blob',
    compression: 'DEFLATE',
    compressionOptions: { level: 6 },
  });

  saveAs(zipBlob, 'certificates.zip');
}
