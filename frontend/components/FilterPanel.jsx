"use client";
import React from 'react';
import { createPortal } from 'react-dom';
import { X, User, Users, Calendar, Clock, AlertCircle, CheckCircle, CircleDot, Tag } from 'lucide-react';
import styles from '../styles/FilterPanel.module.css';

const LABEL_COLORS = [
  { color: '#579dff', name: 'Blue' },
  { color: '#4bce97', name: 'Green' },
  { color: '#e2b203', name: 'Yellow' },
  { color: '#faa53d', name: 'Orange' },
  { color: '#f87168', name: 'Red' },
  { color: '#9f8fef', name: 'Purple' },
];

export default function FilterPanel({ onClose, anchorRef, boardFilter, setBoardFilter }) {
  const [pos, setPos] = React.useState({ top: 0, right: 0 });

  React.useEffect(() => {
    if (anchorRef?.current) {
      const rect = anchorRef.current.getBoundingClientRect();
      setPos({
        top: rect.bottom + 4,
        right: window.innerWidth - rect.right,
      });
    }
  }, [anchorRef]);

  const update = (key, val) => {
    if (setBoardFilter) setBoardFilter(prev => ({ ...prev, [key]: val }));
  };

  const toggleLabelColor = (color) => {
    if (!setBoardFilter) return;
    setBoardFilter(prev => {
      const colors = prev.labelColors || [];
      return {
        ...prev,
        labelColors: colors.includes(color) ? colors.filter(c => c !== color) : [...colors, color]
      };
    });
  };

  const f = boardFilter || {};

  const panel = (
    <>
      <div className={styles.overlay} onClick={onClose} />
      <div className={styles.panel} style={{ position: 'fixed', top: pos.top, right: pos.right }}>
        {/* Header */}
        <div className={styles.header}>
          <span className={styles.title}>Filter</span>
          <button className={styles.closeBtn} onClick={onClose}><X size={16} /></button>
        </div>

        {/* Keyword */}
        <div className={styles.section}>
          <label className={styles.label}>Keyword</label>
          <input 
            className={styles.input} 
            type="text" 
            placeholder="Enter a keyword..." 
            value={f.keyword || ''}
            onChange={e => update('keyword', e.target.value)}
          />
          <span className={styles.hint}>Search cards, members, labels, and more.</span>
        </div>

        {/* Members */}
        <div className={styles.section}>
          <label className={styles.label}>Members</label>
          <div className={styles.checkItem}>
            <input type="checkbox" className={styles.checkbox} checked={!!f.noMembers} onChange={e => update('noMembers', e.target.checked)} />
            <User size={14} className={styles.checkIcon} />
            <span>No members</span>
          </div>
          <div className={styles.checkItem}>
            <input type="checkbox" className={styles.checkbox} checked={!!f.assignedToMe} onChange={e => update('assignedToMe', e.target.checked)} />
            <div className={styles.avatar}>AK</div>
            <span>Cards assigned to me</span>
          </div>
        </div>

        {/* Due date */}
        <div className={styles.section}>
          <label className={styles.label}>Due date</label>
          <div className={styles.checkItem}>
            <input type="checkbox" className={styles.checkbox} checked={!!f.noDates} onChange={e => update('noDates', e.target.checked)} />
            <Calendar size={14} className={styles.checkIconGray} />
            <span>No dates</span>
          </div>
          <div className={styles.checkItem}>
            <input type="checkbox" className={styles.checkbox} checked={!!f.overdue} onChange={e => update('overdue', e.target.checked)} />
            <AlertCircle size={14} className={styles.checkIconRed} />
            <span>Overdue</span>
          </div>
          <div className={styles.checkItem}>
            <input type="checkbox" className={styles.checkbox} checked={!!f.dueDay} onChange={e => update('dueDay', e.target.checked)} />
            <Clock size={14} className={styles.checkIconOrange} />
            <span>Due in the next day</span>
          </div>
          <div className={styles.checkItem}>
            <input type="checkbox" className={styles.checkbox} checked={!!f.dueWeek} onChange={e => update('dueWeek', e.target.checked)} />
            <Clock size={14} className={styles.checkIconYellow} />
            <span>Due in the next week</span>
          </div>
          <div className={styles.checkItem}>
            <input type="checkbox" className={styles.checkbox} checked={!!f.dueMonth} onChange={e => update('dueMonth', e.target.checked)} />
            <Clock size={14} className={styles.checkIconGray} />
            <span>Due in the next month</span>
          </div>
        </div>

        {/* Labels */}
        <div className={styles.section}>
          <label className={styles.label}>Labels</label>
          <div className={styles.checkItem}>
            <input type="checkbox" className={styles.checkbox} checked={!!f.noLabels} onChange={e => update('noLabels', e.target.checked)} />
            <Tag size={14} className={styles.checkIconGray} />
            <span>No labels</span>
          </div>
          {LABEL_COLORS.map(lbl => (
            <div
              key={lbl.color}
              className={`${styles.labelBar} ${(f.labelColors || []).includes(lbl.color) ? styles.labelBarActive : ''}`}
              style={{ background: lbl.color }}
              onClick={() => toggleLabelColor(lbl.color)}
            />
          ))}
        </div>
      </div>
    </>
  );

  if (typeof document !== 'undefined') return createPortal(panel, document.body);
  return null;
}
