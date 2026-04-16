"use client";
import React, { useState, useRef } from 'react';
import { MoreHorizontal, Plus, Maximize2, ChevronsLeftRight, X, Trash2 } from 'lucide-react';
import styles from '../styles/List.module.css';
import Card from './Card';
import ListMenu from './ListMenu';
import { Draggable, Droppable } from '@hello-pangea/dnd';
import { API_URL } from '../lib/config';

// Color accents for list headers matching the screenshot
const LIST_COLORS = {
  0: '#9f8fef', // Purple - Starter Guide
  1: '#d29034', // Yellow/Amber - Today
  2: '#4bce97', // Green - This Week
  3: '#8c9bab', // Gray - Later
};

export default function List({ list, index, boardId, onListChange, onDeleteList, onArchiveAllCards, disableCardDrag = false }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const menuBtnRef = useRef(null);
  const accentColor = LIST_COLORS[index] || LIST_COLORS[3];

  const [addingCard, setAddingCard] = useState(false);
  const [newCardTitle, setNewCardTitle] = useState('');

  const handleAddCard = async () => {
    if (!newCardTitle.trim()) {
      setAddingCard(false);
      return;
    }
    try {
      await fetch(`${API_URL}/api/cards`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: newCardTitle, listId: list.id })
      });
      setNewCardTitle('');
      setAddingCard(false);
      onListChange();
    } catch (err) {
      console.error(err);
    }
  };

  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [listTitleText, setListTitleText] = useState(list.title);

  const handleUpdateTitle = async () => {
    setIsEditingTitle(false);
    if (!listTitleText.trim() || listTitleText === list.title) {
      setListTitleText(list.title);
      return;
    }
    try {
      await fetch(`${API_URL}/api/lists/${list.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: listTitleText })
      });
      onListChange();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteClick = (event) => {
    event.stopPropagation();
    event.preventDefault();
    onDeleteList(list.id);
  };

  // Collapsed view
  if (collapsed) {
    return (
      <Draggable draggableId={list.id} index={index}>
        {(provided) => (
          <div
            className={styles.listCollapsed}
            ref={provided.innerRef}
            {...provided.draggableProps}
            {...provided.dragHandleProps}
            onClick={() => setCollapsed(false)}
          >
            {/* Accent color dot */}
            <div style={{
              width: 24,
              height: 4,
              borderRadius: 2,
              background: accentColor,
              marginBottom: 4,
            }} />
            <span className={styles.collapsedTitle}>{list.title}</span>
            <span className={styles.collapsedCount}>{list.cards?.length || 0}</span>
          </div>
        )}
      </Draggable>
    );
  }

  return (
    <Draggable draggableId={list.id} index={index}>
      {(provided, snapshot) => (
        <div
          className={styles.listWrapper}
          ref={provided.innerRef}
          {...provided.draggableProps}
          style={{
            ...provided.draggableProps.style,
            transform: snapshot.isDragging
              ? `${provided.draggableProps.style?.transform || ''} rotate(3deg)`
              : provided.draggableProps.style?.transform,
          }}
        >
          <div className={styles.listHeader} {...provided.dragHandleProps}>
            {/* Colored accent bar */}
            <div style={{
              height: 4,
              borderRadius: '12px 12px 0 0',
              background: accentColor,
              margin: '-8px -8px 0 -8px',
              marginBottom: 4,
            }} />
            <div className={styles.listHeaderInner}>
              {isEditingTitle ? (
                <input
                  autoFocus
                  className={styles.listTitleInput}
                  value={listTitleText}
                  onChange={e => setListTitleText(e.target.value)}
                  onBlur={handleUpdateTitle}
                  onKeyDown={e => {
                    if (e.key === 'Enter') handleUpdateTitle();
                    if (e.key === 'Escape') {
                      setIsEditingTitle(false);
                      setListTitleText(list.title);
                    }
                  }}
                />
              ) : (
                <div className={styles.listTitle} onClick={() => setIsEditingTitle(true)}>
                  {list.title}
                </div>
              )}
              <div className={styles.listHeaderActions}>
                {/* Collapse button */}
                <button
                  className={styles.listActionBtn}
                  onClick={() => setCollapsed(true)}
                  data-tooltip="Collapse list"
                >
                  <ChevronsLeftRight size={14} />
                </button>
                <button
                  type="button"
                  className={`${styles.listActionBtn} ${styles.deleteListBtn}`}
                  onMouseDown={(event) => event.stopPropagation()}
                  onClick={handleDeleteClick}
                  data-tooltip="Delete list"
                  aria-label={`Delete list ${list.title}`}
                >
                  <Trash2 size={14} />
                </button>
                {/* List menu button */}
                <button
                  ref={menuBtnRef}
                  className={styles.listActionBtn}
                  onClick={() => setMenuOpen(!menuOpen)}
                  data-tooltip="List actions"
                >
                  <MoreHorizontal size={16} />
                </button>
                {menuOpen && (
                  <ListMenu
                    onClose={() => setMenuOpen(false)}
                    currentColor={null}
                    anchorRef={menuBtnRef}
                    onDelete={() => onDeleteList(list.id)}
                    onArchiveAllCards={() => onArchiveAllCards(list.id)}
                    hasCards={(list.cards?.length || 0) > 0}
                  />
                )}
              </div>
            </div>
          </div>

          <Droppable droppableId={list.id} type="card">
            {(provided) => (
              <div
                className={styles.cardsContainer}
                ref={provided.innerRef}
                {...provided.droppableProps}
              >
                {list.cards.map((card, idx) => (
                  <Card
                    key={card.id}
                    card={card}
                    index={idx}
                    listTitle={list.title}
                    onCardChange={onListChange}
                    disableDragging={disableCardDrag}
                  />
                ))}
                {provided.placeholder}
              </div>
            )}
          </Droppable>

          <div className={styles.listFooter}>
            {addingCard ? (
              <div className={styles.addCardForm}>
                <textarea
                  autoFocus
                  className={styles.addCardTextarea}
                  placeholder="Enter a title for this card..."
                  value={newCardTitle}
                  onChange={e => setNewCardTitle(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleAddCard();
                    }
                    if (e.key === 'Escape') setAddingCard(false);
                  }}
                />
                <div className={styles.addCardActions}>
                  <button className={styles.addCardSubmit} onClick={handleAddCard}>Add card</button>
                  <button className={styles.addCardCancel} onClick={() => setAddingCard(false)}><X size={20} /></button>
                </div>
              </div>
            ) : (
              <div className={styles.addCardRow}>
                <div className={styles.addCardBtn} onClick={() => setAddingCard(true)}>
                  <Plus size={16} />
                  <span>Add a card</span>
                </div>
                <button className={styles.templateIconBtn} data-tooltip="Create from template">
                  <Maximize2 size={14} />
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </Draggable>
  );
}
