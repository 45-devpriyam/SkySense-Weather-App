import React from 'react';
import styles from './Loader.module.css';

export default function Loader({ message = 'Loading weather…' }) {
  return (
    <div className={styles.wrap} role="status" aria-live="polite">
      <div className={styles.spinner} aria-hidden />
      <span>{message}</span>
    </div>
  );
}
