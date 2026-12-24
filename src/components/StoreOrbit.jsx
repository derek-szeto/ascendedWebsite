import styles from './StoreOrbit.module.css';

export default function StoreOrbit() {
  return (
    <div className={styles.orbit} aria-hidden="true">
      <div className={styles.dial} />
      <div className={styles.halo} />
      <div className={styles.track}><i /><i /></div>
      <div className={styles.inner}><i /></div>
      <div className={styles.equator} />
    </div>
  );
}
