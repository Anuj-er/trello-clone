"use client";
import React from 'react';
import styles from '../styles/Sidebar.module.css';
import { Kanban, LayoutTemplate, Home, ChevronDown } from 'lucide-react';
import Link from 'next/link';

export default function Sidebar() {
  return (
    <nav className={styles.sidebar}>
      <Link href="/boards" className={`${styles.navItem} ${styles.active}`}>
        <Kanban size={16} className={styles.navIcon} />
        <span>Boards</span>
      </Link>
      <Link href="/boards" className={styles.navItem}>
        <LayoutTemplate size={16} className={styles.navIcon} />
        <span>Templates</span>
      </Link>
      <Link href="/boards" className={styles.navItem}>
        <Home size={16} className={styles.navIcon} />
        <span>Home</span>
      </Link>

      <div className={styles.divider} />

      <div className={styles.sectionLabel}>Workspaces</div>

      <div className={styles.workspaceItem}>
        <div className={styles.workspaceLogo}>T</div>
        <span className={styles.workspaceName}>Trello Workspace</span>
        <ChevronDown size={16} className={styles.chevron} />
      </div>
    </nav>
  );
}
