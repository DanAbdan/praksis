import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { AppPreferences, AppScreen, Task, TaskCategory, UserProfile } from './types';
import { buildSeedTasks, sortTasks } from './lib/parser';
import { loadPrefs, loadTasks, loadUser, savePrefs, saveTasks, saveUser } from './lib/storage';
import { LoginScreen, LoadingAuthScreen, OnboardingScreen, SignupScreen, SplashScreen } from './components/AuthScreens';
import { TaskCard } from './components/TaskCard';
import { QuickAddSheet } from './components/QuickAddSheet';
import { DetailScreen } from './components/DetailScreen';
import { SearchScreen } from './components/SearchScreen';
import { SettingsScreen } from './components/SettingsScreen';
import { WidgetScreen } from './components/WidgetScreen';
import {
  IconCalendar,
  IconCheck,
  IconPlus,
  IconSearch,
  IconSettings,
  IconWidget
} from './components/Icons';

type CategoryFilter = 'Semua' | TaskCategory;

export function App() {
  const [tasks, setTasks] = useState<Task[]>(() => loadTasks());
  const [prefs, setPrefs] = useState<AppPreferences>(() => loadPrefs());
  const [user, setUser] = useState<UserProfile | null>(() => loadUser());
  const [screen, setScreen] = useState<AppScreen>('splash');
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('Semua');
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [toast, setToast] = useState<{ message: string; taskId?: string } | null>(null);
  const toastTimer = useRef<number | null>(null);

  // Persist state & theme attribute
  useEffect(() => {
    saveTasks(tasks);
  }, [tasks]);

  useEffect(() => {
    savePrefs(prefs);
    document.documentElement.setAttribute('data-theme', prefs.theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', prefs.theme === 'dark' ? '#0F1115' : '#4F46E5');
    }
  }, [prefs]);

  useEffect(() => {
    saveUser(user);
  }, [user]);

  useEffect(() => {
    window.scrollTo(0, 0);
    const scroller = document.querySelector('.screen');
    if (scroller) scroller.scrollTop = 0;
  }, [screen]);

  useEffect(() => {
    return () => {
      if (toastTimer.current !== null) window.clearTimeout(toastTimer.current);
    };
  }, []);

  const showToast = useCallback((message: string, taskId?: string) => {
    if (toastTimer.current !== null) window.clearTimeout(toastTimer.current);
    setToast({ message, taskId });
    toastTimer.current = window.setTimeout(() => {
      setToast(null);
      toastTimer.current = null;
    }, 4500);
  }, []);

  const handleSplashDone = useCallback(() => {
    if (user) {
      setScreen('home');
    } else if (prefs.onboardingDone) {
      setScreen('login');
    } else {
      setScreen('onboarding');
    }
  }, [user, prefs.onboardingDone]);

  const handleOnboardingFinish = useCallback(() => {
    setPrefs((prev) => ({ ...prev, onboardingDone: true }));
    setScreen('login');
  }, []);

  const handleAuthSuccess = useCallback((nextUser: UserProfile) => {
    setUser(nextUser);
    setScreen('loading-auth');
  }, []);

  const handleLoadingAuthDone = useCallback(() => {
    setScreen('home');
  }, []);

  const handleToggleTask = useCallback(
    (id: string) => {
      setTasks((prev) => {
        const target = prev.find((t) => t.id === id);
        if (!target) return prev;
        const willComplete = !target.completed;
        if (willComplete) {
          showToast('Tugas selesai', id);
        } else {
          setToast(null);
        }
        return prev.map((t) =>
          t.id === id
            ? {
                ...t,
                completed: willComplete,
                completedAt: willComplete ? new Date().toISOString() : undefined
              }
            : t
        );
      });
    },
    [showToast]
  );

  const handleUndoToast = useCallback(() => {
    if (!toast?.taskId) return;
    const undoId = toast.taskId;
    setTasks((prev) =>
      prev.map((t) => (t.id === undoId ? { ...t, completed: false, completedAt: undefined } : t))
    );
    setToast(null);
    if (toastTimer.current !== null) window.clearTimeout(toastTimer.current);
  }, [toast]);

  const handleCreateTask = useCallback(
    (draft: Omit<Task, 'id' | 'createdAt' | 'completed'>) => {
      const next: Task = {
        ...draft,
        id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        completed: false,
        createdAt: new Date().toISOString()
      };
      setTasks((prev) => [next, ...prev]);
      setActiveCategory('Semua');
      setScreen('home');
      showToast('Tugas tersimpan');
    },
    [showToast]
  );

  const handleUpdateTask = useCallback(
    (updated: Task) => {
      setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
      showToast('Perubahan disimpan');
    },
    [showToast]
  );

  const handleDeleteTask = useCallback(
    (id: string) => {
      setTasks((prev) => prev.filter((t) => t.id !== id));
      setSelectedTaskId(null);
      setScreen('home');
      showToast('Tugas dihapus');
    },
    [showToast]
  );

  const handleOpenTask = useCallback((id: string) => {
    setSelectedTaskId(id);
    setScreen('detail');
  }, []);

  const handleResetDemoData = useCallback(() => {
    const seed = buildSeedTasks();
    setTasks(seed);
    setActiveCategory('Semua');
  }, []);

  const handleLogout = useCallback(() => {
    setUser(null);
    setScreen('login');
  }, []);

  const filteredTasks = useMemo(() => {
    const list =
      activeCategory === 'Semua' ? tasks : tasks.filter((t) => t.category === activeCategory);
    return sortTasks(list);
  }, [tasks, activeCategory]);

  const urgentPending = filteredTasks.filter((t) => !t.completed && t.priority === 'Mendesak');
  const otherPending = filteredTasks.filter((t) => !t.completed && t.priority === 'Bisa Ditunda');
  const doneList = filteredTasks.filter((t) => t.completed);

  const totalPendingCount = tasks.filter((t) => !t.completed).length;
  const totalUrgentCount = tasks.filter((t) => !t.completed && t.priority === 'Mendesak').length;

  const selectedTask = selectedTaskId ? tasks.find((t) => t.id === selectedTaskId) ?? null : null;

  const currentUser: UserProfile = user ?? {
    name: 'Mahasiswa Sem. 3',
    email: 'mahasiswa@kampus.ac.id'
  };

  const quickAddDefaultCat: TaskCategory =
    activeCategory === 'Semua' ? 'Kuliah' : activeCategory;

  return (
    <div className="app-outer">
      <div className="app-frame">
        {screen === 'splash' && <SplashScreen onDone={handleSplashDone} />}
        {screen === 'onboarding' && <OnboardingScreen onFinish={handleOnboardingFinish} />}
        {screen === 'login' && (
          <LoginScreen onSuccess={handleAuthSuccess} onGoSignup={() => setScreen('signup')} />
        )}
        {screen === 'signup' && (
          <SignupScreen onSuccess={handleAuthSuccess} onBackLogin={() => setScreen('login')} />
        )}
        {screen === 'loading-auth' && <LoadingAuthScreen onDone={handleLoadingAuthDone} />}

        {screen === 'home' && (
          <>
            <header
              style={{
                padding: 'calc(18px + env(safe-area-inset-top, 0px)) 20px 8px',
                background: 'var(--praksis-bg-canvas)',
                flexShrink: 0
              }}
            >
              <div className="top-bar" style={{ marginBottom: 14 }}>
                <div>
                  <h1 className="screen-title">Hari Ini</h1>
                  <p className="screen-subtitle">
                    {totalPendingCount === 0
                      ? '0 tugas tersisa, semua beres'
                      : `${totalPendingCount} tugas tersisa · ${totalUrgentCount} mendesak`}
                  </p>
                </div>
                <nav className="icon-actions" aria-label="Aksi utama">
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => setScreen('search')}
                    aria-label="Cari dan filter tugas"
                  >
                    <IconSearch size={19} />
                  </button>
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => setScreen('widget')}
                    aria-label="Lihat mockup widget layar utama"
                  >
                    <IconWidget size={19} />
                  </button>
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => setScreen('settings')}
                    aria-label="Pengaturan dan tema"
                  >
                    <IconSettings size={19} />
                  </button>
                </nav>
              </div>

              <div className="chip-row" role="tablist" aria-label="Filter kategori tugas" style={{ marginBottom: 4 }}>
                {(['Semua', 'Kuliah', 'Pribadi', 'Konten'] as CategoryFilter[]).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={activeCategory === cat}
                    className={`chip ${activeCategory === cat ? 'chip-active' : ''}`}
                    onClick={() => setActiveCategory(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </header>

            <main className="screen" style={{ paddingTop: 6 }}>
              {filteredTasks.length === 0 ? (
                <div className="state-panel">
                  <div className="state-icon">
                    <IconCalendar size={32} />
                  </div>
                  <p className="state-title">
                    {activeCategory === 'Semua'
                      ? 'Belum ada tugas hari ini'
                      : `Belum ada tugas di kategori ${activeCategory}`}
                  </p>
                  <p className="state-desc">
                    {activeCategory === 'Konten'
                      ? 'Catat ide video, desain, atau jadwal unggahmu agar tidak tercecer di chat.'
                      : 'Tekan tombol + untuk menambah tugas cepat dari kalimat, chat WA, atau screenshot.'}
                  </p>
                  <button
                    type="button"
                    className="btn btn-primary"
                    style={{ marginTop: 6 }}
                    onClick={() => setQuickAddOpen(true)}
                  >
                    <IconPlus size={18} />
                    Tambah Tugas
                  </button>
                </div>
              ) : urgentPending.length === 0 && otherPending.length === 0 && doneList.length > 0 ? (
                <>
                  <div className="state-panel" style={{ paddingTop: 28, paddingBottom: 20 }}>
                    <div className="state-icon state-icon-success">
                      <IconCheck size={34} />
                    </div>
                    <p className="state-title">Semua beres untuk hari ini!</p>
                    <p className="state-desc">
                      Seluruh tugas pada tampilan ini sudah selesai ditandai. Istirahat sejenak atau tambah rencana berikutnya.
                    </p>
                    <button type="button" className="btn btn-secondary" onClick={() => setQuickAddOpen(true)}>
                      <IconPlus size={17} />
                      Tambah Tugas Baru
                    </button>
                  </div>

                  <p className="section-label section-label-success">Selesai ({doneList.length})</p>
                  <div className="task-list">
                    {doneList.map((task) => (
                      <TaskCard
                        key={task.id}
                        task={task}
                        onToggle={handleToggleTask}
                        onOpen={handleOpenTask}
                      />
                    ))}
                  </div>
                </>
              ) : (
                <>
                  {urgentPending.length > 0 && (
                    <section aria-label="Tugas mendesak">
                      <h2 className="section-label section-label-urgent">Mendesak ({urgentPending.length})</h2>
                      <div className="task-list">
                        {urgentPending.map((task) => (
                          <TaskCard
                            key={task.id}
                            task={task}
                            onToggle={handleToggleTask}
                            onOpen={handleOpenTask}
                          />
                        ))}
                      </div>
                    </section>
                  )}

                  {otherPending.length > 0 && (
                    <section aria-label="Tugas terjadwal lainnya">
                      <h2 className="section-label">Terjadwal Lainnya ({otherPending.length})</h2>
                      <div className="task-list">
                        {otherPending.map((task) => (
                          <TaskCard
                            key={task.id}
                            task={task}
                            onToggle={handleToggleTask}
                            onOpen={handleOpenTask}
                          />
                        ))}
                      </div>
                    </section>
                  )}

                  {doneList.length > 0 && (
                    <section aria-label="Tugas selesai">
                      <h2 className="section-label section-label-success">Selesai ({doneList.length})</h2>
                      <div className="task-list">
                        {doneList.map((task) => (
                          <TaskCard
                            key={task.id}
                            task={task}
                            onToggle={handleToggleTask}
                            onOpen={handleOpenTask}
                          />
                        ))}
                      </div>
                    </section>
                  )}
                </>
              )}
            </main>

            <button
              type="button"
              className="fab"
              onClick={() => setQuickAddOpen(true)}
              aria-label="Tambah tugas cepat"
            >
              <IconPlus size={26} />
            </button>
          </>
        )}

        {screen === 'search' && (
          <SearchScreen
            tasks={tasks}
            onBack={() => setScreen('home')}
            onToggleTask={handleToggleTask}
            onOpenTask={handleOpenTask}
          />
        )}

        {screen === 'detail' && selectedTask && (
          <DetailScreen
            task={selectedTask}
            onBack={() => setScreen('home')}
            onUpdate={handleUpdateTask}
            onDelete={handleDeleteTask}
          />
        )}

        {screen === 'detail' && !selectedTask && (
          <main className="screen">
            <div className="state-panel">
              <p className="state-title">Tugas tidak ditemukan</p>
              <button type="button" className="btn btn-primary" onClick={() => setScreen('home')}>
                Kembali ke Beranda
              </button>
            </div>
          </main>
        )}

        {screen === 'settings' && (
          <SettingsScreen
            user={currentUser}
            prefs={prefs}
            onBack={() => setScreen('home')}
            onUpdatePrefs={setPrefs}
            onResetDemoData={handleResetDemoData}
            onLogout={handleLogout}
          />
        )}

        {screen === 'widget' && (
          <WidgetScreen
            tasks={tasks}
            onBack={() => setScreen('home')}
            onQuickAdd={() => setQuickAddOpen(true)}
            onOpenTask={handleOpenTask}
          />
        )}

        {toast && screen === 'home' && (
          <div className="toast" role="status" aria-live="polite">
            <span>{toast.message}</span>
            {toast.taskId && (
              <button type="button" className="toast-undo-btn" onClick={handleUndoToast}>
                Urungkan
              </button>
            )}
          </div>
        )}

        {quickAddOpen && (
          <QuickAddSheet
            defaultAlarmMode={prefs.defaultReminders.mode}
            defaultCategory={quickAddDefaultCat}
            onClose={() => setQuickAddOpen(false)}
            onSaveTask={handleCreateTask}
          />
        )}
      </div>
    </div>
  );
}
export default App;
