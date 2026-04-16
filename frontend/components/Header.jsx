"use client";
import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import styles from '../styles/Header.module.css';
import { LayoutGrid, Search, Bell, HelpCircle, Sparkles } from 'lucide-react';
import ProfileMenu from './ProfileMenu';
import AppSwitcher from './AppSwitcher';
import CreateBoardPopover from './CreateBoardPopover';
import { API_URL } from '../lib/config';

export default function Header() {
  const router = useRouter();
  const [showProfile, setShowProfile] = useState(false);
  const [showAppSwitcher, setShowAppSwitcher] = useState(false);
  const [showCreateBoard, setShowCreateBoard] = useState(false);
  const avatarRef = useRef(null);
  const [user, setUser] = useState(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [showResults, setShowResults] = useState(false);

  useEffect(() => {
    try {
      const u = JSON.parse(localStorage.getItem('trello_user'));
      if (u) setUser(u);
    } catch (e) { }
  }, []);

  useEffect(() => {
    if (searchQuery.trim().length > 1) {
      fetch(`${API_URL}/api/search?q=${encodeURIComponent(searchQuery)}`)
        .then(res => res.json())
        .then(data => {
          setSearchResults(data);
          setShowResults(true);
        })
        .catch(console.error);
    } else {
      setSearchResults([]);
      setShowResults(false);
    }
  }, [searchQuery]);

  return (
    <header className={styles.header}>
      <div className={styles.leftSection}>
        <button className={styles.gridBtn} onClick={() => setShowAppSwitcher(!showAppSwitcher)}>
          <LayoutGrid size={16} />
        </button>
        {showAppSwitcher && <AppSwitcher onClose={() => setShowAppSwitcher(false)} />}
        <div className={styles.logo} onClick={() => router.push('/boards')} style={{ cursor: 'pointer' }}>
          <div className={styles.logoIcon}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="white">
              <rect x="1" y="1" width="10" height="22" rx="2" />
              <rect x="13" y="1" width="10" height="14" rx="2" />
            </svg>
          </div>
          <span className={styles.logoText}>Trello</span>
        </div>
      </div>

      <div className={styles.centerSection}>
        <div style={{ position: 'relative', width: '100%' }}>
          <Search size={16} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#b6c2cf' }} />
          <input
            className={styles.searchInput}
            type="text"
            placeholder="Search"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            onFocus={() => { if (searchQuery.trim().length > 1) setShowResults(true); }}
            onBlur={() => setTimeout(() => setShowResults(false), 200)}
          />
          {showResults && (
            <div className={styles.searchResults}>
              {searchResults.length > 0 ? searchResults.map(card => (
                <div key={card.id} className={styles.searchItem} onClick={() => {
                  setShowResults(false);
                  setSearchQuery('');
                  router.push(`/b/${card.list.board.id}`);
                }}>
                  <strong style={{ display: 'block', color: '#b6c2cf', fontSize: 14 }}>{card.title}</strong>
                  <span style={{ fontSize: 12, color: '#8c9bab' }}>{card.list.board.title} &gt; {card.list.title}</span>
                </div>
              )) : (
                <div className={styles.searchItem} style={{ color: '#8c9bab', fontSize: 14 }}>No cards found</div>
              )}
            </div>
          )}
        </div>
        <div style={{ position: 'relative' }}>
          <button className={styles.createBtn} onClick={() => setShowCreateBoard(!showCreateBoard)}>Create</button>
          {showCreateBoard && (
            <CreateBoardPopover onClose={() => setShowCreateBoard(false)} style={{ top: '100%', left: 0, marginTop: 4 }} />
          )}
        </div>
      </div>

      <div className={styles.rightSection}>
        <button className={styles.iconBtn}>
          <Sparkles size={16} />
        </button>
        <button className={styles.iconBtn}>
          <Bell size={16} />
        </button>
        <button className={styles.iconBtn}>
          <HelpCircle size={16} />
        </button>
        <div
          ref={avatarRef}
          className={styles.avatar}
          onClick={() => setShowProfile(!showProfile)}
          style={{ cursor: 'pointer' }}
        >
          <img src={`https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'U')}&background=5243aa&color=fff&size=28&font-size=0.45&bold=true`} alt="User" />
        </div>
        {showProfile && (
          <ProfileMenu onClose={() => setShowProfile(false)} anchorRef={avatarRef} />
        )}
      </div>
    </header>
  );
}
