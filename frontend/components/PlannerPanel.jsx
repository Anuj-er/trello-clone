"use client";
import React from 'react';
import { Lock, Link2, Info, AlignLeft, Clock } from 'lucide-react';
import styles from '../styles/PlannerPanel.module.css';

export default function PlannerPanel() {
  const today = new Date();
  const dayName = today.toLocaleDateString('en-US', { weekday: 'short' });
  const dayNumber = today.getDate();

  return (
    <div className={styles.planner}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.title}>Planner</div>
        <div className={styles.desc}>
          Connect your calendars to get a side-by-side view of your Planner and your to-do's.
        </div>
        <div className={styles.premiumNote}>
          <span className={styles.premiumLabel}>Premium:</span> Schedule your to-dos on your Planner and connect multiple calendar accounts.
        </div>
        <div className={styles.privacyNote}>
          <Lock size={12} />
          Only you can see your Planner.
        </div>
        <button className={styles.connectBtn}>
          <Link2 size={14} />
          Connect an account
        </button>
      </div>

      {/* Calendar */}
      <div className={styles.calendar}>
        <div className={styles.dayHeader}>
          <span className={styles.dayLabel}>{dayName}</span>
          <span className={styles.dayNumber}>{dayNumber}</span>
        </div>

        <div className={styles.timeGrid}>
          {/* 9am */}
          <div className={styles.timeRow}>
            <div className={styles.timeLabel}>9am</div>
            <div className={styles.timeSlot}>
              <div className={`${styles.event} ${styles.eventGreen}`}>
                <span>━━ ━━━ ━━ 9am</span>
              </div>
            </div>
          </div>

          {/* 9:30am */}
          <div className={styles.timeRow}>
            <div className={styles.timeLabel}></div>
            <div className={styles.timeSlot}>
              <div className={`${styles.event} ${styles.eventGreen}`}>
                <span>━━ ━━━ ━━━ 9:30am</span>
              </div>
            </div>
          </div>

          {/* 10am */}
          <div className={styles.timeRow}>
            <div className={styles.timeLabel}>10am</div>
            <div className={styles.timeSlot}></div>
          </div>

          {/* 11am - Purple meeting block */}
          <div className={styles.timeRow}>
            <div className={styles.timeLabel}>11am</div>
            <div className={styles.timeSlot}>
              <div className={`${styles.event} ${styles.eventPurple}`}>
                <span>+</span>
                <span>━━ ━━━</span>
                <div className={styles.eventIcons}>
                  <div className={styles.eventIcon}><Info size={10} /></div>
                  <div className={styles.eventIcon}><AlignLeft size={10} /></div>
                  <div className={styles.eventIcon}><Clock size={10} /></div>
                </div>
              </div>
            </div>
          </div>

          {/* 12pm */}
          <div className={styles.timeRow}>
            <div className={styles.timeLabel}>12pm</div>
            <div className={styles.timeSlot}></div>
          </div>

          {/* 11:30 - 12:30pm */}
          <div className={styles.timeRow}>
            <div className={styles.timeLabel}></div>
            <div className={styles.timeSlot}>
              <div className={`${styles.event} ${styles.eventGreen}`}>
                <span>━━ ━━━ ━━━ 11:30 - 12:30pm</span>
              </div>
            </div>
          </div>

          {/* 1pm */}
          <div className={styles.timeRow}>
            <div className={styles.timeLabel}>1pm</div>
            <div className={styles.timeSlot}></div>
          </div>

          {/* 2pm */}
          <div className={styles.timeRow}>
            <div className={styles.timeLabel}>2pm</div>
            <div className={styles.timeSlot}>
              <div className={`${styles.event} ${styles.eventRed}`}>
                <span>━━━ ━━━ ━━━ 11am</span>
              </div>
            </div>
          </div>

          {/* 3pm */}
          <div className={styles.timeRow}>
            <div className={styles.timeLabel}>3pm</div>
            <div className={styles.timeSlot}></div>
          </div>

          {/* 4pm */}
          <div className={styles.timeRow}>
            <div className={styles.timeLabel}>4pm</div>
            <div className={styles.timeSlot}></div>
          </div>
        </div>
      </div>
    </div>
  );
}
