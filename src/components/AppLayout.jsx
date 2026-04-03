import React from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import { useApp } from '../context/AppContext';
import {
  FiLayout,
  FiBarChart2,
  FiMapPin,
  FiCalendar,
  FiSettings,
} from 'react-icons/fi';
export default function AppLayout() {
  const { setCity, toast } = useApp();

  return (
    <div className="app">
      {toast && (
        <div
          className={`toast ${toast.variant === 'success' ? 'toastSuccess' : ''}`}
          role="alert"
        >
          {toast.message}
        </div>
      )}

      <Sidebar />

      <div className="mainShell">
        <Navbar onSearch={(q) => setCity(q)} />

        <div className="outletFill">
          <Outlet />
        </div>
      </div>

      <nav className="mobileNav" aria-label="Mobile navigation">
        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            `mobileNavBtn ${isActive ? 'mobileNavBtnActive' : ''}`
          }
        >
          <FiLayout className="mobileNavIcon" aria-hidden />
          Home
        </NavLink>
        <NavLink
          to="/analytics"
          className={({ isActive }) =>
            `mobileNavBtn ${isActive ? 'mobileNavBtnActive' : ''}`
          }
        >
          <FiBarChart2 className="mobileNavIcon" aria-hidden />
          Stats
        </NavLink>
        <NavLink
          to="/location"
          className={({ isActive }) =>
            `mobileNavBtn ${isActive ? 'mobileNavBtnActive' : ''}`
          }
        >
          <FiMapPin className="mobileNavIcon" aria-hidden />
          Map
        </NavLink>
        <NavLink
          to="/calendar"
          className={({ isActive }) =>
            `mobileNavBtn ${isActive ? 'mobileNavBtnActive' : ''}`
          }
        >
          <FiCalendar className="mobileNavIcon" aria-hidden />
          Plan
        </NavLink>
        <NavLink
          to="/settings"
          className={({ isActive }) =>
            `mobileNavBtn ${isActive ? 'mobileNavBtnActive' : ''}`
          }
        >
          <FiSettings className="mobileNavIcon" aria-hidden />
          More
        </NavLink>
      </nav>
    </div>
  );
}
