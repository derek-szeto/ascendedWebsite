import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import useMotionPreference from '../hooks/useMotionPreference';
import StoreMark from './StoreMark';
import StoreOrbit from './StoreOrbit';
import styles from './StoreRoute.module.css';

const Store = lazy(() => import('../pages/Store'));

function LoadingScreen() {
  const reducedMotion = useMotionPreference();
  return (
    <motion.div
      role="status"
      className={styles.loader}
      exit={{ opacity: 0 }}
      transition={{ duration: reducedMotion ? 0 : .55, ease: 'easeInOut' }}
    >
      <div className={styles.receiver} aria-hidden="true">
        <StoreOrbit />
        <StoreMark />
        <div className={styles.scan} />
      </div>
      <span className={styles.label}>Loading store</span>
      <span className={styles.track} aria-hidden="true" />
    </motion.div>
  );
}

export default function StoreRoute() {
  const { hash, search } = useLocation();
  const reducedMotion = useMotionPreference();
  const [skipIntro] = useState(() => Boolean(hash) || new URLSearchParams(search).has('checkout'));
  const [drawn, setDrawn] = useState(reducedMotion);
  const [ready, setReady] = useState(false);
  const handleReady = useCallback(() => setReady(true), []);
  const opening = !skipIntro && !reducedMotion && !(drawn && ready);

  useEffect(() => {
    if (!opening) return;
    // Let the mark draw once, but never hold the page open for a slow GPU.
    const draw = window.setTimeout(() => setDrawn(true), 1350);
    const limit = window.setTimeout(handleReady, 3200);
    return () => {
      window.clearTimeout(draw);
      window.clearTimeout(limit);
    };
  }, [opening, handleReady]);

  // Let the shell wait for the real hash target before it measures scroll offsets.
  if (skipIntro) return <Store />;

  return (
    <>
      <Suspense fallback={<div className={styles.placeholder}>{!opening && <LoadingScreen />}</div>}>
        <Store opening={opening} onReady={handleReady} />
      </Suspense>
      <AnimatePresence>{opening && <LoadingScreen />}</AnimatePresence>
    </>
  );
}
