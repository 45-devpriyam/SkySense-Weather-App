import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  FiLayout,
  FiBarChart2,
  FiMapPin,
  FiCalendar,
  FiSettings,
  FiLogOut,
} from 'react-icons/fi';
import { HiOutlineLightningBolt } from 'react-icons/hi';
import { useApp } from '../context/AppContext';
import styles from './Sidebar.module.css';

const links = [
  { to: '/', end: true, label: 'Dashboard', icon: FiLayout },
  { to: '/analytics', label: 'Analytics', icon: FiBarChart2 },
  { to: '/location', label: 'Location', icon: FiMapPin },
  { to: '/calendar', label: 'Calendar', icon: FiCalendar },
  { to: '/settings', label: 'Settings', icon: FiSettings },
];

export default function Sidebar() {
  const { theme, toggleTheme } = useApp();

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to logout?')) {
      localStorage.clear();
      window.location.reload();
    }
  };

  return (
    <aside className={styles.sidebar} aria-label="Main navigation">
      <Link to="/" className={styles.brand}>
        <div className={styles.brandIcon} aria-hidden>
          <HiOutlineLightningBolt />
        </div>
        <span className={styles.brandText}>SkySense</span>
      </Link>
      <nav className={styles.nav}>
        {links.map(({ to, end, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `${styles.navItem} ${isActive ? styles.navLinkActive : ''}`
            }
          >
            <Icon className={styles.navIcon} aria-hidden />
            {label}
          </NavLink>
        ))}
        <button
          type="button"
          className={`${styles.navItem} ${styles.logoutBtn}`}
          onClick={handleLogout}
        >
          <FiLogOut className={styles.navIcon} aria-hidden />
          Logout
        </button>
      </nav>
      <div className={styles.themeRow}>
        <div className={styles.themeToggle}>
          <span className={styles.themeLabel}>
            {theme === 'dark' ? 'Dark' : 'Light'} mode
          </span>
          <button
            type="button"
            className={styles.switch}
            data-light={theme === 'light'}
            onClick={toggleTheme}
            aria-label="Toggle light and dark theme"
          >
            <span className={styles.knob} />
          </button>
        </div>
      </div>
    </aside>
  );
}
