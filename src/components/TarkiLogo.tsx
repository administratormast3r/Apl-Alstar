interface TarkiLogoProps {
  size?: number;
  className?: string;
}

export function TarkiLogo({ size = 32, className = '' }: TarkiLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="60" cy="60" r="56" fill="#0A2463" />
      <circle cx="60" cy="60" r="51" stroke="#F4B400" strokeWidth="2.5" fill="none" />
      <g stroke="#F4B400" strokeWidth="2.4" strokeLinecap="round">
        <line x1="60" y1="12" x2="60" y2="18" />
        <line x1="43" y1="16" x2="46.5" y2="21.5" />
        <line x1="77" y1="16" x2="73.5" y2="21.5" />
        <line x1="31" y1="26" x2="36.5" y2="30" />
        <line x1="89" y1="26" x2="83.5" y2="30" />
      </g>
      <path
        d="M60 19L63.8 29.2L74.5 29.5L66 36L69 46.2L60 40.2L51 46.2L54 36L45.5 29.5L56.2 29.2L60 19Z"
        fill="#F4B400"
      />
      <path
        d="M60 54C53.2 44.8 36 45.2 31.5 57.5C27.2 69.2 36.2 84.8 60 100C83.8 84.8 92.8 69.2 88.5 57.5C84 45.2 66.8 44.8 60 54Z"
        fill="#FFFFFF"
      />
      <path
        d="M60 59.5C54.6 51.8 41.2 52.2 37.8 61.6C34.5 70.6 42.1 82.8 60 94.6C77.9 82.8 85.5 70.6 82.2 61.6C78.8 52.2 65.4 51.8 60 59.5Z"
        fill="#3E92CC"
      />
      <path
        d="M60 66.5C57 62.2 49.5 62.6 47.4 68.4C45.3 74 50.2 81.4 60 88.2C69.8 81.4 74.7 74 72.6 68.4C70.5 62.6 63 62.2 60 66.5Z"
        fill="#0A2463"
      />
      <path d="M60 68.5V82.5M54 74.5H66" stroke="#F4B400" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}

const TARKI_LOGO_SVG_STRING = `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120" fill="none">
  <circle cx="60" cy="60" r="56" fill="#0A2463"/>
  <circle cx="60" cy="60" r="51" stroke="#F4B400" stroke-width="2.5" fill="none"/>
  <g stroke="#F4B400" stroke-width="2.4" stroke-linecap="round">
    <line x1="60" y1="12" x2="60" y2="18"/>
    <line x1="43" y1="16" x2="46.5" y2="21.5"/>
    <line x1="77" y1="16" x2="73.5" y2="21.5"/>
    <line x1="31" y1="26" x2="36.5" y2="30"/>
    <line x1="89" y1="26" x2="83.5" y2="30"/>
  </g>
  <path d="M60 19L63.8 29.2L74.5 29.5L66 36L69 46.2L60 40.2L51 46.2L54 36L45.5 29.5L56.2 29.2L60 19Z" fill="#F4B400"/>
  <path d="M60 54C53.2 44.8 36 45.2 31.5 57.5C27.2 69.2 36.2 84.8 60 100C83.8 84.8 92.8 69.2 88.5 57.5C84 45.2 66.8 44.8 60 54Z" fill="#FFFFFF"/>
  <path d="M60 59.5C54.6 51.8 41.2 52.2 37.8 61.6C34.5 70.6 42.1 82.8 60 94.6C77.9 82.8 85.5 70.6 82.2 61.6C78.8 52.2 65.4 51.8 60 59.5Z" fill="#3E92CC"/>
  <path d="M60 66.5C57 62.2 49.5 62.6 47.4 68.4C45.3 74 50.2 81.4 60 88.2C69.8 81.4 74.7 74 72.6 68.4C70.5 62.6 63 62.2 60 66.5Z" fill="#0A2463"/>
  <path d="M60 68.5V82.5M54 74.5H66" stroke="#F4B400" stroke-width="2.6" stroke-linecap="round"/>
</svg>`;

function renderDefaultSvgPng(pixelSize: number): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    const svgBlob = new Blob([TARKI_LOGO_SVG_STRING], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = pixelSize;
      canvas.height = pixelSize;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(img, 0, 0, pixelSize, pixelSize);
      }
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/png'));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve('');
    };
    img.src = url;
  });
}

export async function getTarkiLogoPngDataUrl(
  pixelSize = 180,
  customLogoUrl?: string
): Promise<string> {
  const custom = String(customLogoUrl || '').trim();
  if (custom) {
    const renderedCustom = await new Promise<string>((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          canvas.width = pixelSize;
          canvas.height = pixelSize;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(img, 0, 0, pixelSize, pixelSize);
          }
          resolve(canvas.toDataURL('image/png'));
        } catch {
          resolve('');
        }
      };
      img.onerror = () => resolve('');
      img.src = custom;
    });
    if (renderedCustom) return renderedCustom;
  }
  return renderDefaultSvgPng(pixelSize);
}
