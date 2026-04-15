"use client";
import React from 'react';
import { createPortal } from 'react-dom';
import { X, RefreshCw, ExternalLink, User, Activity, CreditCard, Settings, FlaskConical, Palette, Users, HelpCircle, Keyboard, LogOut, ChevronRight } from 'lucide-react';
import { useRouter } from 'next/navigation';
import styles from '../styles/ProfileMenu.module.css';

export default function ProfileMenu({ onClose, anchorRef }) {
  const router = useRouter();
  const [pos, setPos] = React.useState({ top: 0, right: 0 });
  const [user, setUser] = React.useState(null);

  React.useEffect(() => {
    try {
      const u = JSON.parse(localStorage.getItem('trello_user'));
      if (u) setUser(u);
    } catch(e) {}
  }, []);

  React.useEffect(() => {
    if (anchorRef?.current) {
      const rect = anchorRef.current.getBoundingClientRect();
      setPos({
        top: rect.bottom + 4,
        right: window.innerWidth - rect.right,
      });
    }
  }, [anchorRef]);

  const menu = (
    <>
      <div className={styles.overlay} onClick={onClose} />
      <div className={styles.menu} style={{ position: 'fixed', top: pos.top, right: pos.right }}>
        {/* Account section */}
        <div className={styles.sectionLabel}>ACCOUNT</div>
        <div className={styles.profileRow}>
          <div className={styles.avatar}>{user?.name?.split(' ').map(n => n[0]).join('') || 'U'}</div>
          <div className={styles.profileInfo}>
            <div className={styles.profileName}>{user?.name || 'User'}</div>
            <div className={styles.profileEmail}>{user?.email || ''}</div>
          </div>
        </div>

        <button className={styles.menuItem}>
          <RefreshCw size={14} className={styles.itemIcon} />
          Switch accounts
        </button>
        <button className={styles.menuItem}>
          Manage account
          <ExternalLink size={12} className={styles.extIcon} />
        </button>

        <div className={styles.divider} />

        {/* Trello section */}
        <div className={styles.sectionLabel}>TRELLO</div>
        <button className={styles.menuItem}>Profile and visibility</button>
        <button className={styles.menuItem}>Activity</button>
        <button className={styles.menuItem}>Cards</button>
        <button className={styles.menuItem}>Settings</button>
        <button className={styles.menuItem}>
          Labs
          <span className={styles.labsBadge}>
            <FlaskConical size={10} />
            Labs
          </span>
        </button>
        <button className={styles.menuItem}>
          Theme
          <ChevronRight size={14} className={styles.chevron} />
        </button>

        <div className={styles.divider} />

        <button className={styles.menuItem}>
          <Users size={14} className={styles.itemIcon} />
          Create Workspace
        </button>

        <div className={styles.divider} />

        <button className={styles.menuItem}>Help</button>
        <button className={styles.menuItem}>Shortcuts</button>

        <div className={styles.divider} />

        <button className={styles.menuItem} onClick={() => {
          localStorage.removeItem('trello_user');
          router.push('/');
        }}>Log out</button>
      </div>
    </>
  );

  if (typeof document !== 'undefined') return createPortal(menu, document.body);
  return null;
}
