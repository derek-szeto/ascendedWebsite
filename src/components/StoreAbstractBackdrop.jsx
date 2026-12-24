import { useEffect, useRef } from 'react';
import { createStoreField } from './storeField';
import styles from './StoreAbstractBackdrop.module.css';

export default function StoreAbstractBackdrop({ scene, moving }) {
  const container = useRef(null);
  const field = useRef(null);
  const elapsed = useRef(0);

  useEffect(() => {
    const canvas = document.createElement('canvas');
    if (!canvas.getContext('2d')) return;
    const art = createStoreField(canvas);
    field.current = art;
    container.current.appendChild(canvas);
    const observer = new ResizeObserver(([entry]) => {
      art.resize(entry.contentRect);
      art.draw(elapsed.current);
    });
    observer.observe(container.current);
    return () => {
      observer.disconnect();
      canvas.remove();
      field.current = null;
    };
  }, []);

  useEffect(() => {
    if (!moving || !field.current) return;
    let frame;
    let previous = performance.now();
    const draw = (now) => {
      const delta = now - previous;
      if (delta >= 1000 / 30 - 1) {
        previous = now;
        elapsed.current += Math.min(delta, 80) / 1000;
        field.current.draw(elapsed.current);
      }
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [moving]);

  return <div ref={container} className={styles.backdrop} data-scene={scene} aria-hidden="true" />;
}
