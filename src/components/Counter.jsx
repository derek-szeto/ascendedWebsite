import { useEffect, useMemo, useRef } from 'react';
import { useInView, animate } from 'framer-motion';
import useMotionPreference from '../hooks/useMotionPreference';

export default function Counter({ to, prefix = '', suffix = '', duration = 2.2, className, useGrouping = true, decimals = 0 }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-60px' });
  const reduceMotion = useMotionPreference();
  const formatter = useMemo(() => new Intl.NumberFormat(undefined, {
    useGrouping,
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }), [useGrouping, decimals]);
  const finalValue = prefix + formatter.format(to) + suffix;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduceMotion) {
      el.textContent = finalValue;
      return;
    }
    if (!isInView) return;
    const controls = animate(0, to, {
      duration,
      ease: 'easeOut',
      onUpdate(val) {
        el.textContent = prefix + formatter.format(val) + suffix;
      },
    });
    return () => controls.stop();
  }, [isInView, to, prefix, suffix, duration, formatter, reduceMotion, finalValue]);

  return <span ref={ref} className={className}>{reduceMotion ? finalValue : prefix + formatter.format(0) + suffix}</span>;
}
