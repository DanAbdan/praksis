import { useState } from 'react';
import type { AppPreferences, UserProfile } from '../types';
import { IconAlarm, IconBack, IconBell, IconMoon, IconSun } from './Icons';

interface SettingsScreenProps {
  user: UserProfile;
  prefs: AppPreferences;
  onBack: () => void;
  onUpdatePrefs: (next: AppPreferences) => void;
  onResetDemoData: () => void;
  onLogout: () => void;
}

export function SettingsScreen({
  user,
  prefs,
  onBack,
  onUpdatePrefs,
  onResetDemoData,
  onLogout
}: SettingsScreenProps) {
  const [notifStatus, setNotifStatus] = useState<string | null>(null);
  const [resetMessage, setResetMessage] = useState<string | null>(null);
  const isDark = prefs.theme === 'dark';

  const initials = user.name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('') || 'M3';

  const handleRequestNotification = async () => {
    if (typeof Notification === 'undefined') {
      setNotifStatus('Browser ini belum mendukung notifikasi web.');
      return;
    }
    try {
      const perm = await Notification.requestPermission();
      setNotifStatus(
        perm === 'granted'
          ? 'Izin notifikasi aktif.'
          : perm === 'denied'
            ? 'Notifikasi ditolak di pengaturan browser.'
            : 'Izin notifikasi belum diberikan.'
      );
    } catch {
      setNotifStatus('Gagal meminta izin notifikasi.');
    }
  };

  return (
    <main className="screen" style={{ paddingBottom: 32 }}>
      <button type="button" className="back-btn" onClick={onBack}>
        <IconBack size={20} />
        Hari Ini
      </button>

      <h1 className="screen-title" style={{ marginTop: 8, marginBottom: 18 }}>
        Pengaturan
      </h1>

      <div className="stack-md">
        <div className="surface-card" style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 999,
              background: 'var(--praksis-brand-tint)',
              color: 'var(--praksis-brand-on-tint)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 700,
              fontSize: 16,
              flexShrink: 0
            }}
            aria-hidden="true"
          >
            {initials}
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 15, fontWeight: 700 }}>{user.name}</div>
            <div style={{ fontSize: 12, color: 'var(--praksis-text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {user.email}
            </div>
          </div>
        </div>

        <div className="setting-group">
          <div className="setting-row">
            <div className="setting-left">
              {isDark ? <IconSun size={20} /> : <IconMoon size={20} />}
              <div>
                <div className="setting-title">Mode Gelap</div>
                <div className="setting-desc">{isDark ? 'Aktif (Dark Mode)' : 'Nonaktif (Light Mode)'}</div>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={isDark}
              aria-label="Aktifkan mode gelap"
              className="switch"
              onClick={() => onUpdatePrefs({ ...prefs, theme: isDark ? 'light' : 'dark' })}
            >
              <span className="switch-knob" />
            </button>
          </div>

          <div className="setting-row">
            <div className="setting-left">
              <IconAlarm size={20} />
              <div>
                <div className="setting-title">Alarm Deadline Tegas Default</div>
                <div className="setting-desc">Otomatis aktif untuk tugas Mendesak</div>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={prefs.defaultReminders.mode === 'Tegas'}
              aria-label="Aktifkan alarm deadline tegas default"
              className="switch"
              onClick={() =>
                onUpdatePrefs({
                  ...prefs,
                  defaultReminders: {
                    ...prefs.defaultReminders,
                    mode: prefs.defaultReminders.mode === 'Tegas' ? 'Biasa' : 'Tegas'
                  }
                })
              }
            >
              <span className="switch-knob" />
            </button>
          </div>

          <div className="setting-row">
            <div className="setting-left">
              <IconBell size={20} />
              <div>
                <div className="setting-title">Notifikasi Browser</div>
                <div className="setting-desc">{notifStatus || 'Aktifkan untuk uji pengingat web'}</div>
              </div>
            </div>
            <button
              type="button"
              className="btn btn-secondary"
              style={{ minHeight: 40, padding: '0 12px', fontSize: 12 }}
              onClick={handleRequestNotification}
            >
              Izinkan
            </button>
          </div>
        </div>

        <div className="surface-card stack-sm">
          <div style={{ fontSize: 14, fontWeight: 700 }}>Tentang Praksis</div>
          <p style={{ margin: 0, fontSize: 12, lineHeight: 1.5, color: 'var(--praksis-text-secondary)' }}>
            Versi 1.0 (Draft Uji SUS). Aplikasi PWA mobile-first ini menyimpan seluruh data secara lokal di browser.
            Deteksi kalimat alami berjalan langsung di perangkat; unggah screenshot memakai simulasi OCR untuk demo.
          </p>
          <div className="row-2" style={{ marginTop: 4 }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                onResetDemoData();
                setResetMessage('Data contoh SUS telah dipulihkan.');
              }}
            >
              Reset Data Demo
            </button>
            <button type="button" className="btn btn-danger" onClick={onLogout}>
              Keluar Akun
            </button>
          </div>
          {resetMessage && (
            <span style={{ fontSize: 12, color: 'var(--praksis-semantic-success-text)' }} role="status">
              {resetMessage}
            </span>
          )}
        </div>
      </div>
    </main>
  );
}
