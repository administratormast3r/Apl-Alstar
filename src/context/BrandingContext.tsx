import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { TarkiLogo } from '../components/TarkiLogo';
import { resolveAppAssetUrl } from '../utils/appPath';

export const DEFAULT_APP_NAME = 'ALSTAR';
export const DEFAULT_APP_TAGLINE =
  'Alumni Sekolah Tarakanita · Sistem Pendataan, Tracer Study & Jejaring Alumni Sekolah Yayasan Tarakanita';
export const DEFAULT_APP_CREATOR = 'Antonius Seno Pratomo, S.Kom.';
export const DEFAULT_BANNER_URL =
  '/src/assets/images/tarakanita_campus_banner_1796957475532.jpg';
export const DEFAULT_LOGO_URL =
  '/assets/aistudio/cff8dc5b-e277-4b94-8e37-f200cbac956c_03c1ab8a.png';

const LEGACY_APP_TAGLINE =
  'Sistem Pendataan, Tracer Study & Jejaring Alumni Sekolah Yayasan Tarakanita';

export function normalizeAppName(name?: string): string {
  const trimmed = String(name || '').trim();
  if (!trimmed || trimmed.toUpperCase() === 'JEJAK TARKI') {
    return DEFAULT_APP_NAME;
  }
  return trimmed;
}

export function normalizeAppTagline(tagline?: string): string {
  const trimmed = String(tagline || '').trim();
  if (!trimmed || trimmed === LEGACY_APP_TAGLINE) {
    return DEFAULT_APP_TAGLINE;
  }
  return trimmed;
}

export interface BannerPreset {
  id: string;
  title: string;
  desc: string;
  url: string;
}

export const BANNER_PRESETS: BannerPreset[] = [
  {
    id: 'campus',
    title: 'Kampus Sekolah Tarakanita (Default)',
    desc: 'Lingkungan asri kampus SMA/SMK Sekolah Yayasan Tarakanita',
    url: '/src/assets/images/tarakanita_campus_banner_1796957475532.jpg',
  },
  {
    id: 'reuni',
    title: 'Reuni Alumni Sekolah Tarakanita',
    desc: 'Kebersamaan hangat temu alumni lintas angkatan di halaman sekolah',
    url: '/src/assets/images/tarakanita_reuni_banner_1796957477206.jpg',
  },
  {
    id: 'career',
    title: 'Forum Karier & Mentorship Tarakanita',
    desc: 'Berbagi inspirasi karier & studi lanjut bersama alumni narasumber',
    url: '/src/assets/images/tarakanita_karier_banner_1796957476135.jpg',
  },
  {
    id: 'baksos',
    title: 'Tarakanita Peduli & Bakti Sosial',
    desc: 'Aksi nyata bela rasa Compassion komunitas Alumni Tarakanita',
    url: '/src/assets/images/tarakanita_baksos_banner_1796957476082.jpg',
  },
];

const LEGACY_BANNER_URL_MAP: Record<string, string> = {
  '/src/assets/images/hero_tarakanita_campus_1796718381736.jpg':
    '/src/assets/images/tarakanita_campus_banner_1796957475532.jpg',
  '/src/assets/images/reuni_akbar_gathering_1796718380323.jpg':
    '/src/assets/images/tarakanita_reuni_banner_1796957477206.jpg',
  '/src/assets/images/career_mentorship_talk_1796718382121.jpg':
    '/src/assets/images/tarakanita_karier_banner_1796957476135.jpg',
  '/src/assets/images/baksos_alumni_care_1796718380339.jpg':
    '/src/assets/images/tarakanita_baksos_banner_1796957476082.jpg',
};

export function normalizeBannerUrl(url?: string): string {
  const trimmed = String(url || '').trim();
  if (!trimmed) return DEFAULT_BANNER_URL;
  return LEGACY_BANNER_URL_MAP[trimmed] || trimmed;
}

export const BRANDING_STORAGE_KEYS = {
  APP_NAME: 'alstar_app_name_v1',
  APP_TAGLINE: 'alstar_app_tagline_v1',
  APP_CREATOR: 'alstar_app_creator_v1',
  LOGO_URL: 'alstar_logo_url_v1',
  BANNER_URL: 'alstar_banner_url_v1',
};

const LEGACY_BRANDING_STORAGE_KEYS = {
  APP_NAME: 'jejak_tarki_app_name_v1',
  APP_TAGLINE: 'jejak_tarki_app_tagline_v1',
  APP_CREATOR: 'jejak_tarki_app_creator_v1',
  LOGO_URL: 'jejak_tarki_logo_url_v1',
  BANNER_URL: 'jejak_tarki_banner_url_v1',
};

export interface BrandingConfig {
  appName: string;
  appTagline: string;
  appCreator: string;
  logoUrl: string;
  bannerUrl: string;
}

interface BrandingContextType extends BrandingConfig {
  updateBranding: (patch: Partial<BrandingConfig>) => void;
  resetBranding: () => void;
  setAppName: (name: string) => void;
  setAppTagline: (tagline: string) => void;
  setLogoUrl: (url: string) => void;
  setBannerUrl: (url: string) => void;
}

const BrandingContext = createContext<BrandingContextType | undefined>(undefined);

function readBrandingKey(newKey: string, legacyKey: string): string | null {
  if (typeof window === 'undefined') return null;
  const val = localStorage.getItem(newKey);
  if (val !== null && val !== undefined) return val;
  const legacyVal = localStorage.getItem(legacyKey);
  if (legacyVal !== null && legacyVal !== undefined) {
    try {
      localStorage.setItem(newKey, legacyVal);
    } catch {
      // ignore
    }
    return legacyVal;
  }
  return null;
}

export function getStoredBranding(): BrandingConfig {
  if (typeof window === 'undefined') {
    return {
      appName: DEFAULT_APP_NAME,
      appTagline: DEFAULT_APP_TAGLINE,
      appCreator: DEFAULT_APP_CREATOR,
      logoUrl: DEFAULT_LOGO_URL,
      bannerUrl: DEFAULT_BANNER_URL,
    };
  }
  const appName = normalizeAppName(
    readBrandingKey(BRANDING_STORAGE_KEYS.APP_NAME, LEGACY_BRANDING_STORAGE_KEYS.APP_NAME) || DEFAULT_APP_NAME
  );
  const appTagline = normalizeAppTagline(
    readBrandingKey(BRANDING_STORAGE_KEYS.APP_TAGLINE, LEGACY_BRANDING_STORAGE_KEYS.APP_TAGLINE) || DEFAULT_APP_TAGLINE
  );
  const logoUrl =
    readBrandingKey(BRANDING_STORAGE_KEYS.LOGO_URL, LEGACY_BRANDING_STORAGE_KEYS.LOGO_URL) || DEFAULT_LOGO_URL;
  const bannerUrl = normalizeBannerUrl(
    readBrandingKey(BRANDING_STORAGE_KEYS.BANNER_URL, LEGACY_BRANDING_STORAGE_KEYS.BANNER_URL) || DEFAULT_BANNER_URL
  );

  return {
    appName,
    appTagline,
    appCreator: DEFAULT_APP_CREATOR,
    logoUrl,
    bannerUrl,
  };
}

export function saveStoredBranding(config: Partial<BrandingConfig>): void {
  if (typeof window === 'undefined') return;
  if (config.appName !== undefined) {
    const val = normalizeAppName(config.appName);
    localStorage.setItem(BRANDING_STORAGE_KEYS.APP_NAME, val);
    localStorage.setItem(LEGACY_BRANDING_STORAGE_KEYS.APP_NAME, val);
  }
  if (config.appTagline !== undefined) {
    const val = normalizeAppTagline(config.appTagline);
    localStorage.setItem(BRANDING_STORAGE_KEYS.APP_TAGLINE, val);
    localStorage.setItem(LEGACY_BRANDING_STORAGE_KEYS.APP_TAGLINE, val);
  }
  // Nama pengembang aplikasi bersifat tetap (Antonius Seno Pratomo, S.Kom.)
  localStorage.removeItem(BRANDING_STORAGE_KEYS.APP_CREATOR);
  localStorage.removeItem(LEGACY_BRANDING_STORAGE_KEYS.APP_CREATOR);
  if (config.logoUrl !== undefined) {
    const val = config.logoUrl.trim();
    if (val) {
      localStorage.setItem(BRANDING_STORAGE_KEYS.LOGO_URL, val);
      localStorage.setItem(LEGACY_BRANDING_STORAGE_KEYS.LOGO_URL, val);
    } else {
      localStorage.removeItem(BRANDING_STORAGE_KEYS.LOGO_URL);
      localStorage.removeItem(LEGACY_BRANDING_STORAGE_KEYS.LOGO_URL);
    }
  }
  if (config.bannerUrl !== undefined) {
    const val = normalizeBannerUrl(config.bannerUrl);
    if (val) {
      localStorage.setItem(BRANDING_STORAGE_KEYS.BANNER_URL, val);
      localStorage.setItem(LEGACY_BRANDING_STORAGE_KEYS.BANNER_URL, val);
    } else {
      localStorage.removeItem(BRANDING_STORAGE_KEYS.BANNER_URL);
      localStorage.removeItem(LEGACY_BRANDING_STORAGE_KEYS.BANNER_URL);
    }
  }
  const detail = {
    ...config,
    appName: config.appName !== undefined ? normalizeAppName(config.appName) : undefined,
    appTagline:
      config.appTagline !== undefined ? normalizeAppTagline(config.appTagline) : undefined,
    bannerUrl: config.bannerUrl !== undefined ? normalizeBannerUrl(config.bannerUrl) : undefined,
    appCreator: DEFAULT_APP_CREATOR,
  };
  try {
    window.dispatchEvent(new CustomEvent('alstar-branding-sync', { detail }));
    window.dispatchEvent(new CustomEvent('jejak-tarki-branding-sync', { detail }));
  } catch {
    // ignore
  }
}

export function resetStoredBranding(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(BRANDING_STORAGE_KEYS.APP_NAME);
  localStorage.removeItem(BRANDING_STORAGE_KEYS.APP_TAGLINE);
  localStorage.removeItem(BRANDING_STORAGE_KEYS.APP_CREATOR);
  localStorage.removeItem(BRANDING_STORAGE_KEYS.LOGO_URL);
  localStorage.removeItem(BRANDING_STORAGE_KEYS.BANNER_URL);
  localStorage.removeItem(LEGACY_BRANDING_STORAGE_KEYS.APP_NAME);
  localStorage.removeItem(LEGACY_BRANDING_STORAGE_KEYS.APP_TAGLINE);
  localStorage.removeItem(LEGACY_BRANDING_STORAGE_KEYS.APP_CREATOR);
  localStorage.removeItem(LEGACY_BRANDING_STORAGE_KEYS.LOGO_URL);
  localStorage.removeItem(LEGACY_BRANDING_STORAGE_KEYS.BANNER_URL);
  const detail = {
    appName: DEFAULT_APP_NAME,
    appTagline: DEFAULT_APP_TAGLINE,
    appCreator: DEFAULT_APP_CREATOR,
    logoUrl: DEFAULT_LOGO_URL,
    bannerUrl: DEFAULT_BANNER_URL,
  };
  try {
    window.dispatchEvent(new CustomEvent('alstar-branding-sync', { detail }));
    window.dispatchEvent(new CustomEvent('jejak-tarki-branding-sync', { detail }));
  } catch {
    // ignore
  }
}

export function BrandingProvider({ children }: { children: ReactNode }) {
  const [branding, setBranding] = useState<BrandingConfig>(getStoredBranding);

  const syncFromStorage = useCallback(() => {
    setBranding(getStoredBranding());
  }, []);

  useEffect(() => {
    syncFromStorage();
    const handleSync = () => syncFromStorage();
    window.addEventListener('alstar-branding-sync', handleSync);
    window.addEventListener('jejak-tarki-branding-sync', handleSync);
    window.addEventListener('storage', handleSync);
    return () => {
      window.removeEventListener('alstar-branding-sync', handleSync);
      window.removeEventListener('jejak-tarki-branding-sync', handleSync);
      window.removeEventListener('storage', handleSync);
    };
  }, [syncFromStorage]);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.title = `${branding.appName} — ${branding.appTagline}`;
    }
  }, [branding.appName, branding.appTagline]);

  const updateBranding = useCallback((patch: Partial<BrandingConfig>) => {
    saveStoredBranding(patch);
    setBranding((prev) => ({
      ...prev,
      ...patch,
      appName: patch.appName !== undefined ? normalizeAppName(patch.appName) : prev.appName,
      appTagline:
        patch.appTagline !== undefined ? normalizeAppTagline(patch.appTagline) : prev.appTagline,
      appCreator: DEFAULT_APP_CREATOR,
      logoUrl: patch.logoUrl !== undefined ? patch.logoUrl.trim() : prev.logoUrl,
      bannerUrl: patch.bannerUrl !== undefined ? normalizeBannerUrl(patch.bannerUrl) : prev.bannerUrl,
    }));
  }, []);

  const resetBranding = useCallback(() => {
    resetStoredBranding();
    setBranding({
      appName: DEFAULT_APP_NAME,
      appTagline: DEFAULT_APP_TAGLINE,
      appCreator: DEFAULT_APP_CREATOR,
      logoUrl: DEFAULT_LOGO_URL,
      bannerUrl: DEFAULT_BANNER_URL,
    });
  }, []);

  const setAppName = useCallback(
    (name: string) => updateBranding({ appName: name }),
    [updateBranding]
  );
  const setAppTagline = useCallback(
    (tagline: string) => updateBranding({ appTagline: tagline }),
    [updateBranding]
  );
  const setLogoUrl = useCallback(
    (url: string) => updateBranding({ logoUrl: url }),
    [updateBranding]
  );
  const setBannerUrl = useCallback(
    (url: string) => updateBranding({ bannerUrl: url }),
    [updateBranding]
  );

  return (
    <BrandingContext.Provider
      value={{
        ...branding,
        updateBranding,
        resetBranding,
        setAppName,
        setAppTagline,
        setLogoUrl,
        setBannerUrl,
      }}
    >
      {children}
    </BrandingContext.Provider>
  );
}

export function useBranding(): BrandingContextType {
  const ctx = useContext(BrandingContext);
  if (!ctx) {
    return {
      appName: DEFAULT_APP_NAME,
      appTagline: DEFAULT_APP_TAGLINE,
      appCreator: DEFAULT_APP_CREATOR,
      logoUrl: DEFAULT_LOGO_URL,
      bannerUrl: DEFAULT_BANNER_URL,
      updateBranding: () => {},
      resetBranding: () => {},
      setAppName: () => {},
      setAppTagline: () => {},
      setLogoUrl: () => {},
      setBannerUrl: () => {},
    };
  }
  return ctx;
}

interface AppLogoProps {
  size?: number;
  className?: string;
  alt?: string;
}

export function AppLogo({ size = 32, className = '', alt }: AppLogoProps) {
  const { logoUrl, appName } = useBranding();
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    setLoadError(false);
  }, [logoUrl]);

  if (logoUrl && !loadError) {
    return (
      <img
        src={resolveAppAssetUrl(logoUrl)}
        alt={alt || `${appName} Logo`}
        width={size}
        height={size}
        onError={() => setLoadError(true)}
        className={`object-contain rounded-lg shrink-0 ${className}`}
        style={{ width: `${size}px`, height: `${size}px` }}
      />
    );
  }

  return <TarkiLogo size={size} className={className} />;
}
