import React, { useMemo, useState, useEffect } from 'react';
import { FiCalendar, FiSun, FiCloudRain } from 'react-icons/fi';
import { FaFire } from 'react-icons/fa6';
import { useApp } from '../context/AppContext';
import {
  formatTemp,
  tempSuffix,
  ICON_URL,
  localDateFromUnix,
} from '../utils/helpers';
import Loader from '../components/Loader';
import styles from './CalendarPage.module.css';

function formatCityTimeFromUnix(unixUtc, timezoneSec) {
  // OpenWeather returns sunrise/sunset as UTC unix timestamps.
  // `timezone` is offset in seconds from UTC for the city.
  const d = new Date((unixUtc + timezoneSec) * 1000);
  const hours = d.getUTCHours();
  const mins = d.getUTCMinutes().toString().padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  const h12 = hours % 12 || 12;
  return `${h12}:${mins} ${ampm}`;
}

/** Local calendar YYYY-MM-DD for city (OpenWeather: dt UTC + timezone offset). */
function localDateKeyFromDt(dtSecs, tzSec) {
  const d = new Date((dtSecs + tzSec) * 1000);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** Group forecast list by local date; optionally merge dt_txt for debugging. */
function groupForecastByLocalDate(list, tzSec) {
  const map = new Map();
  for (const item of list) {
    const key = localDateKeyFromDt(item.dt, tzSec);
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(item);
  }
  for (const [, items] of map) {
    items.sort((a, b) => a.dt - b.dt);
  }
  return map;
}

function summarizeDayItems(items) {
  if (!items.length) return null;
  const tempMax = Math.max(
    ...items.map((i) => i.main?.temp_max ?? i.main?.temp ?? -999)
  );
  const tempMin = Math.min(
    ...items.map((i) => i.main?.temp_min ?? i.main?.temp ?? 999)
  );
  const popMax = Math.max(...items.map((i) => (i.pop ?? 0) * 100));
  const humAvg =
    items.reduce((s, i) => s + (i.main?.humidity ?? 0), 0) / items.length;
  const windAvg =
    items.reduce((s, i) => s + (i.wind?.speed ?? 0), 0) / items.length;
  const mid = items[Math.floor(items.length / 2)] || items[0];
  const icon = mid.weather?.[0]?.icon || '02d';
  const condition = mid.weather?.[0]?.description || mid.weather?.[0]?.main || '—';
  return {
    tempMax,
    tempMin,
    popMax,
    humAvg,
    windAvg,
    icon,
    condition,
    items,
    dt: items[0].dt,
  };
}

function pickBestDay(days) {
  if (!days.length) return null;
  let best = days[0];
  let bestScore = -Infinity;
  for (const d of days) {
    const t = d.summary.tempMax;
    const p = d.summary.popMax / 100;
    const score = t - p * 8;
    if (score > bestScore) {
      bestScore = score;
      best = d;
    }
  }
  return best;
}

export default function CalendarPage() {
  const { forecast, unit, loading, current, city, uvIndex } = useApp();
  const tz = current?.timezone ?? 0;

  const dailyRows = useMemo(() => {
    const list = forecast?.list || [];
    if (!list.length) return [];
    const grouped = groupForecastByLocalDate(list, tz);
    const rows = [];
    for (const [key, items] of grouped) {
      const summary = summarizeDayItems(items);
      if (!summary) continue;
      const firstDt = summary.dt;
      const d = localDateFromUnix(firstDt, tz);
      const weekday = d.toLocaleDateString('en-US', { weekday: 'short' });
      const dayNum = d.getUTCDate();
      const monthShort = d.toLocaleDateString('en-US', { month: 'short' });
      rows.push({
        key,
        summary,
        weekday,
        labelShort: `${weekday} ${monthShort} ${dayNum}`,
        dateLabel: d.toLocaleDateString('en-US', {
          weekday: 'long',
          month: 'short',
          day: 'numeric',
        }),
      });
    }
    rows.sort((a, b) => a.key.localeCompare(b.key));
    return rows;
  }, [forecast, tz]);

  const todayKey = useMemo(() => {
    if (!current?.dt) return null;
    return localDateKeyFromDt(current.dt, tz);
  }, [current, tz]);

  const [selectedKey, setSelectedKey] = useState(null);

  useEffect(() => {
    if (!dailyRows.length) return;
    setSelectedKey((prev) => {
      const has = (k) => dailyRows.some((r) => r.key === k);
      if (prev && has(prev)) return prev;
      return (todayKey && has(todayKey) ? todayKey : null) || dailyRows[0].key;
    });
  }, [dailyRows, todayKey]);

  const subtitle = useMemo(() => {
    if (current?.name && current?.dt) {
      const d = localDateFromUnix(current.dt, tz);
      const mon = d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
      return `${current.name} · ${mon}`;
    }
    return city;
  }, [current, city, tz]);

  const stats = useMemo(() => {
    if (!dailyRows.length) return { best: null, rainiest: null, hottest: null };
    const hottest = dailyRows.reduce((a, b) =>
      b.summary.tempMax > a.summary.tempMax ? b : a
    );
    const rainiest = dailyRows.reduce((a, b) =>
      b.summary.popMax > a.summary.popMax ? b : a
    );
    const best = pickBestDay(dailyRows);
    return { best, rainiest, hottest };
  }, [dailyRows]);

  const selectedRow = useMemo(
    () => dailyRows.find((r) => r.key === selectedKey) || dailyRows[0] || null,
    [dailyRows, selectedKey]
  );

  const isTodaySelected =
    selectedRow && todayKey && selectedRow.key === todayKey;

  const chartData = useMemo(() => {
    return dailyRows.map((r) => ({
      key: r.key,
      label: r.weekday,
      max: r.summary.tempMax,
      isToday: todayKey === r.key,
    }));
  }, [dailyRows, todayKey]);

  const maxChartTemp = useMemo(() => {
    if (!chartData.length) return 1;
    return Math.max(...chartData.map((c) => c.max), 1);
  }, [chartData]);

  if (loading && !current) {
    return (
      <div className={styles.shell}>
        <Loader />
      </div>
    );
  }

  if (!dailyRows.length) {
    return (
      <div className={styles.shell}>
        <header className={`${styles.header} ${styles.fade}`}>
          <div className={styles.titleRow}>
            <FiCalendar className={styles.titleIcon} aria-hidden />
            <h1 className={styles.title}>Weather Calendar</h1>
          </div>
          <p className={styles.subtitle}>{subtitle}</p>
        </header>
        <p className={styles.empty}>
          No forecast data yet. Search a city on the dashboard — the 5-day
          forecast will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className={styles.shell}>
      <header className={`${styles.header} ${styles.fade}`}>
        <div className={styles.titleRow}>
          <FiCalendar className={styles.titleIcon} aria-hidden />
          <h1 className={styles.title}>Weather Calendar</h1>
        </div>
        <p className={styles.subtitle}>{subtitle}</p>
      </header>

      <section className={`${styles.statsRow} ${styles.fade}`} style={{ animationDelay: '60ms' }}>
        <div className={`${styles.statCard} ${styles.statBest}`}>
          <div className={styles.statIconWrap}>
            <FiSun className={styles.statIcon} aria-hidden />
          </div>
          <div className={styles.statLabel}>Best day</div>
          {stats.best ? (
            <>
              <div className={styles.statDay}>{stats.best.weekday}</div>
              <div className={styles.statVal}>
                {formatTemp(stats.best.summary.tempMax, unit)}
                {tempSuffix(unit)}
              </div>
            </>
          ) : (
            <span className={styles.statDash}>—</span>
          )}
        </div>
        <div className={`${styles.statCard} ${styles.statRain}`}>
          <div className={styles.statIconWrap}>
            <FiCloudRain className={styles.statIcon} aria-hidden />
          </div>
          <div className={styles.statLabel}>Rainiest day</div>
          {stats.rainiest ? (
            <>
              <div className={styles.statDay}>{stats.rainiest.weekday}</div>
              <div className={styles.statVal}>{Math.round(stats.rainiest.summary.popMax)}%</div>
            </>
          ) : (
            <span className={styles.statDash}>—</span>
          )}
        </div>
        <div className={`${styles.statCard} ${styles.statHot}`}>
          <div className={styles.statIconWrap}>
            <FaFire className={styles.statIcon} aria-hidden />
          </div>
          <div className={styles.statLabel}>Hottest day</div>
          {stats.hottest ? (
            <>
              <div className={styles.statDay}>{stats.hottest.weekday}</div>
              <div className={styles.statVal}>
                {formatTemp(stats.hottest.summary.tempMax, unit)}
                {tempSuffix(unit)}
              </div>
            </>
          ) : (
            <span className={styles.statDash}>—</span>
          )}
        </div>
      </section>

      <section className={`${styles.cardRow} ${styles.fade}`} style={{ animationDelay: '120ms' }}>
        {dailyRows.map((row) => {
          const isToday = todayKey === row.key;
          const sel = selectedKey === row.key;
          return (
            <button
              key={row.key}
              type="button"
              className={`${styles.dayCard} ${isToday ? styles.dayCardToday : ''} ${sel ? styles.dayCardSelected : ''}`}
              onClick={() => setSelectedKey(row.key)}
            >
              {isToday && <span className={styles.todayBadge}>Today</span>}
              <div className={styles.dayName}>{row.weekday}</div>
              <div className={styles.dayDate}>{row.labelShort}</div>
              <img
                className={styles.wIcon}
                src={ICON_URL(row.summary.icon)}
                alt=""
              />
              <div className={styles.tempMax}>
                {formatTemp(row.summary.tempMax, unit)}
                <span className={styles.tempUnit}>{tempSuffix(unit)}</span>
              </div>
              <div className={styles.tempMin}>
                {formatTemp(row.summary.tempMin, unit)}
                {tempSuffix(unit)} low
              </div>
              <div className={styles.cond}>{row.summary.condition}</div>
              <div className={styles.miniRow}>
                <span>💧 {Math.round(row.summary.humAvg)}%</span>
                <span>💨 {row.summary.windAvg.toFixed(1)} m/s</span>
                <span>🌧️ {Math.round(row.summary.popMax)}%</span>
              </div>
            </button>
          );
        })}
      </section>

      {selectedRow && (
        <section className={`${styles.detailSection} ${styles.fade}`} style={{ animationDelay: '180ms' }}>
          <h2 className={styles.detailTitle}>
            {selectedRow.dateLabel} — Detailed View
          </h2>

          <div className={styles.hourlyScroll}>
            {selectedRow.summary.items.map((slot) => {
              const t = localDateFromUnix(slot.dt, tz);
              const time = t.toLocaleTimeString('en-US', {
                hour: 'numeric',
                minute: '2-digit',
                hour12: true,
              });
              const pop = Math.round((slot.pop ?? 0) * 100);
              return (
                <div key={slot.dt} className={styles.hourCard}>
                  <div className={styles.hourTime}>{time}</div>
                  <img
                    className={styles.hourIcon}
                    src={ICON_URL(slot.weather?.[0]?.icon || '02d')}
                    alt=""
                  />
                  <div className={styles.hourTemp}>
                    {formatTemp(slot.main?.temp, unit)}
                    {tempSuffix(unit)}
                  </div>
                  <div className={styles.hourPop}>{pop}% rain</div>
                </div>
              );
            })}
          </div>

          <div className={styles.highlights}>
            <div className={styles.hlBox}>
              <div className={styles.hlLabel}>Sunrise</div>
              <div className={styles.hlVal}>
                {isTodaySelected && current?.sys?.sunrise != null
                  ? formatCityTimeFromUnix(current.sys.sunrise, tz)
                  : '—'}
              </div>
            </div>
            <div className={styles.hlBox}>
              <div className={styles.hlLabel}>Sunset</div>
              <div className={styles.hlVal}>
                {isTodaySelected && current?.sys?.sunset != null
                  ? formatCityTimeFromUnix(current.sys.sunset, tz)
                  : '—'}
              </div>
            </div>
            <div className={styles.hlBox}>
              <div className={styles.hlLabel}>UV index</div>
              <div className={styles.hlVal}>
                {isTodaySelected && uvIndex != null
                  ? uvIndex.toFixed(1)
                  : '—'}
              </div>
            </div>
            <div className={styles.hlBox}>
              <div className={styles.hlLabel}>Humidity</div>
              <div className={styles.hlVal}>
                {isTodaySelected && current?.main?.humidity != null
                  ? `${current.main.humidity}%`
                  : `${Math.round(selectedRow.summary.humAvg)}%`}
              </div>
            </div>
          </div>
        </section>
      )}

      {chartData.length > 0 && (
        <section className={`${styles.chartSection} ${styles.fade}`} style={{ animationDelay: '240ms' }}>
          <h2 className={styles.chartTitle}>Temperature trend this week</h2>
          <div className={styles.chartArea}>
            <div className={styles.chartGrid} />
            <div className={styles.chartBars}>
              {chartData.map((c) => {
                const h = 18 + (c.max / maxChartTemp) * 82;
                return (
                  <div key={c.key} className={styles.chartCol}>
                    <span className={styles.chartVal}>
                      {formatTemp(c.max, unit)}
                      {tempSuffix(unit)}
                    </span>
                    <div className={styles.chartTrack}>
                      <div
                        className={`${styles.chartBar} ${c.isToday ? styles.chartBarToday : ''}`}
                        style={{ height: `${h}%` }}
                      />
                    </div>
                    <span className={styles.chartDay}>{c.label}</span>
                  </div>
                );
              })}
            </div>
            <div className={styles.chartBaseline} />
          </div>
        </section>
      )}
    </div>
  );
}
