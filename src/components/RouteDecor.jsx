import { motion } from 'framer-motion';
import useMotionPreference from '../hooks/useMotionPreference';
import styles from './RouteDecor.module.css';

const paths = [
  'M70 1150C75 925 335 910 318 665S147 285 350 55',
  'M132 983C33 960 8 875 38 812c89 29 125 87 94 171Z',
  'M278 799c107-23 163-108 146-188-112 24-169 90-146 188Z',
  'M277 519c-111-9-168-84-158-165 108 15 165 77 158 165Z',
  'M274 264c93-5 147-66 154-144-104 2-157 51-154 144Z',
];

export default function RouteDecor() {
  const reducedMotion = useMotionPreference();

  return (
    <div className={styles.decor} aria-hidden="true">
      {[styles.first, styles.second].map((className) => (
        <motion.svg key={className} className={`${styles.branch} ${className}`} viewBox="0 0 480 1200" fill="none" initial={reducedMotion ? false : 'hidden'} whileInView="visible" viewport={{ once: true, amount: .08 }}>
          {paths.map((path, index) => (
            <motion.path key={path} d={path} variants={{ hidden: { pathLength: 0, opacity: 0 }, visible: { pathLength: 1, opacity: 1, transition: { duration: reducedMotion ? 0 : 1.8, delay: reducedMotion ? 0 : index * .1, ease: [.22, 1, .36, 1] } } }} />
          ))}
        </motion.svg>
      ))}
    </div>
  );
}
