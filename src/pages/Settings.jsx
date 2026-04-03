import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import styles from './Settings.module.css';
import {
  FiSettings,
  FiSearch,
  FiTrash2,
  FiDownload,
  FiGithub,
} from 'react-icons/fi';

const PROFILE_KEY = 'skysense_profile';
const WEATHER_PREF_KEY = 'skysense_weather_prefs';
const APPEARANCE_KEY = 'skysense_appearance';
const NOTIF_KEY = 'skysense_notifications';
const PRIVACY_KEY = 'skysense_privacy';
const ABOUT_KEY = 'skysense_about';
const LAST_SAVED_KEY = 'skysense_last_saved_at';

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function formatRelativeTime(ts) {
  if (!ts) return '';
  const diff = Date.now() - ts;
  if (diff < 60 * 1000) return 'just now';
  const mins = Math.round(diff / 60000);
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.round(diff / 3600000);
  return `${hours} hr ago`;
}

function ToggleRow({ title, desc, checked, setChecked }) {
  const labelId = useMemo(
    () => `lbl-${Math.random().toString(16).slice(2)}`,
    []
  );
  return (
    <div className={styles.toggleRow}>
      <div className={styles.toggleText}>
        <div id={labelId} className={styles.toggleTitle}>
          {title}
        </div>
        <div className={styles.toggleDesc}>{desc}</div>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={labelId}
        className={`${styles.switchTrack} ${checked ? styles.switchOn : ''}`}
        onClick={() => setChecked((prev) => !prev)}
      >
        <span className={styles.switchThumb} />
      </button>
    </div>
  );
}

export default function Settings() {
  const {
    city,
    setCity,
    unit,
    setUnit,
    theme,
    setTheme,
    username,
    setUsername,
    accentColor,
    setAccentColor,
    fontSize,
    setFontSize,
  } = useApp();

  const [profile, setProfile] = useState(() =>
    readJson(PROFILE_KEY, {
      username: 'User Name',
      email: '',
      avatarLetter: 'U',
    })
  );
  const [weatherPrefs, setWeatherPrefs] = useState(() =>
    readJson(WEATHER_PREF_KEY, {
      windSpeedUnit: 'm/s',
      dateFormat: 'DD/MM/YYYY',
    })
  );
  const [appearance, setAppearance] = useState(() =>
    readJson(APPEARANCE_KEY, {
      accentColor,
      fontSize,
    })
  );
  const [notifications, setNotifications] = useState(() =>
    readJson(NOTIF_KEY, {
      dailySummary: true,
      severeAlerts: true,
      temperatureExtremes: false,
      weeklyForecast: true,
    })
  );
  const [privacy, setPrivacy] = useState(() =>
    readJson(PRIVACY_KEY, {
      locationAccess: true,
      saveSearchHistory: true,
    })
  );
  const [about, setAbout] = useState(() =>
    readJson(ABOUT_KEY, {
      developerName: 'Your Name',
      githubUrl: 'https://github.com/',
    })
  );

  const [draftDefaultCity, setDraftDefaultCity] = useState(city);
  const [draftTempUnit, setDraftTempUnit] = useState(unit);
  const [draftTheme, setDraftTheme] = useState(theme);

  const [lastSavedAt, setLastSavedAt] = useState(() => {
    const ts = Number(localStorage.getItem(LAST_SAVED_KEY) || '');
    return Number.isFinite(ts) ? ts : null;
  });

  const [clearConfirmOpen, setClearConfirmOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveToast, setSaveToast] = useState(false);
  const saveToastTimer = useRef(null);

  useEffect(() => {
    setDraftDefaultCity(city);
    setDraftTempUnit(unit);
    setDraftTheme(theme);
  }, [city, unit, theme]);

  useEffect(() => {
    // Keep profile.username in sync with app-level username.
    setProfile((p) => ({ ...p, username: username || p.username }));
  }, [username]);

  useEffect(() => {
    setAppearance((a) => ({
      ...a,
      accentColor: accentColor || a.accentColor,
      fontSize: fontSize || a.fontSize,
    }));
  }, [accentColor, fontSize]);

  // Debounced default city so we don't spam API calls while typing.
  useEffect(() => {
    const s = String(draftDefaultCity || '').trim();
    if (!s) return;
    if (s === String(city || '').trim()) return undefined;
    const t = setTimeout(() => {
      setCity(s);
    }, 600);
    return () => clearTimeout(t);
  }, [draftDefaultCity, city, setCity]);

  const accentOptions = useMemo(
    () => [
      '#7c3aed',
      '#3b82f6',
      '#10b981',
      '#ef4444',
      '#f59e0b',
      '#ec4899',
    ],
    []
  );

  // Accent + font size are applied by AppContext effects (setAccentColor/setFontSize).

  const lastSavedText = useMemo(() => {
    return lastSavedAt ? `Last saved: ${formatRelativeTime(lastSavedAt)}` : '';
  }, [lastSavedAt]);

  const onSaveAll = async () => {
    setSaving(true);
    try {
      // App-level settings are applied live on change.
      // Save confirmation + persistence for non-app-level settings.
      writeJson(PROFILE_KEY, profile);
      writeJson(WEATHER_PREF_KEY, weatherPrefs);
      writeJson(APPEARANCE_KEY, appearance);
      writeJson(NOTIF_KEY, notifications);
      writeJson(PRIVACY_KEY, privacy);
      writeJson(ABOUT_KEY, about);

      const now = Date.now();
      localStorage.setItem(LAST_SAVED_KEY, String(now));
      setLastSavedAt(now);
      setSaveToast(true);
      if (saveToastTimer.current) clearTimeout(saveToastTimer.current);
      saveToastTimer.current = setTimeout(() => setSaveToast(false), 3000);
      setClearConfirmOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const exportData = () => {
    const keys = [
      PROFILE_KEY,
      WEATHER_PREF_KEY,
      APPEARANCE_KEY,
      NOTIF_KEY,
      PRIVACY_KEY,
      ABOUT_KEY,
      LAST_SAVED_KEY,
      'skysense_default_city',
      'skysense_unit',
      'skysense_theme',
    ];
    const payload = {};
    keys.forEach((k) => {
      payload[k] = localStorage.getItem(k);
    });

    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'skysense-settings-export.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const clearAllData = () => {
    const keys = [
      PROFILE_KEY,
      WEATHER_PREF_KEY,
      APPEARANCE_KEY,
      NOTIF_KEY,
      PRIVACY_KEY,
      ABOUT_KEY,
      LAST_SAVED_KEY,
      // App-level keys
      'defaultCity',
      'tempUnit',
      'theme',
      'username',
      'accentColor',
      'fontSize',
      // Legacy keys
      'skysense_default_city',
      'skysense_unit',
      'skysense_theme',
    ];
    keys.forEach((k) => localStorage.removeItem(k));
    setUsername('User Name');
    setAccentColor('#7c3aed');
    setFontSize('medium');
    setCity('Delhi');
    setUnit('C');
    setTheme('dark');
    // Reset drafts to defaults
    setProfile({ username: 'User Name', email: '', avatarLetter: 'U' });
    setWeatherPrefs({ windSpeedUnit: 'm/s', dateFormat: 'DD/MM/YYYY' });
    setAppearance({ accentColor: '#7c3aed', fontSize: 'medium' });
    setNotifications({
      dailySummary: true,
      severeAlerts: true,
      temperatureExtremes: false,
      weeklyForecast: true,
    });
    setPrivacy({ locationAccess: true, saveSearchHistory: true });
    setAbout({ developerName: 'Your Name', githubUrl: 'https://github.com/' });
    setDraftDefaultCity('Delhi');
    setDraftTempUnit('C');
    setDraftTheme('dark');
    const now = Date.now();
    localStorage.setItem(LAST_SAVED_KEY, String(now));
    setLastSavedAt(now);
    setClearConfirmOpen(false);
  };

  return (
    <div className={styles.shell}>
      {saveToast && (
        <div className={styles.saveSuccessToast} role="status" aria-live="polite">
          Settings saved successfully!
        </div>
      )}
      <header className={styles.header}>
        <div className={styles.headerLeft}>
          <div className={styles.headerTitleRow}>
            <FiSettings className={styles.gearIcon} aria-hidden />
            <h1 className={styles.title}>Settings</h1>
          </div>
          <p className={styles.subtitle}>Customize your SkySense experience</p>
        </div>
        <div className={styles.headerRight}>
          <span className={styles.lastSaved}>
            {lastSavedText || 'Last saved: just now'}
          </span>
        </div>
      </header>

      <div className={styles.sectionsGrid}>
        {/* CARD 1 - PROFILE */}
        <section className={`${styles.card} ${styles.fadeCard}`}>
          <div className={styles.cardTitleBar}>👤 Profile</div>
          <div className={styles.profileRow}>
            <div className={styles.avatar} aria-label="Avatar">
              {(profile.username || username || 'User Name').charAt(0).toUpperCase()}
            </div>
            <button
              type="button"
              className={styles.outlineBtn}
              onClick={() => {}}
            >
              Edit Avatar
            </button>
          </div>

          <div className={styles.formGrid}>
            <div>
              <label className={styles.label}>Username</label>
              <input
                type="text"
                className={styles.input}
                value={profile.username}
                onChange={(e) =>
                  {
                    const next = e.target.value;
                    setProfile((p) => ({ ...p, username: next }));
                    setUsername(next);
                  }
                }
              />
            </div>
            <div>
              <label className={styles.label}>Email</label>
              <input
                type="email"
                className={styles.input}
                value={profile.email}
                onChange={(e) =>
                  setProfile((p) => ({ ...p, email: e.target.value }))
                }
                placeholder="your@email.com"
              />
            </div>
          </div>
        </section>

        {/* CARD 2 - WEATHER PREFS */}
        <section className={`${styles.card} ${styles.fadeCard}`}>
          <div className={styles.cardTitleBar}>🌤️ Weather Preferences</div>

          <div className={styles.block}>
            <label className={styles.label}>Default City</label>
            <div className={styles.searchInputWrap}>
              <FiSearch className={styles.searchIcon} aria-hidden />
              <input
                type="text"
                className={styles.searchInput}
                value={draftDefaultCity}
                onChange={(e) => setDraftDefaultCity(e.target.value)}
                placeholder="e.g. Delhi"
              />
            </div>
            <div className={styles.badgeRow}>
              <span className={styles.purpleBadge}>
                {draftDefaultCity || '—'}
              </span>
            </div>
          </div>

          <div className={styles.block}>
            <label className={styles.label}>Temperature Unit</label>
            <div className={styles.pillToggle} role="group" aria-label="Temperature unit">
              <button
                type="button"
                className={`${styles.pillBtn} ${draftTempUnit === 'C' ? styles.pillActive : ''}`}
                onClick={() => {
                  setDraftTempUnit('C');
                  setUnit('C');
                }}
              >
                °C
              </button>
              <button
                type="button"
                className={`${styles.pillBtn} ${draftTempUnit === 'F' ? styles.pillActive : ''}`}
                onClick={() => {
                  setDraftTempUnit('F');
                  setUnit('F');
                }}
              >
                °F
              </button>
            </div>
          </div>

          <div className={styles.block}>
            <label className={styles.label}>Wind Speed Unit</label>
            <div className={styles.segToggle} role="group" aria-label="Wind speed unit">
              {['m/s', 'km/h', 'mph'].map((u) => (
                <button
                  key={u}
                  type="button"
                  className={`${styles.segBtn} ${weatherPrefs.windSpeedUnit === u ? styles.segActive : ''}`}
                  onClick={() =>
                    setWeatherPrefs((p) => ({ ...p, windSpeedUnit: u }))
                  }
                >
                  {u}
                </button>
              ))}
            </div>
          </div>

          <div className={styles.block}>
            <label className={styles.label}>Date Format</label>
            <select
              className={styles.select}
              value={weatherPrefs.dateFormat}
              onChange={(e) =>
                setWeatherPrefs((p) => ({ ...p, dateFormat: e.target.value }))
              }
            >
              <option value="DD/MM/YYYY">DD/MM/YYYY</option>
              <option value="MM/DD/YYYY">MM/DD/YYYY</option>
              <option value="YYYY-MM-DD">YYYY-MM-DD</option>
            </select>
          </div>
        </section>

        {/* CARD 3 - APPEARANCE */}
        <section className={`${styles.card} ${styles.fadeCard}`}>
          <div className={styles.cardTitleBar}>🎨 Appearance</div>

          <div className={styles.block}>
            <label className={styles.label}>Theme</label>
            <div className={styles.twoCardRow}>
              <button
                type="button"
                className={`${styles.themePick} ${draftTheme === 'dark' ? styles.themePickActive : ''}`}
                onClick={() => {
                  setDraftTheme('dark');
                  setTheme('dark');
                }}
              >
                {draftTheme === 'dark' && <span className={styles.check}>✓</span>}
                <div className={styles.themeEmoji}>🌙</div>
                <div className={styles.themeText}>Dark Mode</div>
              </button>
              <button
                type="button"
                className={`${styles.themePick} ${draftTheme === 'light' ? styles.themePickActive : ''}`}
                onClick={() => {
                  setDraftTheme('light');
                  setTheme('light');
                }}
              >
                {draftTheme === 'light' && <span className={styles.check}>✓</span>}
                <div className={styles.themeEmoji}>☀️</div>
                <div className={styles.themeText}>Light Mode</div>
              </button>
            </div>
          </div>

          <div className={styles.block}>
            <label className={styles.label}>Accent Color</label>
            <div className={styles.accentRow}>
              {accentOptions.map((c) => {
                const active = appearance.accentColor === c;
                return (
                  <button
                    key={c}
                    type="button"
                    className={`${styles.accentCircle} ${active ? styles.accentActive : ''}`}
                    style={{ background: c }}
                    onClick={() => {
                      setAppearance((a) => ({ ...a, accentColor: c }));
                      setAccentColor(c);
                    }}
                    aria-label={`Accent color ${c}`}
                  >
                    {active ? '✓' : ''}
                  </button>
                );
              })}
            </div>
          </div>

          <div className={styles.block}>
            <label className={styles.label}>Font Size</label>
            <div className={styles.segToggle}>
              {['small', 'medium', 'large'].map((s) => (
                <button
                  key={s}
                  type="button"
                  className={`${styles.segBtn} ${appearance.fontSize === s ? styles.segActive : ''}`}
                  onClick={() => {
                    setAppearance((a) => ({ ...a, fontSize: s }));
                    setFontSize(s);
                  }}
                >
                  {s === 'small' ? 'Small' : s === 'medium' ? 'Medium' : 'Large'}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* CARD 4 - NOTIFICATIONS */}
        <section className={`${styles.card} ${styles.fadeCard}`}>
          <div className={styles.cardTitleBar}>🔔 Notifications</div>

          <div className={styles.block}>
            <ToggleRow
              title="Daily Weather Summary"
              desc="Get morning weather update"
              checked={notifications.dailySummary}
              setChecked={(fn) => setNotifications((prev) => ({ ...prev, dailySummary: fn(prev.dailySummary) }))}
            />
            <ToggleRow
              title="Severe Weather Alerts"
              desc="Rain, storm warnings"
              checked={notifications.severeAlerts}
              setChecked={(fn) => setNotifications((prev) => ({ ...prev, severeAlerts: fn(prev.severeAlerts) }))}
            />
            <ToggleRow
              title="Temperature Extremes"
              desc="Alert when too hot/cold"
              checked={notifications.temperatureExtremes}
              setChecked={(fn) =>
                setNotifications((prev) => ({
                  ...prev,
                  temperatureExtremes: fn(prev.temperatureExtremes),
                }))
              }
            />
            <ToggleRow
              title="Weekly Forecast"
              desc="Every Monday morning"
              checked={notifications.weeklyForecast}
              setChecked={(fn) =>
                setNotifications((prev) => ({
                  ...prev,
                  weeklyForecast: fn(prev.weeklyForecast),
                }))
              }
            />
          </div>
        </section>

        {/* CARD 5 - DATA & PRIVACY */}
        <section className={`${styles.card} ${styles.fadeCard}`}>
          <div className={styles.cardTitleBar}>🔒 Data & Privacy</div>

          <div className={styles.block}>
            <ToggleRow
              title="Location Access"
              desc="Allow location-based weather"
              checked={privacy.locationAccess}
              setChecked={(fn) =>
                setPrivacy((prev) => ({
                  ...prev,
                  locationAccess: fn(prev.locationAccess),
                }))
              }
            />
            <ToggleRow
              title="Save Search History"
              desc="Keep your recent cities"
              checked={privacy.saveSearchHistory}
              setChecked={(fn) =>
                setPrivacy((prev) => ({
                  ...prev,
                  saveSearchHistory: fn(prev.saveSearchHistory),
                }))
              }
            />

            <div className={styles.actionsRow}>
              <button
                type="button"
                className={styles.outlineDangerBtn}
                onClick={() => setClearConfirmOpen(true)}
              >
                <FiTrash2 className={styles.actionIcon} aria-hidden />
                Clear All Data
              </button>
              <button
                type="button"
                className={styles.outlineBtnGrey}
                onClick={exportData}
              >
                <FiDownload className={styles.actionIcon} aria-hidden />
                Export My Data
              </button>
            </div>
          </div>
        </section>

        {/* CARD 6 - ABOUT */}
        <section className={`${styles.card} ${styles.fadeCard}`}>
          <div className={styles.cardTitleBar}>ℹ️ About SkySense</div>

          <div className={styles.aboutBlock}>
            <div className={styles.kvRow}>
              <span className={styles.kvKey}>App version</span>
              <span className={styles.kvVal}>v1.0.0</span>
            </div>
            <div className={styles.kvRow}>
              <span className={styles.kvKey}>Built with</span>
              <span className={styles.kvVal}>React.js + OpenWeatherMap API</span>
            </div>
            <div className={styles.kvRow}>
              <span className={styles.kvKey}>Developer</span>
              <input
                type="text"
                className={styles.input}
                value={about.developerName}
                onChange={(e) =>
                  setAbout((a) => ({ ...a, developerName: e.target.value }))
                }
              />
            </div>

            <div className={styles.aboutButtons}>
              <a
                href={about.githubUrl}
                target="_blank"
                rel="noreferrer"
                className={styles.outlineBtn}
              >
                <FiGithub className={styles.actionIcon} aria-hidden />
                GitHub
              </a>
              <button
                type="button"
                className={styles.rateBtn}
                onClick={() => {}}
              >
                ⭐ Rate this App
              </button>
            </div>
          </div>
        </section>
      </div>

      <div className={styles.bottomActions}>
        <button
          type="button"
          className={styles.saveAllBtn}
          onClick={onSaveAll}
          disabled={saving}
        >
          {saving ? 'Saving…' : 'Save All Settings'}
        </button>
        <div className={styles.bottomNote}>
          Settings are saved locally in your browser
        </div>
      </div>

      {clearConfirmOpen && (
        <div className={styles.modalOverlay} role="dialog" aria-modal="true">
          <div className={styles.modal}>
            <div className={styles.modalTitle}>Clear all data?</div>
            <div className={styles.modalText}>
              This will permanently remove your saved SkySense settings from
              this browser.
            </div>
            <div className={styles.modalActions}>
              <button
                type="button"
                className={styles.modalCancel}
                onClick={() => setClearConfirmOpen(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className={styles.modalDanger}
                onClick={clearAllData}
              >
                Clear All Data
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
