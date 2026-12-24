import { useRef } from 'react';
import { useInView } from 'framer-motion';
import useMotionPreference from '../hooks/useMotionPreference';
import styles from './StoreBotanicalField.module.css';

const vines = ['M350 610C310 470 390 410 350 280'];
const leaves = [[350, 280, -55], [350, 280, 52]];

export default function StoreBotanicalField({ active = true, className = '' }) {
  const ref = useRef(null);
  const inView = useInView(ref, { margin: '60px' });
  const reducedMotion = useMotionPreference();

  return (
    <svg ref={ref} className={`${styles.field} ${className}`} viewBox="0 0 700 700" fill="none" aria-hidden="true" data-moving={active && inView && !reducedMotion}>
      <g className={styles.canopy}>
        {vines.map((d, index) => (
          <g key={d}>
            <path d={d} className={styles.vine} pathLength="1" style={{ animationDelay: `${index * .15}s` }} />
            <circle r="3" className={styles.signal} style={{ offsetPath: `path('${d}')`, animationDelay: `${-index * 1.7}s` }} />
          </g>
        ))}
        {leaves.map(([x, y, angle], index) => (
          <g key={index} transform={`translate(${x} ${y}) rotate(${angle}) scale(2.55)`}>
            <g className={styles.leaf} style={{ animationDelay: `${-index * .4}s` }}>
              <path d="M0 0C-40-18-46-60 0-90C45-60 40-18 0 0Z" />
              <path d="M0 0V-82M0-28l-17-17m17 0 17-18" className={styles.vein} />
              <circle cy="-46" r="2" />
            </g>
          </g>
        ))}
      </g>
      <ellipse cx="350" cy="355" rx="255" ry="282" className={styles.orbit} />
    </svg>
  );
}
