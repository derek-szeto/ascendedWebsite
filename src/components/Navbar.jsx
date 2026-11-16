import { useState, useEffect, useRef } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import logo from '../assets/ascend-ed-logo-simplified.png';
import { navigationLinks } from '../data/navigation';
import useMotionPreference from '../hooks/useMotionPreference';
import styles from './Navbar.module.css';

export default function Navbar() {
  const location = useLocation();
  const reducedMotion = useMotionPreference();
  const menuButton = useRef(null);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');

  const handleNavClick = (to) => {
    setMenuOpen(false);
    if (to === '/') {
      setActiveSection('home');
    }
  };

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const closeOnEscape = (event) => {
      if (event.key !== 'Escape') return;
      setMenuOpen(false);
      menuButton.current?.focus();
    };
    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  }, [menuOpen]);

  useEffect(() => {
    if (location.pathname !== '/') {
      return undefined;
    }

    const updateActiveSection = () => {
      const marker = window.innerHeight * 0.38;
      const visibleSection = ['about', 'programs', 'classes', 'faq', 'issue', 'get-involved'].find((id) => {
        const element = document.getElementById(id);
        if (!element) return false;
        const rect = element.getBoundingClientRect();
        if (id === 'get-involved') {
          const moreWays = document.getElementById('more-ways-to-help');
          return rect.top <= marker && (moreWays?.getBoundingClientRect().bottom ?? rect.bottom) > marker;
        }
        return rect.top <= marker && rect.bottom > marker;
      });
      setActiveSection(visibleSection || 'home');
    };

    const initialFrame = window.requestAnimationFrame(updateActiveSection);
    window.addEventListener('scroll', updateActiveSection, { passive: true });
    window.addEventListener('resize', updateActiveSection);
    return () => {
      window.cancelAnimationFrame(initialFrame);
      window.removeEventListener('scroll', updateActiveSection);
      window.removeEventListener('resize', updateActiveSection);
    };
  }, [location.pathname, location.hash]);

  const isLinkActive = (link, routerActive) => {
    if (link.section) return location.pathname === '/' && activeSection === link.section;
    return routerActive;
  };

  return (
    <nav aria-label="Primary navigation" className={`${styles.nav} ${scrolled ? styles.scrolled : ''}`}>
      <NavLink to="/" className={styles.logo} onClick={() => handleNavClick('/')}>
        <img src={logo} alt="Ascend-Ed" className={styles.logoImg} />
      </NavLink>

      {/* Desktop links */}
      <ul className={styles.links}>
        {navigationLinks.map((link) => (
          <li key={link.to}>
            {link.external ? (
              <a href={link.to} target="_blank" rel="noopener noreferrer" className={styles.navBtn} onClick={() => setMenuOpen(false)}>
                {link.label}
              </a>
            ) : (
              <NavLink
                to={link.to}
                className={({ isActive }) =>
                  `${styles.navBtn} ${isLinkActive(link, isActive) ? styles.active : ''} ${link.soon ? styles.navSoon : ''}`
                }
                onClick={() => handleNavClick(link.to)}
                aria-current={link.section && (location.pathname !== '/' || activeSection !== link.section) ? false : 'page'}
              >
                {({ isActive }) => <>
                  {isLinkActive(link, isActive) && <motion.span className={styles.activeMarker} layoutId="primary-nav-active" transition={reducedMotion ? { duration: 0 } : { type: 'spring', stiffness: 380, damping: 34 }} aria-hidden="true" />}
                  <span className={styles.navLabel}>{link.label}</span>
                  {link.soon && <span className={styles.soonBadge}>soon</span>}
                </>}
              </NavLink>
            )}
          </li>
        ))}
      </ul>

      {/* Mobile hamburger */}
      <button
        ref={menuButton}
        type="button"
        className={`${styles.hamburger} ${menuOpen ? styles.open : ''}`}
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label={menuOpen ? 'Close menu' : 'Open menu'}
        aria-expanded={menuOpen}
        aria-controls="primary-navigation-drawer"
      >
        <span /><span /><span />
      </button>

      {/* Mobile drawer */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="primary-navigation-drawer"
            className={styles.drawer}
            initial={reducedMotion ? false : { opacity: 0, clipPath: 'inset(0 0 100% 0)' }}
            animate={{ opacity: 1, clipPath: 'inset(0 0 0% 0)' }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: reducedMotion ? 0 : .38, ease: [.22, 1, .36, 1] }}
          >
            {navigationLinks.map((link, i) => (
              <motion.div
                key={link.to}
                initial={reducedMotion ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: reducedMotion ? 0 : .07 + i * .035, duration: reducedMotion ? 0 : .3, ease: [.22, 1, .36, 1] }}
              >
                {link.external ? (
                  <a href={link.to} target="_blank" rel="noopener noreferrer" onClick={() => setMenuOpen(false)} className={styles.drawerBtn}>
                    {link.label}
                  </a>
                ) : (
                  <NavLink
                    to={link.to}
                    onClick={() => handleNavClick(link.to)}
                    className={({ isActive }) =>
                      `${styles.drawerBtn} ${isLinkActive(link, isActive) ? styles.active : ''}`
                    }
                    aria-current={link.section && (location.pathname !== '/' || activeSection !== link.section) ? false : 'page'}
                  >
                    {link.label}
                    {link.soon && <span className={styles.soonBadge}>soon</span>}
                  </NavLink>
                )}
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
