"use client";
import React from 'react';
import { createPortal } from 'react-dom';
import { X, Kanban, Table, Calendar, BarChart3, GanttChart, MapPin } from 'lucide-react';
import styles from '../styles/ViewsMenu.module.css';

const VIEWS = [
  { icon: Kanban, label: 'Board' },
  { icon: Table, label: 'Table' },
  { icon: Calendar, label: 'Calendar' },
  { icon: BarChart3, label: 'Dashboard' },
  { icon: GanttChart, label: 'Timeline' },
  { icon: MapPin, label: 'Map' },
];

export default function ViewsMenu({ onClose, anchorRef }) {
  const [pos, setPos] = React.useState({ top: 0, left: 0 });

  React.useEffect(() => {
    if (anchorRef?.current) {
      const rect = anchorRef.current.getBoundingClientRect();
      setPos({
        top: rect.bottom + 4,
        left: rect.left,
      });
    }
  }, [anchorRef]);

  const menu = (
    <>
      <div className={styles.overlay} onClick={onClose} />
      <div className={styles.menu} style={{ position: 'fixed', top: pos.top, left: pos.left }}>
        {/* Header */}
        <div className={styles.header}>
          <span className={styles.title}>Views</span>
          <button className={styles.closeBtn} onClick={onClose}><X size={16} /></button>
        </div>

        {/* Premium note */}
        <div className={styles.premiumSection}>
          <span className={styles.premiumBadge}>PREMIUM</span>
          <div className={styles.premiumText}>See your work in a new way</div>
          <div className={styles.premiumDesc}>Views are only available to Premium Workspaces.</div>
        </div>

        {/* View options */}
        {VIEWS.map(v => (
          <button key={v.label} className={styles.viewItem}>
            <v.icon size={16} className={styles.viewIcon} />
            <span>{v.label}</span>
          </button>
        ))}
      </div>
    </>
  );

  if (typeof document !== 'undefined') return createPortal(menu, document.body);
  return null;
}
