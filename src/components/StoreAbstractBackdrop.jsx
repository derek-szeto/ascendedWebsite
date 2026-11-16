import styles from './StoreAbstractBackdrop.module.css';

// Large paper/leaf forms share one cached artwork layer through all three scenes.
export default function StoreAbstractBackdrop({ scene, moving }) {
  return (
    <div className={styles.backdrop} data-scene={scene} data-moving={moving} aria-hidden="true">
      <div className={styles.foldPose}>
        <div className={styles.foldDrift}>
          <img className={styles.forest} src="/images/store/fold-forest.svg" alt="" decoding="async" />
          <img className={styles.paper} src="/images/store/fold-paper.svg" alt="" decoding="async" />
        </div>
      </div>
      <div className={styles.edgeFold} />
    </div>
  );
}
