import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { TarkiLogo } from '../components/TarkiLogo';

export const DEFAULT_APP_NAME = 'JEJAK TARKI';
export const DEFAULT_APP_TAGLINE =
  'Sistem Pendataan, Tracer Study & Jejaring Alumni Sekolah Yayasan Tarakanita';
export const DEFAULT_APP_CREATOR = 'Antonius Seno Pratomo, S.Kom.';
export const DEFAULT_BANNER_URL =
  '/src/assets/images/hero_tarakanita_campus_1796718381736.jpg';
export const DEFAULT_LOGO_URL = '';

export interface BannerPreset {
  id: string;
  title: string;
  desc: string;
  url: string;
}

export const BANNER_PRESETS: BannerPreset[] = [
  {
    id: 'campus',
    title: 'Kampus Tarakanita Citra Raya (Default)',
    desc: 'Gedung utama kampus hijau Sekolah Tarakanita',
    url: '/src/assets/images/hero_tarakanita_campus_1796718381736.jpg',
  },
  {
    id: 'reuni',
    title: 'Reuni Akbar & Temu Kangen',
    desc: 'Suasana kebersamaan hangat temu alumni lintas angkatan',
    url: '/src/assets/images/reuni_akbar_gathering_1796718380323.jpg',
  },
  {
    id: 'career',
    title: 'Career & Mentorship Talk',
    desc: 'Sesi berbagi inspirasi karier, studi lanjut & industri',
    url: '/src/assets/images/career_mentorship_talk_1796718382121.jpg',
  },
  {
    id: 'baksos',
    title: 'Bakti Sosial & Alumni Care',
    desc: 'Aksi nyata bela rasa dan kepedulian bagi sesama',
    url: '/src/assets/images/baksos_alumni_care_1796718380339.jpg',
  },
];

export const BRANDING_STORAGE_KEYS = {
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
  const appName =
    localStorage.getItem(BRANDING_STORAGE_KEYS.APP_NAME) || DEFAULT_APP_NAME;
  const appTagline =
    localStorage.getItem(BRANDING_STORAGE_KEYS.APP_TAGLINE) || DEFAULT_APP_TAGLINE;
  const appCreator =
    localStorage.getItem(BRANDING_STORAGE_KEYS.APP_CREATOR) || DEFAULT_APP_CREATOR;
  const logoUrl =
    localStorage.getItem(BRANDING_STORAGE_KEYS.LOGO_URL) || DEFAULT_LOGO_URL;
  const bannerUrl =
    localStorage.getItem(BRANDING_STORAGE_KEYS.BANNER_URL) || DEFAULT_BANNER_URL;

  return { appName, appTagline, appCreator, logoUrl, bannerUrl };
}

export function saveStoredBranding(config: Partial<BrandingConfig>): void {
  if (typeof window === 'undefined') return;
  if (config.appName !== undefined) {
    const val = config.appName.trim() || DEFAULT_APP_NAME;
    localStorage.setItem(BRANDING_STORAGE_KEYS.APP_NAME, val);
  }
  if (config.appTagline !== undefined) {
    const val = config.appTagline.trim() || DEFAULT_APP_TAGLINE;
    localStorage.setItem(BRANDING_STORAGE_KEYS.APP_TAGLINE, val);
  }
  if (config.appCreator !== undefined) {
    const val = config.appCreator.trim() || DEFAULT_APP_CREATOR;
    localStorage.setItem(BRANDING_STORAGE_KEYS.APP_CREATOR, val);
  }
  if (config.logoUrl !== undefined) {
    const val = config.logoUrl.trim();
    if (val) {
      localStorage.setItem(BRANDING_STORAGE_KEYS.LOGO_URL, val);
    } else {
      localStorage.removeItem(BRANDING_STORAGE_KEYS.LOGO_URL);
    }
  }
  if (config.bannerUrl !== undefined) {
    const val = config.bannerUrl.trim();
    if (val) {
      localStorage.setItem(BRANDING_STORAGE_KEYS.BANNER_URL, val);
    } else {
      localStorage.removeItem(BRANDING_STORAGE_KEYS.BANNER_URL);
    }
  }
  try {
    window.dispatchEvent(new CustomEvent('jejak-tarki-branding-sync', { detail: config }));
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
  try {
    window.dispatchEvent(
      new CustomEvent('jejak-tarki-branding-sync', {
        detail: {
          appName: DEFAULT_APP_NAME,
          appTagline: DEFAULT_APP_TAGLINE,
          appCreator: DEFAULT_APP_CREATOR,
          logoUrl: DEFAULT_LOGO_URL,
          bannerUrl: DEFAULT_BANNER_URL,
        },
      })
    );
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
    window.addEventListener('jejak-tarki-branding-sync', handleSync);
    window.addEventListener('storage', handleSync);
    return () => {
      window.removeEventListener('jejak-tarki-branding-sync', handleSync);
      window.removeEventListener('storage', handleSync);
    };
  }, [syncFromStorage]);

  const updateBranding = useCallback((patch: Partial<BrandingConfig>) => {
    saveStoredBranding(patch);
    setBranding((prev) => ({
      ...prev,
      ...patch,
      appName: patch.appName !== undefined ? patch.appName.trim() || DEFAULT_APP_NAME : prev.appName,
      appTagline:
        patch.appTagline !== undefined ? patch.appTagline.trim() || DEFAULT_APP_TAGLINE : prev.appTagline,
      appCreator:
        patch.appCreator !== undefined ? patch.appCreator.trim() || DEFAULT_APP_CREATOR : prev.appCreator,
      logoUrl: patch.logoUrl !== undefined ? patch.logoUrl.trim() : prev.logoUrl,
      bannerUrl: patch.bannerUrl !== undefined ? patch.bannerUrl.trim() : prev.bannerUrl,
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
        src={logoUrl}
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
