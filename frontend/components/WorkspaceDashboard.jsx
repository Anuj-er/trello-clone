"use client";
import React, { useState, useEffect } from 'react';
import styles from '../styles/WorkspaceDashboard.module.css';
import Sidebar from './Sidebar';
import { LayoutTemplate, Clock, X, ExternalLink, Kanban, Users, Settings, Lock, Pencil, User } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { API_URL } from '../lib/config';

export default function WorkspaceDashboard() {
  const router = useRouter();
  const [boards, setBoards] = useState([]);
  const [showTemplates, setShowTemplates] = useState(true);
  const [showJira, setShowJira] = useState(true);
  
  const [showCreateBoard, setShowCreateBoard] = useState(false);
  const [newBoardTitle, setNewBoardTitle] = useState('');

  useEffect(() => {
    // Session check
    const user = localStorage.getItem('trello_user');
    if (!user) {
      router.replace('/login');
      return;
    }
  }, [router]);

  useEffect(() => {
    fetch(`${API_URL}/api/boards`)
      .then(res => res.json())
      .then(data => setBoards(data))
      .catch(err => console.error('Failed to fetch boards', err));
  }, []);

  const handleCreateBoard = async () => {
    if (!newBoardTitle.trim()) return;
    try {
      const res = await fetch(`${API_URL}/api/boards`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          title: newBoardTitle, 
          bgColor: BOARD_GRADIENTS[boards.length % BOARD_GRADIENTS.length].replace(/linear-gradient.*?, | 0%.*/g, '') || '#0079bf'
        })
      });
      const data = await res.json();
      router.push(`/b/${data.id}`);
    } catch (err) {
      console.error(err);
    }
  };

  const BOARD_GRADIENTS = [
    'linear-gradient(135deg, #594175 0%, #8b5e8b 50%, #c98d8d 100%)',
    'linear-gradient(135deg, #0079bf 0%, #00c2e0 100%)',
    'linear-gradient(135deg, #d29034 0%, #e8a230 100%)',
    'linear-gradient(135deg, #519839 0%, #61bd4f 100%)',
  ];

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
                <Link href={`/b/${board.id}`} key={board.id}>
                  <div
                    className={styles.boardCard}
                    style={{ background: board.bgColor ? `linear-gradient(135deg, ${board.bgColor} 0%, ${board.bgColor}cc 100%)` : BOARD_GRADIENTS[idx % BOARD_GRADIENTS.length] }}
                  >
                    <div className={styles.boardCardTitle}>{board.title}</div>
                  </div>
                </Link>
              ))}
              <div style={{ position: 'relative' }}>
                <div className={styles.createBoardCard} onClick={() => setShowCreateBoard(true)}>
                  Create new board
                </div>
                {showCreateBoard && (
                  <div className={styles.createBoardPopover}>
                    <div className={styles.createBoardHeader}>
                      <span>Create board</span>
                      <X size={16} className={styles.createBoardClose} onClick={() => setShowCreateBoard(false)} />
                    </div>
                    <input
                      autoFocus
                      className={styles.createBoardInput}
                      placeholder="Board title"
                      value={newBoardTitle}
                      onChange={e => setNewBoardTitle(e.target.value)}
                    />
                    <button 
                      className={styles.createBoardSubmit} 
                      disabled={!newBoardTitle.trim()}
                      onClick={handleCreateBoard}
                    >
                      Create
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
