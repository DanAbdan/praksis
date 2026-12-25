import { useEffect, useState } from 'react';
import type { AlarmMode, Task, TaskCategory, TaskPriority, UserProfile } from '../types';
import { IconAlert, IconAlarm, IconBack, IconBell, IconScan, LogoMark } from './Icons';

interface SplashProps {
  onDone: () => void;
}

export function SplashScreen({ onDone }: SplashProps) {
  useEffect(() => {
    const id = window.setTimeout(onDone, 1400);
    return () => window.clearTimeout(id);
  }, [onDone]);

  return (
    <main className="screen-splash" aria-label="Memuat Praksis">
      <LogoMark size={84} />
      <h1 className="screen-title" style={{ marginTop: 8, fontSize: 30 }}>
        Praksis
      </h1>
      <p className="screen-subtitle" style={{ fontSize: 15 }}>
        Dari rencana jadi aksi.
      </p>
      <div className="progress-track" style={{ maxWidth: 140, marginTop: 28 }} role="status" aria-label="Memuat aplikasi">
        <div className="progress-bar" />
      </div>
      <button type="button" className="btn btn-ghost" style={{ marginTop: 8 }} onClick={onDone}>
        Lewati
      </button>
    </main>
  );
}

interface OnboardingProps {
  onFinish: () => void;
}

export function OnboardingScreen({ onFinish }: OnboardingProps) {
  const [slide, setSlide] = useState<0 | 1>(0);

  return (
    <main className="screen screen-auth" style={{ justifyContent: 'space-between' }}>
      <div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 14 }}>
          <button type="button" className="btn btn-ghost" onClick={onFinish}>
            Lewati
          </button>
        </div>

        {slide === 0 ? (
          <div className="stack-md">
            <div className="surface-card stack-sm" aria-label="Ringkasan tiga cara tambah tugas">
              <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--praksis-text-secondary)' }}>
                3 Cara Tangkap Tugas
              </div>
              {[
                { label: 'Ketik 1 baris alami', desc: '"Laporan basis data besok jam 14.00 #Kuliah"' },
                { label: 'Tempel chat grup WA', desc: 'Ekstrak otomatis isi pengumuman kelas' },
                { label: 'Unggah screenshot', desc: 'Simulasi deteksi OCR dengan kartu pratinjau' }
              ].map((item) => (
                <div
                  key={item.label}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    padding: 12,
                    borderRadius: 12,
                    background: 'var(--praksis-bg-canvas)'
                  }}
                >
                  <div
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: 10,
                      background: 'var(--praksis-brand-tint)',
                      color: 'var(--praksis-brand-on-tint)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0
                    }}
                  >
                    <IconScan size={19} />
                  </div>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 600 }}>{item.label}</div>
                    <div style={{ fontSize: 12, color: 'var(--praksis-text-secondary)' }}>{item.desc}</div>
                  </div>
                </div>
              ))}
            </div>
            <div>
              <h1 className="screen-title" style={{ fontSize: 24 }}>
                Tangkap tugas cepat dari teks atau screenshot
              </h1>
              <p className="screen-subtitle" style={{ fontSize: 14, marginTop: 8 }}>
                Setiap hasil deteksi selalu masuk ke kartu pratinjau agar bisa kamu periksa dan edit sebelum disimpan.
              </p>
            </div>
          </div>
        ) : (
          <div className="stack-md">
            <div className="surface-card stack-sm" aria-label="Contoh pengingat bertingkat">
              <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--praksis-text-secondary)' }}>
                Contoh Jadwal Pengingat
              </div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: 12,
                  borderRadius: 12,
                  background: 'var(--praksis-bg-canvas)'
                }}
              >
                <span className="badge badge-brand">H-1 Hari</span>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>Pengingat Biasa</div>
                  <div style={{ fontSize: 12, color: 'var(--praksis-text-secondary)' }}>Persiapan awal sebelum tenggat</div>
                </div>
              </div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: 12,
                  borderRadius: 12,
                  background: 'var(--praksis-bg-canvas)'
                }}
              >
                <span className="badge badge-warning">H-3 Jam</span>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>Peringatan Menjelang Tenggat</div>
                  <div style={{ fontSize: 12, color: 'var(--praksis-text-secondary)' }}>Pengingat ekstra agar sempat merampungkan</div>
                </div>
              </div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: 12,
                  borderRadius: 12,
                  background: 'var(--praksis-bg-canvas)'
                }}
              >
                <span className="badge badge-urgent">
                  <IconAlarm size={11} /> Tenggat
                </span>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>Alarm Deadline Tegas</div>
                  <div style={{ fontSize: 12, color: 'var(--praksis-text-secondary)' }}>Nada tegas agar tidak tenggelam oleh chat</div>
                </div>
              </div>
            </div>
            <div>
              <h1 className="screen-title" style={{ fontSize: 24 }}>
                Alarm deadline bertingkat agar tidak lupa
              </h1>
              <p className="screen-subtitle" style={{ fontSize: 14, marginTop: 8 }}>
                Dirancang khusus dari hasil riset mahasiswa: 5 dari 7 responden butuh pengingat yang lebih tegas dari notifikasi biasa.
              </p>
            </div>
          </div>
        )}
      </div>

      <div className="stack-md" style={{ marginTop: 24 }}>
        <div style={{ display: 'flex', gap: 6 }} aria-hidden="true">
          <span
            style={{
              height: 6,
              width: slide === 0 ? 28 : 8,
              borderRadius: 999,
              background: slide === 0 ? 'var(--praksis-brand-primary)' : 'var(--praksis-border-subtle)',
              transition: 'width 0.2s ease'
            }}
          />
          <span
            style={{
              height: 6,
              width: slide === 1 ? 28 : 8,
              borderRadius: 999,
              background: slide === 1 ? 'var(--praksis-brand-primary)' : 'var(--praksis-border-subtle)',
              transition: 'width 0.2s ease'
            }}
          />
        </div>

        {slide === 0 ? (
          <button type="button" className="btn btn-primary btn-full" onClick={() => setSlide(1)}>
            Oke, Lanjut
          </button>
        ) : (
          <button type="button" className="btn btn-primary btn-full" onClick={onFinish}>
            Mulai Atur Tugas
          </button>
        )}
      </div>
    </main>
  );
}

interface LoginProps {
  onSuccess: (user: UserProfile) => void;
  onGoSignup: () => void;
}

export function LoginScreen({ onSuccess, onGoSignup }: LoginProps) {
  const [email, setEmail] = useState('mahasiswa@kampus.ac.id');
  const [password, setPassword] = useState('praksis123');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Format email belum lengkap (contoh: nama@kampus.ac.id).');
      return;
    }
    if (password.trim().length < 6) {
      setError('Kata sandi minimal 6 karakter.');
      return;
    }
    setError(null);
    const derivedName = trimmedEmail.split('@')[0].replace(/[._-]+/g, ' ');
    const prettyName = derivedName.charAt(0).toUpperCase() + derivedName.slice(1);
    onSuccess({ name: prettyName, email: trimmedEmail });
  };

  return (
    <main className="screen screen-auth">
      <div style={{ marginTop: 12, marginBottom: 22 }}>
        <LogoMark size={48} />
        <h1 className="screen-title" style={{ marginTop: 18 }}>
          Masuk ke Praksis
        </h1>
        <p className="screen-subtitle" style={{ fontSize: 14 }}>
          Lanjutkan mengelola tugas kuliah dan jadwal pribadimu dengan tenang.
        </p>
      </div>

      <form className="stack-md" onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label htmlFor="login-email" className={`field-label ${error && !email.includes('@') ? 'field-label-error' : ''}`}>
            Email
          </label>
          <input
            id="login-email"
            type="email"
            className={`input ${error && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ? 'input-error' : ''}`}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (error) setError(null);
            }}
            placeholder="nama@kampus.ac.id"
            autoComplete="email"
          />
        </div>

        <div className="field">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <label htmlFor="login-password" className="field-label">
              Kata Sandi
            </label>
            <button
              type="button"
              className="btn-ghost"
              style={{ border: 'none', fontSize: 12, fontWeight: 600, minHeight: 36 }}
              onClick={() => setShowPassword((v) => !v)}
            >
              {showPassword ? 'Sembunyikan' : 'Tampilkan'}
            </button>
          </div>
          <input
            id="login-password"
            type={showPassword ? 'text' : 'password'}
            className={`input ${error && password.trim().length < 6 ? 'input-error' : ''}`}
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (error) setError(null);
            }}
            placeholder="Minimal 6 karakter"
            autoComplete="current-password"
          />
        </div>

        {error && (
          <div className="alert-banner" role="alert">
            <IconAlert size={18} style={{ flexShrink: 0, marginTop: 1 }} />
            <span>{error}</span>
          </div>
        )}

        <button type="submit" className="btn btn-primary btn-full">
          Masuk
        </button>

        <button
          type="button"
          className="btn btn-secondary btn-full"
          onClick={() => {
            setEmail('mahasiswa@');
            setPassword('');
            setError('Format email belum lengkap (contoh: nama@kampus.ac.id).');
          }}
        >
          Uji Inline Error Login
        </button>

        <div style={{ textAlign: 'center', marginTop: 4 }}>
          <button type="button" className="btn btn-ghost" onClick={onGoSignup}>
            Belum punya akun? Daftar
          </button>
        </div>

        <p style={{ margin: '8px 0 0', fontSize: 11, color: 'var(--praksis-text-secondary)', textAlign: 'center' }}>
          Mode demo lokal: akun dan tugas disimpan aman di penyimpanan browser perangkat ini.
        </p>
      </form>
    </main>
  );
}

interface SignupProps {
  onSuccess: (user: UserProfile) => void;
  onBackLogin: () => void;
}

export function SignupScreen({ onSuccess, onBackLogin }: SignupProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      setError('Isi nama panggilan minimal 2 karakter.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Format email belum valid (contoh: nama@kampus.ac.id).');
      return;
    }
    if (password.trim().length < 8) {
      setError('Kata sandi minimal 8 karakter.');
      return;
    }
    setError(null);
    onSuccess({ name: name.trim(), email: email.trim() });
  };

  return (
    <main className="screen screen-auth">
      <button type="button" className="back-btn" onClick={onBackLogin}>
        <IconBack size={20} />
        Kembali
      </button>

      <div style={{ marginTop: 12, marginBottom: 20 }}>
        <h1 className="screen-title">Buat Akun Praksis</h1>
        <p className="screen-subtitle" style={{ fontSize: 14 }}>
          Cukup isi data dasar untuk mulai menyimpan tugas kuliahmu.
        </p>
      </div>

      <form className="stack-md" onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label htmlFor="su-name" className="field-label">
            Nama Panggilan
          </label>
          <input
            id="su-name"
            type="text"
            className="input"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (error) setError(null);
            }}
            placeholder="Contoh: Raka"
          />
        </div>

        <div className="field">
          <label htmlFor="su-email" className="field-label">
            Email
          </label>
          <input
            id="su-email"
            type="email"
            className="input"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (error) setError(null);
            }}
            placeholder="nama@kampus.ac.id"
          />
        </div>

        <div className="field">
          <label htmlFor="su-pass" className="field-label">
            Kata Sandi
          </label>
          <input
            id="su-pass"
            type="password"
            className="input"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (error) setError(null);
            }}
            placeholder="Minimal 8 karakter"
          />
        </div>

        {error && (
          <div className="alert-banner" role="alert">
            <IconAlert size={18} style={{ flexShrink: 0, marginTop: 1 }} />
            <span>{error}</span>
          </div>
        )}

        <button type="submit" className="btn btn-primary btn-full">
          Daftar & Masuk
        </button>

        <div style={{ textAlign: 'center' }}>
          <button type="button" className="btn btn-ghost" onClick={onBackLogin}>
            Sudah punya akun? Masuk
          </button>
        </div>
      </form>
    </main>
  );
}

export function LoadingAuthScreen({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const id = window.setTimeout(onDone, 1300);
    return () => window.clearTimeout(id);
  }, [onDone]);

  return (
    <main className="screen" aria-busy="true" aria-label="Menyiapkan ruang kerjamu">
      <div className="skeleton" style={{ width: 140, height: 28, marginTop: 10 }} />
      <div className="skeleton" style={{ width: 220, height: 14, marginTop: 10 }} />
      <div style={{ display: 'flex', gap: 8, marginTop: 22 }}>
        <div className="skeleton" style={{ width: 72, height: 36, borderRadius: 999 }} />
        <div className="skeleton" style={{ width: 72, height: 36, borderRadius: 999 }} />
        <div className="skeleton" style={{ width: 72, height: 36, borderRadius: 999 }} />
      </div>
      <div className="stack-sm" style={{ marginTop: 24 }}>
        <div className="skeleton" style={{ height: 82, borderRadius: 16 }} />
        <div className="skeleton" style={{ height: 82, borderRadius: 16 }} />
        <div className="skeleton" style={{ height: 82, borderRadius: 16 }} />
      </div>
      <div className="state-panel" style={{ marginTop: 28 }}>
        <div className="spinner" role="status" />
        <p className="state-title" style={{ fontSize: 16 }}>
          Menyiapkan ruang kerjamu...
        </p>
        <p className="state-desc" style={{ fontSize: 12 }}>
          Memuat daftar tugas & jadwal pengingat aktif
        </p>
      </div>
    </main>
  );
}

export function ReminderModeBadge({ mode }: { mode: AlarmMode }) {
  return mode === 'Tegas' ? (
    <span className="badge badge-urgent">
      <IconAlarm size={11} /> Alarm Tegas
    </span>
  ) : (
    <span className="badge badge-neutral">
      <IconBell size={11} /> Biasa
    </span>
  );
}

export type { Task, TaskCategory, TaskPriority };
