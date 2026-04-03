import React from 'react';
import { FiMapPin } from 'react-icons/fi';
import {
  formatTemp,
  tempSuffix,
  formatDayName,
  formatDateShort,
  ICON_URL,
} from '../utils/helpers';
import styles from './MainWeatherCard.module.css';

export default function MainWeatherCard({
  current,
  unit,
  onUnitChange,
}) {
  if (!current) return null;

  const { name, main, weather, dt, sys, timezone } = current;
  const w = weather?.[0];
  const icon = w?.icon || '02d';
  const tz = timezone ?? 0;

  return (
    <div className={styles.wrap}>
      <div className={styles.topRow}>
        <div className={styles.locationPill}>
          <FiMapPin className={styles.pin} aria-hidden />
          {name}
          {sys?.country ? `, ${sys.country}` : ''}
        </div>
        <div className={styles.unitToggle} role="group" aria-label="Temperature unit">
          <button
            type="button"
            className={`${styles.unitBtn} ${unit === 'C' ? styles.unitBtnActive : ''}`}
            onClick={() => onUnitChange('C')}
          >
            °C
          </button>
          <button
            type="button"
            className={`${styles.unitBtn} ${unit === 'F' ? styles.unitBtnActive : ''}`}
            onClick={() => onUnitChange('F')}
          >
            °F
          </button>
        </div>
      </div>

      <div className={styles.card}>
        <div className={styles.inner}>
          <div className={styles.dayRow}>{formatDayName(dt, tz)}</div>
          <div className={styles.dateRow}>{formatDateShort(dt, tz)}</div>

          <div className={styles.hero}>
            <div className={styles.tempBlock}>
              <div className={styles.bigTemp}>
                {formatTemp(main?.temp, unit)}
                {tempSuffix(unit)}
              </div>
              <div className={styles.hl}>
                <span>H:</span>
                {formatTemp(main?.temp_max, unit)}
                {tempSuffix(unit)}
                <span style={{ marginLeft: '0.75rem' }}>L:</span>
                {formatTemp(main?.temp_min, unit)}
                {tempSuffix(unit)}
              </div>
            </div>
            <div className={styles.artWrap}>
              <img
                className={styles.art}
                src={ICON_URL(icon)}
                alt={w?.description || 'Weather'}
              />
            </div>
          </div>

          <div className={styles.condition}>{w?.main || '—'}</div>
          <div className={styles.feels}>
            Feels like {formatTemp(main?.feels_like, unit)}
            {tempSuffix(unit)}
          </div>
        </div>
        <div className={styles.cornerIcon}>
          <img src={ICON_URL(icon)} alt="" />
        </div>
      </div>
    </div>
  );
}
