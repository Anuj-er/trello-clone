"use client";
import React, { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import styles from '../styles/LandingPage.module.css';
import { Play, ChevronDown, ChevronLeft, ChevronRight, Menu, X } from 'lucide-react';
import { API_URL } from '../lib/config';

const HERO_VIDEO = "/landing/hero-video.mp4";
const EMAIL_TODOS_IMG = "/landing/email-todos.webp";
const SLACK_INBOX_IMG = "/landing/slackteams-inbox.webp";
const BOARD_101_IMG = "/landing/trello101-boards.png";
const INTEGRATION_ICON = "/landing/integration-icon.png";
const AUTOMATION_ICON = "/landing/automation-icon.png";
const MIRROR_ICON = "/landing/mirror-icon.png";

// Inline Trello logo components
function TrelloLogo({ size = 24 }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <rect width="24" height="24" rx="4.8" fill="url(#trelloGradB)" />
        <rect x="3.6" y="3.6" width="7.2" height="16.8" rx="1.8" fill="white" />
        <rect x="13.2" y="3.6" width="7.2" height="10.8" rx="1.8" fill="white" />
        <defs>
          <linearGradient id="trelloGradB" x1="0" y1="0" x2="24" y2="24">
            <stop offset="0%" stopColor="#0065ff" />
            <stop offset="100%" stopColor="#0052cc" />
          </linearGradient>
        </defs>
      </svg>
      <span style={{ fontSize: size * 0.85, fontWeight: 700, color: '#172b4d', letterSpacing: -0.5 }}>Trello</span>
    </div>
  );
}

function TrelloLogoWhite({ size = 24 }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <rect width="24" height="24" rx="4.8" fill="url(#trelloGradW)" />
        <rect x="3.6" y="3.6" width="7.2" height="16.8" rx="1.8" fill="white" />
        <rect x="13.2" y="3.6" width="7.2" height="10.8" rx="1.8" fill="white" />
        <defs>
          <linearGradient id="trelloGradW" x1="0" y1="0" x2="24" y2="24">
            <stop offset="0%" stopColor="#0065ff" />
            <stop offset="100%" stopColor="#0052cc" />
          </linearGradient>
        </defs>
      </svg>
      <span style={{ fontSize: size * 0.85, fontWeight: 700, color: 'white', letterSpacing: -0.5 }}>Trello</span>
    </div>
  );
}

const FEATURES_101 = [
  {
    title: 'Inbox',
    desc: "When it's on your mind, it goes in your Inbox. Capture your to-dos from anywhere, anytime.",
  },
  {
    title: 'Boards',
    desc: 'Your to-do list may be long, but it can be manageable! Keep tabs on everything from "to-dos to tackle" to "mission accomplished!"',
  },
  {
    title: 'Planner',
    desc: 'Drag, drop, get it done. Snap your top tasks into your calendar and make time for what truly matters.',
  },
];

const TESTIMONIALS = [
  {
    quote: '[Trello is] great for simplifying complex processes. As a manager, I can chunk [processes] down into bite-sized pieces for my team and then delegate that out, but still keep a bird\'s-eye view.',
    author: 'Joey Rosenberg',
    role: 'Global Leadership Director at Women Who Code',
    stat: '75% of organizations report that Trello delivers value to their business within 30 days.',
    statLink: 'Trello TechValidate Survey',
  },
  {
    quote: 'Whether someone is in the office, working from home, or working on-site with a client, everyone can share context and information through Trello.',
    author: 'Sumeet Moghe',
    role: 'Product Manager at ThoughtWorks',
    stat: '81% of customers chose Trello for its ease of use.',
    statLink: 'Trello TechValidate Survey',
  },
  {
    quote: 'We used Trello to provide clarity on steps, requirements, and procedures. This was exceptional when communicating with teams that had deep cultural and language differences.',
    author: 'Jefferson Scomacao',
    role: 'Development Manager at IKEA/PTC',
    stat: '74% of customers say Trello has improved communication with their co-workers and teams.',
    statLink: 'Trello TechValidate Survey',
  },
];

export default function LandingPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState(1);
  const [testimonialIdx, setTestimonialIdx] = useState(0);
  const [openingBoards, setOpeningBoards] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const videoRef = useRef(null);

  // Slow down the hero video
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.playbackRate = 0.6;
    }
  }, []);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 1024) {
        setMobileMenuOpen(false);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const currentTestimonial = TESTIMONIALS[testimonialIdx];

  const handleOpenBoards = async () => {
    if (openingBoards) return;

    setOpeningBoards(true);

    try {
      const savedUser = localStorage.getItem('trello_user');
      if (savedUser) {
        router.push('/boards');
        return;
      }

      const res = await fetch(`${API_URL}/api/users`);
      const users = await res.json();

      if (res.ok && users?.length > 0) {
        localStorage.setItem('trello_user', JSON.stringify(users[0]));
        router.push('/boards');
        return;
      }

      router.push('/login');
    } catch (err) {
      console.error('Failed to open boards directly', err);
      router.push('/login');
    } finally {
      setOpeningBoards(false);
    }
  };

  const handleNavigateToLogin = () => {
    setMobileMenuOpen(false);
    router.push('/login');
  };

  const handleOpenBoardsFromNav = async () => {
    setMobileMenuOpen(false);
    await handleOpenBoards();
  };

  const handleCloseMobileMenu = () => {
    setMobileMenuOpen(false);
  };

  return (
    <div className={styles.page}>
      {/* ═══════════ Navigation ═══════════ */}
      <nav className={styles.nav}>
        <div className={styles.navInner}>
          <div className={styles.navLeft}>
            <div className={styles.logo}>
              <TrelloLogo size={28} />
            </div>
            <div className={styles.navLinks}>
              <button className={styles.navLink}>Features <ChevronDown size={14} /></button>
              <button className={styles.navLink}>Solutions <ChevronDown size={14} /></button>
              <button className={styles.navLink}>Plans <ChevronDown size={14} /></button>
              <button className={styles.navLink}>Pricing</button>
              <button className={styles.navLink}>Resources <ChevronDown size={14} /></button>
            </div>
          </div>
          <div className={styles.navRight}>
            <button className={styles.boardsBtn} onClick={handleOpenBoards} disabled={openingBoards}>
              {openingBoards ? 'Opening...' : 'Go to boards'}
            </button>
            <button className={styles.loginBtn} onClick={() => router.push('/login')}>Log in</button>
            <button className={styles.ctaBtn} onClick={() => router.push('/login')}>Get Trello for free</button>
          </div>
          <button
            type="button"
            className={styles.mobileMenuToggle}
            onClick={() => setMobileMenuOpen((open) => !open)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

        <div className={`${styles.mobileMenu} ${mobileMenuOpen ? styles.mobileMenuOpen : ''}`}>
          <div className={styles.mobileMenuSection}>
            <button className={styles.mobileNavLink} onClick={handleCloseMobileMenu}>
              <span>Features</span>
              <ChevronDown size={16} />
            </button>
            <button className={styles.mobileNavLink} onClick={handleCloseMobileMenu}>
              <span>Solutions</span>
              <ChevronDown size={16} />
            </button>
            <button className={styles.mobileNavLink} onClick={handleCloseMobileMenu}>
              <span>Plans</span>
              <ChevronDown size={16} />
            </button>
            <button className={styles.mobileNavLink} onClick={handleCloseMobileMenu}>
              <span>Pricing</span>
            </button>
            <button className={styles.mobileNavLink} onClick={handleCloseMobileMenu}>
              <span>Resources</span>
              <ChevronDown size={16} />
            </button>
          </div>

          <div className={styles.mobileMenuSection}>
            <button className={styles.mobileBoardsBtn} onClick={handleOpenBoardsFromNav} disabled={openingBoards}>
              {openingBoards ? 'Opening...' : 'Go to boards'}
            </button>
            <button className={styles.mobileLoginBtn} onClick={handleNavigateToLogin}>Log in</button>
            <button className={styles.mobileCtaBtn} onClick={handleNavigateToLogin}>Get Trello for free</button>
          </div>
        </div>
      </nav>

      {/* Announcement */}
      <div className={styles.announcement}>
        Accelerate your teams&apos; work with AI features 🤖 now available for all Premium and Enterprise! <a href="#">Learn more.</a>
      </div>

      <div className={styles.demoBanner}>
        Demo mode is enabled: no credentials are required. Click <strong>Log in</strong> to enter instantly, or use <strong>Go to boards</strong> in the navbar to jump straight into the app.
      </div>

      {/* ═══════════ Hero ═══════════ */}
      <section className={styles.hero}>
        <div className={styles.heroText}>
          <h1>Capture, organize, and tackle your to-dos from anywhere.</h1>
          <p>Escape the clutter and chaos—unleash your productivity with Trello.</p>
          <div className={styles.heroForm}>
            <input className={styles.heroInput} placeholder="Email" type="email" />
            <button className={styles.heroSignup} onClick={() => router.push('/login')}>Sign up - it&apos;s free!</button>
          </div>
          <div className={styles.heroSubtext}>
            By entering my email, I acknowledge the <a href="#">Atlassian Privacy Policy</a>.
          </div>
          <a className={styles.watchLink} href="#video">
            <Play size={16} fill="#0052cc" /> Watch video
          </a>
        </div>
        <div className={styles.heroVisual}>
          <video 
            ref={videoRef}
            className={styles.heroVideo} 
            autoPlay 
            loop 
            muted 
            playsInline
            src={HERO_VIDEO}
          />
        </div>
      </section>

      {/* ═══════════ Trello 101 ═══════════ */}
      <section className={styles.section101}>
        <div className={styles.sectionLabel}>TRELLO 101</div>
        <h2>Your productivity powerhouse</h2>
        <p className={styles.section101Desc}>
          Stay organized and efficient with Inbox, Boards, and Planner. Every to-do, idea, or responsibility—no matter how small—finds its place, keeping you at the top of your game.
        </p>

        <div className={styles.featuresRow}>
          <div className={styles.featuresTabs}>
            {FEATURES_101.map((f, i) => (
              <button
                key={i}
                className={`${styles.featureTab} ${activeTab === i ? styles.featureTabActive : ''}`}
                onClick={() => setActiveTab(i)}
              >
                <h3>{f.title}</h3>
                <p>{f.desc}</p>
              </button>
            ))}
            <div className={styles.tabIndicators}>
              {FEATURES_101.map((_, i) => (
                <button
                  key={i}
                  className={`${styles.tabDot} ${activeTab === i ? styles.tabDotActive : ''}`}
                  onClick={() => setActiveTab(i)}
                />
              ))}
            </div>
          </div>
          <div className={styles.featurePreview}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={BOARD_101_IMG} alt="Trello Board" className={styles.featurePreviewImg} />
          </div>
        </div>
      </section>

      {/* ═══════════ From message to action ═══════════ */}
      <section className={styles.messageSection}>
        <div className={styles.messageSectionInner}>
          <h2>From message to action</h2>
          <p>Quickly turn communication from your favorite apps into to-dos, keeping all your discussions and tasks organized in one place.</p>

          {/* Email Magic */}
          <div className={styles.msgCard}>
            <div className={styles.msgCardImg}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={EMAIL_TODOS_IMG} alt="Email to Trello" />
            </div>
            <div className={styles.msgCardText}>
              <h3><span className={styles.msgIcon}>✉️</span> EMAIL MAGIC</h3>
              <p>Easily turn your emails into to-dos! Just forward them to your Trello Inbox, and they&apos;ll be transformed by AI into organized to-dos with all the links you need.</p>
            </div>
          </div>

          {/* Message App Sorcery */}
          <div className={`${styles.msgCard} ${styles.msgCardReverse}`}>
            <div className={styles.msgCardImg}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={SLACK_INBOX_IMG} alt="Slack to Trello" />
            </div>
            <div className={styles.msgCardText}>
              <h3><span className={styles.msgIcon}>💬</span> MESSAGE APP SORCERY</h3>
              <p>Need to follow up on a message from Slack or Microsoft Teams? Send it directly to your Trello board! Your favorite app interface lets you save messages that appear in your Trello Inbox with AI-generated summaries and links.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════ Work Smarter ═══════════ */}
      <section className={styles.smarterSection}>
        <div className={styles.sectionLabel}>WORK SMARTER</div>
        <h2>Do more with Trello</h2>
        <p className={styles.smarterSectionDesc}>
          Customize the way you organize with easy integrations, automation, and mirroring of your to-dos across multiple locations.
        </p>
        <div className={styles.smarterCards}>
          <div className={styles.smarterCard}>
            <div className={styles.smarterCardIcon}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={INTEGRATION_ICON} alt="Integrations" />
            </div>
            <h3>Integrations</h3>
            <p>Connect the apps you are already using into your Trello workflow or add a Power-Up to fine-tune your specific needs.</p>
            <span className={styles.smarterCardBtn}>Browse Integrations</span>
          </div>
          <div className={styles.smarterCard}>
            <div className={styles.smarterCardIcon}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={AUTOMATION_ICON} alt="Automation" />
            </div>
            <h3>Automation</h3>
            <p>No-code automation is built into every Trello board. Focus on the work that matters most and let the robots do the rest.</p>
            <span className={styles.smarterCardBtn}>Get to know Automation</span>
          </div>
          <div className={styles.smarterCard}>
            <div className={styles.smarterCardIcon}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={MIRROR_ICON} alt="Card mirroring" />
            </div>
            <h3>Card mirroring</h3>
            <p>View all your to-dos from multiple boards in one place. Mirror a card to keep track of work wherever you need it!</p>
            <span className={styles.smarterCardBtn}>Compare plans</span>
          </div>
        </div>
      </section>

      {/* ═══════════ Testimonials ═══════════ */}
      <section className={styles.testimonials}>
        <div className={styles.testimonialCard}>
          <div className={styles.testimonialQuote}>
            <blockquote>&ldquo;{currentTestimonial.quote}&rdquo;</blockquote>
            <div className={styles.testimonialAuthor}>{currentTestimonial.author}</div>
            <div className={styles.testimonialRole}>{currentTestimonial.role}</div>
            {testimonialIdx === 0 && (
              <div className={styles.testimonialLogo} style={{ fontSize: 14, fontWeight: 700, color: '#172b4d', letterSpacing: 1 }}>WOMEN WHO CODE</div>
            )}
            <a className={styles.testimonialLink} href="#">Read the story</a>
          </div>
          <div className={styles.testimonialStat}>
            <h3>{currentTestimonial.stat}</h3>
            <a href="#">{currentTestimonial.statLink}</a>
          </div>
        </div>
        <div className={styles.carouselNav}>
          <div className={styles.carouselDots}>
            {TESTIMONIALS.map((_, i) => (
              <button
                key={i}
                className={`${styles.carouselDot} ${testimonialIdx === i ? styles.carouselDotActive : ''}`}
                onClick={() => setTestimonialIdx(i)}
              />
            ))}
          </div>
          <div className={styles.carouselArrows}>
            <button className={styles.carouselArrow} onClick={() => setTestimonialIdx(i => i > 0 ? i - 1 : TESTIMONIALS.length - 1)}>
              <ChevronLeft size={16} />
            </button>
            <button className={styles.carouselArrow} onClick={() => setTestimonialIdx(i => i < TESTIMONIALS.length - 1 ? i + 1 : 0)}>
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </section>

      {/* ═══════════ Companies ═══════════ */}
      <section className={styles.companies}>
        <p>Join a community of millions of users globally who are using Trello to get more done.</p>
        <div className={styles.companyLogos}>
          <span className={styles.companyLogo}>VISA</span>
          <span className={styles.companyLogo}>coinbase</span>
          <span className={styles.companyLogo}>John Deere</span>
          <span className={styles.companyLogo}>ZOOM</span>
          <span className={styles.companyLogo}>GRAND HYATT</span>
          <span className={styles.companyLogo} style={{ fontFamily: 'serif', fontStyle: 'italic' }}>Fender</span>
        </div>
      </section>

      {/* ═══════════ Bottom CTA ═══════════ */}
      <section className={styles.ctaFooter}>
        <h2>Get started with Trello today</h2>
        <div className={styles.ctaFooterForm}>
          <input className={styles.heroInput} placeholder="Email" type="email" />
          <button className={styles.heroSignup} onClick={() => router.push('/login')}>Sign up - it&apos;s free!</button>
        </div>
        <div className={styles.ctaFooterSubtext}>
          By entering my email, I acknowledge the <a href="#">Atlassian Privacy Policy</a>.
        </div>
      </section>

      {/* ═══════════ Footer ═══════════ */}
      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <div className={styles.footerTop}>
            <div>
              <div className={styles.footerLogo}>
                <TrelloLogoWhite size={24} />
              </div>
              <div className={styles.footerLogoText}>Log in</div>
            </div>
            <div className={styles.footerCols}>
              <div className={styles.footerCol}>
                <h4>About Trello</h4>
                <a href="#">What&apos;s behind the boards.</a>
              </div>
              <div className={styles.footerCol}>
                <h4>Jobs</h4>
                <a href="#">Learn about open roles on the Trello team.</a>
              </div>
              <div className={styles.footerCol}>
                <h4>Apps</h4>
                <a href="#">Download the Trello App for your Desktop or Mobile devices.</a>
              </div>
              <div className={styles.footerCol}>
                <h4>Contact us</h4>
                <a href="#">Need anything? Get in touch and we can help.</a>
              </div>
            </div>
          </div>
          <div className={styles.footerBottom}>
            <div className={styles.footerBottomLeft}>
              <span>🌐 English ▾</span>
              <span>Notice at Collection</span>
              <span>Privacy Policy</span>
              <span>Terms</span>
              <span>Copyright &copy; 2024 Atlassian</span>
            </div>
            <div className={styles.footerSocial}>
              <a href="#" className={styles.footerSocialIcon}>ⓘ</a>
              <a href="#" className={styles.footerSocialIcon}>𝕏</a>
              <a href="#" className={styles.footerSocialIcon}>f</a>
              <a href="#" className={styles.footerSocialIcon}>in</a>
              <a href="#" className={styles.footerSocialIcon}>▶</a>
              <a href="#" className={styles.footerSocialIcon}>📷</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
