import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from 'react';
import { useWeather, useOtherCitiesWeather } from '../hooks/useWeather';

const LS = {
  // New keys (user-requested)
  city: 'defaultCity',
  unit: 'tempUnit',
  theme: 'theme',
  username: 'username',
  accentColor: 'accentColor',
  fontSize: 'fontSize',
  // Back-compat keys (older versions of this project)
  cityLegacy: 'skysense_default_city',
  unitLegacy: 'skysense_unit',
  themeLegacy: 'skysense_theme',
};

const AppContext = createContext(null);

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}

export function AppProvider({ children }) {
  const [city, setCityState] = useState(() => {
    return (
      localStorage.getItem(LS.city) ||
      localStorage.getItem(LS.cityLegacy) ||
      'New York'
    );
  });
  const [unit, setUnitState] = useState(() => {
    return (
      localStorage.getItem(LS.unit) ||
      localStorage.getItem(LS.unitLegacy) ||
      'C'
    );
  });
  const [theme, setThemeState] = useState(() => {
    return (
      localStorage.getItem(LS.theme) ||
      localStorage.getItem(LS.themeLegacy) ||
      'dark'
    );
  });
  const [username, setUsernameState] = useState(() => {
    return localStorage.getItem(LS.username) || 'User Name';
  });
  const [accentColor, setAccentColorState] = useState(() => {
    return localStorage.getItem(LS.accentColor) || '#7c3aed';
  });
  const [fontSize, setFontSizeState] = useState(() => {
    return localStorage.getItem(LS.fontSize) || 'medium';
  });
  const [toast, setToast] = useState(null);

  const w = useWeather(city);
  const other = useOtherCitiesWeather();

  const setCity = useCallback((next) => {
    setCityState((prev) => {
      const v = typeof next === 'function' ? next(prev) : next;
      const s = String(v).trim();
      const finalCity = s || 'New York';
      localStorage.setItem(LS.city, finalCity);
      localStorage.setItem(LS.cityLegacy, finalCity);
      return finalCity;
    });
  }, []);

  const setUnit = useCallback((u) => {
    setUnitState(u);
    localStorage.setItem(LS.unit, u);
    localStorage.setItem(LS.unitLegacy, u);
  }, []);

  const setTheme = useCallback((t) => {
    setThemeState(t);
    localStorage.setItem(LS.theme, t);
    localStorage.setItem(LS.themeLegacy, t);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    document.body.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.style.setProperty('--accent', accentColor);
    localStorage.setItem(LS.accentColor, accentColor);
  }, [accentColor]);

  useEffect(() => {
    const map = { small: 13, medium: 15, large: 17 };
    const px = map[fontSize] ?? 15;
    document.documentElement.style.setProperty('--font-size', `${px}px`);
    localStorage.setItem(LS.fontSize, fontSize);
  }, [fontSize]);

  const setUsername = useCallback((next) => {
    const v = String(next || '').trim() || 'User Name';
    setUsernameState(v);
    localStorage.setItem(LS.username, v);
  }, []);

  const setAccentColor = useCallback((next) => {
    const v = String(next || '').trim() || '#7c3aed';
    setAccentColorState(v);
  }, []);

  const setFontSize = useCallback((next) => {
    const v = String(next || '').trim() || 'medium';
    setFontSizeState(v);
  }, []);

  useEffect(() => {
    if (!w.error) {
      setToast((prev) => (prev?.variant === 'error' ? null : prev));
      return undefined;
    }
    setToast({ message: w.error, variant: 'error' });
    const timer = setTimeout(() => setToast(null), 5000);
    return () => clearTimeout(timer);
  }, [w.error]);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => {
      const n = prev === 'dark' ? 'light' : 'dark';
      localStorage.setItem(LS.theme, n);
      return n;
    });
  }, []);

  const saveSettings = useCallback(
    ({ defaultCity, unit: nextUnit, theme: nextTheme }) => {
      if (defaultCity != null && String(defaultCity).trim()) {
        setCityState(String(defaultCity).trim());
        localStorage.setItem(LS.city, String(defaultCity).trim());
        localStorage.setItem(LS.cityLegacy, String(defaultCity).trim());
      }
      if (nextUnit != null) {
        localStorage.setItem(LS.unit, nextUnit);
        localStorage.setItem(LS.unitLegacy, nextUnit);
        setUnitState(nextUnit);
      }
      if (nextTheme != null) {
        localStorage.setItem(LS.theme, nextTheme);
        localStorage.setItem(LS.themeLegacy, nextTheme);
        setThemeState(nextTheme);
      }
      setToast({ message: 'Settings saved.', variant: 'success' });
    },
    []
  );

  useEffect(() => {
    if (!toast || toast.variant !== 'success') return undefined;
    const timer = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  const value = {
    city,
    setCity,
    unit,
    setUnit,
    theme,
    setTheme,
    toggleTheme,
    username,
    setUsername,
    accentColor,
    setAccentColor,
    fontSize,
    setFontSize,
    saveSettings,
    toast,
    setToast,
    current: w.current,
    forecast: w.forecast,
    uvIndex: w.uvIndex,
    loading: w.loading,
    error: w.error,
    refetch: w.refetch,
    otherCities: other.cities,
    otherLoading: other.loading,
  };

  return (
    <AppContext.Provider value={value}>{children}</AppContext.Provider>
  );
}
