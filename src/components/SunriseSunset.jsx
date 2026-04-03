import React from 'react';
import {
  dayLengthLabel,
} from '../utils/helpers';
import styles from './SunriseSunset.module.css';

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

export default function SunriseSunset({ current }) {
  if (!current?.sys) return null;

  const { sunrise, sunset } = current.sys;
  const tz = current.timezone ?? 0;

  if (sunrise == null || sunset == null) return null;

  const rise = formatCityTimeFromUnix(sunrise, tz);
  const set = formatCityTimeFromUnix(sunset, tz);

  return (
    <div className={styles.wrap} aria-label="Sunrise and sunset">
      <div className={styles.title}>Sun &amp; daylight</div>
      <div className={styles.row}>
        <div className={styles.block}>
          <div className={styles.blockLabel}>Sunrise</div>
          <div className={styles.blockValue}>{rise}</div>
        </div>
        <div className={styles.block}>
          <div className={styles.blockLabel}>Sunset</div>
          <div className={styles.blockValue}>{set}</div>
        </div>
      </div>
      <div className={styles.length}>
        Length of day: {dayLengthLabel(sunrise, sunset)}
      </div>
    </div>
  );
}
