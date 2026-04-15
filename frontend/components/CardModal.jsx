"use client";
import React, { useState, useEffect } from 'react';
import { CreditCard, X, AlignLeft, Users, Tag, CheckSquare, Clock, Check, Plus, Sparkles, Zap, MessageSquare, MoreHorizontal, Image as ImageIcon, Circle } from 'lucide-react';
import styles from '../styles/CardModal.module.css';
import { API_URL } from '../lib/config';

export default function CardModal({ card, listTitle, onClose, onCardChange }) {
  if (!card) return null;

  const hasDescription = !!card.description;
  const allChecklistItems = card.checklists?.flatMap(c => c.items) || [];
  const completedCount = allChecklistItems.filter(i => i.isCompleted).length;
  const progressPercent = allChecklistItems.length > 0
    ? Math.round((completedCount / allChecklistItems.length) * 100)
    : 0;

  const [isEditingDesc, setIsEditingDesc] = useState(false);
  const [descText, setDescText] = useState(card.description || '');

  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [titleText, setTitleText] = useState(card.title);

  const handleSaveTitle = async () => {
    setIsEditingTitle(false);
    if (!titleText.trim() || titleText === card.title) {
      setTitleText(card.title);
      return;
    }
    try {
      await fetch(`${API_URL}/api/cards/${card.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: titleText })
      });
      if (onCardChange) onCardChange();
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveDesc = async () => {
    try {
      await fetch(`${API_URL}/api/cards/${card.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description: descText })
      });
      setIsEditingDesc(false);
      if (onCardChange) onCardChange();
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleChecklist = async (itemId, currentStatus) => {
    try {
      await fetch(`${API_URL}/api/checklist-items/${itemId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isCompleted: !currentStatus })
      });
      if (onCardChange) onCardChange();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteCard = async () => {
    if (!confirm('Are you sure you want to delete this card?')) return;
    try {
      await fetch(`${API_URL}/api/cards/${card.id}`, {
        method: 'DELETE'
      });
      onClose();
      if (onCardChange) onCardChange();
    } catch (err) {
      console.error(err);
    }
  };

  const [showDates, setShowDates] = useState(false);
  const [newDate, setNewDate] = useState(card.dueDate ? card.dueDate.substring(0, 10) : '');

  const handleSaveDate = async () => {
    try {
      await fetch(`${API_URL}/api/cards/${card.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dueDate: newDate ? new Date(newDate).toISOString() : null })
      });
      setShowDates(false);
      if (onCardChange) onCardChange();
    } catch (err) {
      console.error(err);
    }
  };

  const [showLabels, setShowLabels] = useState(false);
  const [availableLabels, setAvailableLabels] = useState([]);
  useEffect(() => {
    if (showLabels && availableLabels.length === 0) {
      fetch(`${API_URL}/api/labels`).then(r => r.json()).then(setAvailableLabels).catch(console.error);
    }
  }, [showLabels]);

  const handleToggleLabel = async (labelId) => {
    const hasLabel = card.labels?.find(l => l.labelId === labelId);
    try {
      if (hasLabel) {
        await fetch(`${API_URL}/api/cards/${card.id}/labels/${labelId}`, { method: 'DELETE' });
      } else {
        await fetch(`${API_URL}/api/cards/${card.id}/labels`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ labelId })
        });
      }
      if (onCardChange) onCardChange();
    } catch (err) { console.error(err); }
  };

  const [showMembers, setShowMembers] = useState(false);
  const [availableMembers, setAvailableMembers] = useState([]);
  useEffect(() => {
    if (showMembers && availableMembers.length === 0) {
      fetch(`${API_URL}/api/users`).then(r => r.json()).then(setAvailableMembers).catch(console.error);
    }
  }, [showMembers]);

  const handleToggleMember = async (userId) => {
    const hasMember = card.members?.find(m => m.userId === userId);
    try {
      if (hasMember) {
        await fetch(`${API_URL}/api/cards/${card.id}/members/${userId}`, { method: 'DELETE' });
      } else {
        await fetch(`${API_URL}/api/cards/${card.id}/members`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId })
        });
      }
      if (onCardChange) onCardChange();
    } catch (err) { console.error(err); }
  };

  const [showChecklistPop, setShowChecklistPop] = useState(false);
  const [newChecklistTitle, setNewChecklistTitle] = useState('Checklist');

  const handleAddChecklist = async () => {
    if (!newChecklistTitle.trim()) return;
    try {
      await fetch(`${API_URL}/api/cards/${card.id}/checklists`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: newChecklistTitle })
      });
      setShowChecklistPop(false);
      setNewChecklistTitle('Checklist');
      if (onCardChange) onCardChange();
    } catch (err) { console.error(err); }
  };

  const [addingItemTo, setAddingItemTo] = useState(null);
  const [newItemText, setNewItemText] = useState('');

  const handleAddItem = async (checklistId) => {
    if (!newItemText.trim()) {
      setAddingItemTo(null);
      return;
    }
    try {
      await fetch(`${API_URL}/api/checklists/${checklistId}/items`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: newItemText })
      });
      setNewItemText('');
      setAddingItemTo(null);
      if (onCardChange) onCardChange();
    } catch (err) { console.error(err); }
  };

  const [showCommentsPanel, setShowCommentsPanel] = useState(false);

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={`${styles.modalContent} ${showCommentsPanel ? styles.expanded : ''}`} onClick={e => e.stopPropagation()}>
        
        {/* Top bar icons */}
        <div className={styles.topBarIcons}>
          <button className={styles.topBarBtn}><ImageIcon size={16} /></button>
          <button className={styles.topBarBtn}><MoreHorizontal size={16} /></button>
          <button className={styles.closeBtn} onClick={onClose}><X size={20} /></button>
        </div>

        {/* Header: Title */}
        <div className={styles.modalHeader}>
          <Circle size={20} className={styles.headerIcon} />
          <div style={{ flex: 1 }}>
            {isEditingTitle ? (
              <input
                autoFocus
                className={styles.titleInput}
                value={titleText}
                onChange={e => setTitleText(e.target.value)}
                onBlur={handleSaveTitle}
                onKeyDown={e => {
                  if (e.key === 'Enter') handleSaveTitle();
                  if (e.key === 'Escape') {
                    setIsEditingTitle(false);
                    setTitleText(card.title);
                  }
                }}
              />
            ) : (
              <div 
                className={styles.modalTitle} 
                onClick={() => setIsEditingTitle(true)}
              >
                {card.title}
              </div>
            )}
          </div>
        </div>

        {/* Horizontal Action Buttons */}
        <div className={styles.horizontalActions}>
          <div style={{ position: 'relative' }}>
            <button className={styles.actionPillBtn} onClick={() => {
              setShowLabels(false); setShowMembers(false); setShowDates(false); setShowChecklistPop(false);
            }}>
              <Plus size={14} /> Add
            </button>
          </div>

          <div style={{ position: 'relative' }}>
            <button className={styles.actionPillBtn} onClick={() => {
              setShowLabels(!showLabels); setShowMembers(false); setShowDates(false); setShowChecklistPop(false);
            }}>
              <Tag size={14} /> Labels
            </button>
            {showLabels && (
              <div className={styles.popover}>
                <div className={styles.popoverHeader}>
                  <span>Labels</span>
                  <X size={14} className={styles.popoverClose} onClick={() => setShowLabels(false)} />
                </div>
                <div className={styles.popoverList}>
                  {availableLabels.map(lbl => {
                    const isAssigned = card.labels?.find(cl => cl.labelId === lbl.id);
                    return (
                      <div key={lbl.id} className={styles.popoverListItem} onClick={() => handleToggleLabel(lbl.id)}>
                        <div style={{ background: lbl.color, height: 32, borderRadius: 3, flex: 1, padding: '0 12px', display: 'flex', alignItems: 'center', color: '#1d2125', fontWeight: 600 }}>
                          {lbl.title}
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
            <button className={styles.actionPillBtn} onClick={() => {
              setShowDates(!showDates); setShowLabels(false); setShowMembers(false); setShowChecklistPop(false);
            }}>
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
                    onChange={e => setNewDate(e.target.value)} 
                  />
                </div>
                <button className={styles.saveBtn} onClick={handleSaveDate}>Save</button>
                <button className={styles.cancelBtn} onClick={() => {setNewDate(''); handleSaveDate();}}>Remove</button>
              </div>
            )}
          </div>

          <div style={{ position: 'relative' }}>
            <button className={styles.actionPillBtn} onClick={() => {
              setShowChecklistPop(!showChecklistPop); setShowLabels(false); setShowMembers(false); setShowDates(false);
            }}>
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
                    onChange={e => setNewChecklistTitle(e.target.value)} 
                    onKeyDown={e => {
                      if (e.key === 'Enter') handleAddChecklist();
                    }}
                  />
                </div>
                <button className={styles.saveBtn} onClick={handleAddChecklist}>Add</button>
              </div>
            )}
          </div>

          <div style={{ position: 'relative' }}>
            <button className={styles.actionPillBtn} onClick={() => {
              setShowMembers(!showMembers); setShowLabels(false); setShowDates(false); setShowChecklistPop(false);
            }}>
              <Users size={14} /> Members
            </button>
            {showMembers && (
              <div className={styles.popover}>
                <div className={styles.popoverHeader}>
                  <span>Members</span>
                  <X size={14} className={styles.popoverClose} onClick={() => setShowMembers(false)} />
                </div>
                <div className={styles.popoverList}>
                  {availableMembers.map(user => {
                    const isAssigned = card.members?.find(m => m.userId === user.id);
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

        {/* Body Wrapper: Main + optional Comments pane */}
        <div className={styles.modalBodyWrapper}>
          <div className={styles.mainColumn}>

            {/* Labels Display */}
            {card.labels && card.labels.length > 0 && (
              <div className={styles.section}>
                <div className={styles.sectionHeader}>Labels</div>
                <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                  {card.labels.map(l => (
                    <div key={l.label.id} style={{
                      background: l.label.color,
                      padding: '4px 12px',
                      borderRadius: 4,
                      fontSize: 12,
                      fontWeight: 600,
                      color: '#1d2125'
                    }}>
                      {l.label.title}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Description */}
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
                    <button className={styles.cancelBtn} onClick={() => { setIsEditingDesc(false); setDescText(card.description || ''); }}>Cancel</button>
                  </div>
                </div>
              ) : (
                <div 
                  className={styles.descriptionBox} 
                  onClick={() => setIsEditingDesc(true)}
                  style={{ cursor: 'pointer' }}
                >
                  {card.description || 'Add a more detailed description...'}
                </div>
              )}
            </div>

            {/* Checklists */}
            {card.checklists && card.checklists.map(checklist => {
              const clItems = checklist.items || [];
              const clDone = clItems.filter(i => i.isCompleted).length;
              const clPercent = clItems.length > 0 ? Math.round((clDone / clItems.length) * 100) : 0;
              return (
                <div className={styles.section} key={checklist.id}>
                  <div className={styles.sectionHeader}>
                    <CheckSquare size={18} className={styles.sectionHeaderIcon} />
                    {checklist.title}
                  </div>
                  <div className={styles.checklistProgress}>
                    <span>{clPercent}%</span>
                    <div className={styles.progressBarBg}>
                      <div
                        className={styles.progressBarFill}
                        style={{
                          width: `${clPercent}%`,
                          background: clPercent === 100 ? '#4bce97' : '#579dff'
                        }}
                      />
                    </div>
                  </div>
                  {clItems.map(item => (
                    <div className={styles.checkItem} key={item.id}>
                      <div 
                        className={`${styles.checkItemCheckbox} ${item.isCompleted ? styles.checked : ''}`}
                        onClick={() => handleToggleChecklist(item.id, item.isCompleted)}
                      >
                        {item.isCompleted && <Check size={10} color="white" />}
                      </div>
                      <span 
                        className={`${styles.checkItemText} ${item.isCompleted ? styles.completed : ''}`}
                        onClick={() => handleToggleChecklist(item.id, item.isCompleted)}
                        style={{ cursor: 'pointer' }}
                      >
                        {item.content}
                      </span>
                    </div>
                  ))}
                  {addingItemTo === checklist.id ? (
                    <div className={styles.addItemForm}>
                      <input
                        autoFocus
                        className={styles.addItemInput}
                        placeholder="Add an item"
                        value={newItemText}
                        onChange={e => setNewItemText(e.target.value)}
                        onBlur={() => handleAddItem(checklist.id)}
                        onKeyDown={e => {
                          if (e.key === 'Enter') handleAddItem(checklist.id);
                          if (e.key === 'Escape') setAddingItemTo(null);
                        }}
                      />
                      <div className={styles.descActions} style={{ marginTop: 8 }}>
                        <button className={styles.saveBtn} onMouseDown={e => e.preventDefault()} onClick={() => handleAddItem(checklist.id)}>Add</button>
                        <button className={styles.cancelBtn} onMouseDown={e => e.preventDefault()} onClick={() => setAddingItemTo(null)}>Cancel</button>
                      </div>
                    </div>
                  ) : (
                    <button className={styles.addItemBtn} onClick={() => { setAddingItemTo(checklist.id); setNewItemText(''); }}>
                      Add an item
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {/* Comments Panel (conditionally rendered) */}
          {showCommentsPanel && (
            <div className={styles.commentsPanel}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <MessageSquare size={16} />
                  <span style={{ fontWeight: 600, fontSize: 14 }}>Comments and activity</span>
                </div>
                <button 
                  className={styles.showDetailsBtn} 
                  onClick={() => setShowCommentsPanel(false)}
                >
                  Show details
                </button>
              </div>
              <input 
                className={styles.commentInput}
                placeholder="Write a comment..."
              />
              <div className={styles.activityItem}>
                <div className={styles.activityAvatar}>AK</div>
                <div>
                  <div style={{ fontSize: 14 }}>
                    <strong>Anuj Kumar</strong> added this card to {listTitle || 'Today'}
                  </div>
                  <div style={{ fontSize: 12, color: '#579dff', marginTop: 2 }}>just now</div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Floating Bottom Bar */}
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
        </div>

      </div>
    </div>
  );
}

