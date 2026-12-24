import { LOGO_ARTWORK_VIEWBOX, LOGO_PATHS } from '../data/ascendLogoPaths';
import styles from './StoreMark.module.css';

// The loader and non-WebGL fallback use the same contours as the sculpted mark.
export default function StoreMark() {
  return (
    <svg viewBox={LOGO_ARTWORK_VIEWBOX} className={styles.mark} aria-hidden="true">
      {LOGO_PATHS.map((part) => (
        <path
          key={part.id}
          d={part.d}
          pathLength="1"
          className={styles[part.group]}
          style={{ animationDelay: `${part.delay * .58}s` }}
        />
      ))}
    </svg>
  );
}
