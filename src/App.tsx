/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { AdminDashboardView } from './components/AdminDashboardView';
import { AgendaReuniView } from './components/AgendaReuniView';
import { AlumniDetailModal } from './components/AlumniDetailModal';
import { BerandaView } from './components/BerandaView';
import { DirektoriView } from './components/DirektoriView';
import { GoogleSheetsModal } from './components/GoogleSheetsModal';
import { LoginModal } from './components/LoginModal';
import { Navbar } from './components/Navbar';
import { PanduanView } from './components/PanduanView';
import { TracerFormView } from './components/TracerFormView';
import {
  AuthSession,
  adminConfirmAlumni,
  fetchPublicData,
  getStoredSession,
} from './services/alumniService';
import { AlumniRecord, AppView, InfoReuni } from './types/alumni';

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('beranda');
  const [alumni, setAlumni] = useState<AlumniRecord[]>([]);
  const [infoReuni, setInfoReuni] = useState<InfoReuni[]>([]);
  const [loading, setLoading] = useState(true);

  const [session, setSession] = useState<AuthSession | null>(() => getStoredSession());
  const [loginOpen, setLoginOpen] = useState(false);
  const [gasModalOpen, setGasModalOpen] = useState(false);
  const [selectedAlumni, setSelectedAlumni] = useState<AlumniRecord | null>(null);

  const loadPublic = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchPublicData();
      setAlumni(res.alumni);
      setInfoReuni(res.infoReuni);
    } catch {
      // Fallback aman apabila URL Apps Script belum aktif
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPublic();
  }, [loadPublic]);

  const handleNavigate = (view: AppView) => {
    if (view === 'dashboard' && !session) {
      setLoginOpen(true);
      return;
    }
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-slate-950 text-[#0F172A] dark:text-slate-100 pb-20 md:pb-0 transition-colors duration-200">
      <Navbar
        activeView={activeView}
        onNavigate={handleNavigate}
        isLoggedIn={Boolean(session)}
        onOpenLogin={() => setLoginOpen(true)}
      />

      <main className="flex-1">
        {loading && alumni.length === 0 ? (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center text-sm text-slate-500 dark:text-slate-400">
            Memuat data alumni Sekolah Yayasan Tarakanita...
          </div>
        ) : (
          <>
            {activeView === 'beranda' && (
              <BerandaView
                alumni={alumni}
                infoReuni={infoReuni}
                onNavigate={handleNavigate}
                onSelectAlumni={(a) => setSelectedAlumni(a)}
              />
            )}

            {activeView === 'direktori' && (
              <DirektoriView
                alumni={alumni}
                onSelectAlumni={(a) => setSelectedAlumni(a)}
              />
            )}

            {activeView === 'tracer' && (
              <TracerFormView onSaved={loadPublic} />
            )}

            {activeView === 'agenda' && (
              <AgendaReuniView infoReuni={infoReuni} />
            )}

            {activeView === 'panduan' && (
              <PanduanView session={session} />
            )}

            {activeView === 'dashboard' && session && (
              <AdminDashboardView
                session={session}
                onLogout={() => {
                  setSession(null);
                  setActiveView('beranda');
                }}
                onDataMutated={loadPublic}
                onSelectAlumni={(a) => setSelectedAlumni(a)}
                onOpenGoogleSheets={() => setGasModalOpen(true)}
                onSessionUpdated={(nextSession) => setSession(nextSession)}
              />
            )}
          </>
        )}
      </main>

      <footer className="bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 mt-12 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <p>
            © {new Date().getFullYear()} JEJAK TARKI · Jejaring Alumni &amp; Humas Sekolah Yayasan Tarakanita
          </p>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => handleNavigate('panduan')}
              className="text-slate-600 dark:text-slate-300 hover:text-[#0A2463] dark:hover:text-sky-300 underline cursor-pointer"
            >
              Buku Panduan Pengguna
            </button>
            <button
              type="button"
              onClick={() => (session ? handleNavigate('dashboard') : setLoginOpen(true))}
              className="font-semibold text-[#0A2463] dark:text-sky-300 hover:text-[#3E92CC] dark:hover:text-sky-200 cursor-pointer"
            >
              {session ? 'Panel Pengurus' : 'Akses Pengurus'}
            </button>
          </div>
        </div>
      </footer>

      <LoginModal
        isOpen={loginOpen}
        onClose={() => setLoginOpen(false)}
        onSuccess={(newSession) => {
          setSession(newSession);
          setActiveView('dashboard');
        }}
      />

      {session && (
        <GoogleSheetsModal
          isOpen={gasModalOpen}
          session={session}
          onClose={() => setGasModalOpen(false)}
          onConnectionChanged={loadPublic}
          onSessionUpdated={(nextSession) => setSession(nextSession)}
        />
      )}

      <AlumniDetailModal
        alumni={selectedAlumni}
        isAdminView={activeView === 'dashboard'}
        onConfirmStatus={async (rec) => {
          if (session) {
            await adminConfirmAlumni(session, rec.id_alumni);
            await loadPublic();
          }
        }}
        onClose={() => setSelectedAlumni(null)}
      />
    </div>
  );
}
