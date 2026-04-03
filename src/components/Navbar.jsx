import React, { useEffect, useMemo, useRef, useState } from 'react';
import { FiChevronDown } from 'react-icons/fi';
import styles from './Navbar.module.css';
import { useApp } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';

export default function Navbar({ onSearch }) {
  const { username, theme, toggleTheme } = useApp();
  const navigate = useNavigate();
  const [value, setValue] = useState('');
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);

  const profile = useMemo(() => {
    try {
      const raw = localStorage.getItem('skysense_profile');
      if (!raw) return null;
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }, []);

  const email = profile?.email || '';

  useEffect(() => {
    if (!open) return undefined;
    const onDocMouseDown = (e) => {
      const el = menuRef.current;
      if (!el) return;
      if (!el.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onDocMouseDown);
    return () => document.removeEventListener('mousedown', onDocMouseDown);
  }, [open]);

  const handleLogout = () => {
    if (
      window.confirm('Are you sure you want to logout?')
    ) {
      localStorage.clear();
      window.location.reload();
    }
  };

  const submit = () => {
    const q = value.trim();
    if (q) onSearch(q);
  };

  const onKeyDown = (e) => {
    if (e.key === 'Enter') submit();
  };

  return (
    <header className={styles.bar}>
      <div className={styles.searchWrap}>
        <input
          type="search"
          className={styles.searchInput}
          placeholder="Search City...."
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={onKeyDown}
          aria-label="Search city"
        />
        <button type="button" className={styles.searchBtn} onClick={submit}>
          Search
        </button>
      </div>
      <div className={styles.userMenu} ref={menuRef}>
        <button
          type="button"
          className={styles.user}
          aria-haspopup="menu"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          <div className={styles.avatar} aria-hidden>
            {(username || 'User Name').trim().charAt(0).toUpperCase()}
          </div>
          <span className={styles.userName}>{username || 'User Name'}</span>
          <FiChevronDown className={styles.chevron} aria-hidden />
        </button>

        {open && (
          <div className={styles.dropdown} role="menu" aria-label="User menu">
            <div className={styles.dropdownHeader}>
              <div className={styles.ddAvatar} aria-hidden>
                {(username || 'User Name').trim().charAt(0).toUpperCase()}
              </div>
              <div className={styles.ddUserText}>
                <div className={styles.ddUsername}>{username || 'User Name'}</div>
                <div className={styles.ddEmail}>{email || '—'}</div>
              </div>
            </div>

            <div className={styles.ddDivider} />

            <button
              type="button"
              className={styles.dropdownItem}
              onClick={() => {
                setOpen(false);
                navigate('/settings');
              }}
              role="menuitem"
            >
              ⚙️ Settings
            </button>

            <button
              type="button"
              className={styles.dropdownItem}
              onClick={() => {
                setOpen(false);
                toggleTheme();
              }}
              role="menuitem"
            >
              🌙 Toggle Theme ({theme === 'dark' ? 'Dark' : 'Light'})
            </button>

            <div className={styles.ddDivider} />

            <button
              type="button"
              className={styles.dropdownItem}
              onClick={() => {
                setOpen(false);
                handleLogout();
              }}
              role="menuitem"
            >
              🚪 Logout
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
