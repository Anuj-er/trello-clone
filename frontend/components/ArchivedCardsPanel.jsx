"use client";
import React from 'react';
import { createPortal } from 'react-dom';
import { Archive, RotateCcw, X } from 'lucide-react';
import styles from '../styles/ArchivedCardsPanel.module.css';
import { API_URL } from '../lib/config';

async function requestJson(url, options = {}) {
  const res = await fetch(url, options);
  const data = await res.json().catch(() => null);

  if (!res.ok) {
    throw new Error(data?.error || 'Request failed');
  }

  return data;
}

function formatDate(value) {
  if (!value) return null;
  return new Date(value).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export default function ArchivedCardsPanel({ boardId, onClose, anchorRef, onCardsRestored }) {
  const [pos, setPos] = React.useState({ top: 0, right: 0 });
  const [archivedCards, setArchivedCards] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [pendingKey, setPendingKey] = React.useState('');
  const [error, setError] = React.useState('');

  const loadArchivedCards = React.useCallback(async () => {
    if (!boardId) return;

    setLoading(true);
    setError('');

    try {
      const data = await requestJson(`${API_URL}/api/boards/${boardId}/archived-cards`);
      setArchivedCards(data);
    } catch (err) {
      console.error(err);
      setError('Could not load archived cards.');
    } finally {
      setLoading(false);
    }
  }, [boardId]);

  React.useEffect(() => {
    if (anchorRef?.current) {
      const rect = anchorRef.current.getBoundingClientRect();
      setPos({
        top: rect.bottom + 6,
        right: window.innerWidth - rect.right,
      });
    }
  }, [anchorRef]);

  React.useEffect(() => {
    loadArchivedCards();
  }, [loadArchivedCards]);

  const groupedCards = archivedCards.reduce((acc, card) => {
    const key = card.list?.id || 'unknown';
    if (!acc[key]) {
      acc[key] = {
        listId: card.list?.id || '',
        listTitle: card.list?.title || 'Unknown list',
        cards: [],
      };
    }
    acc[key].cards.push(card);
    return acc;
  }, {});

  const handleUnarchiveCard = async (cardId) => {
    try {
      setPendingKey(`card:${cardId}`);
      await requestJson(`${API_URL}/api/cards/${cardId}/unarchive`, {
        method: 'POST'
      });
      await loadArchivedCards();
      if (onCardsRestored) {
        await onCardsRestored();
      }
    } catch (err) {
      console.error(err);
      setError('Could not unarchive that card.');
    } finally {
      setPendingKey('');
    }
  };

  const handleUnarchiveList = async (listId) => {
    try {
      setPendingKey(`list:${listId}`);
      await requestJson(`${API_URL}/api/lists/${listId}/unarchive-cards`, {
        method: 'POST'
      });
      await loadArchivedCards();
      if (onCardsRestored) {
        await onCardsRestored();
      }
    } catch (err) {
      console.error(err);
      setError('Could not unarchive cards in that list.');
    } finally {
      setPendingKey('');
    }
  };

  const panel = (
    <>
      <div className={styles.overlay} onClick={onClose} />
      <div className={styles.panel} style={{ position: 'fixed', top: pos.top, right: pos.right }}>
        <div className={styles.header}>
          <div className={styles.headerTitle}>
            <Archive size={16} />
            <span>Archived cards</span>
          </div>
          <button className={styles.closeBtn} onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        {error && <div className={styles.error}>{error}</div>}

        {loading ? (
          <div className={styles.emptyState}>Loading archived cards...</div>
        ) : archivedCards.length === 0 ? (
          <div className={styles.emptyState}>No archived cards yet.</div>
        ) : (
          <div className={styles.groups}>
            {Object.values(groupedCards).map((group) => (
              <div key={group.listId || group.listTitle} className={styles.group}>
                <div className={styles.groupHeader}>
                  <div>
                    <div className={styles.groupTitle}>{group.listTitle}</div>
                    <div className={styles.groupMeta}>{group.cards.length} archived</div>
                  </div>
                  <button
                    className={styles.restoreBtn}
                    onClick={() => handleUnarchiveList(group.listId)}
                    disabled={!group.listId || pendingKey === `list:${group.listId}`}
                  >
                    <RotateCcw size={14} />
                    Unarchive all
                  </button>
                </div>

                <div className={styles.cardList}>
                  {group.cards.map((card) => {
                    const checklistItems = card.checklists?.flatMap((checklist) => checklist.items) || [];
                    const doneCount = checklistItems.filter((item) => item.isCompleted).length;

                    return (
                      <div key={card.id} className={styles.cardItem}>
                        <div className={styles.cardInfo}>
                          <div className={styles.cardTitle}>{card.title}</div>
                          {card.description && (
                            <div className={styles.cardDesc}>{card.description}</div>
                          )}
                          <div className={styles.cardMeta}>
                            {card.dueDate && <span>Due {formatDate(card.dueDate)}</span>}
                            {checklistItems.length > 0 && (
                              <span>
                                Checklist {doneCount}/{checklistItems.length}
                              </span>
                            )}
                          </div>
                        </div>
                        <button
                          className={styles.restoreBtn}
                          onClick={() => handleUnarchiveCard(card.id)}
                          disabled={pendingKey === `card:${card.id}`}
                        >
                          <RotateCcw size={14} />
                          Unarchive
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );

  if (typeof document !== 'undefined') {
    return createPortal(panel, document.body);
  }

  return null;
}
