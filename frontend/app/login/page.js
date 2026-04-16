"use client";
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import styles from '../../styles/LoginPage.module.css';
import { API_URL } from '../../lib/config';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${API_URL}/api/users`);
      const users = await res.json();
      if (!users || users.length === 0) {
        setError('No users found. Please seed the database first.');
        setLoading(false);
        return;
      }
      // Find user by email, or just pick the first user
      const user = email
        ? users.find(u => u.email.toLowerCase() === email.toLowerCase()) || users[0]
        : users[0];

      // Store user in localStorage (no real auth)
      localStorage.setItem('trello_user', JSON.stringify(user));
      router.push('/boards');
    } catch (err) {
      setError(`Cannot connect to server at ${API_URL}`);
      setLoading(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.bgLeft} />
      <div className={styles.bgRight} />

      <div className={styles.card}>
        {/* Logo */}
        <div className={styles.logo}>
          <div className={styles.logoIcon}>▦</div>
          <span className={styles.logoText}>Trello</span>
        </div>

        <div className={styles.title}>Log in to continue</div>
        <div className={styles.demoNote}>
          Demo access is enabled. No credentials are required, just click <strong>Log in</strong>. You can also return to the landing page and use <strong>Go to boards</strong>.
        </div>

        {error && <div className={styles.error}>{error}</div>}

        {/* Email */}
        <label className={styles.fieldLabel}>Email</label>
        <input
          className={styles.input}
          type="email"
          placeholder="Optional demo email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleLogin()}
        />

        <div className={styles.disclaimer}>
          By signing up, I accept the <a href="#">Cloud Terms of Service</a> and acknowledge the <a href="#">Privacy Policy</a>.
        </div>

        <button
          className={styles.loginBtn}
          onClick={handleLogin}
          disabled={loading}
        >
          {loading ? 'Logging in...' : 'Log in'}
        </button>

        <div className={styles.divider}>Or continue with:</div>

        {/* Social Buttons */}
        <button className={styles.socialBtn} onClick={handleLogin}>
          <span className={styles.socialIcon}>🔵</span> Google
        </button>
        <button className={styles.socialBtn} onClick={handleLogin}>
          <span className={styles.socialIcon}>🟦</span> Microsoft
        </button>
        <button className={styles.socialBtn} onClick={handleLogin}>
          <span className={styles.socialIcon}>🍎</span> Apple
        </button>
        <button className={styles.socialBtn} onClick={handleLogin}>
          <span className={styles.socialIcon}>💬</span> Slack
        </button>

        <a className={styles.switchLink} href="#">Can&apos;t log in? · Create an account</a>

        {/* Atlassian */}
        <div className={styles.atlassian}>
          <div className={styles.atlassianLogo}>▲ ATLASSIAN</div>
          <div className={styles.atlassianText}>One account for Trello, Jira, Confluence and more.</div>
        </div>
      </div>
    </div>
  );
}
