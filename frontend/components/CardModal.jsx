"use client";
import React, { useEffect, useState } from 'react';
import {
  AlignLeft,
  Users,
  Tag,
  CheckSquare,
  Clock,
  Check,
  CheckCircle2,
  Archive,
  Sparkles,
  Zap,
  MessageSquare,
  MoreHorizontal,
  Image as ImageIcon,
  Circle,
  Pencil,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import styles from '../styles/CardModal.module.css';
import { API_URL } from '../lib/config';

async function requestJson(url, options = {}) {
  const res = await fetch(url, options);
  const data = await res.json().catch(() => null);

  if (!res.ok) {
    throw new Error(data?.error || 'Request failed');
  }

  return data;
}

function getInitials(name = 'User') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'U';
}

function formatRelativeTime(value) {
  if (!value) return '';

  const now = Date.now();
  const diffMs = new Date(value).getTime() - now;
  const diffMinutes = Math.round(diffMs / 60000);
  const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });

  if (Math.abs(diffMinutes) < 60) return rtf.format(diffMinutes, 'minute');

  const diffHours = Math.round(diffMinutes / 60);
  if (Math.abs(diffHours) < 24) return rtf.format(diffHours, 'hour');

  const diffDays = Math.round(diffHours / 24);
  if (Math.abs(diffDays) < 30) return rtf.format(diffDays, 'day');

  const diffMonths = Math.round(diffDays / 30);
  return rtf.format(diffMonths, 'month');
}

export default function CardModal({ card, listTitle, onClose, onCardChange }) {
  const [cardData, setCardData] = useState(card);
  const [currentUser, setCurrentUser] = useState(null);
  const [cardActionPending, setCardActionPending] = useState(false);
  const [cardDonePending, setCardDonePending] = useState(false);

  const [isEditingDesc, setIsEditingDesc] = useState(false);
  const [descText, setDescText] = useState(card.description || '');

  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [titleText, setTitleText] = useState(card.title);

  const [showDates, setShowDates] = useState(false);
  const [newDate, setNewDate] = useState(card.dueDate ? card.dueDate.substring(0, 10) : '');

  const [showLabels, setShowLabels] = useState(false);
  const [availableLabels, setAvailableLabels] = useState([]);

  const [showMembers, setShowMembers] = useState(false);
  const [availableMembers, setAvailableMembers] = useState([]);

  const [showChecklistPop, setShowChecklistPop] = useState(false);
  const [newChecklistTitle, setNewChecklistTitle] = useState('Checklist');
  const [editingChecklistId, setEditingChecklistId] = useState(null);
  const [editingChecklistTitle, setEditingChecklistTitle] = useState('');

  const [addingItemTo, setAddingItemTo] = useState(null);
  const [newItemText, setNewItemText] = useState('');
  const [editingItemId, setEditingItemId] = useState(null);
  const [editingItemText, setEditingItemText] = useState('');

  const [showCommentsPanel, setShowCommentsPanel] = useState(false);
  const [newCommentText, setNewCommentText] = useState('');
  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editingCommentText, setEditingCommentText] = useState('');

  useEffect(() => {
    setCardData((prev) => {
      if (!prev || prev.id !== card.id) {
        return card;
      }

      return {
        ...prev,
        ...card,
        comments: prev.comments || card.comments || []
      };
    });
    setTitleText(card.title);
    setDescText(card.description || '');
    setNewDate(card.dueDate ? card.dueDate.substring(0, 10) : '');
    setIsEditingTitle(false);
    setIsEditingDesc(false);
    setEditingChecklistId(null);
    setEditingItemId(null);
    setEditingCommentId(null);
  }, [card]);

  useEffect(() => {
    try {
      const savedUser = localStorage.getItem('trello_user');
      if (savedUser) {
        setCurrentUser(JSON.parse(savedUser));
      }
    } catch (err) {
      console.error('Failed to load current user', err);
    }
  }, []);

  const refreshCard = async () => {
    try {
      const data = await requestJson(`${API_URL}/api/cards/${card.id}`);
      setCardData(data);
      if (!isEditingTitle) setTitleText(data.title);
      if (!isEditingDesc) setDescText(data.description || '');
      setNewDate(data.dueDate ? data.dueDate.substring(0, 10) : '');
    } catch (err) {
      console.error(err);
    }
  };

  const refreshAll = async () => {
    await refreshCard();
    if (onCardChange) {
      await onCardChange();
    }
  };

  useEffect(() => {
    refreshCard();
  }, [card.id]);

  useEffect(() => {
    if (showLabels && availableLabels.length === 0) {
      requestJson(`${API_URL}/api/labels`)
        .then(setAvailableLabels)
        .catch(console.error);
    }
  }, [showLabels, availableLabels.length]);

  useEffect(() => {
    if (showMembers && availableMembers.length === 0) {
      requestJson(`${API_URL}/api/users`)
        .then(setAvailableMembers)
        .catch(console.error);
    }
  }, [showMembers, availableMembers.length]);

  const activeCard = cardData || card;
  if (!activeCard) return null;

  const handleSaveTitle = async () => {
    setIsEditingTitle(false);
    if (!titleText.trim() || titleText === activeCard.title) {
      setTitleText(activeCard.title);
      return;
    }

    try {
      await requestJson(`${API_URL}/api/cards/${activeCard.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: titleText.trim() })
      });
      await refreshAll();
    } catch (err) {
      console.error(err);
      setTitleText(activeCard.title);
    }
  };

  const handleSaveDesc = async () => {
    try {
      await requestJson(`${API_URL}/api/cards/${activeCard.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description: descText })
      });
      setIsEditingDesc(false);
      await refreshAll();
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleChecklist = async (itemId, currentStatus) => {
    try {
      await requestJson(`${API_URL}/api/checklist-items/${itemId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isCompleted: !currentStatus })
      });
      await refreshAll();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteCard = async () => {
    if (cardActionPending) return;
    if (!confirm('Are you sure you want to delete this card?')) return;

    try {
      setCardActionPending(true);
      await requestJson(`${API_URL}/api/cards/${activeCard.id}`, {
        method: 'DELETE'
      });
      if (onCardChange) {
        await onCardChange();
      }
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setCardActionPending(false);
    }
  };

  const handleArchiveCard = async () => {
    if (cardActionPending) return;
    if (!confirm('Archive this card? You can keep working without deleting it permanently.')) return;

    try {
      setCardActionPending(true);
      try {
        await requestJson(`${API_URL}/api/cards/${activeCard.id}/archive`, {
          method: 'POST'
        });
      } catch (err) {
        await requestJson(`${API_URL}/api/cards/${activeCard.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ isArchived: true })
        });
      }
      if (onCardChange) {
        await onCardChange();
      }
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setCardActionPending(false);
    }
  };

  const handleToggleCardDone = async () => {
    if (cardDonePending) return;

    try {
      setCardDonePending(true);
      await requestJson(`${API_URL}/api/cards/${activeCard.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isCompleted: !activeCard.isCompleted })
      });
      await refreshAll();
    } catch (err) {
      console.error(err);
    } finally {
      setCardDonePending(false);
    }
  };

  const handleSaveDate = async (value = newDate) => {
    try {
      await requestJson(`${API_URL}/api/cards/${activeCard.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dueDate: value ? new Date(value).toISOString() : null })
      });
      setNewDate(value);
      setShowDates(false);
      await refreshAll();
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleLabel = async (labelId) => {
    const hasLabel = activeCard.labels?.find((label) => label.labelId === labelId);

    try {
      if (hasLabel) {
        await requestJson(`${API_URL}/api/cards/${activeCard.id}/labels/${labelId}`, {
          method: 'DELETE'
        });
      } else {
        await requestJson(`${API_URL}/api/cards/${activeCard.id}/labels`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ labelId })
        });
      }
      await refreshAll();
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleMember = async (userId) => {
    const hasMember = activeCard.members?.find((member) => member.userId === userId);

    try {
      if (hasMember) {
        await requestJson(`${API_URL}/api/cards/${activeCard.id}/members/${userId}`, {
          method: 'DELETE'
        });
      } else {
        await requestJson(`${API_URL}/api/cards/${activeCard.id}/members`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId })
        });
      }
      await refreshAll();
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddChecklist = async () => {
    if (!newChecklistTitle.trim()) return;

    try {
      await requestJson(`${API_URL}/api/cards/${activeCard.id}/checklists`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: newChecklistTitle.trim() })
      });
      setShowChecklistPop(false);
      setNewChecklistTitle('Checklist');
      await refreshAll();
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveChecklistTitle = async (checklistId) => {
    if (!editingChecklistTitle.trim()) {
      setEditingChecklistId(null);
      setEditingChecklistTitle('');
      return;
    }

    try {
      await requestJson(`${API_URL}/api/checklists/${checklistId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: editingChecklistTitle.trim() })
      });
      setEditingChecklistId(null);
      setEditingChecklistTitle('');
      await refreshAll();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteChecklist = async (checklistId) => {
    try {
      await requestJson(`${API_URL}/api/checklists/${checklistId}`, {
        method: 'DELETE'
      });
      setEditingChecklistId(null);
      setAddingItemTo(null);
      await refreshAll();
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddItem = async (checklistId) => {
    if (!newItemText.trim()) {
      setAddingItemTo(null);
      return;
    }

    try {
      await requestJson(`${API_URL}/api/checklists/${checklistId}/items`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: newItemText.trim() })
      });
      setNewItemText('');
      setAddingItemTo(null);
      await refreshAll();
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveItem = async (itemId) => {
    if (!editingItemText.trim()) {
      setEditingItemId(null);
      setEditingItemText('');
      return;
    }

    try {
      await requestJson(`${API_URL}/api/checklist-items/${itemId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: editingItemText.trim() })
      });
      setEditingItemId(null);
      setEditingItemText('');
      await refreshAll();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteItem = async (itemId) => {
    try {
      await requestJson(`${API_URL}/api/checklist-items/${itemId}`, {
        method: 'DELETE'
      });
      setEditingItemId(null);
      setEditingItemText('');
      await refreshAll();
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateComment = async () => {
    if (!newCommentText.trim()) return;

    try {
      await requestJson(`${API_URL}/api/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: newCommentText.trim(),
          cardId: activeCard.id,
          userId: currentUser?.id
        })
      });
      setNewCommentText('');
      await refreshAll();
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveComment = async (commentId) => {
    if (!editingCommentText.trim()) {
      setEditingCommentId(null);
      setEditingCommentText('');
      return;
    }

    try {
      await requestJson(`${API_URL}/api/comments/${commentId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: editingCommentText.trim() })
      });
      setEditingCommentId(null);
      setEditingCommentText('');
      await refreshAll();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      await requestJson(`${API_URL}/api/comments/${commentId}`, {
        method: 'DELETE'
      });
      setEditingCommentId(null);
      setEditingCommentText('');
      await refreshAll();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={`${styles.modalContent} ${showCommentsPanel ? styles.expanded : ''}`} onClick={(e) => e.stopPropagation()}>
        <div className={styles.topBarIcons}>
          <button className={styles.topBarBtn}><ImageIcon size={16} /></button>
          <button className={styles.topBarBtn}><MoreHorizontal size={16} /></button>
          <button className={styles.closeBtn} onClick={onClose}><X size={20} /></button>
        </div>

        <div className={styles.modalHeader}>
          <button
            type="button"
            className={`${styles.headerDoneBtn} ${activeCard.isCompleted ? styles.headerDoneBtnChecked : ''}`}
            onClick={handleToggleCardDone}
            aria-label={activeCard.isCompleted ? 'Mark card as not done' : 'Mark card as done'}
            title={activeCard.isCompleted ? 'Mark as not done' : 'Mark as done'}
            disabled={cardDonePending}
          >
            {activeCard.isCompleted ? <CheckCircle2 size={22} /> : <Circle size={22} />}
          </button>
          <div style={{ flex: 1 }}>
            {isEditingTitle ? (
              <input
                autoFocus
                className={styles.titleInput}
                value={titleText}
                onChange={(e) => setTitleText(e.target.value)}
                onBlur={handleSaveTitle}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSaveTitle();
                  if (e.key === 'Escape') {
                    setIsEditingTitle(false);
                    setTitleText(activeCard.title);
                  }
                }}
              />
            ) : (
              <div
                className={`${styles.modalTitle} ${activeCard.isCompleted ? styles.modalTitleCompleted : ''}`}
                onClick={() => setIsEditingTitle(true)}
              >
                {activeCard.title}
              </div>
            )}
            <div className={styles.modalSubtitle}>
              In {listTitle || 'this list'} · {activeCard.isCompleted ? 'Done' : 'Not done yet'}
            </div>
          </div>
        </div>

        <div className={styles.horizontalActions}>
          <div style={{ position: 'relative' }}>
            <button
              className={styles.actionPillBtn}
              onClick={() => {
                setShowLabels(!showLabels);
                setShowMembers(false);
                setShowDates(false);
                setShowChecklistPop(false);
              }}
            >
              <Tag size={14} /> Labels
            </button>
            {showLabels && (
              <div className={styles.popover}>
                <div className={styles.popoverHeader}>
                  <span>Labels</span>
                  <X size={14} className={styles.popoverClose} onClick={() => setShowLabels(false)} />
                </div>
                <div className={styles.popoverList}>
                  {availableLabels.map((label) => {
                    const isAssigned = activeCard.labels?.find((cardLabel) => cardLabel.labelId === label.id);
                    return (
                      <div key={label.id} className={styles.popoverListItem} onClick={() => handleToggleLabel(label.id)}>
                        <div className={styles.popoverColorRow} style={{ background: label.color }}>
                          {label.title || 'Untitled label'}
                        </div>
                        {isAssigned && <Check size={16} />}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div style={{ position: 'relative' }}>
            <button
              className={styles.actionPillBtn}
              onClick={() => {
                setShowDates(!showDates);
                setShowLabels(false);
                setShowMembers(false);
                setShowChecklistPop(false);
              }}
            >
              <Clock size={14} /> Dates
            </button>
            {showDates && (
              <div className={styles.popover}>
                <div className={styles.popoverHeader}>
                  <span>Dates</span>
                  <X size={14} className={styles.popoverClose} onClick={() => setShowDates(false)} />
                </div>
                <div style={{ marginBottom: 8 }}>
                  <label style={{ fontSize: 12, fontWeight: 600, color: '#8c9bab' }}>Due date</label>
                  <input
                    type="date"
                    className={styles.dateInput}
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                  />
                </div>
                <button className={styles.saveBtn} onClick={() => handleSaveDate(newDate)}>Save</button>
                <button className={styles.cancelBtn} onClick={() => handleSaveDate('')}>Remove</button>
              </div>
            )}
          </div>

          <div style={{ position: 'relative' }}>
            <button
              className={styles.actionPillBtn}
              onClick={() => {
                setShowChecklistPop(!showChecklistPop);
                setShowLabels(false);
                setShowMembers(false);
                setShowDates(false);
              }}
            >
              <CheckSquare size={14} /> Checklist
            </button>
            {showChecklistPop && (
              <div className={styles.popover}>
                <div className={styles.popoverHeader}>
                  <span>Add checklist</span>
                  <X size={14} className={styles.popoverClose} onClick={() => setShowChecklistPop(false)} />
                </div>
                <div style={{ marginBottom: 8 }}>
                  <label style={{ fontSize: 12, fontWeight: 600, color: '#8c9bab' }}>Title</label>
                  <input
                    autoFocus
                    className={styles.dateInput}
                    value={newChecklistTitle}
                    onChange={(e) => setNewChecklistTitle(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleAddChecklist();
                    }}
                  />
                </div>
                <button className={styles.saveBtn} onClick={handleAddChecklist}>Add</button>
              </div>
            )}
          </div>

          <div style={{ position: 'relative' }}>
            <button
              className={styles.actionPillBtn}
              onClick={() => {
                setShowMembers(!showMembers);
                setShowLabels(false);
                setShowDates(false);
                setShowChecklistPop(false);
              }}
            >
              <Users size={14} /> Members
            </button>
            {showMembers && (
              <div className={styles.popover}>
                <div className={styles.popoverHeader}>
                  <span>Members</span>
                  <X size={14} className={styles.popoverClose} onClick={() => setShowMembers(false)} />
                </div>
                <div className={styles.popoverList}>
                  {availableMembers.map((user) => {
                    const isAssigned = activeCard.members?.find((member) => member.userId === user.id);
                    return (
                      <div key={user.id} className={styles.popoverListItem} onClick={() => handleToggleMember(user.id)}>
                        <img src={user.avatarUrl} alt={user.name} className={styles.memberAvatarSmall} />
                        <span style={{ flex: 1 }}>{user.name}</span>
                        {isAssigned && <Check size={14} />}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className={styles.modalBodyWrapper}>
          <div className={styles.mainColumn}>
            {activeCard.labels && activeCard.labels.length > 0 && (
              <div className={styles.section}>
                <div className={styles.sectionHeader}>Labels</div>
                <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                  {activeCard.labels.map((label) => (
                    <div
                      key={label.label.id}
                      style={{
                        background: label.label.color,
                        padding: '4px 12px',
                        borderRadius: 4,
                        fontSize: 12,
                        fontWeight: 600,
                        color: '#1d2125'
                      }}
                    >
                      {label.label.title || 'Label'}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className={styles.section}>
              <div className={styles.sectionHeader}>
                <AlignLeft size={18} className={styles.sectionHeaderIcon} />
                Description
              </div>
              {isEditingDesc ? (
                <div className={styles.descEditor}>
                  <textarea
                    autoFocus
                    className={styles.descTextarea}
                    placeholder="Add a more detailed description..."
                    value={descText}
                    onChange={(e) => setDescText(e.target.value)}
                  />
                  <div className={styles.descActions}>
                    <button className={styles.saveBtn} onClick={handleSaveDesc}>Save</button>
                    <button
                      className={styles.cancelBtn}
                      onClick={() => {
                        setIsEditingDesc(false);
                        setDescText(activeCard.description || '');
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className={styles.descriptionBox} onClick={() => setIsEditingDesc(true)} style={{ cursor: 'pointer' }}>
                  {activeCard.description || 'Add a more detailed description...'}
                </div>
              )}
            </div>

            {activeCard.checklists && activeCard.checklists.map((checklist) => {
              const checklistItems = checklist.items || [];
              const completedItems = checklistItems.filter((item) => item.isCompleted).length;
              const percent = checklistItems.length > 0 ? Math.round((completedItems / checklistItems.length) * 100) : 0;

              return (
                <div className={styles.section} key={checklist.id}>
                  <div className={styles.sectionHeader}>
                    <CheckSquare size={18} className={styles.sectionHeaderIcon} />
                    {editingChecklistId === checklist.id ? (
                      <input
                        autoFocus
                        className={styles.inlineEditInput}
                        value={editingChecklistTitle}
                        onChange={(e) => setEditingChecklistTitle(e.target.value)}
                        onBlur={() => handleSaveChecklistTitle(checklist.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleSaveChecklistTitle(checklist.id);
                          if (e.key === 'Escape') {
                            setEditingChecklistId(null);
                            setEditingChecklistTitle('');
                          }
                        }}
                      />
                    ) : (
                      <span className={styles.sectionTitleText}>{checklist.title}</span>
                    )}
                    <div className={styles.inlineActions}>
                      {editingChecklistId === checklist.id ? (
                        <button
                          className={styles.inlineTextBtn}
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => handleSaveChecklistTitle(checklist.id)}
                        >
                          Save
                        </button>
                      ) : (
                        <button
                          className={styles.inlineIconBtn}
                          onClick={() => {
                            setEditingChecklistId(checklist.id);
                            setEditingChecklistTitle(checklist.title);
                          }}
                        >
                          <Pencil size={14} />
                        </button>
                      )}
                      <button
                        className={styles.inlineIconBtn}
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => handleDeleteChecklist(checklist.id)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                  <div className={styles.checklistProgress}>
                    <span>{percent}%</span>
                    <div className={styles.progressBarBg}>
                      <div
                        className={styles.progressBarFill}
                        style={{
                          width: `${percent}%`,
                          background: percent === 100 ? '#4bce97' : '#579dff'
                        }}
                      />
                    </div>
                  </div>

                  {checklistItems.map((item) => (
                    <div className={styles.checkItem} key={item.id}>
                      <button
                        type="button"
                        className={`${styles.checkItemCheckbox} ${item.isCompleted ? styles.checked : ''}`}
                        onClick={() => handleToggleChecklist(item.id, item.isCompleted)}
                        aria-label={item.isCompleted ? 'Mark as incomplete' : 'Mark as complete'}
                        title={item.isCompleted ? 'Mark as incomplete' : 'Mark as complete'}
                      >
                        {item.isCompleted ? <CheckCircle2 size={18} /> : <Circle size={18} />}
                      </button>

                      {editingItemId === item.id ? (
                        <input
                          autoFocus
                          className={styles.inlineEditInput}
                          value={editingItemText}
                          onChange={(e) => setEditingItemText(e.target.value)}
                          onBlur={() => handleSaveItem(item.id)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleSaveItem(item.id);
                            if (e.key === 'Escape') {
                              setEditingItemId(null);
                              setEditingItemText('');
                            }
                          }}
                        />
                      ) : (
                        <span
                          className={`${styles.checkItemText} ${item.isCompleted ? styles.completed : ''}`}
                          onClick={() => handleToggleChecklist(item.id, item.isCompleted)}
                          style={{ cursor: 'pointer' }}
                        >
                          {item.content}
                        </span>
                      )}

                      <div className={styles.inlineActions}>
                        <button
                          className={styles.inlineIconBtn}
                          onClick={() => {
                            setEditingItemId(item.id);
                            setEditingItemText(item.content);
                          }}
                        >
                          <Pencil size={14} />
                        </button>
                        <button className={styles.inlineIconBtn} onClick={() => handleDeleteItem(item.id)}>
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}

                  {addingItemTo === checklist.id ? (
                    <div className={styles.addItemForm}>
                      <input
                        autoFocus
                        className={styles.addItemInput}
                        placeholder="Add an item"
                        value={newItemText}
                        onChange={(e) => setNewItemText(e.target.value)}
                        onBlur={() => handleAddItem(checklist.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleAddItem(checklist.id);
                          if (e.key === 'Escape') setAddingItemTo(null);
                        }}
                      />
                      <div className={styles.descActions} style={{ marginTop: 8 }}>
                        <button
                          className={styles.saveBtn}
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => handleAddItem(checklist.id)}
                        >
                          Add
                        </button>
                        <button
                          className={styles.cancelBtn}
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => setAddingItemTo(null)}
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      className={styles.addItemBtn}
                      onClick={() => {
                        setAddingItemTo(checklist.id);
                        setNewItemText('');
                      }}
                    >
                      Add an item
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {showCommentsPanel && (
            <div className={styles.commentsPanel}>
              <div className={styles.commentsHeader}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <MessageSquare size={16} />
                  <span style={{ fontWeight: 600, fontSize: 14 }}>Comments and activity</span>
                </div>
                <button className={styles.showDetailsBtn} onClick={() => setShowCommentsPanel(false)}>
                  Show details
                </button>
              </div>

              <div className={styles.commentComposer}>
                <textarea
                  className={styles.commentInput}
                  placeholder="Write a comment..."
                  value={newCommentText}
                  onChange={(e) => setNewCommentText(e.target.value)}
                  onKeyDown={(e) => {
                    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                      handleCreateComment();
                    }
                  }}
                />
                <div className={styles.commentActions}>
                  <button className={styles.saveBtn} onClick={handleCreateComment} disabled={!newCommentText.trim()}>
                    <Send size={14} /> Comment
                  </button>
                </div>
              </div>

              <div className={styles.commentsList}>
                {activeCard.comments && activeCard.comments.length > 0 ? (
                  activeCard.comments.map((comment) => {
                    const canManageComment = !comment.userId || comment.userId === currentUser?.id;
                    const authorName = comment.user?.name || 'Workspace member';
                    const authorAvatar = comment.user?.avatarUrl;

                    return (
                      <div className={styles.activityItem} key={comment.id}>
                        {authorAvatar ? (
                          <img src={authorAvatar} alt={authorName} className={styles.commentAvatarImage} />
                        ) : (
                          <div className={styles.activityAvatar}>{getInitials(authorName)}</div>
                        )}

                        <div className={styles.activityContent}>
                          <div className={styles.activityHeader}>
                            <strong>{authorName}</strong>
                            <span className={styles.activityTime}>{formatRelativeTime(comment.createdAt)}</span>
                          </div>

                          {editingCommentId === comment.id ? (
                            <div className={styles.commentEditor}>
                              <textarea
                                autoFocus
                                className={styles.commentInput}
                                value={editingCommentText}
                                onChange={(e) => setEditingCommentText(e.target.value)}
                              />
                              <div className={styles.commentActions}>
                                <button className={styles.saveBtn} onClick={() => handleSaveComment(comment.id)}>Save</button>
                                <button
                                  className={styles.cancelBtn}
                                  onClick={() => {
                                    setEditingCommentId(null);
                                    setEditingCommentText('');
                                  }}
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          ) : (
                            <>
                              <div className={styles.commentBody}>{comment.content}</div>
                              {canManageComment && (
                                <div className={styles.inlineActions}>
                                  <button
                                    className={styles.inlineTextBtn}
                                    onClick={() => {
                                      setEditingCommentId(comment.id);
                                      setEditingCommentText(comment.content);
                                    }}
                                  >
                                    Edit
                                  </button>
                                  <button className={styles.inlineTextBtn} onClick={() => handleDeleteComment(comment.id)}>
                                    Delete
                                  </button>
                                </div>
                              )}
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className={styles.emptyState}>
                    No comments yet. Add the first update for this card.
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <div className={styles.floatingBottomBar}>
          <button className={styles.floatingNavItem}>
            <Sparkles size={14} /> Power-ups
          </button>
          <button className={styles.floatingNavItem}>
            <Zap size={14} /> Automations
          </button>
          <button
            className={`${styles.floatingNavItem} ${showCommentsPanel ? styles.active : ''}`}
            onClick={() => setShowCommentsPanel(!showCommentsPanel)}
          >
            <MessageSquare size={14} /> Comments
          </button>
          <button className={styles.floatingNavItem} onClick={handleArchiveCard} disabled={cardActionPending}>
            <Archive size={14} /> Archive
          </button>
          <button className={styles.floatingNavItem} onClick={handleDeleteCard} disabled={cardActionPending}>
            <Trash2 size={14} /> Delete
          </button>
        </div>
      </div>
    </div>
  );
}
