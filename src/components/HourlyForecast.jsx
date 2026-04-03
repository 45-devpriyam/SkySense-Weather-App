import React from 'react';
import {
  formatTemp,
  tempSuffix,
  ICON_URL,
  nextHourlySlots,
} from '../utils/helpers';
import styles from './HourlyForecast.module.css';

function localDateKeyFromDt(dtSecs, timezoneSec) {
  const d = new Date((dtSecs + timezoneSec) * 1000);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function dateKeyToShiftedDate(dateKey, timezoneSec) {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d) + timezoneSec * 1000);
}

export default function HourlyForecast({ forecast, unit, timezoneSec = 0 }) {
  if (!forecast?.list?.length) return null;

  const slots = nextHourlySlots(forecast.list, 7);

  const todayKey = localDateKeyFromDt(Date.now() / 1000, timezoneSec);
  const tomorrowKey = localDateKeyFromDt(
    (Date.now() / 1000) + 86400,
    timezoneSec
  );

  // Group 3-hour forecast by day using dt_txt date portion.
  const grouped = new Map();
  for (const item of forecast.list) {
    const k = item.dt_txt ? item.dt_txt.slice(0, 10) : localDateKeyFromDt(item.dt, timezoneSec);
    if (!grouped.has(k)) grouped.set(k, []);
    grouped.get(k).push(item);
  }

  const days = Array.from(grouped.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .slice(0, 5)
    .map(([key, items]) => {
      const tempMax = Math.max(
        ...items.map((i) => i.main?.temp_max ?? i.main?.temp ?? -999)
      );
      const tempMin = Math.min(
        ...items.map((i) => i.main?.temp_min ?? i.main?.temp ?? 999)
      );
      const popMax = Math.max(...items.map((i) => i.pop ?? 0));

      const maxItem =
        items.find((i) => (i.main?.temp_max ?? i.main?.temp) === tempMax) || items[0];

      const icon = maxItem?.weather?.[0]?.icon || '02d';
      const condition =
        maxItem?.weather?.[0]?.main ||
        maxItem?.weather?.[0]?.description ||
        '—';

      const shifted = dateKeyToShiftedDate(key, timezoneSec);
      let dayLabel = shifted.toLocaleDateString('en-US', { weekday: 'short' });
      if (key === todayKey) dayLabel = 'Today';
      if (key === tomorrowKey) dayLabel = 'Tomorrow';

      const dateLabel = shifted.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      });

      return {
        key,
        dayLabel,
        dateLabel,
        icon,
        condition,
        tempMax,
        tempMin,
        rainPct: Math.round(popMax * 100),
        isToday: key === todayKey,
      };
    });

  return (
    <section className={styles.section} aria-label="Hourly and 5-day forecast">
      <h2 className={styles.title}>Today / Week</h2>
      <div className={styles.scroll}>
        {slots.map((item) => {
          const icon = item.weather?.[0]?.icon || '02d';
          const t = new Date((item.dt + timezoneSec) * 1000);
          const label = t.toLocaleTimeString('en-US', {
            hour: 'numeric',
            hour12: true,
          });
          return (
            <div key={item.dt} className={styles.hourCard}>
              <div className={styles.time}>{label}</div>
              <img className={styles.hourIcon} src={ICON_URL(icon)} alt="" />
              <div className={styles.hourTemp}>
                {formatTemp(item.main?.temp, unit)}
                {tempSuffix(unit)}
              </div>
            </div>
          );
        })}
      </div>

      <div className={styles.forecastSection}>
        <h3 className={styles.forecastTitle}>5-Day Forecast</h3>
        <div className={styles.forecastScroll}>
          {days.map((d) => (
            <div
              key={d.key}
              className={`${styles.forecastCard} ${d.isToday ? styles.forecastCardToday : ''}`}
            >
              <div className={styles.forecastDay}>{d.dayLabel}</div>
              <div className={styles.forecastDate}>{d.dateLabel}</div>
              <img className={styles.forecastIcon} src={ICON_URL(d.icon)} alt="" />
              <div className={styles.forecastMax}>
                {formatTemp(d.tempMax, unit)}
                {tempSuffix(unit)}
              </div>
              <div className={styles.forecastMin}>
                {formatTemp(d.tempMin, unit)}
                {tempSuffix(unit)}
              </div>
              <div className={styles.forecastCond}>{d.condition}</div>
              <div className={styles.forecastRain}>Rain: {d.rainPct}%</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
