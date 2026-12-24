import { Component, Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { useInView } from 'framer-motion';
import useMotionPreference from '../hooks/useMotionPreference';
import StoreMark from './StoreMark';
import styles from './StorePlant.module.css';

const PlantScene = lazy(() => import('./StorePlantScene'));

class PlantBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export default function StorePlant({ active = true, preload = false, onReady }) {
  const ref = useRef(null);
  const inView = useInView(ref, { margin: '100px' });
  const reducedMotion = useMotionPreference();
  const [visible, setVisible] = useState(() => !document.hidden);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  const started = ready || ((active || preload) && inView);

  useEffect(() => {
    const updateVisibility = () => setVisible(!document.hidden);
    document.addEventListener('visibilitychange', updateVisibility);
    return () => document.removeEventListener('visibilitychange', updateVisibility);
  }, []);

  const handleReady = useCallback(() => { setReady(true); onReady?.(); }, [onReady]);
  useEffect(() => { if (failed) onReady?.(); }, [failed, onReady]);
  const handleError = useCallback(() => {
    setFailed(true);
    setReady(false);
  }, []);

  return (
    <figure ref={ref} className={`${styles.figure} ${ready ? styles.ready : ''}`} data-plant-state={failed ? 'fallback' : ready ? 'ready' : 'loading'} data-plant-motion={active && inView && visible && !reducedMotion} aria-label="A holographic book opens and a two-leaf sprout grows into the Ascend-Ed logo">
      <div className={styles.stage} aria-hidden="true">
        {!ready && (started || failed) && <StoreMark />}
        {started && !failed && (
          <div className={styles.scene}>
            <PlantBoundary onError={handleError}>
              <Suspense fallback={null}>
                <PlantScene active={active && inView && visible} reducedMotion={Boolean(reducedMotion)} onReady={handleReady} onError={handleError} />
              </Suspense>
            </PlantBoundary>
          </div>
        )}
      </div>
    </figure>
  );
}
