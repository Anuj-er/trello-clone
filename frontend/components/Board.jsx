"use client";
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import styles from '../styles/Board.module.css';
import { Plus, Star, Zap, Filter, ArrowUpDown, MoreHorizontal, Users, Inbox, CalendarDays, Kanban, LayoutGrid, ChevronDown, LayoutTemplate, X, Check, Archive } from 'lucide-react';
import List from './List';
import InboxPanel from './InboxPanel';
import PlannerPanel from './PlannerPanel';
import FilterPanel from './FilterPanel';
import ViewsMenu from './ViewsMenu';
import MemberCard from './MemberCard';
import ArchivedCardsPanel from './ArchivedCardsPanel';
import { DragDropContext, Droppable } from '@hello-pangea/dnd';
import { API_URL } from '../lib/config';

const THEME_IMAGES = [
  'linear-gradient(135deg, #44594c 0%, #768d7e 100%)',
  'linear-gradient(135deg, #2b1136 0%, #90264e 100%)',
  'linear-gradient(135deg, #102a43 0%, #243b53 100%)',
  'linear-gradient(135deg, #323f4b 0%, #52606d 100%)',
];

const THEME_COLORS = [
  '#0079bf', '#d29034', '#519839', '#eb5a46', '#a548bb'
];

function Resizer({ onDrag }) {
  const [dragging, setDragging] = useState(false);
  const startXRef = useRef(0);

  const handleMouseDown = (e) => {
    e.preventDefault();
    startXRef.current = e.clientX;
    setDragging(true);

    const handleMouseMove = (e) => {
      const delta = e.clientX - startXRef.current;
      onDrag(delta);
    };

    const handleMouseUp = () => {
      setDragging(false);
      onDrag(null); // signal drag end
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };

    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  };

  return (
    <div
      className={`${styles.resizer} ${dragging ? styles.resizerActive : ''}`}
      onMouseDown={handleMouseDown}
    >
      <div className={styles.resizerDot} />
    </div>
  );
}

export default function Board({ boardId }) {
  const router = useRouter();
  const [board, setBoard] = useState(null);
  const [lists, setLists] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [boardFilter, setBoardFilter] = useState({
    keyword: '',
    noMembers: false,
    assignedToMe: false,
    noDates: false,
    overdue: false,
    dueDay: false,
    dueWeek: false,
    dueMonth: false,
    noLabels: false,
    labelColors: [],
  });
  const [loading, setLoading] = useState(true);
  const [showInbox, setShowInbox] = useState(false);
  const [showPlanner, setShowPlanner] = useState(false);
  const [inboxWidth, setInboxWidth] = useState(280);
  const [plannerWidth, setPlannerWidth] = useState(320);
  const inboxBaseWidth = useRef(280);
  const plannerBaseWidth = useRef(320);

  const [addingList, setAddingList] = useState(false);
  const [newListTitle, setNewListTitle] = useState('');

  const [showBoard, setShowBoard] = useState(true);
  const [showFilter, setShowFilter] = useState(false);
  const [showViews, setShowViews] = useState(false);
  const [showMemberCard, setShowMemberCard] = useState(false);
  const [showTheme, setShowTheme] = useState(false);
  const [showArchivedCards, setShowArchivedCards] = useState(false);
  const filterBtnRef = useRef(null);
  const viewsBtnRef = useRef(null);
  const memberBtnRef = useRef(null);
  const themeBtnRef = useRef(null);
  const archivedBtnRef = useRef(null);

  const handleUpdateTheme = async (bg) => {
    try {
      await fetch(`${API_URL}/api/boards/${boardId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bgColor: bg })
      });
      fetchBoard();
    } catch (e) {
      console.error(e);
    }
  };

  const fetchBoard = async () => {
    try {
      let data;
      if (boardId) {
        const res = await fetch(`${API_URL}/api/boards/${boardId}`);
        data = await res.json();
        setBoard(data);
        setLists(data.lists || []);
      } else {
        const res = await fetch(`${API_URL}/api/boards`);
        const allBoards = await res.json();
        if (allBoards && allBoards.length > 0) {
          setBoard(allBoards[0]);
          setLists(allBoards[0].lists || []);
        }
      }
    } catch (err) {
      console.error("Failed to fetch board", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const user = localStorage.getItem('trello_user');
    if (!user) { router.replace('/login'); return; }
    try {
      setCurrentUser(JSON.parse(user));
    } catch (err) {
      console.error('Failed to parse current user', err);
    }
    fetchBoard();
  }, []);

  const handleInboxDrag = useCallback((delta) => {
    if (delta === null) {
      inboxBaseWidth.current = inboxWidth;
      return;
    }
    const newW = Math.max(200, Math.min(500, inboxBaseWidth.current + delta));
    setInboxWidth(newW);
  }, [inboxWidth]);

  const handlePlannerDrag = useCallback((delta) => {
    if (delta === null) {
      plannerBaseWidth.current = plannerWidth;
      return;
    }
    const newW = Math.max(200, Math.min(600, plannerBaseWidth.current + delta));
    setPlannerWidth(newW);
  }, [plannerWidth]);

  const onDragEnd = async (result) => {
    const { destination, source, type, draggableId } = result;
    if (!destination) return;
    if (destination.droppableId === source.droppableId && destination.index === source.index) return;

    if (type === 'list') {
      const newLists = Array.from(lists);
      const [moved] = newLists.splice(source.index, 1);
      newLists.splice(destination.index, 0, moved);
      newLists.forEach((list, index) => { list.position = (index + 1) * 1000; });
      setLists(newLists);
      try {
        await Promise.all(
          newLists.map((list) =>
            fetch(`${API_URL}/api/lists/${list.id}/position`, {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ position: list.position })
            })
          )
        );
      } catch (err) { fetchBoard(); }
      return;
    }

    if (type === 'card') {
      const sourceListIndex = lists.findIndex(l => l.id === source.droppableId);
      const destListIndex = lists.findIndex(l => l.id === destination.droppableId);
      const sourceList = lists[sourceListIndex];
      const destList = lists[destListIndex];

      if (source.droppableId === destination.droppableId) {
        const newCards = Array.from(sourceList.cards);
        const [movedCard] = newCards.splice(source.index, 1);
        newCards.splice(destination.index, 0, movedCard);
        newCards.forEach((c, idx) => c.position = (idx + 1) * 1000);
        const newLists = [...lists];
        newLists[sourceListIndex] = { ...sourceList, cards: newCards };
        setLists(newLists);
        try {
          await Promise.all(
            newCards.map((card) =>
              fetch(`${API_URL}/api/cards/${card.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ listId: destination.droppableId, position: card.position })
              })
            )
          );
        } catch (err) { fetchBoard(); }
      } else {
        const sourceCards = Array.from(sourceList.cards);
        const destCards = Array.from(destList.cards);
        const [movedCard] = sourceCards.splice(source.index, 1);
        movedCard.listId = destination.droppableId;
        destCards.splice(destination.index, 0, movedCard);
        sourceCards.forEach((c, idx) => c.position = (idx + 1) * 1000);
        destCards.forEach((c, idx) => c.position = (idx + 1) * 1000);
        const newLists = [...lists];
        newLists[sourceListIndex] = { ...sourceList, cards: sourceCards };
        newLists[destListIndex] = { ...destList, cards: destCards };
        setLists(newLists);
        try {
          await Promise.all(
            [...sourceCards, ...destCards].map((card) =>
              fetch(`${API_URL}/api/cards/${card.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ listId: card.listId, position: card.position })
              })
            )
          );
        } catch (err) { fetchBoard(); }
      }
    }
  };

  const handleCreateList = async () => {
    if (!newListTitle.trim()) {
      setAddingList(false);
      return;
    }
    try {
      await fetch(`${API_URL}/api/lists`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: newListTitle, boardId: board.id })
      });
      setNewListTitle('');
      setAddingList(false);
      fetchBoard();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteList = async (listId) => {
    const listToDelete = lists.find((list) => list.id === listId);
    if (!confirm(`Delete "${listToDelete?.title || 'this list'}" and all of its cards?`)) {
      return;
    }

    try {
      await fetch(`${API_URL}/api/lists/${listId}`, {
        method: 'DELETE'
      });
      fetchBoard();
    } catch (err) {
      console.error(err);
    }
  };

  const handleArchiveAllCards = async (listId) => {
    const listToArchive = lists.find((list) => list.id === listId);
    const activeCardCount = listToArchive?.cards?.length || 0;

    if (!activeCardCount) {
      return;
    }

    if (!confirm(`Archive all ${activeCardCount} cards in "${listToArchive?.title || 'this list'}"?`)) {
      return;
    }

    try {
      const res = await fetch(`${API_URL}/api/lists/${listId}/archive-cards`, {
        method: 'POST'
      });

      if (!res.ok) {
        throw new Error('Failed to archive cards in list');
      }

      fetchBoard();
    } catch (err) {
      console.error(err);
    }
  };

  const [closingInbox, setClosingInbox] = useState(false);
  const [closingPlanner, setClosingPlanner] = useState(false);
  const [closingBoard, setClosingBoard] = useState(false);
  const ANIM_MS = 180;

  // Toggle helpers with close animation
  const toggleInbox = () => {
    if (typeof window !== 'undefined' && window.innerWidth <= 768) {
      setShowInbox(true); setShowPlanner(false); setShowBoard(false); return;
    }
    if (showInbox) {
      if (!showPlanner && !showBoard) return;
      setClosingInbox(true);
      setTimeout(() => { setShowInbox(false); setClosingInbox(false); }, ANIM_MS);
    } else {
      setShowInbox(true);
    }
  };
  const togglePlanner = () => {
    if (typeof window !== 'undefined' && window.innerWidth <= 768) {
      setShowInbox(false); setShowPlanner(true); setShowBoard(false); return;
    }
    if (showPlanner) {
      if (!showInbox && !showBoard) return;
      setClosingPlanner(true);
      setTimeout(() => { setShowPlanner(false); setClosingPlanner(false); }, ANIM_MS);
    } else {
      setShowPlanner(true);
    }
  };
  const toggleBoard = () => {
    if (typeof window !== 'undefined' && window.innerWidth <= 768) {
      setShowInbox(false); setShowPlanner(false); setShowBoard(true); return;
    }
    if (showBoard) {
      if (!showInbox && !showPlanner) return;
      setClosingBoard(true);
      setTimeout(() => { setShowBoard(false); setClosingBoard(false); }, ANIM_MS);
    } else {
      setShowBoard(true);
    }
  };

  if (loading) return <div style={{ color: 'white', padding: 40, textAlign: 'center' }}>Loading board...</div>;
  if (!board) return <div style={{ color: 'white', padding: 40, textAlign: 'center' }}>No board found</div>;

  const visibleCount = (showInbox ? 1 : 0) + (showPlanner ? 1 : 0) + (showBoard ? 1 : 0);
  const isMulti = visibleCount > 1;
  const isCardFilterActive = Boolean(
    boardFilter.keyword.trim() ||
    boardFilter.noMembers ||
    boardFilter.assignedToMe ||
    boardFilter.noDates ||
    boardFilter.overdue ||
    boardFilter.dueDay ||
    boardFilter.dueWeek ||
    boardFilter.dueMonth ||
    boardFilter.noLabels ||
    boardFilter.labelColors.length
  );

  return (
    <>
      <div className={`${styles.boardOuter} ${!isMulti ? styles.boardOuterSingle : ''}`}>
        {/* Inbox Panel */}
        {showInbox && (
          <>
            <div
              className={`${isMulti ? styles.panel : styles.panelFull} ${closingInbox ? styles.panelClosing : ''}`}
              style={
                !isMulti
                  ? { flex: 1, background: '#1d2125' }
                  : showBoard
                    ? { width: inboxWidth, flexShrink: 0, background: '#1d2125' }
                    : { flex: 1, background: '#1d2125' }
              }
            >
              <InboxPanel />
            </div>
            {(showPlanner || showBoard) && <Resizer onDrag={handleInboxDrag} />}
          </>
        )}

        {/* Planner Panel */}
        {showPlanner && (
          <>
            <div
              className={`${isMulti ? styles.panel : styles.panelFull} ${closingPlanner ? styles.panelClosing : ''}`}
              style={
                !isMulti
                  ? { flex: 1, background: '#1d2125' }
                  : showBoard
                    ? { width: plannerWidth, flexShrink: 0, background: '#1d2125' }
                    : { flex: 1, background: '#1d2125' }
              }
            >
              <PlannerPanel />
            </div>
            {showBoard && <Resizer onDrag={handlePlannerDrag} />}
          </>
        )}

        {/* Board Panel */}
        {showBoard && (
          <div
            className={`${isMulti ? styles.panel : ''} ${styles.boardWrapper} ${closingBoard ? styles.panelClosing : ''}`}
            style={{
              background: board && board.bgColor ? board.bgColor : 'linear-gradient(135deg, #0079bf 0%, #0052cc 100%)'
            }}
          >
            <div className={styles.boardHeader}>
              <div className={styles.boardHeaderLeft}>
                <span className={styles.boardTitle}>{board.title || 'My Trello board'}</span>
                <button
                  ref={viewsBtnRef}
                  className={styles.boardViewIcon}
                  onClick={() => setShowViews(!showViews)}
                >
                  <Kanban size={14} />
                  <ChevronDown size={14} />
                </button>
                {showViews && (
                  <ViewsMenu onClose={() => setShowViews(false)} anchorRef={viewsBtnRef} />
                )}
              </div>
              <div className={styles.boardHeaderRight}>
                <div
                  ref={memberBtnRef}
                  className={styles.memberAvatarSmall}
                  onClick={() => setShowMemberCard(!showMemberCard)}
                  style={{ cursor: 'pointer' }}
                >
                  <img src="https://ui-avatars.com/api/?name=AK&background=5243aa&color=fff&size=28&bold=true" alt="Member" />
                </div>
                {showMemberCard && (
                  <MemberCard onClose={() => setShowMemberCard(false)} anchorRef={memberBtnRef} />
                )}
                <button className={styles.boardIconBtn}><Zap size={16} /></button>
                <button
                  ref={archivedBtnRef}
                  className={styles.boardActionBtn}
                  onClick={() => setShowArchivedCards(!showArchivedCards)}
                  title="Archived cards"
                >
                  <Archive size={15} />
                  Archived
                </button>
                {showArchivedCards && (
                  <ArchivedCardsPanel
                    boardId={board.id}
                    anchorRef={archivedBtnRef}
                    onClose={() => setShowArchivedCards(false)}
                    onCardsRestored={fetchBoard}
                  />
                )}
                <button
                  ref={filterBtnRef}
                  className={styles.boardIconBtn}
                  onClick={() => setShowFilter(!showFilter)}
                >
                  <Filter size={16} />
                </button>
                {showFilter && (
                  <FilterPanel 
                    onClose={() => setShowFilter(false)} 
                    anchorRef={filterBtnRef} 
                    boardFilter={boardFilter}
                    setBoardFilter={setBoardFilter}
                  />
                )}
                <button className={styles.boardIconBtn}><Star size={16} /></button>
                <button className={styles.boardIconBtn}><ArrowUpDown size={16} /></button>
                <button className={styles.shareBtn}><Users size={14} /> Share</button>
                <button 
                  ref={themeBtnRef}
                  className={styles.boardIconBtn} 
                  onClick={() => setShowTheme(!showTheme)}
                  title="Change Theme"
                >
                  <MoreHorizontal size={16} />
                </button>
                {showTheme && (
                  <div className={styles.popover} style={{ position: 'absolute', top: 40, right: 12, zIndex: 100, background: '#282e33', padding: 12, borderRadius: 8, width: 280, boxShadow: '0 8px 16px rgba(0,0,0,0.5)', border: '1px solid #738496' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #738496', paddingBottom: 8, marginBottom: 12 }}>
                      <span style={{ fontSize: 13, fontWeight: 600, color: '#b6c2cf' }}>Board theme</span>
                      <X size={14} style={{ cursor: 'pointer', color: '#b6c2cf' }} onClick={() => setShowTheme(false)} />
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 12 }}>
                      {THEME_IMAGES.map((bg, i) => (
                        <div 
                          key={i} 
                          onClick={() => handleUpdateTheme(bg)}
                          onMouseDown={(e) => e.preventDefault()}
                          style={{ height: 48, background: bg, borderRadius: 4, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                        >
                          {board.bgColor === bg && <Check size={16} color="white" />}
                        </div>
                      ))}
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8 }}>
                      {THEME_COLORS.map((bg, i) => (
                        <div 
                          key={i} 
                          onClick={() => handleUpdateTheme(bg)}
                          onMouseDown={(e) => e.preventDefault()}
                          style={{ height: 32, background: bg, borderRadius: 4, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                        >
                          {board.bgColor === bg && <Check size={16} color="white" />}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <DragDropContext onDragEnd={onDragEnd}>
              <div className={styles.canvas}>
                <Droppable droppableId="board" type="list" direction="horizontal">
                  {(provided) => {
                    const now = new Date();
                    const filteredLists = lists.map(list => ({
                      ...list,
                      cards: list.cards ? list.cards.filter(c => {
                        const f = boardFilter;
                        const keyword = f.keyword.trim().toLowerCase();
                        const cardMemberIds = (c.members || []).map(member => member.userId);
                        const cardMemberNames = (c.members || []).map(member => member.user?.name?.toLowerCase() || '');
                        const cardLabelTitles = (c.labels || []).map(label => label.label?.title?.toLowerCase() || '');
                        // Keyword
                        if (
                          keyword &&
                          ![
                            c.title,
                            c.description || '',
                            ...cardMemberNames,
                            ...cardLabelTitles
                          ].some(value => value.toLowerCase().includes(keyword))
                        ) return false;
                        // Members
                        if (f.noMembers && cardMemberIds.length > 0) return false;
                        if (f.assignedToMe && (!currentUser?.id || !cardMemberIds.includes(currentUser.id))) return false;
                        // Due dates
                        if (f.noDates && c.dueDate) return false;
                        if (f.overdue && (!c.dueDate || new Date(c.dueDate) >= now)) return false;
                        if (f.dueDay) {
                          const tomorrow = new Date(now.getTime() + 86400000);
                          if (!c.dueDate || new Date(c.dueDate) < now || new Date(c.dueDate) > tomorrow) return false;
                        }
                        if (f.dueWeek) {
                          const nextWeek = new Date(now.getTime() + 7 * 86400000);
                          if (!c.dueDate || new Date(c.dueDate) < now || new Date(c.dueDate) > nextWeek) return false;
                        }
                        if (f.dueMonth) {
                          const nextMonth = new Date(now.getTime() + 30 * 86400000);
                          if (!c.dueDate || new Date(c.dueDate) < now || new Date(c.dueDate) > nextMonth) return false;
                        }
                        // Labels
                        if (f.noLabels && c.labels && c.labels.length > 0) return false;
                        if (f.labelColors.length > 0) {
                          const cardLabelColors = (c.labels || []).map(l => l.label?.color);
                          if (!f.labelColors.some(color => cardLabelColors.includes(color))) return false;
                        }
                        return true;
                      }) : []
                    }));
                    return (
                    <div className={styles.listsContainer} {...provided.droppableProps} ref={provided.innerRef}>
                      {filteredLists.map((list, index) => (
                        <List
                          key={list.id}
                          list={list}
                          index={index}
                          boardId={board.id}
                          onListChange={fetchBoard}
                          onDeleteList={handleDeleteList}
                          onArchiveAllCards={handleArchiveAllCards}
                          disableCardDrag={isCardFilterActive}
                        />
                      ))}
                      {provided.placeholder}
                      {addingList ? (
                        <div className={styles.addListForm}>
                          <input
                            autoFocus
                            className={styles.addListInput}
                            placeholder="Enter list title..."
                            value={newListTitle}
                            onChange={e => setNewListTitle(e.target.value)}
                            onKeyDown={e => {
                              if (e.key === 'Enter') handleCreateList();
                              if (e.key === 'Escape') setAddingList(false);
                            }}
                          />
                          <div className={styles.addListActions}>
                            <button className={styles.addListSubmit} onClick={handleCreateList}>Add list</button>
                            <button className={styles.addListCancel} onClick={() => setAddingList(false)}><X size={20} /></button>
                          </div>
                        </div>
                      ) : (
                        <button className={styles.addListBtn} onClick={() => setAddingList(true)}>
                          <Plus size={16} /> Add another list
                        </button>
                      )}
                    </div>
                    );
                  }}
                </Droppable>
              </div>
            </DragDropContext>
          </div>
        )}
      </div>

      {/* Bottom Tab Bar */}
      <div className={styles.bottomBar}>
        <button
          className={`${styles.tabBtn} ${showInbox ? styles.active : ''}`}
          onClick={toggleInbox}
        >
          <Inbox size={16} className={styles.tabIcon} />
          Inbox
        </button>
        <button
          className={`${styles.tabBtn} ${showPlanner ? styles.active : ''}`}
          onClick={togglePlanner}
        >
          <CalendarDays size={16} className={styles.tabIcon} />
          Planner
        </button>
        <button
          className={`${styles.tabBtn} ${showBoard ? styles.active : ''}`}
          onClick={toggleBoard}
        >
          <Kanban size={16} className={styles.tabIcon} />
          Board
        </button>
        <button className={styles.tabBtn}>
          <LayoutGrid size={16} className={styles.tabIcon} />
          Switch boards
        </button>
      </div>
    </>
  );
}
