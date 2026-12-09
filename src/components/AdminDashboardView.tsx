import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Bell,
  BellOff,
  Check,
  CheckCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  CloudDownload,
  CloudUpload,
  Copy,
  Database,
  Download,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  FileDown,
  FileSpreadsheet,
  FileText,
  HardDriveDownload,
  Image,
  KeyRound,
  Link2,
  Loader2,
  LogOut,
  MessageCircle,
  Palette,
  Plus,
  RefreshCw,
  RotateCcw,
  SlidersHorizontal,
  Tag,
  Timer,
  Trash2,
  Upload,
  UserPlus,
  Users,
  MoreVertical,
  X,
} from 'lucide-react';
import { ChangeEvent, FormEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { SHEETS_BLUEPRINT, buildCodeGsSource } from '../data/appsScriptBlueprint';
import { ANGKATAN_LIST, TARAKANITA_SCHOOL_UNITS } from '../data/seedData';
import {
  AppLogo,
  BANNER_PRESETS,
  DEFAULT_APP_NAME,
  DEFAULT_APP_TAGLINE,
  DEFAULT_BANNER_URL,
  DEFAULT_LOGO_URL,
  useBranding,
} from '../context/BrandingContext';
import { AlumniDistributionCharts } from './AlumniDistributionCharts';
import { TarkiLogo } from './TarkiLogo';
import {
  AuthSession,
  ParsedBackupPayload,
  adminAddAgendaCategory,
  adminBatchConfirmAlumni,
  adminBatchDeleteAlumni,
  adminBatchUpdateAlumni,
  adminConfirmAlumni,
  adminDeleteAgendaCategory,
  adminDeleteAlumni,
  adminDeleteInfoReuni,
  adminSaveInfoReuni,
  adminSaveSettingsPatch,
  adminSeedSampleAlumniPerSchool,
  adminSetAutoSync,
  adminSetEmailNotif,
  adminUpdateAlumni,
  checkGasAuthSetup,
  fetchAdminDashboard,
  fetchPublicData,
  formatSpreadsheetOpenUrl,
  getAgendaCategories,
  getAutoSyncEnabled,
  getCustomAgendaCategories,
  getDirektoriGroupByUnit,
  getEmailNotifEnabled,
  getGasUrl,
  getLastSyncAt,
  getLastSyncBy,
  getPdfExportColumns,
  getSpreadsheetUrl,
  getStoredSession,
  getThemeModeLocal,
  linkSpreadsheetToGas,
  normalizePhone,
  parseDatabaseBackupJson,
  resetDemoDatabase,
  restoreDatabaseBackupJson,
  setGasUrl,
  setLastSyncBy,
  setPdfExportColumnsLocal,
  setSpreadsheetUrl,
  setStoredSession,
  superAdminDeleteUser,
  superAdminResetPassword,
  superAdminSaveUser,
  syncPullFromGas,
  syncPushToGas,
  testGasConnection,
  ensureUserAccountsForAlumni,
} from '../services/alumniService';
import {
  AdminUser,
  AlumniRecord,
  DEFAULT_AGENDA_CATEGORIES,
  InfoReuni,
  KategoriInfoReuni,
  UserRole,
} from '../types/alumni';
import {
  exportAlumniToExcel,
  exportAlumniToPdf,
  exportDatabaseBackupJson,
  exportSingleAlumniToPdf,
  AVAILABLE_PDF_COLUMNS,
} from '../utils/exportReports';
import {
  downloadExcelTemplate,
  parseAlumniExcelFile,
} from '../utils/excelImportExport';

const TABLE_PAGE_SIZE = 10;

type AlumniSortKey =
  | 'nama_lengkap'
  | 'angkatan'
  | 'nama_kampus'
  | 'status_aktivitas'
  | 'status_verifikasi';
type UserSortKey = 'nama_lengkap' | 'password' | 'role' | 'angkatan_pic' | 'status_akun';
type BlueprintSortKey = 'col' | 'name' | 'type' | 'example' | 'note';

interface AdminDashboardViewProps {
  session: AuthSession;
  onLogout: () => void;
  onDataMutated: () => void;
  onSelectAlumni: (record: AlumniRecord) => void;
  onOpenGoogleSheets: () => void;
  onSessionUpdated?: (session: AuthSession) => void;
  onRequireDatabaseAuth?: (opts: { message: string; needsAdminSetup?: boolean }) => void;
}

type DashboardTab = 'konfirmasi' | 'alumni' | 'agenda' | 'users' | 'blueprint' | 'pengaturan';

export function AdminDashboardView({
  session,
  onLogout,
  onDataMutated,
  onSelectAlumni,
  onOpenGoogleSheets,
  onSessionUpdated,
  onRequireDatabaseAuth,
}: AdminDashboardViewProps) {
  const isSuperAdmin = session.user.role === 'Super Admin';

  const {
    appName,
    appTagline,
    logoUrl,
    bannerUrl,
    updateBranding,
    resetBranding,
  } = useBranding();

  const [activeTab, setActiveTab] = useState<DashboardTab>('konfirmasi');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // Local state for branding tab editing
  const [inputAppName, setInputAppName] = useState(appName);
  const [inputAppTagline, setInputAppTagline] = useState(appTagline);
  const [inputLogoUrl, setInputLogoUrl] = useState(logoUrl);
  const [inputBannerUrl, setInputBannerUrl] = useState(bannerUrl);
  const [brandingSaving, setBrandingSaving] = useState(false);
  const [brandingNotice, setBrandingNotice] = useState('');

  const logoFileInputRef = useRef<HTMLInputElement>(null);
  const bannerFileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setInputAppName(appName);
    setInputAppTagline(appTagline);
    setInputLogoUrl(logoUrl);
    setInputBannerUrl(bannerUrl);
  }, [appName, appTagline, logoUrl, bannerUrl]);

  const [alumniList, setAlumniList] = useState<AlumniRecord[]>([]);
  const [infoList, setInfoList] = useState<InfoReuni[]>([]);
  const [usersList, setUsersList] = useState<AdminUser[]>([]);
  const [revealedPasswords, setRevealedPasswords] = useState<Record<string, boolean>>({});
  const [showUserFormPass, setShowUserFormPass] = useState(false);
  const [showResetPass, setShowResetPass] = useState(false);

  // Filter states
  const [search, setSearch] = useState('');
  const [filterSekolah, setFilterSekolah] = useState<string>('ALL');
  const [filterAngkatan, setFilterAngkatan] = useState<string>('ALL');
  const [filterKampus, setFilterKampus] = useState<string>('ALL');
  const [filterStatus, setFilterStatus] = useState<string>('ALL');

  // Edit Alumni modal
  const [editingAlumni, setEditingAlumni] = useState<AlumniRecord | null>(null);

  // Agenda form modal
  const [agendaModalOpen, setAgendaModalOpen] = useState(false);
  const [agendaForm, setAgendaForm] = useState<{
    info_id?: string;
    judul: string;
    kategori: KategoriInfoReuni;
    unit_sekolah: string;
    target_angkatan: string;
    tanggal_acara: string;
    waktu_lokasi: string;
    ringkasan: string;
    kontak_panitia: string;
    gambar: string;
  }>({
    judul: '',
    kategori: 'Reuni Angkatan',
    unit_sekolah: '',
    target_angkatan: isSuperAdmin ? 'Semua Angkatan' : `Angkatan ${session.user.angkatan_pic}`,
    tanggal_acara: '',
    waktu_lokasi: '',
    ringkasan: '',
    kontak_panitia: '',
    gambar: '',
  });

  // User Management modal (Super Admin only)
  const [userModalOpen, setUserModalOpen] = useState(false);
  const [userForm, setUserForm] = useState<{
    user_id?: string;
    nama_lengkap: string;
    email: string;
    password: string;
    role: UserRole;
    unit_sekolah: string;
    angkatan_pic: string;
    status_akun: 'Aktif' | 'Nonaktif';
  }>({
    nama_lengkap: '',
    email: '',
    password: '',
    role: 'Koordinator Angkatan',
    unit_sekolah: 'ALL',
    angkatan_pic: '1',
    status_akun: 'Aktif',
  });

  const [resetPassTarget, setResetPassTarget] = useState<AdminUser | null>(null);
  const [newPasswordInput, setNewPasswordInput] = useState('');

  // Blueprint & Google Sheets Connector state
  const [gasUrlInput, setGasUrlInput] = useState(() => getGasUrl());
  const [spreadsheetUrlInput, setSpreadsheetUrlInput] = useState(() => getSpreadsheetUrl());
  const [detectedSpreadsheetUrl, setDetectedSpreadsheetUrl] = useState(() => getSpreadsheetUrl());
  const [gasConnected, setGasConnected] = useState<boolean>(() => Boolean(getGasUrl()));
  const [testingGas, setTestingGas] = useState(false);
  const [gasCheckInfo, setGasCheckInfo] = useState<{
    ok: boolean;
    message: string;
    resolvedUrl?: string;
    spreadsheetName?: string;
    spreadsheetUrl?: string;
  } | null>(null);
  const [copiedKey, setCopiedKey] = useState<string>('');

  // Multi-select checkboxes, sorting, pagination & bulk operations
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [openActionDropdownId, setOpenActionDropdownId] = useState<string | null>(null);
  const [batchDeleteConfirmOpen, setBatchDeleteConfirmOpen] = useState(false);
  const [batchDeleting, setBatchDeleting] = useState(false);

  // Bulk Edit Modal state
  const [batchEditModalOpen, setBatchEditModalOpen] = useState(false);
  const [batchSaving, setBatchSaving] = useState(false);
  const [batchEditForm, setBatchEditForm] = useState<{
    unit_sekolah: string;
    status_verifikasi: string;
    jurusan_sma: string;
    status_studi: string;
    status_aktivitas: string;
    bersedia_mentor: string;
    kota_domisili: string;
  }>({
    unit_sekolah: '',
    status_verifikasi: '',
    jurusan_sma: '',
    status_studi: '',
    status_aktivitas: '',
    bersedia_mentor: '',
    kota_domisili: '',
  });

  // Table Sorting & Pagination States (max 10 rows per page)
  const [alumniSort, setAlumniSort] = useState<{ key: AlumniSortKey; dir: 'asc' | 'desc' }>({
    key: 'angkatan',
    dir: 'asc',
  });
  const [alumniPage, setAlumniPage] = useState(1);

  const [usersSort, setUsersSort] = useState<{ key: UserSortKey; dir: 'asc' | 'desc' }>({
    key: 'nama_lengkap',
    dir: 'asc',
  });
  const [usersPage, setUsersPage] = useState(1);

  const [blueprintSort, setBlueprintSort] = useState<
    Record<string, { key: BlueprintSortKey; dir: 'asc' | 'desc' }>
  >({});
  const [blueprintPage, setBlueprintPage] = useState<Record<string, number>>({});

  // Custom Agenda Categories state
  const [categoryRefreshTick, setCategoryRefreshTick] = useState(0);
  const [newCategoryInput, setNewCategoryInput] = useState('');
  const [modalNewCategoryInput, setModalNewCategoryInput] = useState('');

  // Restore JSON Backup state
  const restoreFileInputRef = useRef<HTMLInputElement | null>(null);
  const excelUploadInputRef = useRef<HTMLInputElement | null>(null);
  const [uploadingExcel, setUploadingExcel] = useState(false);
  const [pendingRestore, setPendingRestore] = useState<{
    fileName: string;
    payload: ParsedBackupPayload;
  } | null>(null);
  const [restoreMode, setRestoreMode] = useState<'merge' | 'replace'>('merge');
  const [restoreSyncToDb, setRestoreSyncToDb] = useState<boolean>(() => Boolean(getGasUrl()));
  const [restoring, setRestoring] = useState(false);

  // Automatic Email Notification toggle
  const [emailNotifEnabled, setEmailNotifEnabled] = useState<boolean>(() => getEmailNotifEnabled());
  const [togglingEmailNotif, setTogglingEmailNotif] = useState(false);

  // GS Push/Pull Sync & 10-minute auto-push timer
  const [autoSyncEnabled, setAutoSyncState] = useState<boolean>(() => getAutoSyncEnabled());
  const [secondsToNextSync, setSecondsToNextSync] = useState<number>(600);
  const [syncingPush, setSyncingPush] = useState(false);
  const [syncingPull, setSyncingPull] = useState(false);
  const [seedingSample, setSeedingSample] = useState(false);
  const [lastSyncAt, setLastSyncAtState] = useState<string>(() => getLastSyncAt());
  const [lastSyncBy, setLastSyncByState] = useState<string>(() => getLastSyncBy());
  const syncingPushRef = useRef(false);

  const completeCodeGs = useMemo(
    () => buildCodeGsSource(spreadsheetUrlInput),
    [spreadsheetUrlInput]
  );

  const openDatabaseUrl = useMemo(
    () => formatSpreadsheetOpenUrl(spreadsheetUrlInput || detectedSpreadsheetUrl || getSpreadsheetUrl()),
    [spreadsheetUrlInput, detectedSpreadsheetUrl]
  );

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    setGasConnected(Boolean(getGasUrl()));
    try {
      const data = await fetchAdminDashboard(session);
      setAlumniList(data.alumni);
      setInfoList(data.infoReuni);
      setUsersList(data.users);
      setCategoryRefreshTick((t) => t + 1);
      if (typeof data.emailNotifEnabled === 'boolean') {
        setEmailNotifEnabled(data.emailNotifEnabled);
      }
      if (typeof data.autoSyncEnabled === 'boolean') {
        setAutoSyncState(data.autoSyncEnabled);
      }
      if (data.lastSyncAt) {
        setLastSyncAtState(data.lastSyncAt);
      }
      if (data.lastSyncBy) {
        setLastSyncByState(data.lastSyncBy);
        setLastSyncBy(data.lastSyncBy);
      }
      if (data.pdfExportColumns && data.pdfExportColumns.length > 0) {
        setSelectedPdfColumns(data.pdfExportColumns);
      }
      if (data.spreadsheetUrl) {
        setDetectedSpreadsheetUrl(data.spreadsheetUrl);
        setSpreadsheetUrlInput((prev) => prev || data.spreadsheetUrl || '');
      }
      const latestSession = getStoredSession();
      if (latestSession && latestSession.token !== session.token) {
        onSessionUpdated?.(latestSession);
      }
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : 'Gagal memuat dashboard.';
      const isAuthErr =
        Boolean(getGasUrl()) &&
        (errMsg.includes('Sesi lokal tidak berlaku') ||
          errMsg.includes('Sesi tidak valid') ||
          errMsg.includes('Tanda tangan sesi tidak valid') ||
          errMsg.includes('Sesi berakhir'));

      if (isAuthErr && onRequireDatabaseAuth) {
        try {
          const authStatus = await checkGasAuthSetup();
          await onRequireDatabaseAuth({
            needsAdminSetup: authStatus.hasUsers === false,
            message:
              authStatus.hasUsers === false
                ? 'Database Google Sheets terhubung, namun tab Users belum memiliki akun. Buat akun Super Admin pertama terlebih dahulu.'
                : errMsg,
          });
        } catch {
          await onRequireDatabaseAuth({ message: errMsg });
        }
        return;
      }
      setError(errMsg);
    } finally {
      setLoading(false);
    }
  }, [session, onSessionUpdated, onRequireDatabaseAuth]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  useEffect(() => {
    const handleConnectionChanged = () => {
      const nextGas = getGasUrl();
      const nextSs = getSpreadsheetUrl();
      setGasConnected(Boolean(nextGas));
      setGasUrlInput(nextGas);
      if (nextSs) {
        setSpreadsheetUrlInput(nextSs);
        setDetectedSpreadsheetUrl(nextSs);
      }
    };
    window.addEventListener('jejak-tarki-connection-changed', handleConnectionChanged);
    return () => window.removeEventListener('jejak-tarki-connection-changed', handleConnectionChanged);
  }, []);

  useEffect(() => {
    const validIds = new Set(alumniList.map((a) => a.id_alumni));
    setSelectedIds((prev) => prev.filter((id) => validIds.has(id)));
  }, [alumniList]);

  const sekolahOptions = useMemo(
    () =>
      Array.from(
        new Set([...TARAKANITA_SCHOOL_UNITS, ...alumniList.map((a) => a.unit_sekolah).filter(Boolean)])
      ),
    [alumniList]
  );

  const kampusOptions = useMemo(
    () => Array.from(new Set(alumniList.map((a) => a.nama_kampus).filter(Boolean))).sort(),
    [alumniList]
  );

  const filteredAlumni = useMemo(() => {
    const q = search.trim().toLowerCase();
    return alumniList.filter((a) => {
      if (filterSekolah !== 'ALL' && a.unit_sekolah !== filterSekolah) return false;
      if (filterAngkatan !== 'ALL' && String(a.angkatan) !== filterAngkatan) return false;
      if (filterKampus !== 'ALL' && a.nama_kampus !== filterKampus) return false;
      if (filterStatus !== 'ALL' && a.status_verifikasi !== filterStatus) return false;
      if (!q) return true;
      return [
        a.nama_lengkap,
        a.unit_sekolah,
        a.email,
        a.kota_domisili,
        a.nama_kampus,
        a.nama_perusahaan,
      ]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [alumniList, search, filterSekolah, filterAngkatan, filterKampus, filterStatus]);

  const sortedAlumni = useMemo(() => {
    const list = [...filteredAlumni];
    const dir = alumniSort.dir === 'asc' ? 1 : -1;
    list.sort((a, b) => {
      if (alumniSort.key === 'angkatan') {
        const diff = (Number(a.angkatan) || 0) - (Number(b.angkatan) || 0);
        if (diff !== 0) return diff * dir;
        return (a.nama_lengkap || '').localeCompare(b.nama_lengkap || '', 'id') * dir;
      }
      if (alumniSort.key === 'nama_kampus') {
        const aVal = `${a.status_studi || ''} ${a.nama_kampus || ''}`.trim();
        const bVal = `${b.status_studi || ''} ${b.nama_kampus || ''}`.trim();
        return aVal.localeCompare(bVal, 'id') * dir;
      }
      if (alumniSort.key === 'status_aktivitas') {
        const aVal = `${a.status_aktivitas || ''} ${a.nama_perusahaan || ''} ${a.kota_domisili || ''}`.trim();
        const bVal = `${b.status_aktivitas || ''} ${b.nama_perusahaan || ''} ${b.kota_domisili || ''}`.trim();
        return aVal.localeCompare(bVal, 'id') * dir;
      }
      const aStr = String(a[alumniSort.key] || '');
      const bStr = String(b[alumniSort.key] || '');
      return aStr.localeCompare(bStr, 'id') * dir;
    });
    return list;
  }, [filteredAlumni, alumniSort]);

  const totalAlumniPages = Math.max(1, Math.ceil(sortedAlumni.length / TABLE_PAGE_SIZE));
  const safeAlumniPage = Math.min(alumniPage, totalAlumniPages);
  const paginatedAlumni = useMemo(
    () =>
      sortedAlumni.slice(
        (safeAlumniPage - 1) * TABLE_PAGE_SIZE,
        safeAlumniPage * TABLE_PAGE_SIZE
      ),
    [sortedAlumni, safeAlumniPage]
  );

  useEffect(() => {
    setAlumniPage(1);
  }, [search, filterSekolah, filterAngkatan, filterKampus, filterStatus, alumniSort]);

  const sortedUsers = useMemo(() => {
    const list = [...usersList];
    const dir = usersSort.dir === 'asc' ? 1 : -1;
    list.sort((a, b) => {
      if (usersSort.key === 'angkatan_pic') {
        if (a.angkatan_pic === 'ALL' && b.angkatan_pic !== 'ALL') return -1 * dir;
        if (b.angkatan_pic === 'ALL' && a.angkatan_pic !== 'ALL') return 1 * dir;
        const aNum = Number(a.angkatan_pic);
        const bNum = Number(b.angkatan_pic);
        if (!Number.isNaN(aNum) && !Number.isNaN(bNum)) return (aNum - bNum) * dir;
      }
      const aStr = String(a[usersSort.key] || '');
      const bStr = String(b[usersSort.key] || '');
      return aStr.localeCompare(bStr, 'id') * dir;
    });
    return list;
  }, [usersList, usersSort]);

  const totalUsersPages = Math.max(1, Math.ceil(sortedUsers.length / TABLE_PAGE_SIZE));
  const safeUsersPage = Math.min(usersPage, totalUsersPages);
  const paginatedUsers = useMemo(
    () =>
      sortedUsers.slice(
        (safeUsersPage - 1) * TABLE_PAGE_SIZE,
        safeUsersPage * TABLE_PAGE_SIZE
      ),
    [sortedUsers, safeUsersPage]
  );

  const agendaCategories = useMemo(() => {
    void categoryRefreshTick;
    return getAgendaCategories(infoList);
  }, [infoList, categoryRefreshTick]);

  const customAgendaCategories = useMemo(() => {
    void categoryRefreshTick;
    return getCustomAgendaCategories();
  }, [categoryRefreshTick]);

  const activeFilterLabel = useMemo(() => {
    const parts: string[] = [];
    if (filterSekolah !== 'ALL') parts.push(filterSekolah);
    if (!isSuperAdmin) parts.push(`Angkatan-${session.user.angkatan_pic}`);
    else if (filterAngkatan !== 'ALL') parts.push(`Angkatan-${filterAngkatan}`);
    if (filterKampus !== 'ALL') parts.push(filterKampus);
    return parts.length > 0 ? parts.join('-') : 'Seluruh-Unit-Angkatan';
  }, [isSuperAdmin, session.user.angkatan_pic, filterSekolah, filterAngkatan, filterKampus]);

  const pendingAlumni = useMemo(
    () => alumniList.filter((a) => a.status_verifikasi === 'Menunggu Verifikasi'),
    [alumniList]
  );

  const handleConfirmSingle = async (record: AlumniRecord) => {
    try {
      await adminConfirmAlumni(session, record.id_alumni);
      setNotice(`Pendaftaran ${record.nama_lengkap} (Angkatan ${record.angkatan}) telah DIKONFIRMASI & DIVERIFIKASI!`);
      await loadDashboard();
      onDataMutated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengonfirmasi data alumni.');
    }
  };

  const handleConfirmBatch = async () => {
    if (pendingAlumni.length === 0) return;
    try {
      const count = await adminBatchConfirmAlumni(
        session,
        pendingAlumni.map((a) => a.id_alumni)
      );
      setNotice(`Berhasil mengonfirmasi ${count} data alumni secara massal!`);
      await loadDashboard();
      onDataMutated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal konfirmasi massal.');
    }
  };

  const handleToggleVerify = async (record: AlumniRecord) => {
    const nextStatus =
      record.status_verifikasi === 'Terverifikasi' ? 'Menunggu Verifikasi' : 'Terverifikasi';
    try {
      await adminUpdateAlumni(session, {
        id_alumni: record.id_alumni,
        status_verifikasi: nextStatus,
      });
      setNotice(`Status ${record.nama_lengkap} diubah menjadi ${nextStatus}.`);
      await loadDashboard();
      onDataMutated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memperbarui status.');
    }
  };

  const handleSaveAlumniEdit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingAlumni) return;
    try {
      await adminUpdateAlumni(session, editingAlumni);
      setEditingAlumni(null);
      setNotice(`Perubahan data ${editingAlumni.nama_lengkap} berhasil disimpan.`);
      await loadDashboard();
      onDataMutated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan perubahan.');
    }
  };

  const handleSaveAgenda = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await adminSaveInfoReuni(session, agendaForm);
      setAgendaModalOpen(false);
      setNotice('Agenda reuni berhasil dipublikasikan.');
      await loadDashboard();
      onDataMutated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan agenda.');
    }
  };

  const handleDeleteAgenda = async (infoId: string) => {
    try {
      await adminDeleteInfoReuni(session, infoId);
      setNotice('Agenda berhasil dihapus.');
      await loadDashboard();
      onDataMutated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menghapus agenda.');
    }
  };

  const handleSaveUser = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await superAdminSaveUser(session, userForm);
      setUserModalOpen(false);
      setNotice(`Akun pengurus ${userForm.nama_lengkap} berhasil disimpan.`);
      await loadDashboard();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan akun.');
    }
  };

  const handleResetPassword = async (e: FormEvent) => {
    e.preventDefault();
    if (!resetPassTarget) return;
    try {
      await superAdminResetPassword(session, resetPassTarget.user_id, newPasswordInput);
      setResetPassTarget(null);
      setNewPasswordInput('');
      setNotice(`Kata sandi akun ${resetPassTarget.nama_lengkap} berhasil direset.`);
      await loadDashboard();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mereset kata sandi.');
    }
  };

  const [deletingAlumni, setDeletingAlumni] = useState<AlumniRecord | null>(null);
  const [deletingUser, setDeletingUser] = useState<AdminUser | null>(null);

  const handleDeleteAlumni = (record: AlumniRecord) => {
    setDeletingAlumni(record);
  };

  const confirmDeleteAlumni = async () => {
    if (!deletingAlumni) return;
    try {
      await adminDeleteAlumni(session, deletingAlumni.id_alumni);
      setNotice(`Data alumni ${deletingAlumni.nama_lengkap} berhasil dihapus.`);
      setDeletingAlumni(null);
      await loadDashboard();
      onDataMutated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menghapus data alumni.');
      setDeletingAlumni(null);
    }
  };

  const handleDeleteUser = (user: AdminUser) => {
    if (user.user_id === session.user.user_id) {
      setError('Akun yang sedang aktif login tidak dapat dihapus.');
      return;
    }
    const activeSuperAdmins = usersList.filter(
      (u) => u.role === 'Super Admin' && u.status_akun === 'Aktif'
    );
    if (user.role === 'Super Admin' && activeSuperAdmins.length <= 1) {
      setError('Minimal harus tersisa satu akun Super Admin aktif.');
      return;
    }
    setDeletingUser(user);
  };

  const confirmDeleteUser = async () => {
    if (!deletingUser) return;
    try {
      await superAdminDeleteUser(session, deletingUser.user_id);
      setNotice(`Akun pengurus ${deletingUser.nama_lengkap} berhasil dihapus.`);
      setDeletingUser(null);
      await loadDashboard();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menghapus akun pengurus.');
      setDeletingUser(null);
    }
  };

  const handleSaveGasConnection = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setGasUrl(gasUrlInput);
    setSpreadsheetUrl(spreadsheetUrlInput);
    setGasConnected(Boolean(gasUrlInput.trim()));

    if (gasUrlInput.trim()) {
      setTestingGas(true);
      const check = await testGasConnection(gasUrlInput);
      if (check.spreadsheetUrl) {
        setDetectedSpreadsheetUrl(check.spreadsheetUrl);
        if (!spreadsheetUrlInput.trim()) {
          setSpreadsheetUrlInput(check.spreadsheetUrl);
          setSpreadsheetUrl(check.spreadsheetUrl);
        }
      }
      setGasCheckInfo(check);

      if (check.ok) {
        const isLocalSession = session.token.startsWith('local-demo-');
        if (!isLocalSession && isSuperAdmin && spreadsheetUrlInput.trim()) {
          try {
            const linkRes = await linkSpreadsheetToGas(session, spreadsheetUrlInput);
            if (linkRes.spreadsheetUrl) {
              setDetectedSpreadsheetUrl(linkRes.spreadsheetUrl);
              setSpreadsheetUrlInput(linkRes.spreadsheetUrl);
            }
          } catch {
            // Lanjutkan proses tarik data & login ulang jika token sesi lama berbeda dengan endpoint baru
          }
        }

        // Otomatis tarik data terbaru dari database sebelum keluar aplikasi
        try {
          if (!isLocalSession) {
            await syncPullFromGas(session).catch(() => fetchPublicData());
          } else {
            await fetchPublicData();
          }
          onDataMutated();
        } catch {
          // Abaikan error tarik data minor agar proses keluar & login ulang tetap berjalan
        }

        setTestingGas(false);
        const needsAdminSetup = check.hasUsers === false;
        const authMessage = needsAdminSetup
          ? 'Koneksi database berhasil & data terbaru telah ditarik! Tab Users masih kosong—silakan buat akun Super Admin pertama untuk masuk.'
          : 'Koneksi database berhasil & data terbaru otomatis ditarik! Anda telah keluar dari aplikasi—silakan masuk kembali menggunakan akun yang terdaftar di database.';

        if (onRequireDatabaseAuth) {
          await onRequireDatabaseAuth({
            needsAdminSetup,
            message: authMessage,
          });
        } else {
          setStoredSession(null);
          onLogout();
        }
        return;
      }

      setTestingGas(false);
      setNotice(
        'Link Google Apps Script disimpan. Periksa hasil uji koneksi di bawah lalu pastikan deployment Web App aktif.'
      );
      await loadDashboard();
      onDataMutated();
      return;
    }

    setGasCheckInfo(null);
    setNotice(
      spreadsheetUrlInput.trim()
        ? 'Link Google Spreadsheet disimpan dan disematkan otomatis ke SPREADSHEET_LINK pada Code.gs.'
        : 'Mode Simulasi Lokal diaktifkan.'
    );
    await loadDashboard();
    onDataMutated();
  };

  const handleTestGasInTab = async () => {
    setTestingGas(true);
    setGasCheckInfo(null);
    const res = await testGasConnection(gasUrlInput);
    if (res.spreadsheetUrl) {
      setDetectedSpreadsheetUrl(res.spreadsheetUrl);
      if (!spreadsheetUrlInput.trim()) {
        setSpreadsheetUrlInput(res.spreadsheetUrl);
        setSpreadsheetUrl(res.spreadsheetUrl);
      }
    }
    setGasCheckInfo(res);
    setTestingGas(false);
  };

  const handleCopyText = async (key: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(''), 2000);
  };

  const handleSyncPush = useCallback(
    async (isAuto = false) => {
      if (syncingPushRef.current) return;
      if (!getGasUrl()) {
        if (!isAuto) {
          setError(
            'Link Google Apps Script (GS) belum diatur. Silakan isi Link GS di tab Database.'
          );
        }
        return;
      }
      syncingPushRef.current = true;
      setSyncingPush(true);
      if (!isAuto) setError('');
      try {
        const res = await syncPushToGas(
          session,
          alumniList,
          infoList,
          getAgendaCategories(infoList),
          isSuperAdmin ? usersList : undefined
        );
        setLastSyncAtState(res.syncedAt);
        setLastSyncByState(res.lastSyncBy);
        setSecondsToNextSync(600);
        setNotice(isAuto ? `[Auto-Sync 10 Menit] ${res.message}` : res.message);
        if (!isAuto) {
          await loadDashboard();
          onDataMutated();
        }
      } catch (err) {
        const errMsg = err instanceof Error ? err.message : 'Gagal mengirim data ke Database.';
        const isAuthErr =
          Boolean(getGasUrl()) &&
          (errMsg.includes('Sesi lokal tidak berlaku') ||
            errMsg.includes('Sesi tidak valid') ||
            errMsg.includes('Tanda tangan sesi tidak valid') ||
            errMsg.includes('Sesi berakhir'));

        if (isAuthErr && onRequireDatabaseAuth) {
          try {
            const authStatus = await checkGasAuthSetup();
            await onRequireDatabaseAuth({
              needsAdminSetup: authStatus.hasUsers === false,
              message:
                authStatus.hasUsers === false
                  ? 'Database terhubung, namun tab Users kosong. Buat akun Super Admin pertama terlebih dahulu.'
                  : errMsg,
            });
          } catch {
            await onRequireDatabaseAuth({ message: errMsg });
          }
          return;
        }
        if (!isAuto) {
          setError(errMsg);
        }
      } finally {
        syncingPushRef.current = false;
        setSyncingPush(false);
      }
    },
    [session, isSuperAdmin, alumniList, infoList, usersList, loadDashboard, onDataMutated, onRequireDatabaseAuth]
  );

  const handleSyncPull = async () => {
    if (!getGasUrl()) {
      setError(
        'Link Google Apps Script (GS) belum diatur. Silakan isi Link GS di tab Database.'
      );
      return;
    }
    setSyncingPull(true);
    setError('');
    try {
      const res = await syncPullFromGas(session);
      setAlumniList(res.alumni);
      setInfoList(res.infoReuni);
      setUsersList(res.users);
      setCategoryRefreshTick((t) => t + 1);
      if (typeof res.emailNotifEnabled === 'boolean') {
        setEmailNotifEnabled(res.emailNotifEnabled);
      }
      if (typeof res.autoSyncEnabled === 'boolean') {
        setAutoSyncState(res.autoSyncEnabled);
      }
      if (res.pdfExportColumns && res.pdfExportColumns.length > 0) {
        setSelectedPdfColumns(res.pdfExportColumns);
      }
      if (res.spreadsheetUrl) {
        setDetectedSpreadsheetUrl(res.spreadsheetUrl);
        if (!spreadsheetUrlInput.trim()) {
          setSpreadsheetUrlInput(res.spreadsheetUrl);
        }
      }
      setLastSyncAtState(res.syncedAt);
      if (res.lastSyncBy) {
        setLastSyncByState(res.lastSyncBy);
      }
      setSecondsToNextSync(600);
      setNotice(res.message);
      onDataMutated();
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : 'Gagal menarik data dari Database.';
      const isAuthErr =
        Boolean(getGasUrl()) &&
        (errMsg.includes('Sesi lokal tidak berlaku') ||
          errMsg.includes('Sesi tidak valid') ||
          errMsg.includes('Tanda tangan sesi tidak valid') ||
          errMsg.includes('Sesi berakhir'));

      if (isAuthErr && onRequireDatabaseAuth) {
        try {
          const authStatus = await checkGasAuthSetup();
          await onRequireDatabaseAuth({
            needsAdminSetup: authStatus.hasUsers === false,
            message:
              authStatus.hasUsers === false
                ? 'Database terhubung, namun tab Users kosong. Buat akun Super Admin pertama terlebih dahulu.'
                : errMsg,
          });
        } catch {
          await onRequireDatabaseAuth({ message: errMsg });
        }
        return;
      }
      setError(errMsg);
    } finally {
      setSyncingPull(false);
    }
  };

  const handleSeedSampleAlumniPerSchool = async () => {
    setSeedingSample(true);
    setError('');
    setNotice('');
    try {
      const res = await adminSeedSampleAlumniPerSchool(session, alumniList);
      if (res.syncedAt) setLastSyncAtState(res.syncedAt);
      if (res.lastSyncBy) setLastSyncByState(res.lastSyncBy);
      setNotice(res.message);
      await loadDashboard();
      onDataMutated();
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : 'Gagal mengisi contoh data alumni.';
      const isAuthErr =
        Boolean(getGasUrl()) &&
        (errMsg.includes('Sesi lokal tidak berlaku') ||
          errMsg.includes('Sesi tidak valid') ||
          errMsg.includes('Tanda tangan sesi tidak valid') ||
          errMsg.includes('Sesi berakhir'));

      if (isAuthErr && onRequireDatabaseAuth) {
        try {
          const authStatus = await checkGasAuthSetup();
          await onRequireDatabaseAuth({
            needsAdminSetup: authStatus.hasUsers === false,
            message:
              authStatus.hasUsers === false
                ? 'Database terhubung, namun tab Users kosong. Buat akun Super Admin pertama terlebih dahulu.'
                : errMsg,
          });
        } catch {
          await onRequireDatabaseAuth({ message: errMsg });
        }
        return;
      }
      setError(errMsg);
    } finally {
      setSeedingSample(false);
    }
  };

  const handleToggleAutoSync = async () => {
    const next = !autoSyncEnabled;
    setAutoSyncState(next);
    if (next) {
      setSecondsToNextSync(600);
    }
    const res = await adminSetAutoSync(session, next);
    setAutoSyncState(res.enabled);
    setNotice(res.message);
  };

  useEffect(() => {
    if (!autoSyncEnabled || !gasConnected) return;
    const interval = window.setInterval(() => {
      setSecondsToNextSync((prev) => {
        if (prev <= 1) {
          void handleSyncPush(true);
          return 600;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [autoSyncEnabled, gasConnected, handleSyncPush]);

  const handleToggleEmailNotif = async () => {
    setTogglingEmailNotif(true);
    setError('');
    try {
      const res = await adminSetEmailNotif(session, !emailNotifEnabled);
      setEmailNotifEnabled(res.enabled);
      setNotice(res.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengubah pengaturan notifikasi email.');
    } finally {
      setTogglingEmailNotif(false);
    }
  };

  const handleManualBackupJson = () => {
    const categoriesSnapshot = getCustomAgendaCategories();
    const fileName = exportDatabaseBackupJson({
      alumni: alumniList,
      infoReuni: infoList,
      agendaCategories: categoriesSnapshot,
      users: isSuperAdmin ? usersList : undefined,
      settings: {
        email_notif_enabled: emailNotifEnabled,
        auto_sync_10m: autoSyncEnabled,
        theme_mode: getThemeModeLocal(),
        default_direktori_view: getDirektoriGroupByUnit() ? 'grouped' : 'list',
        pdf_export_columns: selectedPdfColumns,
        app_name: appName,
        app_tagline: appTagline,
        logo_url: logoUrl,
        banner_url: bannerUrl,
        spreadsheet_url: getSpreadsheetUrl(),
        gas_url: getGasUrl(),
      },
      source: getGasUrl() ? 'google_sheets' : 'local_demo',
      exportedBy: `${session.user.nama_lengkap} (${session.user.role})`,
      scopeLabel: isSuperAdmin
        ? 'Seluruh Unit Yayasan Tarakanita'
        : `Angkatan ${session.user.angkatan_pic}`,
    });
    setNotice(
      `Backup database manual berhasil diunduh ke arsip lokal (${fileName}) berisi ${alumniList.length} alumni, ${infoList.length} agenda${isSuperAdmin ? `, ${usersList.length} akun pengguna` : ''}, kategori kustom, branding & pengaturan database.`
    );
  };

  const handleTriggerRestorePicker = () => {
    setError('');
    restoreFileInputRef.current?.click();
  };

  const handleSelectRestoreFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const payload = parseDatabaseBackupJson(text);
      setRestoreMode('merge');
      setRestoreSyncToDb(Boolean(getGasUrl()));
      setPendingRestore({ fileName: file.name, payload });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal membaca file backup JSON.');
    }
  };

  const handleConfirmRestoreJson = async () => {
    if (!pendingRestore) return;
    setRestoring(true);
    setError('');
    try {
      const res = await restoreDatabaseBackupJson(session, pendingRestore.payload, {
        mode: restoreMode,
        syncToDatabase: restoreSyncToDb,
      });
      setPendingRestore(null);
      setNotice(res.message);
      await loadDashboard();
      onDataMutated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memulihkan database dari file JSON.');
    } finally {
      setRestoring(false);
    }
  };

  const selectedRecords = useMemo(
    () => alumniList.filter((a) => selectedIds.includes(a.id_alumni)),
    [alumniList, selectedIds]
  );

  const allFilteredSelected =
    filteredAlumni.length > 0 &&
    filteredAlumni.every((a) => selectedIds.includes(a.id_alumni));

  const toggleSelectAllFiltered = () => {
    if (allFilteredSelected) {
      const filteredSet = new Set(filteredAlumni.map((a) => a.id_alumni));
      setSelectedIds((prev) => prev.filter((id) => !filteredSet.has(id)));
    } else {
      const merged = new Set([...selectedIds, ...filteredAlumni.map((a) => a.id_alumni)]);
      setSelectedIds(Array.from(merged));
    }
  };

  const toggleSelectOne = (idAlumni: string) => {
    setSelectedIds((prev) =>
      prev.includes(idAlumni) ? prev.filter((id) => id !== idAlumni) : [...prev, idAlumni]
    );
  };

  const handleToggleAlumniSort = (key: AlumniSortKey) => {
    setAlumniSort((prev) =>
      prev.key === key
        ? { key, dir: prev.dir === 'asc' ? 'desc' : 'asc' }
        : { key, dir: 'asc' }
    );
  };

  const handleToggleUsersSort = (key: UserSortKey) => {
    setUsersPage(1);
    setUsersSort((prev) =>
      prev.key === key
        ? { key, dir: prev.dir === 'asc' ? 'desc' : 'asc' }
        : { key, dir: 'asc' }
    );
  };

  const handleToggleBlueprintSort = (tabName: string, key: BlueprintSortKey) => {
    setBlueprintPage((prev) => ({ ...prev, [tabName]: 1 }));
    setBlueprintSort((prev) => {
      const current = prev[tabName];
      if (current && current.key === key) {
        return {
          ...prev,
          [tabName]: { key, dir: current.dir === 'asc' ? 'desc' : 'asc' },
        };
      }
      return {
        ...prev,
        [tabName]: { key, dir: 'asc' },
      };
    });
  };

  const handleAddAgendaCategory = async (rawName: string, applyToForm = false) => {
    const cleaned = rawName.trim();
    if (!cleaned) return;
    if (applyToForm) {
      setAgendaForm((prev) => ({ ...prev, kategori: cleaned }));
      setModalNewCategoryInput('');
    } else {
      setNewCategoryInput('');
    }
    const res = await adminAddAgendaCategory(session, cleaned);
    setCategoryRefreshTick((t) => t + 1);
    setNotice(res.message);
  };

  const handleRemoveAgendaCategory = async (categoryName: string) => {
    if (agendaForm.kategori === categoryName) {
      setAgendaForm((prev) => ({ ...prev, kategori: DEFAULT_AGENDA_CATEGORIES[0] }));
    }
    const res = await adminDeleteAgendaCategory(session, categoryName);
    setCategoryRefreshTick((t) => t + 1);
    setNotice(res.message);
  };

  const [pdfColumnModalOpen, setPdfColumnModalOpen] = useState(false);
  const [pdfTargetRecords, setPdfTargetRecords] = useState<AlumniRecord[]>([]);
  const [pdfTargetLabel, setPdfTargetLabel] = useState('');
  const [selectedPdfColumns, setSelectedPdfColumns] = useState<string[]>(() =>
    getPdfExportColumns()
  );

  const handleBulkExportPdf = () => {
    if (selectedRecords.length === 0) return;
    setPdfTargetRecords(selectedRecords);
    setPdfTargetLabel(`Terpilih-${selectedRecords.length}`);
    setPdfColumnModalOpen(true);
  };

  const handleExportFilteredPdf = () => {
    setPdfTargetRecords(sortedAlumni);
    setPdfTargetLabel(activeFilterLabel);
    setPdfColumnModalOpen(true);
  };

  const handleConfirmPdfExport = async () => {
    setPdfColumnModalOpen(false);
    setPdfExportColumnsLocal(selectedPdfColumns);
    void adminSaveSettingsPatch({ pdf_export_columns: selectedPdfColumns.join(',') });
    await exportAlumniToPdf(pdfTargetRecords, pdfTargetLabel, selectedPdfColumns);
    setNotice(`Laporan PDF A4 (${pdfTargetRecords.length} alumni) berhasil diunduh & preferensi kolom disimpan.`);
  };

  const handleOpenBatchEditModal = () => {
    setBatchEditForm({
      unit_sekolah: '',
      status_verifikasi: '',
      jurusan_sma: '',
      status_studi: '',
      status_aktivitas: '',
      bersedia_mentor: '',
      kota_domisili: '',
    });
    setBatchEditModalOpen(true);
  };

  const handleSaveBatchEdit = async (e: FormEvent) => {
    e.preventDefault();
    if (selectedIds.length === 0) return;
    setBatchSaving(true);
    setError('');
    try {
      const patch: Partial<AlumniRecord> = {};
      if (batchEditForm.unit_sekolah) patch.unit_sekolah = batchEditForm.unit_sekolah;
      if (batchEditForm.status_verifikasi) {
        patch.status_verifikasi = batchEditForm.status_verifikasi as AlumniRecord['status_verifikasi'];
      }
      if (batchEditForm.jurusan_sma) {
        patch.jurusan_sma = batchEditForm.jurusan_sma as AlumniRecord['jurusan_sma'];
      }
      if (batchEditForm.status_studi) {
        patch.status_studi = batchEditForm.status_studi as AlumniRecord['status_studi'];
      }
      if (batchEditForm.status_aktivitas) {
        patch.status_aktivitas = batchEditForm.status_aktivitas as AlumniRecord['status_aktivitas'];
      }
      if (batchEditForm.bersedia_mentor) {
        patch.bersedia_mentor = batchEditForm.bersedia_mentor as AlumniRecord['bersedia_mentor'];
      }
      if (batchEditForm.kota_domisili.trim()) {
        patch.kota_domisili = batchEditForm.kota_domisili.trim();
      }

      const updatedCount = await adminBatchUpdateAlumni(session, selectedIds, patch);
      setBatchEditModalOpen(false);
      setNotice(`${updatedCount} data alumni terpilih berhasil diperbarui secara massal.`);
      await loadDashboard();
      onDataMutated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memperbarui data alumni secara massal.');
    } finally {
      setBatchSaving(false);
    }
  };

  const confirmBatchDeleteAlumni = async () => {
    if (selectedIds.length === 0) return;
    setBatchDeleting(true);
    setError('');
    try {
      const deletedCount = await adminBatchDeleteAlumni(session, selectedIds);
      setNotice(`${deletedCount} data alumni terpilih berhasil dihapus secara massal.`);
      setSelectedIds([]);
      setBatchDeleteConfirmOpen(false);
      await loadDashboard();
      onDataMutated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menghapus data alumni terpilih.');
      setBatchDeleteConfirmOpen(false);
    } finally {
      setBatchDeleting(false);
    }
  };

  const formatCountdown = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const handleLogoFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('File logo harus berupa gambar (PNG, JPG, SVG, atau WebP).');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setError('Ukuran file logo maksimal 2 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      setInputLogoUrl(result);
      setBrandingNotice('File logo berhasil dimuat ke pratinjau! Klik "Simpan Pengaturan Tampilan" untuk menerapkan.');
    };
    reader.onerror = () => {
      setError('Gagal membaca file logo.');
    };
    reader.readAsDataURL(file);
  };

  const handleBannerFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('File banner harus berupa gambar (JPG, PNG, atau WebP).');
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      setError('Ukuran file banner maksimal 3 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      setInputBannerUrl(result);
      setBrandingNotice('File banner berhasil dimuat ke pratinjau! Klik "Simpan Pengaturan Tampilan" untuk menerapkan.');
    };
    reader.onerror = () => {
      setError('Gagal membaca file banner.');
    };
    reader.readAsDataURL(file);
  };

  const handleSaveBranding = async () => {
    setBrandingSaving(true);
    setError('');
    const finalName = inputAppName.trim() || DEFAULT_APP_NAME;
    const finalTagline = inputAppTagline.trim() || DEFAULT_APP_TAGLINE;
    const finalLogo = inputLogoUrl.trim();
    const finalBanner = inputBannerUrl.trim() || DEFAULT_BANNER_URL;

    updateBranding({
      appName: finalName,
      appTagline: finalTagline,
      logoUrl: finalLogo,
      bannerUrl: finalBanner,
    });

    try {
      await adminSaveSettingsPatch({
        app_name: finalName,
        app_tagline: finalTagline,
        app_logo_url: finalLogo,
        app_banner_url: finalBanner,
      });
      setNotice('Pengaturan logo, nama, dan gambar banner berhasil disimpan & disinkronkan ke Database Google Sheets.');
      setBrandingNotice('Pengaturan tampilan berhasil disimpan dan diterapkan ke seluruh antarmuka aplikasi!');
    } catch {
      setNotice('Pengaturan logo, nama, dan gambar banner berhasil disimpan secara lokal.');
      setBrandingNotice('Pengaturan tampilan berhasil disimpan secara lokal.');
    } finally {
      setBrandingSaving(false);
    }
  };

  const handleResetBranding = async () => {
    if (confirm('Kembalikan logo, nama, dan gambar banner dashboard ke pengaturan awal resmi Yayasan Tarakanita?')) {
      resetBranding();
      setInputAppName(DEFAULT_APP_NAME);
      setInputAppTagline(DEFAULT_APP_TAGLINE);
      setInputLogoUrl(DEFAULT_LOGO_URL);
      setInputBannerUrl(DEFAULT_BANNER_URL);
      try {
        await adminSaveSettingsPatch({
          app_name: DEFAULT_APP_NAME,
          app_tagline: DEFAULT_APP_TAGLINE,
          app_logo_url: '',
          app_banner_url: '',
        });
      } catch {
        // silent
      }
      setNotice('Pengaturan tampilan berhasil dikembalikan ke default Tarakanita.');
      setBrandingNotice('Tampilan berhasil dikembalikan ke default bawaan sistem.');
    }
  };

  const handleDownloadExcelTemplate = () => {
    try {
      downloadExcelTemplate();
      setNotice('Template Excel Alumni (beserta sheet referensi unit sekolah) berhasil diunduh.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengunduh template Excel.');
    }
  };

  const handleTriggerExcelUpload = () => {
    setError('');
    excelUploadInputRef.current?.click();
  };

  const handleSelectExcelFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadingExcel(true);
    setError('');
    try {
      const res = await parseAlumniExcelFile(file);
      if (res.importedRecords.length === 0) {
        throw new Error('Tidak ada data alumni valid yang ditemukan di dalam file Excel.');
      }
      const existingMap = new Map<string, AlumniRecord>();
      alumniList.forEach((a) => existingMap.set(a.id_alumni, a));

      res.importedRecords.forEach((item) => {
        let foundKey: string | undefined;
        for (const [k, v] of existingMap.entries()) {
          if (
            (item.email && v.email.toLowerCase().trim() === item.email.toLowerCase().trim()) ||
            (item.no_whatsapp && normalizePhone(v.no_whatsapp) === normalizePhone(item.no_whatsapp))
          ) {
            foundKey = k;
            break;
          }
        }
        if (foundKey) {
          existingMap.set(foundKey, { ...item, id_alumni: foundKey });
        } else {
          existingMap.set(item.id_alumni, item);
        }
      });

      const nextAlumniList = Array.from(existingMap.values());
      localStorage.setItem('jejak_tarki_alumni_v1', JSON.stringify(nextAlumniList));
      ensureUserAccountsForAlumni(nextAlumniList);

      let syncMsg = '';
      if (getGasUrl()) {
        try {
          const syncRes = await syncPushToGas(session, nextAlumniList);
          syncMsg = ` Berhasil dikirim ke Database Google Sheets (${syncRes.syncedCount} total tersinkronisasi).`;
        } catch (gasErr) {
          syncMsg = ` (Tersimpan lokal, gagal kirim ke database: ${gasErr instanceof Error ? gasErr.message : 'koneksi error'})`;
        }
      }

      setNotice(
        `Impor Excel berhasil! Menambahkan ${res.addedCount} alumni (${res.duplicateCount} duplikat digabung).${res.errors.length > 0 ? ` Catatan: ${res.errors.length} baris dilewati.` : ''}${syncMsg}`
      );
      await loadDashboard();
      onDataMutated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memproses file Excel alumni.');
    } finally {
      setUploadingExcel(false);
    }
  };

  const verifiedCount = alumniList.filter((a) => a.status_verifikasi === 'Terverifikasi').length;
  const studyingCount = alumniList.filter((a) => a.status_studi !== 'Tidak Kuliah').length;
  const workingCount = alumniList.filter(
    (a) => a.status_aktivitas === 'Bekerja' || a.status_aktivitas === 'Wirausaha'
  ).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Hidden file pickers for logo, banner, and excel upload */}
      <input
        ref={logoFileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/svg+xml,image/webp,.png,.jpg,.jpeg,.svg,.webp"
        onChange={handleLogoFileChange}
        className="hidden"
      />
      <input
        ref={bannerFileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
        onChange={handleBannerFileChange}
        className="hidden"
      />
      <input
        ref={excelUploadInputRef}
        type="file"
        accept=".xlsx,.xls,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel"
        onChange={handleSelectExcelFile}
        className="hidden"
      />

      {/* Visual Dashboard Banner with active branding */}
      <div className="relative rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-sm min-h-[160px] sm:min-h-[190px] flex items-end">
        <img
          src={bannerUrl}
          alt={appName}
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src = DEFAULT_BANNER_URL;
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-900/40 to-slate-900/10" />
        <div className="relative z-10 p-5 sm:p-7 flex flex-col sm:flex-row sm:items-end justify-between gap-4 w-full text-white">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-white/95 dark:bg-slate-900/95 p-2 shadow-lg flex items-center justify-center shrink-0 border border-white/20">
              <AppLogo size={46} className="shrink-0" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#F4B400] text-[#0A2463]">
                  Panel Pengurus
                </span>
                <span className="text-xs text-sky-200 font-medium">
                  {session.user.role} · {isSuperAdmin ? 'Seluruh Unit Sekolah' : `Angkatan ${session.user.angkatan_pic}`}
                </span>
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white mt-1">
                {appName}
              </h1>
              <p className="text-xs sm:text-sm text-slate-200/90 max-w-xl line-clamp-1 mt-0.5">
                {appTagline}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('pengaturan')}
            className="min-h-[36px] px-3.5 py-1.5 rounded-xl bg-white/20 hover:bg-white/30 backdrop-blur-md border border-white/30 text-white text-xs font-semibold inline-flex items-center gap-2 cursor-pointer transition-colors shrink-0 self-start sm:self-end"
            title="Ubah logo, nama aplikasi, atau gambar banner dashboard"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#F4B400]" />
            <span>Pengaturan Tampilan</span>
          </button>
        </div>
      </div>

      {/* Contextual Top Header */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#3E92CC]">
            {session.user.role} ·{' '}
            {isSuperAdmin
              ? 'Akses Penuh Angkatan 1 s.d. 22'
              : `Hak Akses Terbatas: Khusus Angkatan ${session.user.angkatan_pic}`}
          </p>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0A2463] dark:text-sky-100 mt-0.5">
            Dashboard Pengurus {appName}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Masuk sebagai {session.user.nama_lengkap} ({session.user.email})
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <input
            ref={restoreFileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleSelectRestoreFile}
            className="hidden"
          />
          <button
            type="button"
            onClick={handleManualBackupJson}
            className="min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-[#3E92CC] text-xs font-semibold text-[#0A2463] dark:text-sky-200 inline-flex items-center gap-1.5 cursor-pointer"
            title="Backup manual seluruh database alumni & agenda ke file JSON"
          >
            <HardDriveDownload className="w-3.5 h-3.5 text-[#3E92CC]" />
            <span>Backup JSON</span>
          </button>
          <button
            type="button"
            onClick={handleTriggerRestorePicker}
            className="min-h-[40px] px-3.5 py-2 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/40 hover:border-emerald-500 text-xs font-semibold text-emerald-800 dark:text-emerald-200 inline-flex items-center gap-1.5 cursor-pointer"
            title="Pulihkan database alumni & agenda dari file Backup JSON"
          >
            <Upload className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>Restore JSON</span>
          </button>
          <button
            type="button"
            onClick={loadDashboard}
            className="min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-[#3E92CC] text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Segarkan</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setStoredSession(null);
              onLogout();
            }}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-slate-900 dark:bg-slate-700 hover:bg-slate-800 dark:hover:bg-slate-600 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Keluar</span>
          </button>
        </div>
      </div>

      {/* Bar Kontrol Sinkronisasi Database (Kirim / Tarik / Auto 10 Menit) & Notifikasi Email */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={syncingPush || !gasConnected}
            onClick={() => handleSyncPush(false)}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-[#0A2463] hover:bg-[#071947] dark:bg-[#3E92CC] dark:hover:bg-sky-400 text-white dark:text-slate-950 text-xs font-semibold inline-flex items-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            title="Kirim (push) data alumni dan agenda ke Database Google Sheets"
          >
            <CloudUpload className="w-4 h-4 text-[#F4B400] dark:text-[#0A2463]" />
            <span>{syncingPush ? 'Mengirim ke Database...' : 'Kirim Data Ke Database'}</span>
          </button>

          <button
            type="button"
            disabled={syncingPull || !gasConnected}
            onClick={handleSyncPull}
            className="min-h-[40px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 hover:border-[#3E92CC] text-xs font-semibold text-[#0A2463] dark:text-sky-100 inline-flex items-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            title="Tarik (pull) data terbaru dari Database Google Sheets ke aplikasi tanpa keluar akun"
          >
            <CloudDownload className="w-4 h-4 text-[#3E92CC]" />
            <span>{syncingPull ? 'Menarik dari Database...' : 'Tarik Data Dari Database'}</span>
          </button>

          <button
            type="button"
            onClick={handleToggleAutoSync}
            className={`min-h-[40px] px-3.5 py-2 rounded-xl border text-xs font-semibold inline-flex items-center gap-2 cursor-pointer transition-colors tabular-nums ${
              autoSyncEnabled && gasConnected
                ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
                : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
            }`}
            title="Kirim data otomatis ke Database setiap 10 menit"
          >
            <Timer className="w-3.5 h-3.5" />
            <span>
              Auto-Kirim 10 Menit: {autoSyncEnabled ? 'Aktif' : 'Nonaktif'}
              {autoSyncEnabled && gasConnected ? ` (${formatCountdown(secondsToNextSync)})` : ''}
            </span>
          </button>

          {lastSyncAt && (
            <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
              Sinkron terakhir:{' '}
              {new Date(lastSyncAt).toLocaleTimeString('id-ID', {
                hour: '2-digit',
                minute: '2-digit',
              })}
              {lastSyncBy ? ` · oleh ${lastSyncBy}` : ''}
            </span>
          )}
        </div>

        {/* Toggle Notifikasi Email Otomatis */}
        <div className="flex items-center justify-between sm:justify-end gap-3 pt-2 xl:pt-0 border-t xl:border-t-0 border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2 text-xs">
            {emailNotifEnabled ? (
              <Bell className="w-4 h-4 text-[#3E92CC] shrink-0" />
            ) : (
              <BellOff className="w-4 h-4 text-slate-400 shrink-0" />
            )}
            <span className="font-medium text-slate-700 dark:text-slate-200">
              Notifikasi Email Alumni Baru:
            </span>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={emailNotifEnabled}
            disabled={togglingEmailNotif}
            onClick={handleToggleEmailNotif}
            className={`min-h-[36px] px-3.5 py-1.5 rounded-xl border text-xs font-bold inline-flex items-center gap-2 cursor-pointer transition-colors disabled:opacity-60 ${
              emailNotifEnabled
                ? 'bg-[#0A2463] dark:bg-[#3E92CC] text-white dark:text-slate-950 border-[#0A2463] dark:border-[#3E92CC]'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                emailNotifEnabled ? 'bg-[#F4B400] dark:bg-[#0A2463]' : 'bg-slate-400'
              }`}
            />
            <span>{emailNotifEnabled ? 'Aktif' : 'Nonaktif'}</span>
          </button>
        </div>
      </div>

      {!gasConnected && (
        <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/70 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs sm:text-sm text-amber-950 dark:text-amber-100">
            <p className="font-bold">
              Mode Simulasi Lokal Aktif — Google Apps Script (GS) Belum Terhubung
            </p>
            <p className="text-xs text-amber-800 dark:text-amber-200/90 mt-0.5">
              Anda sudah bisa mengakses seluruh menu Admin. Masukkan <strong>Link Web App GS</strong> &amp; <strong>Link Google Spreadsheet</strong> di tab <em>Database</em> untuk mengaktifkan tombol Kirim Data Ke Database &amp; Tarik Data Dari Database.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('blueprint')}
            className="min-h-[38px] px-4 py-2 rounded-xl bg-[#0A2463] dark:bg-[#F4B400] text-white dark:text-[#0A2463] text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
          >
            Atur Link GS
          </button>
        </div>
      )}

      {/* Workspace Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setActiveTab('konfirmasi')}
          className={`min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 inline-flex items-center gap-2 cursor-pointer transition-colors ${
            activeTab === 'konfirmasi'
              ? 'bg-[#0A2463] dark:bg-[#3E92CC] text-white dark:text-slate-950 shadow-sm'
              : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:text-[#0A2463] dark:hover:text-white'
          }`}
        >
          <Clock className="w-4 h-4 text-[#F4B400]" />
          <span>Antrean Konfirmasi</span>
          {pendingAlumni.length > 0 && (
            <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-[#F4B400] text-[#0A2463]">
              {pendingAlumni.length} Baru
            </span>
          )}
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('alumni')}
          className={`min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
            activeTab === 'alumni'
              ? 'bg-[#0A2463] dark:bg-[#3E92CC] text-white dark:text-slate-950'
              : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:text-[#0A2463] dark:hover:text-white'
          }`}
        >
          Data Alumni &amp; Ekspor Laporan
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('agenda')}
          className={`min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
            activeTab === 'agenda'
              ? 'bg-[#0A2463] dark:bg-[#3E92CC] text-white dark:text-slate-950'
              : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:text-[#0A2463] dark:hover:text-white'
          }`}
        >
          Kelola Agenda Reuni
        </button>
        {isSuperAdmin && (
          <button
            type="button"
            onClick={() => setActiveTab('users')}
            className={`min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              activeTab === 'users'
                ? 'bg-[#0A2463] dark:bg-[#3E92CC] text-white dark:text-slate-950'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:text-[#0A2463] dark:hover:text-white'
            }`}
          >
            Manajemen Akun PIC
          </button>
        )}
        <button
          type="button"
          onClick={() => setActiveTab('blueprint')}
          className={`min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
            activeTab === 'blueprint'
              ? 'bg-[#0A2463] dark:bg-[#3E92CC] text-white dark:text-slate-950'
              : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:text-[#0A2463] dark:hover:text-white'
          }`}
        >
          Database
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('pengaturan')}
          className={`min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 inline-flex items-center gap-2 cursor-pointer transition-colors ${
            activeTab === 'pengaturan'
              ? 'bg-[#0A2463] dark:bg-[#3E92CC] text-white dark:text-slate-950'
              : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:text-[#0A2463] dark:hover:text-white'
          }`}
        >
          <SlidersHorizontal className="w-4 h-4 text-[#F4B400] dark:text-[#0A2463]" />
          <span>Pengaturan Tampilan</span>
        </button>
      </div>

      {notice && (
        <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/70 text-emerald-800 dark:text-emerald-200 text-xs sm:text-sm font-medium px-4 py-3 rounded-xl flex items-center justify-between gap-3">
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice('')}
            className="text-xs underline cursor-pointer"
          >
            Tutup
          </button>
        </div>
      )}

      {error && (
        <div className="bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/70 text-red-800 dark:text-red-200 text-xs sm:text-sm font-medium px-4 py-3 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <span>{error}</span>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {gasConnected && (
              <>
                <button
                  type="button"
                  onClick={() => setActiveTab('blueprint')}
                  className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-red-200 dark:border-red-700 text-red-800 dark:text-red-200 text-xs font-semibold cursor-pointer"
                >
                  Periksa Link GS
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setGasUrl('');
                    setGasUrlInput('');
                    setGasConnected(false);
                    setError('');
                    setNotice('Beralih ke Mode Simulasi Lokal.');
                    loadDashboard();
                    onDataMutated();
                  }}
                  className="px-3 py-1.5 rounded-lg bg-red-700 hover:bg-red-800 text-white text-xs font-semibold cursor-pointer"
                >
                  Pakai Mode Lokal
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => setError('')}
              className="text-xs underline cursor-pointer"
            >
              Tutup
            </button>
          </div>
        </div>
      )}

      {/* TAB 0: ANTREAN KONFIRMASI DATA ALUMNI BARU */}
      {activeTab === 'konfirmasi' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5">
            <div>
              <h2 className="font-display text-lg font-bold text-[#0A2463] dark:text-sky-100 flex items-center gap-2">
                <Clock className="w-5 h-5 text-[#F4B400]" />
                <span>Antrean Konfirmasi &amp; Verifikasi Data Alumni</span>
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                Alumni mengisi data diri secara mandiri dan menunggu konfirmasi Admin Sekolah / Koordinator Angkatan agar terbit di Direktori Publik.
              </p>
            </div>

            {pendingAlumni.length > 0 && (
              <button
                type="button"
                onClick={handleConfirmBatch}
                className="min-h-[42px] px-5 py-2.5 rounded-xl bg-[#F4B400] hover:bg-[#DDA300] text-[#0A2463] text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
              >
                <CheckCheck className="w-4 h-4" />
                <span>Konfirmasi Semua ({pendingAlumni.length})</span>
              </button>
            )}
          </div>

          {pendingAlumni.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center space-y-3">
              <CheckCircle2 className="w-12 h-12 text-emerald-600 dark:text-emerald-400 mx-auto" />
              <h3 className="font-display text-lg font-bold text-[#0A2463] dark:text-sky-100">
                Semua Data Alumni Telah Dikonfirmasi!
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
                Tidak ada data pendaftaran yang sedang menunggu verifikasi saat ini. Setiap kali ada alumni baru mengisi atau memperbarui data diri, data tersebut akan otomatis muncul di sini untuk dikonfirmasi.
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('alumni')}
                className="mt-2 min-h-[40px] px-5 py-2 rounded-xl bg-[#0A2463] dark:bg-[#3E92CC] text-white dark:text-slate-950 text-xs font-semibold cursor-pointer"
              >
                Lihat Seluruh Data Alumni
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {pendingAlumni.map((item) => (
                <div
                  key={item.id_alumni}
                  className="bg-white dark:bg-slate-900 border-2 border-amber-200 dark:border-amber-700/70 rounded-2xl p-5 sm:p-6 space-y-4 hover:border-amber-300 dark:hover:border-amber-500 transition-colors flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="text-[11px] font-bold text-amber-800 dark:text-amber-200 bg-amber-100 dark:bg-amber-950/70 px-2.5 py-0.5 rounded-full inline-block mb-1">
                          Menunggu Konfirmasi Admin
                        </span>
                        <h3 className="font-display text-lg font-bold text-[#0A2463] dark:text-sky-100">
                          {item.nama_lengkap} {item.nama_panggilan ? `(${item.nama_panggilan})` : ''}
                        </h3>
                        <p className="text-xs font-semibold text-[#3E92CC] mt-0.5">
                          {item.unit_sekolah || 'SMA Tarakanita Citra Raya'}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                          Angkatan {item.angkatan} · Lulus {item.tahun_lulus} · Jurusan {item.jurusan_sma}
                        </p>
                      </div>

                      <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                        {item.id_alumni}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 text-xs bg-[#F8FAFC] dark:bg-slate-800/70 p-3 rounded-xl border border-slate-200 dark:border-slate-700">
                      <div>
                        <p className="text-slate-400 font-medium">Studi Lanjut:</p>
                        <p className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5">
                          {item.status_studi} {item.nama_kampus ? `· ${item.nama_kampus}` : ''}
                        </p>
                        {item.fakultas_prodi && (
                          <p className="text-slate-500 dark:text-slate-400">{item.fakultas_prodi}</p>
                        )}
                      </div>

                      <div>
                        <p className="text-slate-400 font-medium">Karier &amp; Aktivitas:</p>
                        <p className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5">
                          {item.status_aktivitas}
                        </p>
                        {item.jabatan_posisi && (
                          <p className="text-slate-500 dark:text-slate-400">
                            {item.jabatan_posisi} {item.nama_perusahaan ? `di ${item.nama_perusahaan}` : ''}
                          </p>
                        )}
                      </div>

                      <div>
                        <p className="text-slate-400 font-medium">Domisili:</p>
                        <p className="text-slate-800 dark:text-slate-200 mt-0.5">
                          {item.kota_domisili}, {item.negara_domisili}
                        </p>
                      </div>

                      <div>
                        <p className="text-slate-400 font-medium">Kontak WhatsApp:</p>
                        <p className="text-slate-800 dark:text-slate-200 mt-0.5 tabular-nums">
                          {item.no_whatsapp}
                        </p>
                        <p className="text-slate-500 dark:text-slate-400 truncate">{item.email}</p>
                      </div>
                    </div>

                    {item.kesan_pesan && (
                      <p className="text-xs text-slate-600 dark:text-slate-300 italic bg-amber-50/50 dark:bg-amber-950/30 p-2.5 rounded-lg border border-amber-100 dark:border-amber-800/60">
                        “{item.kesan_pesan}”
                      </p>
                    )}
                  </div>

                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleConfirmSingle(item)}
                        className="min-h-[40px] px-4 py-2 rounded-xl bg-[#0A2463] hover:bg-[#071947] dark:bg-[#3E92CC] dark:hover:bg-sky-400 text-white dark:text-slate-950 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
                      >
                        <Check className="w-4 h-4 text-[#F4B400] dark:text-[#0A2463]" />
                        <span>Konfirmasi &amp; Setujui</span>
                      </button>

                      {item.no_whatsapp && (
                        <a
                          href={`https://wa.me/${normalizePhone(item.no_whatsapp)}?text=${encodeURIComponent(
                            `Salam Tarakanita! ✨ Halo Kak ${item.nama_panggilan || item.nama_lengkap}, data pendaftaran alumni Anda di JEJAK TARKI SMA Tarakanita Citra Raya (ID: ${item.id_alumni}) telah RESMI DIKONFIRMASI & DIVERIFIKASI oleh Admin. Profil Anda kini aktif di Direktori Publik. Terima kasih!`
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="min-h-[40px] px-3 py-2 rounded-xl border border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-emerald-800 dark:text-emerald-200 text-xs font-semibold inline-flex items-center gap-1.5"
                          title="Kirim konfirmasi via WhatsApp"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>Kirim WA Konfirmasi</span>
                        </a>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => exportSingleAlumniToPdf(item, { includePrivate: true })}
                        className="text-xs font-semibold text-[#0A2463] dark:text-sky-200 hover:text-[#3E92CC] inline-flex items-center gap-1 cursor-pointer"
                        title="Unduh PDF Data Diri untuk Pemberkasan"
                      >
                        <FileDown className="w-3.5 h-3.5" />
                        <span>PDF</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectAlumni(item)}
                        className="text-xs font-semibold text-[#3E92CC] hover:text-[#0A2463] dark:hover:text-sky-200 cursor-pointer"
                      >
                        Detail
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingAlumni(item)}
                        className="text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteAlumni(item);
                        }}
                        className="text-xs font-semibold text-red-600 dark:text-red-400 hover:text-red-800 inline-flex items-center gap-1 cursor-pointer"
                        title="Hapus data pendaftaran"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Hapus</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 1: DATA ALUMNI & EKSPOR */}
      {activeTab === 'alumni' && (
        <div className="space-y-6">
          {/* Summary KPI Row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5">
              <p className="text-xs text-slate-500 dark:text-slate-400">Alumni Dalam Cakupan</p>
              <p className="mt-1 font-display text-2xl font-bold text-[#0A2463] dark:text-sky-100 tabular-nums">
                {alumniList.length}
              </p>
            </div>
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5">
              <p className="text-xs text-slate-500 dark:text-slate-400">Terverifikasi</p>
              <p className="mt-1 font-display text-2xl font-bold text-[#0A2463] dark:text-sky-100 tabular-nums">
                {verifiedCount}
              </p>
            </div>
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5">
              <p className="text-xs text-slate-500 dark:text-slate-400">Studi Lanjut</p>
              <p className="mt-1 font-display text-2xl font-bold text-[#0A2463] dark:text-sky-100 tabular-nums">
                {studyingCount}
              </p>
            </div>
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5">
              <p className="text-xs text-slate-500 dark:text-slate-400">Bekerja / Wirausaha</p>
              <p className="mt-1 font-display text-2xl font-bold text-[#0A2463] dark:text-sky-100 tabular-nums">
                {workingCount}
              </p>
            </div>
          </div>

          {/* Visualisasi Recharts Persebaran Alumni */}
          <AlumniDistributionCharts
            alumni={alumniList}
            compact
            onSelectUnit={(unit) => setFilterSekolah(unit)}
          />

          {/* Filters & Export Toolbar */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari nama, sekolah, email, kota..."
                className="min-h-[42px] px-3.5 text-sm bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-[#3E92CC]"
              />

              <select
                value={filterSekolah}
                onChange={(e) => setFilterSekolah(e.target.value)}
                className="min-h-[42px] px-3 text-sm bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-[#3E92CC]"
              >
                <option value="ALL">Semua Unit Sekolah Tarakanita</option>
                {sekolahOptions.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>

              {isSuperAdmin ? (
                <select
                  value={filterAngkatan}
                  onChange={(e) => setFilterAngkatan(e.target.value)}
                  className="min-h-[42px] px-3 text-sm bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-[#3E92CC]"
                >
                  <option value="ALL">Semua Angkatan (1–22)</option>
                  {ANGKATAN_LIST.map((x) => (
                    <option key={x.angkatan} value={String(x.angkatan)}>
                      Angkatan {x.angkatan} ({x.tahunLulus})
                    </option>
                  ))}
                </select>
              ) : (
                <div className="min-h-[42px] px-3.5 flex items-center text-sm font-medium text-[#0A2463] dark:text-sky-200 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl">
                  Terkunci: Angkatan {session.user.angkatan_pic}
                </div>
              )}

              <select
                value={filterKampus}
                onChange={(e) => setFilterKampus(e.target.value)}
                className="min-h-[42px] px-3 text-sm bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-[#3E92CC]"
              >
                <option value="ALL">Semua Perguruan Tinggi</option>
                {kampusOptions.map((k) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))}
              </select>

              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="min-h-[42px] px-3 text-sm bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-[#3E92CC]"
              >
                <option value="ALL">Semua Status Verifikasi</option>
                <option value="Terverifikasi">Terverifikasi</option>
                <option value="Menunggu Verifikasi">Menunggu Verifikasi</option>
              </select>
            </div>

            {/* Fitur Ekspor Tampilan Saat Ini untuk Laporan Sekolah */}
            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-3">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-gradient-to-r from-sky-50 to-indigo-50/50 dark:from-sky-950/40 dark:to-indigo-950/30 p-4 rounded-xl border border-sky-100 dark:border-sky-800/70">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold text-[#0A2463] dark:text-sky-100 uppercase tracking-wider flex items-center gap-1.5">
                      <FileSpreadsheet className="w-4 h-4 text-[#3E92CC]" />
                      <span>Ekspor Tampilan Saat Ini untuk Laporan Sekolah</span>
                    </span>
                    <span className="text-xs font-semibold text-sky-800 dark:text-sky-200 tabular-nums">
                      · {filteredAlumni.length} Data ({activeFilterLabel})
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
                    Unduh data alumni sesuai hasil pencarian dan filter aktif untuk keperluan akreditasi, arsip humas, atau rapat pimpinan sekolah dalam format <strong>Excel (.xlsx) 3-sheet</strong> atau <strong>PDF Rekap</strong>.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => exportAlumniToExcel(sortedAlumni, activeFilterLabel)}
                    className="min-h-[42px] px-4 py-2 rounded-xl bg-[#0A2463] hover:bg-[#071947] dark:bg-[#3E92CC] dark:hover:bg-sky-400 text-white dark:text-slate-950 text-xs font-semibold inline-flex items-center gap-2 shadow-xs cursor-pointer transition-colors"
                    title="Unduh file Excel 3-sheet terformat lengkap untuk akreditasi"
                  >
                    <FileSpreadsheet className="w-4 h-4 text-[#F4B400] dark:text-[#0A2463]" />
                    <span>Unduh Excel (.xlsx)</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleExportFilteredPdf}
                    className="min-h-[42px] px-3.5 py-2 rounded-xl bg-[#F4B400] hover:bg-[#DDA300] text-[#0A2463] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors shadow-2xs"
                    title="Cetak ringkasan laporan PDF A4 dengan pilihan kolom"
                  >
                    <FileText className="w-4 h-4" />
                    <span>Cetak PDF</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Fitur Upload Data Alumni Menggunakan Excel & Unduh Template */}
            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-3">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-gradient-to-r from-emerald-50 to-teal-50/50 dark:from-emerald-950/40 dark:to-teal-950/30 p-4 rounded-xl border border-emerald-200 dark:border-emerald-800/70">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold text-emerald-900 dark:text-emerald-100 uppercase tracking-wider flex items-center gap-1.5">
                      <FileSpreadsheet className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                      <span>Upload Data Alumni Massal via Excel (.xlsx)</span>
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-900 text-emerald-800 dark:text-emerald-200">
                      Terintegrasi Database &amp; List Resmi
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
                    Unggah data alumni secara massal menggunakan file Excel (.xlsx). Unduh template resmi terlebih dahulu agar format kolom, nama unit sekolah, dan pilihan kategori sudah terdaftar sebagai list di dalam file Excel.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleDownloadExcelTemplate}
                    className="min-h-[42px] px-4 py-2 rounded-xl border border-emerald-300 dark:border-emerald-700 bg-white dark:bg-slate-800 hover:bg-emerald-50 text-emerald-900 dark:text-emerald-100 text-xs font-semibold inline-flex items-center gap-2 cursor-pointer transition-colors"
                    title="Unduh template Excel dengan sheet referensi unit sekolah Tarakanita"
                  >
                    <Download className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <span>Unduh Template Excel</span>
                  </button>
                  <button
                    type="button"
                    disabled={uploadingExcel}
                    onClick={handleTriggerExcelUpload}
                    className="min-h-[42px] px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-2 shadow-xs cursor-pointer transition-colors disabled:opacity-50"
                    title="Upload file Excel data alumni (.xlsx)"
                  >
                    <Upload className="w-4 h-4 text-[#F4B400]" />
                    <span>{uploadingExcel ? 'Memproses Excel...' : 'Upload File Excel'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Bulk Operations Bar: Bulk Edit, Ekspor ke PDF, Hapus */}
          {selectedIds.length > 0 && (
            <div className="bg-[#0A2463] dark:bg-sky-950 border border-[#0A2463] dark:border-sky-700 text-white rounded-2xl px-4 sm:px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-xs sm:text-sm font-semibold tabular-nums">
                <CheckCheck className="w-4 h-4 text-[#F4B400]" />
                <span>{selectedIds.length} data alumni terpilih</span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleOpenBatchEditModal}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-white text-[#0A2463] hover:bg-sky-50 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Bulk Edit ({selectedIds.length})</span>
                </button>
                <button
                  type="button"
                  onClick={handleBulkExportPdf}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#F4B400] text-[#0A2463] hover:bg-[#DDA300] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Ekspor ke PDF ({selectedRecords.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setBatchDeleteConfirmOpen(true)}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Hapus Terpilih ({selectedIds.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedIds([])}
                  className="min-h-[38px] px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-semibold cursor-pointer"
                >
                  Batal Pilih
                </button>
              </div>
            </div>
          )}

          {/* Data Table (Max 10 rows per page + Sortable headers) */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xs">
            {loading ? (
              <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
                Memuat data alumni...
              </div>
            ) : sortedAlumni.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
                Tidak ada data alumni sesuai filter yang dipilih.
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-800/80 text-xs font-semibold text-slate-600 dark:text-slate-300">
                        <th className="py-3 pl-4 pr-2 w-10">
                          <input
                            type="checkbox"
                            checked={allFilteredSelected}
                            onChange={toggleSelectAllFiltered}
                            aria-label="Pilih semua alumni terfilter"
                            title="Pilih semua alumni hasil filter saat ini"
                            className="w-4 h-4 rounded border-slate-300 text-[#0A2463] focus:ring-[#3E92CC] cursor-pointer"
                          />
                        </th>
                        {(
                          [
                            { key: 'nama_lengkap', label: 'Nama & Kontak Pribadi' },
                            { key: 'angkatan', label: 'Unit & Angkatan' },
                            { key: 'nama_kampus', label: 'Studi Lanjut' },
                            { key: 'status_aktivitas', label: 'Karier & Domisili' },
                            { key: 'status_verifikasi', label: 'Status' },
                          ] as { key: AlumniSortKey; label: string }[]
                        ).map((col) => {
                          const isActive = alumniSort.key === col.key;
                          return (
                            <th key={col.key} className="py-3 px-4">
                              <button
                                type="button"
                                onClick={() => handleToggleAlumniSort(col.key)}
                                className="inline-flex items-center gap-1.5 hover:text-[#0A2463] dark:hover:text-white cursor-pointer select-none group"
                                title={`Urutkan berdasarkan ${col.label}`}
                              >
                                <span>{col.label}</span>
                                {isActive ? (
                                  alumniSort.dir === 'asc' ? (
                                    <ArrowUp className="w-3.5 h-3.5 text-[#3E92CC]" />
                                  ) : (
                                    <ArrowDown className="w-3.5 h-3.5 text-[#3E92CC]" />
                                  )
                                ) : (
                                  <ArrowUpDown className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#3E92CC]" />
                                )}
                              </button>
                            </th>
                          );
                        })}
                        <th className="py-3 px-4 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                      {paginatedAlumni.map((item) => {
                        const isChecked = selectedIds.includes(item.id_alumni);
                        return (
                          <tr
                            key={item.id_alumni}
                            className={
                              isChecked
                                ? 'bg-sky-50/70 dark:bg-sky-950/30'
                                : 'hover:bg-slate-50/70 dark:hover:bg-slate-800/40'
                            }
                          >
                            <td className="py-3.5 pl-4 pr-2 align-top">
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => toggleSelectOne(item.id_alumni)}
                                aria-label={`Pilih ${item.nama_lengkap}`}
                                className="w-4 h-4 mt-1 rounded border-slate-300 text-[#0A2463] focus:ring-[#3E92CC] cursor-pointer"
                              />
                            </td>
                            <td className="py-3.5 px-4">
                              <button
                                type="button"
                                onClick={() => onSelectAlumni(item)}
                                className="font-semibold text-[#0A2463] dark:text-sky-100 hover:text-[#3E92CC] text-left cursor-pointer"
                              >
                                {item.nama_lengkap}
                              </button>
                              {item.nama_panggilan && (
                                <span className="text-xs text-slate-500 dark:text-slate-400 ml-1.5">
                                  (Kak {item.nama_panggilan})
                                </span>
                              )}
                              <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 space-y-0.5">
                                <p className="tabular-nums font-medium text-slate-800 dark:text-slate-200">
                                  WA/Telp: {item.no_whatsapp || '-'} · {item.email || '-'}
                                </p>
                                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                  TTL: {item.tempat_lahir || '-'}, {item.tanggal_lahir || '-'} ({item.jenis_kelamin})
                                </p>
                                {item.alamat_lengkap && (
                                  <p
                                    className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1"
                                    title={item.alamat_lengkap}
                                  >
                                    Alamat: {item.alamat_lengkap}
                                  </p>
                                )}
                              </div>
                            </td>
                            <td className="py-3.5 px-4 tabular-nums text-xs text-slate-700 dark:text-slate-300">
                              <span className="block font-semibold text-[#3E92CC] mb-0.5">
                                {item.unit_sekolah || 'SMA Tarakanita Citra Raya'}
                              </span>
                              <span className="font-semibold text-[#0A2463] dark:text-sky-200">
                                Angkatan {item.angkatan}
                              </span>{' '}
                              ({item.tahun_lulus})
                              <span className="block text-slate-500 dark:text-slate-400 mt-0.5">
                                {item.jurusan_sma}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-xs text-slate-700 dark:text-slate-300">
                              <span className="font-medium text-slate-900 dark:text-slate-100">
                                {item.status_studi}
                              </span>
                              {item.nama_kampus && (
                                <span className="block text-slate-600 dark:text-slate-300 mt-0.5 font-medium">
                                  {item.nama_kampus}
                                </span>
                              )}
                              {item.fakultas_prodi && (
                                <span className="block text-slate-500 dark:text-slate-400 text-[11px]">
                                  {item.fakultas_prodi}
                                </span>
                              )}
                            </td>
                            <td className="py-3.5 px-4 text-xs text-slate-700 dark:text-slate-300">
                              <span className="font-medium text-slate-900 dark:text-slate-100">
                                {item.status_aktivitas}
                                {item.nama_perusahaan ? ` · ${item.nama_perusahaan}` : ''}
                              </span>
                              {item.jabatan_posisi && (
                                <span className="block text-slate-600 dark:text-slate-400 text-[11px]">
                                  {item.jabatan_posisi}
                                </span>
                              )}
                              <span className="block text-slate-500 dark:text-slate-400 text-[11px] mt-0.5">
                                {item.kota_domisili}, {item.negara_domisili}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-xs">
                              <button
                                type="button"
                                onClick={() => handleToggleVerify(item)}
                                className={`font-semibold cursor-pointer px-2 py-0.5 rounded text-[11px] ${
                                  item.status_verifikasi === 'Terverifikasi'
                                    ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100'
                                    : 'bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800 hover:bg-amber-100'
                                }`}
                                title="Klik untuk mengubah status verifikasi"
                              >
                                {item.status_verifikasi}
                              </button>
                            </td>
                            <td className="py-3.5 px-4 text-right relative">
                              <div className="inline-block text-left">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setOpenActionDropdownId(
                                      openActionDropdownId === item.id_alumni ? null : item.id_alumni
                                    );
                                  }}
                                  aria-expanded={openActionDropdownId === item.id_alumni}
                                  aria-label="Menu Aksi"
                                  className="min-h-[36px] min-w-[36px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-[#3E92CC] text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer transition-colors"
                                  title="Menu Aksi CRUD"
                                >
                                  <span>Action</span>
                                  <MoreVertical className="w-3.5 h-3.5" />
                                </button>

                                {openActionDropdownId === item.id_alumni && (
                                  <>
                                    <div
                                      className="fixed inset-0 z-40"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setOpenActionDropdownId(null);
                                      }}
                                    />
                                    <div className="absolute right-4 mt-2 w-52 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl z-50 py-1.5 text-left text-xs divide-y divide-slate-100 dark:divide-slate-800">
                                      <div className="px-3 py-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                        Aksi CRUD Alumni
                                      </div>
                                      <div className="py-1">
                                        <button
                                          type="button"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            setOpenActionDropdownId(null);
                                            onSelectAlumni(item);
                                          }}
                                          className="w-full text-left px-3.5 py-2 hover:bg-sky-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 inline-flex items-center gap-2 cursor-pointer font-medium"
                                        >
                                          <Eye className="w-3.5 h-3.5 text-[#3E92CC]" />
                                          <span>Detail Lengkap (Read)</span>
                                        </button>
                                        <button
                                          type="button"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            setOpenActionDropdownId(null);
                                            setEditingAlumni(item);
                                          }}
                                          className="w-full text-left px-3.5 py-2 hover:bg-sky-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 inline-flex items-center gap-2 cursor-pointer font-medium"
                                        >
                                          <Edit3 className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                                          <span>Ubah Data (Update)</span>
                                        </button>
                                        <button
                                          type="button"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            setOpenActionDropdownId(null);
                                            void handleToggleVerify(item);
                                          }}
                                          className="w-full text-left px-3.5 py-2 hover:bg-sky-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 inline-flex items-center gap-2 cursor-pointer font-medium"
                                        >
                                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                                          <span>
                                            {item.status_verifikasi === 'Terverifikasi'
                                              ? 'Jadikan Menunggu'
                                              : 'Verifikasi & Setujui'}
                                          </span>
                                        </button>
                                        <button
                                          type="button"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            setOpenActionDropdownId(null);
                                            void exportSingleAlumniToPdf(item, { includePrivate: true });
                                          }}
                                          className="w-full text-left px-3.5 py-2 hover:bg-sky-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 inline-flex items-center gap-2 cursor-pointer font-medium"
                                        >
                                          <FileDown className="w-3.5 h-3.5 text-[#0A2463] dark:text-sky-300" />
                                          <span>Unduh PDF A4</span>
                                        </button>
                                      </div>
                                      <div className="py-1">
                                        <button
                                          type="button"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            setOpenActionDropdownId(null);
                                            handleDeleteAlumni(item);
                                          }}
                                          className="w-full text-left px-3.5 py-2 hover:bg-red-50 dark:hover:bg-red-950/40 text-red-600 dark:text-red-400 inline-flex items-center gap-2 cursor-pointer font-medium"
                                        >
                                          <Trash2 className="w-3.5 h-3.5" />
                                          <span>Hapus Data (Delete)</span>
                                        </button>
                                      </div>
                                    </div>
                                  </>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Pagination Bar (Max 10 rows) */}
                <div className="px-4 py-3 border-t border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-800/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <p className="text-slate-600 dark:text-slate-300 tabular-nums">
                    Menampilkan{' '}
                    <strong className="text-[#0A2463] dark:text-sky-100">
                      {(safeAlumniPage - 1) * TABLE_PAGE_SIZE + 1}–
                      {Math.min(safeAlumniPage * TABLE_PAGE_SIZE, sortedAlumni.length)}
                    </strong>{' '}
                    dari <strong className="text-[#0A2463] dark:text-sky-100">{sortedAlumni.length}</strong> data
                    (maks. {TABLE_PAGE_SIZE} per halaman)
                  </p>

                  <div className="flex flex-wrap items-center gap-1.5 tabular-nums">
                    <button
                      type="button"
                      disabled={safeAlumniPage <= 1}
                      onClick={() => setAlumniPage((p) => Math.max(1, p - 1))}
                      className="min-h-[34px] px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 inline-flex items-center gap-1 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                      <span>Sebelumnya</span>
                    </button>
                    {Array.from({ length: totalAlumniPages }, (_, idx) => idx + 1)
                      .filter(
                        (p) =>
                          p === 1 ||
                          p === totalAlumniPages ||
                          Math.abs(p - safeAlumniPage) <= 1
                      )
                      .map((p, idx, arr) => {
                        const prevPage = arr[idx - 1];
                        const showEllipsis = prevPage !== undefined && p - prevPage > 1;
                        return (
                          <span key={p} className="inline-flex items-center gap-1.5">
                            {showEllipsis && <span className="px-1 text-slate-400">...</span>}
                            <button
                              type="button"
                              onClick={() => setAlumniPage(p)}
                              className={`min-h-[34px] min-w-[34px] px-2.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                                safeAlumniPage === p
                                  ? 'bg-[#0A2463] dark:bg-[#3E92CC] text-white dark:text-slate-950'
                                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#3E92CC]'
                              }`}
                            >
                              {p}
                            </button>
                          </span>
                        );
                      })}
                    <button
                      type="button"
                      disabled={safeAlumniPage >= totalAlumniPages}
                      onClick={() => setAlumniPage((p) => Math.min(totalAlumniPages, p + 1))}
                      className="min-h-[34px] px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 inline-flex items-center gap-1 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <span>Berikutnya</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: KELOLA AGENDA REUNI + KATEGORI KUSTOM */}
      {activeTab === 'agenda' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold text-[#0A2463] dark:text-sky-100">
                Pengumuman &amp; Agenda Reuni
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {isSuperAdmin
                  ? 'Anda dapat membuat pengumuman untuk Semua Angkatan atau angkatan tertentu serta menambahkan kategori agenda baru.'
                  : `Anda dapat memposting pengumuman khusus untuk Angkatan ${session.user.angkatan_pic} serta menambahkan kategori agenda.`}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setAgendaForm({
                  judul: '',
                  kategori: isSuperAdmin ? 'Reuni Akbar' : 'Reuni Angkatan',
                  unit_sekolah: '',
                  target_angkatan: isSuperAdmin
                    ? 'Semua Angkatan'
                    : `Angkatan ${session.user.angkatan_pic}`,
                  tanggal_acara: '',
                  waktu_lokasi: '',
                  ringkasan: '',
                  kontak_panitia: '',
                  gambar: '',
                });
                setModalNewCategoryInput('');
                setAgendaModalOpen(true);
              }}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-[#F4B400] hover:bg-[#DDA300] text-[#0A2463] text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Pengumuman</span>
            </button>
          </div>

          {/* Panel Tambah Kategori Agenda Kustom */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-3">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Tag className="w-4 h-4 text-[#3E92CC] shrink-0" />
                <div>
                  <h3 className="text-xs sm:text-sm font-bold text-[#0A2463] dark:text-sky-100">
                    Kelola Kategori Agenda
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Kategori baru otomatis muncul di form Pengumuman serta halaman publik Agenda Reuni.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={newCategoryInput}
                  onChange={(e) => setNewCategoryInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddAgendaCategory(newCategoryInput, false);
                    }
                  }}
                  placeholder="Nama kategori baru (mis. Turnamen Alumni)"
                  className="min-h-[38px] w-full sm:w-64 px-3 text-xs bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-[#3E92CC]"
                />
                <button
                  type="button"
                  disabled={!newCategoryInput.trim()}
                  onClick={() => handleAddAgendaCategory(newCategoryInput, false)}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#0A2463] dark:bg-[#3E92CC] text-white dark:text-slate-950 text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap cursor-pointer disabled:opacity-50"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tambah Kategori</span>
                </button>
              </div>
            </div>

            {customAgendaCategories.length > 0 && (
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-2 text-xs">
                <span className="text-[11px] text-slate-500 dark:text-slate-400">Kategori tambahan:</span>
                {customAgendaCategories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => handleRemoveAgendaCategory(cat)}
                    title={`Hapus kategori kustom "${cat}"`}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#F8FAFC] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-red-300 text-slate-700 dark:text-slate-200 cursor-pointer"
                  >
                    <span>{cat}</span>
                    <X className="w-3 h-3 text-slate-400 hover:text-red-500" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {infoList.map((info) => {
              const canManage =
                isSuperAdmin || info.target_angkatan === `Angkatan ${session.user.angkatan_pic}`;
              return (
                <div
                  key={info.info_id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col justify-between gap-4"
                >
                  <div>
                    <p className="text-xs font-medium text-[#3E92CC]">
                      {info.kategori} · {info.target_angkatan} · {info.tanggal_acara}
                    </p>
                    <h3 className="mt-1 font-display text-base font-bold text-[#0A2463] dark:text-sky-100">
                      {info.judul}
                    </h3>
                    <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">{info.ringkasan}</p>
                    <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{info.waktu_lokasi}</p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                    <span className="text-xs text-slate-400">Oleh: {info.dibuat_oleh}</span>
                    {canManage ? (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setAgendaForm({
                              info_id: info.info_id,
                              judul: info.judul,
                              kategori: info.kategori,
                              unit_sekolah: info.unit_sekolah || '',
                              target_angkatan: info.target_angkatan,
                              tanggal_acara: info.tanggal_acara,
                              waktu_lokasi: info.waktu_lokasi,
                              ringkasan: info.ringkasan,
                              kontak_panitia: info.kontak_panitia,
                              gambar: info.gambar || '',
                            });
                            setAgendaModalOpen(true);
                          }}
                          className="min-h-[36px] px-3 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteAgenda(info.info_id)}
                          className="min-h-[36px] px-3 py-1 rounded-lg border border-red-200 dark:border-red-800 text-xs font-semibold text-red-700 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/50 inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Hapus</span>
                        </button>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-400">Pengumuman Sekolah</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: MANAJEMEN AKUN PIC (SUPER ADMIN ONLY) */}
      {activeTab === 'users' && isSuperAdmin && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold text-[#0A2463] dark:text-sky-100">
                Manajemen Akun Super Admin &amp; Koordinator Angkatan
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Tambah, ubah hak akses angkatan, lihat kata sandi akun, nonaktifkan, atau reset password Koordinator Angkatan secara langsung.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  const anyHidden = usersList.some((u) => !revealedPasswords[u.user_id]);
                  const nextMap: Record<string, boolean> = {};
                  usersList.forEach((u) => {
                    nextMap[u.user_id] = anyHidden;
                  });
                  setRevealedPasswords(nextMap);
                }}
                className="min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-[#3E92CC] text-slate-700 dark:text-slate-200 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                {usersList.some((u) => !revealedPasswords[u.user_id]) ? (
                  <>
                    <Eye className="w-4 h-4 text-[#3E92CC]" />
                    <span>Lihat Semua Sandi</span>
                  </>
                ) : (
                  <>
                    <EyeOff className="w-4 h-4 text-slate-400" />
                    <span>Sembunyikan Semua</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  setUserForm({
                    nama_lengkap: '',
                    email: '',
                    password: '',
                    role: 'Koordinator Angkatan',
                    unit_sekolah: 'ALL',
                    angkatan_pic: '1',
                    status_akun: 'Aktif',
                  });
                  setShowUserFormPass(true);
                  setUserModalOpen(true);
                }}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-[#0A2463] hover:bg-[#071947] dark:bg-[#3E92CC] dark:hover:bg-sky-400 text-white dark:text-slate-950 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <UserPlus className="w-4 h-4" />
                <span>Tambah Koordinator / Admin</span>
              </button>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-800/80 text-xs font-semibold text-slate-600 dark:text-slate-300">
                    {(
                      [
                        { key: 'nama_lengkap', label: 'Nama & Username/Email' },
                        { key: 'password', label: 'Kata Sandi' },
                        { key: 'role', label: 'Peran' },
                        { key: 'angkatan_pic', label: 'Cakupan Angkatan' },
                        { key: 'status_akun', label: 'Status' },
                      ] as { key: UserSortKey; label: string }[]
                    ).map((col) => {
                      const isActive = usersSort.key === col.key;
                      return (
                        <th key={col.key} className="py-3 px-4">
                          <button
                            type="button"
                            onClick={() => handleToggleUsersSort(col.key)}
                            className="inline-flex items-center gap-1.5 hover:text-[#0A2463] dark:hover:text-white cursor-pointer select-none group"
                            title={`Urutkan berdasarkan ${col.label}`}
                          >
                            <span>{col.label}</span>
                            {isActive ? (
                              usersSort.dir === 'asc' ? (
                                <ArrowUp className="w-3.5 h-3.5 text-[#3E92CC]" />
                              ) : (
                                <ArrowDown className="w-3.5 h-3.5 text-[#3E92CC]" />
                              )
                            ) : (
                              <ArrowUpDown className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#3E92CC]" />
                            )}
                          </button>
                        </th>
                      );
                    })}
                    <th className="py-3 px-4 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                  {paginatedUsers.map((u, uIdx) => {
                    const isRevealed = Boolean(revealedPasswords[u.user_id]);
                    const passValue = u.password || '';
                    return (
                      <tr key={`${u.user_id}-${u.email}-${uIdx}`} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                        <td className="py-3 px-4">
                          <p className="font-semibold text-[#0A2463] dark:text-sky-100">
                            {u.nama_lengkap}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">{u.email}</p>
                        </td>
                        <td className="py-3 px-4 text-xs">
                          <div className="inline-flex items-center gap-1.5 bg-[#F8FAFC] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1">
                            {passValue ? (
                              <>
                                <span className="font-mono text-slate-800 dark:text-slate-100 min-w-[96px]">
                                  {isRevealed ? passValue : '••••••••'}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setRevealedPasswords((prev) => ({
                                      ...prev,
                                      [u.user_id]: !prev[u.user_id],
                                    }))
                                  }
                                  aria-label={isRevealed ? 'Sembunyikan sandi' : 'Lihat sandi'}
                                  title={isRevealed ? 'Sembunyikan sandi' : 'Lihat sandi'}
                                  className="p-1 text-slate-500 dark:text-slate-400 hover:text-[#0A2463] dark:hover:text-white cursor-pointer"
                                >
                                  {isRevealed ? (
                                    <EyeOff className="w-3.5 h-3.5" />
                                  ) : (
                                    <Eye className="w-3.5 h-3.5" />
                                  )}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleCopyText(`pass_${u.user_id}`, passValue)}
                                  aria-label="Salin kata sandi"
                                  title="Salin kata sandi"
                                  className="p-1 text-slate-500 dark:text-slate-400 hover:text-[#0A2463] dark:hover:text-white cursor-pointer"
                                >
                                  {copiedKey === `pass_${u.user_id}` ? (
                                    <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                                  ) : (
                                    <Copy className="w-3.5 h-3.5" />
                                  )}
                                </button>
                              </>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  setResetPassTarget(u);
                                  setNewPasswordInput('');
                                  setShowResetPass(true);
                                }}
                                className="inline-flex items-center gap-1.5 text-amber-800 dark:text-amber-300 font-semibold hover:underline cursor-pointer py-0.5"
                                title="Sandi akun lama hanya tersimpan sebagai hash. Klik untuk menetapkan sandi baru."
                              >
                                <KeyRound className="w-3 h-3" />
                                <span>Atur Sandi</span>
                              </button>
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-xs font-medium text-slate-700 dark:text-slate-300">
                          {u.role}
                        </td>
                        <td className="py-3 px-4 text-xs text-slate-700 dark:text-slate-300 tabular-nums">
                          <p>
                            {u.angkatan_pic === 'ALL'
                              ? 'Semua Angkatan'
                              : `Angkatan ${u.angkatan_pic}`}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            {!u.unit_sekolah || u.unit_sekolah === 'ALL'
                              ? 'Semua Unit Sekolah'
                              : u.unit_sekolah}
                          </p>
                        </td>
                        <td className="py-3 px-4 text-xs font-semibold">
                          <span
                            className={
                              u.status_akun === 'Aktif'
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : 'text-slate-400'
                            }
                          >
                            {u.status_akun}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setUserForm({
                                  user_id: u.user_id,
                                  nama_lengkap: u.nama_lengkap,
                                  email: u.email,
                                  password: u.password || '',
                                  role: u.role,
                                  unit_sekolah: u.unit_sekolah || 'ALL',
                                  angkatan_pic: u.angkatan_pic,
                                  status_akun: u.status_akun,
                                });
                                setShowUserFormPass(false);
                                setUserModalOpen(true);
                              }}
                              className="min-h-[36px] px-3 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setResetPassTarget(u);
                                setNewPasswordInput('');
                                setShowResetPass(true);
                              }}
                              className="min-h-[36px] px-3 py-1 rounded-lg border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/50 text-xs font-semibold text-amber-900 dark:text-amber-200 inline-flex items-center gap-1 cursor-pointer"
                            >
                              <KeyRound className="w-3.5 h-3.5" />
                              <span>Reset Sandi</span>
                            </button>
                            {u.user_id !== session.user.user_id &&
                              !(
                                u.role === 'Super Admin' &&
                                usersList.filter(
                                  (x) => x.role === 'Super Admin' && x.status_akun === 'Aktif'
                                ).length <= 1
                              ) && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDeleteUser(u);
                                  }}
                                  className="min-h-[36px] px-3 py-1 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50/50 dark:bg-red-950/30 hover:bg-red-100 text-xs font-semibold text-red-700 dark:text-red-300 inline-flex items-center gap-1 cursor-pointer"
                                  title="Hapus akun pengurus"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  <span>Hapus</span>
                                </button>
                              )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {sortedUsers.length > 0 && (
              <div className="px-4 py-3 border-t border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-800/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <p className="text-slate-600 dark:text-slate-300 tabular-nums">
                  Menampilkan{' '}
                  <strong className="text-[#0A2463] dark:text-sky-100">
                    {(safeUsersPage - 1) * TABLE_PAGE_SIZE + 1}–
                    {Math.min(safeUsersPage * TABLE_PAGE_SIZE, sortedUsers.length)}
                  </strong>{' '}
                  dari <strong className="text-[#0A2463] dark:text-sky-100">{sortedUsers.length}</strong> akun
                  (maks. {TABLE_PAGE_SIZE} per halaman)
                </p>
                <div className="flex flex-wrap items-center gap-1.5 tabular-nums">
                  <button
                    type="button"
                    disabled={safeUsersPage <= 1}
                    onClick={() => setUsersPage((p) => Math.max(1, p - 1))}
                    className="min-h-[32px] px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 inline-flex items-center gap-1 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    <span>Sebelumnya</span>
                  </button>
                  {Array.from({ length: totalUsersPages }, (_, i) => i + 1).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setUsersPage(p)}
                      className={`min-h-[32px] min-w-[32px] px-2 rounded-lg text-xs font-semibold cursor-pointer ${
                        safeUsersPage === p
                          ? 'bg-[#0A2463] dark:bg-[#3E92CC] text-white dark:text-slate-950'
                          : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                  <button
                    type="button"
                    disabled={safeUsersPage >= totalUsersPages}
                    onClick={() => setUsersPage((p) => Math.min(totalUsersPages, p + 1))}
                    className="min-h-[32px] px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 inline-flex items-center gap-1 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <span>Berikutnya</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: BLUEPRINT GOOGLE SHEETS & CODE.GS */}
      {activeTab === 'blueprint' && (
        <div className="space-y-6">
          {/* Connector Form — EKSKLUSIF HANYA DI PANEL ADMIN */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <Database className="w-5 h-5 text-[#3E92CC] shrink-0 mt-0.5" />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-display text-lg font-bold text-[#0A2463] dark:text-sky-100">
                      Database
                    </h2>
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                      Eksklusif Khusus Pengurus / Admin
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
                    Masukkan <strong>Link Google Spreadsheet</strong> &amp; <strong>Link Web App Apps Script (/exec)</strong> untuk menyinkronkan seluruh data &amp; pengaturan terkecil melalui <code>Code.gs v2.17.0</code>.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 shrink-0 w-full sm:w-auto">
                <button
                  type="button"
                  disabled={seedingSample}
                  onClick={handleSeedSampleAlumniPerSchool}
                  className="min-h-[42px] px-4 py-2 rounded-xl border border-[#3E92CC] bg-sky-50 dark:bg-sky-950/50 hover:bg-sky-100 dark:hover:bg-sky-900/60 text-[#0A2463] dark:text-sky-100 text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors disabled:opacity-60 whitespace-nowrap"
                  title="Isi otomatis 2 contoh data alumni untuk masing-masing unit sekolah Tarakanita (total 26 data)"
                >
                  {seedingSample ? (
                    <Loader2 className="w-4 h-4 animate-spin text-[#3E92CC]" />
                  ) : (
                    <UserPlus className="w-4 h-4 text-[#3E92CC]" />
                  )}
                  <span>
                    {seedingSample
                      ? 'Mengisi Contoh Data...'
                      : 'Isi Contoh Data Alumni (2/Sekolah)'}
                  </span>
                </button>

                {openDatabaseUrl && (
                  <a
                    href={openDatabaseUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[42px] px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>Buka Database</span>
                  </a>
                )}

                <button
                  type="button"
                  onClick={onOpenGoogleSheets}
                  className="min-h-[42px] px-4 py-2 rounded-xl bg-[#F4B400] hover:bg-[#DDA300] text-[#0A2463] text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors whitespace-nowrap"
                >
                  <FileSpreadsheet className="w-4 h-4" />
                  <span>Buka Wizard Koneksi &amp; Template</span>
                </button>
              </div>
            </div>

            <form onSubmit={handleSaveGasConnection} className="space-y-3">
              {/* Input Link / ID Google Spreadsheet (Otomatis masuk ke Code.gs) */}
              <div className="p-4 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/25 border border-emerald-200 dark:border-emerald-800/70 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="tab-spreadsheet-url"
                    className="text-xs font-bold text-[#0A2463] dark:text-sky-100 flex items-center gap-1.5"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                    <span>Link / ID Google Spreadsheet (Otomatis Disematkan ke Code.gs):</span>
                  </label>
                  {openDatabaseUrl && (
                    <a
                      href={openDatabaseUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-semibold text-emerald-700 dark:text-emerald-300 hover:underline inline-flex items-center gap-1"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Buka Database Google Sheets</span>
                    </a>
                  )}
                </div>
                <input
                  id="tab-spreadsheet-url"
                  type="text"
                  value={spreadsheetUrlInput}
                  onChange={(e) => setSpreadsheetUrlInput(e.target.value)}
                  placeholder="https://docs.google.com/spreadsheets/d/1AbCdEfGh.../edit  atau  ID Spreadsheet"
                  className="w-full min-h-[42px] px-3.5 text-sm bg-white dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-emerald-500 font-mono"
                />
                <p className="text-[11px] text-slate-600 dark:text-slate-400">
                  Link/ID ini otomatis tertulis ke <code className="font-mono font-semibold">const SPREADSHEET_LINK = &apos;...&apos;</code> pada skrip <code className="font-mono">Code.gs</code> di bawah dan ditautkan ke Apps Script saat disimpan.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-sky-50/60 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800/70 space-y-2.5">
                <label className="text-xs font-bold text-[#0A2463] dark:text-sky-100 flex items-center gap-1.5">
                  <Link2 className="w-3.5 h-3.5 text-[#3E92CC]" />
                  <span>Link Web App Google Apps Script (Mendukung URL /exec atau Shortlink s.id / bit.ly):</span>
                </label>
                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="text"
                    value={gasUrlInput}
                    onChange={(e) => setGasUrlInput(e.target.value)}
                    placeholder="https://s.id/gs-tarki  atau  https://script.google.com/macros/s/.../exec"
                    className="flex-1 min-h-[44px] px-3.5 text-sm bg-white dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-[#3E92CC] font-mono"
                  />
                  <button
                    type="button"
                    disabled={testingGas}
                    onClick={handleTestGasInTab}
                    className="min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-[#3E92CC] text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>{testingGas ? 'Menguji...' : 'Uji Koneksi'}</span>
                  </button>
                  <button
                    type="submit"
                    className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0A2463] dark:bg-[#3E92CC] text-white dark:text-slate-950 text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Simpan Link GS
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      resetDemoDatabase();
                      setNotice('Data simulasi lokal dikembalikan ke kondisi awal.');
                      loadDashboard();
                      onDataMutated();
                    }}
                    className="min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Reset Simulasi
                  </button>
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-400">
                  Saat koneksi berhasil dan tombol <strong>Simpan Link GS</strong> ditekan, aplikasi otomatis <strong>menarik data terbaru</strong> dari database lalu <strong>keluar dari akun</strong> agar Anda login ulang menggunakan akun database. Gunakan tombol <strong>Tarik Data Dari Database</strong> di atas jika ingin menarik pembaruan data tanpa keluar.
                </p>
              </div>
            </form>

            {gasCheckInfo && (
              <div
                className={`p-3.5 rounded-xl border text-xs font-medium space-y-1 ${
                  gasCheckInfo.ok
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
                    : 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200'
                }`}
              >
                <p>{gasCheckInfo.message}</p>
                {gasCheckInfo.spreadsheetName && (
                  <p className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                    Spreadsheet tertaut di GS: {gasCheckInfo.spreadsheetName}
                  </p>
                )}
                {gasCheckInfo.resolvedUrl && (
                  <p className="text-[11px] font-mono break-all">
                    Shortlink terurai ke: {gasCheckInfo.resolvedUrl}
                  </p>
                )}
              </div>
            )}
          </section>

          {/* 5 Google Sheets Tabs Blueprint */}
          <section className="space-y-4">
            <h2 className="font-display text-lg font-bold text-[#0A2463] dark:text-sky-100">
              Struktur 5 Tab Google Sheets (Data_Alumni, Users, Info_Reuni, Kategori_Agenda, Pengaturan)
            </h2>

            {SHEETS_BLUEPRINT.map((sheet) => {
              const headerRowText = sheet.columns.map((c) => c.name).join('\t');
              const activeSort = blueprintSort[sheet.tabName] || {
                key: 'col' as BlueprintSortKey,
                dir: 'asc' as const,
              };
              const sortedCols = [...sheet.columns].sort((a, b) => {
                const dir = activeSort.dir === 'asc' ? 1 : -1;
                if (activeSort.key === 'col') {
                  if (a.col.length !== b.col.length) return (a.col.length - b.col.length) * dir;
                  return a.col.localeCompare(b.col) * dir;
                }
                return String(a[activeSort.key]).localeCompare(String(b[activeSort.key]), 'id') * dir;
              });
              const totalBpPages = Math.max(1, Math.ceil(sortedCols.length / TABLE_PAGE_SIZE));
              const currentBpPage = Math.min(blueprintPage[sheet.tabName] || 1, totalBpPages);
              const pagedCols = sortedCols.slice(
                (currentBpPage - 1) * TABLE_PAGE_SIZE,
                currentBpPage * TABLE_PAGE_SIZE
              );

              return (
                <div
                  key={sheet.tabName}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden"
                >
                  <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h3 className="font-display text-base font-bold text-[#0A2463] dark:text-sky-100">
                        Tab: <span className="font-mono">{sheet.tabName}</span>
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                        {sheet.description}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopyText(sheet.tabName, headerRowText)}
                      className="min-h-[38px] px-3.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-[#3E92CC] text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                    >
                      {copiedKey === sheet.tabName ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                          <span>Header Disalin</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Salin Header Kolom</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead className="bg-[#F8FAFC] dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300">
                        <tr>
                          {(
                            [
                              { key: 'col', label: 'Kolom' },
                              { key: 'name', label: 'Nama Header' },
                              { key: 'type', label: 'Tipe' },
                              { key: 'example', label: 'Contoh' },
                              { key: 'note', label: 'Keterangan' },
                            ] as { key: BlueprintSortKey; label: string }[]
                          ).map((col) => {
                            const isSorted = activeSort.key === col.key;
                            return (
                              <th key={col.key} className="py-2.5 px-4">
                                <button
                                  type="button"
                                  onClick={() => handleToggleBlueprintSort(sheet.tabName, col.key)}
                                  className="inline-flex items-center gap-1 hover:text-[#0A2463] dark:hover:text-white cursor-pointer select-none"
                                >
                                  <span>{col.label}</span>
                                  {isSorted ? (
                                    activeSort.dir === 'asc' ? (
                                      <ArrowUp className="w-3 h-3 text-[#3E92CC]" />
                                    ) : (
                                      <ArrowDown className="w-3 h-3 text-[#3E92CC]" />
                                    )
                                  ) : (
                                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                                  )}
                                </button>
                              </th>
                            );
                          })}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {pagedCols.map((c) => (
                          <tr key={c.col} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                            <td className="py-2 px-4 font-mono text-slate-500 dark:text-slate-400">
                              {c.col}
                            </td>
                            <td className="py-2 px-4 font-mono font-semibold text-[#0A2463] dark:text-sky-200">
                              {c.name}
                            </td>
                            <td className="py-2 px-4 text-slate-600 dark:text-slate-300">{c.type}</td>
                            <td className="py-2 px-4 text-slate-700 dark:text-slate-200">{c.example}</td>
                            <td className="py-2 px-4 text-slate-500 dark:text-slate-400">{c.note}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="px-4 py-2.5 border-t border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-800/50 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                    <span className="text-slate-600 dark:text-slate-300 tabular-nums">
                      Menampilkan {(currentBpPage - 1) * TABLE_PAGE_SIZE + 1}–
                      {Math.min(currentBpPage * TABLE_PAGE_SIZE, sortedCols.length)} dari{' '}
                      {sortedCols.length} kolom
                    </span>
                    <div className="flex items-center gap-1.5 tabular-nums">
                      <button
                        type="button"
                        disabled={currentBpPage <= 1}
                        onClick={() =>
                          setBlueprintPage((prev) => ({
                            ...prev,
                            [sheet.tabName]: Math.max(1, currentBpPage - 1),
                          }))
                        }
                        className="min-h-[30px] px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 inline-flex items-center gap-1 cursor-pointer disabled:opacity-40"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                        <span>Sebelumnya</span>
                      </button>
                      {Array.from({ length: totalBpPages }, (_, i) => i + 1).map((p) => (
                        <button
                          key={p}
                          type="button"
                          onClick={() =>
                            setBlueprintPage((prev) => ({ ...prev, [sheet.tabName]: p }))
                          }
                          className={`min-h-[30px] min-w-[30px] px-2 rounded-lg text-xs font-semibold cursor-pointer ${
                            currentBpPage === p
                              ? 'bg-[#0A2463] dark:bg-[#3E92CC] text-white dark:text-slate-950'
                              : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                          }`}
                        >
                          {p}
                        </button>
                      ))}
                      <button
                        type="button"
                        disabled={currentBpPage >= totalBpPages}
                        onClick={() =>
                          setBlueprintPage((prev) => ({
                            ...prev,
                            [sheet.tabName]: Math.min(totalBpPages, currentBpPage + 1),
                          }))
                        }
                        className="min-h-[30px] px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 inline-flex items-center gap-1 cursor-pointer disabled:opacity-40"
                      >
                        <span>Berikutnya</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </section>

          {/* Code.gs Complete Source */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-base font-bold text-[#0A2463] dark:text-sky-100">
                  Google Apps Script (<span className="font-mono">Code.gs</span>) Lengkap
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  Skrip <span className="font-mono font-semibold">v2.17.0</span> di bawah sudah <strong>lengkap &amp; siap pakai</strong> untuk 5 tab Google Sheets (<code>Data_Alumni</code> 32 kolom, <code>Users</code> 10 kolom, <code>Info_Reuni</code> 12 kolom, <code>Kategori_Agenda</code> 5 kolom, <code>Pengaturan</code> 14 kunci), sinkronisasi penuh dua arah <strong>Kirim &amp; Tarik Data</strong> hingga seluruh detail terkecil: logo, nama &amp; tagline aplikasi, gambar banner, preferensi kolom PDF, tema, mode direktori, notifikasi, auto-sync, URL tautan database, unit sekolah PIC, dan gambar agenda.
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleCopyText('code_gs', completeCodeGs)}
                className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-[#0A2463] dark:bg-[#3E92CC] text-white dark:text-slate-950 text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                {copiedKey === 'code_gs' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#F4B400] dark:text-[#0A2463]" />
                    <span>Code.gs Tersalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Salin Code.gs Lengkap</span>
                  </>
                )}
              </button>
            </div>

            <pre className="p-5 bg-slate-950 text-slate-100 text-xs font-mono overflow-x-auto max-h-80 leading-relaxed">
              {completeCodeGs}
            </pre>
          </section>
        </div>
      )}

      {/* TAB 5: PENGATURAN TAMPILAN (LOGO, NAMA, DAN GAMBAR BANNER) */}
      {activeTab === 'pengaturan' && (
        <div className="space-y-6">
          {brandingNotice && (
            <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs sm:text-sm font-medium px-4 py-3 rounded-xl flex items-center justify-between gap-3">
              <span>{brandingNotice}</span>
              <button
                type="button"
                onClick={() => setBrandingNotice('')}
                className="text-xs underline cursor-pointer"
              >
                Tutup
              </button>
            </div>
          )}

          {/* Intro Card */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <SlidersHorizontal className="w-5 h-5 text-[#3E92CC] shrink-0 mt-0.5" />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-display text-lg font-bold text-[#0A2463] dark:text-sky-100">
                      Pengaturan Logo, Nama Aplikasi &amp; Gambar Banner Dashboard
                    </h2>
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-sky-50 dark:bg-sky-950/60 text-sky-800 dark:text-sky-300 border border-sky-200 dark:border-sky-800">
                      Kustomisasi Identitas Visual
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                    Atur logo resmi, nama aplikasi, serta gambar banner dashboard sesuai kebutuhan sekolah atau unit Anda. Perubahan akan langsung tercermin di Navbar, Beranda, Dashboard, Dokumen Ekspor Laporan, dan tersinkronisasi ke tab <strong>Pengaturan</strong> pada Google Spreadsheet.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleResetBranding}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:text-red-600 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                  title="Kembalikan semua ke default awal Tarakanita"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset ke Default</span>
                </button>
                <button
                  type="button"
                  disabled={brandingSaving}
                  onClick={handleSaveBranding}
                  className="min-h-[38px] px-4 py-1.5 rounded-xl bg-[#0A2463] hover:bg-[#071947] dark:bg-[#3E92CC] dark:hover:bg-sky-400 text-white dark:text-slate-950 text-xs font-bold inline-flex items-center gap-2 cursor-pointer transition-colors disabled:opacity-50"
                >
                  <Check className="w-4 h-4 text-[#F4B400] dark:text-[#0A2463]" />
                  <span>{brandingSaving ? 'Menyimpan...' : 'Simpan Pengaturan Tampilan'}</span>
                </button>
              </div>
            </div>
          </section>

          {/* Live Preview Card */}
          <section className="bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold text-[#0A2463] dark:text-sky-200 uppercase tracking-wider">
                <Palette className="w-4 h-4 text-[#F4B400]" />
                <span>Pratinjau Langsung Tampilan Aplikasi (Live Preview)</span>
              </div>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                Otomatis memperbarui sesuai isian di bawah
              </span>
            </div>

            {/* Mock Navbar Preview */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3 sm:p-4 shadow-sm flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-slate-50 dark:bg-slate-800 flex items-center justify-center overflow-hidden border border-slate-200 dark:border-slate-700 shrink-0">
                  {inputLogoUrl ? (
                    <img
                      src={inputLogoUrl}
                      alt={inputAppName}
                      className="w-full h-full object-contain p-0.5"
                      onError={() => {
                        // fallback
                      }}
                    />
                  ) : (
                    <TarkiLogo size={28} />
                  )}
                </div>
                <div>
                  <div className="font-display text-sm sm:text-base font-bold text-[#0A2463] dark:text-white">
                    {inputAppName.trim() || DEFAULT_APP_NAME}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1">
                    {inputAppTagline.trim() || DEFAULT_APP_TAGLINE}
                  </div>
                </div>
              </div>
              <div className="hidden sm:flex items-center gap-2">
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                  Pratinjau Navbar
                </span>
              </div>
            </div>

            {/* Mock Dashboard Banner Preview */}
            <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-sm min-h-[140px] sm:min-h-[170px] flex items-end">
              <img
                src={inputBannerUrl || DEFAULT_BANNER_URL}
                alt="Pratinjau Banner"
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = DEFAULT_BANNER_URL;
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-900/40 to-transparent" />
              <div className="relative z-10 p-4 sm:p-5 flex items-center gap-3 text-white w-full">
                <div className="w-12 h-12 rounded-xl bg-white/95 dark:bg-slate-900/95 p-1.5 shadow flex items-center justify-center shrink-0 border border-white/20">
                  {inputLogoUrl ? (
                    <img
                      src={inputLogoUrl}
                      alt="Logo"
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <TarkiLogo size={36} />
                  )}
                </div>
                <div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-[#F4B400] text-[#0A2463]">
                    Pratinjau Banner Dashboard
                  </span>
                  <div className="font-display text-lg sm:text-xl font-bold text-white mt-0.5">
                    {inputAppName.trim() || DEFAULT_APP_NAME}
                  </div>
                  <div className="text-xs text-slate-200/90 line-clamp-1">
                    {inputAppTagline.trim() || DEFAULT_APP_TAGLINE}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Form Grid: 1. Logo & 2. Nama */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Bagian 1: Pengaturan Logo */}
            <section className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-sky-50 dark:bg-sky-950/50 flex items-center justify-center text-[#3E92CC] font-bold text-xs">
                    1
                  </div>
                  <div>
                    <h3 className="font-display text-base font-bold text-[#0A2463] dark:text-sky-100">
                      Logo Aplikasi
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Tampil pada Navbar, Header Login, Halaman Tentang, dan PDF Laporan
                    </p>
                  </div>
                </div>

                {inputLogoUrl && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-sky-50 dark:bg-sky-950 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-800">
                    Kustom
                  </span>
                )}
              </div>

              {/* Logo Previews in Light & Dark Boxes */}
              <div className="flex flex-wrap items-center gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                <div className="text-center">
                  <div className="w-16 h-16 rounded-xl bg-white border border-slate-200 flex items-center justify-center p-2 shadow-xs">
                    {inputLogoUrl ? (
                      <img
                        src={inputLogoUrl}
                        alt="Logo Terang"
                        className="max-h-full max-w-full object-contain"
                      />
                    ) : (
                      <TarkiLogo size={42} />
                    )}
                  </div>
                  <span className="text-[10px] text-slate-500 mt-1 block">Mode Terang</span>
                </div>

                <div className="text-center">
                  <div className="w-16 h-16 rounded-xl bg-slate-900 border border-slate-700 flex items-center justify-center p-2 shadow-xs">
                    {inputLogoUrl ? (
                      <img
                        src={inputLogoUrl}
                        alt="Logo Gelap"
                        className="max-h-full max-w-full object-contain"
                      />
                    ) : (
                      <TarkiLogo size={42} />
                    )}
                  </div>
                  <span className="text-[10px] text-slate-400 mt-1 block">Mode Gelap</span>
                </div>

                <div className="flex-1 min-w-[160px] text-xs text-slate-600 dark:text-slate-300 space-y-1">
                  <p className="font-semibold text-slate-900 dark:text-slate-100">
                    {inputLogoUrl ? 'Logo Kustom Aktif' : 'Logo Tarakanita Resmi (Default)'}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {inputLogoUrl
                      ? 'Logo kustom ini menggantikan lambang resmi pada seluruh komponen aplikasi.'
                      : 'Menggunakan simbol resmi perahu, bintang, salib & buku Yayasan Tarakanita.'}
                  </p>
                </div>
              </div>

              {/* Logo URL Input */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                  URL Gambar Logo (Link Eksternal atau Data URL)
                </label>
                <input
                  type="text"
                  value={inputLogoUrl}
                  onChange={(e) => setInputLogoUrl(e.target.value)}
                  placeholder="https://... atau biarkan kosong untuk logo bawaan"
                  className="w-full min-h-[42px] px-3.5 bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm font-mono focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3E92CC]"
                />
              </div>

              {/* Upload & Reset Buttons */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => logoFileInputRef.current?.click()}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 hover:border-[#3E92CC] text-xs font-semibold text-[#0A2463] dark:text-sky-200 inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Upload className="w-3.5 h-3.5 text-[#3E92CC]" />
                  <span>Unggah File Logo</span>
                </button>

                {inputLogoUrl && (
                  <button
                    type="button"
                    onClick={() => {
                      setInputLogoUrl('');
                      setBrandingNotice('Logo dikembalikan ke Logo Tarakanita Resmi bawaan. Klik Simpan untuk menerapkan.');
                    }}
                    className="min-h-[38px] px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-600 dark:text-slate-300 inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Pakai Logo Tarakanita Resmi</span>
                  </button>
                )}
              </div>

              <div className="text-[11px] text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/40 p-3 rounded-xl border border-slate-100 dark:border-slate-800/80">
                <strong>Tips Logo:</strong> Format PNG transparan atau SVG berasio 1:1 (persegi) memberikan hasil paling jernih pada mode terang dan gelap.
              </div>
            </section>

            {/* Bagian 2: Pengaturan Nama & Tagline */}
            <section className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-sky-50 dark:bg-sky-950/50 flex items-center justify-center text-[#3E92CC] font-bold text-xs">
                  2
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-[#0A2463] dark:text-sky-100">
                    Nama &amp; Tagline Aplikasi
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Teks judul resmi yang muncul pada tab peramban, navbar, dan header
                  </p>
                </div>
              </div>

              {/* App Name Input */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                    Nama Aplikasi (Judul Utama)
                  </label>
                  <span className="text-[10px] text-slate-400">
                    Default: {DEFAULT_APP_NAME}
                  </span>
                </div>
                <input
                  type="text"
                  value={inputAppName}
                  onChange={(e) => setInputAppName(e.target.value)}
                  placeholder="mis. JEJAK TARKI"
                  className="w-full min-h-[42px] px-3.5 bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-semibold text-[#0A2463] dark:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3E92CC]"
                />
              </div>

              {/* Tagline Input */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                    Tagline / Subjudul Aplikasi
                  </label>
                  <span className="text-[10px] text-slate-400">
                    Tampil di bawah nama pada Dashboard &amp; Beranda
                  </span>
                </div>
                <textarea
                  rows={3}
                  value={inputAppTagline}
                  onChange={(e) => setInputAppTagline(e.target.value)}
                  placeholder="mis. Sistem Pendataan, Tracer Study & Jejaring Alumni Sekolah Yayasan Tarakanita"
                  className="w-full p-3 bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3E92CC] leading-relaxed resize-none"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setInputAppName(DEFAULT_APP_NAME);
                    setInputAppTagline(DEFAULT_APP_TAGLINE);
                    setBrandingNotice('Nama dan tagline dikembalikan ke bawaan JEJAK TARKI. Klik Simpan untuk menerapkan.');
                  }}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-600 dark:text-slate-300 inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Kembalikan Nama &amp; Tagline Default</span>
                </button>
              </div>

              <div className="text-[11px] text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/40 p-3 rounded-xl border border-slate-100 dark:border-slate-800/80">
                <strong>Catatan Integrasi:</strong> Nilai ini juga otomatis mengisi kop judul resmi saat pengurus mengunduh laporan PDF data alumni atau buku panduan pengguna.
              </div>
            </section>
          </div>

          {/* Bagian 3: Pengaturan Gambar Banner Dashboard & Beranda */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-sky-50 dark:bg-sky-950/50 flex items-center justify-center text-[#3E92CC] font-bold text-xs">
                  3
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-[#0A2463] dark:text-sky-100">
                    Gambar Banner Dashboard &amp; Hero Beranda
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Pilih preset foto kampus/kegiatan Tarakanita berkualitas tinggi, masukkan URL eksternal, atau unggah foto dari komputer
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => bannerFileInputRef.current?.click()}
                className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#0A2463] hover:bg-[#071947] dark:bg-[#3E92CC] dark:hover:bg-sky-400 text-white dark:text-slate-950 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors self-start shrink-0"
              >
                <Upload className="w-3.5 h-3.5 text-[#F4B400] dark:text-[#0A2463]" />
                <span>Unggah Banner Sendiri</span>
              </button>
            </div>

            {/* Presets Grid */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                Pilihan Preset Gambar Kegiatan Tarakanita Resmi:
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                {BANNER_PRESETS.map((preset) => {
                  const isSelected = inputBannerUrl === preset.url;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        setInputBannerUrl(preset.url);
                        setBrandingNotice(`Banner diubah ke "${preset.title}". Klik Simpan Pengaturan Tampilan untuk menerapkan.`);
                      }}
                      className={`relative text-left rounded-xl overflow-hidden border p-2 transition-all cursor-pointer group flex flex-col justify-between ${
                        isSelected
                          ? 'border-[#0A2463] dark:border-[#3E92CC] ring-2 ring-[#0A2463]/30 dark:ring-[#3E92CC]/50 bg-sky-50/50 dark:bg-sky-950/40 shadow-sm'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/60 hover:border-[#3E92CC]'
                      }`}
                    >
                      <div className="relative h-28 w-full rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-700 mb-2">
                        <img
                          src={preset.url}
                          alt={preset.title}
                          className="w-full h-full object-cover transition-transform group-hover:scale-105 duration-300"
                        />
                        {isSelected && (
                          <div className="absolute top-2 right-2 bg-[#0A2463] text-white p-1 rounded-full shadow-md">
                            <Check className="w-3 h-3 text-[#F4B400]" />
                          </div>
                        )}
                      </div>
                      <div className="space-y-0.5">
                        <p className="text-xs font-bold text-slate-900 dark:text-slate-100 leading-tight">
                          {preset.title}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2">
                          {preset.desc}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Custom Banner URL input */}
            <div className="space-y-1.5 pt-2">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                Atau Masukkan URL Gambar Banner Kustom
              </label>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <input
                  type="text"
                  value={inputBannerUrl}
                  onChange={(e) => setInputBannerUrl(e.target.value)}
                  placeholder="https://... atau /src/assets/images/..."
                  className="flex-1 min-h-[42px] px-3.5 bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm font-mono focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3E92CC]"
                />
                <button
                  type="button"
                  onClick={() => {
                    setInputBannerUrl(DEFAULT_BANNER_URL);
                    setBrandingNotice('Banner direset ke Kampus Tarakanita Citra Raya (Default). Klik Simpan untuk menerapkan.');
                  }}
                  className="min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-600 dark:text-slate-300 inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset ke Kampus Default</span>
                </button>
              </div>
            </div>
          </section>

          {/* Sticky Bottom Actions Bar */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              <p className="font-semibold text-slate-800 dark:text-slate-200">
                Siap Menerapkan Pengaturan Tampilan?
              </p>
              <p className="text-[11px] mt-0.5">
                Klik <strong>Simpan Pengaturan Tampilan</strong> untuk menyimpan ke browser Anda &amp; Google Spreadsheet. Anda juga bisa mengklik <strong>Kirim Data Ke Database</strong> untuk sinkronisasi penuh.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={handleResetBranding}
                className="min-h-[40px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-red-400 hover:text-red-600 text-xs font-semibold text-slate-600 dark:text-slate-300 inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Reset Semua ke Bawaan</span>
              </button>

              <button
                type="button"
                disabled={syncingPush || !gasConnected}
                onClick={() => handleSyncPush(false)}
                className="min-h-[40px] px-4 py-2 rounded-xl border border-[#3E92CC] text-[#0A2463] dark:text-sky-200 hover:bg-sky-50 dark:hover:bg-sky-950/40 text-xs font-semibold inline-flex items-center gap-2 cursor-pointer disabled:opacity-50 transition-colors"
                title="Kirim pengaturan dan data ke Database Google Sheets"
              >
                <CloudUpload className="w-4 h-4 text-[#3E92CC]" />
                <span>{syncingPush ? 'Mengirim...' : 'Kirim Pengaturan Ke Database'}</span>
              </button>

              <button
                type="button"
                disabled={brandingSaving}
                onClick={handleSaveBranding}
                className="min-h-[40px] px-5 py-2 rounded-xl bg-[#0A2463] hover:bg-[#071947] dark:bg-[#3E92CC] dark:hover:bg-sky-400 text-white dark:text-slate-950 text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer transition-colors shadow-sm disabled:opacity-50"
              >
                <Check className="w-4 h-4 text-[#F4B400] dark:text-[#0A2463]" />
                <span>{brandingSaving ? 'Menyimpan Pengaturan...' : 'Simpan Pengaturan Tampilan'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: EDIT ALUMNI */}
      {editingAlumni && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveAlumniEdit}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-lg p-6 space-y-4 max-h-[90vh] overflow-y-auto shadow-2xl"
          >
            <h3 className="font-display text-lg font-bold text-[#0A2463] dark:text-sky-100">
              Edit Data Alumni · {editingAlumni.nama_lengkap}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Unit Sekolah Tarakanita
                </label>
                <select
                  value={editingAlumni.unit_sekolah || 'SMA Tarakanita Citra Raya'}
                  onChange={(e) =>
                    setEditingAlumni({ ...editingAlumni, unit_sekolah: e.target.value })
                  }
                  className="w-full min-h-[42px] px-3 bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl"
                >
                  {TARAKANITA_SCHOOL_UNITS.map((unit) => (
                    <option key={unit} value={unit}>
                      {unit}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Nama Lengkap
                </label>
                <input
                  required
                  type="text"
                  value={editingAlumni.nama_lengkap}
                  onChange={(e) =>
                    setEditingAlumni({ ...editingAlumni, nama_lengkap: e.target.value })
                  }
                  className="w-full min-h-[42px] px-3 bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Nomor WhatsApp / Telepon (bisa awalan 0)
                </label>
                <input
                  type="tel"
                  value={editingAlumni.no_whatsapp}
                  onChange={(e) =>
                    setEditingAlumni({
                      ...editingAlumni,
                      no_whatsapp: e.target.value.replace(/[^0-9+\-\s]/g, ''),
                    })
                  }
                  placeholder="0812xxxxxxxx"
                  className="w-full min-h-[42px] px-3 bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Kota Domisili
                </label>
                <input
                  type="text"
                  value={editingAlumni.kota_domisili}
                  onChange={(e) =>
                    setEditingAlumni({ ...editingAlumni, kota_domisili: e.target.value })
                  }
                  className="w-full min-h-[42px] px-3 bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Status Verifikasi
                </label>
                <select
                  value={editingAlumni.status_verifikasi}
                  onChange={(e) =>
                    setEditingAlumni({
                      ...editingAlumni,
                      status_verifikasi: e.target.value as AlumniRecord['status_verifikasi'],
                    })
                  }
                  className="w-full min-h-[42px] px-3 bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl"
                >
                  <option value="Terverifikasi">Terverifikasi</option>
                  <option value="Menunggu Verifikasi">Menunggu Verifikasi</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Perguruan Tinggi
                </label>
                <input
                  type="text"
                  value={editingAlumni.nama_kampus}
                  onChange={(e) =>
                    setEditingAlumni({ ...editingAlumni, nama_kampus: e.target.value })
                  }
                  className="w-full min-h-[42px] px-3 bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Perusahaan / Instansi
                </label>
                <input
                  type="text"
                  value={editingAlumni.nama_perusahaan}
                  onChange={(e) =>
                    setEditingAlumni({ ...editingAlumni, nama_perusahaan: e.target.value })
                  }
                  className="w-full min-h-[42px] px-3 bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingAlumni(null)}
                className="min-h-[40px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="min-h-[40px] px-5 rounded-xl bg-[#0A2463] dark:bg-[#3E92CC] text-white dark:text-slate-950 text-xs font-semibold cursor-pointer"
              >
                Simpan Perubahan
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: TAMBAH / EDIT AGENDA */}
      {agendaModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveAgenda}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-lg p-6 space-y-4 max-h-[90vh] overflow-y-auto shadow-2xl"
          >
            <h3 className="font-display text-lg font-bold text-[#0A2463] dark:text-sky-100">
              {agendaForm.info_id ? 'Edit Pengumuman Reuni' : 'Buat Pengumuman Reuni'}
            </h3>
            <div className="space-y-3 text-sm">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Judul Pengumuman *
                </label>
                <input
                  required
                  type="text"
                  value={agendaForm.judul}
                  onChange={(e) => setAgendaForm({ ...agendaForm, judul: e.target.value })}
                  className="w-full min-h-[42px] px-3 bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Kategori Agenda
                  </label>
                  <select
                    value={agendaForm.kategori}
                    onChange={(e) =>
                      setAgendaForm({
                        ...agendaForm,
                        kategori: e.target.value as KategoriInfoReuni,
                      })
                    }
                    className="w-full min-h-[42px] px-3 bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl"
                  >
                    {agendaCategories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                  <div className="mt-2 flex items-center gap-1.5">
                    <input
                      type="text"
                      value={modalNewCategoryInput}
                      onChange={(e) => setModalNewCategoryInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddAgendaCategory(modalNewCategoryInput, true);
                        }
                      }}
                      placeholder="+ Tambah kategori baru..."
                      className="flex-1 min-h-[34px] px-2.5 text-xs bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-[#3E92CC]"
                    />
                    <button
                      type="button"
                      disabled={!modalNewCategoryInput.trim()}
                      onClick={() => handleAddAgendaCategory(modalNewCategoryInput, true)}
                      className="min-h-[34px] px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-[#3E92CC] text-xs font-semibold text-[#0A2463] dark:text-sky-200 cursor-pointer disabled:opacity-40"
                    >
                      Tambah
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Sasaran Angkatan
                  </label>
                  {isSuperAdmin ? (
                    <select
                      value={agendaForm.target_angkatan}
                      onChange={(e) =>
                        setAgendaForm({ ...agendaForm, target_angkatan: e.target.value })
                      }
                      className="w-full min-h-[42px] px-3 bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl"
                    >
                      <option value="Semua Angkatan">Semua Angkatan</option>
                      {ANGKATAN_LIST.map((x) => (
                        <option key={x.angkatan} value={`Angkatan ${x.angkatan}`}>
                          Angkatan {x.angkatan}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      readOnly
                      value={`Angkatan ${session.user.angkatan_pic}`}
                      className="w-full min-h-[42px] px-3 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-600 dark:text-slate-300"
                    />
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Tanggal Acara *
                  </label>
                  <input
                    required
                    type="date"
                    value={agendaForm.tanggal_acara}
                    onChange={(e) =>
                      setAgendaForm({ ...agendaForm, tanggal_acara: e.target.value })
                    }
                    className="w-full min-h-[42px] px-3 bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Kontak Panitia (WA)
                  </label>
                  <input
                    type="text"
                    value={agendaForm.kontak_panitia}
                    onChange={(e) =>
                      setAgendaForm({ ...agendaForm, kontak_panitia: e.target.value })
                    }
                    placeholder="62812xxxx (Nama PIC)"
                    className="w-full min-h-[42px] px-3 bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Waktu &amp; Lokasi *
                </label>
                <input
                  required
                  type="text"
                  value={agendaForm.waktu_lokasi}
                  onChange={(e) => setAgendaForm({ ...agendaForm, waktu_lokasi: e.target.value })}
                  placeholder="18.00 WIB · Aula SMA Tarakanita Citra Raya"
                  className="w-full min-h-[42px] px-3 bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Unit Sekolah Penyelenggara (Opsional)
                </label>
                <select
                  value={agendaForm.unit_sekolah}
                  onChange={(e) => setAgendaForm({ ...agendaForm, unit_sekolah: e.target.value })}
                  className="w-full min-h-[42px] px-3 bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl"
                >
                  <option value="">Seluruh Unit Yayasan Tarakanita</option>
                  {TARAKANITA_SCHOOL_UNITS.map((unit) => (
                    <option key={unit} value={unit}>
                      {unit}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Ringkasan Acara *
                </label>
                <textarea
                  required
                  rows={3}
                  value={agendaForm.ringkasan}
                  onChange={(e) => setAgendaForm({ ...agendaForm, ringkasan: e.target.value })}
                  className="w-full p-3 bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  URL Poster / Gambar Agenda (Opsional)
                </label>
                <input
                  type="url"
                  value={agendaForm.gambar}
                  onChange={(e) => setAgendaForm({ ...agendaForm, gambar: e.target.value })}
                  placeholder="https://... (tautan poster atau foto acara)"
                  className="w-full min-h-[42px] px-3 bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setAgendaModalOpen(false)}
                className="min-h-[40px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="min-h-[40px] px-5 rounded-xl bg-[#0A2463] dark:bg-[#3E92CC] text-white dark:text-slate-950 text-xs font-semibold cursor-pointer"
              >
                Publikasikan
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: TAMBAH / EDIT USER (SUPER ADMIN) */}
      {userModalOpen && isSuperAdmin && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveUser}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl"
          >
            <h3 className="font-display text-lg font-bold text-[#0A2463] dark:text-sky-100 flex items-center gap-2">
              <Users className="w-5 h-5 text-[#3E92CC]" />
              <span>{userForm.user_id ? 'Edit Akun Pengurus' : 'Tambah Koordinator / Admin'}</span>
            </h3>
            <div className="space-y-3 text-sm">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Nama Lengkap *
                </label>
                <input
                  required
                  type="text"
                  value={userForm.nama_lengkap}
                  onChange={(e) => setUserForm({ ...userForm, nama_lengkap: e.target.value })}
                  className="w-full min-h-[42px] px-3 bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Username / Email *
                </label>
                <input
                  required
                  type="email"
                  value={userForm.email}
                  onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
                  className="w-full min-h-[42px] px-3 bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {userForm.user_id ? 'Kata Sandi (lihat atau ubah bila perlu)' : 'Kata Sandi Awal *'}
                </label>
                <div className="relative">
                  <input
                    required={!userForm.user_id}
                    type={showUserFormPass ? 'text' : 'password'}
                    minLength={userForm.password ? 6 : undefined}
                    value={userForm.password}
                    onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
                    placeholder={
                      userForm.user_id
                        ? 'Kosongkan jika tidak mengubah kata sandi'
                        : 'Minimal 6 karakter'
                    }
                    className="w-full min-h-[42px] pl-3 pr-10 bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowUserFormPass((prev) => !prev)}
                    aria-label={showUserFormPass ? 'Sembunyikan sandi' : 'Lihat sandi'}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-slate-500 dark:text-slate-400 hover:text-[#0A2463] dark:hover:text-white cursor-pointer"
                  >
                    {showUserFormPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Peran
                  </label>
                  <select
                    value={userForm.role}
                    onChange={(e) =>
                      setUserForm({ ...userForm, role: e.target.value as UserRole })
                    }
                    className="w-full min-h-[42px] px-3 bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl"
                  >
                    <option value="Koordinator Angkatan">Koordinator Angkatan</option>
                    <option value="Super Admin">Super Admin</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Angkatan PIC
                  </label>
                  {userForm.role === 'Super Admin' ? (
                    <input
                      readOnly
                      value="ALL"
                      className="w-full min-h-[42px] px-3 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-500 dark:text-slate-400"
                    />
                  ) : (
                    <select
                      value={userForm.angkatan_pic}
                      onChange={(e) =>
                        setUserForm({ ...userForm, angkatan_pic: e.target.value })
                      }
                      className="w-full min-h-[42px] px-3 bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl"
                    >
                      {ANGKATAN_LIST.map((x) => (
                        <option key={x.angkatan} value={String(x.angkatan)}>
                          Angkatan {x.angkatan}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Unit Sekolah Tarakanita
                </label>
                {userForm.role === 'Super Admin' ? (
                  <input
                    readOnly
                    value="ALL (Seluruh Unit Sekolah)"
                    className="w-full min-h-[42px] px-3 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-500 dark:text-slate-400"
                  />
                ) : (
                  <select
                    value={userForm.unit_sekolah}
                    onChange={(e) =>
                      setUserForm({ ...userForm, unit_sekolah: e.target.value })
                    }
                    className="w-full min-h-[42px] px-3 bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl"
                  >
                    <option value="ALL">ALL (Semua Unit Sekolah)</option>
                    {TARAKANITA_SCHOOL_UNITS.map((unit) => (
                      <option key={unit} value={unit}>
                        {unit}
                      </option>
                    ))}
                  </select>
                )}
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Status Akun
                </label>
                <select
                  value={userForm.status_akun}
                  onChange={(e) =>
                    setUserForm({
                      ...userForm,
                      status_akun: e.target.value as 'Aktif' | 'Nonaktif',
                    })
                  }
                  className="w-full min-h-[42px] px-3 bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl"
                >
                  <option value="Aktif">Aktif</option>
                  <option value="Nonaktif">Nonaktif</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setUserModalOpen(false)}
                className="min-h-[40px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="min-h-[40px] px-5 rounded-xl bg-[#0A2463] dark:bg-[#3E92CC] text-white dark:text-slate-950 text-xs font-semibold cursor-pointer"
              >
                Simpan Akun
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: RESET PASSWORD */}
      {resetPassTarget && isSuperAdmin && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleResetPassword}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-sm p-6 space-y-4 shadow-2xl"
          >
            <h3 className="font-display text-base font-bold text-[#0A2463] dark:text-sky-100">
              Reset Kata Sandi · {resetPassTarget.nama_lengkap}
            </h3>
            {resetPassTarget.password && (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Sandi saat ini:{' '}
                <code className="font-mono font-semibold text-[#0A2463] dark:text-[#F4B400]">
                  {resetPassTarget.password}
                </code>
              </p>
            )}
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Kata Sandi Baru (min. 6 karakter)
              </label>
              <div className="relative">
                <input
                  required
                  minLength={6}
                  type={showResetPass ? 'text' : 'password'}
                  value={newPasswordInput}
                  onChange={(e) => setNewPasswordInput(e.target.value)}
                  placeholder="Masukkan kata sandi baru"
                  className="w-full min-h-[42px] pl-3 pr-10 bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowResetPass((prev) => !prev)}
                  aria-label={showResetPass ? 'Sembunyikan sandi' : 'Lihat sandi'}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-slate-500 dark:text-slate-400 hover:text-[#0A2463] dark:hover:text-white cursor-pointer"
                >
                  {showResetPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setResetPassTarget(null)}
                className="min-h-[40px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="min-h-[40px] px-4 rounded-xl bg-[#F4B400] text-[#0A2463] text-xs font-bold cursor-pointer"
              >
                Simpan Sandi Baru
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: KONFIRMASI HAPUS ALUMNI */}
      {deletingAlumni && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl">
            <h3 className="font-display text-base font-bold text-red-600 dark:text-red-400 flex items-center gap-2">
              <Trash2 className="w-5 h-5" />
              <span>Hapus Data Alumni</span>
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              Yakin ingin menghapus data alumni <strong>{deletingAlumni.nama_lengkap}</strong> (ID: {deletingAlumni.id_alumni}, Angkatan {deletingAlumni.angkatan})? Tindakan ini tidak dapat dibatalkan.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeletingAlumni(null)}
                className="min-h-[40px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={confirmDeleteAlumni}
                className="min-h-[40px] px-5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer"
              >
                Ya, Hapus Permanen
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: BULK EDIT ALUMNI MASSAL */}
      {batchEditModalOpen && selectedIds.length > 0 && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSaveBatchEdit}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-lg p-6 space-y-4 max-h-[90vh] overflow-y-auto shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h3 className="font-display text-lg font-bold text-[#0A2463] dark:text-sky-100">
                  Bulk Edit ({selectedIds.length} Data Alumni Terpilih)
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Kosongkan atau pilih &ldquo;-- Jangan Ubah --&rdquo; pada kolom yang tidak ingin diganti.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setBatchEditModalOpen(false)}
                className="min-h-[36px] min-w-[36px] rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-500 cursor-pointer"
                aria-label="Tutup bulk edit"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Unit Sekolah Tarakanita
                </label>
                <select
                  value={batchEditForm.unit_sekolah}
                  onChange={(e) =>
                    setBatchEditForm({ ...batchEditForm, unit_sekolah: e.target.value })
                  }
                  className="w-full min-h-[42px] px-3 bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl"
                >
                  <option value="">-- Jangan Ubah Unit Sekolah --</option>
                  {TARAKANITA_SCHOOL_UNITS.map((unit) => (
                    <option key={unit} value={unit}>
                      {unit}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Status Verifikasi
                </label>
                <select
                  value={batchEditForm.status_verifikasi}
                  onChange={(e) =>
                    setBatchEditForm({ ...batchEditForm, status_verifikasi: e.target.value })
                  }
                  className="w-full min-h-[42px] px-3 bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl"
                >
                  <option value="">-- Jangan Ubah --</option>
                  <option value="Terverifikasi">Terverifikasi</option>
                  <option value="Menunggu Verifikasi">Menunggu Verifikasi</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Jurusan / Peminatan
                </label>
                <select
                  value={batchEditForm.jurusan_sma}
                  onChange={(e) =>
                    setBatchEditForm({ ...batchEditForm, jurusan_sma: e.target.value })
                  }
                  className="w-full min-h-[42px] px-3 bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl"
                >
                  <option value="">-- Jangan Ubah --</option>
                  <option value="IPA">IPA</option>
                  <option value="IPS">IPS</option>
                  <option value="Bahasa">Bahasa</option>
                  <option value="Kurikulum Merdeka">Kurikulum Merdeka</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Jenjang Studi Lanjut
                </label>
                <select
                  value={batchEditForm.status_studi}
                  onChange={(e) =>
                    setBatchEditForm({ ...batchEditForm, status_studi: e.target.value })
                  }
                  className="w-full min-h-[42px] px-3 bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl"
                >
                  <option value="">-- Jangan Ubah --</option>
                  <option value="Tidak Kuliah">Tidak Kuliah</option>
                  <option value="D3">D3</option>
                  <option value="S1">S1</option>
                  <option value="S2">S2</option>
                  <option value="S3">S3</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Status Aktivitas
                </label>
                <select
                  value={batchEditForm.status_aktivitas}
                  onChange={(e) =>
                    setBatchEditForm({ ...batchEditForm, status_aktivitas: e.target.value })
                  }
                  className="w-full min-h-[42px] px-3 bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl"
                >
                  <option value="">-- Jangan Ubah --</option>
                  <option value="Bekerja">Bekerja</option>
                  <option value="Wirausaha">Wirausaha</option>
                  <option value="Studi Lanjut">Studi Lanjut</option>
                  <option value="Ibu Rumah Tangga">Ibu Rumah Tangga</option>
                  <option value="Mencari Kerja">Mencari Kerja</option>
                  <option value="Pensiun">Pensiun</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Kesediaan Jadi Mentor
                </label>
                <select
                  value={batchEditForm.bersedia_mentor}
                  onChange={(e) =>
                    setBatchEditForm({ ...batchEditForm, bersedia_mentor: e.target.value })
                  }
                  className="w-full min-h-[42px] px-3 bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl"
                >
                  <option value="">-- Jangan Ubah --</option>
                  <option value="Ya">Ya</option>
                  <option value="Belum Saat Ini">Belum Saat Ini</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Kota Domisili (Opsional)
                </label>
                <input
                  type="text"
                  value={batchEditForm.kota_domisili}
                  onChange={(e) =>
                    setBatchEditForm({ ...batchEditForm, kota_domisili: e.target.value })
                  }
                  placeholder="Biarkan kosong jika tidak diubah"
                  className="w-full min-h-[42px] px-3 bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={batchSaving}
                onClick={() => setBatchEditModalOpen(false)}
                className="min-h-[40px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={batchSaving}
                className="min-h-[40px] px-5 rounded-xl bg-[#0A2463] dark:bg-[#3E92CC] text-white dark:text-slate-950 text-xs font-bold cursor-pointer disabled:opacity-60"
              >
                {batchSaving ? 'Menyimpan...' : `Terapkan ke ${selectedIds.length} Alumni`}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: KONFIRMASI HAPUS MASSAL */}
      {batchDeleteConfirmOpen && selectedIds.length > 0 && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl">
            <h3 className="font-display text-base font-bold text-red-600 dark:text-red-400 flex items-center gap-2">
              <Trash2 className="w-5 h-5" />
              <span>Hapus Massal ({selectedIds.length} Alumni)</span>
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              Yakin ingin menghapus permanen <strong>{selectedIds.length} data alumni terpilih</strong>? Pastikan Anda telah mengunduh arsip Excel/PDF atau Backup JSON di atas apabila masih diperlukan.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={batchDeleting}
                onClick={() => setBatchDeleteConfirmOpen(false)}
                className="min-h-[40px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={batchDeleting}
                onClick={confirmBatchDeleteAlumni}
                className="min-h-[40px] px-5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer disabled:opacity-60"
              >
                {batchDeleting ? 'Menghapus...' : `Ya, Hapus ${selectedIds.length} Data`}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: KONFIRMASI HAPUS USER */}
      {deletingUser && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl">
            <h3 className="font-display text-base font-bold text-red-600 dark:text-red-400 flex items-center gap-2">
              <Trash2 className="w-5 h-5" />
              <span>Hapus Akun Pengurus</span>
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              Yakin ingin menghapus akun pengurus <strong>{deletingUser.nama_lengkap}</strong> ({deletingUser.email})? Pengguna ini tidak akan dapat masuk kembali.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeletingUser(null)}
                className="min-h-[40px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={confirmDeleteUser}
                className="min-h-[40px] px-5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer"
              >
                Ya, Hapus Akun
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: KONFIRMASI RESTORE DATABASE JSON */}
      {pendingRestore && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-lg p-6 space-y-4 shadow-2xl">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0">
                <Upload className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display text-base font-bold text-[#0A2463] dark:text-sky-100">
                  Pulihkan Database dari Backup JSON
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 break-all">
                  File: <strong className="text-slate-700 dark:text-slate-200">{pendingRestore.fileName}</strong>
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-xs space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-slate-500 dark:text-slate-400">Jumlah Data Alumni:</span>
                <strong className="text-[#0A2463] dark:text-sky-200 tabular-nums">
                  {isSuperAdmin
                    ? pendingRestore.payload.alumni.length
                    : pendingRestore.payload.alumni.filter(
                        (a) => String(a.angkatan) === String(session.user.angkatan_pic)
                      ).length}{' '}
                  data
                  {!isSuperAdmin && ` (khusus Angkatan ${session.user.angkatan_pic})`}
                </strong>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-slate-500 dark:text-slate-400">Jumlah Agenda Reuni:</span>
                <strong className="text-[#0A2463] dark:text-sky-200 tabular-nums">
                  {pendingRestore.payload.infoReuni.length} agenda
                </strong>
              </div>
              {pendingRestore.payload.agendaCategories &&
                pendingRestore.payload.agendaCategories.length > 0 && (
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-slate-500 dark:text-slate-400">Kategori Agenda Kustom:</span>
                    <strong className="text-[#0A2463] dark:text-sky-200 tabular-nums">
                      {pendingRestore.payload.agendaCategories.length} kategori
                    </strong>
                  </div>
                )}
              {pendingRestore.payload.metadata?.exported_at && (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-slate-500 dark:text-slate-400">Waktu Backup:</span>
                  <span className="text-slate-700 dark:text-slate-300">
                    {new Date(pendingRestore.payload.metadata.exported_at).toLocaleString('id-ID')}
                  </span>
                </div>
              )}
              {pendingRestore.payload.metadata?.exported_by && (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-slate-500 dark:text-slate-400">Dibuat Oleh:</span>
                  <span className="text-slate-700 dark:text-slate-300">
                    {pendingRestore.payload.metadata.exported_by}
                  </span>
                </div>
              )}
            </div>

            <div className="space-y-2 text-xs">
              <p className="font-semibold text-slate-700 dark:text-slate-300">Mode Pemulihan:</p>
              <label className="flex items-start gap-2.5 p-3 rounded-xl border border-slate-200 dark:border-slate-700 cursor-pointer hover:border-[#3E92CC]">
                <input
                  type="radio"
                  name="restore_mode"
                  checked={restoreMode === 'merge'}
                  onChange={() => setRestoreMode('merge')}
                  className="mt-0.5 text-[#0A2463]"
                />
                <div>
                  <p className="font-semibold text-[#0A2463] dark:text-sky-100">
                    Gabung &amp; Perbarui (Disarankan)
                  </p>
                  <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                    Menambahkan data yang belum ada dan memperbarui data yang cocok berdasarkan ID, Email, atau WhatsApp tanpa menghapus data lainnya.
                  </p>
                </div>
              </label>

              <label className="flex items-start gap-2.5 p-3 rounded-xl border border-slate-200 dark:border-slate-700 cursor-pointer hover:border-amber-400">
                <input
                  type="radio"
                  name="restore_mode"
                  checked={restoreMode === 'replace'}
                  onChange={() => setRestoreMode('replace')}
                  className="mt-0.5 text-[#0A2463]"
                />
                <div>
                  <p className="font-semibold text-amber-800 dark:text-amber-300">
                    Timpa Data Saat Ini
                  </p>
                  <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                    Mengganti seluruh data lokal saat ini dengan isi file backup (terbatas pada angkatan Anda jika Anda Koordinator Angkatan).
                  </p>
                </div>
              </label>

              {gasConnected && (
                <label className="flex items-center gap-2 pt-1 cursor-pointer text-slate-700 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={restoreSyncToDb}
                    onChange={(e) => setRestoreSyncToDb(e.target.checked)}
                    className="w-4 h-4 rounded border-slate-300 text-[#0A2463]"
                  />
                  <span>Sekaligus kirim hasil restore ke Database Google Sheets</span>
                </label>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={restoring}
                onClick={() => setPendingRestore(null)}
                className="min-h-[40px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={restoring}
                onClick={handleConfirmRestoreJson}
                className="min-h-[40px] px-5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>{restoring ? 'Memulihkan...' : 'Pulihkan Sekarang'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PDF Column Selector Modal */}
      {pdfColumnModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-xl w-full p-6 space-y-6 shadow-xl max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 flex items-center justify-center text-[#F4B400]">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold text-[#0A2463] dark:text-sky-100">
                    Pilih Kolom Laporan PDF A4
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Pilih kolom yang ingin disertakan pada cetak / unduh PDF A4 ({pdfTargetRecords.length} alumni terpilih).
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPdfColumnModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 overflow-y-auto pr-1">
              {AVAILABLE_PDF_COLUMNS.map((col) => {
                const checked = selectedPdfColumns.includes(col.id);
                return (
                  <label
                    key={col.id}
                    className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-xs font-medium cursor-pointer transition-colors ${
                      checked
                        ? 'border-[#3E92CC] bg-sky-50/50 dark:bg-sky-950/30 text-[#0A2463] dark:text-sky-200'
                        : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedPdfColumns([...selectedPdfColumns, col.id]);
                        } else {
                          setSelectedPdfColumns(selectedPdfColumns.filter((id) => id !== col.id));
                        }
                      }}
                      className="w-4 h-4 rounded border-slate-300 text-[#0A2463]"
                    />
                    <span className="truncate">{col.label}</span>
                  </label>
                );
              })}
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-800">
              <div className="flex gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setSelectedPdfColumns(AVAILABLE_PDF_COLUMNS.map((c) => c.id))}
                  className="text-[#3E92CC] hover:underline font-semibold cursor-pointer"
                >
                  Pilih Semua
                </button>
                <span className="text-slate-300 dark:text-slate-700">|</span>
                <button
                  type="button"
                  onClick={() => setSelectedPdfColumns(['no', 'unit_sekolah', 'nama_lengkap', 'angkatan', 'no_whatsapp', 'email', 'status_verifikasi'])}
                  className="text-slate-500 hover:underline cursor-pointer"
                >
                  Standar
                </button>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setPdfColumnModalOpen(false)}
                  className="min-h-[40px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  disabled={selectedPdfColumns.length === 0}
                  onClick={handleConfirmPdfExport}
                  className="min-h-[40px] px-5 rounded-xl bg-[#F4B400] hover:bg-[#DDA300] text-[#0A2463] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Unduh PDF A4 Sekarang</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
