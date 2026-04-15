"use client";
import { useState } from 'react';
import { AlignLeft, CheckSquare, Clock, Pencil, Paperclip } from 'lucide-react';
import styles from '../styles/Card.module.css';
import { Draggable } from '@hello-pangea/dnd';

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

export default function Card({ card, index, listTitle, onCardChange }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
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

  return (
    <>
    <Draggable draggableId={card.id} index={index}>
      {(provided, snapshot) => (
        <div
          className={styles.cardWrapper}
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
          {/* Edit button on hover */}
          <button className={styles.editBtn}>
            <Pencil size={12} />
          </button>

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
          <div className={styles.title}>{card.title}</div>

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
