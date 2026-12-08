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
      <path
        d="M60 6L106 23V57C106 86.2 85.4 106.4 60 114C34.6 106.4 14 86.2 14 57V23L60 6Z"
        fill="#0A2463"
      />
      <path
        d="M60 12L100 26.8V56.6C100 82.2 82.1 100.1 60 107.2C37.9 100.1 20 82.2 20 56.6V26.8L60 12Z"
        stroke="#F4B400"
        strokeWidth="3.5"
        fill="none"
      />
      <path
        d="M60 22L63.5 31.2L73.2 31.4L65.5 37.3L68.3 46.6L60 41.1L51.7 46.6L54.5 37.3L46.8 31.4L56.5 31.2L60 22Z"
        fill="#F4B400"
      />
      <path
        d="M60 47C63.8 52.2 66.5 56.1 66.5 60.2C66.5 63.8 63.6 66.6 60 66.6C56.4 66.6 53.5 63.8 53.5 60.2C53.5 56.1 56.2 52.2 60 47Z"
        fill="#3E92CC"
      />
      <path d="M33 65C41.5 65 51.5 67.6 57.5 72.5V90C51.5 85.6 41.5 83.2 33 83.2V65Z" fill="#FFFFFF" />
      <path d="M87 65C78.5 65 68.5 67.6 62.5 72.5V90C68.5 85.6 78.5 83.2 87 83.2V65Z" fill="#FFFFFF" />
      <path
        d="M31 68V86.5C40.5 86.5 50.8 89 58 93.8L60 95L62 93.8C69.2 89 79.5 86.5 89 86.5V68"
        stroke="#3E92CC"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <line x1="60" y1="69" x2="60" y2="93" stroke="#F4B400" strokeWidth="3.2" strokeLinecap="round" />
    </svg>
  );
}

const TARKI_LOGO_SVG_STRING = `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120" fill="none">
  <path d="M60 6L106 23V57C106 86.2 85.4 106.4 60 114C34.6 106.4 14 86.2 14 57V23L60 6Z" fill="#0A2463"/>
  <path d="M60 12L100 26.8V56.6C100 82.2 82.1 100.1 60 107.2C37.9 100.1 20 82.2 20 56.6V26.8L60 12Z" stroke="#F4B400" stroke-width="3.5" fill="none"/>
  <path d="M60 22L63.5 31.2L73.2 31.4L65.5 37.3L68.3 46.6L60 41.1L51.7 46.6L54.5 37.3L46.8 31.4L56.5 31.2L60 22Z" fill="#F4B400"/>
  <path d="M60 47C63.8 52.2 66.5 56.1 66.5 60.2C66.5 63.8 63.6 66.6 60 66.6C56.4 66.6 53.5 63.8 53.5 60.2C53.5 56.1 56.2 52.2 60 47Z" fill="#3E92CC"/>
  <path d="M33 65C41.5 65 51.5 67.6 57.5 72.5V90C51.5 85.6 41.5 83.2 33 83.2V65Z" fill="#FFFFFF"/>
  <path d="M87 65C78.5 65 68.5 67.6 62.5 72.5V90C68.5 85.6 78.5 83.2 87 83.2V65Z" fill="#FFFFFF"/>
  <path d="M31 68V86.5C40.5 86.5 50.8 89 58 93.8L60 95L62 93.8C69.2 89 79.5 86.5 89 86.5V68" stroke="#3E92CC" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
  <line x1="60" y1="69" x2="60" y2="93" stroke="#F4B400" stroke-width="3.2" stroke-linecap="round"/>
</svg>`;

export function getTarkiLogoPngDataUrl(pixelSize = 180): Promise<string> {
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
