import { useRef } from 'react';
import { useInView } from 'framer-motion';
import useMotionPreference from '../hooks/useMotionPreference';
import styles from './StoreBotanicalField.module.css';

const vines = [
  'M340 630C140 490 155 350 270 310S575 260 490 80',
  'M350 630C525 480 540 340 420 295S140 230 230 65',
  'M345 640C240 440 405 365 360 220S260 145 350 35',
  'M340 635C100 555 50 365 170 180',
  'M350 635C600 535 650 355 540 180',
];
const leaves = [
  [190, 450, -65], [200, 370, 35], [300, 305, -25], [478, 225, 25],
  [500, 425, 65], [485, 340, -35], [400, 286, 25], [220, 205, -25],
  [354, 440, 40], [365, 220, -35], [322, 132, 25], [138, 270, -40], [568, 280, 40],
];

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
          <g key={index} transform={`translate(${x} ${y}) rotate(${angle})`}>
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
