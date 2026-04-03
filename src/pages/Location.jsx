import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiMapPin } from 'react-icons/fi';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { fetchCurrentWeather } from '../hooks/useWeather';
import { useApp } from '../context/AppContext';
import { formatTemp, tempSuffix, ICON_URL } from '../utils/helpers';
import styles from './Location.module.css';

const LS_KEY = 'skysense_saved_locations';

const DEFAULT_CITIES = [
  'Mumbai,IN',
  'New York,US',
  'London,GB',
  'Dubai,AE',
  'Tokyo,JP',
  'Sydney,AU',
];

function loadInitialQueries() {
  const raw = localStorage.getItem(LS_KEY);
  if (raw === null) {
    localStorage.setItem(LS_KEY, JSON.stringify(DEFAULT_CITIES));
    return DEFAULT_CITIES;
  }
  try {
    const p = JSON.parse(raw);
    return Array.isArray(p) ? p : DEFAULT_CITIES;
  } catch {
    return DEFAULT_CITIES;
  }
}

function cardVariant(w) {
  if (!w?.weather?.[0]) return 'cloudy';
  const icon = w.weather[0].icon || '';
  const main = w.weather[0].main || '';
  if (icon.endsWith('n') && (main === 'Clear' || icon.startsWith('01'))) {
    return 'night';
  }
  if (
    main === 'Thunderstorm' ||
    main === 'Rain' ||
    main === 'Drizzle' ||
    main === 'Snow'
  ) {
    return 'rainy';
  }
  if (main === 'Clear' && icon.endsWith('d')) return 'sunny';
  if (main === 'Clear') return 'sunny';
  return 'cloudy';
}

function showToast(setToast, message) {
  setToast({ message, variant: 'error' });
  setTimeout(() => setToast(null), 5000);
}

const HERO_CLASS = {
  sunny: 'heroSunny',
  cloudy: 'heroCloudy',
  rainy: 'heroRainy',
  night: 'heroNight',
};

function buildMarkerIcon(accent) {
  const safe = accent || '#7c3aed';
  const strokeAlpha = safe.toLowerCase() === '#7c3aed' ? '124,58,237' : '124,58,237';
  const svg = encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" width="26" height="38" viewBox="0 0 26 38">
      <path d="M13 0C6.3726 0 1 5.3726 1 12c0 9.2 11.5 25.8 12 26 .5-.2 12-16.8 12-26C25 5.3726 19.6274 0 13 0Z"
        fill="${safe}" stroke="rgba(${strokeAlpha},0.65)" stroke-width="1" />
      <circle cx="13" cy="12" r="5" fill="#0b1022" opacity="0.95"/>
    </svg>
  `);

  return L.divIcon({
    className: '',
    iconSize: [26, 38],
    iconAnchor: [13, 38],
    html: `<img alt="" src="data:image/svg+xml,${svg}" style="width:26px;height:38px;display:block;filter: drop-shadow(0 8px 18px rgba(124,58,237,0.25));"/>`,
  });
}

function ZoomControls() {
  const map = useMap();
  return (
    <div className={styles.zoomControls} aria-hidden>
      <button
        type="button"
        className={styles.zoomBtn}
        onClick={() => map.setZoom(map.getZoom() + 1)}
      >
        +
      </button>
      <button
        type="button"
        className={styles.zoomBtn}
        onClick={() => map.setZoom(map.getZoom() - 1)}
      >
        −
      </button>
    </div>
  );
}

export default function Location() {
  const navigate = useNavigate();
  const { setCity, setToast, unit, accentColor } = useApp();
  const [queries, setQueries] = useState(loadInitialQueries);
  const [weatherMap, setWeatherMap] = useState({});
  const [fetching, setFetching] = useState(true);
  const [adding, setAdding] = useState(false);
  const [input, setInput] = useState('');

  const markerIcon = useMemo(
    () => buildMarkerIcon(accentColor),
    [accentColor]
  );

  useEffect(() => {
    localStorage.setItem(LS_KEY, JSON.stringify(queries));
  }, [queries]);

  useEffect(() => {
    let cancelled = false;
    if (queries.length === 0) {
      setWeatherMap({});
      setFetching(false);
      return undefined;
    }
    (async () => {
      setFetching(true);
      const results = await Promise.all(
        queries.map(async (q) => {
          try {
            const data = await fetchCurrentWeather(q);
            return { q, data };
          } catch {
            return { q, data: null };
          }
        })
      );
      if (cancelled) return;
      const next = {};
      results.forEach(({ q, data }) => {
        next[q] = data;
      });
      setWeatherMap(next);
      setFetching(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [queries]);

  const stats = useMemo(() => {
    const entries = queries
      .map((q) => ({ q, w: weatherMap[q] }))
      .filter((x) => x.w && x.w.main);
    const total = queries.length;
    if (!entries.length) {
      return {
        total,
        hottest: null,
        coldest: null,
        humid: null,
      };
    }
    let hottest = entries[0];
    let coldest = entries[0];
    let humid = entries[0];
    entries.forEach((e) => {
      const t = e.w.main.temp;
      const h = e.w.main.humidity;
      if (t > hottest.w.main.temp) hottest = e;
      if (t < coldest.w.main.temp) coldest = e;
      if (h > humid.w.main.humidity) humid = e;
    });
    return { total, hottest, coldest, humid };
  }, [queries, weatherMap]);

  const removeCity = useCallback(
    (e, query) => {
      e.stopPropagation();
      setQueries((prev) => prev.filter((q) => q !== query));
    },
    []
  );

  const openCity = useCallback(
    (query) => {
      setCity(query);
      navigate('/');
    },
    [navigate, setCity]
  );

  const handleAdd = async () => {
    const raw = input.trim();
    if (!raw) return;
    const lower = raw.toLowerCase();
    if (queries.some((q) => q.toLowerCase() === lower)) {
      showToast(setToast, 'That city is already in your list.');
      return;
    }
    setAdding(true);
    try {
      const data = await fetchCurrentWeather(raw);
      const key = `${data.name},${data.sys.country}`;
      if (queries.some((q) => q.toLowerCase() === key.toLowerCase())) {
        showToast(setToast, 'That city is already in your list.');
        setInput('');
        return;
      }
      setQueries((prev) => [...prev, key]);
      setInput('');
    } catch {
      showToast(setToast, 'City not found. Try another name or add country code.');
    } finally {
      setAdding(false);
    }
  };

  const markerLines = useMemo(
    () =>
      queries.map((q) => {
        const w = weatherMap[q];
        const label = w ? `${w.name}${w.sys?.country ? `, ${w.sys.country}` : ''}` : q;
        return { q, label };
      }),
    [queries, weatherMap]
  );

  return (
    <div className={styles.shell}>
      <header className={styles.pageHeader}>
        <div className={styles.headerLeft}>
          <div className={styles.titleRow}>
            <FiMapPin className={styles.titleIcon} aria-hidden />
            <h1 className={styles.title}>My Locations</h1>
          </div>
          <p className={styles.subtitle}>
            Track weather across your favorite cities
          </p>
        </div>
        <div className={styles.headerRight}>
          <input
            type="text"
            className={styles.addInput}
            placeholder="Search city, e.g. Paris, FR"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
            disabled={adding}
            aria-label="Add city"
          />
          <button
            type="button"
            className={styles.addBtn}
            onClick={handleAdd}
            disabled={adding}
          >
            {adding ? 'Adding…' : 'Add City'}
          </button>
        </div>
      </header>

      <section className={styles.statsBar} aria-label="Location summary">
        <div className={styles.statCard}>
          <div className={styles.statLabel}>Total cities tracked</div>
          <div className={styles.statValue}>{stats.total}</div>
        </div>
        <div className={`${styles.statCard} ${styles.statHot}`}>
          <div className={styles.statLabel}>Hottest</div>
          <div className={styles.statValueSmall}>
            {stats.hottest ? (
              <>
                <span className={styles.statAccentHot}>
                  {stats.hottest.w.name}
                </span>
                <span className={styles.statMeta}>
                  {formatTemp(stats.hottest.w.main.temp, unit)}
                  {tempSuffix(unit)}
                </span>
              </>
            ) : (
              <span className={styles.statDash}>—</span>
            )}
          </div>
        </div>
        <div className={`${styles.statCard} ${styles.statCold}`}>
          <div className={styles.statLabel}>Coldest</div>
          <div className={styles.statValueSmall}>
            {stats.coldest ? (
              <>
                <span className={styles.statAccentCold}>
                  {stats.coldest.w.name}
                </span>
                <span className={styles.statMeta}>
                  {formatTemp(stats.coldest.w.main.temp, unit)}
                  {tempSuffix(unit)}
                </span>
              </>
            ) : (
              <span className={styles.statDash}>—</span>
            )}
          </div>
        </div>
        <div className={`${styles.statCard} ${styles.statHumid}`}>
          <div className={styles.statLabel}>Most humid</div>
          <div className={styles.statValueSmall}>
            {stats.humid ? (
              <>
                <span className={styles.statAccentHumid}>
                  {stats.humid.w.name}
                </span>
                <span className={styles.statMeta}>
                  {stats.humid.w.main.humidity}%
                </span>
              </>
            ) : (
              <span className={styles.statDash}>—</span>
            )}
          </div>
        </div>
      </section>

      {queries.length === 0 && !fetching ? (
        <div className={styles.emptyState}>
          <div className={styles.emptyIconWrap}>
            <FiMapPin className={styles.emptyIcon} aria-hidden />
          </div>
          <h2 className={styles.emptyTitle}>No cities added yet</h2>
          <p className={styles.emptyText}>
            Use the field above to add a city, or restore defaults by refreshing
            after clearing local storage.
          </p>
        </div>
      ) : (
        <div className={styles.grid}>
          {queries.map((q) => {
            const w = weatherMap[q];
            const loadingSlot = !w && fetching;
            if (loadingSlot) {
              return (
                <div key={q} className={styles.skeletonCard}>
                  <div className={styles.skeletonHero} />
                  <div className={styles.skeletonBody}>
                    <div className={styles.skeletonLine} />
                    <div className={styles.skeletonLineShort} />
                    <div className={styles.skeletonTemp} />
                    <div className={styles.skeletonRow}>
                      <div className={styles.skeletonPill} />
                      <div className={styles.skeletonPill} />
                      <div className={styles.skeletonPill} />
                      <div className={styles.skeletonPill} />
                    </div>
                  </div>
                </div>
              );
            }
            if (!w) {
              return (
                <div key={q} className={styles.cardError}>
                  <p>Could not load {q}</p>
                  <button
                    type="button"
                    className={styles.removeBtn}
                    onClick={(e) => removeCity(e, q)}
                  >
                    Remove
                  </button>
                </div>
              );
            }
            const v = cardVariant(w);
            const icon = w.weather?.[0]?.icon || '02d';
            const main = w.weather?.[0]?.main || '—';
            return (
              <article
                key={q}
                className={styles.card}
                onClick={() => openCity(q)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openCity(q);
                  }
                }}
                role="button"
                tabIndex={0}
              >
                <div
                  className={`${styles.cardHero} ${styles[HERO_CLASS[v]]}`}
                >
                  <button
                    type="button"
                    className={styles.deleteBtn}
                    onClick={(e) => removeCity(e, q)}
                    aria-label={`Remove ${w.name}`}
                  >
                    ×
                  </button>
                  <div className={styles.heroInner}>
                    <h2 className={styles.cityName}>{w.name}</h2>
                    {w.sys?.country && (
                      <span className={styles.countryBadge}>{w.sys.country}</span>
                    )}
                  </div>
                </div>
                <div className={styles.cardBody}>
                  <div className={styles.tempHuge}>
                    {formatTemp(w.main.temp, unit)}
                    <span className={styles.tempUnit}>{tempSuffix(unit)}</span>
                  </div>
                  <div className={styles.conditionRow}>
                    <img
                      src={ICON_URL(icon)}
                      alt=""
                      className={styles.condIcon}
                    />
                    <span className={styles.conditionText}>{main}</span>
                  </div>
                  <div className={styles.miniStats}>
                    <div className={styles.miniCell}>
                      <span className={styles.miniLabel}>Feels like</span>
                      <span className={styles.miniVal}>
                        {formatTemp(w.main.feels_like, unit)}
                        {tempSuffix(unit)}
                      </span>
                    </div>
                    <div className={styles.miniCell}>
                      <span className={styles.miniLabel}>Humidity</span>
                      <span className={styles.miniVal}>{w.main.humidity}%</span>
                    </div>
                    <div className={styles.miniCell}>
                      <span className={styles.miniLabel}>Wind</span>
                      <span className={styles.miniVal}>
                        {w.wind?.speed != null ? w.wind.speed.toFixed(1) : '—'}{' '}
                        m/s
                      </span>
                    </div>
                    <div className={styles.miniCell}>
                      <span className={styles.miniLabel}>High / Low</span>
                      <span className={styles.miniVal}>
                        {formatTemp(w.main.temp_max, unit)}
                        {tempSuffix(unit)} / {formatTemp(w.main.temp_min, unit)}
                        {tempSuffix(unit)}
                      </span>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <section className={styles.mapSection} aria-labelledby="map-heading">
        <h2 id="map-heading" className={styles.mapTitle}>
          Interactive Map
        </h2>
        <div className={styles['map-container']}>
          <MapContainer
            center={[20, 0]}
            zoom={2}
            zoomControl={false}
            style={{ height: '450px', width: '100%' }}
          >
            <TileLayer
              url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
              attribution='&copy; OpenStreetMap contributors &copy; CARTO'
            />

            {queries.map((q) => {
              const w = weatherMap[q];
              const lat = w?.coord?.lat;
              const lon = w?.coord?.lon;
              if (lat == null || lon == null) return null;

              const icon = w.weather?.[0]?.icon || '02d';
              const condition = w.weather?.[0]?.main || '—';

              const popupTemp =
                w.main?.temp != null
                  ? `${formatTemp(w.main.temp, unit)}${tempSuffix(unit)}`
                  : '—';

              const popupName = w.name || q;

              return (
                <Marker key={q} position={[lat, lon]} icon={markerIcon}>
                  <Popup>
                    <div className={styles.popupWrap}>
                      <div className={styles.popupTitle}>{popupName}</div>
                      <div className={styles.popupTemp}>{popupTemp}</div>
                      <div className={styles.popupCond}>
                        <img
                          className={styles.popupIcon}
                          src={ICON_URL(icon)}
                          alt=""
                        />
                        <span>{condition}</span>
                      </div>
                    </div>
                  </Popup>
                </Marker>
              );
            })}

            <ZoomControls />
          </MapContainer>
        </div>
        <p className={styles.mapNote}>Click on map to explore locations</p>
        {markerLines.length > 0 && (
          <div className={styles.markerList}>
            <div className={styles.markerListTitle}>Pinned cities</div>
            <ul className={styles.markerUl}>
              {markerLines.map(({ q, label }) => (
                <li key={q}>
                  <button
                    type="button"
                    className={styles.markerBtn}
                    onClick={() => openCity(q)}
                  >
                    <FiMapPin className={styles.markerPin} aria-hidden />
                    {label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </div>
  );
}
