import React, { useMemo, useId } from 'react';
import { WiHumidity } from 'react-icons/wi';
import { FiSun } from 'react-icons/fi';
import { maxPopToday } from '../utils/helpers';
import styles from './TodayHighlights.module.css';

function RainBars({ percent }) {
  const heights = useMemo(() => {
    const base = Math.max(8, Math.min(100, percent));
    return [0.35, 0.55, 0.75, 0.95, 0.85].map((f) => `${Math.round(base * f)}%`);
  }, [percent]);

  return (
    <div className={styles.rainBars}>
      {heights.map((h, i) => (
        <div
          key={i}
          className={styles.rainBar}
          style={{ height: h }}
        />
      ))}
    </div>
  );
}

function UvGauge({ value }) {
  const gradId = `uv-${useId().replace(/:/g, '')}`;
  const v =
    value == null || Number.isNaN(value) ? null : Math.min(11, Math.max(0, value));
  const arcLen = 126;
  const dash = v == null ? 0 : (v / 11) * arcLen;

  return (
    <div className={styles.uvWrap}>
      <div className={styles.uvCenter}>
        <FiSun className={styles.sunIcon} aria-hidden />
        <svg className={styles.uvSvg} viewBox="0 0 100 60" aria-hidden>
          <defs>
            <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#22c55e" />
              <stop offset="50%" stopColor="#eab308" />
              <stop offset="100%" stopColor="#ef4444" />
            </linearGradient>
          </defs>
          <path
            d="M 10 50 A 40 40 0 0 1 90 50"
            fill="none"
            stroke="rgba(148,163,184,0.35)"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <path
            d="M 10 50 A 40 40 0 0 1 90 50"
            fill="none"
            stroke={`url(#${gradId})`}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={`${dash} ${arcLen}`}
          />
        </svg>
        <span className={styles.uvValue}>
          {v != null ? v.toFixed(1) : '—'}
        </span>
      </div>
    </div>
  );
}

function WindBars({ speedMs }) {
  const s = speedMs == null ? 0 : speedMs;
  const h1 = Math.min(100, (s / 20) * 100);
  const h2 = Math.min(100, ((s * 0.85) / 20) * 100);
  const h3 = Math.min(100, ((s * 0.95) / 20) * 100);

  return (
    <div className={styles.windBars}>
      <div className={styles.windBar3d} style={{ height: `${Math.max(15, h1)}%` }} />
      <div className={styles.windBar3d} style={{ height: `${Math.max(20, h2)}%` }} />
      <div className={styles.windBar3d} style={{ height: `${Math.max(12, h3)}%` }} />
    </div>
  );
}

export default function TodayHighlights({
  current,
  forecast,
  uvIndex,
}) {
  if (!current) return null;

  const rainPct = maxPopToday(forecast?.list || []);
  const humidity = current.main?.humidity;
  const windMs = current.wind?.speed;

  return (
    <section className={styles.section} aria-label="Today highlights">
      <div className={styles.head}>
        <h2 className={styles.title}>Today Highlight</h2>
      </div>
      <div className={styles.grid}>
        <div className={styles.card}>
          <div className={styles.cardTitle}>Chance of Rain</div>
          <RainBars percent={rainPct} />
          <div className={styles.rainValue}>{rainPct}%</div>
          <div className={styles.rainSub}>next 24h</div>
        </div>

        <div className={styles.card}>
          <div className={styles.cardTitle}>UV Index</div>
          <UvGauge value={uvIndex} />
        </div>

        <div className={styles.card}>
          <div className={styles.cardTitle}>Wind Status</div>
          <WindBars speedMs={windMs} />
          <div className={styles.windValue}>
            {windMs != null ? windMs.toFixed(1) : '—'}
            <span className={styles.windUnit}> m/s</span>
          </div>
        </div>

        <div className={styles.card}>
          <div className={styles.cardTitle}>Humidity</div>
          <div className={styles.humidityRow}>
            <WiHumidity className={styles.humidityIcon} aria-hidden />
            <div className={styles.humidityText}>
              <div className={styles.humidityPct}>
                {humidity != null ? `${humidity}%` : '—'}
              </div>
              <div className={styles.humidityLabel}>Relative humidity</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
