import { useEffect } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import useMotionPreference from '../hooks/useMotionPreference';
import styles from './MotionSurface.module.css';

const elements = {
  a: motion.a,
  article: motion.article,
  button: motion.button,
  div: motion.div,
  figure: motion.figure,
  section: motion.section,
  span: motion.span,
};

export default function MotionSurface({ as = 'div', className = '', children, strength = 3.5, style, onPointerMove, onPointerLeave, onBlur, ...props }) {
  const Tag = elements[as] || elements.div;
  const reducedMotion = useMotionPreference();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useSpring(y, { stiffness: 180, damping: 24, mass: .55 });
  const rotateY = useSpring(x, { stiffness: 180, damping: 24, mass: .55 });

  useEffect(() => {
    if (!reducedMotion) return;
    x.jump(0);
    y.jump(0);
    rotateX.jump(0);
    rotateY.jump(0);
  }, [reducedMotion, x, y, rotateX, rotateY]);

  const reset = () => {
    x.set(0);
    y.set(0);
  };

  const move = (event) => {
    if (!reducedMotion && event.pointerType === 'mouse' && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      const box = event.currentTarget.getBoundingClientRect();
      if (box.width && box.height) {
        const tilt = Math.max(0, Math.min(strength, 8));
        const relativeX = Math.max(-1, Math.min(1, (event.clientX - box.left) / box.width * 2 - 1));
        const relativeY = Math.max(-1, Math.min(1, (event.clientY - box.top) / box.height * 2 - 1));
        x.set(relativeX * tilt);
        y.set(-relativeY * tilt);
      }
    } else {
      reset();
    }
    onPointerMove?.(event);
  };

  return (
    <Tag
      {...props}
      className={`${styles.surface} ${className}`}
      style={{ ...style, rotateX, rotateY, transformPerspective: 900 }}
      onPointerMove={move}
      onPointerLeave={(event) => { reset(); onPointerLeave?.(event); }}
      onBlur={(event) => { reset(); onBlur?.(event); }}
    >
      {children}
    </Tag>
  );
}
