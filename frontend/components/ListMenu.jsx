"use client";
import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, ChevronUp, ChevronDown, Check, Trash2 } from 'lucide-react';
import styles from '../styles/ListMenu.module.css';

const LIST_COLORS = [
  { id: 'green', color: '#4bce97' },
  { id: 'yellow', color: '#e2b203' },
  { id: 'orange', color: '#faa53d' },
  { id: 'red', color: '#f87168' },
  { id: 'purple', color: '#9f8fef' },
  { id: 'blue', color: '#579dff' },
  { id: 'teal', color: '#6cc3e0' },
  { id: 'lime', color: '#4bce97' },
  { id: 'pink', color: '#e774bb' },
  { id: 'gray', color: '#8c9bab' },
];

export default function ListMenu({ onClose, currentColor, anchorRef, onDelete, onArchiveAllCards, hasCards = true }) {
  const [showColors, setShowColors] = useState(true);
  const [showAutomation, setShowAutomation] = useState(true);
  const [selectedColor, setSelectedColor] = useState(currentColor || null);
  const [pos, setPos] = useState({ top: 0, left: 0 });
  const menuRef = useRef(null);

  useEffect(() => {
    if (anchorRef?.current) {
      const rect = anchorRef.current.getBoundingClientRect();
      // Position menu starting right below the icon, left-aligned to the icon
      const left = rect.left;
      // Make sure it doesn't go off-screen to the right
      const adjustedLeft = Math.min(left, window.innerWidth - 320);
      setPos({
        top: rect.bottom + 4,
        left: adjustedLeft,
      });
    }
  }, [anchorRef]);

  const handleDelete = () => {
    if (onDelete) {
      onDelete();
    }
    onClose();
  };

  const handleArchiveAllCards = () => {
    if (onArchiveAllCards) {
      onArchiveAllCards();
    }
    onClose();
  };

  const menu = (
    <>
      <div className={styles.overlay} onClick={onClose} />
      <div
        className={styles.menu}
        ref={menuRef}
        style={{ position: 'fixed', top: pos.top, left: pos.left }}
      >
        {/* Header */}
        <div className={styles.menuHeader}>
          <span className={styles.menuTitle}>List actions</span>
          <button className={styles.menuCloseBtn} onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        {/* Actions */}
        <button className={styles.menuItem}>Add card</button>
        <button className={styles.menuItem}>Copy list</button>
        <button className={styles.menuItem}>Move list</button>
        <button className={styles.menuItem}>Move all cards in this list</button>
        <button className={styles.menuItem}>Sort by...</button>
        <button className={styles.menuItem}>Watch</button>

        <div className={styles.menuDivider} />

        {/* Change List Color */}
        <div
          className={styles.sectionHeader}
          onClick={() => setShowColors(!showColors)}
        >
          <div style={{ display: 'flex', alignItems: 'center' }}>
            Change list color
            <span className={styles.premiumBadge}>PREMIUM</span>
          </div>
          {showColors ? (
            <ChevronUp size={16} className={styles.chevron} />
          ) : (
            <ChevronDown size={16} className={styles.chevron} />
          )}
        </div>

        {showColors && (
          <>
            <div className={styles.colorGrid}>
              {LIST_COLORS.map(c => (
                <div
                  key={c.id}
                  className={`${styles.colorSwatch} ${selectedColor === c.id ? styles.selected : ''}`}
                  style={{ backgroundColor: c.color }}
                  onClick={() => setSelectedColor(c.id)}
                >
                  {selectedColor === c.id && <Check size={16} color="white" />}
                </div>
              ))}
            </div>
            <button className={styles.removeColorBtn}>
              <X size={14} />
              Remove color
            </button>
          </>
        )}

        <div className={styles.menuDivider} />

        {/* Automation */}
        <div
          className={styles.sectionHeader}
          onClick={() => setShowAutomation(!showAutomation)}
        >
          Automation
          {showAutomation ? (
            <ChevronUp size={16} className={styles.chevron} />
          ) : (
            <ChevronDown size={16} className={styles.chevron} />
          )}
        </div>

        {showAutomation && (
          <>
            <button className={styles.automationItem}>When a card is added to the list...</button>
            <button className={styles.automationItem}>Every day, sort list by...</button>
            <button className={styles.automationItem}>Every Monday, sort list by...</button>
            <button className={styles.automationItem}>Create a rule</button>
          </>
        )}

        <div className={styles.menuDivider} />

        <button className={`${styles.menuItem} ${styles.destructiveItem}`} onClick={handleDelete}>
          <Trash2 size={14} />
          Delete this list
        </button>
        <button className={styles.menuItem} onClick={handleArchiveAllCards} disabled={!hasCards}>
          Archive all cards in this list
        </button>
      </div>
    </>
  );

  // Use portal to render on top of everything
  if (typeof document !== 'undefined') {
    return createPortal(menu, document.body);
  }
  return null;
}
