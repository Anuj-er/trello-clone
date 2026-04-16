"use client";
import React, { useState, useEffect } from 'react';
import styles from '../styles/WorkspaceDashboard.module.css';
import Sidebar from './Sidebar';
import { LayoutTemplate, Clock, X, ExternalLink, Kanban, Users, Settings, Lock, Pencil, User, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { API_URL } from '../lib/config';
import CreateBoardPopover from './CreateBoardPopover';

export default function WorkspaceDashboard() {
  const router = useRouter();
  const [boards, setBoards] = useState([]);
  const [showTemplates, setShowTemplates] = useState(true);
  const [showJira, setShowJira] = useState(true);
  
  const [showCreateBoard, setShowCreateBoard] = useState(false);

  const fetchBoards = async () => {
    try {
      const res = await fetch(`${API_URL}/api/boards`);
      const data = await res.json();
      setBoards(data);
    } catch (err) {
      console.error('Failed to fetch boards', err);
    }
  };

  useEffect(() => {
    // Session check
    const user = localStorage.getItem('trello_user');
    if (!user) {
      router.replace('/login');
      return;
    }
  }, [router]);

  useEffect(() => {
    fetchBoards();
  }, []);

  const handleDeleteBoard = async (event, board) => {
    event.stopPropagation();
    event.preventDefault();

    if (!confirm(`Delete "${board.title}" and all its lists and cards?`)) return;

    try {
      const res = await fetch(`${API_URL}/api/boards/${board.id}`, {
        method: 'DELETE'
      });

      if (!res.ok) {
        throw new Error('Failed to delete board');
      }

      setBoards((prev) => prev.filter((item) => item.id !== board.id));
    } catch (err) {
      console.error(err);
    }
  };



  return (
    <div className={styles.dashboard}>
      <Sidebar />
      <div className={styles.content}>
        <div className={styles.inner}>

          {/* Workspace Header */}
          <div className={styles.workspaceHeader}>
            <div className={styles.workspaceLogo}>T</div>
            <div className={styles.workspaceHeaderInfo}>
              <div className={styles.workspaceNameRow}>
                <h1 className={styles.workspaceName}>Trello Workspace</h1>
                <button className={styles.editNameBtn}><Pencil size={14} /></button>
              </div>
              <div className={styles.workspaceMeta}>
                <span className={styles.premiumBadge}>Premium</span>
                <Lock size={12} />
                <span className={styles.metaText}>Private</span>
              </div>
            </div>
          </div>

          {/* Your Boards */}
          <div className={styles.workspacesSection}>
            <div className={styles.workspaceRow}>
              <div className={styles.workspaceInfo}>
                <User size={18} className={styles.sectionIcon} />
                <h3 className={styles.sectionTitle}>Your boards</h3>
              </div>
            </div>
            <div className={styles.boardCards}>
              {boards.map((board, idx) => (
                <div
                  key={board.id}
                  className={styles.boardCard}
                  style={{ background: board.bgColor ? (board.bgColor.includes('gradient') ? board.bgColor : `linear-gradient(135deg, ${board.bgColor} 0%, ${board.bgColor}cc 100%)`) : '#0079bf' }}
                  onClick={() => router.push(`/b/${board.id}`)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      router.push(`/b/${board.id}`);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  aria-label={`Open board ${board.title}`}
                >
                  <button
                    type="button"
                    className={styles.deleteBoardBtn}
                    onMouseDown={(event) => event.stopPropagation()}
                    onClick={(event) => handleDeleteBoard(event, board)}
                    aria-label={`Delete board ${board.title}`}
                    title="Delete board"
                  >
                    <Trash2 size={14} />
                  </button>
                  <div className={styles.boardCardTitle}>{board.title}</div>
                </div>
              ))}
              <div style={{ position: 'relative' }}>
                <div className={styles.createBoardCard} onClick={() => setShowCreateBoard(!showCreateBoard)}>
                  Create new board
                </div>
                {showCreateBoard && (
                  <CreateBoardPopover 
                    onClose={() => setShowCreateBoard(false)} 
                    style={{ position: 'absolute', top: 0, left: '100%', marginLeft: 16, zIndex: 100 }} 
                  />
                )}
              </div>
            </div>
          </div>

          {/* Most Popular Templates */}
          {showTemplates && (
            <div className={styles.templatesSection}>
              <button className={styles.closeBtn} onClick={() => setShowTemplates(false)}><X size={20} /></button>
              <div className={styles.sectionHeader}>
                <LayoutTemplate size={20} className={styles.sectionIcon} />
                <h2 className={styles.sectionTitle}>Most popular templates</h2>
              </div>
              <div className={styles.sectionDesc}>
                Get going faster with a template from the Trello community or
                <select className={styles.categorySelect}>
                  <option>choose a category</option>
                  <option>Business</option>
                  <option>Design</option>
                  <option>Engineering</option>
                  <option>Education</option>
                </select>
              </div>
              <div className={styles.templateCards}>
                <div className={styles.templateCard} style={{ background: 'linear-gradient(135deg, #1a3c5e 0%, #2d75b8 100%)' }}>
                  <div className={styles.templateCardTitle}>My Tasks | Trello</div>
                  <span className={styles.templateBadge}>TEMPLATE</span>
                </div>
                <div className={styles.templateCard} style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1497032205916-ac775f0649ae?w=400&h=200&fit=crop)', backgroundSize: 'cover' }}>
                  <div className={styles.templateCardTitle}>New Hire Onboarding</div>
                  <span className={styles.templateBadge}>TEMPLATE</span>
                </div>
                <div className={styles.templateCard} style={{ background: 'linear-gradient(135deg, #1a4731 0%, #206b4e 100%)' }}>
                  <div className={styles.templateCardTitle}>Tier List</div>
                  <span className={styles.templateBadge}>TEMPLATE</span>
                </div>
                <div className={styles.templateCard} style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1507608616759-54f48f0af0ee?w=400&h=200&fit=crop)', backgroundSize: 'cover' }}>
                  <div className={styles.templateCardTitle}>Innovation Weeks</div>
                  <span className={styles.templateBadge}>TEMPLATE</span>
                </div>
              </div>
              <a className={styles.browseLink}>Browse the full template gallery</a>
            </div>
          )}

          {/* Jira Section */}
          {showJira && (
            <div className={styles.jiraSection}>
              <button className={styles.closeBtn} onClick={() => setShowJira(false)}><X size={20} /></button>
              <div className={styles.jiraHeader}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="#2684FF"><path d="M11.53 2c0 2.4 1.97 4.35 4.35 4.35h1.78v1.7c0 2.4 1.94 4.34 4.34 4.35V2.84A.84.84 0 0021.16 2H11.53zM6.77 6.8a4.36 4.36 0 004.34 4.34h1.8v1.72a4.36 4.36 0 004.34 4.34V7.63a.84.84 0 00-.83-.83H6.77zM2 11.6a4.35 4.35 0 004.35 4.35h1.78v1.71c0 2.4 1.94 4.34 4.34 4.34v-9.57a.84.84 0 00-.84-.83H2z"/></svg>
                <h2 className={styles.sectionTitle}>Jira</h2>
              </div>
              <div className={styles.jiraDesc}>
                <span>Start with a template and let Jira handle the rest with customizable workflows</span>
                <button className={styles.tryFreeBtn}>Try it free</button>
              </div>
              <div className={styles.templateCards}>
                <div className={styles.jiraCard} style={{ background: '#0052CC' }}>
                  <div className={styles.jiraCardTitle}>Project Management</div>
                  <ExternalLink size={14} className={styles.jiraCardLink} />
                </div>
                <div className={styles.jiraCard} style={{ background: '#5243AA' }}>
                  <div className={styles.jiraCardTitle}>Scrum</div>
                  <ExternalLink size={14} className={styles.jiraCardLink} />
                </div>
                <div className={styles.jiraCard} style={{ background: '#00B8D9' }}>
                  <div className={styles.jiraCardTitle}>Bug Tracking</div>
                  <ExternalLink size={14} className={styles.jiraCardLink} />
                </div>
                <div className={styles.jiraCard} style={{ background: '#36B37E' }}>
                  <div className={styles.jiraCardTitle}>Web Design Process</div>
                  <ExternalLink size={14} className={styles.jiraCardLink} />
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
