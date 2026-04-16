import React, { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { X, Check, MoreHorizontal } from 'lucide-react';
import styles from '../styles/CreateBoardPopover.module.css';
import { API_URL } from '../lib/config';

const IMAGES = [
  'linear-gradient(135deg, #44594c 0%, #768d7e 100%)', // Foresty
  'linear-gradient(135deg, #2b1136 0%, #90264e 100%)', // Neon
  'linear-gradient(135deg, #102a43 0%, #243b53 100%)', // Deep Ocean
  'linear-gradient(135deg, #323f4b 0%, #52606d 100%)', // Smoky Mountains
];

const COLORS = [
  '#0079bf', // Blue
  '#d29034', // Orange
  '#519839', // Green
  '#eb5a46', // Red
  '#a548bb', // Purple
];

export default function CreateBoardPopover({ onClose, style = {} }) {
  const router = useRouter();
  const [selectedBg, setSelectedBg] = useState(IMAGES[0]);
  const [title, setTitle] = useState('');
  const [loading, setLoading] = useState(false);
  const inputRef = useRef(null);

  const isInvalid = title.trim().length === 0;

  // Auto-focus the input when the popover opens
  useEffect(() => {
    const timer = setTimeout(() => {
      if (inputRef.current) {
        inputRef.current.focus();
      }
    }, 50);
    return () => clearTimeout(timer);
  }, []);

  const handleSelectBg = (bg) => {
    setSelectedBg(bg);
    // Re-focus the input after selecting a background
    setTimeout(() => {
      if (inputRef.current) {
        inputRef.current.focus();
      }
    }, 0);
  };

  const handleCreate = async () => {
    if (!title.trim() || loading) return;
    setLoading(true);

    try {
      const savedUser = typeof window !== 'undefined' ? localStorage.getItem('trello_user') : null;
      const user = savedUser ? JSON.parse(savedUser) : null;
      const res = await fetch(`${API_URL}/api/boards`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          bgColor: selectedBg,
          userId: user?.id,
        }),
      });
      if (!res.ok) {
        throw new Error('Failed to create board');
      }
      const data = await res.json();
      router.push(`/b/${data.id}`);
      onClose();
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  return (
    <div
      className={styles.popoverContainer}
      style={style}
      onClick={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.stopPropagation()}
    >
      <div className={styles.header}>
        <span className={styles.headerTitle}>Create board</span>
        <button className={styles.closeBtn} onClick={onClose}>
          <X size={16} />
        </button>
      </div>

      <div className={styles.scrollBody}>
        {/* Preview Widget */}
        <div className={styles.previewWrapper}>
          <div className={styles.boardPreview} style={{ background: selectedBg }}>
            <img
              src="https://trello.com/assets/14cda5dc635d1f13bc48.svg"
              alt=""
              className={styles.previewImage}
            />
            <div className={styles.previewListWrapper}>
              <div className={`${styles.previewList} ${styles.previewListFirst}`}>
                <div className={styles.previewLineHeader}></div>
                <div className={styles.previewLine}></div>
              </div>
              <div className={styles.previewList}>
                <div className={styles.previewLineHeader}></div>
                <div className={styles.previewLine}></div>
                <div className={styles.previewLine}></div>
              </div>
              <div className={`${styles.previewList} ${styles.previewListExt}`}>
                <div className={styles.previewLineHeader}></div>
                <div className={styles.previewLine}></div>
                <div className={styles.previewLine}></div>
              </div>
            </div>
          </div>
        </div>

        {/* Background Selection */}
        <span className={styles.sectionLabel}>Background</span>
        <div className={styles.bgGrid}>
          {IMAGES.map((bg, i) => (
            <button 
              type="button"
              key={i} 
              className={styles.bgOptionImage} 
              style={{ background: bg }}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => handleSelectBg(bg)}
            >
              {selectedBg === bg && <Check size={16} />}
            </button>
          ))}
        </div>
        <div className={styles.bgGrid}>
          {COLORS.map((bg, i) => (
            <button 
              type="button"
              key={i} 
              className={styles.bgOption} 
              style={{ backgroundColor: bg }}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => handleSelectBg(bg)}
            >
              {selectedBg === bg && <Check size={16} />}
            </button>
          ))}
          <button type="button" className={`${styles.bgOption} ${styles.bgOptionMore}`}>
            <MoreHorizontal size={16} />
          </button>
        </div>

        {/* Form Inputs */}
        <div className={styles.titleInputWrapper}>
          <label className={styles.sectionLabel}>
            Board title <span className={styles.labelRequired}>*</span>
          </label>
          <input
            ref={inputRef}
            type="text"
            className={styles.inputField}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
            autoFocus
          />

        </div>

        <label className={styles.sectionLabel} style={{marginTop: 16}}>Visibility</label>
        <select className={styles.selectField}>
          <option value="workspace">Workspace</option>
          <option value="private">Private</option>
          <option value="public">Public</option>
        </select>

        {/* Action Buttons */}
        <button 
          type="button"
          className={styles.submitBtn} 
          disabled={!title.trim() || loading}
          onClick={handleCreate}
        >
          {loading ? 'Creating...' : 'Create'}
        </button>

        <button type="button" className={styles.templateBtn} onClick={onClose}>
          Start with a template
        </button>

        <div className={styles.footerNote}>
          By using images from Unsplash, you agree to their <a href="#">license</a> and <a href="#">Terms of Service</a>
        </div>
      </div>
    </div>
  );
}
