"use client";
import React from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import styles from '../styles/MemberCard.module.css';

export default function MemberCard({ onClose, anchorRef }) {
  const [pos, setPos] = React.useState({ top: 0, left: 0 });

  React.useEffect(() => {
    if (anchorRef?.current) {
      const rect = anchorRef.current.getBoundingClientRect();
      setPos({
        top: rect.bottom + 8,
        left: Math.max(8, rect.left - 120),
      });
    }
  }, [anchorRef]);

  const card = (
    <>
      <div className={styles.overlay} onClick={onClose} />
      <div className={styles.card} style={{ position: 'fixed', top: pos.top, left: pos.left }}>
        {/* Blue banner */}
        <div className={styles.banner}>
          <button className={styles.closeBtn} onClick={onClose}><X size={16} /></button>
        </div>

        {/* Avatar overlapping banner */}
        <div className={styles.avatarWrapper}>
          <div className={styles.avatar}>AK</div>
        </div>

        {/* Info */}
        <div className={styles.info}>
          <div className={styles.name}>Anuj Kumar</div>
          <div className={styles.username}>@anujkumar4</div>
        </div>

        {/* Actions */}
        <div className={styles.actions}>
          <button className={styles.actionItem}>Edit profile info</button>
          <div className={styles.divider} />
          <button className={styles.actionItem}>View member's board activity</button>
        </div>
      </div>
    </>
  );

  if (typeof document !== 'undefined') return createPortal(card, document.body);
  return null;
}
