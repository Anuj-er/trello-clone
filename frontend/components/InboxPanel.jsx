"use client";
import React from 'react';
import { Mail, Filter, MoreHorizontal, Lock, Smartphone, Chrome, MessageSquare } from 'lucide-react';
import styles from '../styles/InboxPanel.module.css';

export default function InboxPanel() {
  return (
    <div className={styles.inbox}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <Mail size={16} className={styles.headerIcon} />
          <span className={styles.headerTitle}>Inbox</span>
        </div>
        <div className={styles.headerActions}>
          <button className={styles.headerBtn}><Filter size={14} /></button>
          <button className={styles.headerBtn}><MoreHorizontal size={14} /></button>
        </div>
      </div>

      {/* Add a card input */}
      <input
        className={styles.addCardInput}
        type="text"
        placeholder="Add a card"
        readOnly
      />

      {/* Consolidate your to-dos */}
      <div className={styles.consolidateSection}>
        <div className={styles.consolidateTitle}>Consolidate your to-dos</div>
        <div className={styles.consolidateDesc}>
          Email it, say it, forward it — however it comes, get it into Trello fast.
        </div>

        {/* App Icons */}
        <div className={styles.appIcons}>
          <div className={styles.appIconRow}>
            <div className={`${styles.appIcon} ${styles.appIconMail}`}>
              <Mail size={22} color="white" />
            </div>
            <div className={styles.appIcon} style={{ position: 'relative' }}>
              <div style={{
                width: 48,
                height: 48,
                borderRadius: '50%',
                background: 'conic-gradient(#ea4335 0deg, #ea4335 90deg, #fbbc04 90deg, #fbbc04 180deg, #34a853 180deg, #34a853 270deg, #4285f4 270deg, #4285f4 360deg)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <div style={{
                  width: 20,
                  height: 20,
                  background: '#1d2125',
                  borderRadius: '50%'
                }} />
              </div>
              <span className={styles.newBadge}>NEW</span>
            </div>
          </div>
          <div className={styles.appIconRow}>
            <div className={`${styles.appIcon} ${styles.appIconMobile}`}>
              <Smartphone size={20} color="#1d2125" />
            </div>
            <div className={styles.appIcon} style={{
              width: 48,
              height: 48,
              borderRadius: '50%',
              background: '#4bce97',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" stroke="#1d2125" strokeWidth="2" />
                <polyline points="14,2 14,8 20,8" stroke="#1d2125" strokeWidth="2" />
              </svg>
            </div>
          </div>
          <div className={styles.appIconRow}>
            <div className={styles.appIcon} style={{
              width: 48,
              height: 48,
              borderRadius: '50%',
              background: '#e774bb',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <MessageSquare size={20} color="#1d2125" />
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className={styles.footer}>
        <Lock size={14} className={styles.lockIcon} />
        <span>Inbox is only visible to you</span>
      </div>
    </div>
  );
}
