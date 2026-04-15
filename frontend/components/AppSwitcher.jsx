"use client";
import React from 'react';
import { createPortal } from 'react-dom';
import { Home, MoreHorizontal, LayoutGrid } from 'lucide-react';
import { useRouter } from 'next/navigation';
import styles from '../styles/AppSwitcher.module.css';
import { API_URL } from '../lib/config';

export default function AppSwitcher({ onClose }) {
  const router = useRouter();

  const menu = (
    <>
      <div className={styles.overlay} onClick={onClose} />
      <div className={styles.dropdown}>
        <button
          className={`${styles.menuItem} ${styles.menuItemActive}`}
          onClick={() => { router.push('/boards'); onClose(); }}
        >
          <span className={styles.icon} style={{ background: '#579dff', color: '#1d2125' }}>
            <Home size={18} />
          </span>
          Home
        </button>

        <button
          className={styles.menuItem}
          onClick={() => { router.push('/boards'); onClose(); }}
        >
          <span className={styles.icon} style={{ background: 'linear-gradient(135deg, #0065ff, #0052cc)', color: 'white' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="white">
              <rect x="1" y="1" width="10" height="22" rx="2" />
              <rect x="13" y="1" width="10" height="14" rx="2" />
            </svg>
          </span>
          Trello
        </button>

        <div className={styles.label}>Recommended for your team</div>

        <button className={styles.menuItem}>
          <span className={styles.icon} style={{ background: '#22a06b' }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="white"><path d="M13 3L4 14h5v7l9-11h-5V3z"/></svg>
          </span>
          <div className={styles.itemInfo}>
            <span className={styles.itemName}>Jira Service Management</span>
            <span className={styles.itemDesc}>Collaborative IT service management</span>
          </div>
          <span className={styles.dots}><MoreHorizontal size={16} /></span>
        </button>

        <button className={styles.menuItem}>
          <span className={styles.icon} style={{ background: '#6554c0' }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="white"><circle cx="12" cy="12" r="4" /><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4" stroke="white" strokeWidth="1.5"/></svg>
          </span>
          <div className={styles.itemInfo}>
            <span className={styles.itemName}>Jira Product Discovery</span>
            <span className={styles.itemDesc}>Prioritize, collaborate, and deliver i...</span>
          </div>
          <span className={styles.dots}><MoreHorizontal size={16} /></span>
        </button>

        <button className={styles.menuItem}>
          <span className={styles.icon} style={{ background: '#0065ff' }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="white"><rect x="4" y="4" width="16" height="16" rx="2"/></svg>
          </span>
          <div className={styles.itemInfo}>
            <span className={styles.itemName}>Confluence</span>
            <span className={styles.itemDesc}>Document collaboration</span>
          </div>
          <span className={styles.dots}><MoreHorizontal size={16} /></span>
        </button>

        <button className={styles.menuItem}>
          <span className={styles.icon} style={{ background: '#282e33', border: '1px solid #3d444d' }}>
            <LayoutGrid size={16} color="#8c9bab" />
          </span>
          More Atlassian apps
        </button>
      </div>
    </>
  );

  if (typeof document !== 'undefined') return createPortal(menu, document.body);
  return null;
}
