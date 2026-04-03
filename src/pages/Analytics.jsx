import React, { useMemo } from 'react';
import { IoWaterOutline } from 'react-icons/io5';
import { useApp } from '../context/AppContext';
import { formatTemp, tempSuffix } from '../utils/helpers';
import Loader from '../components/Loader';
import styles from './Analytics.module.css';

function scaleToBarHeight(value, min, max) {
  if (max === min) return 55;
  const pct = ((value - min) / (max - min)) * 100;
  return Math.max(12, Math.min(100, 12 + pct * 0.88));
}

function rainBarColor(pct) {
  if (pct <= 33) return 'linear-gradient(90deg, #22c55e, #4ade80)';
  if (pct <= 66) return 'linear-gradient(90deg, #ca8a04, #eab308)';
  return 'linear-gradient(90deg, #dc2626, #f87171)';
}

function VerticalBarChart({
  slots,
  getValue,
  formatLabel,
  gradientClass,
  chartHeightPx = 200,
}) {
  const values = slots.map(getValue);
  const min = Math.min(...values);
  const max = Math.max(...values);

  return (
    <div
      className={styles.verticalChart}
      style={{ '--chart-h': `${chartHeightPx}px` }}
    >
      <div className={styles.gridBackdrop} aria-hidden />
      <div className={styles.barsRow}>
        {slots.map((s) => {
          const raw = getValue(s);
          const h = scaleToBarHeight(raw, min, max);
          const label = formatLabel(raw);
          return (
            <div key={s.dt} className={styles.barColumn}>
              <span className={styles.valueOnBar}>{label}</span>
              <div className={styles.barTrack}>
                <div className={styles.barSizer}>
                  <div
                    className={styles.barWrap}
                    style={{ height: `${h}%` }}
                  >
                    <div className={styles.hoverPopup} aria-hidden>
                      <span className={styles.hoverPopupMain}>{label}</span>
                      <span className={styles.hoverPopupSub}>{s.timeShort}</span>
                    </div>
                    <div
                      className={`${styles.verticalBar} ${gradientClass}`}
                      title={`${label} · ${s.timeShort}`}
                    />
                  </div>
                </div>
              </div>
              <span className={styles.timeBelow}>{s.timeShort}</span>
            </div>
          );
        })}
      </div>
      <div className={styles.baseline} aria-hidden />
    </div>
  );
}

export default function Analytics() {
  const { forecast, unit, loading, current, city } = useApp();

  const slots = useMemo(() => {
    const list = forecast?.list?.slice(0, 8) || [];
    return list.map((item) => ({
      dt: item.dt,
      temp: item.main?.temp ?? 0,
      tempMin: item.main?.temp_min ?? item.main?.temp ?? 0,
      tempMax: item.main?.temp_max ?? item.main?.temp ?? 0,
      humidity: item.main?.humidity ?? 0,
      wind: item.wind?.speed ?? 0,
      pop: item.pop != null ? Math.round(item.pop * 100) : 0,
      timeShort: new Date(item.dt * 1000).toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      }),
    }));
  }, [forecast]);

  const stats = useMemo(() => {
    if (!slots.length) return null;
    const temps = slots.map((s) => s.temp);
    const hums = slots.map((s) => s.humidity);
    const avgTemp = temps.reduce((a, b) => a + b, 0) / temps.length;
    const maxTemp = Math.max(...slots.flatMap((s) => [s.temp, s.tempMax]));
    const minTemp = Math.min(...slots.flatMap((s) => [s.temp, s.tempMin]));
    const avgHum = hums.reduce((a, b) => a + b, 0) / hums.length;
    const mid = Math.floor(slots.length / 2);
    const firstAvg =
      slots.slice(0, mid).reduce((a, s) => a + s.temp, 0) / mid || avgTemp;
    const rest = slots.length - mid;
    const secondAvg =
      rest > 0
        ? slots.slice(mid).reduce((a, s) => a + s.temp, 0) / rest
        : avgTemp;
    const trendUp = secondAvg >= firstAvg;
    return {
      avgTemp,
      maxTemp,
      minTemp,
      avgHum,
      trendUp,
    };
  }, [slots]);

  if (loading && !current) {
    return (
      <div className={styles.shell}>
        <Loader />
      </div>
    );
  }

  if (!slots.length || !stats) {
    return (
      <div className={styles.shell}>
        <header className={styles.pageHeader}>
          <div className={styles.titleRow}>
            <h1 className={styles.title}>Weather Analytics</h1>
            <span className={styles.liveBadge}>● Live</span>
          </div>
          <p className={styles.sub}>Search a city on the dashboard to load charts.</p>
        </header>
        <div className={styles.empty}>No forecast data yet.</div>
      </div>
    );
  }

  return (
    <div className={styles.shell}>
      <header className={styles.pageHeader}>
        <div className={styles.titleRow}>
          <h1 className={styles.title}>Weather Analytics</h1>
          <span className={styles.liveBadge}>● Live</span>
        </div>
        <p className={styles.subtitle}>
          Forecast trends for <strong className={styles.cityName}>{city}</strong>
        </p>
        <p className={styles.metaLine}>Next 24 hours • Updated just now</p>
      </header>

      <section className={styles.statsGrid} aria-label="Summary statistics">
        <div className={styles.statCard}>
          <div className={styles.statLabel}>Avg Temperature</div>
          <div className={styles.statValueRow}>
            <span className={styles.statNumber}>
              {formatTemp(stats.avgTemp, unit)}
              {tempSuffix(unit)}
            </span>
            <span
              className={styles.trendArrow}
              title={stats.trendUp ? 'Trending up vs earlier slots' : 'Trending down vs earlier slots'}
            >
              {stats.trendUp ? '↑' : '↓'}
            </span>
          </div>
          <div className={styles.statHint}>
            vs. earlier forecast {stats.trendUp ? 'higher' : 'lower'}
          </div>
        </div>

        <div className={`${styles.statCard} ${styles.statCardMax}`}>
          <div className={styles.statLabel}>Max Temperature</div>
          <div className={styles.statValueRow}>
            <span className={`${styles.statNumber} ${styles.statAccentRed}`}>
              {formatTemp(stats.maxTemp, unit)}
              {tempSuffix(unit)}
            </span>
          </div>
          <div className={styles.statHint}>Peak in this window</div>
        </div>

        <div className={`${styles.statCard} ${styles.statCardMin}`}>
          <div className={styles.statLabel}>Min Temperature</div>
          <div className={styles.statValueRow}>
            <span className={`${styles.statNumber} ${styles.statAccentBlue}`}>
              {formatTemp(stats.minTemp, unit)}
              {tempSuffix(unit)}
            </span>
          </div>
          <div className={styles.statHint}>Lowest in this window</div>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statLabel}>
            <IoWaterOutline className={styles.dropletIcon} aria-hidden />
            Avg Humidity
          </div>
          <div className={styles.statValueRow}>
            <span className={styles.statNumber}>{Math.round(stats.avgHum)}%</span>
          </div>
          <div className={styles.statHint}>Mean across slots</div>
        </div>
      </section>

      <section className={styles.chartCard} aria-labelledby="temp-trend-title">
        <h2 id="temp-trend-title" className={styles.chartCardTitle}>
          Temperature Trend
        </h2>
        <VerticalBarChart
          slots={slots}
          getValue={(s) => s.temp}
          formatLabel={(v) => `${formatTemp(v, unit)}${tempSuffix(unit)}`}
          gradientClass={styles.gradTemp}
        />
      </section>

      <section className={styles.chartCard} aria-labelledby="hum-chart-title">
        <h2 id="hum-chart-title" className={styles.chartCardTitle}>
          Humidity
        </h2>
        <VerticalBarChart
          slots={slots}
          getValue={(s) => s.humidity}
          formatLabel={(v) => `${Math.round(v)}%`}
          gradientClass={styles.gradHumidity}
        />
      </section>

      <section className={styles.chartCard} aria-labelledby="wind-chart-title">
        <h2 id="wind-chart-title" className={styles.chartCardTitle}>
          Wind Speed
        </h2>
        <VerticalBarChart
          slots={slots}
          getValue={(s) => s.wind}
          formatLabel={(v) => `${v.toFixed(1)} m/s`}
          gradientClass={styles.gradWind}
        />
      </section>

      <section className={styles.chartCard} aria-labelledby="rain-chart-title">
        <h2 id="rain-chart-title" className={styles.chartCardTitle}>
          Rain probability
        </h2>
        <div className={styles.rainList}>
          {slots.map((s) => (
            <div key={`rain-${s.dt}`} className={styles.rainRow}>
              <span className={styles.rainTime}>{s.timeShort}</span>
              <div className={styles.rainTrack}>
                <div
                  className={styles.rainFill}
                  style={{
                    width: `${Math.max(4, s.pop)}%`,
                    background: rainBarColor(s.pop),
                  }}
                  title={`${s.pop}% chance of rain`}
                />
              </div>
              <span className={styles.rainPct}>{s.pop}%</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
