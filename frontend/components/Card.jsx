"use client";
import { useState } from 'react';
import { AlignLeft, CheckCircle2, CheckSquare, Circle, Clock, Paperclip, Trash2 } from 'lucide-react';
import styles from '../styles/Card.module.css';
import { Draggable } from '@hello-pangea/dnd';
import { API_URL } from '../lib/config';

function getDueDateState(dueDate) {
  if (!dueDate) return null;
  const now = new Date();
  const due = new Date(dueDate);
  const diffHours = (due - now) / (1000 * 60 * 60);
  if (diffHours < 0) return 'overdue';
  if (diffHours < 24) return 'dueSoon';
  return 'normal';
}

import CardModal from './CardModal';

export default function Card({ card, index, listTitle, onCardChange, disableDragging = false }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isTogglingDone, setIsTogglingDone] = useState(false);
  const hasDescription = !!card.description;
  const hasChecklist = card.checklists && card.checklists.length > 0;
  const checklistItems = hasChecklist ? card.checklists.flatMap(c => c.items) : [];
  const completedItems = checklistItems.filter(i => i.isCompleted).length;
  const totalItems = checklistItems.length;
  const isChecklistComplete = hasChecklist && completedItems === totalItems && totalItems > 0;
  const dueState = getDueDateState(card.dueDate);
  const hasAttachments = card.attachments && card.attachments.length > 0;

  const dueBadgeClass = dueState === 'overdue'
    ? styles.badgeOverdue
    : dueState === 'dueSoon'
      ? styles.badgeDueSoon
      : '';

  const handleDeleteCard = async (event) => {
    event.stopPropagation();

    if (!confirm(`Delete "${card.title}"?`)) return;

    try {
      const res = await fetch(`${API_URL}/api/cards/${card.id}`, {
        method: 'DELETE'
      });

      if (!res.ok) {
        throw new Error('Failed to delete card');
      }

      if (onCardChange) {
        await onCardChange();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleDone = async (event) => {
    event.stopPropagation();
    if (isTogglingDone) return;

    try {
      setIsTogglingDone(true);
      const res = await fetch(`${API_URL}/api/cards/${card.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isCompleted: !card.isCompleted })
      });

      if (!res.ok) {
        throw new Error('Failed to update card status');
      }

      if (onCardChange) {
        await onCardChange();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsTogglingDone(false);
    }
  };

  return (
    <>
    <Draggable draggableId={card.id} index={index} isDragDisabled={disableDragging}>
      {(provided, snapshot) => (
        <div
          className={`${styles.cardWrapper} ${card.isCompleted ? styles.cardDone : ''}`}
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          onClick={() => setIsModalOpen(true)}
          style={{
            ...provided.draggableProps.style,
            transform: snapshot.isDragging
              ? `${provided.draggableProps.style?.transform || ''} rotate(4deg)`
              : provided.draggableProps.style?.transform,
            boxShadow: snapshot.isDragging ? '0 8px 24px rgba(0,0,0,0.4)' : undefined,
          }}
        >
          <button
            type="button"
            className={styles.deleteBtn}
            onMouseDown={(event) => event.stopPropagation()}
            onClick={handleDeleteCard}
            aria-label={`Delete ${card.title}`}
            title="Delete card"
          >
            <Trash2 size={12} />
          </button>

          <div className={styles.cardMainRow}>
            <button
              type="button"
              className={`${styles.doneBtn} ${card.isCompleted ? styles.doneBtnChecked : ''}`}
              onMouseDown={(event) => event.stopPropagation()}
              onClick={handleToggleDone}
              aria-label={card.isCompleted ? `Mark ${card.title} as not done` : `Mark ${card.title} as done`}
              title={card.isCompleted ? 'Mark as not done' : 'Mark as done'}
              disabled={isTogglingDone}
            >
              {card.isCompleted ? <CheckCircle2 size={18} /> : <Circle size={18} />}
            </button>

            <div className={styles.cardBody}>
              {/* Labels - small colored bars */}
              {card.labels && card.labels.length > 0 && (
                <div className={styles.labels}>
                  {card.labels.map(l => (
                    <div
                      key={l.label.id}
                      className={styles.label}
                      style={{ backgroundColor: l.label.color }}
                    />
                  ))}
                </div>
              )}

              {/* Title */}
              <div className={`${styles.title} ${card.isCompleted ? styles.titleCompleted : ''}`}>{card.title}</div>

              {/* Badges */}
              {(hasDescription || hasChecklist || card.dueDate || hasAttachments) && (
                <div className={styles.badges}>
                  {card.dueDate && (
                    <span className={`${styles.badge} ${dueBadgeClass}`}>
                      <Clock size={12} />
                      <span>
                        {new Date(card.dueDate).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                        })}
                      </span>
                    </span>
                  )}
                  {hasDescription && (
                    <span className={styles.badge}>
                      <AlignLeft size={12} />
                    </span>
                  )}
                  {hasAttachments && (
                    <span className={styles.badge}>
                      <Paperclip size={12} />
                      <span>{card.attachments.length}</span>
                    </span>
                  )}
                  {hasChecklist && (
                    <span
                      className={`${styles.badge} ${isChecklistComplete ? styles.badgeComplete : ''}`}
                    >
                      <CheckSquare size={12} />
                      <span>{completedItems}/{totalItems}</span>
                    </span>
                  )}
                </div>
              )}

              {/* Members */}
              {card.members && card.members.length > 0 && (
                <div className={styles.members}>
                  {card.members.map(m => (
                    <div key={m.user.id} className={styles.memberAvatar}>
                      <img src={m.user.avatarUrl} alt={m.user.name} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </Draggable>
    {isModalOpen && (
      <CardModal
        card={card}
        listTitle={listTitle}
        onClose={() => setIsModalOpen(false)}
        onCardChange={onCardChange}
      />
    )}
    </>
  );
}
