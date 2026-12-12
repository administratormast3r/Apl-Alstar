import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Bell,
  BellOff,
  Building2,
  Check,
  CheckCheck,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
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
  Layers,
  LayoutGrid,
  Link2,
  List,
  Loader2,
  LogIn,
  LogOut,
  Maximize2,
  MessageCircle,
  Minimize2,
  Palette,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Filter,
  Shield,
  ShieldCheck,
  SlidersHorizontal,
  Table2,
  Tag,
  Timer,
  Trash2,
  Upload,
  UserPlus,
  Users,
  MoreVertical,
  X,
  XCircle,
} from 'lucide-react';
import { ChangeEvent, FormEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { SHEETS_BLUEPRINT, buildCodeGsSource } from '../data/appsScriptBlueprint';
import { ANGKATAN_LIST } from '../data/seedData';
import {
  AppLogo,
  BANNER_PRESETS,
  DEFAULT_APP_CREATOR,
  DEFAULT_APP_NAME,
  DEFAULT_APP_TAGLINE,
  DEFAULT_BANNER_URL,
  DEFAULT_LOGO_URL,
  useBranding,
} from '../context/BrandingContext';
import { AlumniDistributionCharts } from './AlumniDistributionCharts';
import { TarkiLogo } from './TarkiLogo';
import { resolveAppAssetUrl } from '../utils/appPath';
import {
  AuthSession,
  ParsedBackupPayload,
  adminAddAgendaCategory,
  adminApproveAgendaCategory,
  adminApproveInfoReuni,
  adminBatchConfirmAlumni,
  adminBatchDeleteAlumni,
  adminBatchUpdateAlumni,
  adminConfirmAlumni,
  adminDeleteAgendaCategory,
  adminDeleteAlumni,
  adminDeleteInfoReuni,
  adminGenerateAccountsFromAlumni,
  adminImportAlumni,
  adminResetDatabase,
  adminSaveCustomSchoolUnits,
  adminSaveInfoReuni,
  adminSaveSettingsPatch,
  adminSeedSampleAlumniPerSchool,
  adminSetAutoSync,
  adminSetEmailNotif,
  adminUpdateAlumni,
  buildLocalAccountDirectory,
  checkGasAuthSetup,
  fetchAdminDashboard,
  fetchPublicData,
  formatSpreadsheetOpenUrl,
  getAgendaCategories,
  getAllSchoolUnits,
  getAlumniLayoutModeLocal,
  getAlumniSortLocal,
  getAlumniToolsMinimizedLocal,
  getAlumniViewModeLocal,
  getAutoSyncEnabled,
  getBlueprintLayoutModeLocal,
  getChartsMinimizedLocal,
  getCodeGsMinimizedLocal,
  getCustomAgendaCategories,
  getCustomSchoolUnits,
  getDirektoriGroupByUnit,
  getEmailNotifEnabled,
  getGasUrl,
  getLastSyncAt,
  getLastSyncBy,
  getMinimizedSheetTabsLocal,
  getPdfExportColumns,
  getSheetsBlueprintMinimizedLocal,
  getSpreadsheetUrl,
  getStoredSession,
  getThemeModeLocal,
  getUsersLayoutModeLocal,
  getUsersSortLocal,
  getUsersViewModeLocal,
  isAlumniInUserScope,
  isDefaultSchoolUnit,
  isGlobalUnitScope,
  isInfoInUserScope,
  linkSpreadsheetToGas,
  normalizePhone,
  parseDatabaseBackupJson,
  restoreDatabaseBackupJson,
  saveDatabaseConfig,
  setAlumniLayoutModeLocal,
  setAlumniSortLocal,
  setAlumniToolsMinimizedLocal,
  setAlumniViewModeLocal,
  setBlueprintLayoutModeLocal,
  setCodeGsMinimizedLocal,
  setGasUrl,
  setLastSyncBy,
  setMinimizedSheetTabsLocal,
  setPdfExportColumnsLocal,
  setSheetsBlueprintMinimizedLocal,
  setSpreadsheetUrl,
  setStoredSession,
  setUsersLayoutModeLocal,
  setUsersSortLocal,
  setUsersViewModeLocal,
  superAdminDeleteUser,
  superAdminBatchUpdateUsers,
  superAdminBatchDeleteUsers,
  superAdminResetPassword,
  superAdminSaveUser,
  superAdminSwitchUser,
  syncPullFromGas,
  syncPushToGas,
  testGasConnection,
} from '../services/alumniService';
import {
  AccountDirectoryEntry,
  AdminUser,
  AgendaCategoryRecord,
  AlumniRecord,
  DEFAULT_AGENDA_CATEGORIES,
  InfoReuni,
  KategoriInfoReuni,
  StatusPersetujuan,
  UserRole,
  formatUserRoleLabel,
  normalizeUserRole,
} from '../types/alumni';
import {
  exportAlumniToExcel,
  exportAlumniToPdf,
  exportDatabaseBackupJson,
  exportSingleAlumniToPdf,
  AVAILABLE_PDF_COLUMNS,
} from '../utils/exportReports';
import {
  downloadDatabaseTemplateXlsx,
  downloadExcelTemplate,
  parseAlumniExcelFile,
} from '../utils/excelImportExport';
import { fitAndCompressImageFileToDataUrl } from '../utils/imageCompression';

const TABLE_PAGE_SIZE = 10;

type AlumniSortKey =
  | 'unit_sekolah'
  | 'nama_lengkap'
  | 'angkatan'
  | 'nama_kampus'
  | 'status_aktivitas'
  | 'status_verifikasi';
type UserSortKey = 'nama_lengkap' | 'password' | 'role' | 'unit_sekolah' | 'angkatan_pic' | 'status_akun';
type BlueprintSortKey = 'col' | 'name' | 'type' | 'example' | 'note';

interface AdminDashboardViewProps {
  session: AuthSession;
  onLogout: () => void;
  onDataMutated: () => void;
  onSelectAlumni: (record: AlumniRecord) => void;
  onOpenGoogleSheets?: () => void;
  onSessionUpdated?: (session: AuthSession) => void;
  onRequireDatabaseAuth?: (opts: { message: string; needsAdminSetup?: boolean }) => void;
}

type DashboardTab = 'konfirmasi' | 'alumni' | 'agenda' | 'users' | 'blueprint' | 'pengaturan';

export function AdminDashboardView({
  session,
  onLogout,
  onDataMutated,
  onSelectAlumni,
  onSessionUpdated,
  onRequireDatabaseAuth,
}: AdminDashboardViewProps) {
  const isSuperAdmin = normalizeUserRole(session.user.role) === 'Super Admin';
  const userUnitScope = String(session.user.unit_sekolah || '').trim();
  const userAngkatanScope = String(session.user.angkatan_pic || '').trim();
  const hasUnitRestriction = !isSuperAdmin && !isGlobalUnitScope(userUnitScope);
  const hasAngkatanRestriction = false;
  const koordinatorScopeLabel = useMemo(() => {
    if (isSuperAdmin) return 'Seluruh Unit Sekolah & Angkatan';
    if (hasUnitRestriction) return `${userUnitScope} (Semua Angkatan)`;
    return 'Semua Unit Sekolah & Angkatan';
  }, [isSuperAdmin, hasUnitRestriction, userUnitScope]);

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
  const [errorSecondsLeft, setErrorSecondsLeft] = useState(5);
  const [notice, setNotice] = useState('');
  const [noticeSecondsLeft, setNoticeSecondsLeft] = useState(5);

  // Local state for branding tab editing (appCreator dikunci tetap ke DEFAULT_APP_CREATOR)
  const [inputAppName, setInputAppName] = useState(appName);
  const [inputAppTagline, setInputAppTagline] = useState(appTagline);
  const [inputLogoUrl, setInputLogoUrl] = useState(logoUrl);
  const [inputBannerUrl, setInputBannerUrl] = useState(bannerUrl);
  const [logoFitInfo, setLogoFitInfo] = useState('');
  const [bannerFitInfo, setBannerFitInfo] = useState('');
  const [alumniPhotoFitInfo, setAlumniPhotoFitInfo] = useState('');
  const [agendaImageFitInfo, setAgendaImageFitInfo] = useState('');
  const [brandingSaving, setBrandingSaving] = useState(false);
  const [brandingNotice, setBrandingNotice] = useState('');
  const [brandingNoticeSecondsLeft, setBrandingNoticeSecondsLeft] = useState(5);

  // Kategori Unit Sekolah kustom (sinkron dengan DB & semua pilihan unit sekolah)
  const [schoolsRevision, setSchoolsRevision] = useState(0);
  const [newSchoolUnitInput, setNewSchoolUnitInput] = useState('');
  const [savingSchoolUnits, setSavingSchoolUnits] = useState(false);

  // Modal konfirmasi Reset Data Database (Super Admin)
  const [resetDbConfirmOpen, setResetDbConfirmOpen] = useState(false);
  const [resettingDb, setResettingDb] = useState(false);

  useEffect(() => {
    const onSchoolsChanged = () => setSchoolsRevision((v) => v + 1);
    window.addEventListener('alstar-schools-changed', onSchoolsChanged);
    return () => window.removeEventListener('alstar-schools-changed', onSchoolsChanged);
  }, []);

  useEffect(() => {
    if (!notice) return;
    setNoticeSecondsLeft(5);
    const interval = window.setInterval(() => {
      setNoticeSecondsLeft((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    const timeout = window.setTimeout(() => {
      setNotice('');
    }, 5000);
    return () => {
      window.clearInterval(interval);
      window.clearTimeout(timeout);
    };
  }, [notice]);

  useEffect(() => {
    if (!error) return;
    setErrorSecondsLeft(5);
    const interval = window.setInterval(() => {
      setErrorSecondsLeft((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    const timeout = window.setTimeout(() => {
      setError('');
    }, 5000);
    return () => {
      window.clearInterval(interval);
      window.clearTimeout(timeout);
    };
  }, [error]);

  useEffect(() => {
    if (!brandingNotice) return;
    setBrandingNoticeSecondsLeft(5);
    const interval = window.setInterval(() => {
      setBrandingNoticeSecondsLeft((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    const timeout = window.setTimeout(() => {
      setBrandingNotice('');
    }, 5000);
    return () => {
      window.clearInterval(interval);
      window.clearTimeout(timeout);
    };
  }, [brandingNotice]);

  const logoFileInputRef = useRef<HTMLInputElement>(null);
  const bannerFileInputRef = useRef<HTMLInputElement>(null);
  const alumniPhotoFileInputRef = useRef<HTMLInputElement>(null);
  const agendaImageFileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setInputAppName(appName);
    setInputAppTagline(appTagline);
    setInputLogoUrl(logoUrl);
    setInputBannerUrl(bannerUrl);
  }, [appName, appTagline, logoUrl, bannerUrl]);

  const [alumniList, setAlumniList] = useState<AlumniRecord[]>([]);
  const [infoList, setInfoList] = useState<InfoReuni[]>([]);
  const [usersList, setUsersList] = useState<AdminUser[]>([]);
  const [accountDirectory, setAccountDirectory] = useState<AccountDirectoryEntry[]>([]);
  const [agendaCategoryItems, setAgendaCategoryItems] = useState<AgendaCategoryRecord[]>([]);
  const [revealedPasswords, setRevealedPasswords] = useState<Record<string, boolean>>({});
  const [showUserFormPass, setShowUserFormPass] = useState(false);
  const [showResetPass, setShowResetPass] = useState(false);
  const [approvingInfoId, setApprovingInfoId] = useState<string | null>(null);
  const [approvingCatName, setApprovingCatName] = useState<string | null>(null);
  const [switchingUserId, setSwitchingUserId] = useState<string | null>(null);
  const [koordinatorPickerOpen, setKoordinatorPickerOpen] = useState(false);
  const [pickerSearch, setPickerSearch] = useState('');
  const [pickerUnit, setPickerUnit] = useState('ALL');
  const [pickerAngkatan, setPickerAngkatan] = useState('ALL');
  const [pickerFilterMode, setPickerFilterMode] = useState<'all' | 'unregistered' | 'registered'>('all');
  const [pickerSelectedIds, setPickerSelectedIds] = useState<string[]>([]);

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
    unit_sekolah: hasUnitRestriction ? userUnitScope : '',
    target_angkatan: hasAngkatanRestriction
      ? `Angkatan ${userAngkatanScope}`
      : 'Semua Angkatan',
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
    role: 'Koordinator Alumni',
    unit_sekolah: 'SMA Tarakanita Citra Raya',
    angkatan_pic: 'ALL',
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

  // Table Sorting, View Mode, Minimize & Pagination States (max 10 rows per page)
  const [alumniSort, setAlumniSort] = useState<{ key: AlumniSortKey; dir: 'asc' | 'desc' }>(() =>
    getAlumniSortLocal()
  );
  const [alumniViewMode, setAlumniViewMode] = useState<'grouped' | 'table'>(() =>
    getAlumniViewModeLocal()
  );
  const [alumniLayoutMode, setAlumniLayoutMode] = useState<'table' | 'card'>(() =>
    getAlumniLayoutModeLocal()
  );
  const [alumniPage, setAlumniPage] = useState(1);

  const [sheetsBlueprintMinimized, setSheetsBlueprintMinimized] = useState<boolean>(() =>
    getSheetsBlueprintMinimizedLocal()
  );
  const [codeGsMinimized, setCodeGsMinimized] = useState<boolean>(() =>
    getCodeGsMinimizedLocal()
  );
  const [minimizedSheetTabs, setMinimizedSheetTabs] = useState<Record<string, boolean>>(() =>
    getMinimizedSheetTabsLocal()
  );
  const [alumniToolsMinimized, setAlumniToolsMinimized] = useState<boolean>(() =>
    getAlumniToolsMinimizedLocal()
  );
  const [blueprintLayoutMode, setBlueprintLayoutMode] = useState<'table' | 'card'>(() =>
    getBlueprintLayoutModeLocal()
  );

  const [usersSort, setUsersSort] = useState<{ key: UserSortKey; dir: 'asc' | 'desc' }>(() =>
    getUsersSortLocal()
  );
  const [usersPage, setUsersPage] = useState(1);

  // Users Table Filter & Bulk States
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('ALL');
  const [userSchoolFilter, setUserSchoolFilter] = useState('ALL');
  const [userStatusFilter, setUserStatusFilter] = useState('ALL');
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);
  const [userBatchEditOpen, setUserBatchEditOpen] = useState(false);
  const [userBatchDeleteConfirm, setUserBatchDeleteConfirm] = useState(false);
  const [userBatchSaving, setUserBatchSaving] = useState(false);
  const [userBatchDeleting, setUserBatchDeleting] = useState(false);
  const [userBatchEditForm, setUserBatchEditForm] = useState<{
    role: UserRole;
    unit_sekolah: string;
    angkatan_pic: string;
    status_akun: 'Aktif' | 'Nonaktif';
  }>({
    role: 'Koordinator Alumni',
    unit_sekolah: 'SMA Tarakanita Citra Raya',
    angkatan_pic: 'ALL',
    status_akun: 'Aktif',
  });

  const [usersViewMode, setUsersViewMode] = useState<'grouped' | 'table'>(() =>
    getUsersViewModeLocal()
  );
  const [usersLayoutMode, setUsersLayoutMode] = useState<'table' | 'card'>(() =>
    getUsersLayoutModeLocal()
  );

  const schoolUnitOptions = useMemo(() => {
    void schoolsRevision;
    return getAllSchoolUnits(alumniList);
  }, [alumniList, schoolsRevision]);

  const customSchoolUnitsList = useMemo(() => {
    void schoolsRevision;
    return getCustomSchoolUnits();
  }, [schoolsRevision]);

  const compareUserUnitOrder = useCallback((aUnitRaw?: string, bUnitRaw?: string) => {
    const aUnit = String(aUnitRaw || 'ALL').trim() || 'ALL';
    const bUnit = String(bUnitRaw || 'ALL').trim() || 'ALL';
    if (aUnit === 'ALL' && bUnit !== 'ALL') return -1;
    if (bUnit === 'ALL' && aUnit !== 'ALL') return 1;
    const idxA = schoolUnitOptions.indexOf(aUnit);
    const idxB = schoolUnitOptions.indexOf(bUnit);
    if (idxA !== -1 && idxB !== -1) return idxA - idxB;
    if (idxA !== -1) return -1;
    if (idxB !== -1) return 1;
    return aUnit.localeCompare(bUnit, 'id');
  }, [schoolUnitOptions]);

  const sortedUsers = useMemo(() => {
    const list = [...usersList];
    const dir = usersSort.dir === 'asc' ? 1 : -1;
    list.sort((a, b) => {
      if (usersViewMode === 'grouped' || usersSort.key === 'unit_sekolah') {
        const unitDiff = compareUserUnitOrder(a.unit_sekolah, b.unit_sekolah);
        if (unitDiff !== 0) return unitDiff * (usersSort.key === 'unit_sekolah' ? dir : 1);
        if (usersSort.key === 'unit_sekolah') {
          return (a.nama_lengkap || '').localeCompare(b.nama_lengkap || '', 'id');
        }
      }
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
  }, [usersList, usersSort, usersViewMode, compareUserUnitOrder]);

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    return sortedUsers.filter((u) => {
      if (userRoleFilter !== 'ALL' && normalizeUserRole(u.role) !== userRoleFilter) return false;
      const normalizedUnit = String(u.unit_sekolah || 'ALL').trim() || 'ALL';
      if (userSchoolFilter === 'ONLY_ALL') {
        if (normalizedUnit !== 'ALL') return false;
      } else if (userSchoolFilter !== 'ALL') {
        if (normalizedUnit !== userSchoolFilter) return false;
      }
      if (userStatusFilter !== 'ALL' && u.status_akun !== userStatusFilter) return false;
      if (!q) return true;
      return `${u.nama_lengkap} ${u.email} ${u.unit_sekolah} ${u.angkatan_pic}`.toLowerCase().includes(q);
    });
  }, [sortedUsers, userSearch, userRoleFilter, userSchoolFilter, userStatusFilter]);

  const totalUsersPages = Math.max(1, Math.ceil(filteredUsers.length / TABLE_PAGE_SIZE));
  const safeUsersPage = Math.min(usersPage, totalUsersPages);
  const paginatedUsers = useMemo(
    () => filteredUsers.slice((safeUsersPage - 1) * TABLE_PAGE_SIZE, safeUsersPage * TABLE_PAGE_SIZE),
    [filteredUsers, safeUsersPage]
  );

  const userUnitSummaryChips = useMemo(() => {
    const statsMap = new Map<string, number>();
    filteredUsers.forEach((u) => {
      const unit = String(u.unit_sekolah || 'ALL').trim() || 'ALL';
      statsMap.set(unit, (statsMap.get(unit) || 0) + 1);
    });
    const orderedUnits = Array.from(
      new Set([
        'ALL',
        ...schoolUnitOptions.filter((u) => statsMap.has(u)),
        ...Array.from(statsMap.keys()).filter((u) => u !== 'ALL'),
      ])
    );
    return orderedUnits.map((unit) => ({
      unit,
      total: statsMap.get(unit) || 0,
    }));
  }, [filteredUsers, schoolUnitOptions]);

  const userGroupStatsMap = useMemo(() => {
    const map = new Map<string, { total: number; ids: string[] }>();
    paginatedUsers.forEach((u) => {
      const unit = String(u.unit_sekolah || 'ALL').trim() || 'ALL';
      const entry = map.get(unit) || { total: 0, ids: [] };
      entry.total += 1;
      entry.ids.push(u.user_id);
      map.set(unit, entry);
    });
    return map;
  }, [paginatedUsers]);

  useEffect(() => {
    setUsersPage(1);
  }, [userSearch, userRoleFilter, userSchoolFilter, userStatusFilter, usersSort]);

  useEffect(() => {
    const validUserIds = new Set(filteredUsers.map((u) => u.user_id));
    setSelectedUserIds((prev) => prev.filter((id) => validUserIds.has(id)));
  }, [filteredUsers]);

  const [confirmAction, setConfirmAction] = useState<{
    title: string;
    message: string;
    confirmLabel: string;
    tone: 'emerald' | 'amber' | 'navy' | 'red';
    onConfirm: () => Promise<void> | void;
  } | null>(null);
  const [confirmActionBusy, setConfirmActionBusy] = useState(false);

  const requestConfirm = (opts: {
    title: string;
    message: string;
    confirmLabel: string;
    tone?: 'emerald' | 'amber' | 'navy' | 'red';
    onConfirm: () => Promise<void> | void;
  }) => {
    setConfirmAction({
      title: opts.title,
      message: opts.message,
      confirmLabel: opts.confirmLabel,
      tone: opts.tone ?? 'navy',
      onConfirm: opts.onConfirm,
    });
  };

  const executeConfirmAction = async () => {
    if (!confirmAction || confirmActionBusy) return;
    setConfirmActionBusy(true);
    try {
      await confirmAction.onConfirm();
      setConfirmAction(null);
    } finally {
      setConfirmActionBusy(false);
    }
  };

  const handleBatchSaveUsers = (e: FormEvent) => {
    e.preventDefault();
    if (selectedUserIds.length === 0) return;
    requestConfirm({
      title: 'Konfirmasi Perubahan Massal Akun PIC',
      message: `Apakah Anda yakin ingin menerapkan perubahan pada ${selectedUserIds.length} akun pengurus terpilih?`,
      confirmLabel: `Ya, Perbarui ${selectedUserIds.length} Akun`,
      tone: 'navy',
      onConfirm: async () => {
        setUserBatchSaving(true);
        try {
          const count = await superAdminBatchUpdateUsers(session, selectedUserIds, userBatchEditForm);
          setUserBatchEditOpen(false);
          setSelectedUserIds([]);
          setNotice(`Berhasil memperbarui ${count} akun PIC secara massal!`);
          await loadDashboard();
        } catch (err) {
          setError(err instanceof Error ? err.message : 'Gagal update massal akun.');
        } finally {
          setUserBatchSaving(false);
        }
      },
    });
  };

  const handleBatchDeleteUsers = async () => {
    if (selectedUserIds.length === 0) return;
    setUserBatchDeleting(true);
    try {
      const count = await superAdminBatchDeleteUsers(session, selectedUserIds);
      setUserBatchDeleteConfirm(false);
      setSelectedUserIds([]);
      setNotice(`Berhasil menghapus ${count} akun PIC secara massal!`);
      await loadDashboard();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal hapus massal akun.');
      setUserBatchDeleteConfirm(false);
    } finally {
      setUserBatchDeleting(false);
    }
  };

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
  const [generatingAccounts, setGeneratingAccounts] = useState(false);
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
      setAccountDirectory(
        data.accountDirectory && data.accountDirectory.length > 0
          ? data.accountDirectory
          : buildLocalAccountDirectory(data.users)
      );
      setAgendaCategoryItems(data.agendaCategoryItems || []);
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
      if (typeof data.sheetsBlueprintMinimized === 'boolean') {
        setSheetsBlueprintMinimized(data.sheetsBlueprintMinimized);
      }
      if (typeof data.codeGsMinimized === 'boolean') {
        setCodeGsMinimized(data.codeGsMinimized);
      }
      if (typeof data.alumniToolsMinimized === 'boolean') {
        setAlumniToolsMinimized(data.alumniToolsMinimized);
      }
      if (data.minimizedSheetTabs) {
        setMinimizedSheetTabs(data.minimizedSheetTabs);
      }
      if (data.alumniSortKey || data.alumniSortDir) {
        setAlumniSort((prev) => ({
          key: data.alumniSortKey || prev.key,
          dir: data.alumniSortDir || prev.dir,
        }));
      }
      if (data.alumniViewMode === 'grouped' || data.alumniViewMode === 'table') {
        setAlumniViewMode(data.alumniViewMode);
      }
      if (data.alumniLayoutMode === 'table' || data.alumniLayoutMode === 'card') {
        setAlumniLayoutMode(data.alumniLayoutMode);
      }
      if (data.usersViewMode === 'grouped' || data.usersViewMode === 'table') {
        setUsersViewMode(data.usersViewMode);
      }
      if (data.usersLayoutMode === 'table' || data.usersLayoutMode === 'card') {
        setUsersLayoutMode(data.usersLayoutMode);
      }
      if (data.blueprintLayoutMode === 'table' || data.blueprintLayoutMode === 'card') {
        setBlueprintLayoutMode(data.blueprintLayoutMode);
      }
      if (data.usersSortKey || data.usersSortDir) {
        setUsersSort((prev) => ({
          key: (data.usersSortKey as UserSortKey) || prev.key,
          dir: data.usersSortDir || prev.dir,
        }));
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
    if (
      !isSuperAdmin &&
      (activeTab === 'users' || activeTab === 'blueprint' || activeTab === 'pengaturan')
    ) {
      setActiveTab('konfirmasi');
    }
  }, [isSuperAdmin, activeTab]);

  useEffect(() => {
    setFilterSekolah('ALL');
    setFilterAngkatan('ALL');
    setFilterKampus('ALL');
    setFilterStatus('ALL');
    setSearch('');
    setAlumniPage(1);
    setSelectedIds([]);
  }, [session.user.user_id, session.user.role, session.user.unit_sekolah]);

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
    window.addEventListener('alstar-connection-changed', handleConnectionChanged);
    window.addEventListener('jejak-tarki-connection-changed', handleConnectionChanged);
    return () => {
      window.removeEventListener('alstar-connection-changed', handleConnectionChanged);
      window.removeEventListener('jejak-tarki-connection-changed', handleConnectionChanged);
    };
  }, []);

  const scopedAlumniList = useMemo(() => {
    if (isSuperAdmin) return alumniList;
    return alumniList.filter((a) => isAlumniInUserScope(a, session.user));
  }, [alumniList, isSuperAdmin, session.user]);

  const accountByEmailMap = useMemo(() => {
    const map = new Map<string, AccountDirectoryEntry>();
    accountDirectory.forEach((acc) => {
      const key = String(acc.email || '').toLowerCase().trim();
      if (key && !map.has(key)) {
        map.set(key, acc);
      }
    });
    usersList.forEach((u) => {
      const key = String(u.email || '').toLowerCase().trim();
      if (key && !map.has(key)) {
        map.set(key, {
          email: key,
          role: u.role,
          status_akun: u.status_akun,
          unit_sekolah: u.unit_sekolah || 'ALL',
          angkatan_pic: String(u.angkatan_pic || 'ALL'),
        });
      }
    });
    return map;
  }, [accountDirectory, usersList]);

  const isCurrentSessionAlumni = useCallback(
    (item?: AlumniRecord | null): boolean => {
      if (!item || !session?.user) return false;
      const sessionEmail = String(session.user.email || '').toLowerCase().trim();
      const itemEmail = String(item.email || '').toLowerCase().trim();
      if (sessionEmail && itemEmail && sessionEmail === itemEmail) return true;

      // Pencocokan akun pengurus dengan user_id sesi aktif
      const sessionUserInList = usersList.find((u) => u.user_id === session.user.user_id);
      const sessionUserEmail = String(sessionUserInList?.email || '').toLowerCase().trim();
      if (sessionUserEmail && itemEmail && sessionUserEmail === itemEmail) return true;

      return false;
    },
    [session?.user, usersList]
  );

  const protectedInSelection = useMemo(() => {
    return selectedIds.filter((id) => {
      const item = alumniList.find((a) => a.id_alumni === id);
      return item ? isCurrentSessionAlumni(item) : false;
    });
  }, [selectedIds, alumniList, isCurrentSessionAlumni]);

  useEffect(() => {
    const validIds = new Set(scopedAlumniList.map((a) => a.id_alumni));
    setSelectedIds((prev) => prev.filter((id) => validIds.has(id)));
  }, [scopedAlumniList]);

  const sekolahOptions = useMemo(() => {
    const scopedUnits = Array.from(
      new Set(scopedAlumniList.map((a) => a.unit_sekolah).filter(Boolean))
    );
    if (!isSuperAdmin) {
      return scopedUnits;
    }
    return Array.from(new Set([...schoolUnitOptions, ...scopedUnits]));
  }, [isSuperAdmin, scopedAlumniList, schoolUnitOptions]);

  const kampusOptions = useMemo(
    () => Array.from(new Set(scopedAlumniList.map((a) => a.nama_kampus).filter(Boolean))).sort(),
    [scopedAlumniList]
  );

  const filteredAlumni = useMemo(() => {
    const q = search.trim().toLowerCase();
    return scopedAlumniList.filter((a) => {
      if (hasUnitRestriction) {
        const normAlum = String(a.unit_sekolah || '').replace(/\s+/g, ' ').trim().toLowerCase();
        const normUser = userUnitScope.replace(/\s+/g, ' ').trim().toLowerCase();
        if (normAlum !== normUser) {
          return false;
        }
      } else if (filterSekolah !== 'ALL' && a.unit_sekolah !== filterSekolah) {
        return false;
      }
      if (filterAngkatan !== 'ALL' && String(a.angkatan) !== filterAngkatan) {
        return false;
      }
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
        a.bidang_industri,
        a.jabatan_posisi,
      ]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [
    scopedAlumniList,
    search,
    hasUnitRestriction,
    userUnitScope,
    filterSekolah,
    filterAngkatan,
    filterKampus,
    filterStatus,
  ]);

  const statusFilterCounts = useMemo(() => {
    const q = search.trim().toLowerCase();
    let all = 0;
    let verified = 0;
    let unverified = 0;
    scopedAlumniList.forEach((a) => {
      if (hasUnitRestriction) {
        const normAlum = String(a.unit_sekolah || '').replace(/\s+/g, ' ').trim().toLowerCase();
        const normUser = userUnitScope.replace(/\s+/g, ' ').trim().toLowerCase();
        if (normAlum !== normUser) return;
      } else if (filterSekolah !== 'ALL' && a.unit_sekolah !== filterSekolah) {
        return;
      }
      if (filterAngkatan !== 'ALL' && String(a.angkatan) !== filterAngkatan) return;
      if (filterKampus !== 'ALL' && a.nama_kampus !== filterKampus) return;
      if (q) {
        const hay = [
          a.nama_lengkap,
          a.unit_sekolah,
          a.email,
          a.kota_domisili,
          a.nama_kampus,
          a.nama_perusahaan,
          a.bidang_industri,
          a.jabatan_posisi,
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return;
      }
      all++;
      if (a.status_verifikasi === 'Terverifikasi') verified++;
      else unverified++;
    });
    return { all, verified, unverified };
  }, [scopedAlumniList, search, hasUnitRestriction, userUnitScope, filterSekolah, filterAngkatan, filterKampus]);

  const compareUnitOrder = useCallback((aUnitRaw?: string, bUnitRaw?: string) => {
    const aUnit = String(aUnitRaw || 'SMA Tarakanita Citra Raya').trim();
    const bUnit = String(bUnitRaw || 'SMA Tarakanita Citra Raya').trim();
    const idxA = schoolUnitOptions.indexOf(aUnit);
    const idxB = schoolUnitOptions.indexOf(bUnit);
    if (idxA !== -1 && idxB !== -1) return idxA - idxB;
    if (idxA !== -1) return -1;
    if (idxB !== -1) return 1;
    return aUnit.localeCompare(bUnit, 'id');
  }, [schoolUnitOptions]);

  const unitSummaryChips = useMemo(() => {
    const q = search.trim().toLowerCase();
    const baseWithoutUnit = scopedAlumniList.filter((a) => {
      if (filterAngkatan !== 'ALL' && String(a.angkatan) !== filterAngkatan) {
        return false;
      }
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
        a.bidang_industri,
        a.jabatan_posisi,
      ]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });

    const statsMap = new Map<string, { total: number; verified: number; pending: number }>();
    baseWithoutUnit.forEach((a) => {
      const unit = String(a.unit_sekolah || 'SMA Tarakanita Citra Raya').trim();
      const cur = statsMap.get(unit) || { total: 0, verified: 0, pending: 0 };
      cur.total += 1;
      if (a.status_verifikasi === 'Terverifikasi') cur.verified += 1;
      else cur.pending += 1;
      statsMap.set(unit, cur);
    });

    const orderedUnits = Array.from(
      new Set([
        ...schoolUnitOptions.filter((u) => statsMap.has(u)),
        ...Array.from(statsMap.keys()),
      ])
    ).sort((a, b) => compareUnitOrder(a, b));

    return {
      totalAllUnits: baseWithoutUnit.length,
      units: orderedUnits.map((unit) => ({
        unit,
        ...(statsMap.get(unit) || { total: 0, verified: 0, pending: 0 }),
      })),
    };
  }, [
    scopedAlumniList,
    search,
    filterAngkatan,
    filterKampus,
    filterStatus,
    compareUnitOrder,
  ]);

  const sortedAlumni = useMemo(() => {
    const list = [...filteredAlumni];
    const dir = alumniSort.dir === 'asc' ? 1 : -1;

    const compareByKey = (a: AlumniRecord, b: AlumniRecord, key: AlumniSortKey, sortDir: number) => {
      if (key === 'unit_sekolah') {
        const unitDiff = compareUnitOrder(a.unit_sekolah, b.unit_sekolah);
        if (unitDiff !== 0) return unitDiff * sortDir;
        const angDiff = (Number(a.angkatan) || 0) - (Number(b.angkatan) || 0);
        if (angDiff !== 0) return angDiff;
        return (a.nama_lengkap || '').localeCompare(b.nama_lengkap || '', 'id');
      }
      if (key === 'angkatan') {
        const diff = (Number(a.angkatan) || 0) - (Number(b.angkatan) || 0);
        if (diff !== 0) return diff * sortDir;
        return (a.nama_lengkap || '').localeCompare(b.nama_lengkap || '', 'id') * sortDir;
      }
      if (key === 'nama_kampus') {
        const aVal = `${a.status_studi || ''} ${a.nama_kampus || ''}`.trim();
        const bVal = `${b.status_studi || ''} ${b.nama_kampus || ''}`.trim();
        return aVal.localeCompare(bVal, 'id') * sortDir;
      }
      if (key === 'status_aktivitas') {
        const aVal = `${a.status_aktivitas || ''} ${a.nama_perusahaan || ''} ${a.kota_domisili || ''}`.trim();
        const bVal = `${b.status_aktivitas || ''} ${b.nama_perusahaan || ''} ${b.kota_domisili || ''}`.trim();
        return aVal.localeCompare(bVal, 'id') * sortDir;
      }
      const aStr = String(a[key] || '');
      const bStr = String(b[key] || '');
      return aStr.localeCompare(bStr, 'id') * sortDir;
    };

    list.sort((a, b) => {
      if (alumniViewMode === 'grouped') {
        const unitDir = alumniSort.key === 'unit_sekolah' ? dir : 1;
        const unitDiff = compareUnitOrder(a.unit_sekolah, b.unit_sekolah);
        if (unitDiff !== 0) return unitDiff * unitDir;
        if (alumniSort.key === 'unit_sekolah') {
          const angDiff = (Number(a.angkatan) || 0) - (Number(b.angkatan) || 0);
          if (angDiff !== 0) return angDiff;
          return (a.nama_lengkap || '').localeCompare(b.nama_lengkap || '', 'id');
        }
        return compareByKey(a, b, alumniSort.key, dir);
      }
      return compareByKey(a, b, alumniSort.key, dir);
    });
    return list;
  }, [filteredAlumni, alumniSort, alumniViewMode, compareUnitOrder]);

  const unitGroupStatsMap = useMemo(() => {
    const map = new Map<
      string,
      { total: number; verified: number; pending: number; ids: string[] }
    >();
    sortedAlumni.forEach((item) => {
      const unit = String(item.unit_sekolah || 'SMA Tarakanita Citra Raya').trim();
      const entry = map.get(unit) || { total: 0, verified: 0, pending: 0, ids: [] };
      entry.total += 1;
      if (item.status_verifikasi === 'Terverifikasi') entry.verified += 1;
      else entry.pending += 1;
      entry.ids.push(item.id_alumni);
      map.set(unit, entry);
    });
    return map;
  }, [sortedAlumni]);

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
  }, [search, filterSekolah, filterAngkatan, filterKampus, filterStatus, alumniSort, alumniViewMode]);





  const agendaCategories = useMemo(() => {
    void categoryRefreshTick;
    const base = getAgendaCategories(infoList);
    if (agendaCategoryItems.length === 0) return base;
    const visibleFromItems = agendaCategoryItems
      .filter(
        (c) =>
          c.status_persetujuan === 'Disetujui' ||
          isSuperAdmin ||
          String(c.dibuat_oleh || '') === String(session.user.nama_lengkap || '')
      )
      .map((c) => c.nama_kategori);
    return Array.from(new Set([...base, ...visibleFromItems]));
  }, [infoList, agendaCategoryItems, categoryRefreshTick, isSuperAdmin, session.user.nama_lengkap]);

  const customAgendaCategoryItems = useMemo(() => {
    const map = new Map<string, AgendaCategoryRecord>();
    agendaCategoryItems
      .filter((c) => c.jenis === 'Kustom')
      .forEach((c) => {
        const key = c.nama_kategori.toLowerCase().trim();
        if (
          isSuperAdmin ||
          c.status_persetujuan === 'Disetujui' ||
          String(c.dibuat_oleh || '') === String(session.user.nama_lengkap || '')
        ) {
          map.set(key, c);
        }
      });
    return Array.from(map.values());
  }, [agendaCategoryItems, isSuperAdmin, session.user.nama_lengkap]);

  const pendingAgendaApprovalsCount = useMemo(() => {
    if (!isSuperAdmin) return 0;
    const pendingInfo = infoList.filter(
      (i) => (i.status_persetujuan || 'Disetujui') === 'Menunggu Persetujuan'
    ).length;
    const pendingCats = customAgendaCategoryItems.filter(
      (c) => c.status_persetujuan === 'Menunggu Persetujuan'
    ).length;
    return pendingInfo + pendingCats;
  }, [isSuperAdmin, infoList, customAgendaCategoryItems]);

  const activeFilterLabel = useMemo(() => {
    const parts: string[] = [];
    if (hasUnitRestriction) parts.push(userUnitScope);
    else if (filterSekolah !== 'ALL') parts.push(filterSekolah);
    if (hasAngkatanRestriction) parts.push(`Angkatan-${userAngkatanScope}`);
    else if (filterAngkatan !== 'ALL') parts.push(`Angkatan-${filterAngkatan}`);
    if (filterKampus !== 'ALL') parts.push(filterKampus);
    return parts.length > 0 ? parts.join('-') : 'Seluruh-Unit-Angkatan';
  }, [
    hasUnitRestriction,
    userUnitScope,
    filterSekolah,
    hasAngkatanRestriction,
    userAngkatanScope,
    filterAngkatan,
    filterKampus,
  ]);

  const pendingAlumni = useMemo(
    () => scopedAlumniList.filter((a) => a.status_verifikasi === 'Menunggu Verifikasi'),
    [scopedAlumniList]
  );

  const handleConfirmSingle = (record: AlumniRecord) => {
    requestConfirm({
      title: 'Konfirmasi Verifikasi Alumni',
      message: `Apakah Anda yakin ingin memverifikasi data alumni ${record.nama_lengkap} (${record.unit_sekolah || 'Sekolah Yayasan Tarakanita'} · Angkatan ${record.angkatan})? Status akan berubah menjadi Terverifikasi.`,
      confirmLabel: 'Ya, Verifikasi',
      tone: 'emerald',
      onConfirm: async () => {
        try {
          await adminConfirmAlumni(session, record.id_alumni);
          setNotice(`Pendaftaran ${record.nama_lengkap} (Angkatan ${record.angkatan}) telah DIKONFIRMASI & DIVERIFIKASI!`);
          await loadDashboard();
          onDataMutated();
        } catch (err) {
          setError(err instanceof Error ? err.message : 'Gagal mengonfirmasi data alumni.');
        }
      },
    });
  };

  const handleConfirmBatch = () => {
    if (pendingAlumni.length === 0) return;
    requestConfirm({
      title: 'Konfirmasi Verifikasi Massal',
      message: `Apakah Anda yakin ingin memverifikasi seluruh ${pendingAlumni.length} data alumni yang sedang menunggu verifikasi?`,
      confirmLabel: `Ya, Verifikasi Semua (${pendingAlumni.length})`,
      tone: 'emerald',
      onConfirm: async () => {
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
      },
    });
  };

  const handleToggleVerify = (record: AlumniRecord) => {
    const isCurrentlyVerified = record.status_verifikasi === 'Terverifikasi';
    if (isCurrentlyVerified && isCurrentSessionAlumni(record)) {
      setError('Data alumni tertaut dengan akun aktif Anda saat ini sehingga dilindungi dari penghapusan dan unverifikasi.');
      return;
    }
    const nextStatus = isCurrentlyVerified ? 'Menunggu Verifikasi' : 'Terverifikasi';
    const nextDisplayLabel = isCurrentlyVerified ? 'Belum Terverifikasi' : 'Terverifikasi';
    requestConfirm({
      title: isCurrentlyVerified ? 'Konfirmasi Unverifikasi Alumni' : 'Konfirmasi Verifikasi Alumni',
      message: isCurrentlyVerified
        ? `Apakah Anda yakin ingin membatalkan verifikasi (unverifikasi) data alumni ${record.nama_lengkap} (${record.unit_sekolah || 'Sekolah Yayasan Tarakanita'} · Angkatan ${record.angkatan})? Statusnya akan berubah menjadi Belum Terverifikasi.`
        : `Apakah Anda yakin ingin memverifikasi data alumni ${record.nama_lengkap} (${record.unit_sekolah || 'Sekolah Yayasan Tarakanita'} · Angkatan ${record.angkatan})? Statusnya akan berubah menjadi Terverifikasi.`,
      confirmLabel: isCurrentlyVerified ? 'Ya, Unverifikasi' : 'Ya, Verifikasi',
      tone: isCurrentlyVerified ? 'amber' : 'emerald',
      onConfirm: async () => {
        try {
          await adminUpdateAlumni(session, {
            id_alumni: record.id_alumni,
            status_verifikasi: nextStatus,
          });
          setNotice(`Status ${record.nama_lengkap} diubah menjadi ${nextDisplayLabel}.`);
          await loadDashboard();
          onDataMutated();
        } catch (err) {
          setError(err instanceof Error ? err.message : 'Gagal memperbarui status.');
        }
      },
    });
  };

  const handleSaveAlumniEdit = (e: FormEvent) => {
    e.preventDefault();
    if (!editingAlumni) return;
    const originalRecord = alumniList.find((a) => a.id_alumni === editingAlumni.id_alumni);
    if (
      isCurrentSessionAlumni(editingAlumni) &&
      originalRecord?.status_verifikasi === 'Terverifikasi' &&
      editingAlumni.status_verifikasi === 'Menunggu Verifikasi'
    ) {
      setError('Data alumni tertaut dengan akun aktif Anda saat ini sehingga dilindungi dari unverifikasi.');
      return;
    }
    const targetAlumni = editingAlumni;
    requestConfirm({
      title: 'Konfirmasi Perubahan Data Alumni',
      message: `Apakah Anda yakin ingin menyimpan perubahan data alumni ${targetAlumni.nama_lengkap} (${targetAlumni.unit_sekolah || 'Sekolah Yayasan Tarakanita'} · Angkatan ${targetAlumni.angkatan})?`,
      confirmLabel: 'Ya, Simpan Perubahan',
      tone: 'navy',
      onConfirm: async () => {
        try {
          await adminUpdateAlumni(session, targetAlumni);
          setEditingAlumni(null);
          setNotice(`Perubahan data ${targetAlumni.nama_lengkap} berhasil disimpan.`);
          await loadDashboard();
          onDataMutated();
        } catch (err) {
          setError(err instanceof Error ? err.message : 'Gagal menyimpan perubahan.');
        }
      },
    });
  };

  const handleSaveAgenda = (e: FormEvent) => {
    e.preventDefault();
    const targetAgenda = { ...agendaForm };
    requestConfirm({
      title: targetAgenda.info_id ? 'Konfirmasi Perubahan Agenda' : 'Konfirmasi Simpan Agenda',
      message: targetAgenda.info_id
        ? `Apakah Anda yakin ingin menyimpan perubahan agenda "${targetAgenda.judul}"?`
        : `Apakah Anda yakin ingin ${isSuperAdmin ? 'mempublikasikan' : 'mengusulkan'} agenda "${targetAgenda.judul}"?`,
      confirmLabel: targetAgenda.info_id ? 'Ya, Simpan Perubahan' : 'Ya, Lanjutkan',
      tone: 'navy',
      onConfirm: async () => {
        try {
          await adminSaveInfoReuni(session, targetAgenda);
          setAgendaModalOpen(false);
          setNotice(
            isSuperAdmin
              ? 'Pengumuman & agenda reuni berhasil dipublikasikan.'
              : 'Usulan pengumuman & agenda reuni berhasil dikirim dan menunggu persetujuan Super Admin.'
          );
          await loadDashboard();
          onDataMutated();
        } catch (err) {
          setError(err instanceof Error ? err.message : 'Gagal menyimpan agenda.');
        }
      },
    });
  };

  const handleApproveInfoReuni = (info: InfoReuni, nextStatus: StatusPersetujuan) => {
    if (!isSuperAdmin) return;
    const isApprove = nextStatus === 'Disetujui';
    requestConfirm({
      title: isApprove ? 'Konfirmasi Persetujuan Pengumuman' : 'Konfirmasi Penolakan Pengumuman',
      message: isApprove
        ? `Setujui dan publikasikan pengumuman "${info.judul}" ke halaman publik?`
        : `Tolak usulan pengumuman "${info.judul}"?`,
      confirmLabel: isApprove ? 'Ya, Setujui' : 'Ya, Tolak',
      tone: isApprove ? 'emerald' : 'red',
      onConfirm: async () => {
        setApprovingInfoId(info.info_id);
        setError('');
        try {
          const res = await adminApproveInfoReuni(session, info.info_id, nextStatus);
          setNotice(res.message);
          await loadDashboard();
          onDataMutated();
        } catch (err) {
          setError(err instanceof Error ? err.message : 'Gagal memproses persetujuan pengumuman.');
        } finally {
          setApprovingInfoId(null);
        }
      },
    });
  };

  const handleDeleteAgenda = (infoId: string) => {
    const targetInfo = infoList.find((i) => i.info_id === infoId);
    requestConfirm({
      title: 'Konfirmasi Hapus Agenda',
      message: `Yakin ingin menghapus agenda "${targetInfo?.judul || infoId}"? Tindakan ini tidak dapat dibatalkan.`,
      confirmLabel: 'Ya, Hapus Agenda',
      tone: 'red',
      onConfirm: async () => {
        try {
          await adminDeleteInfoReuni(session, infoId);
          setNotice('Agenda berhasil dihapus.');
          await loadDashboard();
          onDataMutated();
        } catch (err) {
          setError(err instanceof Error ? err.message : 'Gagal menghapus agenda.');
        }
      },
    });
  };

  const handleSaveUser = (e: FormEvent) => {
    e.preventDefault();
    const targetUser = { ...userForm };
    requestConfirm({
      title: targetUser.user_id ? 'Konfirmasi Perubahan Akun Pengurus' : 'Konfirmasi Tambah Akun Pengurus',
      message: `Apakah Anda yakin ingin menyimpan data akun pengurus ${targetUser.nama_lengkap} (${targetUser.email})?`,
      confirmLabel: 'Ya, Simpan Akun',
      tone: 'navy',
      onConfirm: async () => {
        try {
          await superAdminSaveUser(session, targetUser);
          setUserModalOpen(false);
          setNotice(`Akun pengurus ${targetUser.nama_lengkap} berhasil disimpan.`);
          await loadDashboard();
        } catch (err) {
          setError(err instanceof Error ? err.message : 'Gagal menyimpan akun.');
        }
      },
    });
  };

  const handleResetPassword = (e: FormEvent) => {
    e.preventDefault();
    if (!resetPassTarget) return;
    const targetUser = resetPassTarget;
    const nextPassword = newPasswordInput;
    requestConfirm({
      title: 'Konfirmasi Reset Kata Sandi',
      message: `Apakah Anda yakin ingin mengganti kata sandi akun ${targetUser.nama_lengkap} (${targetUser.email})?`,
      confirmLabel: 'Ya, Simpan Sandi Baru',
      tone: 'amber',
      onConfirm: async () => {
        try {
          await superAdminResetPassword(session, targetUser.user_id, nextPassword);
          setResetPassTarget(null);
          setNewPasswordInput('');
          setNotice(`Kata sandi akun ${targetUser.nama_lengkap} berhasil direset.`);
          await loadDashboard();
        } catch (err) {
          setError(err instanceof Error ? err.message : 'Gagal mereset kata sandi.');
        }
      },
    });
  };

  const [deletingAlumni, setDeletingAlumni] = useState<AlumniRecord | null>(null);
  const [deletingUser, setDeletingUser] = useState<AdminUser | null>(null);

  const handleDeleteAlumni = (record: AlumniRecord) => {
    if (isCurrentSessionAlumni(record)) {
      setError('Data alumni tertaut dengan akun aktif Anda saat ini sehingga otomatis dilindungi dari penghapusan.');
      return;
    }
    setDeletingAlumni(record);
  };

  const confirmDeleteAlumni = async () => {
    if (!deletingAlumni) return;
    if (isCurrentSessionAlumni(deletingAlumni)) {
      setError('Data alumni tertaut dengan akun aktif Anda saat ini sehingga otomatis dilindungi dari penghapusan.');
      setDeletingAlumni(null);
      return;
    }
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

  const handleSwitchToUser = async (targetUser: AdminUser) => {
    if (!isSuperAdmin) return;
    if (targetUser.user_id === session.user.user_id) return;
    if (targetUser.status_akun !== 'Aktif') {
      setError('Akun tujuan sedang Nonaktif. Aktifkan akun terlebih dahulu sebelum bertukar pengguna.');
      return;
    }

    setSwitchingUserId(targetUser.user_id);
    setError('');
    setNotice('');
    try {
      const nextSession = await superAdminSwitchUser(session, targetUser.user_id);
      setActiveTab('konfirmasi');
      setFilterSekolah('ALL');
      setFilterAngkatan('ALL');
      setFilterKampus('ALL');
      setFilterStatus('ALL');
      setSelectedIds([]);
      setSearch('');
      setNotice(
        `Berhasil bertukar pengguna ke akun "${nextSession.user.nama_lengkap}" (${formatUserRoleLabel(
          nextSession.user.role,
          nextSession.user.unit_sekolah
        )}${
          nextSession.user.role !== 'Super Admin'
            ? ` · ${
                nextSession.user.unit_sekolah && nextSession.user.unit_sekolah !== 'ALL'
                  ? `${nextSession.user.unit_sekolah} · Semua Angkatan`
                  : 'Semua Unit · Semua Angkatan'
              }`
            : ''
        }).`
      );
      onSessionUpdated?.(nextSession);
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : 'Gagal bertukar pengguna ke akun tujuan.';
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
      setSwitchingUserId(null);
    }
  };

  const handleSaveGasConnection = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    saveDatabaseConfig(gasUrlInput, spreadsheetUrlInput);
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
          isSuperAdmin ? usersList : undefined,
          agendaCategoryItems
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
    [
      session,
      isSuperAdmin,
      alumniList,
      infoList,
      usersList,
      agendaCategoryItems,
      loadDashboard,
      onDataMutated,
      onRequireDatabaseAuth,
    ]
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
      setAccountDirectory(
        res.accountDirectory && res.accountDirectory.length > 0
          ? res.accountDirectory
          : buildLocalAccountDirectory(res.users)
      );
      setAgendaCategoryItems(res.agendaCategoryItems || []);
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
      if (typeof res.sheetsBlueprintMinimized === 'boolean') {
        setSheetsBlueprintMinimized(res.sheetsBlueprintMinimized);
      }
      if (typeof res.codeGsMinimized === 'boolean') {
        setCodeGsMinimized(res.codeGsMinimized);
      }
      if (typeof res.alumniToolsMinimized === 'boolean') {
        setAlumniToolsMinimized(res.alumniToolsMinimized);
      }
      if (res.minimizedSheetTabs) {
        setMinimizedSheetTabs(res.minimizedSheetTabs);
      }
      if (res.alumniSortKey || res.alumniSortDir) {
        setAlumniSort((prev) => ({
          key: res.alumniSortKey || prev.key,
          dir: res.alumniSortDir || prev.dir,
        }));
      }
      if (res.alumniViewMode === 'grouped' || res.alumniViewMode === 'table') {
        setAlumniViewMode(res.alumniViewMode);
      }
      if (res.alumniLayoutMode === 'table' || res.alumniLayoutMode === 'card') {
        setAlumniLayoutMode(res.alumniLayoutMode);
      }
      if (res.usersViewMode === 'grouped' || res.usersViewMode === 'table') {
        setUsersViewMode(res.usersViewMode);
      }
      if (res.usersLayoutMode === 'table' || res.usersLayoutMode === 'card') {
        setUsersLayoutMode(res.usersLayoutMode);
      }
      if (res.blueprintLayoutMode === 'table' || res.blueprintLayoutMode === 'card') {
        setBlueprintLayoutMode(res.blueprintLayoutMode);
      }
      if (res.usersSortKey || res.usersSortDir) {
        setUsersSort((prev) => ({
          key: (res.usersSortKey as UserSortKey) || prev.key,
          dir: res.usersSortDir || prev.dir,
        }));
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

  const handleConfirmResetDatabase = async () => {
    if (!isSuperAdmin || resettingDb) return;
    setResettingDb(true);
    setError('');
    setNotice('');
    try {
      const res = await adminResetDatabase(session);
      if (res.syncedAt) setLastSyncAtState(res.syncedAt);
      if (res.lastSyncBy) setLastSyncByState(res.lastSyncBy);
      setSelectedIds([]);
      setSelectedUserIds([]);
      setResetDbConfirmOpen(false);
      setNotice(res.message);
      await loadDashboard();
      onDataMutated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mereset data database.');
    } finally {
      setResettingDb(false);
    }
  };

  const handleAddCustomSchoolUnit = async () => {
    if (!isSuperAdmin || savingSchoolUnits) return;
    const cleaned = newSchoolUnitInput.trim().replace(/\s+/g, ' ');
    if (!cleaned) return;
    const alreadyExists = schoolUnitOptions.some(
      (u) => u.toLowerCase().trim() === cleaned.toLowerCase()
    );
    if (alreadyExists) {
      setError(`Unit sekolah "${cleaned}" sudah ada dalam daftar kategori sekolah.`);
      return;
    }
    setSavingSchoolUnits(true);
    setError('');
    try {
      const res = await adminSaveCustomSchoolUnits(session, [...customSchoolUnitsList, cleaned]);
      setNewSchoolUnitInput('');
      setSchoolsRevision((v) => v + 1);
      setNotice(res.message);
      setBrandingNotice(`Unit sekolah "${cleaned}" berhasil ditambahkan dan disinkronkan.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menambahkan kategori sekolah.');
    } finally {
      setSavingSchoolUnits(false);
    }
  };

  const handleRemoveCustomSchoolUnit = (unitName: string) => {
    if (!isSuperAdmin || isDefaultSchoolUnit(unitName)) return;
    requestConfirm({
      title: 'Konfirmasi Hapus Kategori Sekolah Kustom',
      message: `Hapus unit sekolah kustom "${unitName}" dari daftar pilihan? Data alumni yang sudah menggunakan nama sekolah ini tetap aman.`,
      confirmLabel: 'Ya, Hapus Unit Sekolah',
      tone: 'red',
      onConfirm: async () => {
        setSavingSchoolUnits(true);
        setError('');
        try {
          const nextUnits = customSchoolUnitsList.filter(
            (u) => u.toLowerCase().trim() !== unitName.toLowerCase().trim()
          );
          const res = await adminSaveCustomSchoolUnits(session, nextUnits);
          setSchoolsRevision((v) => v + 1);
          setNotice(res.message);
          setBrandingNotice(`Unit sekolah "${unitName}" berhasil dihapus dari daftar kustom.`);
        } catch (err) {
          setError(err instanceof Error ? err.message : 'Gagal menghapus kategori sekolah.');
        } finally {
          setSavingSchoolUnits(false);
        }
      },
    });
  };

  const handleGenerateAlumniAccounts = (
    targetRecords: AlumniRecord[],
    closePickerOnSuccess = false
  ) => {
    if (!isSuperAdmin) {
      setError('Hanya Super Admin yang berwenang menetapkan Koordinator Alumni dan membuat akun.');
      return;
    }
    const validEmailRecords = targetRecords.filter(
      (a) => a.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(a.email.trim())
    );
    const eligibleRecords = validEmailRecords.filter(
      (a) => !accountByEmailMap.has(a.email.toLowerCase().trim())
    );
    const skippedCount = targetRecords.length - eligibleRecords.length;

    if (eligibleRecords.length === 0) {
      setNotice(
        targetRecords.length > 0
          ? `Seluruh ${targetRecords.length} alumni yang dipilih sudah memiliki akun atau tidak memiliki email valid (otomatis dilewati).`
          : 'Pilih minimal satu alumni yang belum memiliki akun.'
      );
      if (closePickerOnSuccess) setKoordinatorPickerOpen(false);
      return;
    }

    const previewNames =
      eligibleRecords.length === 1
        ? `${eligibleRecords[0].nama_lengkap} (${eligibleRecords[0].unit_sekolah || 'Sekolah Yayasan Tarakanita'})`
        : `${eligibleRecords.length} alumni terpilih`;

    requestConfirm({
      title: 'Konfirmasi Buat Akun Koordinator Alumni',
      message: `Apakah Anda yakin ingin membuat akun Koordinator Alumni untuk ${previewNames}?${skippedCount > 0 ? ` (${skippedCount} data sudah punya akun/email tidak valid akan dilewati.)` : ''}`,
      confirmLabel: eligibleRecords.length === 1 ? 'Ya, Jadikan Koordinator' : `Ya, Buat ${eligibleRecords.length} Akun`,
      tone: 'navy',
      onConfirm: async () => {
        setGeneratingAccounts(true);
        setError('');
        setNotice('');
        try {
          const res = await adminGenerateAccountsFromAlumni(session, eligibleRecords);
          if (res.syncedAt) setLastSyncAtState(res.syncedAt);
          if (res.lastSyncBy) setLastSyncByState(res.lastSyncBy);
          const skipNote = skippedCount > 0 ? ` (${skippedCount} alumni dilewati karena sudah punya akun/email kosong).` : '';
          setNotice(`${res.message}${skipNote}`);
          if (closePickerOnSuccess) {
            setKoordinatorPickerOpen(false);
            setPickerSelectedIds([]);
          }
          await loadDashboard();
          onDataMutated();
        } catch (err) {
          const errMsg = err instanceof Error ? err.message : 'Gagal membuat akun Koordinator alumni.';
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
          setGeneratingAccounts(false);
        }
      },
    });
  };

  const handleOpenKoordinatorPicker = (preselectRecords?: AlumniRecord[]) => {
    if (!isSuperAdmin) return;
    setPickerSearch('');
    setPickerUnit('ALL');
    setPickerAngkatan('ALL');
    setPickerFilterMode('unregistered');
    if (preselectRecords && preselectRecords.length > 0) {
      const eligibleIds = preselectRecords
        .filter((a) => a.email && !accountByEmailMap.has(a.email.toLowerCase().trim()))
        .map((a) => a.id_alumni);
      setPickerSelectedIds(eligibleIds);
    } else {
      setPickerSelectedIds([]);
    }
    setKoordinatorPickerOpen(true);
  };

  const handleToggleAutoSync = async () => {
    if (!isSuperAdmin) return;
    const next = !autoSyncEnabled;
    setAutoSyncState(next);
    if (next) {
      setSecondsToNextSync(600);
    }
    try {
      const res = await adminSetAutoSync(session, next);
      setAutoSyncState(res.enabled);
      setNotice(res.message);
    } catch (err) {
      setAutoSyncState(!next);
      setError(err instanceof Error ? err.message : 'Gagal mengubah pengaturan auto-kirim.');
    }
  };

  useEffect(() => {
    if (!isSuperAdmin || !autoSyncEnabled || !gasConnected) return;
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
  }, [isSuperAdmin, autoSyncEnabled, gasConnected, handleSyncPush]);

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
        sheets_blueprint_minimized: sheetsBlueprintMinimized,
        code_gs_minimized: codeGsMinimized,
        alumni_tools_minimized: alumniToolsMinimized,
        minimized_sheet_tabs: Object.entries(minimizedSheetTabs)
          .filter(([, v]) => Boolean(v))
          .map(([k]) => k),
        alumni_sort_key: alumniSort.key,
        alumni_sort_dir: alumniSort.dir,
        alumni_view_mode: alumniViewMode,
        alumni_layout_mode: alumniLayoutMode,
        users_view_mode: usersViewMode,
        users_layout_mode: usersLayoutMode,
        users_sort_key: usersSort.key,
        users_sort_dir: usersSort.dir,
        blueprint_layout_mode: blueprintLayoutMode,
        app_name: appName,
        app_tagline: appTagline,
        app_creator: DEFAULT_APP_CREATOR,
        logo_url: logoUrl,
        banner_url: bannerUrl,
        spreadsheet_url: getSpreadsheetUrl(),
        gas_url: getGasUrl(),
        custom_school_units: getCustomSchoolUnits(),
        charts_minimized: getChartsMinimizedLocal(),
      },
      source: getGasUrl() ? 'google_sheets' : 'local_demo',
      exportedBy: `${session.user.nama_lengkap} (${formatUserRoleLabel(session.user.role, session.user.unit_sekolah)})`,
      scopeLabel: isSuperAdmin ? 'Seluruh Unit Yayasan Tarakanita' : koordinatorScopeLabel,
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
      setSheetsBlueprintMinimized(getSheetsBlueprintMinimizedLocal());
      setCodeGsMinimized(getCodeGsMinimizedLocal());
      setAlumniToolsMinimized(getAlumniToolsMinimizedLocal());
      setMinimizedSheetTabs(getMinimizedSheetTabsLocal());
      setAlumniSort(getAlumniSortLocal());
      setAlumniViewMode(getAlumniViewModeLocal());
      setAlumniLayoutMode(getAlumniLayoutModeLocal());
      setUsersViewMode(getUsersViewModeLocal());
      setUsersLayoutMode(getUsersLayoutModeLocal());
      setBlueprintLayoutMode(getBlueprintLayoutModeLocal());
      setUsersSort(getUsersSortLocal());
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
    () => scopedAlumniList.filter((a) => selectedIds.includes(a.id_alumni)),
    [scopedAlumniList, selectedIds]
  );

  const pickerFilteredAlumni = useMemo(() => {
    const q = pickerSearch.trim().toLowerCase();
    return scopedAlumniList.filter((a) => {
      if (pickerUnit !== 'ALL' && a.unit_sekolah !== pickerUnit) return false;
      if (pickerAngkatan !== 'ALL' && String(a.angkatan) !== pickerAngkatan) return false;
      const emailKey = String(a.email || '').toLowerCase().trim();
      const hasAcc = Boolean(emailKey && accountByEmailMap.has(emailKey));
      if (pickerFilterMode === 'unregistered' && hasAcc) return false;
      if (pickerFilterMode === 'registered' && !hasAcc) return false;
      if (!q) return true;
      return [a.nama_lengkap, a.unit_sekolah, a.email, String(a.angkatan), a.kota_domisili]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [scopedAlumniList, pickerSearch, pickerUnit, pickerAngkatan, pickerFilterMode, accountByEmailMap]);

  const registeredAlumniCount = useMemo(
    () =>
      scopedAlumniList.filter(
        (a) => a.email && accountByEmailMap.has(a.email.toLowerCase().trim())
      ).length,
    [scopedAlumniList, accountByEmailMap]
  );

  const eligibleAlumniCount = useMemo(
    () =>
      scopedAlumniList.filter(
        (a) =>
          a.email &&
          /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(a.email.trim()) &&
          !accountByEmailMap.has(a.email.toLowerCase().trim())
      ).length,
    [scopedAlumniList, accountByEmailMap]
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

  const toggleSelectUnitGroup = (unitIds: string[]) => {
    if (unitIds.length === 0) return;
    const allSelectedInUnit = unitIds.every((id) => selectedIds.includes(id));
    if (allSelectedInUnit) {
      const unitSet = new Set(unitIds);
      setSelectedIds((prev) => prev.filter((id) => !unitSet.has(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...unitIds])));
    }
  };

  const handleToggleAlumniSort = (key: AlumniSortKey) => {
    const nextDir: 'asc' | 'desc' =
      alumniSort.key === key ? (alumniSort.dir === 'asc' ? 'desc' : 'asc') : 'asc';
    setAlumniSort({ key, dir: nextDir });
    setAlumniSortLocal(key, nextDir);
    void adminSaveSettingsPatch({
      alumni_sort_key: key,
      alumni_sort_dir: nextDir,
    });
  };

  const handleChangeAlumniViewMode = (mode: 'grouped' | 'table') => {
    setAlumniViewMode(mode);
    setAlumniViewModeLocal(mode);
    setAlumniPage(1);
    void adminSaveSettingsPatch({
      alumni_view_mode: mode,
    });
  };

  const handleChangeAlumniLayoutMode = (mode: 'table' | 'card') => {
    setAlumniLayoutMode(mode);
    setAlumniLayoutModeLocal(mode);
    void adminSaveSettingsPatch({
      alumni_layout_mode: mode,
    });
  };

  const handleChangeUsersViewMode = (mode: 'grouped' | 'table') => {
    setUsersViewMode(mode);
    setUsersViewModeLocal(mode);
    setUsersPage(1);
    void adminSaveSettingsPatch({
      users_view_mode: mode,
    });
  };

  const handleChangeUsersLayoutMode = (mode: 'table' | 'card') => {
    setUsersLayoutMode(mode);
    setUsersLayoutModeLocal(mode);
    void adminSaveSettingsPatch({
      users_layout_mode: mode,
    });
  };

  const handleChangeBlueprintLayoutMode = (mode: 'table' | 'card') => {
    setBlueprintLayoutMode(mode);
    setBlueprintLayoutModeLocal(mode);
    void adminSaveSettingsPatch({
      blueprint_layout_mode: mode,
    });
  };

  const handleToggleBlueprintSectionMinimize = () => {
    const next = !sheetsBlueprintMinimized;
    setSheetsBlueprintMinimized(next);
    setSheetsBlueprintMinimizedLocal(next);
    void adminSaveSettingsPatch({
      sheets_blueprint_minimized: next,
    });
  };

  const handleToggleCodeGsMinimize = () => {
    const next = !codeGsMinimized;
    setCodeGsMinimized(next);
    setCodeGsMinimizedLocal(next);
    void adminSaveSettingsPatch({
      code_gs_minimized: next,
    });
  };

  const handleToggleAlumniToolsMinimize = () => {
    const next = !alumniToolsMinimized;
    setAlumniToolsMinimized(next);
    setAlumniToolsMinimizedLocal(next);
    void adminSaveSettingsPatch({
      alumni_tools_minimized: next,
    });
  };

  const handleToggleSingleSheetMinimize = (tabName: string) => {
    const nextMap = { ...minimizedSheetTabs };
    if (nextMap[tabName]) {
      delete nextMap[tabName];
    } else {
      nextMap[tabName] = true;
    }
    setMinimizedSheetTabs(nextMap);
    setMinimizedSheetTabsLocal(nextMap);
    const serialized = Object.entries(nextMap)
      .filter(([, v]) => Boolean(v))
      .map(([k]) => k)
      .join(',');
    void adminSaveSettingsPatch({
      minimized_sheet_tabs: serialized,
    });
  };

  const handleSetAllSheetTabsMinimized = (minimizeAll: boolean) => {
    const nextMap: Record<string, boolean> = {};
    if (minimizeAll) {
      SHEETS_BLUEPRINT.forEach((s) => {
        nextMap[s.tabName] = true;
      });
    }
    setMinimizedSheetTabs(nextMap);
    setMinimizedSheetTabsLocal(nextMap);
    const serialized = Object.entries(nextMap)
      .filter(([, v]) => Boolean(v))
      .map(([k]) => k)
      .join(',');
    void adminSaveSettingsPatch({
      minimized_sheet_tabs: serialized,
    });
  };

  const handleToggleUsersSort = (key: UserSortKey) => {
    setUsersPage(1);
    const nextDir: 'asc' | 'desc' =
      usersSort.key === key ? (usersSort.dir === 'asc' ? 'desc' : 'asc') : 'asc';
    setUsersSort({ key, dir: nextDir });
    setUsersSortLocal(key, nextDir);
    void adminSaveSettingsPatch({
      users_sort_key: key,
      users_sort_dir: nextDir,
    });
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
    setError('');
    try {
      const res = await adminAddAgendaCategory(session, cleaned);
      if (applyToForm) {
        setAgendaForm((prev) => ({ ...prev, kategori: cleaned }));
        setModalNewCategoryInput('');
      } else {
        setNewCategoryInput('');
      }
      setAgendaCategoryItems(res.categoryItems);
      setCategoryRefreshTick((t) => t + 1);
      setNotice(res.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menambahkan kategori agenda.');
    }
  };

  const handleApproveAgendaCategory = (catName: string, nextStatus: StatusPersetujuan) => {
    if (!isSuperAdmin) return;
    const isApprove = nextStatus === 'Disetujui';
    requestConfirm({
      title: isApprove ? 'Konfirmasi Persetujuan Kategori' : 'Konfirmasi Penolakan Kategori',
      message: isApprove
        ? `Setujui kategori agenda "${catName}" untuk dipakai pada pengumuman?`
        : `Tolak kategori agenda "${catName}"?`,
      confirmLabel: isApprove ? 'Ya, Setujui' : 'Ya, Tolak',
      tone: isApprove ? 'emerald' : 'red',
      onConfirm: async () => {
        setApprovingCatName(catName);
        setError('');
        try {
          const res = await adminApproveAgendaCategory(session, catName, nextStatus);
          setAgendaCategoryItems(res.categoryItems);
          setCategoryRefreshTick((t) => t + 1);
          setNotice(res.message);
          onDataMutated();
        } catch (err) {
          setError(err instanceof Error ? err.message : 'Gagal memproses persetujuan kategori.');
        } finally {
          setApprovingCatName(null);
        }
      },
    });
  };

  const handleRemoveAgendaCategory = (categoryName: string) => {
    requestConfirm({
      title: 'Konfirmasi Hapus Kategori Agenda',
      message: `Yakin ingin menghapus kategori kustom "${categoryName}"?`,
      confirmLabel: 'Ya, Hapus Kategori',
      tone: 'red',
      onConfirm: async () => {
        setError('');
        try {
          if (agendaForm.kategori === categoryName) {
            setAgendaForm((prev) => ({ ...prev, kategori: DEFAULT_AGENDA_CATEGORIES[0] }));
          }
          const res = await adminDeleteAgendaCategory(session, categoryName);
          setCategoryRefreshTick((t) => t + 1);
          setNotice(res.message);
          await loadDashboard();
        } catch (err) {
          setError(err instanceof Error ? err.message : 'Gagal menghapus kategori agenda.');
        }
      },
    });
  };

  const [pdfColumnModalOpen, setPdfColumnModalOpen] = useState(false);
  const [pdfTargetRecords, setPdfTargetRecords] = useState<AlumniRecord[]>([]);
  const [pdfTargetLabel, setPdfTargetLabel] = useState('');
  const [pdfUnitFilter, setPdfUnitFilter] = useState<string>(() =>
    hasUnitRestriction ? userUnitScope : 'ALL'
  );
  const [selectedPdfColumns, setSelectedPdfColumns] = useState<string[]>(() =>
    getPdfExportColumns()
  );

  const effectivePdfUnit = hasUnitRestriction ? userUnitScope : pdfUnitFilter;
  const effectivePdfRecords = useMemo(() => {
    if (!effectivePdfUnit || effectivePdfUnit === 'ALL') return pdfTargetRecords;
    const normTarget = effectivePdfUnit.replace(/\s+/g, ' ').trim().toLowerCase();
    return pdfTargetRecords.filter(
      (r) => String(r.unit_sekolah || '').replace(/\s+/g, ' ').trim().toLowerCase() === normTarget
    );
  }, [pdfTargetRecords, effectivePdfUnit]);

  const handleBulkExportPdf = () => {
    if (selectedRecords.length === 0) return;
    setPdfTargetRecords(selectedRecords);
    setPdfTargetLabel(`Terpilih-${selectedRecords.length}`);
    setPdfUnitFilter(
      hasUnitRestriction ? userUnitScope : filterSekolah !== 'ALL' ? filterSekolah : 'ALL'
    );
    setPdfColumnModalOpen(true);
  };

  const handleExportFilteredPdf = () => {
    setPdfTargetRecords(sortedAlumni);
    setPdfTargetLabel(activeFilterLabel);
    setPdfUnitFilter(
      hasUnitRestriction ? userUnitScope : filterSekolah !== 'ALL' ? filterSekolah : 'ALL'
    );
    setPdfColumnModalOpen(true);
  };

  const handleConfirmPdfExport = async () => {
    if (effectivePdfRecords.length === 0) {
      setError(`Tidak ada data alumni pada unit "${effectivePdfUnit}" untuk dicetak ke PDF.`);
      return;
    }
    setPdfColumnModalOpen(false);
    setPdfExportColumnsLocal(selectedPdfColumns);
    void adminSaveSettingsPatch({ pdf_export_columns: selectedPdfColumns.join(',') });
    const exportLabel =
      effectivePdfUnit && effectivePdfUnit !== 'ALL'
        ? pdfTargetLabel.toLowerCase().includes(effectivePdfUnit.toLowerCase())
          ? pdfTargetLabel
          : `${effectivePdfUnit}-${pdfTargetLabel}`
        : pdfTargetLabel;
    try {
      await exportAlumniToPdf(effectivePdfRecords, exportLabel, selectedPdfColumns);
      setNotice(
        `Laporan PDF A4 (${effectivePdfRecords.length} alumni${
          effectivePdfUnit && effectivePdfUnit !== 'ALL' ? ` · ${effectivePdfUnit}` : ''
        }) berhasil diunduh & preferensi kolom disimpan.`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal membuat file Laporan PDF.');
    }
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

  const handleSaveBatchEdit = (e: FormEvent) => {
    e.preventDefault();
    if (selectedIds.length === 0) return;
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

    if (Object.keys(patch).length === 0) {
      setError('Pilih minimal satu kolom yang ingin diubah sebelum menyimpan Bulk Edit.');
      return;
    }

    const isUnverifyBatch = patch.status_verifikasi === 'Menunggu Verifikasi';
    if (isUnverifyBatch && protectedInSelection.length === selectedIds.length && Object.keys(patch).length === 1) {
      setError('Data alumni terpilih tertaut dengan akun aktif Anda sehingga dilindungi dari unverifikasi.');
      return;
    }

    requestConfirm({
      title: 'Konfirmasi Bulk Edit Data Alumni',
      message: `Apakah Anda yakin ingin menerapkan perubahan pada ${selectedIds.length} data alumni terpilih?${
        isUnverifyBatch && protectedInSelection.length > 0
          ? ` (${protectedInSelection.length} data akun aktif Anda otomatis dilindungi dan tidak akan di-unverifikasi.)`
          : ''
      }`,
      confirmLabel: `Ya, Terapkan ke ${selectedIds.length} Alumni`,
      tone: 'navy',
      onConfirm: async () => {
        setBatchSaving(true);
        setError('');
        try {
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
      },
    });
  };

  const confirmBatchDeleteAlumni = async () => {
    if (selectedIds.length === 0) return;
    setBatchDeleting(true);
    setError('');
    try {
      const idsToDelete = selectedIds.filter((id) => {
        const item = alumniList.find((a) => a.id_alumni === id);
        return item ? !isCurrentSessionAlumni(item) : true;
      });

      if (idsToDelete.length === 0) {
        setError('Data alumni terpilih merupakan akun aktif Anda yang otomatis dilindungi dari penghapusan.');
        setBatchDeleteConfirmOpen(false);
        setBatchDeleting(false);
        return;
      }

      const protectedCount = selectedIds.length - idsToDelete.length;
      const deletedCount = await adminBatchDeleteAlumni(session, idsToDelete);
      if (protectedCount > 0) {
        setNotice(
          `${deletedCount} data alumni terpilih berhasil dihapus. ${protectedCount} data alumni akun aktif Anda otomatis dilindungi.`
        );
      } else {
        setNotice(`${deletedCount} data alumni terpilih berhasil dihapus secara massal.`);
      }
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

  const handleLogoFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('File logo harus berupa gambar (PNG, JPG, SVG, atau WebP).');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Ukuran file logo maksimal 5 MB.');
      return;
    }
    try {
      const fitted = await fitAndCompressImageFileToDataUrl(file, {
        targetWidth: 256,
        targetHeight: 256,
        maxWidth: 256,
        maxHeight: 256,
        fitMode: 'contain',
        preferPng: true,
        maxChars: 42000,
        label: 'logo aplikasi',
      });
      setInputLogoUrl(fitted.dataUrl);
      setLogoFitInfo(fitted.adjustmentNote);
      setBrandingNotice(
        `${fitted.adjustmentNote} Klik "Simpan Pengaturan Tampilan" untuk menyimpan ke database.`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memproses file logo.');
    }
  };

  const handleBannerFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('File banner harus berupa gambar (JPG, PNG, atau WebP).');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Ukuran file banner maksimal 5 MB.');
      return;
    }
    try {
      const fitted = await fitAndCompressImageFileToDataUrl(file, {
        targetWidth: 1200,
        targetHeight: 450,
        fitMode: 'cover',
        preferPng: false,
        maxChars: 42000,
        label: 'gambar banner',
      });
      setInputBannerUrl(fitted.dataUrl);
      setBannerFitInfo(fitted.adjustmentNote);
      setBrandingNotice(
        `${fitted.adjustmentNote} Klik "Simpan Pengaturan Tampilan" untuk menyimpan ke database.`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memproses file banner.');
    }
  };

  const handleAlumniPhotoFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('File foto profil harus berupa gambar (JPG, PNG, atau WebP).');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Ukuran file foto profil maksimal 5 MB.');
      return;
    }
    try {
      const fitted = await fitAndCompressImageFileToDataUrl(file, {
        targetWidth: 400,
        targetHeight: 400,
        fitMode: 'cover',
        preferPng: false,
        maxChars: 42000,
        label: 'foto profil',
      });
      setEditingAlumni((prev) => (prev ? { ...prev, foto_url: fitted.dataUrl } : prev));
      setAlumniPhotoFitInfo(fitted.adjustmentNote);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memproses foto profil.');
    }
  };

  const handleAgendaImageFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('File poster agenda harus berupa gambar (JPG, PNG, atau WebP).');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Ukuran file poster agenda maksimal 5 MB.');
      return;
    }
    try {
      const fitted = await fitAndCompressImageFileToDataUrl(file, {
        targetWidth: 960,
        targetHeight: 540,
        fitMode: 'cover',
        preferPng: false,
        maxChars: 42000,
        label: 'poster agenda',
      });
      setAgendaForm((prev) => ({ ...prev, gambar: fitted.dataUrl }));
      setAgendaImageFitInfo(fitted.adjustmentNote);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memproses gambar poster agenda.');
    }
  };

  const handleSaveBranding = () => {
    requestConfirm({
      title: 'Konfirmasi Simpan Pengaturan Tampilan',
      message: 'Apakah Anda yakin ingin menyimpan dan menerapkan perubahan branding, logo, nama, banner, serta tata letak aplikasi ke database?',
      confirmLabel: 'Ya, Simpan Pengaturan',
      tone: 'navy',
      onConfirm: async () => {
        setBrandingSaving(true);
        setError('');
        const finalName = inputAppName.trim() || DEFAULT_APP_NAME;
        const finalTagline = inputAppTagline.trim() || DEFAULT_APP_TAGLINE;
        const finalLogo = inputLogoUrl.trim();
        const finalBanner = inputBannerUrl.trim() || DEFAULT_BANNER_URL;

        updateBranding({
          appName: finalName,
          appTagline: finalTagline,
          appCreator: DEFAULT_APP_CREATOR,
          logoUrl: finalLogo,
          bannerUrl: finalBanner,
        });

        const minTabsStr = Object.entries(minimizedSheetTabs)
          .filter(([, v]) => Boolean(v))
          .map(([k]) => k)
          .join(',');

        try {
          const res = await adminSaveSettingsPatch(
            {
              app_name: finalName,
              app_tagline: finalTagline,
              app_creator: DEFAULT_APP_CREATOR,
              app_logo_url: finalLogo,
              app_banner_url: finalBanner,
              theme_mode: getThemeModeLocal(),
              default_direktori_view: getDirektoriGroupByUnit() ? 'grouped' : 'list',
              pdf_export_columns: selectedPdfColumns.join(','),
              alumni_view_mode: alumniViewMode,
              alumni_layout_mode: alumniLayoutMode,
              alumni_sort_key: alumniSort.key,
              alumni_sort_dir: alumniSort.dir,
              users_view_mode: usersViewMode,
              users_layout_mode: usersLayoutMode,
              users_sort_key: usersSort.key,
              users_sort_dir: usersSort.dir,
              blueprint_layout_mode: blueprintLayoutMode,
              sheets_blueprint_minimized: sheetsBlueprintMinimized,
              code_gs_minimized: codeGsMinimized,
              alumni_tools_minimized: alumniToolsMinimized,
              minimized_sheet_tabs: minTabsStr,
              email_notif_enabled: emailNotifEnabled,
              auto_sync_10m: autoSyncEnabled,
              custom_school_units: JSON.stringify(getCustomSchoolUnits()),
              charts_minimized: JSON.stringify(getChartsMinimizedLocal()),
            },
            { throwOnError: true }
          );
          if (res.savedToDb) {
            setNotice('Seluruh pengaturan tampilan, tata letak & gambar berhasil disimpan permanen ke Database Google Sheets!');
            setBrandingNotice('Pengaturan tampilan & gambar berhasil diterapkan dan disimpan ke Database Google Sheets!');
          } else {
            setNotice('Pengaturan tampilan & gambar berhasil disimpan di penyimpanan lokal (Mode Demo).');
            setBrandingNotice('Pengaturan tampilan & gambar berhasil disimpan secara lokal (Mode Demo).');
          }
        } catch (err) {
          const msg =
            err instanceof Error
              ? err.message
              : 'Gagal menyinkronkan pengaturan tampilan ke Database Google Sheets.';
          setError(`Tersimpan di browser lokal, namun gagal sinkron ke Google Sheets: ${msg}`);
        } finally {
          setBrandingSaving(false);
        }
      },
    });
  };

  const handleResetBranding = () => {
    requestConfirm({
      title: 'Konfirmasi Reset Tampilan Default',
      message: 'Kembalikan logo, nama, tagline, dan gambar banner dashboard ke pengaturan awal resmi Yayasan Tarakanita?',
      confirmLabel: 'Ya, Reset ke Default',
      tone: 'amber',
      onConfirm: async () => {
        resetBranding();
        setInputAppName(DEFAULT_APP_NAME);
        setInputAppTagline(DEFAULT_APP_TAGLINE);
        setInputLogoUrl(DEFAULT_LOGO_URL);
        setInputBannerUrl(DEFAULT_BANNER_URL);
        setLogoFitInfo('');
        setBannerFitInfo('');
        try {
          await adminSaveSettingsPatch(
            {
              app_name: DEFAULT_APP_NAME,
              app_tagline: DEFAULT_APP_TAGLINE,
              app_creator: DEFAULT_APP_CREATOR,
              app_logo_url: '',
              app_banner_url: '',
            },
            { throwOnError: true }
          );
          setNotice('Pengaturan tampilan berhasil dikembalikan ke default Tarakanita dan disimpan ke Database.');
        } catch {
          setNotice('Pengaturan tampilan berhasil dikembalikan ke default Tarakanita secara lokal.');
        }
        setBrandingNotice('Tampilan berhasil dikembalikan ke default bawaan sistem.');
      },
    });
  };

  const handleDownloadExcelTemplate = () => {
    try {
      downloadExcelTemplate();
      setNotice('Template Excel Alumni (beserta sheet referensi unit sekolah) berhasil diunduh.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengunduh template Excel.');
    }
  };

  const handleDownloadDatabaseTemplate = () => {
    try {
      downloadDatabaseTemplateXlsx(spreadsheetUrlInput, gasUrlInput);
      setNotice('Template Database 5 tab Google Sheets (.xlsx) berhasil diunduh.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengunduh template database.');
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
      const scopedImports = isSuperAdmin
        ? res.importedRecords
        : res.importedRecords.filter((item) => isAlumniInUserScope(item, session.user));

      if (scopedImports.length === 0) {
        throw new Error(
          isSuperAdmin
            ? 'Tidak ada data alumni valid yang ditemukan di dalam file Excel.'
            : `Tidak ada data alumni sesuai cakupan (${koordinatorScopeLabel}) yang valid di dalam file Excel.`
        );
      }

      const importRes = await adminImportAlumni(session, scopedImports);
      const syncMsg = importRes.syncedToDatabase
        ? ` Berhasil dikirim langsung ke Database Google Sheets (${importRes.addedCount} baru, ${importRes.updatedCount} diperbarui).`
        : ' (Tersimpan lokal karena Database Google Sheets belum terhubung).';

      setNotice(
        `Impor Excel berhasil! Memproses ${scopedImports.length} alumni${!isSuperAdmin ? ` (khusus ${koordinatorScopeLabel})` : ''} (${res.duplicateCount} duplikat digabung).${res.errors.length > 0 ? ` Catatan: ${res.errors.length} baris dilewati.` : ''}${syncMsg}`
      );
      await loadDashboard();
      onDataMutated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memproses file Excel alumni.');
    } finally {
      setUploadingExcel(false);
    }
  };

  const verifiedCount = scopedAlumniList.filter((a) => a.status_verifikasi === 'Terverifikasi').length;
  const studyingCount = scopedAlumniList.filter((a) => a.status_studi !== 'Tidak Kuliah').length;
  const workingCount = scopedAlumniList.filter(
    (a) => a.status_aktivitas === 'Bekerja' || a.status_aktivitas === 'Wirausaha'
  ).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Hidden file pickers for logo, banner, profile photo, agenda poster, and excel upload */}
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
        ref={alumniPhotoFileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
        onChange={handleAlumniPhotoFileChange}
        className="hidden"
      />
      <input
        ref={agendaImageFileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
        onChange={handleAgendaImageFileChange}
        className="hidden"
      />
      <input
        ref={excelUploadInputRef}
        type="file"
        accept=".xlsx,.xls,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel"
        onChange={handleSelectExcelFile}
        className="hidden"
      />

      {/* Workspace Tabs — diletakkan di atas banner dashboard pengurus */}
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
          className={`min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 inline-flex items-center gap-2 cursor-pointer transition-colors ${
            activeTab === 'agenda'
              ? 'bg-[#0A2463] dark:bg-[#3E92CC] text-white dark:text-slate-950'
              : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:text-[#0A2463] dark:hover:text-white'
          }`}
        >
          <span>Kelola Agenda Reuni</span>
          {isSuperAdmin && pendingAgendaApprovalsCount > 0 && (
            <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-[#F4B400] text-[#0A2463]">
              {pendingAgendaApprovalsCount} Usulan
            </span>
          )}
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
        {isSuperAdmin && (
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
        )}
        {isSuperAdmin && (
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
        )}
      </div>



      {/* Banner Terpadu: Header Pengurus, Akun Login & Sinkronisasi Database */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        {/* Bagian Atas: Identitas Dashboard, Akun Login & Kontrol Sesi */}
        <div className="bg-gradient-to-r from-[#0A2463] to-[#3E92CC] text-white p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-white/15 flex items-center justify-center font-bold text-base shrink-0">
              👤
            </div>
            <div className="min-w-0">
              <p className="text-[11px] text-sky-200 font-semibold uppercase tracking-wider">
                Dashboard Pengurus {appName} · Sedang Login
              </p>
              <h2 className="font-display text-lg sm:text-xl font-bold text-white mt-0.5 break-words">
                {session.user.nama_lengkap}{' '}
                <span className="text-xs sm:text-sm font-normal text-sky-100/90">
                  ({session.user.email})
                </span>
              </h2>
              <p className="text-xs text-sky-100/90 mt-1">
                Peran:{' '}
                <strong className="text-[#F4B400]">
                  {formatUserRoleLabel(session.user.role, session.user.unit_sekolah)}
                </strong>{' '}
                · Cakupan:{' '}
                <strong className="text-white">
                  {session.user.unit_sekolah && session.user.unit_sekolah !== 'ALL'
                    ? `${session.user.unit_sekolah} (Semua Angkatan)`
                    : 'Seluruh Unit Sekolah & Angkatan 1 s.d. 22'}
                </strong>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <span className="text-xs bg-white/15 px-3 py-1.5 rounded-xl border border-white/25 font-medium">
              {isSuperAdmin ? 'Akses Penuh Super Admin' : `Akses Khusus ${userUnitScope || 'Semua Sekolah'}`}
            </span>
            <button
              type="button"
              onClick={loadDashboard}
              className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-xs font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer transition-colors"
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
              className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-slate-950/60 hover:bg-slate-950/80 border border-white/15 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Keluar</span>
            </button>
          </div>
        </div>

        {/* Bagian Bawah: Bar Kontrol Sinkronisasi Database & Notifikasi Email 1 Baris */}
        {isSuperAdmin ? (
          <div className="px-5 py-3 sm:px-6 flex flex-wrap lg:flex-nowrap items-center justify-between gap-2.5 border-t border-slate-200 dark:border-slate-800">
            <div className="flex flex-wrap items-center gap-2.5 min-w-0">
              <button
                type="button"
                disabled={syncingPush || !gasConnected}
                onClick={() => handleSyncPush(false)}
                className="w-10 h-10 rounded-xl bg-[#0A2463] hover:bg-[#071947] dark:bg-[#3E92CC] dark:hover:bg-sky-400 text-white dark:text-slate-950 inline-flex items-center justify-center cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transition-colors shrink-0"
                title={syncingPush ? 'Mengirim data ke Database...' : 'Kirim Data Ke Database'}
                aria-label={syncingPush ? 'Mengirim data ke Database' : 'Kirim Data Ke Database'}
              >
                {syncingPush ? (
                  <Loader2 className="w-4 h-4 animate-spin text-[#F4B400] dark:text-[#0A2463]" />
                ) : (
                  <CloudUpload className="w-4 h-4 text-[#F4B400] dark:text-[#0A2463]" />
                )}
              </button>

              <button
                type="button"
                disabled={syncingPull || !gasConnected}
                onClick={handleSyncPull}
                className="w-10 h-10 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 hover:border-[#3E92CC] text-[#0A2463] dark:text-sky-100 inline-flex items-center justify-center cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transition-colors shrink-0"
                title={syncingPull ? 'Menarik data dari Database...' : 'Tarik Data Dari Database'}
                aria-label={syncingPull ? 'Menarik data dari Database' : 'Tarik Data Dari Database'}
              >
                {syncingPull ? (
                  <Loader2 className="w-4 h-4 animate-spin text-[#3E92CC]" />
                ) : (
                  <CloudDownload className="w-4 h-4 text-[#3E92CC]" />
                )}
              </button>

              <button
                type="button"
                onClick={handleToggleAutoSync}
                className={`min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors tabular-nums whitespace-nowrap shrink-0 ${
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
                <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
                  Sinkron terakhir:{' '}
                  {new Date(lastSyncAt).toLocaleTimeString('id-ID', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                  {lastSyncBy ? ` · oleh ${lastSyncBy}` : ''}
                </span>
              )}
            </div>

            {/* Toggle Notifikasi Email Alumni Baru (sebaris di paling kanan) */}
            <div className="flex items-center gap-2 ml-auto shrink-0 whitespace-nowrap">
              <div className="flex items-center gap-1.5 text-xs">
                {emailNotifEnabled ? (
                  <Bell className="w-3.5 h-3.5 text-[#3E92CC] shrink-0" />
                ) : (
                  <BellOff className="w-3.5 h-3.5 text-slate-400 shrink-0" />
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
                className={`min-h-[34px] px-3 py-1 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors disabled:opacity-60 whitespace-nowrap ${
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
        ) : (
          <div className="px-5 py-3.5 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2.5 text-xs">
              <div
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border font-semibold ${
                  autoSyncEnabled && gasConnected
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
                    : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                <Timer className="w-3.5 h-3.5" />
                <span>
                  Info Auto-Kirim Database: {autoSyncEnabled && gasConnected ? 'Aktif (Setiap 10 Menit oleh Super Admin)' : 'Nonaktif'}
                </span>
              </div>
            </div>
            {lastSyncAt && (
              <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                Sinkron database terakhir:{' '}
                {new Date(lastSyncAt).toLocaleTimeString('id-ID', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
                {lastSyncBy ? ` · oleh ${lastSyncBy}` : ''}
              </span>
            )}
          </div>
        )}
      </div>

      {!gasConnected && (
        <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/70 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs sm:text-sm text-amber-950 dark:text-amber-100">
            <p className="font-bold">
              Mode Simulasi Lokal Aktif — Google Apps Script (GS) Belum Terhubung
            </p>
            <p className="text-xs text-amber-800 dark:text-amber-200/90 mt-0.5">
              {isSuperAdmin ? (
                <>
                  Anda sudah bisa mengakses seluruh menu Admin. Masukkan <strong>Link Web App GS</strong> &amp; <strong>Link Google Spreadsheet</strong> di tab <em>Database</em> untuk mengaktifkan tombol Kirim Data Ke Database &amp; Tarik Data Dari Database.
                </>
              ) : (
                <>
                  Aplikasi berjalan dalam mode simulasi lokal khusus {koordinatorScopeLabel}. Hubungi Super Admin apabila diperlukan sinkronisasi dengan Database Google Sheets.
                </>
              )}
            </p>
          </div>
          {isSuperAdmin && (
            <button
              type="button"
              onClick={() => setActiveTab('blueprint')}
              className="min-h-[38px] px-4 py-2 rounded-xl bg-[#0A2463] dark:bg-[#F4B400] text-white dark:text-[#0A2463] text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
            >
              Atur Link GS
            </button>
          )}
        </div>
      )}

      {notice && (
        <div
          role="status"
          aria-live="polite"
          className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/70 text-emerald-800 dark:text-emerald-200 text-xs sm:text-sm font-medium px-4 py-3 rounded-xl flex items-center justify-between gap-3"
        >
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice('')}
            className="text-xs underline shrink-0 cursor-pointer tabular-nums"
          >
            Tutup ({noticeSecondsLeft}d)
          </button>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/70 text-red-800 dark:text-red-200 text-xs sm:text-sm font-medium px-4 py-3 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <span>{error}</span>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {isSuperAdmin && gasConnected && (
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
              className="text-xs underline cursor-pointer tabular-nums"
            >
              Tutup ({errorSecondsLeft}d)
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
                {isSuperAdmin
                  ? 'Alumni mengisi data diri secara mandiri dari seluruh angkatan & unit sekolah, lalu menunggu konfirmasi Super Admin atau Koordinator Alumni sekolah asal agar terbit di Direktori Publik.'
                  : hasUnitRestriction
                    ? `Menampilkan seluruh pendaftar alumni dari sekolah asal ${userUnitScope} (lintas semua angkatan) yang menunggu konfirmasi Anda. Data sekolah lain disembunyikan.`
                    : `Menampilkan pendaftar alumni ${koordinatorScopeLabel} yang menunggu konfirmasi Anda.`}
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
                            `Salam Tarakanita! ✨ Halo Kak ${item.nama_panggilan || item.nama_lengkap}, data pendaftaran alumni Anda di ALSTAR (Alumni Sekolah Tarakanita) ${item.unit_sekolah || 'Sekolah Yayasan Tarakanita'} (ID: ${item.id_alumni}) telah RESMI DIKONFIRMASI & DIVERIFIKASI oleh Pengurus. Profil Anda kini aktif di Direktori Publik. Terima kasih!`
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
          {!isSuperAdmin && (
            <div className="bg-sky-50/80 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800/70 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#0A2463] text-white flex items-center justify-center shrink-0 mt-0.5">
                  <Building2 className="w-4 h-4 text-[#F4B400]" />
                </div>
                <div>
                  <h3 className="font-display text-sm sm:text-base font-bold text-[#0A2463] dark:text-sky-100">
                    Data Alumni Berbasis Unit Sekolah ({koordinatorScopeLabel})
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">
                    {hasUnitRestriction
                      ? `Akun Koordinator Anda berfokus pada unit ${userUnitScope} untuk seluruh angkatan (Angkatan 1–22). Data dari unit sekolah lain otomatis disembunyikan.`
                      : `Menampilkan data alumni sesuai cakupan ${koordinatorScopeLabel}.`}
                  </p>
                </div>
              </div>
              <span className="text-xs font-bold px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-sky-200 dark:border-sky-800 text-[#0A2463] dark:text-sky-200 tabular-nums shrink-0">
                {scopedAlumniList.length} Alumni Unit
              </span>
            </div>
          )}

          {/* Summary KPI Row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isSuperAdmin ? 'Total Alumni' : `Alumni (${koordinatorScopeLabel})`}
              </p>
              <p className="mt-1 font-display text-2xl font-bold text-[#0A2463] dark:text-sky-100 tabular-nums">
                {scopedAlumniList.length}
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
            alumni={scopedAlumniList}
            compact
            hideEmptyUnitsToggle={hasUnitRestriction}
            scopeNote={
              !isSuperAdmin
                ? hasUnitRestriction
                  ? `Cakupan khusus unit ${userUnitScope} — seluruh angkatan (unit sekolah lain disembunyikan)`
                  : `Cakupan khusus ${koordinatorScopeLabel}`
                : undefined
            }
            onSelectAngkatan={(akt) => {
              if (!hasAngkatanRestriction) setFilterAngkatan(String(akt));
            }}
            onSelectUnit={(unit) => {
              if (!hasUnitRestriction) setFilterSekolah(unit);
            }}
            onSelectBidang={(bidang) => setSearch(bidang)}
          />

          {/* Filters & Export Toolbar */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#0A2463] dark:text-sky-100">
                <Filter className="w-3.5 h-3.5 text-[#3E92CC]" />
                <span>Filter Data Alumni</span>
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                  ({filteredAlumni.length} data)
                </span>
              </div>
              <button
                type="button"
                onClick={handleToggleAlumniToolsMinimize}
                aria-expanded={!alumniToolsMinimized}
                className="min-h-[32px] px-3 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 hover:border-[#3E92CC] text-[11px] font-semibold text-[#0A2463] dark:text-sky-200 inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                title={
                  alumniToolsMinimized
                    ? 'Tampilkan alat Ekspor Laporan, Upload Excel, dan Generator Akun Koordinator'
                    : 'Minimize alat Ekspor & Impor (sisakan filter saja)'
                }
              >
                {alumniToolsMinimized ? (
                  <>
                    <ChevronDown className="w-3.5 h-3.5" />
                    <span>
                      Tampilkan Alat Ekspor &amp; Impor{isSuperAdmin ? ' / Koordinator' : ''}
                    </span>
                  </>
                ) : (
                  <>
                    <ChevronUp className="w-3.5 h-3.5" />
                    <span>Minimize (Sisakan Filter)</span>
                  </>
                )}
              </button>
            </div>

            <div
              className={`grid grid-cols-1 sm:grid-cols-2 ${
                !hasAngkatanRestriction ? 'lg:grid-cols-5' : 'lg:grid-cols-4'
              } gap-3`}
            >
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari nama, sekolah, email, kota..."
                className="min-h-[42px] px-3.5 text-sm bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-[#3E92CC]"
              />

              <select
                disabled={hasUnitRestriction}
                value={hasUnitRestriction ? userUnitScope : filterSekolah}
                onChange={(e) => setFilterSekolah(e.target.value)}
                className="min-h-[42px] px-3 text-sm bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-[#3E92CC] disabled:opacity-75"
              >
                {hasUnitRestriction ? (
                  <option value={userUnitScope}>{userUnitScope}</option>
                ) : (
                  <>
                    <option value="ALL">
                      {isSuperAdmin ? 'Semua Unit Sekolah Tarakanita' : 'Semua Unit Sekolah'}
                    </option>
                    {sekolahOptions.map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </>
                )}
              </select>

              {!hasAngkatanRestriction && (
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
                <option value="Terverifikasi">Sudah Terverifikasi</option>
                <option value="Menunggu Verifikasi">Belum Terverifikasi</option>
              </select>
            </div>

            {/* Menu Filter Status Verifikasi */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Menu filter status verifikasi alumni">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 mr-1">
                  Filter Status Verifikasi:
                </span>
                <button
                  type="button"
                  onClick={() => setFilterStatus('ALL')}
                  aria-pressed={filterStatus === 'ALL'}
                  className={`min-h-[34px] px-3 py-1 rounded-xl text-xs font-semibold border inline-flex items-center gap-1.5 cursor-pointer transition-colors tabular-nums ${
                    filterStatus === 'ALL'
                      ? 'bg-[#0A2463] dark:bg-[#3E92CC] border-[#0A2463] dark:border-[#3E92CC] text-white dark:text-slate-950 shadow-2xs'
                      : 'bg-[#F8FAFC] dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#3E92CC]'
                  }`}
                >
                  <span>Semua Status</span>
                  <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${filterStatus === 'ALL' ? 'bg-white/20 text-white dark:bg-slate-900/20 dark:text-slate-950' : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200'}`}>
                    {statusFilterCounts.all}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setFilterStatus('Terverifikasi')}
                  aria-pressed={filterStatus === 'Terverifikasi'}
                  className={`min-h-[34px] px-3 py-1 rounded-xl text-xs font-semibold border inline-flex items-center gap-1.5 cursor-pointer transition-colors tabular-nums ${
                    filterStatus === 'Terverifikasi'
                      ? 'bg-emerald-600 border-emerald-600 text-white shadow-2xs'
                      : 'bg-emerald-50/70 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>Sudah Terverifikasi</span>
                  <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${filterStatus === 'Terverifikasi' ? 'bg-white/20 text-white' : 'bg-emerald-200/80 dark:bg-emerald-900 text-emerald-900 dark:text-emerald-200'}`}>
                    {statusFilterCounts.verified}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setFilterStatus('Menunggu Verifikasi')}
                  aria-pressed={filterStatus === 'Menunggu Verifikasi'}
                  className={`min-h-[34px] px-3 py-1 rounded-xl text-xs font-semibold border inline-flex items-center gap-1.5 cursor-pointer transition-colors tabular-nums ${
                    filterStatus === 'Menunggu Verifikasi'
                      ? 'bg-amber-600 border-amber-600 text-white shadow-2xs'
                      : 'bg-amber-50/70 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 hover:bg-amber-100'
                  }`}
                >
                  <Clock className="w-3.5 h-3.5 shrink-0" />
                  <span>Belum Terverifikasi</span>
                  <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${filterStatus === 'Menunggu Verifikasi' ? 'bg-white/20 text-white' : 'bg-amber-200/80 dark:bg-amber-900 text-amber-900 dark:text-amber-200'}`}>
                    {statusFilterCounts.unverified}
                  </span>
                </button>
              </div>
            </div>

            {!alumniToolsMinimized && (
              <>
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

              {/* Fitur Pilih Koordinator & Generate Akun Alumni (Eksklusif Super Admin, Skip jika sudah punya akun) */}
              {isSuperAdmin && (
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-gradient-to-r from-sky-50 to-indigo-50/50 dark:from-sky-950/40 dark:to-indigo-950/30 p-4 rounded-xl border border-sky-200 dark:border-sky-800/70">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold text-[#0A2463] dark:text-sky-100 uppercase tracking-wider flex items-center gap-1.5">
                        <KeyRound className="w-4 h-4 text-[#3E92CC]" />
                        <span>Pilih Koordinator &amp; Generate Akun Alumni</span>
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-900 text-emerald-800 dark:text-emerald-200">
                        {registeredAlumniCount} Sudah Jadi Koordinator / Punya Akun
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-sky-100 dark:bg-sky-900 text-[#0A2463] dark:text-sky-200">
                        {eligibleAlumniCount} Belum Punya Akun
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
                      Pilih siapa saja alumni yang diangkat menjadi <strong>Koordinator Alumni (&lt;Nama Sekolah&gt;)</strong> dari data alumni. Alumni yang bertanda <strong>Sudah Punya Akun</strong> (Koordinator Alumni / Super Admin) <strong>otomatis dilewati</strong>. Sandi awal akun baru: <code className="font-mono font-semibold text-[#0A2463] dark:text-sky-200">tarki123</code>.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={generatingAccounts || scopedAlumniList.length === 0}
                      onClick={() => handleOpenKoordinatorPicker(selectedIds.length > 0 ? selectedRecords : undefined)}
                      className="min-h-[42px] px-4 py-2 rounded-xl bg-[#0A2463] hover:bg-[#071947] dark:bg-[#3E92CC] dark:hover:bg-sky-400 text-white dark:text-slate-950 text-xs font-bold inline-flex items-center gap-2 shadow-xs cursor-pointer transition-colors disabled:opacity-50"
                      title="Pilih satu per satu atau banyak alumni untuk dijadikan Koordinator Alumni"
                    >
                      <Users className="w-4 h-4 text-[#F4B400] dark:text-[#0A2463]" />
                      <span>Pilih Koordinator / Generate Akun</span>
                    </button>

                    <button
                      type="button"
                      disabled={generatingAccounts || sortedAlumni.length === 0}
                      onClick={() =>
                        handleGenerateAlumniAccounts(
                          selectedIds.length > 0 ? selectedRecords : sortedAlumni
                        )
                      }
                      className="min-h-[42px] px-4 py-2 rounded-xl border border-[#0A2463]/20 dark:border-sky-700 bg-white dark:bg-slate-800 hover:border-[#3E92CC] text-[#0A2463] dark:text-sky-100 text-xs font-bold inline-flex items-center gap-2 cursor-pointer transition-colors disabled:opacity-50"
                      title="Langsung buat akun Koordinator untuk alumni terpilih / terfilter yang belum punya akun"
                    >
                      {generatingAccounts ? (
                        <Loader2 className="w-4 h-4 animate-spin text-[#3E92CC]" />
                      ) : (
                        <UserPlus className="w-4 h-4 text-[#3E92CC]" />
                      )}
                      <span>
                        {generatingAccounts
                          ? 'Membuat Akun...'
                          : `Generate Cepat (${
                              selectedIds.length > 0
                                ? `${selectedRecords.length} Terpilih`
                                : sortedAlumni.length
                            })`}
                      </span>
                    </button>
                  </div>
                </div>
              )}
            </div>
              </>
            )}
          </div>

          {/* Bulk Operations Bar: Bulk Edit, Jadikan Koordinator (Super Admin), Ekspor ke PDF, Hapus */}
          {selectedIds.length > 0 && (
            <div className="bg-[#0A2463] dark:bg-sky-950 border border-[#0A2463] dark:border-sky-700 text-white rounded-2xl px-4 sm:px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5 text-xs sm:text-sm font-semibold tabular-nums">
                <CheckCheck className="w-4 h-4 text-[#F4B400]" />
                <span>{selectedIds.length} data alumni terpilih</span>
                {protectedInSelection.length > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/25 border border-emerald-400/40 text-emerald-200 text-xs inline-flex items-center gap-1 font-bold" title="Data alumni tertaut akun aktif Anda otomatis dilindungi dari penghapusan dan unverifikasi">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
                    <span>{protectedInSelection.length} Dilindungi (Akun Aktif)</span>
                  </span>
                )}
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
                {isSuperAdmin && (
                  <button
                    type="button"
                    disabled={generatingAccounts}
                    onClick={() => handleGenerateAlumniAccounts(selectedRecords)}
                    className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>Jadikan Koordinator ({selectedRecords.length})</span>
                  </button>
                )}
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

          {/* Unit Sekolah Quick Filter Strip & View Mode Bar */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-bold text-[#0A2463] dark:text-sky-100">
                <Building2 className="w-4 h-4 text-[#3E92CC]" />
                <span>
                  {hasUnitRestriction
                    ? `Unit Sekolah Aktif: ${userUnitScope}`
                    : 'Pengelompokan & Filter Cepat per Unit Sekolah'}
                </span>
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                  ({unitSummaryChips.units.length} unit)
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div
                  className="inline-flex items-center p-1 rounded-xl bg-[#F8FAFC] dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                  role="group"
                  aria-label="Mode kelompok Data Alumni"
                >
                  <button
                    type="button"
                    onClick={() => handleChangeAlumniViewMode('grouped')}
                    aria-pressed={alumniViewMode === 'grouped'}
                    className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                      alumniViewMode === 'grouped'
                        ? 'bg-[#0A2463] dark:bg-[#3E92CC] text-white dark:text-slate-950 shadow-2xs'
                        : 'text-slate-600 dark:text-slate-300 hover:text-[#0A2463] dark:hover:text-white'
                    }`}
                  >
                    <Layers className="w-3.5 h-3.5" />
                    <span>Kelompok Unit Sekolah</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleChangeAlumniViewMode('table')}
                    aria-pressed={alumniViewMode === 'table'}
                    className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                      alumniViewMode === 'table'
                        ? 'bg-[#0A2463] dark:bg-[#3E92CC] text-white dark:text-slate-950 shadow-2xs'
                        : 'text-slate-600 dark:text-slate-300 hover:text-[#0A2463] dark:hover:text-white'
                    }`}
                  >
                    <List className="w-3.5 h-3.5" />
                    <span>Tabel Daftar</span>
                  </button>
                </div>
                <div
                  className="inline-flex items-center p-1 rounded-xl bg-[#F8FAFC] dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                  role="group"
                  aria-label="Bentuk tampilan Data Alumni"
                >
                  <button
                    type="button"
                    onClick={() => handleChangeAlumniLayoutMode('table')}
                    aria-pressed={alumniLayoutMode === 'table'}
                    className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                      alumniLayoutMode === 'table'
                        ? 'bg-[#0A2463] dark:bg-[#3E92CC] text-white dark:text-slate-950 shadow-2xs'
                        : 'text-slate-600 dark:text-slate-300 hover:text-[#0A2463] dark:hover:text-white'
                    }`}
                    title="Tampilan Tabel Standar"
                  >
                    <Table2 className="w-3.5 h-3.5" />
                    <span>Tabel</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleChangeAlumniLayoutMode('card')}
                    aria-pressed={alumniLayoutMode === 'card'}
                    className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                      alumniLayoutMode === 'card'
                        ? 'bg-[#0A2463] dark:bg-[#3E92CC] text-white dark:text-slate-950 shadow-2xs'
                        : 'text-slate-600 dark:text-slate-300 hover:text-[#0A2463] dark:hover:text-white'
                    }`}
                    title="Tampilan Grid Kartu"
                  >
                    <LayoutGrid className="w-3.5 h-3.5" />
                    <span>Grid Kartu</span>
                  </button>
                </div>
              </div>
            </div>

            {!hasUnitRestriction && unitSummaryChips.units.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <button
                  type="button"
                  onClick={() => setFilterSekolah('ALL')}
                  className={`min-h-[32px] px-3 py-1 rounded-xl text-xs font-semibold border transition-colors cursor-pointer tabular-nums ${
                    filterSekolah === 'ALL'
                      ? 'bg-[#0A2463] dark:bg-[#3E92CC] border-[#0A2463] dark:border-[#3E92CC] text-white dark:text-slate-950'
                      : 'bg-[#F8FAFC] dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#3E92CC]'
                  }`}
                >
                  Semua Unit ({unitSummaryChips.totalAllUnits})
                </button>
                {unitSummaryChips.units.map((u) => {
                  const active = filterSekolah === u.unit;
                  return (
                    <button
                      key={u.unit}
                      type="button"
                      onClick={() => setFilterSekolah(active ? 'ALL' : u.unit)}
                      className={`min-h-[32px] px-3 py-1 rounded-xl text-xs font-semibold border inline-flex items-center gap-1.5 transition-colors cursor-pointer tabular-nums ${
                        active
                          ? 'bg-[#0A2463] dark:bg-[#3E92CC] border-[#0A2463] dark:border-[#3E92CC] text-white dark:text-slate-950'
                          : 'bg-[#F8FAFC] dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#3E92CC]'
                      }`}
                      title={`Filter ${u.unit}: ${u.verified} terverifikasi, ${u.pending} menunggu`}
                    >
                      <span>{u.unit}</span>
                      <span
                        className={`px-1.5 py-0.2 rounded text-[10px] font-bold ${
                          active
                            ? 'bg-white/20 text-white dark:bg-slate-900/20 dark:text-slate-950'
                            : 'bg-sky-100 dark:bg-sky-900/70 text-[#0A2463] dark:text-sky-200'
                        }`}
                      >
                        {u.total}
                      </span>
                      {u.pending > 0 && (
                        <span
                          className={`px-1.5 py-0.2 rounded text-[10px] font-bold ${
                            active
                              ? 'bg-[#F4B400] text-[#0A2463]'
                              : 'bg-amber-100 dark:bg-amber-900/70 text-amber-800 dark:text-amber-200'
                          }`}
                          title={`${u.pending} alumni menunggu verifikasi`}
                        >
                          {u.pending} pending
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Data Table (Max 10 rows per page + Sortable headers + Optional Unit Sekolah Grouping) */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs">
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
                {alumniLayoutMode === 'card' ? (
              <div className="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {paginatedAlumni.map((item) => {
                  const isChecked = selectedIds.includes(item.id_alumni);
                  const existingAcc = item.email ? accountByEmailMap.get(item.email.toLowerCase().trim()) : undefined;
                  const isCurrentSession = isCurrentSessionAlumni(item);
                  return (
                    <div key={item.id_alumni} className={`p-4 rounded-2xl bg-white dark:bg-slate-900 border ${isChecked ? 'border-[#3E92CC] ring-2 ring-[#3E92CC]/30 bg-sky-50/40' : 'border-slate-200 dark:border-slate-800'} shadow-xs space-y-3 flex flex-col justify-between`}>
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => toggleSelectOne(item.id_alumni)}
                              className="w-4 h-4 rounded border-slate-300 text-[#0A2463] focus:ring-[#3E92CC] cursor-pointer"
                            />
                            <div>
                              <button
                                type="button"
                                onClick={() => onSelectAlumni(item)}
                                className="font-bold text-[#0A2463] dark:text-sky-100 hover:text-[#3E92CC] text-left cursor-pointer text-sm"
                              >
                                {item.nama_lengkap}
                              </button>
                              {item.nama_panggilan && (
                                <span className="text-xs text-slate-500 block">Kak {item.nama_panggilan}</span>
                              )}
                            </div>
                          </div>
                          <span
                            className={`px-2.5 py-1 rounded-lg text-xs font-bold border inline-flex items-center gap-1.5 shrink-0 ${
                              item.status_verifikasi === 'Terverifikasi'
                                ? 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800'
                                : 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800'
                            }`}
                          >
                            <span className={`w-2 h-2 rounded-full ${item.status_verifikasi === 'Terverifikasi' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                            <span>{item.status_verifikasi === 'Terverifikasi' ? 'Terverifikasi' : 'Belum Terverifikasi'}</span>
                          </span>
                        </div>
                        <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1">
                          <p className="font-semibold text-[#3E92CC]">{item.unit_sekolah} · Angkatan {item.angkatan} ({item.tahun_lulus})</p>
                          <p>WA/Telp: {item.no_whatsapp || '-'}</p>
                          <p>Email: {item.email || '-'}</p>
                          <p>Studi: {item.status_studi} {item.nama_kampus ? `· ${item.nama_kampus}` : ''}</p>
                          <p>Karier: {item.status_aktivitas} {item.nama_perusahaan ? `· ${item.nama_perusahaan}` : ''}</p>
                          <p>Domisili: {item.kota_domisili}, {item.negara_domisili}</p>
                        </div>
                        {isCurrentSession ? (
                          <span
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 shadow-2xs"
                            title="Data alumni tertaut dengan akun login aktif Anda saat ini sehingga otomatis dilindungi dari penghapusan dan unverifikasi"
                          >
                            <ShieldCheck className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                            <span>(Sesi Anda · Dilindungi)</span>
                          </span>
                        ) : existingAcc ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                            <ShieldCheck className="w-3 h-3" />
                            <span>Sudah Jadi {formatUserRoleLabel(existingAcc.role, existingAcc.unit_sekolah)}</span>
                          </span>
                        ) : null}
                      </div>
                      {/* 3x2 Action Grid */}
                      <div className="grid grid-cols-3 gap-1 pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px]">
                        <button
                          type="button"
                          onClick={() => onSelectAlumni(item)}
                          className="px-2 py-1.5 rounded-lg bg-sky-50 dark:bg-sky-950/50 border border-sky-200 text-[#0A2463] dark:text-sky-200 font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <Eye className="w-3 h-3 text-[#3E92CC]" />
                          <span>Detail</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingAlumni(item)}
                          className="px-2 py-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/50 border border-amber-200 text-amber-800 font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <Edit3 className="w-3 h-3 text-amber-600" />
                          <span>Ubah</span>
                        </button>
                        {isCurrentSession && item.status_verifikasi === 'Terverifikasi' ? (
                          <button
                            type="button"
                            disabled
                            className="px-2 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-400 dark:text-slate-500 font-semibold inline-flex items-center justify-center gap-1 cursor-not-allowed opacity-75"
                            title="Data alumni tertaut dengan akun aktif Anda sehingga dilindungi dari penghapusan dan unverifikasi"
                          >
                            <Shield className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0" />
                            <span>Terkunci</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleToggleVerify(item)}
                            className={`px-2 py-1.5 rounded-lg border font-semibold inline-flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                              item.status_verifikasi === 'Terverifikasi'
                                ? 'bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/50 dark:hover:bg-amber-900/60 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300'
                                : 'bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/50 dark:hover:bg-emerald-900/60 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
                            }`}
                            title={item.status_verifikasi === 'Terverifikasi' ? 'Unverifikasi data alumni' : 'Verifikasi data alumni'}
                          >
                            {item.status_verifikasi === 'Terverifikasi' ? (
                              <>
                                <XCircle className="w-3 h-3 text-amber-600 dark:text-amber-400 shrink-0" />
                                <span>Unverifikasi</span>
                              </>
                            ) : (
                              <>
                                <CheckCircle2 className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0" />
                                <span>Verifikasi</span>
                              </>
                            )}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => void exportSingleAlumniToPdf(item, { includePrivate: true })}
                          className="px-2 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 text-slate-700 dark:text-slate-200 font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <FileDown className="w-3 h-3 text-[#0A2463]" />
                          <span>PDF</span>
                        </button>
                        {isSuperAdmin ? (
                          existingAcc ? (
                            <div className="px-2 py-1.5 rounded-lg bg-emerald-100 text-emerald-800 text-[10px] font-bold inline-flex items-center justify-center gap-1 truncate" title="Sudah jadi Koordinator">
                              <ShieldCheck className="w-3 h-3" />
                              <span className="truncate">PIC</span>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => void handleGenerateAlumniAccounts([item])}
                              className="px-2 py-1.5 rounded-lg bg-sky-100 border border-sky-300 text-[#0A2463] font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
                            >
                              <UserPlus className="w-3 h-3 text-[#3E92CC]" />
                              <span>PIC</span>
                            </button>
                          )
                        ) : <div />}
                        {isCurrentSession ? (
                          <button
                            type="button"
                            disabled
                            className="px-2 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-400 dark:text-slate-500 font-semibold inline-flex items-center justify-center gap-1 cursor-not-allowed opacity-75"
                            title="Data alumni tertaut dengan akun aktif Anda sehingga otomatis dilindungi dari penghapusan"
                          >
                            <Shield className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                            <span>Terkunci</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleDeleteAlumni(item)}
                            className="px-2 py-1.5 rounded-lg bg-red-50 dark:bg-red-950/50 border border-red-200 text-red-600 font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
                            title="Hapus Data Alumni"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>Hapus</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
                ) : (
                  <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse min-w-[1080px]">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-800/80 text-xs font-semibold text-slate-600 dark:text-slate-300">
                        <th className="py-3 pl-4 pr-2 w-10 rounded-tl-2xl">
                          <input
                            type="checkbox"
                            checked={allFilteredSelected}
                            onChange={toggleSelectAllFiltered}
                            aria-label="Pilih semua alumni terfilter"
                            title="Pilih semua alumni hasil filter saat ini"
                            className="w-4 h-4 rounded border-slate-300 text-[#0A2463] focus:ring-[#3E92CC] cursor-pointer"
                          />
                        </th>
                        <th className="py-3 px-4">
                          <button
                            type="button"
                            onClick={() => handleToggleAlumniSort('nama_lengkap')}
                            className="inline-flex items-center gap-1.5 hover:text-[#0A2463] dark:hover:text-white cursor-pointer select-none group"
                            title="Urutkan berdasarkan Nama Lengkap"
                          >
                            <span>Nama &amp; Kontak Pribadi</span>
                            {alumniSort.key === 'nama_lengkap' ? (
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
                        <th className="py-3 px-4">
                          <div className="inline-flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleToggleAlumniSort('unit_sekolah')}
                              className="inline-flex items-center gap-1 hover:text-[#0A2463] dark:hover:text-white cursor-pointer select-none group"
                              title="Urutkan berdasarkan Unit Sekolah"
                            >
                              <span>Unit Sekolah</span>
                              {alumniSort.key === 'unit_sekolah' ? (
                                alumniSort.dir === 'asc' ? (
                                  <ArrowUp className="w-3.5 h-3.5 text-[#3E92CC]" />
                                ) : (
                                  <ArrowDown className="w-3.5 h-3.5 text-[#3E92CC]" />
                                )
                              ) : (
                                <ArrowUpDown className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#3E92CC]" />
                              )}
                            </button>
                            <span className="text-slate-300 dark:text-slate-600">/</span>
                            <button
                              type="button"
                              onClick={() => handleToggleAlumniSort('angkatan')}
                              className="inline-flex items-center gap-1 hover:text-[#0A2463] dark:hover:text-white cursor-pointer select-none group"
                              title="Urutkan berdasarkan Angkatan"
                            >
                              <span>Angkatan</span>
                              {alumniSort.key === 'angkatan' ? (
                                alumniSort.dir === 'asc' ? (
                                  <ArrowUp className="w-3.5 h-3.5 text-[#3E92CC]" />
                                ) : (
                                  <ArrowDown className="w-3.5 h-3.5 text-[#3E92CC]" />
                                )
                              ) : (
                                <ArrowUpDown className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#3E92CC]" />
                              )}
                            </button>
                          </div>
                        </th>
                        {(
                          [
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
                        <th className="py-3 px-3 text-center whitespace-nowrap min-w-[295px] w-[295px] rounded-tr-2xl">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                      {paginatedAlumni.flatMap((item, rowIdx) => {
                        const unitName = String(item.unit_sekolah || 'SMA Tarakanita Citra Raya').trim();
                        const prevUnitName =
                          rowIdx > 0
                            ? String(
                                paginatedAlumni[rowIdx - 1].unit_sekolah || 'SMA Tarakanita Citra Raya'
                              ).trim()
                            : '';
                        const showUnitHeader =
                          alumniViewMode === 'grouped' && (rowIdx === 0 || unitName !== prevUnitName);
                        const unitStats = unitGroupStatsMap.get(unitName) || {
                          total: 1,
                          verified: item.status_verifikasi === 'Terverifikasi' ? 1 : 0,
                          pending: item.status_verifikasi === 'Terverifikasi' ? 0 : 1,
                          ids: [item.id_alumni],
                        };
                        const allUnitSelected =
                          unitStats.ids.length > 0 &&
                          unitStats.ids.every((id) => selectedIds.includes(id));

                        const isChecked = selectedIds.includes(item.id_alumni);
                        const existingAcc = item.email
                          ? accountByEmailMap.get(item.email.toLowerCase().trim())
                          : undefined;
                        const isCurrentSession = isCurrentSessionAlumni(item);
                        const openUpward =
                          paginatedAlumni.length >= 4 && rowIdx >= paginatedAlumni.length - 3;

                        const nodes = [];
                        if (showUnitHeader) {
                          nodes.push(
                            <tr
                              key={`unit-hdr-${unitName}-${rowIdx}`}
                              className="bg-sky-50/90 dark:bg-sky-950/45 border-y border-sky-200/80 dark:border-sky-800/70"
                            >
                              <td colSpan={7} className="px-4 py-2.5">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <Building2 className="w-4 h-4 text-[#0A2463] dark:text-[#3E92CC] shrink-0" />
                                    <span className="font-display text-xs sm:text-sm font-bold text-[#0A2463] dark:text-sky-100">
                                      {unitName}
                                    </span>
                                    <span className="px-2 py-0.5 rounded-lg text-[11px] font-bold bg-white dark:bg-slate-900 border border-sky-200 dark:border-sky-800 text-[#0A2463] dark:text-sky-200 tabular-nums">
                                      {unitStats.total} Alumni
                                    </span>
                                    <span className="px-2 py-0.5 rounded-lg text-[11px] font-semibold bg-emerald-100/80 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 tabular-nums">
                                      {unitStats.verified} Terverifikasi
                                    </span>
                                    {unitStats.pending > 0 && (
                                      <span className="px-2 py-0.5 rounded-lg text-[11px] font-semibold bg-amber-100/80 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 tabular-nums">
                                        {unitStats.pending} Menunggu
                                      </span>
                                    )}
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => toggleSelectUnitGroup(unitStats.ids)}
                                    className={`min-h-[30px] px-2.5 py-1 rounded-lg border text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                                      allUnitSelected
                                        ? 'bg-[#0A2463] dark:bg-[#3E92CC] border-[#0A2463] dark:border-[#3E92CC] text-white dark:text-slate-950'
                                        : 'bg-white dark:bg-slate-900 border-sky-200 dark:border-sky-800 text-[#0A2463] dark:text-sky-200 hover:border-[#3E92CC]'
                                    }`}
                                  >
                                    <CheckCheck className="w-3.5 h-3.5" />
                                    <span>
                                      {allUnitSelected
                                        ? `Batal Pilih Unit (${unitStats.total})`
                                        : `Pilih Unit (${unitStats.total})`}
                                    </span>
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        }

                        nodes.push(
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
                              <div className="flex flex-wrap items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => onSelectAlumni(item)}
                                  className="font-semibold text-[#0A2463] dark:text-sky-100 hover:text-[#3E92CC] text-left cursor-pointer"
                                >
                                  {item.nama_lengkap}
                                </button>
                                {item.nama_panggilan && (
                                  <span className="text-xs text-slate-500 dark:text-slate-400">
                                    (Kak {item.nama_panggilan})
                                  </span>
                                )}
                                {isCurrentSession && (
                                  <span
                                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 shadow-2xs"
                                    title="Data alumni tertaut dengan akun login aktif Anda saat ini sehingga otomatis dilindungi dari penghapusan"
                                  >
                                    <ShieldCheck className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                                    <span>(Sesi Anda · Dilindungi)</span>
                                  </span>
                                )}
                                {existingAcc && !isCurrentSession && (
                                  <span
                                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                                      existingAcc.role === 'Super Admin'
                                        ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-200 border-indigo-200 dark:border-indigo-800'
                                        : 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200 border-emerald-200 dark:border-emerald-800'
                                    }`}
                                    title={`Akun ${formatUserRoleLabel(existingAcc.role, existingAcc.unit_sekolah)} (${existingAcc.status_akun}) · Otomatis dilewati saat Generate Akun`}
                                  >
                                    <ShieldCheck className="w-3 h-3" />
                                    <span>{formatUserRoleLabel(existingAcc.role, existingAcc.unit_sekolah)} · Sudah Punya Akun</span>
                                  </span>
                                )}
                              </div>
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
                            <td className="py-3.5 px-4 text-xs whitespace-nowrap">
                              <span
                                className={`font-bold px-2.5 py-1 rounded-lg text-xs border inline-flex items-center gap-1.5 ${
                                  item.status_verifikasi === 'Terverifikasi'
                                    ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                                    : 'bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800'
                                }`}
                              >
                                <span className={`w-2 h-2 rounded-full ${item.status_verifikasi === 'Terverifikasi' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                                <span>{item.status_verifikasi === 'Terverifikasi' ? 'Terverifikasi' : 'Belum Terverifikasi'}</span>
                              </span>
                            </td>
                            <td className="py-2.5 px-3 text-center align-middle whitespace-nowrap min-w-[295px] w-[295px]">
                              <div className="grid grid-cols-3 gap-1.5 w-[284px] mx-auto text-xs font-semibold">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onSelectAlumni(item);
                                  }}
                                  className="min-h-[30px] px-2 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 dark:bg-sky-950/60 dark:hover:bg-sky-900/60 border border-sky-200 dark:border-sky-800 text-[#0A2463] dark:text-sky-200 text-xs font-semibold inline-flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap transition-colors"
                                  title="Lihat Detail Alumni"
                                >
                                  <Eye className="w-3.5 h-3.5 text-[#3E92CC] shrink-0" />
                                  <span>Detail</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setEditingAlumni(item);
                                  }}
                                  className="min-h-[30px] px-2 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/60 dark:hover:bg-amber-900/60 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 text-xs font-semibold inline-flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap transition-colors"
                                  title="Ubah Data Alumni"
                                >
                                  <Edit3 className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                                  <span>Ubah</span>
                                </button>
                                {isCurrentSession && item.status_verifikasi === 'Terverifikasi' ? (
                                  <button
                                    type="button"
                                    disabled
                                    className="min-h-[30px] px-1.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-400 dark:text-slate-500 text-[11px] font-semibold inline-flex items-center justify-center gap-1 cursor-not-allowed whitespace-nowrap opacity-75"
                                    title="Data alumni tertaut dengan akun aktif Anda sehingga dilindungi dari penghapusan dan unverifikasi"
                                  >
                                    <Shield className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                                    <span>Terkunci</span>
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleToggleVerify(item);
                                    }}
                                    className={`min-h-[30px] px-1.5 py-1 rounded-lg border text-[11px] font-semibold inline-flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap transition-colors ${
                                      item.status_verifikasi === 'Terverifikasi'
                                        ? 'bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/60 dark:hover:bg-amber-900/60 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300'
                                        : 'bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/60 dark:hover:bg-emerald-900/60 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
                                    }`}
                                    title={item.status_verifikasi === 'Terverifikasi' ? 'Unverifikasi data alumni' : 'Verifikasi data alumni'}
                                  >
                                    {item.status_verifikasi === 'Terverifikasi' ? (
                                      <>
                                        <XCircle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                                        <span>Unverifikasi</span>
                                      </>
                                    ) : (
                                      <>
                                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                                        <span>Verifikasi</span>
                                      </>
                                    )}
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    void exportSingleAlumniToPdf(item, { includePrivate: true });
                                  }}
                                  className="min-h-[30px] px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold inline-flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap transition-colors"
                                  title="Unduh Formulir PDF A4"
                                >
                                  <FileDown className="w-3.5 h-3.5 text-[#0A2463] dark:text-sky-300 shrink-0" />
                                  <span>PDF</span>
                                </button>
                                {isSuperAdmin ? (
                                  existingAcc ? (
                                    <div
                                      className="min-h-[30px] px-2 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-semibold inline-flex items-center justify-center gap-1 whitespace-nowrap"
                                      title={`Sudah memiliki akun pengurus (${existingAcc.role})`}
                                    >
                                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                                      <span>PIC</span>
                                    </div>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        void handleGenerateAlumniAccounts([item]);
                                      }}
                                      className="min-h-[30px] px-2 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 dark:bg-sky-950/60 dark:hover:bg-sky-900/60 border border-sky-300 dark:border-sky-700 text-[#0A2463] dark:text-sky-200 text-xs font-semibold inline-flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap transition-colors"
                                      title={`Jadikan Koordinator Alumni ${item.unit_sekolah || ''}`}
                                    >
                                      <UserPlus className="w-3.5 h-3.5 text-[#3E92CC] shrink-0" />
                                      <span>+PIC</span>
                                    </button>
                                  )
                                ) : (
                                  <div className="hidden" />
                                )}
                                {isCurrentSession ? (
                                  <button
                                    type="button"
                                    disabled
                                    className={`min-h-[30px] px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-400 dark:text-slate-500 text-xs font-semibold inline-flex items-center justify-center gap-1 cursor-not-allowed whitespace-nowrap opacity-75 ${
                                      !isSuperAdmin ? 'col-span-2' : ''
                                    }`}
                                    title="Data alumni tertaut dengan akun aktif Anda sehingga otomatis dilindungi dari penghapusan"
                                  >
                                    <Shield className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                                    <span>Terkunci</span>
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleDeleteAlumni(item);
                                    }}
                                    className={`min-h-[30px] px-2 py-1 rounded-lg bg-red-50 hover:bg-red-100 dark:bg-red-950/60 dark:hover:bg-red-900/60 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-xs font-semibold inline-flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap transition-colors ${
                                      !isSuperAdmin ? 'col-span-2' : ''
                                    }`}
                                    title="Hapus Data Alumni"
                                  >
                                    <Trash2 className="w-3.5 h-3.5 shrink-0" />
                                    <span>Hapus</span>
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                        return nodes;
                      })}
                    </tbody>
                  </table>
                </div>
                )}

                {/* Pagination Bar (Max 10 rows per page — applies to both Table and Grid Card views) */}
                <div className="px-4 py-3 rounded-b-2xl border-t border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-800/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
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
                  ? 'Anda dapat membuat pengumuman langsung untuk Semua Angkatan atau angkatan tertentu, menyetujui/menolak usulan dari Koordinator Alumni, serta mengelola kategori agenda.'
                  : `Anda dapat mengusulkan pengumuman khusus ${koordinatorScopeLabel} serta mengusulkan kategori agenda baru. Setiap usulan Koordinator menunggu persetujuan Super Admin sebelum tampil ke publik.`}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setAgendaForm({
                  judul: '',
                  kategori: isSuperAdmin ? 'Reuni Akbar' : 'Reuni Angkatan',
                  unit_sekolah: hasUnitRestriction ? userUnitScope : '',
                  target_angkatan: 'Semua Angkatan',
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
              <span>{isSuperAdmin ? 'Tambah Pengumuman' : 'Usulkan Pengumuman'}</span>
            </button>
          </div>

          {!isSuperAdmin && (
            <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/70 rounded-2xl p-3.5 text-xs text-amber-900 dark:text-amber-200">
              Pengumuman dan kategori agenda yang diajukan oleh <strong>Koordinator Alumni</strong> berstatus{' '}
              <strong>Menunggu Persetujuan</strong> hingga disetujui oleh Super Admin agar tampil di Beranda &amp; Agenda Reuni publik.
            </div>
          )}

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
                    {isSuperAdmin
                      ? 'Kategori yang disetujui otomatis tampil di halaman publik Agenda Reuni. Setujui atau tolak usulan kategori dari Koordinator Alumni.'
                      : 'Usulkan kategori agenda baru untuk unit sekolah Anda. Kategori akan tampil ke publik setelah disetujui Super Admin.'}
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
                  <span>{isSuperAdmin ? 'Tambah Kategori' : 'Usulkan Kategori'}</span>
                </button>
              </div>
            </div>

            {customAgendaCategoryItems.length > 0 && (
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-2 text-xs">
                <span className="text-[11px] text-slate-500 dark:text-slate-400">Kategori tambahan:</span>
                {customAgendaCategoryItems.map((cat) => {
                  const status = cat.status_persetujuan || 'Disetujui';
                  const canDeleteCat =
                    isSuperAdmin ||
                    (status !== 'Disetujui' &&
                      String(cat.dibuat_oleh || '') === String(session.user.nama_lengkap || ''));
                  return (
                    <div
                      key={cat.nama_kategori}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs ${
                        status === 'Disetujui'
                          ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                          : status === 'Ditolak'
                          ? 'bg-red-50/70 dark:bg-red-950/30 border-red-200 dark:border-red-800 text-red-800 dark:text-red-200'
                          : 'bg-amber-50/80 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200'
                      }`}
                    >
                      <span className="font-semibold">{cat.nama_kategori}</span>
                      <span className="text-[10px] opacity-80">({status})</span>
                      {isSuperAdmin && status !== 'Disetujui' && (
                        <button
                          type="button"
                          disabled={approvingCatName === cat.nama_kategori}
                          onClick={() => handleApproveAgendaCategory(cat.nama_kategori, 'Disetujui')}
                          title={`Setujui kategori "${cat.nama_kategori}"`}
                          className="p-0.5 rounded bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer disabled:opacity-50"
                        >
                          <Check className="w-3 h-3" />
                        </button>
                      )}
                      {isSuperAdmin && status === 'Menunggu Persetujuan' && (
                        <button
                          type="button"
                          disabled={approvingCatName === cat.nama_kategori}
                          onClick={() => handleApproveAgendaCategory(cat.nama_kategori, 'Ditolak')}
                          title={`Tolak kategori "${cat.nama_kategori}"`}
                          className="p-0.5 rounded bg-red-600 hover:bg-red-700 text-white cursor-pointer disabled:opacity-50"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      )}
                      {canDeleteCat && (
                        <button
                          type="button"
                          onClick={() => handleRemoveAgendaCategory(cat.nama_kategori)}
                          title={`Hapus kategori kustom "${cat.nama_kategori}"`}
                          className="p-0.5 text-slate-400 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {infoList.map((info) => {
              const approvalStatus: StatusPersetujuan = info.status_persetujuan || 'Disetujui';
              const canManage = isSuperAdmin || isInfoInUserScope(info, session.user, false);
              return (
                <div
                  key={info.info_id}
                  className={`bg-white dark:bg-slate-900 rounded-2xl p-5 flex flex-col justify-between gap-4 border ${
                    approvalStatus === 'Menunggu Persetujuan'
                      ? 'border-amber-300 dark:border-amber-700'
                      : approvalStatus === 'Ditolak'
                      ? 'border-red-200 dark:border-red-800/70 opacity-85'
                      : 'border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs font-medium text-[#3E92CC]">
                        {info.kategori} · {info.target_angkatan} · {info.tanggal_acara}
                      </p>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                          approvalStatus === 'Disetujui'
                            ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                            : approvalStatus === 'Ditolak'
                            ? 'bg-red-50 dark:bg-red-950/60 text-red-700 dark:text-red-300 border-red-200 dark:border-red-800'
                            : 'bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-200 border-amber-200 dark:border-amber-800'
                        }`}
                      >
                        {approvalStatus === 'Menunggu Persetujuan'
                          ? 'Menunggu Persetujuan Admin'
                          : approvalStatus}
                      </span>
                    </div>
                    <h3 className="mt-1 font-display text-base font-bold text-[#0A2463] dark:text-sky-100">
                      {info.judul}
                    </h3>
                    <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">{info.ringkasan}</p>
                    <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{info.waktu_lokasi}</p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs text-slate-400">Oleh: {info.dibuat_oleh}</span>
                    {canManage ? (
                      <div className="flex flex-wrap items-center gap-2">
                        {isSuperAdmin && approvalStatus !== 'Disetujui' && (
                          <button
                            type="button"
                            disabled={approvingInfoId === info.info_id}
                            onClick={() => handleApproveInfoReuni(info, 'Disetujui')}
                            className="min-h-[36px] px-3 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Setujui</span>
                          </button>
                        )}
                        {isSuperAdmin && approvalStatus === 'Menunggu Persetujuan' && (
                          <button
                            type="button"
                            disabled={approvingInfoId === info.info_id}
                            onClick={() => handleApproveInfoReuni(info, 'Ditolak')}
                            className="min-h-[36px] px-3 py-1 rounded-lg border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                          >
                            <X className="w-3.5 h-3.5" />
                            <span>Tolak</span>
                          </button>
                        )}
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
                Manajemen Akun Super Admin &amp; Koordinator Alumni (&lt;Nama Sekolah&gt;)
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Tambah, ubah hak akses unit sekolah, lihat kata sandi akun, nonaktifkan, reset password, atau klik <strong>Login</strong> untuk bertukar pengguna langsung ke akun Koordinator / Admin lain (khusus Super Admin).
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
                    role: 'Koordinator Alumni',
                    unit_sekolah: 'SMA Tarakanita Citra Raya',
                    angkatan_pic: 'ALL',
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

          {/* Filter Bar untuk Tabel Pengguna */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Cari nama, email, unit..."
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  className="w-full min-h-[40px] pl-9 pr-3 text-xs sm:text-sm bg-[#F8FAFC] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#3E92CC]"
                />
              </div>

              <div>
                <select
                  value={userRoleFilter}
                  onChange={(e) => setUserRoleFilter(e.target.value)}
                  className="w-full min-h-[40px] px-3 text-xs sm:text-sm bg-[#F8FAFC] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#3E92CC]"
                >
                  <option value="ALL">Semua Peran</option>
                  <option value="Super Admin">Super Admin</option>
                  <option value="Koordinator Alumni">Koordinator Alumni</option>
                </select>
              </div>

              <div>
                <select
                  value={userSchoolFilter}
                  onChange={(e) => setUserSchoolFilter(e.target.value)}
                  className="w-full min-h-[40px] px-3 text-xs sm:text-sm bg-[#F8FAFC] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#3E92CC]"
                >
                  <option value="ALL">Semua Unit Sekolah (Tampilkan Semua)</option>
                  <option value="ONLY_ALL">Semua Unit (ALL)</option>
                  {schoolUnitOptions.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <select
                  value={userStatusFilter}
                  onChange={(e) => setUserStatusFilter(e.target.value)}
                  className="w-full min-h-[40px] px-3 text-xs sm:text-sm bg-[#F8FAFC] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#3E92CC]"
                >
                  <option value="ALL">Semua Status</option>
                  <option value="Aktif">Aktif</option>
                  <option value="Nonaktif">Nonaktif</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-slate-500 dark:text-slate-400">
              <div className="flex items-center gap-2">
                <span>
                  Ditemukan <strong className="text-[#0A2463] dark:text-sky-200">{filteredUsers.length}</strong> dari{' '}
                  <strong className="text-slate-700 dark:text-slate-300">{usersList.length}</strong> akun
                </span>
                {(userSearch || userRoleFilter !== 'ALL' || userSchoolFilter !== 'ALL' || userStatusFilter !== 'ALL') && (
                  <button
                    type="button"
                    onClick={() => {
                      setUserSearch('');
                      setUserRoleFilter('ALL');
                      setUserSchoolFilter('ALL');
                      setUserStatusFilter('ALL');
                    }}
                    className="inline-flex items-center gap-1 text-xs text-[#3E92CC] hover:underline font-semibold cursor-pointer ml-1"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Reset Filter</span>
                  </button>
                )}
              </div>

              {selectedUserIds.length > 0 && (
                <div className="text-xs font-semibold text-[#0A2463] dark:text-sky-200">
                  {selectedUserIds.length} akun dipilih
                </div>
              )}
            </div>
          </div>

          {/* Klasifikasi Akun per Unit Sekolah & Toggle View Mode */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-bold text-[#0A2463] dark:text-sky-100">
                <Building2 className="w-4 h-4 text-[#3E92CC]" />
                <span>Klasifikasi Akun per Unit Sekolah</span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex items-center p-1 rounded-xl bg-[#F8FAFC] dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                  <button
                    type="button"
                    onClick={() => handleChangeUsersViewMode('grouped')}
                    className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                      usersViewMode === 'grouped'
                        ? 'bg-[#0A2463] dark:bg-[#3E92CC] text-white dark:text-slate-950 shadow-2xs'
                        : 'text-slate-600 dark:text-slate-300 hover:text-[#0A2463] dark:hover:text-white'
                    }`}
                  >
                    <Layers className="w-3.5 h-3.5" />
                    <span>Kelompok Unit Sekolah</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleChangeUsersViewMode('table')}
                    className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                      usersViewMode === 'table'
                        ? 'bg-[#0A2463] dark:bg-[#3E92CC] text-white dark:text-slate-950 shadow-2xs'
                        : 'text-slate-600 dark:text-slate-300 hover:text-[#0A2463] dark:hover:text-white'
                    }`}
                  >
                    <List className="w-3.5 h-3.5" />
                    <span>Tabel Daftar</span>
                  </button>
                </div>
                <div className="inline-flex items-center p-1 rounded-xl bg-[#F8FAFC] dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                  <button
                    type="button"
                    onClick={() => handleChangeUsersLayoutMode('table')}
                    className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                      usersLayoutMode === 'table'
                        ? 'bg-[#0A2463] dark:bg-[#3E92CC] text-white dark:text-slate-950 shadow-2xs'
                        : 'text-slate-600 dark:text-slate-300 hover:text-[#0A2463] dark:hover:text-white'
                    }`}
                    title="Tampilan Tabel Standar"
                  >
                    <Table2 className="w-3.5 h-3.5" />
                    <span>Tabel</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleChangeUsersLayoutMode('card')}
                    className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                      usersLayoutMode === 'card'
                        ? 'bg-[#0A2463] dark:bg-[#3E92CC] text-white dark:text-slate-950 shadow-2xs'
                        : 'text-slate-600 dark:text-slate-300 hover:text-[#0A2463] dark:hover:text-white'
                    }`}
                    title="Tampilan Grid Kartu"
                  >
                    <LayoutGrid className="w-3.5 h-3.5" />
                    <span>Grid Kartu</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <button
                type="button"
                onClick={() => setUserSchoolFilter('ALL')}
                className={`min-h-[32px] px-3 py-1 rounded-xl text-xs font-semibold border transition-colors cursor-pointer tabular-nums ${
                  userSchoolFilter === 'ALL'
                    ? 'bg-[#0A2463] dark:bg-[#3E92CC] border-[#0A2463] dark:border-[#3E92CC] text-white dark:text-slate-950'
                    : 'bg-[#F8FAFC] dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#3E92CC]'
                }`}
              >
                Semua Unit ({usersList.length})
              </button>
              {userUnitSummaryChips.map((chip) => {
                const active = userSchoolFilter === (chip.unit === 'ALL' ? 'ONLY_ALL' : chip.unit) || userSchoolFilter === chip.unit;
                return (
                  <button
                    key={chip.unit}
                    type="button"
                    onClick={() => setUserSchoolFilter(active ? 'ALL' : chip.unit === 'ALL' ? 'ONLY_ALL' : chip.unit)}
                    className={`min-h-[32px] px-3 py-1 rounded-xl text-xs font-semibold border inline-flex items-center gap-1.5 transition-colors cursor-pointer tabular-nums ${
                      active
                        ? 'bg-[#0A2463] dark:bg-[#3E92CC] border-[#0A2463] dark:border-[#3E92CC] text-white dark:text-slate-950'
                        : 'bg-[#F8FAFC] dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#3E92CC]'
                    }`}
                  >
                    <span>{chip.unit === 'ALL' ? 'Lintas Unit (ALL)' : chip.unit}</span>
                    <span className={`px-1.5 py-0.2 rounded text-[10px] font-bold ${active ? 'bg-white/20 text-white' : 'bg-sky-100 dark:bg-sky-900/70 text-[#0A2463] dark:text-sky-200'}`}>
                      {chip.total}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Bulk Action Bar untuk Pengguna */}
          {selectedUserIds.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 bg-[#0A2463] dark:bg-slate-800 text-white rounded-2xl p-4 shadow-lg border border-[#3E92CC]/30 animate-in fade-in">
              <div className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-lg bg-[#3E92CC] text-white flex items-center justify-center font-bold text-xs">
                  {selectedUserIds.length}
                </span>
                <div>
                  <p className="text-xs sm:text-sm font-bold">
                    {selectedUserIds.length} Akun Pengurus Terpilih
                  </p>
                  <p className="text-[11px] text-sky-200/80">
                    Tindakan massal untuk akun yang dicentang:
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setUserBatchEditForm({
                      role: 'Koordinator Alumni',
                      unit_sekolah: 'SMA Tarakanita Citra Raya',
                      angkatan_pic: 'ALL',
                      status_akun: 'Aktif',
                    });
                    setUserBatchEditOpen(true);
                  }}
                  className="min-h-[36px] px-3.5 py-1.5 rounded-xl bg-[#3E92CC] hover:bg-sky-400 text-slate-950 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Bulk Edit ({selectedUserIds.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setUserBatchDeleteConfirm(true)}
                  className="min-h-[36px] px-3.5 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Hapus Terpilih ({selectedUserIds.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedUserIds([])}
                  className="min-h-[36px] px-3 py-1.5 rounded-xl border border-white/20 hover:bg-white/10 text-white text-xs font-semibold cursor-pointer"
                >
                  Batal
                </button>
              </div>
            </div>
          )}

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
            {usersLayoutMode === 'card' ? (
              <div className="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {paginatedUsers.map((u) => {
                  const isSelected = selectedUserIds.includes(u.user_id);
                  return (
                    <div key={u.user_id} className={`p-4 rounded-2xl bg-white dark:bg-slate-900 border ${isSelected ? 'border-[#3E92CC] ring-2 ring-[#3E92CC]/30 bg-sky-50/40' : 'border-slate-200 dark:border-slate-800'} shadow-xs space-y-3 flex flex-col justify-between`}>
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => setSelectedUserIds(prev => prev.includes(u.user_id) ? prev.filter(id => id !== u.user_id) : [...prev, u.user_id])}
                              className="w-4 h-4 rounded text-[#0A2463] focus:ring-[#3E92CC] cursor-pointer"
                            />
                            <div>
                              <p className="font-bold text-[#0A2463] dark:text-sky-100 text-sm">{u.nama_lengkap}</p>
                              <p className="text-xs text-slate-500 font-mono">{u.email}</p>
                            </div>
                          </div>
                          <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${u.status_akun === 'Aktif' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-red-50 text-red-800 border border-red-200'}`}>
                            {u.status_akun}
                          </span>
                        </div>
                        <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1">
                          <p className="font-semibold text-[#3E92CC]">Peran: {formatUserRoleLabel(u.role, u.unit_sekolah)}</p>
                          <p>Unit: {u.unit_sekolah}</p>
                          <p>Cakupan Angkatan: {u.angkatan_pic}</p>
                          <p className="font-mono text-[11px]">Sandi: {u.password}</p>
                        </div>
                      </div>
                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                        {u.user_id === session?.user?.user_id ? (
                          <>
                            <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-2 py-1 rounded-lg inline-flex items-center gap-1">
                              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                              <span>(Sesi Anda)</span>
                            </span>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setUserForm({
                                    user_id: u.user_id,
                                    email: u.email || '',
                                    password: u.password || '',
                                    nama_lengkap: u.nama_lengkap || '',
                                    role: u.role,
                                    unit_sekolah: u.unit_sekolah || '',
                                    angkatan_pic: u.angkatan_pic || '',
                                    status_akun: u.status_akun,
                                  });
                                  setUserModalOpen(true);
                                }}
                                className="px-3 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 font-semibold text-xs inline-flex items-center gap-1 cursor-pointer"
                              >
                                <Edit3 className="w-3.5 h-3.5 text-amber-600" />
                                <span>Edit</span>
                              </button>
                              <button
                                type="button"
                                disabled
                                title="Akun sedang digunakan pada sesi aktif saat ini sehingga tombol hapus dinonaktifkan"
                                className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 font-semibold text-xs inline-flex items-center gap-1 cursor-not-allowed opacity-60"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Hapus</span>
                              </button>
                            </div>
                          </>
                        ) : (
                          <>
                            <button
                              type="button"
                              disabled={switchingUserId !== null || u.status_akun !== 'Aktif'}
                              onClick={() => handleSwitchToUser(u)}
                              className="px-3 py-1.5 rounded-lg bg-sky-50 hover:bg-sky-100 text-[#0A2463] font-semibold text-xs inline-flex items-center gap-1 cursor-pointer disabled:opacity-45"
                            >
                              <LogIn className="w-3.5 h-3.5 text-[#3E92CC]" />
                              <span>{switchingUserId === u.user_id ? 'Masuk...' : 'Login'}</span>
                            </button>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setUserForm({
                                    user_id: u.user_id,
                                    email: u.email || '',
                                    password: u.password || '',
                                    nama_lengkap: u.nama_lengkap || '',
                                    role: u.role,
                                    unit_sekolah: u.unit_sekolah || '',
                                    angkatan_pic: u.angkatan_pic || '',
                                    status_akun: u.status_akun,
                                  });
                                  setUserModalOpen(true);
                                }}
                                className="px-3 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 font-semibold text-xs inline-flex items-center gap-1 cursor-pointer"
                              >
                                <Edit3 className="w-3.5 h-3.5 text-amber-600" />
                                <span>Edit</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeletingUser(u)}
                                className="px-3 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 font-semibold text-xs inline-flex items-center gap-1 cursor-pointer"
                                title="Hapus akun"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Hapus</span>
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-800/80 text-xs font-semibold text-slate-600 dark:text-slate-300">
                    <th className="py-3 px-3 w-[40px] text-center">
                      <input
                        type="checkbox"
                        aria-label="Pilih semua akun di halaman ini"
                        checked={
                          paginatedUsers.length > 0 &&
                          paginatedUsers.every((u) => selectedUserIds.includes(u.user_id))
                        }
                        onChange={() => {
                          const pageIds = paginatedUsers.map((u) => u.user_id);
                          const allSelected =
                            pageIds.length > 0 && pageIds.every((id) => selectedUserIds.includes(id));
                          if (allSelected) {
                            setSelectedUserIds((prev) => prev.filter((id) => !pageIds.includes(id)));
                          } else {
                            setSelectedUserIds((prev) => Array.from(new Set([...prev, ...pageIds])));
                          }
                        }}
                        className="w-4 h-4 rounded text-[#0A2463] focus:ring-[#3E92CC] cursor-pointer"
                      />
                    </th>
                    {(
                      [
                        { key: 'nama_lengkap', label: 'Nama & Username/Email' },
                        { key: 'password', label: 'Kata Sandi' },
                        { key: 'role', label: 'Peran' },
                        { key: 'unit_sekolah', label: 'Unit Sekolah' },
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
                  {paginatedUsers.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-12 px-4 text-center text-slate-500 dark:text-slate-400">
                        <div className="max-w-sm mx-auto space-y-2">
                          <Users className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto" />
                          <p className="font-semibold text-slate-700 dark:text-slate-200">
                            Tidak ada akun pengguna yang cocok dengan kriteria filter.
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              setUserSearch('');
                              setUserRoleFilter('ALL');
                              setUserSchoolFilter('ALL');
                              setUserStatusFilter('ALL');
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-[#3E92CC] hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>Reset Kriteria Filter</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    paginatedUsers.flatMap((u, uIdx) => {
                      const unitName = String(u.unit_sekolah || 'ALL').trim() || 'ALL';
                      const prevUnitName =
                        uIdx > 0
                          ? String(paginatedUsers[uIdx - 1].unit_sekolah || 'ALL').trim() || 'ALL'
                          : '';
                      const showUnitHeader =
                        usersViewMode === 'grouped' && (uIdx === 0 || unitName !== prevUnitName);
                      const unitStats = userGroupStatsMap.get(unitName) || {
                        total: 1,
                        ids: [u.user_id],
                      };
                      const allUnitSelected =
                        unitStats.ids.length > 0 &&
                        unitStats.ids.every((id) => selectedUserIds.includes(id));

                      const isRevealed = Boolean(revealedPasswords[u.user_id]);
                      const passValue = u.password || '';
                      const isSelected = selectedUserIds.includes(u.user_id);
                      const nodes = [];

                      if (showUnitHeader) {
                        nodes.push(
                          <tr
                            key={`user-unit-hdr-${unitName}-${uIdx}`}
                            className="bg-sky-50/90 dark:bg-sky-950/45 border-y border-sky-200/80 dark:border-sky-800/70"
                          >
                            <td colSpan={8} className="px-4 py-2.5">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex flex-wrap items-center gap-2">
                                  <Building2 className="w-4 h-4 text-[#0A2463] dark:text-[#3E92CC] shrink-0" />
                                  <span className="font-display text-xs sm:text-sm font-bold text-[#0A2463] dark:text-sky-100">
                                    {unitName === 'ALL'
                                      ? 'Akun Super Admin & Lintas Unit (ALL)'
                                      : `Unit Sekolah: ${unitName}`}
                                  </span>
                                  <span className="px-2 py-0.5 rounded-lg text-[11px] font-bold bg-white dark:bg-slate-900 border border-sky-200 dark:border-sky-800 text-[#0A2463] dark:text-sky-200 tabular-nums">
                                    {unitStats.total} Akun
                                  </span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => {
                                    const allInUnit = unitStats.ids.every((id) => selectedUserIds.includes(id));
                                    if (allInUnit) {
                                      const setIds = new Set(unitStats.ids);
                                      setSelectedUserIds((prev) => prev.filter((id) => !setIds.has(id)));
                                    } else {
                                      setSelectedUserIds((prev) => Array.from(new Set([...prev, ...unitStats.ids])));
                                    }
                                  }}
                                  className={`min-h-[30px] px-2.5 py-1 rounded-lg border text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                                    allUnitSelected
                                      ? 'bg-[#0A2463] dark:bg-[#3E92CC] border-[#0A2463] dark:border-[#3E92CC] text-white dark:text-slate-950'
                                      : 'bg-white dark:bg-slate-900 border-sky-200 dark:border-sky-700 text-[#0A2463] dark:text-sky-200 hover:border-[#3E92CC]'
                                  }`}
                                >
                                  <CheckCheck className="w-3.5 h-3.5" />
                                  <span>
                                    {allUnitSelected
                                      ? 'Batalkan Pilih Unit'
                                      : `Pilih Unit (${unitStats.total})`}
                                  </span>
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      }

                      nodes.push(
                        <tr
                          key={`${u.user_id}-${u.email}-${uIdx}`}
                          className={`hover:bg-slate-50/70 dark:hover:bg-slate-800/40 ${
                            isSelected ? 'bg-sky-50/60 dark:bg-sky-950/20' : ''
                          }`}
                        >
                          <td className="py-3 px-3 text-center">
                            <input
                              type="checkbox"
                              aria-label={`Pilih akun ${u.nama_lengkap}`}
                              checked={isSelected}
                              onChange={() => {
                                setSelectedUserIds((prev) =>
                                  prev.includes(u.user_id)
                                    ? prev.filter((id) => id !== u.user_id)
                                    : [...prev, u.user_id]
                                );
                              }}
                              className="w-4 h-4 rounded text-[#0A2463] focus:ring-[#3E92CC] cursor-pointer"
                            />
                          </td>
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
                          <td className="py-3 px-4 text-xs font-medium">
                            <span
                              className={`inline-block px-2.5 py-1 rounded-lg font-semibold ${
                                u.role === 'Super Admin'
                                  ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800'
                                  : 'bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-800'
                              }`}
                            >
                              {formatUserRoleLabel(u.role, u.unit_sekolah)}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-xs">
                            {!u.unit_sekolah || u.unit_sekolah === 'ALL' ? (
                              <span className="inline-block px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-medium">
                                Semua Unit Sekolah
                              </span>
                            ) : (
                              <span className="inline-block px-2.5 py-1 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-[#0A2463] dark:text-blue-200 border border-blue-200 dark:border-blue-800 font-semibold">
                                {u.unit_sekolah}
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4 text-xs">
                            {u.angkatan_pic === 'ALL' ? (
                              <span className="inline-block px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-medium">
                                Semua Angkatan
                              </span>
                            ) : u.role !== 'Super Admin' && u.unit_sekolah && u.unit_sekolah !== 'ALL' ? (
                              <div className="space-y-0.5">
                                <span className="inline-block px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800 font-semibold">
                                  Semua Angkatan (Per Unit)
                                </span>
                                <p className="text-[10px] text-slate-500 dark:text-slate-400 tabular-nums">
                                  Catatan PIC: Akt {u.angkatan_pic}
                                </p>
                              </div>
                            ) : (
                              <span className="inline-block px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 border border-amber-200 dark:border-amber-800 font-bold tabular-nums">
                                Angkatan {u.angkatan_pic}
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4 text-xs font-semibold">
                            <span
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                                u.status_akun === 'Aktif'
                                  ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                                  : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700'
                              }`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${
                                  u.status_akun === 'Aktif' ? 'bg-emerald-500' : 'bg-slate-400'
                                }`}
                              />
                              {u.status_akun}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right align-middle whitespace-nowrap w-[1%]">
                            <div className="grid grid-cols-2 gap-1.5 w-[224px] ml-auto">
                              {u.user_id !== session.user.user_id ? (
                                <button
                                  type="button"
                                  disabled={switchingUserId !== null || u.status_akun !== 'Aktif'}
                                  onClick={() => handleSwitchToUser(u)}
                                  title={
                                    u.status_akun !== 'Aktif'
                                      ? 'Akun Nonaktif — aktifkan terlebih dahulu untuk bertukar pengguna'
                                      : `Bertukar pengguna & masuk langsung sebagai ${u.nama_lengkap} (${formatUserRoleLabel(u.role, u.unit_sekolah)})`
                                  }
                                  className="w-full min-h-[36px] px-2.5 py-1 rounded-lg bg-[#0A2463] hover:bg-[#071947] dark:bg-[#3E92CC] dark:hover:bg-sky-400 text-white dark:text-slate-950 text-xs font-bold inline-flex items-center justify-center gap-1 whitespace-nowrap cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed shadow-xs"
                                >
                                  {switchingUserId === u.user_id ? (
                                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                  ) : (
                                    <LogIn className="w-3.5 h-3.5" />
                                  )}
                                  <span>{switchingUserId === u.user_id ? 'Masuk...' : 'Login'}</span>
                                </button>
                              ) : (
                                <div className="w-full min-h-[36px] px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-[11px] font-semibold text-slate-500 dark:text-slate-400 inline-flex items-center justify-center whitespace-nowrap">
                                  (Sesi Anda)
                                </div>
                              )}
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
                                className="w-full min-h-[36px] px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-[#3E92CC] text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center justify-center whitespace-nowrap cursor-pointer"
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
                                className="w-full min-h-[36px] px-2.5 py-1 rounded-lg border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/50 hover:bg-amber-100 text-xs font-semibold text-amber-900 dark:text-amber-200 inline-flex items-center justify-center gap-1 whitespace-nowrap cursor-pointer"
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
                              ) ? (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDeleteUser(u);
                                  }}
                                  className="w-full min-h-[36px] px-2.5 py-1 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50/50 dark:bg-red-950/30 hover:bg-red-100 text-xs font-semibold text-red-700 dark:text-red-300 inline-flex items-center justify-center gap-1 whitespace-nowrap cursor-pointer"
                                  title="Hapus akun pengurus"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  <span>Hapus</span>
                                </button>
                              ) : (
                                <div className="w-full min-h-[36px] px-2 py-1 rounded-lg bg-slate-50 dark:bg-slate-800/40 text-[11px] text-slate-400 inline-flex items-center justify-center whitespace-nowrap">
                                  -
                                </div>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                      return nodes;
                    })
                  )}
                </tbody>
              </table>
            </div>
          )}

            {filteredUsers.length > 0 && (
              <div className="px-4 py-3 border-t border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-800/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <p className="text-slate-600 dark:text-slate-300 tabular-nums">
                  Menampilkan{' '}
                  <strong className="text-[#0A2463] dark:text-sky-100">
                    {(safeUsersPage - 1) * TABLE_PAGE_SIZE + 1}–
                    {Math.min(safeUsersPage * TABLE_PAGE_SIZE, filteredUsers.length)}
                  </strong>{' '}
                  dari <strong className="text-[#0A2463] dark:text-sky-100">{filteredUsers.length}</strong> akun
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

      {/* TAB 4: BLUEPRINT GOOGLE SHEETS & CODE.GS (SUPER ADMIN ONLY) */}
      {activeTab === 'blueprint' && isSuperAdmin && (
        <div className="space-y-6">
          {/* Connector Form — EKSKLUSIF HANYA DI PANEL ADMIN */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5">
            <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <Database className="w-5 h-5 text-[#3E92CC] shrink-0 mt-0.5" />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-display text-lg font-bold text-[#0A2463] dark:text-sky-100">
                      Database
                    </h2>
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                      Eksklusif Khusus Super Admin
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
                    Masukkan <strong>Link Google Spreadsheet</strong> &amp; <strong>Link Web App Apps Script (/exec)</strong> untuk menyinkronkan seluruh data &amp; pengaturan terkecil melalui <code>Code.gs v2.34.0</code>.
                  </p>
                </div>
              </div>

            </div>

            {/* Backup, Restore, Contoh Data & Reset Database */}
            <div className="p-4 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="space-y-0.5">
                <p className="text-xs font-bold text-[#0A2463] dark:text-sky-100">
                  Backup, Restore, Contoh Data &amp; Reset Database
                </p>
                <p className="text-[11px] text-slate-600 dark:text-slate-400">
                  Simpan/pulihkan JSON (termasuk 30 kunci pengaturan), isi contoh data alumni, atau reset database (menghapus alumni, agenda, dan koordinator dengan tetap menjaga pengaturan tampilan &amp; akun Super Admin).
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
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
                  className="min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-[#3E92CC] text-xs font-semibold text-[#0A2463] dark:text-sky-200 inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                  title="Backup manual seluruh database alumni & agenda ke file JSON"
                >
                  <HardDriveDownload className="w-3.5 h-3.5 text-[#3E92CC]" />
                  <span>Backup JSON</span>
                </button>
                <button
                  type="button"
                  onClick={handleTriggerRestorePicker}
                  className="min-h-[40px] px-3.5 py-2 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/40 hover:border-emerald-500 text-xs font-semibold text-emerald-800 dark:text-emerald-200 inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                  title="Pulihkan database alumni & agenda dari file Backup JSON"
                >
                  <Upload className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>Restore JSON</span>
                </button>
                <button
                  type="button"
                  disabled={seedingSample}
                  onClick={handleSeedSampleAlumniPerSchool}
                  className="min-h-[40px] px-3.5 py-2 rounded-xl border border-sky-200 dark:border-sky-800 bg-sky-50/70 dark:bg-sky-950/40 hover:border-[#3E92CC] text-xs font-semibold text-[#0A2463] dark:text-sky-200 inline-flex items-center gap-1.5 cursor-pointer transition-colors disabled:opacity-60"
                  title="Isi otomatis 2 contoh data alumni per unit sekolah dan kirim ke database"
                >
                  <UserPlus className="w-3.5 h-3.5 text-[#3E92CC]" />
                  <span>{seedingSample ? 'Mengisi...' : 'Isi Contoh Data'}</span>
                </button>
                <button
                  type="button"
                  disabled={resettingDb}
                  onClick={() => setResetDbConfirmOpen(true)}
                  className="min-h-[40px] px-3.5 py-2 rounded-xl border border-red-200 dark:border-red-800 bg-red-50/80 dark:bg-red-950/40 hover:bg-red-100 dark:hover:bg-red-900/50 text-xs font-bold text-red-700 dark:text-red-300 inline-flex items-center gap-1.5 cursor-pointer transition-colors disabled:opacity-60"
                  title="Hapus semua agenda, data alumni, dan user koordinator (pengaturan tampilan & akun Super Admin tetap aman)"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{resettingDb ? 'Mereset...' : 'Reset Data Database'}</span>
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
                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    <button
                      type="button"
                      disabled={seedingSample}
                      onClick={handleSeedSampleAlumniPerSchool}
                      className="font-semibold text-[#0A2463] dark:text-sky-300 hover:text-[#3E92CC] dark:hover:text-sky-200 underline underline-offset-4 inline-flex items-center gap-1 cursor-pointer disabled:opacity-60"
                      title="Isi otomatis 2 contoh data alumni per unit sekolah"
                    >
                      <UserPlus className="w-3.5 h-3.5 text-[#3E92CC]" />
                      <span>{seedingSample ? 'Mengisi...' : 'Isi Contoh Data'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleDownloadDatabaseTemplate}
                      className="font-semibold text-[#0A2463] dark:text-sky-300 hover:text-[#3E92CC] dark:hover:text-sky-200 underline underline-offset-4 inline-flex items-center gap-1 cursor-pointer"
                      title="Unduh file template Excel (.xlsx) struktur 5 tab"
                    >
                      <Download className="w-3.5 h-3.5 text-[#F4B400]" />
                      <span>Unduh Template</span>
                    </button>
                    {openDatabaseUrl && (
                      <a
                        href={openDatabaseUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-emerald-700 dark:text-emerald-300 hover:underline underline-offset-4 inline-flex items-center gap-1"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Buka Database Google Sheets</span>
                      </a>
                    )}
                  </div>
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

          {/* 5 Google Sheets Tabs Blueprint (Minimizable & Tersimpan ke Database) */}
          <section className="space-y-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-display text-base sm:text-lg font-bold text-[#0A2463] dark:text-sky-100">
                    Struktur 5 Tab Google Sheets (Data_Alumni, Users, Info_Reuni, Kategori_Agenda, Pengaturan)
                  </h2>
                  <span className="px-2 py-0.5 rounded-lg text-[11px] font-bold bg-sky-50 dark:bg-sky-950/60 text-[#0A2463] dark:text-sky-200 border border-sky-200 dark:border-sky-800 tabular-nums">
                    5 Tab · 65 Kolom
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Klik <strong>Minimize</strong> untuk meringkas tampilan bagian ini atau tiap tab secara terpisah (status tersimpan otomatis ke database).
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {!sheetsBlueprintMinimized && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleSetAllSheetTabsMinimized(true)}
                      className="min-h-[36px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 hover:border-[#3E92CC] text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <Minimize2 className="w-3.5 h-3.5 text-slate-500" />
                      <span>Minimize Semua Tab</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSetAllSheetTabsMinimized(false)}
                      className="min-h-[36px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 hover:border-[#3E92CC] text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <Maximize2 className="w-3.5 h-3.5 text-[#3E92CC]" />
                      <span>Tampilkan Semua Tab</span>
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={handleToggleBlueprintSectionMinimize}
                  aria-expanded={!sheetsBlueprintMinimized}
                  className="min-h-[36px] px-3.5 py-1.5 rounded-xl bg-[#0A2463] hover:bg-[#071947] dark:bg-[#3E92CC] dark:hover:bg-sky-400 text-white dark:text-slate-950 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  {sheetsBlueprintMinimized ? (
                    <>
                      <Maximize2 className="w-3.5 h-3.5 text-[#F4B400] dark:text-[#0A2463]" />
                      <span>Tampilkan Struktur 5 Tab</span>
                      <ChevronDown className="w-3.5 h-3.5" />
                    </>
                  ) : (
                    <>
                      <Minimize2 className="w-3.5 h-3.5 text-[#F4B400] dark:text-[#0A2463]" />
                      <span>Minimize Bagian Ini</span>
                      <ChevronUp className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </div>
            </div>

            {!sheetsBlueprintMinimized &&
              SHEETS_BLUEPRINT.map((sheet) => {
                const isTabMinimized = Boolean(minimizedSheetTabs[sheet.tabName]);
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
                    <div
                      className={`px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                        isTabMinimized ? '' : 'border-b border-slate-200 dark:border-slate-800'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-display text-base font-bold text-[#0A2463] dark:text-sky-100">
                            Tab: <span className="font-mono">{sheet.tabName}</span>
                          </h3>
                          <span className="px-2 py-0.5 rounded-lg text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 tabular-nums">
                            {sheet.columns.length} Kolom
                          </span>
                          {isTabMinimized && (
                            <span className="text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                              (Diminimize)
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                          {sheet.description}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleCopyText(sheet.tabName, headerRowText)}
                          className="min-h-[36px] px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-[#3E92CC] text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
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
                        <button
                          type="button"
                          onClick={() => handleToggleSingleSheetMinimize(sheet.tabName)}
                          aria-expanded={!isTabMinimized}
                          className="min-h-[36px] px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 hover:border-[#3E92CC] text-xs font-semibold text-[#0A2463] dark:text-sky-200 inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                          title={isTabMinimized ? `Tampilkan isi tab ${sheet.tabName}` : `Minimize tab ${sheet.tabName}`}
                        >
                          {isTabMinimized ? (
                            <>
                              <ChevronDown className="w-3.5 h-3.5" />
                              <span>Tampilkan</span>
                            </>
                          ) : (
                            <>
                              <ChevronUp className="w-3.5 h-3.5" />
                              <span>Minimize</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    {!isTabMinimized && (
                      <>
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
                      </>
                    )}
                  </div>
                );
              })}
          </section>

          {/* Code.gs Complete Source (Minimizable & Tersimpan ke Database) */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
            <div
              className={`px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                codeGsMinimized ? '' : 'border-b border-slate-200 dark:border-slate-800'
              }`}
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-display text-base font-bold text-[#0A2463] dark:text-sky-100">
                    Google Apps Script (<span className="font-mono">Code.gs</span>) Lengkap
                  </h3>
                  <span className="px-2 py-0.5 rounded-lg text-[11px] font-bold bg-sky-50 dark:bg-sky-950/60 text-[#0A2463] dark:text-sky-200 border border-sky-200 dark:border-sky-800 font-mono">
                    v2.34.0
                  </span>
                  {codeGsMinimized && (
                    <span className="text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                      (Diminimize)
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  Skrip <span className="font-mono font-semibold">v2.34.0</span> di bawah sudah <strong>lengkap &amp; siap pakai</strong> untuk 5 tab Google Sheets (<code>Data_Alumni</code> 32 kolom, <code>Users</code> 10 kolom, <code>Info_Reuni</code> 13 kolom + status persetujuan, <code>Kategori_Agenda</code> 6 kolom + status persetujuan, <code>Pengaturan</code> 30 kunci termasuk <code>custom_school_units</code> &amp; <code>charts_minimized</code>), endpoint <code>ping</code> cek status DB, <code>adminImportAlumni</code> (impor Excel langsung oleh Super Admin &amp; Koordinator), <code>adminResetDatabase</code> (reset alumni, agenda, dan koordinator dengan menjaga pengaturan &amp; Super Admin), notifikasi otomatis menutup dalam 5 detik, laporan PDF per unit sekolah sesuai peran, serta sinkronisasi dua arah penuh antar-perangkat.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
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
                <button
                  type="button"
                  onClick={handleToggleCodeGsMinimize}
                  aria-expanded={!codeGsMinimized}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 hover:border-[#3E92CC] text-xs font-semibold text-[#0A2463] dark:text-sky-200 inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                  title={codeGsMinimized ? 'Tampilkan sumber Code.gs lengkap' : 'Minimize tampilan Code.gs'}
                >
                  {codeGsMinimized ? (
                    <>
                      <ChevronDown className="w-3.5 h-3.5" />
                      <span>Tampilkan</span>
                    </>
                  ) : (
                    <>
                      <ChevronUp className="w-3.5 h-3.5" />
                      <span>Minimize</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {!codeGsMinimized && (
              <pre className="p-5 bg-slate-950 text-slate-100 text-xs font-mono overflow-x-auto max-h-80 leading-relaxed">
                {completeCodeGs}
              </pre>
            )}
          </section>
        </div>
      )}

      {/* TAB 5: PENGATURAN TAMPILAN (SUPER ADMIN ONLY) */}
      {activeTab === 'pengaturan' && isSuperAdmin && (
        <div className="space-y-6">
          {brandingNotice && (
            <div
              role="status"
              aria-live="polite"
              className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs sm:text-sm font-medium px-4 py-3 rounded-xl flex items-center justify-between gap-3"
            >
              <span>{brandingNotice}</span>
              <button
                type="button"
                onClick={() => setBrandingNotice('')}
                className="text-xs underline shrink-0 cursor-pointer tabular-nums"
              >
                Tutup ({brandingNoticeSecondsLeft}d)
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
                      src={resolveAppAssetUrl(inputLogoUrl)}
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
                src={resolveAppAssetUrl(inputBannerUrl || DEFAULT_BANNER_URL)}
                alt="Pratinjau Banner"
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = resolveAppAssetUrl(DEFAULT_BANNER_URL);
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-900/40 to-transparent" />
              <div className="relative z-10 p-4 sm:p-5 flex items-center gap-3 text-white w-full">
                <div className="w-12 h-12 rounded-xl bg-white/95 dark:bg-slate-900/95 p-1.5 shadow flex items-center justify-center shrink-0 border border-white/20">
                  {inputLogoUrl ? (
                    <img
                      src={resolveAppAssetUrl(inputLogoUrl)}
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
                        src={resolveAppAssetUrl(inputLogoUrl)}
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
                        src={resolveAppAssetUrl(inputLogoUrl)}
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
                  onChange={(e) => {
                    setInputLogoUrl(e.target.value);
                    setLogoFitInfo('');
                  }}
                  placeholder="https://... atau biarkan kosong untuk logo bawaan"
                  className="w-full min-h-[42px] px-3.5 bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm font-mono focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3E92CC]"
                />
                {logoFitInfo && (
                  <p className="text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                    {logoFitInfo}
                  </p>
                )}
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
                      setLogoFitInfo('');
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
                <strong>Tips Logo (Auto-Fit 256×256 px):</strong> Ukuran logo yang diunggah otomatis disesuaikan agar tetap proporsional dan tersimpan ringkas ke Google Sheets saat Anda menekan <strong>Simpan Pengaturan Tampilan</strong>.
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
                  placeholder="mis. ALSTAR"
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

              {/* Fixed Official Creator Attribution */}
              <div className="p-3 rounded-xl bg-sky-50/70 dark:bg-sky-950/30 border border-sky-200/80 dark:border-sky-800/70 flex items-center justify-between gap-2 text-xs">
                <div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Pengembang / Pembuat Resmi (Tetap)
                  </p>
                  <p className="font-bold text-[#0A2463] dark:text-sky-100 mt-0.5">
                    {DEFAULT_APP_CREATOR}
                  </p>
                </div>
                <span className="px-2 py-0.5 rounded-md bg-white dark:bg-slate-900 border border-sky-200 dark:border-sky-800 text-[10px] font-bold text-[#0A2463] dark:text-sky-200 shrink-0">
                  Terkunci Sistem
                </span>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setInputAppName(DEFAULT_APP_NAME);
                    setInputAppTagline(DEFAULT_APP_TAGLINE);
                    setBrandingNotice('Nama dan tagline dikembalikan ke bawaan ALSTAR. Klik Simpan untuk menerapkan.');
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
                    Pilih preset kegiatan Tarakanita, masukkan URL eksternal, atau unggah gambar sendiri (dimensi otomatis disesuaikan ke rasio banner 1200×450 px)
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

            {/* Active Custom Uploaded Banner Highlight (when not matching a built-in preset) */}
            {inputBannerUrl && !BANNER_PRESETS.some((p) => p.url === inputBannerUrl) && (
              <div className="p-3.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/70 flex flex-col sm:flex-row sm:items-center gap-3">
                <div className="w-full sm:w-44 h-20 rounded-lg overflow-hidden border border-emerald-200 dark:border-emerald-800 shrink-0 bg-slate-100 dark:bg-slate-800">
                  <img
                    src={resolveAppAssetUrl(inputBannerUrl)}
                    alt="Banner Kustom Terpilih"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = resolveAppAssetUrl(DEFAULT_BANNER_URL);
                    }}
                  />
                </div>
                <div className="flex-1 min-w-0 space-y-1">
                  <p className="text-xs font-bold text-emerald-900 dark:text-emerald-200">
                    Banner Kustom Aktif di Pratinjau
                  </p>
                  <p className="text-[11px] text-emerald-800 dark:text-emerald-300 leading-relaxed">
                    {bannerFitInfo || 'Gambar banner kustom siap diterapkan (otomatis menyesuaikan rasio banner).'} Klik <strong>Simpan Pengaturan Tampilan</strong> untuk menyimpan ke database Google Sheets.
                  </p>
                </div>
              </div>
            )}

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
                        setBannerFitInfo('');
                        setBrandingNotice(`Banner diubah ke "${preset.title}". Klik Simpan Pengaturan Tampilan untuk menerapkan ke database.`);
                      }}
                      className={`relative text-left rounded-xl overflow-hidden border p-2 transition-all cursor-pointer group flex flex-col justify-between ${
                        isSelected
                          ? 'border-[#0A2463] dark:border-[#3E92CC] ring-2 ring-[#0A2463]/30 dark:ring-[#3E92CC]/50 bg-sky-50/50 dark:bg-sky-950/40 shadow-sm'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/60 hover:border-[#3E92CC]'
                      }`}
                    >
                      <div className="relative h-28 w-full rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-700 mb-2">
                        <img
                          src={resolveAppAssetUrl(preset.url)}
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
                  onChange={(e) => {
                    setInputBannerUrl(e.target.value);
                    setBannerFitInfo('');
                  }}
                  placeholder="https://... atau klik Unggah Banner Sendiri"
                  className="flex-1 min-h-[42px] px-3.5 bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm font-mono focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3E92CC]"
                />
                <button
                  type="button"
                  onClick={() => {
                    setInputBannerUrl(DEFAULT_BANNER_URL);
                    setBannerFitInfo('');
                    setBrandingNotice('Banner direset ke Kampus Sekolah Tarakanita (Default). Klik Simpan Pengaturan Tampilan untuk menyimpan ke database.');
                  }}
                  className="min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-600 dark:text-slate-300 inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset ke Banner Tarakanita</span>
                </button>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Gambar banner dengan ukuran atau rasio tidak sesuai (mis. potret/persegi/terlalu besar) otomatis disesuaikan ke proporsi banner <strong>1200×450 px</strong> dan terkompresi agar langsung tersimpan ke Google Sheets saat menekan <strong>Simpan Pengaturan Tampilan</strong>.
              </p>
            </div>
          </section>

          {/* Bagian 4: Kategori Unit Sekolah Tarakanita */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-sky-50 dark:bg-sky-950/50 flex items-center justify-center text-[#3E92CC] font-bold text-xs">
                  4
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-[#0A2463] dark:text-sky-100">
                    Kategori Unit Sekolah Tarakanita ({schoolUnitOptions.length} Unit)
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Tambahkan sekolah Yayasan Tarakanita baru jika belum tercantum pada daftar bawaan. Perubahan langsung tersimpan ke database dan otomatis muncul di Tracer Form, Direktori, Grafik, Excel, &amp; Laporan PDF.
                  </p>
                </div>
              </div>
              <span className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-sky-50 dark:bg-sky-950/60 border border-sky-200 dark:border-sky-800 text-[#0A2463] dark:text-sky-200 shrink-0 tabular-nums">
                {customSchoolUnitsList.length} Unit Kustom
              </span>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <input
                type="text"
                value={newSchoolUnitInput}
                onChange={(e) => setNewSchoolUnitInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    void handleAddCustomSchoolUnit();
                  }
                }}
                placeholder="Nama unit sekolah baru (mis. SMK Tarakanita Jakarta / SMA Tarakanita ...)"
                className="flex-1 min-h-[42px] px-3.5 bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3E92CC]"
              />
              <button
                type="button"
                disabled={savingSchoolUnits || !newSchoolUnitInput.trim()}
                onClick={() => void handleAddCustomSchoolUnit()}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-[#0A2463] hover:bg-[#071947] dark:bg-[#3E92CC] dark:hover:bg-sky-400 text-white dark:text-slate-950 text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 shrink-0"
              >
                {savingSchoolUnits ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Plus className="w-4 h-4 text-[#F4B400] dark:text-[#0A2463]" />
                )}
                <span>Tambah Unit Sekolah</span>
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {schoolUnitOptions.map((unit) => {
                const isDefault = isDefaultSchoolUnit(unit);
                const isCustomStored = customSchoolUnitsList.some(
                  (c) => c.toLowerCase().trim() === unit.toLowerCase().trim()
                );
                return (
                  <div
                    key={unit}
                    className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs ${
                      isDefault
                        ? 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                        : 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                    }`}
                  >
                    <Building2 className="w-3.5 h-3.5 text-[#3E92CC] shrink-0" />
                    <span className="font-semibold">{unit}</span>
                    {isDefault ? (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-200/80 dark:bg-slate-700 text-slate-600 dark:text-slate-300 font-medium">
                        Standar
                      </span>
                    ) : isCustomStored ? (
                      <button
                        type="button"
                        disabled={savingSchoolUnits}
                        onClick={() => handleRemoveCustomSchoolUnit(unit)}
                        className="p-0.5 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/50 rounded cursor-pointer disabled:opacity-50"
                        title={`Hapus unit kustom "${unit}"`}
                        aria-label={`Hapus unit kustom ${unit}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    ) : (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-sky-100 dark:bg-sky-900 text-[#0A2463] dark:text-sky-200 font-medium">
                        Data Alumni
                      </span>
                    )}
                  </div>
                );
              })}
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

      {/* MODAL: EDIT ALUMNI (LENGKAP 32 KOLOM) */}
      {editingAlumni && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveAlumniEdit}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-3xl p-6 space-y-5 max-h-[90vh] overflow-y-auto shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-display text-lg font-bold text-[#0A2463] dark:text-sky-100">
                    Edit Data Alumni · {editingAlumni.nama_lengkap}
                  </h3>
                  <span className="px-2 py-0.5 rounded-lg bg-sky-50 dark:bg-sky-950/60 border border-sky-200 dark:border-sky-800 font-mono text-[11px] font-semibold text-[#0A2463] dark:text-sky-200">
                    {editingAlumni.id_alumni}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                  Perbarui seluruh detail identitas, kontak, studi lanjut, karier, hingga pesan alumni (32 kolom Data_Alumni). Terakhir diperbarui:{' '}
                  <span className="font-mono">
                    {editingAlumni.updated_at ? new Date(editingAlumni.updated_at).toLocaleString('id-ID') : '-'}
                  </span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingAlumni(null)}
                aria-label="Tutup modal edit"
                className="min-h-[36px] min-w-[36px] rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-500 hover:text-[#0A2463] dark:hover:text-white cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Bagian 1: Identitas Pribadi & Asal Sekolah */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#3E92CC] dark:text-sky-300">
                1. Identitas Pribadi &amp; Sekolah Tarakanita
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-sm">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Unit Sekolah Tarakanita {hasUnitRestriction && '(Terkunci Sekolah Koordinator)'}
                  </label>
                  <select
                    disabled={hasUnitRestriction}
                    value={editingAlumni.unit_sekolah || 'SMA Tarakanita Citra Raya'}
                    onChange={(e) =>
                      setEditingAlumni({ ...editingAlumni, unit_sekolah: e.target.value })
                    }
                    className="w-full min-h-[40px] px-3 bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl disabled:opacity-60"
                  >
                    {schoolUnitOptions.map((unit) => (
                      <option key={unit} value={unit}>
                        {unit}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Status Verifikasi {isCurrentSessionAlumni(editingAlumni) && editingAlumni.status_verifikasi === 'Terverifikasi' && '(Terkunci Akun Aktif)'}
                  </label>
                  <select
                    disabled={isCurrentSessionAlumni(editingAlumni) && editingAlumni.status_verifikasi === 'Terverifikasi'}
                    value={editingAlumni.status_verifikasi}
                    onChange={(e) =>
                      setEditingAlumni({
                        ...editingAlumni,
                        status_verifikasi: e.target.value as AlumniRecord['status_verifikasi'],
                      })
                    }
                    className="w-full min-h-[40px] px-3 bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl disabled:opacity-65 disabled:cursor-not-allowed"
                  >
                    <option value="Terverifikasi">Terverifikasi</option>
                    <option value="Menunggu Verifikasi">Belum Terverifikasi</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Nama Lengkap *
                  </label>
                  <input
                    required
                    type="text"
                    value={editingAlumni.nama_lengkap}
                    onChange={(e) =>
                      setEditingAlumni({ ...editingAlumni, nama_lengkap: e.target.value })
                    }
                    className="w-full min-h-[40px] px-3 bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Nama Panggilan
                  </label>
                  <input
                    type="text"
                    value={editingAlumni.nama_panggilan || ''}
                    onChange={(e) =>
                      setEditingAlumni({ ...editingAlumni, nama_panggilan: e.target.value })
                    }
                    className="w-full min-h-[40px] px-3 bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Jenis Kelamin
                  </label>
                  <select
                    value={editingAlumni.jenis_kelamin || 'Laki-laki'}
                    onChange={(e) =>
                      setEditingAlumni({
                        ...editingAlumni,
                        jenis_kelamin: e.target.value as AlumniRecord['jenis_kelamin'],
                      })
                    }
                    className="w-full min-h-[40px] px-3 bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl"
                  >
                    <option value="Laki-laki">Laki-laki</option>
                    <option value="Perempuan">Perempuan</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Tempat Lahir
                  </label>
                  <input
                    type="text"
                    value={editingAlumni.tempat_lahir || ''}
                    onChange={(e) =>
                      setEditingAlumni({ ...editingAlumni, tempat_lahir: e.target.value })
                    }
                    className="w-full min-h-[40px] px-3 bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Tanggal Lahir
                  </label>
                  <input
                    type="date"
                    value={editingAlumni.tanggal_lahir || ''}
                    onChange={(e) =>
                      setEditingAlumni({ ...editingAlumni, tanggal_lahir: e.target.value })
                    }
                    className="w-full min-h-[40px] px-3 bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Angkatan {hasAngkatanRestriction && '(Terkunci Angkatan PIC)'}
                  </label>
                  <select
                    disabled={hasAngkatanRestriction}
                    value={editingAlumni.angkatan}
                    onChange={(e) => {
                      const nextAng = Number(e.target.value);
                      const matched = ANGKATAN_LIST.find((a) => a.angkatan === nextAng);
                      setEditingAlumni({
                        ...editingAlumni,
                        angkatan: nextAng,
                        tahun_lulus: matched ? matched.tahunLulus : editingAlumni.tahun_lulus,
                      });
                    }}
                    className="w-full min-h-[40px] px-3 bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl disabled:opacity-60"
                  >
                    {ANGKATAN_LIST.map((item) => (
                      <option key={item.angkatan} value={item.angkatan}>
                        Angkatan {item.angkatan} ({item.tahunLulus})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Tahun Lulus
                  </label>
                  <input
                    type="number"
                    min={1980}
                    max={2040}
                    readOnly={hasAngkatanRestriction}
                    value={editingAlumni.tahun_lulus}
                    onChange={(e) =>
                      setEditingAlumni({
                        ...editingAlumni,
                        tahun_lulus: Number(e.target.value) || editingAlumni.tahun_lulus,
                      })
                    }
                    className="w-full min-h-[40px] px-3 bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl tabular-nums read-only:opacity-60"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Jurusan / Peminatan
                  </label>
                  <select
                    value={editingAlumni.jurusan_sma || 'IPA'}
                    onChange={(e) =>
                      setEditingAlumni({
                        ...editingAlumni,
                        jurusan_sma: e.target.value as AlumniRecord['jurusan_sma'],
                      })
                    }
                    className="w-full min-h-[40px] px-3 bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl"
                  >
                    <option value="IPA">IPA</option>
                    <option value="IPS">IPS</option>
                    <option value="Bahasa">Bahasa</option>
                    <option value="Kurikulum Merdeka">Kurikulum Merdeka</option>
                  </select>
                </div>

                <div className="sm:col-span-2 lg:col-span-3 space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Foto Profil Alumni (Opsional · otomatis disesuaikan ke 400×400 px)
                  </label>
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                    {editingAlumni.foto_url && (
                      <img
                        src={editingAlumni.foto_url}
                        alt={editingAlumni.nama_lengkap}
                        className="w-10 h-10 rounded-xl object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                      />
                    )}
                    <input
                      type="text"
                      value={editingAlumni.foto_url || ''}
                      onChange={(e) => {
                        setAlumniPhotoFitInfo('');
                        setEditingAlumni({ ...editingAlumni, foto_url: e.target.value });
                      }}
                      placeholder="https://... atau klik Unggah Foto"
                      className="flex-1 min-h-[40px] px-3 bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl font-mono text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => alumniPhotoFileInputRef.current?.click()}
                      className="min-h-[40px] px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 hover:border-[#3E92CC] text-xs font-semibold text-[#0A2463] dark:text-sky-200 inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0 transition-colors"
                    >
                      <Upload className="w-3.5 h-3.5 text-[#3E92CC]" />
                      <span>Unggah Foto</span>
                    </button>
                  </div>
                  {alumniPhotoFitInfo && (
                    <p className="text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                      {alumniPhotoFitInfo}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Bagian 2: Kontak, Domisili & Media Sosial */}
            <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#3E92CC] dark:text-sky-300">
                2. Kontak, Domisili &amp; Media Sosial
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-sm">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Nomor WhatsApp / Telepon (bisa awalan 0)
                  </label>
                  <input
                    type="tel"
                    value={editingAlumni.no_whatsapp || ''}
                    onChange={(e) =>
                      setEditingAlumni({
                        ...editingAlumni,
                        no_whatsapp: e.target.value.replace(/[^0-9+\-\s]/g, ''),
                      })
                    }
                    placeholder="0812xxxxxxxx"
                    className="w-full min-h-[40px] px-3 bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl tabular-nums"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    value={editingAlumni.email || ''}
                    onChange={(e) =>
                      setEditingAlumni({ ...editingAlumni, email: e.target.value })
                    }
                    placeholder="nama@email.com"
                    className="w-full min-h-[40px] px-3 bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Privasi Kontak
                  </label>
                  <select
                    value={editingAlumni.privasi_kontak || 'Hanya Admin Sekolah'}
                    onChange={(e) =>
                      setEditingAlumni({
                        ...editingAlumni,
                        privasi_kontak: e.target.value as AlumniRecord['privasi_kontak'],
                      })
                    }
                    className="w-full min-h-[40px] px-3 bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl"
                  >
                    <option value="Tampilkan ke Alumni">Tampilkan ke Alumni</option>
                    <option value="Hanya Admin Sekolah">Hanya Admin Sekolah</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Kota Domisili
                  </label>
                  <input
                    type="text"
                    value={editingAlumni.kota_domisili || ''}
                    onChange={(e) =>
                      setEditingAlumni({ ...editingAlumni, kota_domisili: e.target.value })
                    }
                    className="w-full min-h-[40px] px-3 bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Negara Domisili
                  </label>
                  <input
                    type="text"
                    value={editingAlumni.negara_domisili || 'Indonesia'}
                    onChange={(e) =>
                      setEditingAlumni({ ...editingAlumni, negara_domisili: e.target.value })
                    }
                    className="w-full min-h-[40px] px-3 bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Instagram Handle
                  </label>
                  <input
                    type="text"
                    value={editingAlumni.instagram_handle || ''}
                    onChange={(e) =>
                      setEditingAlumni({ ...editingAlumni, instagram_handle: e.target.value })
                    }
                    placeholder="@username"
                    className="w-full min-h-[40px] px-3 bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl"
                  />
                </div>

                <div className="sm:col-span-2 lg:col-span-3">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    LinkedIn URL
                  </label>
                  <input
                    type="url"
                    value={editingAlumni.linkedin_url || ''}
                    onChange={(e) =>
                      setEditingAlumni({ ...editingAlumni, linkedin_url: e.target.value })
                    }
                    placeholder="https://linkedin.com/in/..."
                    className="w-full min-h-[40px] px-3 bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl font-mono text-xs"
                  />
                </div>

                <div className="sm:col-span-2 lg:col-span-3">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Alamat Lengkap (Privat Admin/PIC)
                  </label>
                  <textarea
                    rows={2}
                    value={editingAlumni.alamat_lengkap || ''}
                    onChange={(e) =>
                      setEditingAlumni({ ...editingAlumni, alamat_lengkap: e.target.value })
                    }
                    className="w-full p-3 bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl resize-none"
                  />
                </div>
              </div>
            </div>

            {/* Bagian 3: Tracer Study, Karier & Mentoring */}
            <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#3E92CC] dark:text-sky-300">
                3. Tracer Study Pendidikan Lanjutan, Karier &amp; Mentoring
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-sm">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Status Studi Lanjutan
                  </label>
                  <select
                    value={editingAlumni.status_studi || 'Tidak Kuliah'}
                    onChange={(e) =>
                      setEditingAlumni({
                        ...editingAlumni,
                        status_studi: e.target.value as AlumniRecord['status_studi'],
                      })
                    }
                    className="w-full min-h-[40px] px-3 bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl"
                  >
                    <option value="Tidak Kuliah">Tidak Kuliah</option>
                    <option value="D3">D3</option>
                    <option value="S1">S1</option>
                    <option value="S2">S2</option>
                    <option value="S3">S3</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Perguruan Tinggi
                  </label>
                  <input
                    type="text"
                    value={editingAlumni.nama_kampus || ''}
                    onChange={(e) =>
                      setEditingAlumni({ ...editingAlumni, nama_kampus: e.target.value })
                    }
                    className="w-full min-h-[40px] px-3 bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Jalur Masuk Kuliah
                  </label>
                  <select
                    value={editingAlumni.jalur_masuk || '-'}
                    onChange={(e) =>
                      setEditingAlumni({
                        ...editingAlumni,
                        jalur_masuk: e.target.value as AlumniRecord['jalur_masuk'],
                      })
                    }
                    className="w-full min-h-[40px] px-3 bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl"
                  >
                    <option value="-">-</option>
                    <option value="SNBP">SNBP</option>
                    <option value="SNBT">SNBT</option>
                    <option value="Mandiri">Mandiri</option>
                    <option value="Beasiswa">Beasiswa</option>
                    <option value="Kedinasan">Kedinasan</option>
                  </select>
                </div>

                <div className="sm:col-span-2 lg:col-span-3">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Fakultas &amp; Program Studi
                  </label>
                  <input
                    type="text"
                    value={editingAlumni.fakultas_prodi || ''}
                    onChange={(e) =>
                      setEditingAlumni({ ...editingAlumni, fakultas_prodi: e.target.value })
                    }
                    className="w-full min-h-[40px] px-3 bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Status Aktivitas Saat Ini
                  </label>
                  <select
                    value={editingAlumni.status_aktivitas || 'Bekerja'}
                    onChange={(e) =>
                      setEditingAlumni({
                        ...editingAlumni,
                        status_aktivitas: e.target.value as AlumniRecord['status_aktivitas'],
                      })
                    }
                    className="w-full min-h-[40px] px-3 bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl"
                  >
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
                    Bidang Industri / Profesi
                  </label>
                  <input
                    type="text"
                    value={editingAlumni.bidang_industri || ''}
                    onChange={(e) =>
                      setEditingAlumni({ ...editingAlumni, bidang_industri: e.target.value })
                    }
                    className="w-full min-h-[40px] px-3 bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Jabatan / Posisi
                  </label>
                  <input
                    type="text"
                    value={editingAlumni.jabatan_posisi || ''}
                    onChange={(e) =>
                      setEditingAlumni({ ...editingAlumni, jabatan_posisi: e.target.value })
                    }
                    className="w-full min-h-[40px] px-3 bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Perusahaan / Instansi / Usaha
                  </label>
                  <input
                    type="text"
                    value={editingAlumni.nama_perusahaan || ''}
                    onChange={(e) =>
                      setEditingAlumni({ ...editingAlumni, nama_perusahaan: e.target.value })
                    }
                    className="w-full min-h-[40px] px-3 bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Waktu Tunggu Kerja
                  </label>
                  <select
                    value={editingAlumni.waktu_tunggu_kerja || '-'}
                    onChange={(e) =>
                      setEditingAlumni({
                        ...editingAlumni,
                        waktu_tunggu_kerja: e.target.value as AlumniRecord['waktu_tunggu_kerja'],
                      })
                    }
                    className="w-full min-h-[40px] px-3 bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl"
                  >
                    <option value="-">-</option>
                    <option value="< 3 bulan">&lt; 3 bulan</option>
                    <option value="3–6 bulan">3–6 bulan</option>
                    <option value="> 6 bulan">&gt; 6 bulan</option>
                    <option value="Setelah lulus kuliah">Setelah lulus kuliah</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Bersedia Jadi Mentor?
                  </label>
                  <select
                    value={editingAlumni.bersedia_mentor || 'Belum Saat Ini'}
                    onChange={(e) =>
                      setEditingAlumni({
                        ...editingAlumni,
                        bersedia_mentor: e.target.value as AlumniRecord['bersedia_mentor'],
                      })
                    }
                    className="w-full min-h-[40px] px-3 bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl"
                  >
                    <option value="Ya">Ya</option>
                    <option value="Belum Saat Ini">Belum Saat Ini</option>
                  </select>
                </div>

                <div className="sm:col-span-2 lg:col-span-3">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Kesan &amp; Pesan untuk Sekolah Tarakanita
                  </label>
                  <textarea
                    rows={2}
                    value={editingAlumni.kesan_pesan || ''}
                    onChange={(e) =>
                      setEditingAlumni({ ...editingAlumni, kesan_pesan: e.target.value })
                    }
                    className="w-full p-3 bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl resize-none"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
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
              {agendaForm.info_id
                ? 'Edit Pengumuman Reuni'
                : isSuperAdmin
                ? 'Buat Pengumuman Reuni'
                : 'Usulkan Pengumuman Reuni (Butuh Persetujuan Admin)'}
            </h3>
            {!isSuperAdmin && (
              <p className="text-xs text-amber-800 dark:text-amber-200 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-xl px-3 py-2">
                Pengumuman yang diajukan Koordinator Alumni otomatis berstatus <strong>Menunggu Persetujuan</strong> sampai disetujui oleh Super Admin.
              </p>
            )}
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
                  {!hasAngkatanRestriction ? (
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
                      value={`Angkatan ${userAngkatanScope}`}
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
                  Unit Sekolah Penyelenggara {hasUnitRestriction ? '(Terkunci Sekolah Koordinator)' : '(Opsional)'}
                </label>
                {hasUnitRestriction ? (
                  <input
                    readOnly
                    value={userUnitScope}
                    className="w-full min-h-[42px] px-3 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-600 dark:text-slate-300"
                  />
                ) : (
                  <select
                    value={agendaForm.unit_sekolah}
                    onChange={(e) => setAgendaForm({ ...agendaForm, unit_sekolah: e.target.value })}
                    className="w-full min-h-[42px] px-3 bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl"
                  >
                    <option value="">Seluruh Unit Yayasan Tarakanita</option>
                    {schoolUnitOptions.map((unit) => (
                      <option key={unit} value={unit}>
                        {unit}
                      </option>
                    ))}
                  </select>
                )}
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

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Poster / Gambar Agenda (Opsional · otomatis disesuaikan ke 960×540 px)
                </label>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                  {agendaForm.gambar && (
                    <img
                      src={resolveAppAssetUrl(agendaForm.gambar)}
                      alt="Pratinjau Poster Agenda"
                      className="w-20 h-11 rounded-lg object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                    />
                  )}
                  <input
                    type="text"
                    value={agendaForm.gambar}
                    onChange={(e) => {
                      setAgendaImageFitInfo('');
                      setAgendaForm({ ...agendaForm, gambar: e.target.value });
                    }}
                    placeholder="https://... atau klik Unggah Poster"
                    className="flex-1 min-h-[42px] px-3 bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl font-mono text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => agendaImageFileInputRef.current?.click()}
                    className="min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 hover:border-[#3E92CC] text-xs font-semibold text-[#0A2463] dark:text-sky-200 inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0 transition-colors"
                  >
                    <Upload className="w-3.5 h-3.5 text-[#3E92CC]" />
                    <span>Unggah Poster</span>
                  </button>
                </div>
                {agendaImageFitInfo && (
                  <p className="text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                    {agendaImageFitInfo}
                  </p>
                )}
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
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Peran
                </label>
                <select
                  value={userForm.role}
                  onChange={(e) =>
                    setUserForm({
                      ...userForm,
                      role: e.target.value as UserRole,
                      ...(e.target.value === 'Super Admin'
                        ? { unit_sekolah: 'ALL', angkatan_pic: 'ALL' }
                        : {}),
                    })
                  }
                  className="w-full min-h-[42px] px-3 bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl"
                >
                  <option value="Koordinator Alumni">
                    {userForm.unit_sekolah && userForm.unit_sekolah !== 'ALL'
                      ? `Koordinator Alumni ${userForm.unit_sekolah}`
                      : 'Koordinator Alumni'}
                  </option>
                  <option value="Super Admin">Super Admin</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Unit Sekolah Tarakanita (Cakupan Utama Koordinator)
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
                    {schoolUnitOptions.map((unit) => (
                      <option key={unit} value={unit}>
                        {unit}
                      </option>
                    ))}
                  </select>
                )}
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                  Untuk peran Koordinator, pengelolaan Data Alumni &amp; antrean konfirmasi otomatis berlaku lintas semua angkatan di Unit Sekolah yang dipilih (unit lain disembunyikan).
                </p>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Angkatan PIC (Bawaan ALL per Unit)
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
                    <option value="ALL">ALL (Semua Angkatan di Unit Ini)</option>
                    {ANGKATAN_LIST.map((x) => (
                      <option key={x.angkatan} value={String(x.angkatan)}>
                        Angkatan {x.angkatan}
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
                  Unit Sekolah Tarakanita {hasUnitRestriction && '(Terkunci Sekolah Koordinator)'}
                </label>
                <select
                  disabled={hasUnitRestriction}
                  value={hasUnitRestriction ? '' : batchEditForm.unit_sekolah}
                  onChange={(e) =>
                    setBatchEditForm({ ...batchEditForm, unit_sekolah: e.target.value })
                  }
                  className="w-full min-h-[42px] px-3 bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl disabled:opacity-60"
                >
                  <option value="">
                    {hasUnitRestriction ? `-- Terkunci: ${userUnitScope} --` : '-- Jangan Ubah Unit Sekolah --'}
                  </option>
                  {schoolUnitOptions.map((unit) => (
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
                  <option value="Menunggu Verifikasi">Belum Terverifikasi</option>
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
              Yakin ingin menghapus permanen <strong>{selectedIds.length} data alumni terpilih</strong>? Pastikan Anda telah mengunduh arsip Excel/PDF atau Backup JSON di tab Database apabila masih diperlukan.
            </p>
            {protectedInSelection.length > 0 && (
              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-300 flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <span>
                  <strong>Perlindungan Akun Aktif:</strong> {protectedInSelection.length} data alumni tertaut dengan akun aktif Anda dan <strong>otomatis dilindungi (tidak akan ikut terhapus atau di-unverifikasi)</strong>.
                </span>
              </div>
            )}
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

      {/* MODAL: BULK EDIT PENGGUNA (SUPER ADMIN) */}
      {userBatchEditOpen && selectedUserIds.length > 0 && isSuperAdmin && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleBatchSaveUsers}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#0A2463] dark:text-sky-100 flex items-center gap-2">
                <Edit3 className="w-5 h-5 text-[#3E92CC]" />
                <span>Bulk Edit {selectedUserIds.length} Akun Pengurus</span>
              </h3>
              <button
                type="button"
                onClick={() => setUserBatchEditOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-400">
              Perubahan yang Anda tentukan di bawah ini akan diterapkan secara serentak ke{' '}
              <strong>{selectedUserIds.length} akun terpilih</strong>.
            </p>

            <div className="space-y-3 text-sm">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Peran Baru
                </label>
                <select
                  value={userBatchEditForm.role}
                  onChange={(e) =>
                    setUserBatchEditForm({
                      ...userBatchEditForm,
                      role: e.target.value as UserRole,
                      ...(e.target.value === 'Super Admin'
                        ? { unit_sekolah: 'ALL', angkatan_pic: 'ALL' }
                        : {}),
                    })
                  }
                  className="w-full min-h-[42px] px-3 bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl"
                >
                  <option value="Koordinator Alumni">
                    {userBatchEditForm.unit_sekolah && userBatchEditForm.unit_sekolah !== 'ALL'
                      ? `Koordinator Alumni ${userBatchEditForm.unit_sekolah}`
                      : 'Koordinator Alumni'}
                  </option>
                  <option value="Super Admin">Super Admin</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Unit Sekolah Tarakanita (Cakupan Utama Koordinator)
                </label>
                {userBatchEditForm.role === 'Super Admin' ? (
                  <input
                    readOnly
                    value="ALL (Seluruh Unit Sekolah)"
                    className="w-full min-h-[42px] px-3 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-500 dark:text-slate-400"
                  />
                ) : (
                  <select
                    value={userBatchEditForm.unit_sekolah}
                    onChange={(e) =>
                      setUserBatchEditForm({ ...userBatchEditForm, unit_sekolah: e.target.value })
                    }
                    className="w-full min-h-[42px] px-3 bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl"
                  >
                    <option value="ALL">ALL (Semua Unit Sekolah)</option>
                    {schoolUnitOptions.map((unit) => (
                      <option key={unit} value={unit}>
                        {unit}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Cakupan Angkatan PIC (Bawaan ALL per Unit)
                </label>
                {userBatchEditForm.role === 'Super Admin' ? (
                  <input
                    readOnly
                    value="ALL (Semua Angkatan)"
                    className="w-full min-h-[42px] px-3 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-500 dark:text-slate-400"
                  />
                ) : (
                  <select
                    value={userBatchEditForm.angkatan_pic}
                    onChange={(e) =>
                      setUserBatchEditForm({ ...userBatchEditForm, angkatan_pic: e.target.value })
                    }
                    className="w-full min-h-[42px] px-3 bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl"
                  >
                    <option value="ALL">ALL (Semua Angkatan di Unit Ini)</option>
                    {ANGKATAN_LIST.map((x) => (
                      <option key={x.angkatan} value={String(x.angkatan)}>
                        Angkatan {x.angkatan}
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
                  value={userBatchEditForm.status_akun}
                  onChange={(e) =>
                    setUserBatchEditForm({
                      ...userBatchEditForm,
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
                disabled={userBatchSaving}
                onClick={() => setUserBatchEditOpen(false)}
                className="min-h-[40px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={userBatchSaving}
                className="min-h-[40px] px-5 rounded-xl bg-[#0A2463] dark:bg-[#3E92CC] hover:bg-[#071947] dark:hover:bg-sky-400 text-white dark:text-slate-950 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {userBatchSaving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Menyimpan...</span>
                  </>
                ) : (
                  <span>Terapkan Perubahan Massal</span>
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: BULK DELETE PENGGUNA (SUPER ADMIN) */}
      {userBatchDeleteConfirm && selectedUserIds.length > 0 && isSuperAdmin && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl">
            <div className="w-12 h-12 rounded-full bg-red-100 dark:bg-red-950/60 text-red-600 dark:text-red-400 flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>

            <div className="text-center space-y-2">
              <h3 className="font-display text-lg font-bold text-[#0A2463] dark:text-sky-100">
                Konfirmasi Hapus Massal Akun
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Apakah Anda yakin ingin menghapus <strong>{selectedUserIds.length} akun pengurus</strong> yang dipilih?
              </p>
              <p className="text-[11px] text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 p-2.5 rounded-xl border border-amber-200 dark:border-amber-800 text-left">
                <strong>Perlindungan Sistem:</strong> Akun yang sedang aktif digunakan saat ini tidak akan dihapus. Sistem juga akan melindungi agar minimal satu akun Super Admin tetap aktif.
              </p>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={userBatchDeleting}
                onClick={() => setUserBatchDeleteConfirm(false)}
                className="min-h-[40px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={userBatchDeleting}
                onClick={handleBatchDeleteUsers}
                className="min-h-[40px] px-5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {userBatchDeleting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Menghapus...</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="w-4 h-4" />
                    <span>Ya, Hapus {selectedUserIds.length} Akun</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: KONFIRMASI RESET DATA DATABASE (SUPER ADMIN ONLY) */}
      {resetDbConfirmOpen && isSuperAdmin && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/65 dark:bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl">
            <div className="w-12 h-12 rounded-full bg-red-100 dark:bg-red-950/60 text-red-600 dark:text-red-400 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div className="text-center space-y-2">
              <h3 className="font-display text-lg font-bold text-red-600 dark:text-red-400">
                Konfirmasi Reset Data Database
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Tindakan ini akan <strong>menghapus permanen</strong> seluruh data berikut pada penyimpanan lokal maupun Google Sheets (jika terhubung):
              </p>
              <ul className="text-left text-xs text-slate-700 dark:text-slate-300 bg-red-50/70 dark:bg-red-950/30 border border-red-200 dark:border-red-800/70 rounded-xl p-3 space-y-1">
                <li>• Seluruh data alumni (<code>Data_Alumni</code>)</li>
                <li>• Seluruh pengumuman &amp; agenda reuni (<code>Info_Reuni</code>) &amp; kategori kustom</li>
                <li>• Seluruh akun <strong>Koordinator Alumni</strong> pada tabel pengguna</li>
              </ul>
              <p className="text-[11px] text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/70 rounded-xl p-2.5 text-left">
                <strong>Tetap Dipertahankan:</strong> Seluruh <strong>Pengaturan Tampilan &amp; Aplikasi</strong> (logo, nama, banner, kategori sekolah kustom, preferensi tata letak) serta akun <strong>Super Admin</strong> tidak akan dihapus.
              </p>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={resettingDb}
                onClick={() => setResetDbConfirmOpen(false)}
                className="min-h-[40px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={resettingDb}
                onClick={() => void handleConfirmResetDatabase()}
                className="min-h-[40px] px-5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                {resettingDb && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>{resettingDb ? 'Mereset Database...' : 'Ya, Reset Data Sekarang'}</span>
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
                    : pendingRestore.payload.alumni.filter((a) =>
                        isAlumniInUserScope(a, session.user)
                      ).length}{' '}
                  data
                  {!isSuperAdmin && ` (khusus ${koordinatorScopeLabel})`}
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
                    Mengganti seluruh data lokal saat ini dengan isi file backup (terbatas pada cakupan unit sekolah Anda jika Anda Koordinator).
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
                    Pilih Kolom &amp; Unit Laporan PDF A4
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Pilih cakupan unit sekolah dan kolom tabel untuk PDF A4 ({effectivePdfRecords.length} alumni akan dicetak).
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

            <div className="p-3.5 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-1.5">
              <label
                htmlFor="pdf-unit-scope-select"
                className="block text-xs font-bold text-[#0A2463] dark:text-sky-100"
              >
                Cakupan Unit Sekolah Laporan PDF{' '}
                {hasUnitRestriction ? `(Terkunci Akun Koordinator ${userUnitScope})` : '(Pilih Per Unit / Semua Unit)'}
              </label>
              {hasUnitRestriction ? (
                <input
                  id="pdf-unit-scope-select"
                  readOnly
                  value={`${userUnitScope} (${effectivePdfRecords.length} alumni)`}
                  className="w-full min-h-[40px] px-3 text-xs font-semibold bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-700 dark:text-slate-200"
                />
              ) : (
                <select
                  id="pdf-unit-scope-select"
                  value={pdfUnitFilter}
                  onChange={(e) => setPdfUnitFilter(e.target.value)}
                  className="w-full min-h-[40px] px-3 text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-[#0A2463] dark:text-sky-100 focus:outline-none focus:border-[#3E92CC]"
                >
                  <option value="ALL">Semua Unit Sekolah ({pdfTargetRecords.length} alumni)</option>
                  {schoolUnitOptions.map((unit) => {
                    const count = pdfTargetRecords.filter(
                      (r) =>
                        String(r.unit_sekolah || '').replace(/\s+/g, ' ').trim().toLowerCase() ===
                        unit.toLowerCase().trim()
                    ).length;
                    return (
                      <option key={unit} value={unit}>
                        {unit} ({count} alumni)
                      </option>
                    );
                  })}
                </select>
              )}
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
                  disabled={selectedPdfColumns.length === 0 || effectivePdfRecords.length === 0}
                  onClick={handleConfirmPdfExport}
                  className="min-h-[40px] px-5 rounded-xl bg-[#F4B400] hover:bg-[#DDA300] text-[#0A2463] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Unduh PDF A4 ({effectivePdfRecords.length})</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: PILIH KOORDINATOR & GENERATE AKUN ALUMNI (SUPER ADMIN ONLY) */}
      {koordinatorPickerOpen && isSuperAdmin && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-3xl w-full p-6 space-y-4 shadow-2xl max-h-[90vh] flex flex-col">
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h3 className="font-display text-lg font-bold text-[#0A2463] dark:text-sky-100 flex items-center gap-2">
                  <UserPlus className="w-5 h-5 text-[#3E92CC]" />
                  <span>Pilih Alumni untuk Dijadikan Koordinator Alumni</span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Pilih siapa saja alumni yang akan dibuatkan akun <strong>Koordinator Alumni (&lt;Nama Sekolah&gt;)</strong>. Alumni yang sudah bertanda <strong>Sudah Punya Akun</strong> (Koordinator / Super Admin) otomatis terkunci dan dilewati. Sandi awal: <code className="font-mono font-semibold text-[#0A2463] dark:text-sky-200">tarki123</code>.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setKoordinatorPickerOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 rounded-lg cursor-pointer"
                aria-label="Tutup pemilih koordinator"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              <input
                type="search"
                value={pickerSearch}
                onChange={(e) => setPickerSearch(e.target.value)}
                placeholder="Cari nama / email alumni..."
                className="min-h-[38px] px-3 text-xs bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-[#3E92CC]"
              />
              <select
                value={pickerUnit}
                onChange={(e) => setPickerUnit(e.target.value)}
                className="min-h-[38px] px-2.5 text-xs bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl"
              >
                <option value="ALL">Semua Unit Sekolah</option>
                {schoolUnitOptions.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
              <select
                value={pickerAngkatan}
                onChange={(e) => setPickerAngkatan(e.target.value)}
                className="min-h-[38px] px-2.5 text-xs bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl"
              >
                <option value="ALL">Semua Angkatan</option>
                {ANGKATAN_LIST.map((x) => (
                  <option key={x.angkatan} value={String(x.angkatan)}>
                    Angkatan {x.angkatan}
                  </option>
                ))}
              </select>
              <select
                value={pickerFilterMode}
                onChange={(e) =>
                  setPickerFilterMode(e.target.value as 'all' | 'unregistered' | 'registered')
                }
                className="min-h-[38px] px-2.5 text-xs bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl"
              >
                <option value="unregistered">Belum Punya Akun ({eligibleAlumniCount})</option>
                <option value="all">Semua Alumni ({scopedAlumniList.length})</option>
                <option value="registered">Sudah Punya Akun ({registeredAlumniCount})</option>
              </select>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    const eligibleIds = pickerFilteredAlumni
                      .filter(
                        (a) =>
                          a.email &&
                          /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(a.email.trim()) &&
                          !accountByEmailMap.has(a.email.toLowerCase().trim())
                      )
                      .map((a) => a.id_alumni);
                    setPickerSelectedIds((prev) => Array.from(new Set([...prev, ...eligibleIds])));
                  }}
                  className="text-[#3E92CC] hover:underline font-semibold cursor-pointer"
                >
                  Pilih Semua Eligible di Daftar ({pickerFilteredAlumni.filter((a) => a.email && !accountByEmailMap.has(a.email.toLowerCase().trim())).length})
                </button>
                {pickerSelectedIds.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setPickerSelectedIds([])}
                    className="text-slate-500 hover:underline cursor-pointer"
                  >
                    Bersihkan Pilihan ({pickerSelectedIds.length})
                  </button>
                )}
              </div>
              <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                Menampilkan {pickerFilteredAlumni.length} alumni
              </span>
            </div>

            <div className="overflow-y-auto flex-1 border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-100 dark:divide-slate-800">
              {pickerFilteredAlumni.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
                  Tidak ada data alumni sesuai filter di atas.
                </div>
              ) : (
                pickerFilteredAlumni.map((item) => {
                  const emailKey = String(item.email || '').toLowerCase().trim();
                  const existingAcc = emailKey ? accountByEmailMap.get(emailKey) : undefined;
                  const hasValidEmail = Boolean(
                    emailKey && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailKey)
                  );
                  const disabled = Boolean(existingAcc) || !hasValidEmail;
                  const isSelected = pickerSelectedIds.includes(item.id_alumni);

                  return (
                    <label
                      key={item.id_alumni}
                      className={`flex items-center justify-between gap-3 px-4 py-2.5 text-xs transition-colors ${
                        disabled
                          ? 'bg-slate-50/70 dark:bg-slate-800/40 opacity-80 cursor-not-allowed'
                          : isSelected
                          ? 'bg-sky-50/80 dark:bg-sky-950/40 cursor-pointer'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <input
                          type="checkbox"
                          disabled={disabled}
                          checked={isSelected}
                          onChange={() => {
                            if (disabled) return;
                            setPickerSelectedIds((prev) =>
                              prev.includes(item.id_alumni)
                                ? prev.filter((id) => id !== item.id_alumni)
                                : [...prev, item.id_alumni]
                            );
                          }}
                          className="w-4 h-4 rounded border-slate-300 text-[#0A2463] shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-semibold text-[#0A2463] dark:text-sky-100 truncate">
                            {item.nama_lengkap}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                            {item.unit_sekolah} · Angkatan {item.angkatan} ·{' '}
                            <span className="font-mono">{item.email || 'Email kosong'}</span>
                          </p>
                        </div>
                      </div>
                      <div className="shrink-0">
                        {existingAcc ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800">
                            <ShieldCheck className="w-3 h-3" />
                            <span>Sudah Punya Akun ({formatUserRoleLabel(existingAcc.role, existingAcc.unit_sekolah)})</span>
                          </span>
                        ) : !hasValidEmail ? (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                            Email Belum Valid
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-sky-50 dark:bg-sky-950/50 text-[#0A2463] dark:text-sky-200 border border-sky-200 dark:border-sky-800">
                            Siap Jadi Koordinator
                          </span>
                        )}
                      </div>
                    </label>
                  );
                })
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Terpilih: <strong className="text-[#0A2463] dark:text-sky-100">{pickerSelectedIds.length}</strong> calon Koordinator Alumni
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setKoordinatorPickerOpen(false)}
                  className="min-h-[40px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  disabled={generatingAccounts || pickerSelectedIds.length === 0}
                  onClick={() => {
                    const targets = scopedAlumniList.filter((a) =>
                      pickerSelectedIds.includes(a.id_alumni)
                    );
                    void handleGenerateAlumniAccounts(targets, true);
                  }}
                  className="min-h-[40px] px-5 rounded-xl bg-[#0A2463] hover:bg-[#071947] dark:bg-[#3E92CC] dark:hover:bg-sky-400 text-white dark:text-slate-950 text-xs font-bold inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {generatingAccounts ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <UserPlus className="w-4 h-4" />
                  )}
                  <span>
                    {generatingAccounts
                      ? 'Membuat Akun...'
                      : `Buat Akun Koordinator (${pickerSelectedIds.length})`}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: KONFIRMASI PERUBAHAN DATA & STATUS */}
      {confirmAction && (
        <div
          className="fixed inset-0 z-[70] bg-slate-900/65 dark:bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-action-title"
        >
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl">
            <h3
              id="confirm-action-title"
              className={`font-display text-base font-bold flex items-center gap-2 ${
                confirmAction.tone === 'emerald'
                  ? 'text-emerald-700 dark:text-emerald-300'
                  : confirmAction.tone === 'amber'
                  ? 'text-amber-700 dark:text-amber-300'
                  : confirmAction.tone === 'red'
                  ? 'text-red-600 dark:text-red-400'
                  : 'text-[#0A2463] dark:text-sky-100'
              }`}
            >
              {confirmAction.tone === 'emerald' ? (
                <CheckCircle2 className="w-5 h-5 shrink-0" />
              ) : confirmAction.tone === 'amber' ? (
                <XCircle className="w-5 h-5 shrink-0" />
              ) : confirmAction.tone === 'red' ? (
                <Trash2 className="w-5 h-5 shrink-0" />
              ) : (
                <ShieldCheck className="w-5 h-5 shrink-0 text-[#3E92CC]" />
              )}
              <span>{confirmAction.title}</span>
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {confirmAction.message}
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={confirmActionBusy}
                onClick={() => setConfirmAction(null)}
                className="min-h-[40px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={confirmActionBusy}
                onClick={() => void executeConfirmAction()}
                className={`min-h-[40px] px-5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60 ${
                  confirmAction.tone === 'emerald'
                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                    : confirmAction.tone === 'amber'
                    ? 'bg-amber-600 hover:bg-amber-700 text-white'
                    : confirmAction.tone === 'red'
                    ? 'bg-red-600 hover:bg-red-700 text-white'
                    : 'bg-[#0A2463] hover:bg-[#071947] dark:bg-[#3E92CC] dark:hover:bg-sky-400 text-white dark:text-slate-950'
                }`}
              >
                {confirmActionBusy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>{confirmActionBusy ? 'Memproses...' : confirmAction.confirmLabel}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
