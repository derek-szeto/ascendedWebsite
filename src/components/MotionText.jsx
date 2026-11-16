import { Children, Fragment, isValidElement, useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import useMotionPreference from '../hooks/useMotionPreference';
import styles from './MotionText.module.css';

const hidden = { y: '112%', rotateX: 7, opacity: 0 };
const shown = { y: '0%', rotateX: 0, opacity: 1 };

function flattenFragments(children) {
  return Children.toArray(children).flatMap((child) => (
    isValidElement(child) && child.type === Fragment
      ? flattenFragments(child.props.children)
      : [child]
  ));
}

export default function MotionText({ as: Tag = 'span', children, lines, className = '', delay = 0, inView = false, ...props }) {
  const ref = useRef(null);
  const reducedMotion = useMotionPreference();
  const visible = useInView(ref, { once: true, amount: .15, margin: '0px 0px -24px 0px' });
  const revealed = reducedMotion || !inView || visible;
  const chunks = lines === undefined ? flattenFragments(children) : Children.toArray(lines);

  return (
    <Tag {...props} ref={ref} className={`${styles.text} ${className}`}>
      {chunks.map((chunk, index) => {
        // Keep boundary spaces outside the inline mask so adjacent fragments
        // retain the same spacing as ordinary HTML text.
        const parts = lines === undefined && typeof chunk === 'string'
          ? chunk.match(/^(\s*)([\s\S]*?)(\s*)$/)
          : null;
        const content = parts ? parts[2] : chunk;
        if (parts && !content) return <Fragment key={index}>{chunk}</Fragment>;

        return (
          <Fragment key={index}>
            {lines !== undefined && index > 0 ? ' ' : parts?.[1]}
            <span className={`${styles.mask} ${lines === undefined ? '' : styles.line}`} data-motion-line={lines === undefined ? undefined : index + 1}>
              <motion.span
                className={styles.content}
                initial={reducedMotion ? false : hidden}
                animate={revealed ? shown : hidden}
                transition={{ duration: reducedMotion ? 0 : .85, delay: reducedMotion ? 0 : delay + index * .105, ease: [.22, 1, .36, 1] }}
              >
                {content}
              </motion.span>
            </span>
            {parts?.[3]}
          </Fragment>
        );
      })}
    </Tag>
  );
}
