import React from 'react';
import { formatTemp, tempSuffix, ICON_URL } from '../utils/helpers';
import styles from './OtherCities.module.css';

const LABELS = [
  { label: 'USA (New York)', key: 'New York,US' },
  { label: 'Dubai — UAE', key: 'Dubai,AE' },
  { label: 'China (Beijing)', key: 'Beijing,CN' },
  { label: 'Canada (Toronto)', key: 'Toronto,CA' },
];

export default function OtherCities({ cities, unit, loading }) {
  return (
    <section className={styles.section} aria-label="Other cities">
      <div className={styles.head}>
        <h2 className={styles.title}>Other Cities</h2>
        <button type="button" className={styles.showAll}>
          Show All
        </button>
      </div>
      <div className={styles.list}>
        {LABELS.map(({ label, key }) => {
          const c = cities?.find((x) => x.key === key);
          const icon = c?.icon || '02d';
          return (
            <div key={key} className={styles.cityCard}>
              <div className={styles.cityLeft}>
                <img
                  className={styles.cityIcon}
                  src={ICON_URL(icon)}
                  alt=""
                />
                <div>
                  <div className={styles.cityName}>{label}</div>
                  <div className={styles.citySub}>
                    {loading && !c ? 'Loading…' : c?.condition || '—'}
                  </div>
                </div>
              </div>
              <div className={styles.cityRight}>
                <div className={styles.cityTemp}>
                  {c?.temp != null
                    ? `${formatTemp(c.temp, unit)}${tempSuffix(unit)}`
                    : '—'}
                </div>
                <div className={styles.cityHl}>
                  H:
                  {c?.tempMax != null
                    ? `${formatTemp(c.tempMax, unit)}${tempSuffix(unit)}`
                    : '—'}{' '}
                  · L:
                  {c?.tempMin != null
                    ? `${formatTemp(c.tempMin, unit)}${tempSuffix(unit)}`
                    : '—'}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
