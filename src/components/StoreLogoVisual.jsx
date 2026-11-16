import { Component, Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { useInView } from 'framer-motion';
import useMotionPreference from '../hooks/useMotionPreference';
import styles from './StoreLogoVisual.module.css';
const LogoScene = lazy(() => import('./StoreLogoScene'));
class LogoBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onError(); }
  render() { return this.state.failed ? null : this.props.children; }
}
export default function StoreLogoVisual({ active = true, onReady }) {
  const ref = useRef(null);
  const inView = useInView(ref);
  const reducedMotion = useMotionPreference();
  const [visible, setVisible] = useState(() => !document.hidden);
  const [started, setStarted] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const moving = active && inView && visible && !reducedMotion;
  useEffect(() => { if (active && inView) setStarted(true); }, [active, inView]);
  useEffect(() => {
    const update = () => setVisible(!document.hidden);
    document.addEventListener('visibilitychange', update);
    return () => document.removeEventListener('visibilitychange', update);
  }, []);
  useEffect(() => { if (failed) onReady?.(); }, [failed, onReady]);
  const handleReady = useCallback(() => { setReady(true); onReady?.(); }, [onReady]);
  const handleError = useCallback(() => { setFailed(true); setReady(false); }, []);
  return (
    <figure ref={ref} className={styles.figure} data-logo-state={failed ? 'fallback' : ready ? 'ready' : 'loading'} data-logo-motion={moving} aria-label="Ascend-Ed's growing leaves and open book, sculpted in green and gold">
      <div className={styles.stage} aria-hidden="true">
        {started && !failed && (
          <div className={styles.canvas}>
            <LogoBoundary onError={handleError}>
              <Suspense fallback={null}>
                <LogoScene active={moving} reducedMotion={reducedMotion} onReady={handleReady} onError={handleError} />
              </Suspense>
            </LogoBoundary>
          </div>
        )}
      </div>
    </figure>
  );
}
