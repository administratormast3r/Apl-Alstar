export const APP_SUBPATH = '/alstar';

export function getAppBasePath(): string {
  if (typeof window === 'undefined') return '/';
  const pathname = window.location.pathname || '/';
  if (pathname === APP_SUBPATH || pathname.startsWith(`${APP_SUBPATH}/`)) {
    return `${APP_SUBPATH}/`;
  }
  return '/';
}

export function resolveAppAssetUrl(pathOrUrl?: string): string {
  const raw = String(pathOrUrl || '').trim();
  if (!raw) return '';
  if (/^(https?:|data:|blob:)/i.test(raw)) return raw;
  const clean = raw.replace(/^(\.\/|\/)+/, '');
  if (clean.startsWith('alstar/')) {
    return `/${clean}`;
  }
  return `${getAppBasePath()}${clean}`;
}

export function resolveAppApiUrl(apiPath: string): string {
  const clean = String(apiPath || '').replace(/^(\.\/|\/)+/, '');
  return `${getAppBasePath()}${clean}`;
}
