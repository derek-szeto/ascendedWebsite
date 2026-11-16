import { memo, useEffect, useRef, useState } from 'react';
import { useInView } from 'framer-motion';
import useMotionPreference from '../hooks/useMotionPreference';
import styles from './StoreNatureJourney.module.css';

// Paint the illustration once; only its containing layer moves.
function StoreNatureJourney({ active = true, theme = 'forest', ambient = false, animated = false }) {
  const ref = useRef(null);
  const reducedMotion = useMotionPreference();
  const inView = useInView(ref);
  const [visible, setVisible] = useState(() => !document.hidden);
  useEffect(() => {
    const update = () => setVisible(!document.hidden);
    document.addEventListener('visibilitychange', update);
    return () => document.removeEventListener('visibilitychange', update);
  }, []);
  return (
    <div ref={ref} className={`${styles.journey} ${ambient ? styles.ambient : ''}`} data-animated={animated && !reducedMotion} data-moving={animated && active && inView && visible && !reducedMotion} aria-hidden="true">
      <div className={styles.art}>
        <img src={`/images/store/nature-${theme === 'paper' ? 'paper' : 'forest'}.svg`} alt="" decoding="async" loading={ambient ? 'lazy' : 'eager'} />
      </div>
    </div>
  );
}
export default memo(StoreNatureJourney);
